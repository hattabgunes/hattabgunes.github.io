(function () {
  const wrap = document.getElementById("cockpitCanvasWrap");
  const hotspotsLayer = document.getElementById("hotspotsLayer");
  const compassDot = document.getElementById("compassDot");
  const swipeHint = document.getElementById("swipeHint");
  const loaderOverlay = document.getElementById("loaderOverlay");
  const abVignette = document.getElementById("abVignette");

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

  // Three.js Curved 3D Panoramic Cockpit Shell
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  wrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.rotation.order = "YXZ";

  // Panoramic Dome Arc Parameters (~216 deg horizontal wraparound, ~122 deg vertical)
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
  // Invert X scale so interior texture faces pilot un-mirrored (u=0 on left wing, u=1 on right wing!)
  domeGeo.scale(-1, 1, 1);

  const texLoader = new THREE.TextureLoader();
  let loadedCount = 0;
  function onTexReady(tex) {
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    loadedCount += 1;
    if (loadedCount >= 1) {
      loaderOverlay.classList.add("done");
    }
  }

  const dayTex = texLoader.load("assets/cockpit-day.jpg", onTexReady);
  const nightTex = texLoader.load("assets/cockpit-night.jpg", onTexReady);

  const dayMat = new THREE.MeshBasicMaterial({ map: dayTex, side: THREE.DoubleSide });
  const nightMat = new THREE.MeshBasicMaterial({
    map: nightTex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0
  });

  const dayDome = new THREE.Mesh(domeGeo, dayMat);
  const nightDome = new THREE.Mesh(domeGeo, nightMat);
  scene.add(dayDome);
  scene.add(nightDome);

  // Convert normalized image (u, v) [0..1] to 3D World Vector on the Cockpit Dome!
  function uvToDomeVector3(u, v, radiusOffset = 0) {
    // At u = 0.5, yaw = 0 (facing -Z). u < 0.5 is LEFT (-X), u > 0.5 is RIGHT (+X).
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

  // Live 60 FPS Collimated Holographic Fighter HUD Canvas in 3D Space!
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

  // Flight & Cockpit States
  let isNightMode = false;
  let nightBlend = 0;
  let isAfterburner = false;
  let isTargetLocked = false;
  let isGyroEnabled = false;
  let isStoryTour = false;
  let storyStartTime = 0;

  let machVal = 1.24;
  let altVal = 41800;
  let gForceVal = 1.1;
  let bankRollPulse = 0;

  // Pilot Head Rotation (Yaw = Left/Right, Pitch = Up/Down)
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

  function drawHudCanvas(tSec) {
    hctx.clearRect(0, 0, 512, 512);
    const col = isTargetLocked ? "#fbbf24" : "#34d399";
    hctx.strokeStyle = col;
    hctx.fillStyle = col;
    hctx.font = "700 18px 'Fira Code', monospace";

    // In Day Mode draw full collimated HUD on the clear glass; in Night Mode draw clean lock/boost telemetry
    if (!isNightMode) {
      hctx.lineWidth = 2.2;
      // Bore-sight flight path vector
      hctx.beginPath();
      hctx.arc(256, 250, 12, 0, Math.PI * 2);
      hctx.moveTo(226, 250); hctx.lineTo(244, 250);
      hctx.moveTo(268, 250); hctx.lineTo(286, 250);
      hctx.moveTo(256, 226); hctx.lineTo(256, 238);
      hctx.stroke();

      // Pitch ladder bars tilting subtly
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

      // Left Speed Tape & Right Altitude Tape
      hctx.textAlign = "left";
      hctx.fillText(`M ${machVal.toFixed(2)}`, 54, 195);
      hctx.fillText(`${gForceVal.toFixed(1)} G`, 54, 325);

      hctx.textAlign = "right";
      hctx.fillText(`${Math.round(altVal)} FT`, 458, 195);
      const hdg = Math.round(((THREE.MathUtils.radToDeg(-curYaw) + 45) % 360 + 360) % 360);
      hctx.fillText(`HDG ${String(hdg).padStart(3, "0")}`, 458, 325);
    }

    // Target Lock Diamond & Gökdoğan Ready Cue (visible in both Day & Night modes!)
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
      title: "Geniş Açılı Holografik HUD",
      desc: "ASELSAN AESA radardan ve kızılötesi sensörlerden gelen hedef kilit bilgilerini doğrudan pilotun görüş açısına sonsuz odaklı yansıtır.",
      actionLabel: "🎯 AESA Radar Hedef Kilidi Aç",
      actionFn: () => toggleTargetLock(true)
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
    // Smoothly center camera toward tapped hotspot
    targetYaw = -(h.u - 0.5) * PHI_LENGTH * 0.85;
    targetPitch = (0.5 - h.v) * THETA_LENGTH * 0.55;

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

  // Dynamic Aspect-Aware Angle Clamp so Edges of Dome NEVER Show on Any Device!
  function getAngleLimits() {
    const vFovRad = THREE.MathUtils.degToRad(camera.fov);
    const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * camera.aspect);
    const maxYaw = Math.max(0.28, PHI_LENGTH / 2 - hFovRad / 2 - 0.04);
    const maxPitch = Math.max(0.18, THETA_LENGTH / 2 - vFovRad / 2 - 0.04);
    return { maxYaw, maxPitch };
  }

  function clampTargets() {
    const { maxYaw, maxPitch } = getAngleLimits();
    targetYaw = Math.max(-maxYaw, Math.min(maxYaw, targetYaw));
    targetPitch = Math.max(-maxPitch, Math.min(maxPitch, targetPitch));
  }

  // Smooth Touch & Mouse Drag with Momentum!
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

    // Dragging/turning left looks LEFT (+yaw), dragging/turning right looks RIGHT (-yaw)
    const sens = 0.0036;
    velYaw = -dx * sens;
    velPitch = -dy * sens;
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

  // Quick Look Buttons (Left / Center / Right)
  function updateLookPillsFromYaw() {
    const { maxYaw } = getAngleLimits();
    let active = "center";
    if (targetYaw > maxYaw * 0.38) active = "left";
    else if (targetYaw < -maxYaw * 0.38) active = "right";
    lookBtns.forEach((b) => b.classList.toggle("active", b.dataset.look === active));
  }

  lookBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      ensureAudio();
      swipeHint.classList.add("hidden");
      infoSheet.hidden = true;
      const { maxYaw } = getAngleLimits();
      if (btn.dataset.look === "left") {
        // Positive Y rotation in Three.js turns camera LEFT (-X)
        targetYaw = maxYaw * 0.88;
        targetPitch = -0.14;
      } else if (btn.dataset.look === "right") {
        // Negative Y rotation turns camera RIGHT (+X)
        targetYaw = -maxYaw * 0.88;
        targetPitch = -0.14;
      } else {
        targetYaw = 0;
        targetPitch = -0.04;
      }
      clampTargets();
      updateLookPillsFromYaw();
      playBeep(740, 0.07);
    });
  });

  // Day / Night Mode Toggle
  modeToggleBtn.addEventListener("click", () => {
    ensureAudio();
    isNightMode = !isNightMode;
    modeToggleBtn.classList.toggle("active", isNightMode);
    modeToggleBtn.innerHTML = isNightMode
      ? '<i class="fa-solid fa-sun"></i><span>Gündüz</span>'
      : '<i class="fa-solid fa-moon"></i><span>Gece Modu</span>';
    playBeep(660, 0.1);
  });

  // Afterburner Action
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

  // Target Lock Action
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

  // Mobile Gyroscope (True 3D W3C Quaternion — Zero Gimbal Lock, True Left/Right/Up/Down!)
  let baseInvQuat = null;
  const gyroZee = new THREE.Vector3(0, 0, 1);
  const gyroEuler = new THREE.Euler();
  const gyroQ0 = new THREE.Quaternion();
  const gyroQ1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));
  const relEuler = new THREE.Euler(0, 0, 0, "YXZ");

  function deviceOrientationToQuat(alphaDeg, betaDeg, gammaDeg) {
    const orientAngle = (screen.orientation && typeof screen.orientation.angle === "number")
      ? screen.orientation.angle
      : (window.orientation || 0);
    const alpha = THREE.MathUtils.degToRad(alphaDeg || 0);
    const beta = THREE.MathUtils.degToRad(betaDeg || 0);
    const gamma = THREE.MathUtils.degToRad(gammaDeg || 0);
    const orient = THREE.MathUtils.degToRad(orientAngle);

    gyroEuler.set(beta, alpha, -gamma, "YXZ");
    const q = new THREE.Quaternion().setFromEuler(gyroEuler);
    q.multiply(gyroQ1);
    q.multiply(gyroQ0.setFromAxisAngle(gyroZee, -orient));
    return q;
  }

  function handleOrientation(e) {
    if (!isGyroEnabled || isDragging || isStoryTour) return;
    if (e.beta === null && e.gamma === null && e.alpha === null) return;

    const curQ = deviceOrientationToQuat(e.alpha, e.beta, e.gamma);
    if (!baseInvQuat) {
      baseInvQuat = curQ.clone().invert();
    }
    const relQ = baseInvQuat.clone().multiply(curQ);
    relEuler.setFromQuaternion(relQ, "YXZ");

    targetYaw = -relEuler.y * 1.2 + relEuler.z * 0.45;
    targetPitch = relEuler.x * 1.05 - 0.04;
    clampTargets();
    updateLookPillsFromYaw();
  }

  gyroBtn.addEventListener("click", async () => {
    ensureAudio();
    swipeHint.classList.add("hidden");
    if (isGyroEnabled) {
      isGyroEnabled = false;
      gyroBtn.classList.remove("active");
      window.removeEventListener("deviceorientation", handleOrientation);
      return;
    }

    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      try {
        const perm = await DeviceOrientationEvent.requestPermission();
        if (perm !== "granted") return;
      } catch {
        return;
      }
    }

    baseInvQuat = null;
    isGyroEnabled = true;
    gyroBtn.classList.add("active");
    window.addEventListener("deviceorientation", handleOrientation);
    playBeep(1040, 0.1);
  });

  // Story Automated Showcase Tour Mode (For Easy 9:16 Story Video Recording!)
  function startStoryTour() {
    ensureAudio();
    infoSheet.hidden = true;
    isStoryTour = true;
    storyStartTime = performance.now();
    document.body.classList.add("story-mode");
    storyExitBtn.hidden = false;
    storyBadge.hidden = false;
    isNightMode = false;
    toggleAfterburner(false);
    toggleTargetLock(false);
  }

  function stopStoryTour() {
    isStoryTour = false;
    document.body.classList.remove("story-mode");
    storyExitBtn.hidden = true;
    storyBadge.hidden = true;
  }

  storyTourBtn.addEventListener("click", startStoryTour);
  storyExitBtn.addEventListener("click", stopStoryTour);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isStoryTour) stopStoryTour();
  });

  // Main 60 FPS Render Loop
  let lastNow = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    const tSec = now / 1000;

    // Story Showcase Automated Camera Choreography (~15s smooth loop!)
    if (isStoryTour) {
      const el = (now - storyStartTime) / 1000;
      const { maxYaw } = getAngleLimits();
      if (el < 3.2) {
        // 0..3.2s: Pan smoothly to Left Wing & HOTAS Throttle
        targetYaw = Math.sin((el / 3.2) * (Math.PI / 2)) * maxYaw * 0.92;
        targetPitch = -0.10;
      } else if (el < 7.2) {
        // 3.2..7.2s: Sweep across Center Dashboard all the way to Right Sidestick & Right Wing!
        const k = (el - 3.2) / 4.0;
        targetYaw = THREE.MathUtils.lerp(maxYaw * 0.92, -maxYaw * 0.92, k);
        targetPitch = -0.12 + Math.sin(k * Math.PI) * 0.08;
      } else if (el < 10.5) {
        // 7.2..10.5s: Return Center, Switch to Night Stealth Mode & Lock AESA Radar!
        const k = (el - 7.2) / 3.3;
        targetYaw = THREE.MathUtils.lerp(-maxYaw * 0.92, 0, Math.min(1, k * 1.4));
        targetPitch = -0.02;
        if (!isNightMode) isNightMode = true;
        if (el > 8.4 && !isTargetLocked) toggleTargetLock(true);
      } else if (el < 14.5) {
        // 10.5..14.5s: Ignite Afterburner Boost!
        if (!isAfterburner) toggleAfterburner(true);
        targetYaw = Math.sin(el * 1.5) * 0.12;
        targetPitch = 0.04;
      } else {
        // Reset tour loop
        storyStartTime = now;
        isNightMode = false;
        toggleAfterburner(false);
        toggleTargetLock(false);
      }
      clampTargets();
    } else if (!isDragging && !isGyroEnabled) {
      // Gentle inertia decay
      targetYaw += velYaw;
      targetPitch += velPitch;
      velYaw *= 0.91;
      velPitch *= 0.91;
      clampTargets();
    }

    // Smooth Day <-> Night Crossfade
    const desiredNight = isNightMode ? 1 : 0;
    nightBlend += (desiredNight - nightBlend) * dt * 4.0;
    nightMat.opacity = nightBlend;

    // Flight telemetry physics
    const desiredMach = isAfterburner ? 1.84 : 1.24;
    machVal += (desiredMach - machVal) * dt * 1.8;
    altVal += (isAfterburner ? 65 : 8) * dt;
    bankRollPulse *= Math.pow(0.2, dt);
    gForceVal += ((isAfterburner ? 3.6 : 1.1) - gForceVal) * dt * 2.2;

    // Smooth damped camera rotation + subtle afterburner vibration
    curYaw += (targetYaw - curYaw) * Math.min(1, dt * 8.5);
    curPitch += (targetPitch - curPitch) * Math.min(1, dt * 8.5);

    const shake = isAfterburner ? (Math.random() - 0.5) * 0.005 : 0;
    camera.rotation.y = curYaw + shake;
    camera.rotation.x = curPitch + shake;
    camera.rotation.z = Math.sin(tSec * 0.8) * 0.008 + bankRollPulse;

    // Update top compass indicator (curYaw > 0 is LEFT, curYaw < 0 is RIGHT)
    const { maxYaw } = getAngleLimits();
    const norm = Math.max(-1, Math.min(1, -curYaw / Math.max(0.01, maxYaw)));
    compassDot.style.left = `${(norm * 0.44 + 0.5) * 100}%`;

    // Update live 3D HUD canvas
    drawHudCanvas(tSec);

    renderer.render(scene, camera);

    // Project 3D Hotspot Positions onto 2D Screen
    const w = window.innerWidth;
    const h = window.innerHeight;
    hotspotDomList.forEach((item) => {
      const p = item.worldPos.clone().project(camera);
      if (p.z > 1 || p.x < -1.08 || p.x > 1.08 || p.y < -1.08 || p.y > 1.08) {
        item.el.style.opacity = "0";
        item.el.style.pointerEvents = "none";
      } else {
        const sx = (p.x * 0.5 + 0.5) * w;
        const sy = (-p.y * 0.5 + 0.5) * h;
        item.el.style.left = `${sx.toFixed(1)}px`;
        item.el.style.top = `${sy.toFixed(1)}px`;
        item.el.style.opacity = isStoryTour ? "0.75" : "1";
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
