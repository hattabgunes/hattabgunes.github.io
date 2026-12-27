(function () {
  const wrap = document.getElementById("cockpitCanvasWrap");
  const hotspotsLayer = document.getElementById("hotspotsLayer");
  const compassDot = document.getElementById("compassDot");
  const swipeHint = document.getElementById("swipeHint");
  const loaderOverlay = document.getElementById("loaderOverlay");
  const abVignette = document.getElementById("abVignette");

  const tulgarBtn = document.getElementById("tulgarBtn");
  const tulgarBtnText = document.getElementById("tulgarBtnText");
  const tulgarVisor = document.getElementById("tulgarVisor");
  const visorCoords = document.getElementById("visorCoords");
  const visorReticle = document.getElementById("visorReticle");
  const visorLockLabel = document.getElementById("visorLockLabel");
  const tulgarTargetsEl = document.getElementById("tulgarTargets");

  const gyroCalibBar = document.getElementById("gyroCalibBar");
  const gyroCenterBtn = document.getElementById("gyroCenterBtn");
  const gyroFlipBtn = document.getElementById("gyroFlipBtn");

  const infoSheet = document.getElementById("infoSheet");
  const sheetTag = document.getElementById("sheetTag");
  const sheetTitle = document.getElementById("sheetTitle");
  const sheetDesc = document.getElementById("sheetDesc");
  const sheetActionBtn = document.getElementById("sheetActionBtn");
  const sheetClose = document.getElementById("sheetClose");

  const lookBtns = document.querySelectorAll(".look-btn");
  const modeToggleBtn = document.getElementById("modeToggleBtn");
  const gyroBtn = document.getElementById("gyroBtn");
  const afterburnerBtn = document.getElementById("afterburnerBtn");
  const lockBtn = document.getElementById("lockBtn");
  const storyTourBtn = document.getElementById("storyTourBtn");
  const storyExitBtn = document.getElementById("storyExitBtn");
  const storyBadge = document.getElementById("storyBadge");

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  wrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 180);
  camera.rotation.order = "YXZ";

  const texLoader = new THREE.TextureLoader();
  let loadedCount = 0;
  function onTexReady(tex) {
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    loadedCount += 1;
    if (loadedCount >= 1) {
      loaderOverlay.classList.add("done");
    }
  }

  // 1. OUTER 360-DEGREE EXTERIOR SURROUND WORLD + SYNTHETIC WIREFRAME TERRAIN (For ASELSAN TULGAR See-Through Vision!)
  const surroundGeo = new THREE.SphereGeometry(52, 64, 40);
  surroundGeo.scale(-1, 1, 1);
  const surroundTex = texLoader.load("assets/tulgar-surround.jpg", (t) => {
    t.anisotropy = 4;
  });
  const surroundMat = new THREE.MeshBasicMaterial({
    map: surroundTex,
    side: THREE.DoubleSide
  });
  const surroundMesh = new THREE.Mesh(surroundGeo, surroundMat);
  surroundMesh.visible = false;
  scene.add(surroundMesh);

  // 3D Synthetic Vision Wireframe Terrain + 360 Tactical Sensor Sphere Grid
  const tulgar3DGroup = new THREE.Group();
  tulgar3DGroup.visible = false;

  // Holographic 360 sensor dome wireframe
  const sensorSphereWire = new THREE.Mesh(
    new THREE.SphereGeometry(36, 24, 16),
    new THREE.MeshBasicMaterial({
      color: 0x10b981,
      wireframe: true,
      transparent: true,
      opacity: 0.11
    })
  );
  tulgar3DGroup.add(sensorSphereWire);

  // Synthetic 3D Wireframe Mountain Terrain Floor (visible right THROUGH the cockpit floor in TULGAR mode!)
  const terrainGeo = new THREE.PlaneGeometry(110, 110, 32, 32);
  terrainGeo.rotateX(-Math.PI / 2);
  const tPos = terrainGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const vx = tPos.getX(i);
    const vz = tPos.getZ(i);
    const ridge = Math.sin(vx * 0.12) * Math.cos(vz * 0.12) * 3.4 + Math.sin((vx + vz) * 0.22) * 1.4;
    tPos.setY(i, -16.5 + ridge);
  }
  terrainGeo.computeVertexNormals();
  const terrainWire = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      wireframe: true,
      transparent: true,
      opacity: 0.28
    })
  );
  tulgar3DGroup.add(terrainWire);

  // Simple 3D Loyal-Wingman Stealth Delta Meshes (KIZILELMA & ANKA-3) in 3D Airspace!
  function buildWingmanWireMesh(colorHex) {
    const g = new THREE.Group();
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(1.3, 3.2, 4),
      new THREE.MeshBasicMaterial({ color: colorHex, wireframe: true })
    );
    cone.rotation.x = -Math.PI / 2;
    cone.scale.set(1.8, 0.35, 1);
    g.add(cone);
    return g;
  }

  const kizilelmaMesh = buildWingmanWireMesh(0x34d399);
  kizilelmaMesh.position.set(-22, 1.5, -11);
  tulgar3DGroup.add(kizilelmaMesh);

  const ankaMesh = buildWingmanWireMesh(0x38bdf8);
  ankaMesh.position.set(18, 2.5, 14);
  tulgar3DGroup.add(ankaMesh);

  const hostileJetMesh = buildWingmanWireMesh(0xef4444);
  hostileJetMesh.position.set(21, 4.8, -14);
  tulgar3DGroup.add(hostileJetMesh);

  scene.add(tulgar3DGroup);

  // 2. INNER CURVED 3D KAAN COCKPIT SHELL (~216 deg horizontal wraparound, ~122 deg vertical)
  const DOME_RADIUS = 24;
  const PHI_LENGTH = THREE.MathUtils.degToRad(216);
  const PHI_START = -Math.PI / 2 - PHI_LENGTH / 2;
  const THETA_LENGTH = THREE.MathUtils.degToRad(122);
  const THETA_START = (Math.PI - THETA_LENGTH) / 2;

  const domeGeo = new THREE.SphereGeometry(
    DOME_RADIUS,
    72,
    48,
    PHI_START,
    PHI_LENGTH,
    THETA_START,
    THETA_LENGTH
  );
  domeGeo.scale(-1, 1, 1);

  const dayTex = texLoader.load("assets/cockpit-day.jpg", onTexReady);
  const nightTex = texLoader.load("assets/cockpit-night.jpg", onTexReady);

  const dayMat = new THREE.MeshBasicMaterial({
    map: dayTex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1.0
  });
  const nightMat = new THREE.MeshBasicMaterial({
    map: nightTex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.0
  });

  const dayDome = new THREE.Mesh(domeGeo, dayMat);
  const nightDome = new THREE.Mesh(domeGeo, nightMat);
  scene.add(dayDome);
  scene.add(nightDome);

  // Convert normalized image (u, v) [0..1] to 3D World Vector on the Cockpit Dome
  function uvToDomeVector3(u, v, radiusOffset = 0) {
    const yawAngle = (u - 0.5) * PHI_LENGTH;
    const pitchAngle = (0.5 - v) * THETA_LENGTH;
    const r = DOME_RADIUS - radiusOffset;
    const cosP = Math.cos(pitchAngle);
    return new THREE.Vector3(
      Math.sin(yawAngle) * cosP * r,
      Math.sin(pitchAngle) * r,
      -Math.cos(yawAngle) * cosP * r
    );
  }

  // Live 60 FPS Collimated Holographic Fighter HUD Canvas in 3D Space
  const hudCanvas = document.createElement("canvas");
  hudCanvas.width = 512;
  hudCanvas.height = 512;
  const hctx = hudCanvas.getContext("2d");
  const hudTex = new THREE.CanvasTexture(hudCanvas);

  const hudPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(4.3, 4.3),
    new THREE.MeshBasicMaterial({
      map: hudTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  hudPlane.position.copy(uvToDomeVector3(0.50, 0.475, 11.5));
  scene.add(hudPlane);

  // Flight, TULGAR & Cockpit States
  let isNightMode = false;
  let nightBlend = 0;
  let isTulgarActive = false;
  let tulgarBlend = 0;
  let isAfterburner = false;
  let isTargetLocked = false;
  let isGyroEnabled = false;
  let isStoryTour = false;
  let storyStartTime = 0;

  let machVal = 1.24;
  let altVal = 41800;
  let gForceVal = 1.1;
  let bankRollPulse = 0;

  let targetYaw = 0;
  let targetPitch = -0.05;
  let curYaw = 0;
  let curPitch = -0.05;

  // Web Audio API Cockpit Turbine Hum & Lock-On Tone
  let audioCtx = null;
  let engineGain = null;
  let engineFilter = null;

  function ensureAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = new Ctx();

      const bufSize = audioCtx.sampleRate * 2;
      const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < bufSize; i++) {
        const w = Math.random() * 2 - 1;
        data[i] = (last + 0.035 * w) / 1.035;
        last = data[i];
        data[i] *= 2.2;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      engineFilter = audioCtx.createBiquadFilter();
      engineFilter.type = "lowpass";
      engineFilter.frequency.value = 175;

      engineGain = audioCtx.createGain();
      engineGain.gain.value = 0.035;

      src.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(audioCtx.destination);
      src.start();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
  }

  function playBeep(freq = 980, dur = 0.12) {
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.06, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  function playTulgarBootSfx(activating) {
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(activating ? 380 : 960, now);
    osc.frequency.exponentialRampToValueAtTime(activating ? 1180 : 320, now + 0.28);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.075, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.31);
  }

  // 4 Through-Hull 3D Tactical Targets for ASELSAN TULGAR Visor!
  const TULGAR_TARGETS = [
    {
      id: "kizilelma",
      cls: "friendly",
      label: "DOST • KIZILELMA KOL [1.4 KM]",
      pos: new THREE.Vector3(-22, 1.5, -11)
    },
    {
      id: "hostile-air",
      cls: "hostile",
      label: "HEDEF • SU-35 [11.2 KM]",
      pos: new THREE.Vector3(21, 4.8, -14)
    },
    {
      id: "sam-floor",
      cls: "warn",
      label: "YER TEHDİDİ • SAM RADARI [GÖVDE ALTI • 18.6 KM]",
      pos: new THREE.Vector3(-6, -15.5, -12)
    },
    {
      id: "anka3",
      cls: "friendly",
      label: "DOST • ANKA-3 [2.1 KM]",
      pos: new THREE.Vector3(18, 2.5, 14)
    }
  ];

  const tulgarTargetNodes = TULGAR_TARGETS.map((t) => {
    const el = document.createElement("div");
    el.className = `tulgar-target ${t.cls}`;
    el.innerHTML = `<div class="tt-box"></div><span class="tt-label">${t.label}</span>`;
    tulgarTargetsEl.appendChild(el);
    return { data: t, el };
  });

  function toggleTulgarMode(forceState) {
    ensureAudio();
    swipeHint.classList.add("hidden");
    isTulgarActive = typeof forceState === "boolean" ? forceState : !isTulgarActive;

    tulgarBtn.classList.toggle("active", isTulgarActive);
    tulgarBtnText.textContent = isTulgarActive ? "TULGAR Kask Aktif (Kapat)" : "TULGAR Kaskı Aktifleştir";
    tulgarVisor.hidden = !isTulgarActive;
    surroundMesh.visible = isTulgarActive;
    tulgar3DGroup.visible = isTulgarActive;

    playTulgarBootSfx(isTulgarActive);
    clampTargets();
  }

  tulgarBtn.addEventListener("click", () => toggleTulgarMode());

  function drawHudCanvas(tSec) {
    hctx.clearRect(0, 0, 512, 512);
    const col = isTargetLocked ? "#fbbf24" : "#34d399";
    hctx.strokeStyle = col;
    hctx.fillStyle = col;
    hctx.font = "700 18px 'Fira Code', monospace";

    if (!isNightMode) {
      hctx.lineWidth = 2.2;
      hctx.beginPath();
      hctx.arc(256, 250, 12, 0, Math.PI * 2);
      hctx.moveTo(226, 250); hctx.lineTo(244, 250);
      hctx.moveTo(268, 250); hctx.lineTo(286, 250);
      hctx.moveTo(256, 226); hctx.lineTo(256, 238);
      hctx.stroke();

      hctx.save();
      hctx.translate(256, 250);
      hctx.rotate(Math.sin(tSec * 0.9) * 0.04 + bankRollPulse * 0.35);
      for (const dy of [-56, 56]) {
        hctx.beginPath();
        hctx.moveTo(-68, dy); hctx.lineTo(-26, dy);
        hctx.moveTo(26, dy);  hctx.lineTo(68, dy);
        hctx.stroke();
      }
      hctx.restore();

      hctx.textAlign = "left";
      hctx.fillText(`M ${machVal.toFixed(2)}`, 54, 195);
      hctx.fillText(`${gForceVal.toFixed(1)} G`, 54, 325);

      hctx.textAlign = "right";
      hctx.fillText(`${Math.round(altVal)} FT`, 458, 195);
      const hdg = Math.round(((THREE.MathUtils.radToDeg(-curYaw) + 45) % 360 + 360) % 360);
      hctx.fillText(`HDG ${String(hdg).padStart(3, "0")}`, 458, 325);
    }

    if (isTargetLocked) {
      const lx = 256 + Math.sin(tSec * 1.8) * 24;
      const ly = 232 + Math.cos(tSec * 1.4) * 14;
      const pulse = 24 + Math.sin(tSec * 10) * 3;

      hctx.save();
      hctx.strokeStyle = "#ef4444";
      hctx.fillStyle = "#ef4444";
      hctx.lineWidth = 3;
      hctx.translate(lx, ly);
      hctx.rotate(Math.PI / 4);
      hctx.strokeRect(-pulse / 2, -pulse / 2, pulse, pulse);
      hctx.restore();

      hctx.fillStyle = "#fde047";
      hctx.textAlign = "center";
      hctx.font = "700 17px 'Fira Code', monospace";
      hctx.fillText("HEDEF KİLİTLİ • GÖKDOĞAN", 256, 392);
    } else if (isAfterburner) {
      hctx.fillStyle = "#fbbf24";
      hctx.textAlign = "center";
      hctx.font = "700 17px 'Fira Code', monospace";
      hctx.fillText(`ART YAKICI AKTİF • MACH ${machVal.toFixed(2)}`, 256, 392);
    }

    hudTex.needsUpdate = true;
  }

  // 6 Interactive 3D Cockpit Hotspots
  const HOTSPOTS = [
    {
      id: "left-wing",
      u: 0.13,
      v: 0.58,
      icon: "fa-jet-fighter",
      short: "Sol Stealth Kanat",
      color: "cyan",
      tag: "DÜŞÜK GÖRÜNÜRLÜK • AERODİNAMİK",
      title: "42° Ok Açılı Kompozit Stealth Kanat",
      desc: "Radar emici (RAM) karbon-kompozit kanat yapısı. Füzeler kanat altında değil gövde içinde taşındığı için radar dalgalarını geri yansıtmaz."
    },
    {
      id: "throttle",
      u: 0.28,
      v: 0.84,
      icon: "fa-gauge-high",
      short: "Çift Motor Gaz Kolu",
      color: "amber",
      tag: "SOL KONSOL • HOTAS İTKİ",
      title: "Çift Motor HOTAS Gaz Kolu",
      desc: "2 × 29.000 lb itki üreten çift motoru yönetir. Pilot elini gaz kolundan çekmeden radar, haberleşme ve art yakıcı (afterburner) sistemlerini ateşler.",
      actionLabel: "🔥 Art Yakıcıyı Ateşle (Afterburner)",
      actionFn: () => toggleAfterburner(true)
    },
    {
      id: "hud",
      u: 0.50,
      v: 0.45,
      icon: "fa-crosshairs",
      short: "Holografik HUD",
      color: "amber",
      tag: "OPTİK NİŞANGAH • AESA RADAR",
      title: "Geniş Açılı Holografik HUD & TULGAR",
      desc: "Ön HUD ekranına ek olarak ASELSAN TULGAR kask sistemi açıldığında pilot kafasını nereye çevirirse gövde arkasını 360 derece şeffaf olarak görür.",
      actionLabel: "🪖 TULGAR 360° Kask Görüşünü Aç",
      actionFn: () => toggleTulgarMode(true)
    },
    {
      id: "mfd",
      u: 0.50,
      v: 0.69,
      icon: "fa-microchip",
      short: "Panoramik Ekran",
      color: "cyan",
      tag: "MERKEZİ UÇUŞ BİLGİSAYARI • YAZILIM",
      title: "Bütünleşik Panoramik Dokunmatik Ekran",
      desc: "5. nesil KAAN'da eski analog göstergeler yoktur; milyonlarca satır uçuş yazılımıyla çalışan tek parça geniş dokunmatik görev ekranı tüm sensörleri birleştirir."
    },
    {
      id: "sidestick",
      u: 0.70,
      v: 0.81,
      icon: "fa-hand-fist",
      short: "Fly-By-Wire Lövye",
      color: "amber",
      tag: "SAĞ KONSOL • DİJİTAL UÇUŞ KONTROLÜ",
      title: "Sağ Yan Lövye (Fly-By-Wire Sidestick)",
      desc: "Panoramik ekranın önünü kapatmamak için sağ konsola yerleştirilmiştir. Pilotun uyguladığı basıncı saniyede yüzlerce kez uçuş bilgisayarına ileterek +9G manevra yaptırır.",
      actionLabel: "✈️ +9G Yatış Manevrası Test Et",
      actionFn: () => triggerBankManeuver()
    },
    {
      id: "right-wing",
      u: 0.87,
      v: 0.58,
      icon: "fa-shield-halved",
      short: "Sağ Stealth Kanat",
      color: "cyan",
      tag: "SÜPERSONİK 1.8 MACH • KANAT",
      title: "Süpersonik Elmas Kesitli Sağ Kanat",
      desc: "55.000 feet servis tavanında 1.8 Mach hıza çıkarken şok dalgalarını azaltan ince süpersonik profil ve kanopi üzerindeki altın/ITO radar kalkanı."
    }
  ];

  const hotspotDomList = HOTSPOTS.map((h) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `hotspot ${h.color === "amber" ? "amber" : ""}`;
    btn.innerHTML = `
      <span class="hotspot-ring"><i class="fa-solid ${h.icon}"></i></span>
      <span class="hotspot-tag">${h.short}</span>
    `;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openHotspotSheet(h);
    });
    hotspotsLayer.appendChild(btn);
    return { data: h, el: btn, worldPos: uvToDomeVector3(h.u, h.v, 1.5) };
  });

  function openHotspotSheet(h) {
    ensureAudio();
    playBeep(880, 0.09);
    targetYaw = -(h.u - 0.5) * PHI_LENGTH * 0.85;
    targetPitch = (0.5 - h.v) * THETA_LENGTH * 0.55;
    clampTargets();

    sheetTag.textContent = h.tag;
    sheetTitle.textContent = h.title;
    sheetDesc.textContent = h.desc;

    if (h.actionLabel && h.actionFn) {
      sheetActionBtn.hidden = false;
      sheetActionBtn.textContent = h.actionLabel;
      sheetActionBtn.onclick = () => {
        h.actionFn();
        infoSheet.hidden = true;
      };
    } else {
      sheetActionBtn.hidden = true;
      sheetActionBtn.onclick = null;
    }

    infoSheet.hidden = false;
  }

  sheetClose.addEventListener("click", () => {
    infoSheet.hidden = true;
  });

  // Dynamic Angle Clamp: In TULGAR Helmet Mode unlock FULL 360° & deep through-floor look!
  function getAngleLimits() {
    if (isTulgarActive) {
      return {
        maxYaw: Infinity,
        maxPitch: THREE.MathUtils.degToRad(75)
      };
    }
    const vFovRad = THREE.MathUtils.degToRad(camera.fov);
    const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * camera.aspect);
    const maxYaw = Math.max(0.28, PHI_LENGTH / 2 - hFovRad / 2 - 0.04);
    const maxPitch = Math.max(0.18, THETA_LENGTH / 2 - vFovRad / 2 - 0.04);
    return { maxYaw, maxPitch };
  }

  function clampTargets() {
    const { maxYaw, maxPitch } = getAngleLimits();
    if (Number.isFinite(maxYaw)) {
      targetYaw = Math.max(-maxYaw, Math.min(maxYaw, targetYaw));
    }
    targetPitch = Math.max(-maxPitch, Math.min(maxPitch, targetPitch));
  }

  // Natural 1:1 Touch & Mouse Drag with Momentum
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;
  let velYaw = 0;
  let velPitch = 0;

  function onPointerDown(x, y) {
    isDragging = true;
    prevX = x;
    prevY = y;
    velYaw = 0;
    velPitch = 0;
    swipeHint.classList.add("hidden");
    ensureAudio();
  }

  function onPointerMove(x, y) {
    if (!isDragging || isStoryTour) return;
    const dx = x - prevX;
    const dy = y - prevY;
    prevX = x;
    prevY = y;

    const sens = 0.0036;
    velYaw = dx * sens;
    velPitch = dy * sens;
    targetYaw += velYaw;
    targetPitch += velPitch;
    clampTargets();
    updateLookPillsFromYaw();
  }

  function onPointerUp() {
    isDragging = false;
  }

  wrap.addEventListener("mousedown", (e) => onPointerDown(e.clientX, e.clientY));
  window.addEventListener("mousemove", (e) => onPointerMove(e.clientX, e.clientY));
  window.addEventListener("mouseup", onPointerUp);

  wrap.addEventListener("touchstart", (e) => {
    if (e.touches.length === 1) {
      onPointerDown(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    if (e.touches.length === 1) {
      onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  window.addEventListener("touchend", onPointerUp);

  function updateLookPillsFromYaw() {
    const refMax = THREE.MathUtils.degToRad(65);
    let active = "center";
    if (targetYaw > refMax * 0.38) active = "left";
    else if (targetYaw < -refMax * 0.38) active = "right";
    lookBtns.forEach((b) => b.classList.toggle("active", b.dataset.look === active));
  }

  lookBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      ensureAudio();
      swipeHint.classList.add("hidden");
      infoSheet.hidden = true;
      const refYaw = isTulgarActive ? THREE.MathUtils.degToRad(68) : getAngleLimits().maxYaw * 0.88;
      if (btn.dataset.look === "left") {
        targetYaw = refYaw;
        targetPitch = -0.10;
      } else if (btn.dataset.look === "right") {
        targetYaw = -refYaw;
        targetPitch = -0.10;
      } else {
        targetYaw = 0;
        targetPitch = -0.04;
      }
      clampTargets();
      updateLookPillsFromYaw();
      playBeep(740, 0.07);
    });
  });

  modeToggleBtn.addEventListener("click", () => {
    ensureAudio();
    isNightMode = !isNightMode;
    modeToggleBtn.classList.toggle("active", isNightMode);
    modeToggleBtn.innerHTML = isNightMode
      ? '<i class="fa-solid fa-sun"></i><span>Gündüz</span>'
      : '<i class="fa-solid fa-moon"></i><span>Gece Modu</span>';
    playBeep(660, 0.1);
  });

  function toggleAfterburner(forceState) {
    ensureAudio();
    isAfterburner = typeof forceState === "boolean" ? forceState : !isAfterburner;
    afterburnerBtn.classList.toggle("active", isAfterburner);
    abVignette.classList.toggle("active", isAfterburner);
    if (audioCtx && engineFilter && engineGain) {
      engineFilter.frequency.setTargetAtTime(isAfterburner ? 360 : 175, audioCtx.currentTime, 0.3);
      engineGain.gain.setTargetAtTime(isAfterburner ? 0.085 : 0.035, audioCtx.currentTime, 0.3);
    }
    playBeep(isAfterburner ? 520 : 420, 0.15);
  }
  afterburnerBtn.addEventListener("click", () => toggleAfterburner());

  function toggleTargetLock(forceState) {
    ensureAudio();
    isTargetLocked = typeof forceState === "boolean" ? forceState : !isTargetLocked;
    lockBtn.classList.toggle("active", isTargetLocked);
    if (isTargetLocked) {
      targetYaw = 0;
      targetPitch = -0.02;
      playBeep(1320, 0.11);
      setTimeout(() => playBeep(1320, 0.14), 140);
    } else {
      playBeep(620, 0.09);
    }
  }
  lockBtn.addEventListener("click", () => toggleTargetLock());

  function triggerBankManeuver() {
    ensureAudio();
    bankRollPulse = 0.24;
    gForceVal = 8.4;
    playBeep(920, 0.14);
  }

  // UNIVERSAL BROWSER-INDEPENDENT GYROSCOPE ENGINE (DeviceMotionEvent.rotationRate MEMS Hardware Angular Velocity!)
  // Unlike DeviceOrientationEvent.alpha (which reverses between Chrome magnetometer and Instagram WebView),
  // physical MEMS rotationRate (deg/s around device X, Y, Z) follows identical right-hand-rule physics in EVERY browser!
  let lastMotionTs = 0;
  let deviceTiltBetaRad = THREE.MathUtils.degToRad(70); // upright default
  let receivedRotationRate = false;
  let gyroInvertSign = Number(localStorage.getItem("kaan_gyro_sign")) || 1;

  // Fallback orientation tracker ONLY if device has no MEMS devicemotion rotationRate
  let fallbackBaseAlpha = null;
  let fallbackBaseBeta = null;

  function handleDeviceOrientationForTilt(e) {
    if (typeof e.beta === "number") {
      deviceTiltBetaRad = THREE.MathUtils.degToRad(Math.max(10, Math.min(150, e.beta)));
    }
    // Fallback only when devicemotion.rotationRate isn't firing
    if (!receivedRotationRate && isGyroEnabled && !isDragging && !isStoryTour && e.alpha !== null) {
      if (fallbackBaseAlpha === null) {
        fallbackBaseAlpha = e.alpha;
        fallbackBaseBeta = e.beta || 70;
      }
      let dAlpha = e.alpha - fallbackBaseAlpha;
      if (dAlpha > 180) dAlpha -= 360;
      if (dAlpha < -180) dAlpha += 360;
      const dBeta = (e.beta || 70) - fallbackBaseBeta;
      targetYaw = THREE.MathUtils.degToRad(dAlpha) * gyroInvertSign;
      targetPitch = THREE.MathUtils.degToRad(dBeta) * 0.85 - 0.04;
      clampTargets();
      updateLookPillsFromYaw();
    }
  }

  function handleDeviceMotion(e) {
    if (!isGyroEnabled || isDragging || isStoryTour) return;
    const rr = e.rotationRate;
    if (!rr || (rr.alpha === null && rr.beta === null && rr.gamma === null)) return;

    const now = performance.now();
    if (!lastMotionTs) {
      lastMotionTs = now;
      return;
    }
    const dt = (now - lastMotionTs) / 1000;
    lastMotionTs = now;
    if (dt <= 0 || dt > 0.2) return;

    receivedRotationRate = true;

    // Project device angular velocity onto world vertical yaw axis & horizontal pitch axis
    const sinB = Math.sin(deviceTiltBetaRad);
    const cosB = Math.cos(deviceTiltBetaRad);

    // Right-hand rule: turning phone LEFT produces positive yawDegPerSec (+targetYaw = look LEFT);
    // turning phone RIGHT produces negative yawDegPerSec (-targetYaw = look RIGHT)!
    const yawDegPerSec = (rr.gamma || 0) * sinB + (rr.alpha || 0) * cosB;
    const pitchDegPerSec = rr.beta || 0;

    // Ignore tiny stationary sensor noise (< 0.8 deg/s)
    if (Math.abs(yawDegPerSec) > 0.8) {
      targetYaw += THREE.MathUtils.degToRad(yawDegPerSec) * dt * 1.15 * gyroInvertSign;
    }
    if (Math.abs(pitchDegPerSec) > 0.8) {
      targetPitch += THREE.MathUtils.degToRad(pitchDegPerSec) * dt * 1.05;
    }

    clampTargets();
    updateLookPillsFromYaw();
  }

  gyroCenterBtn.addEventListener("click", () => {
    targetYaw = 0;
    targetPitch = -0.04;
    fallbackBaseAlpha = null;
    playBeep(880, 0.08);
  });

  gyroFlipBtn.addEventListener("click", () => {
    gyroInvertSign *= -1;
    localStorage.setItem("kaan_gyro_sign", String(gyroInvertSign));
    fallbackBaseAlpha = null;
    playBeep(1120, 0.09);
  });

  gyroBtn.addEventListener("click", async () => {
    ensureAudio();
    swipeHint.classList.add("hidden");
    if (isGyroEnabled) {
      isGyroEnabled = false;
      gyroBtn.classList.remove("active");
      gyroCalibBar.hidden = true;
      window.removeEventListener("devicemotion", handleDeviceMotion);
      window.removeEventListener("deviceorientation", handleDeviceOrientationForTilt);
      return;
    }

    // Request iOS 13+ Motion & Orientation permissions if needed
    if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") {
      try {
        const p1 = await DeviceMotionEvent.requestPermission();
        if (p1 !== "granted") return;
      } catch {
        // continue to DeviceOrientation check
      }
    }
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      try {
        await DeviceOrientationEvent.requestPermission();
      } catch {
        // ignore
      }
    }

    lastMotionTs = 0;
    receivedRotationRate = false;
    fallbackBaseAlpha = null;
    isGyroEnabled = true;
    gyroBtn.classList.add("active");
    gyroCalibBar.hidden = false;
    window.addEventListener("deviceorientation", handleDeviceOrientationForTilt);
    window.addEventListener("devicemotion", handleDeviceMotion);
    playBeep(1040, 0.1);
  });

  // Story Automated Showcase Tour Mode (Includes TULGAR 360 See-Through Finale!)
  function startStoryTour() {
    ensureAudio();
    infoSheet.hidden = true;
    isStoryTour = true;
    storyStartTime = performance.now();
    document.body.classList.add("story-mode");
    storyExitBtn.hidden = false;
    storyBadge.hidden = false;
    isNightMode = false;
    toggleTulgarMode(false);
    toggleAfterburner(false);
    toggleTargetLock(false);
  }

  function stopStoryTour() {
    isStoryTour = false;
    document.body.classList.remove("story-mode");
    storyExitBtn.hidden = true;
    storyBadge.hidden = true;
    toggleTulgarMode(false);
  }

  storyTourBtn.addEventListener("click", startStoryTour);
  storyExitBtn.addEventListener("click", stopStoryTour);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isStoryTour) stopStoryTour();
  });

  let lastNow = performance.now();
  let lastTulgarLockId = null;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    const tSec = now / 1000;

    // Story Showcase Tour (~17s loop showcasing Left -> Right -> TULGAR 360 See-Through -> Afterburner!)
    if (isStoryTour) {
      const el = (now - storyStartTime) / 1000;
      const stdMaxYaw = THREE.MathUtils.degToRad(68);
      if (el < 3.0) {
        targetYaw = Math.sin((el / 3.0) * (Math.PI / 2)) * stdMaxYaw;
        targetPitch = -0.10;
      } else if (el < 6.8) {
        const k = (el - 3.0) / 3.8;
        targetYaw = THREE.MathUtils.lerp(stdMaxYaw, -stdMaxYaw, k);
        targetPitch = -0.12 + Math.sin(k * Math.PI) * 0.08;
      } else if (el < 12.5) {
        // Activate TULGAR 360 See-Through Helmet & look through floor at SAM radar & KIZILELMA!
        if (!isTulgarActive) toggleTulgarMode(true);
        const k = (el - 6.8) / 5.7;
        targetYaw = THREE.MathUtils.lerp(-stdMaxYaw, stdMaxYaw * 0.85, k);
        targetPitch = -0.45 * Math.sin(k * Math.PI); // dips down through cockpit floor!
      } else if (el < 16.5) {
        if (isTulgarActive) toggleTulgarMode(false);
        if (!isNightMode) isNightMode = true;
        if (!isAfterburner) toggleAfterburner(true);
        if (!isTargetLocked) toggleTargetLock(true);
        targetYaw = 0;
        targetPitch = 0.02;
      } else {
        storyStartTime = now;
        isNightMode = false;
        toggleTulgarMode(false);
        toggleAfterburner(false);
        toggleTargetLock(false);
      }
      clampTargets();
    } else if (!isDragging && !isGyroEnabled) {
      targetYaw += velYaw;
      targetPitch += velPitch;
      velYaw *= 0.91;
      velPitch *= 0.91;
      clampTargets();
    }

    // Smooth Day <-> Night & TULGAR X-Ray See-Through Blending!
    const desiredNight = isNightMode ? 1 : 0;
    nightBlend += (desiredNight - nightBlend) * dt * 4.0;

    const desiredTulgar = isTulgarActive ? 1 : 0;
    tulgarBlend += (desiredTulgar - tulgarBlend) * dt * 4.5;

    // When TULGAR Helmet is active, cockpit structure fades to 38% ghost X-Ray transparency so pilot sees 360° through airframe!
    const hullAlpha = THREE.MathUtils.lerp(1.0, 0.36, tulgarBlend);
    dayMat.opacity = (1 - nightBlend * 0.85) * hullAlpha;
    nightMat.opacity = nightBlend * hullAlpha;

    // Animate 3D Synthetic Terrain & Wingmen in TULGAR Mode
    if (isTulgarActive) {
      terrainWire.position.z = ((tSec * 14) % 10);
      kizilelmaMesh.position.y = 1.5 + Math.sin(tSec * 1.6) * 0.45;
      hostileJetMesh.position.y = 4.8 + Math.cos(tSec * 1.3) * 0.6;
    }

    const desiredMach = isAfterburner ? 1.84 : 1.24;
    machVal += (desiredMach - machVal) * dt * 1.8;
    altVal += (isAfterburner ? 65 : 8) * dt;
    bankRollPulse *= Math.pow(0.2, dt);
    gForceVal += ((isAfterburner ? 3.6 : 1.1) - gForceVal) * dt * 2.2;

    curYaw += (targetYaw - curYaw) * Math.min(1, dt * 9.0);
    curPitch += (targetPitch - curPitch) * Math.min(1, dt * 9.0);

    const shake = isAfterburner ? (Math.random() - 0.5) * 0.005 : 0;
    camera.rotation.y = curYaw + shake;
    camera.rotation.x = curPitch + shake;
    camera.rotation.z = Math.sin(tSec * 0.8) * 0.008 + bankRollPulse;

    // Top Compass Indicator
    const refLimit = THREE.MathUtils.degToRad(75);
    const wrappedYaw = ((curYaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    const norm = Math.max(-1, Math.min(1, -wrappedYaw / refLimit));
    compassDot.style.left = `${(norm * 0.44 + 0.5) * 100}%`;

    // Update TULGAR Helmet Visor Telemetry & Off-Boresight Look-and-Shoot Target Locking!
    const w = window.innerWidth;
    const h = window.innerHeight;

    if (isTulgarActive) {
      const azmDeg = Math.round(((THREE.MathUtils.radToDeg(-wrappedYaw)) % 360 + 360) % 360);
      const elvDeg = Math.round(THREE.MathUtils.radToDeg(curPitch));
      visorCoords.textContent = `AZM ${String(azmDeg).padStart(3, "0")}° • ELV ${elvDeg >= 0 ? "+" : ""}${elvDeg}°`;

      let lockedTarget = null;
      tulgarTargetNodes.forEach((node) => {
        const p = node.data.pos.clone().project(camera);
        if (p.z > 1 || p.x < -1.15 || p.x > 1.15 || p.y < -1.15 || p.y > 1.15) {
          node.el.style.opacity = "0";
        } else {
          const sx = (p.x * 0.5 + 0.5) * w;
          const sy = (-p.y * 0.5 + 0.5) * h;
          node.el.style.left = `${sx.toFixed(1)}px`;
          node.el.style.top = `${sy.toFixed(1)}px`;
          node.el.style.opacity = "1";

          // Check distance to helmet center visor reticle (0, 0 in NDC)
          const distNdc = Math.hypot(p.x, p.y);
          if (distNdc < 0.28 && node.data.cls !== "friendly") {
            lockedTarget = node.data;
          }
        }
      });

      if (lockedTarget) {
        visorReticle.classList.add("locked");
        visorLockLabel.textContent = `KASK KİLİDİ: ${lockedTarget.label.split("•")[1].trim()}`;
        if (lastTulgarLockId !== lockedTarget.id) {
          lastTulgarLockId = lockedTarget.id;
          playBeep(1360, 0.1);
        }
      } else {
        lastTulgarLockId = null;
        visorReticle.classList.remove("locked");
        visorLockLabel.textContent = curPitch < -0.25
          ? "GÖVDE ALTI X-RAY SENSÖR GÖRÜŞÜ"
          : "TULGAR KASK İZLEYİCİ AKTİF";
      }
    }

    drawHudCanvas(tSec);
    renderer.render(scene, camera);

    // Project 3D Cockpit Hotspots
    hotspotDomList.forEach((item) => {
      const p = item.worldPos.clone().project(camera);
      if (isTulgarActive || p.z > 1 || p.x < -1.08 || p.x > 1.08 || p.y < -1.08 || p.y > 1.08) {
        item.el.style.opacity = "0";
        item.el.style.pointerEvents = "none";
      } else {
        const sx = (p.x * 0.5 + 0.5) * w;
        const sy = (-p.y * 0.5 + 0.5) * h;
        item.el.style.left = `${sx.toFixed(1)}px`;
        item.el.style.top = `${sy.toFixed(1)}px`;
        item.el.style.opacity = isStoryTour ? "0.7" : "1";
        item.el.style.pointerEvents = isStoryTour ? "none" : "auto";
      }
    });
  }

  requestAnimationFrame(animate);

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    clampTargets();
  });
})();
