import * as THREE from '../anka-ai/vendor/three.module.min.js';

// =======================================================
//  1. 3D DRİFT GİRİŞ PORTALI (Three.js + Canvas Yedek)
// =======================================================
const driftPortal = document.getElementById('driftPortal');
const driftCanvas = document.getElementById('driftCanvas');
const skipDriftBtn = document.getElementById('skipDriftBtn');
const replayDriftBtn = document.getElementById('replayDriftBtn');
const teleSpeed = document.getElementById('teleSpeed');
const teleAngle = document.getElementById('teleAngle');
const driftStatusText = document.getElementById('driftStatusText');
const driftPercent = document.getElementById('driftPercent');
const driftProgressFill = document.getElementById('driftProgressFill');

const DRIFT_DURATION = 3400; // ms
let driftStartTime = performance.now();
let portalClosed = false;
let animHandle = null;

function openShowcasePage() {
  if (portalClosed) return;
  portalClosed = true;
  driftPortal.classList.add('is-hidden');
  document.body.classList.remove('portal-locked');
  triggerReveals();
}

function replayDriftPortal() {
  portalClosed = false;
  driftStartTime = performance.now();
  driftPortal.classList.remove('is-hidden');
  document.body.classList.add('portal-locked');
  window.scrollTo({ top: 0, behavior: 'instant' });
  resetDriftEffects();
}

skipDriftBtn.addEventListener('click', openShowcasePage);
driftCanvas.addEventListener('click', openShowcasePage);
replayDriftBtn.addEventListener('click', replayDriftPortal);

// ----- 3D SAHNE & SPOR OTOMOBİL -----
let resetDriftEffects = () => {};

function initThreeDrift() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: driftCanvas,
      antialias: true,
      alpha: true,
    });
  } catch (_) {
    initFallbackCanvasDrift();
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050811, 0.045);

  const camera = new THREE.PerspectiveCamera(
    46,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 6.2, 10.6);
  camera.lookAt(0, 0.4, 0);

  // Işıklar
  scene.add(new THREE.AmbientLight(0x94a3b8, 0.9));

  const amberLight = new THREE.PointLight(0xf59e0b, 3.6, 26);
  amberLight.position.set(-4.5, 5.5, 4);
  scene.add(amberLight);

  const cyanLight = new THREE.PointLight(0x06b6d4, 3.2, 26);
  cyanLight.position.set(4.5, 5, -3);
  scene.add(cyanLight);

  const topSpot = new THREE.DirectionalLight(0xffffff, 1.4);
  topSpot.position.set(2, 10, 5);
  scene.add(topSpot);

  // Zemin Asfalt & Parlayan Drift Pist Çemberleri
  const floorGeo = new THREE.PlaneGeometry(50, 50);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x060b16,
    roughness: 0.72,
    metalness: 0.25,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const grid = new THREE.GridHelper(32, 32, 0x1e293b, 0x0f172a);
  grid.position.y = 0.01;
  scene.add(grid);

  const ringInner = new THREE.Mesh(
    new THREE.RingGeometry(2.4, 2.48, 64),
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
    })
  );
  ringInner.rotation.x = -Math.PI / 2;
  ringInner.position.y = 0.02;
  scene.add(ringInner);

  const ringOuter = new THREE.Mesh(
    new THREE.RingGeometry(3.8, 3.86, 64),
    new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.3,
    })
  );
  ringOuter.rotation.x = -Math.PI / 2;
  ringOuter.position.y = 0.02;
  scene.add(ringOuter);

  // 3D Spor Otomobil Grubu
  const car = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x111c33,
    metalness: 0.78,
    roughness: 0.22,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0x78350f,
    metalness: 0.5,
    roughness: 0.3,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x020617,
    metalness: 0.9,
    roughness: 0.08,
  });
  const headGlowMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  const tailGlowMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

  // Alt şasi
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.46, 3.6), bodyMat);
  chassis.position.y = 0.44;
  car.add(chassis);

  // Ön kaput eğimi + splitter
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.16, 1.25), bodyMat);
  hood.position.set(0, 0.66, 0.95);
  hood.rotation.x = 0.1;
  car.add(hood);

  const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.08, 0.32), accentMat);
  splitter.position.set(0, 0.23, 1.72);
  car.add(splitter);

  // Kabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.46, 1.65), glassMat);
  cabin.position.set(0, 0.86, -0.2);
  car.add(cabin);

  // Arka Spoiler Kanat
  const wing = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.07, 0.32), accentMat);
  wing.position.set(0, 0.96, -1.62);
  car.add(wing);

  // Yan yarış şeridi
  const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 2.7), accentMat);
  stripeL.position.set(-0.87, 0.46, 0);
  car.add(stripeL);
  const stripeR = stripeL.clone();
  stripeR.position.x = 0.87;
  car.add(stripeR);

  // Ön Farlar & Yere Yansıyan Işık Konileri
  const headBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.08), headGlowMat);
  headBar.position.set(-0.56, 0.5, 1.81);
  car.add(headBar);
  const headBarR = headBar.clone();
  headBarR.position.x = 0.56;
  car.add(headBarR);

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beamGeo = new THREE.ConeGeometry(0.85, 3.8, 16, 1, true);
  const beamL = new THREE.Mesh(beamGeo, beamMat);
  beamL.rotation.x = -Math.PI / 2;
  beamL.position.set(-0.55, 0.36, 3.7);
  car.add(beamL);
  const beamR = beamL.clone();
  beamR.position.x = 0.55;
  car.add(beamR);

  // Arka LED Stop Barı
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.12, 0.08), tailGlowMat);
  tailBar.position.set(0, 0.56, -1.81);
  car.add(tailBar);

  // 4 Tekerlek (Ön tekerlekler drift sırasında kontraya dönecek)
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 20);
  wheelGeo.rotateZ(Math.PI / 2);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.85 });
  const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.28, 12);
  rimGeo.rotateZ(Math.PI / 2);
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.85,
    roughness: 0.2,
  });

  const wheels = [];
  const wheelOffsets = [
    [-0.88, 0.36, 1.16, true],
    [0.88, 0.36, 1.16, true],
    [-0.88, 0.36, -1.16, false],
    [0.88, 0.36, -1.16, false],
  ];

  wheelOffsets.forEach(([x, y, z, isFront]) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    const spin = new THREE.Group();
    spin.add(new THREE.Mesh(wheelGeo, tireMat));
    spin.add(new THREE.Mesh(rimGeo, rimMat));
    pivot.add(spin);
    car.add(pivot);
    wheels.push({ pivot, spin, isFront });
  });

  scene.add(car);

  // Duman & Lastik İzi Havuzu
  const smokePool = [];
  const skidMarks = [];
  const smokeGeo = new THREE.SphereGeometry(0.28, 10, 10);
  const skidGeo = new THREE.PlaneGeometry(0.26, 0.55);

  function spawnSmoke(wx, wz) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xcbd5e1,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const m = new THREE.Mesh(smokeGeo, mat);
    m.position.set(wx + (Math.random() - 0.5) * 0.3, 0.22, wz + (Math.random() - 0.5) * 0.3);
    scene.add(m);
    smokePool.push({ mesh: m, life: 0, maxLife: 0.85 });
  }

  function spawnSkid(wx, wz, yaw) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const s = new THREE.Mesh(skidGeo, mat);
    s.rotation.x = -Math.PI / 2;
    s.rotation.z = yaw;
    s.position.set(wx, 0.025, wz);
    scene.add(s);
    skidMarks.push({ mesh: s, life: 0 });
  }

  resetDriftEffects = () => {
    smokePool.forEach((p) => scene.remove(p.mesh));
    smokePool.length = 0;
    skidMarks.forEach((s) => scene.remove(s.mesh));
    skidMarks.length = 0;
  };

  let lastFx = 0;

  function animate(now) {
    animHandle = requestAnimationFrame(animate);

    if (!portalClosed) {
      const elapsed = now - driftStartTime;
      const t = Math.min(elapsed / DRIFT_DURATION, 1);

      // Drift yörüngesi (Ekranın tam ortasında keskin power-slide!)
      let posX = 0;
      let posZ = 0;
      let heading = 0;
      let slipAngle = 0;
      let speedKmh = 0;

      if (t < 0.22) {
        // 1. Faz: Hızlı giriş
        const k = t / 0.22;
        posX = -6.5 + k * 4.2;
        posZ = 2.8 - k * 2.2;
        heading = Math.PI * 0.65;
        slipAngle = k * 0.35;
        speedKmh = Math.round(70 + k * 78);
        driftStatusText.textContent = 'Giriş Hızlanması...';
      } else if (t < 0.82) {
        // 2. Faz: Merkezde 270 derece dumanlı DRİFT!
        const k = (t - 0.22) / 0.6;
        const orbitAngle = -Math.PI * 0.75 + k * Math.PI * 1.9;
        const radius = 2.45 * (1 - k * 0.35);
        posX = Math.cos(orbitAngle) * radius;
        posZ = Math.sin(orbitAngle) * radius;
        const tangentYaw = Math.atan2(-Math.cos(orbitAngle), Math.sin(orbitAngle));
        slipAngle = 0.72 * Math.sin(k * Math.PI); // ~41 derece yanlama!
        heading = tangentYaw - slipAngle;
        speedKmh = Math.round(148 - k * 34);
        driftStatusText.textContent = 'Ekran Ortasında Drift Çekiliyor...';

        if (now - lastFx > 35) {
          lastFx = now;
          const rearLeft = new THREE.Vector3(-0.85, 0, -1.2).applyAxisAngle(
            new THREE.Vector3(0, 1, 0),
            heading
          );
          const rearRight = new THREE.Vector3(0.85, 0, -1.2).applyAxisAngle(
            new THREE.Vector3(0, 1, 0),
            heading
          );
          spawnSkid(posX + rearLeft.x, posZ + rearLeft.z, heading);
          spawnSkid(posX + rearRight.x, posZ + rearRight.z, heading);
          spawnSmoke(posX + rearLeft.x, posZ + rearLeft.z);
          spawnSmoke(posX + rearRight.x, posZ + rearRight.z);
        }
      } else {
        // 3. Faz: Kameraya doğru hizalanıp duruş
        const k = (t - 0.82) / 0.18;
        posX = 0.9 * (1 - k);
        posZ = 0.8 * (1 - k);
        heading = 0.45 * (1 - k);
        slipAngle = 0;
        speedKmh = Math.round(114 * (1 - k));
        driftStatusText.textContent = 'OTOAPEX Tanıtımı Açılıyor!';
      }

      car.position.set(posX, 0, posZ);
      car.rotation.y = heading;
      car.rotation.z = -slipAngle * 0.12; // Süspansiyon yatması

      wheels.forEach((w) => {
        w.spin.rotation.x += 0.35;
        if (w.isFront) {
          w.pivot.rotation.y = slipAngle * 0.72; // Kontra direksiyon!
        }
      });

      // Kamera hafif takip
      camera.position.x = posX * 0.25;
      camera.position.y = 5.9 - t * 0.8;
      camera.position.z = 10.2 - t * 1.1;
      camera.lookAt(posX * 0.35, 0.55, posZ * 0.35);

      // HUD Güncelleme
      teleSpeed.textContent = `${speedKmh} km/h`;
      teleAngle.textContent = `${Math.round((Math.abs(slipAngle) * 180) / Math.PI)}°`;
      const pct = Math.round(t * 100);
      driftPercent.textContent = `${pct}%`;
      driftProgressFill.style.width = `${pct}%`;

      if (t >= 1) {
        openShowcasePage();
      }
    }

    // Duman & lastik izi animasyonu
    for (let i = smokePool.length - 1; i >= 0; i--) {
      const p = smokePool[i];
      p.life += 0.018;
      p.mesh.position.y += 0.025;
      const sc = 1 + p.life * 2.8;
      p.mesh.scale.set(sc, sc * 0.8, sc);
      p.mesh.material.opacity = Math.max(0, 0.45 * (1 - p.life / p.maxLife));
      if (p.life >= p.maxLife) {
        scene.remove(p.mesh);
        smokePool.splice(i, 1);
      }
    }

    for (let i = skidMarks.length - 1; i >= 0; i--) {
      const s = skidMarks[i];
      s.life += 0.01;
      s.mesh.material.opacity = Math.max(0, 0.55 * (1 - s.life / 2.2));
      if (s.life >= 2.2) {
        scene.remove(s.mesh);
        skidMarks.splice(i, 1);
      }
    }

    ringInner.rotation.z += 0.004;
    ringOuter.rotation.z -= 0.003;
    renderer.render(scene, camera);
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  animate(performance.now());
}

// WebGL desteklenmiyorsa basit Canvas 2D drift yedeği
function initFallbackCanvasDrift() {
  const ctx = driftCanvas.getContext('2d');
  if (!ctx) {
    setTimeout(openShowcasePage, 1200);
    return;
  }
  function draw(now) {
    if (portalClosed) return;
    driftCanvas.width = window.innerWidth;
    driftCanvas.height = window.innerHeight;
    const t = Math.min((now - driftStartTime) / DRIFT_DURATION, 1);
    const cx = driftCanvas.width / 2;
    const cy = driftCanvas.height / 2;

    ctx.clearRect(0, 0, driftCanvas.width, driftCanvas.height);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.6)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, 110, 0, t * Math.PI * 1.8);
    ctx.stroke();

    ctx.save();
    const ang = t * Math.PI * 1.8;
    ctx.translate(cx + Math.cos(ang) * 110, cy + Math.sin(ang) * 110);
    ctx.rotate(ang + 1.9);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-28, -14, 56, 28);
    ctx.restore();

    const pct = Math.round(t * 100);
    driftPercent.textContent = `${pct}%`;
    driftProgressFill.style.width = `${pct}%`;
    if (t >= 1) openShowcasePage();
    else requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

initThreeDrift();

// =======================================================
//  2. 3D MOUSE PARALLAX ÇİFT CİHAZ SAHNESİ (WEB + MOBİL)
// =======================================================
const dualDeviceStage = document.getElementById('dualDeviceStage');
if (dualDeviceStage) {
  window.addEventListener('mousemove', (e) => {
    if (window.innerWidth < 900) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 14;
    const y = (e.clientY / window.innerHeight - 0.5) * -10;
    dualDeviceStage.style.transform = `rotateY(${x}deg) rotateX(${y}deg)`;
  });
}

// =======================================================
//  3. İNTERAKTİF 3D STÜDYO SEKMELERİ
// =======================================================
const STUDIO_DATA = {
  filter: {
    title: 'Manuel Fiyat, KM & Model Yılı Filtreleme + Sıralama',
    desc: 'Kullanıcılar yalnızca kaydırıcıya bağlı kalmaz; hem En Düşük / En Yüksek Fiyat sıralaması yapar hem de kutulara net Min–Max Fiyat, Kilometre ve Model Yılı yazar.',
    bullets: [
      'En Düşük Fiyat & En Yüksek Fiyat anlık sıralama',
      'Manuel Min–Max Fiyat (₺) ve Kilometre aralığı',
      'Min–Max Model Yılı aralığı ile nokta atışı arama',
    ],
    previewHtml: `
      <div style="font-weight:800;color:#fbbf24;margin-bottom:8px;">
        <i class="fas fa-sliders"></i> Canlı Filtre Önizleme (Web &amp; Mobil)
      </div>
      <div class="sim-chips">
        <span class="sim-chip on-amber">En Düşük Fiyat</span>
        <span class="sim-chip">En Yüksek Fiyat</span>
        <span class="sim-chip">En Yeni Model</span>
      </div>
      <div class="sim-filter-row">
        <div class="sim-input-box"><span>En Düşük Fiyat (₺)</span><strong>750.000 ₺</strong></div>
        <div class="sim-input-box"><span>En Yüksek Fiyat (₺)</span><strong>2.500.000 ₺</strong></div>
        <div class="sim-input-box"><span>Kilometre Aralığı</span><strong>0 – 85.000 km</strong></div>
        <div class="sim-input-box"><span>Model Yılı</span><strong>2020 – 2025</strong></div>
      </div>
    `,
  },
  ekspertiz: {
    title: 'Boya, Değişen & Ağır Hasar Kayıtlı Ekspertiz',
    desc: 'Her ilana Kaput, Tavan, Bagaj, Sol Yan ve Sağ Yan için Orijinal / Boyalı / Değişen durumu ve Ağır Hasar Kaydı eklenir; vitrinde de bu kriterlere göre filtrelenir.',
    bullets: [
      'Hatasız, Boyasız, Değişensiz, Ağır Hasarsız ve Ağır Hasarlı filtreleri',
      'Kart ve detay sayfasında kırmızı Ağır Hasar uyarı rozeti',
      'Parça bazlı yeşil / sarı / kırmızı görsel ekspertiz matrisi',
    ],
    previewHtml: `
      <div style="font-weight:800;color:#6ee7b7;margin-bottom:8px;">
        <i class="fas fa-clipboard-check"></i> Ekspertiz &amp; Hasar Raporu
      </div>
      <div class="sim-chips">
        <span class="sim-chip on-green">Kaput: Orijinal</span>
        <span class="sim-chip on-green">Tavan: Orijinal</span>
        <span class="sim-chip on-amber">Sol Yan: Boyalı</span>
        <span class="sim-chip on-red">Sağ Çamurluk: Değişen</span>
      </div>
      <div style="margin-top:12px;padding:10px;border-radius:10px;background:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.35);font-size:0.8rem;color:#fca5a5;">
        <i class="fas fa-triangle-exclamation"></i> Ağır Hasar Kaydı filtresi ile tek tıkta ayıklanabilir
      </div>
    `,
  },
  compare: {
    title: '2 Aracı Tüm Teknik Değerleriyle Yan Yana Kıyaslama',
    desc: 'Beğenilen 2 araç vitrinden işaretlenir; fiyat, kilometre, beygir gücü, tramer, ekspertiz, ağır hasar durumu ve satıcı telefonu aynı tabloda karşılaştırılır.',
    bullets: [
      'Daha uygun fiyat, düşük km ve yüksek HP otomatik vurgulanır',
      'Ağır hasar ve tramer farkı tek bakışta görülür',
      'Kıyas tablosundan doğrudan satıcı numarasına erişim',
    ],
    previewHtml: `
      <div style="font-weight:800;color:#67e8f9;margin-bottom:10px;">
        <i class="fas fa-code-compare"></i> BMW M4 vs Mercedes AMG
      </div>
      <div class="sim-filter-row">
        <div class="sim-input-box"><span>Fiyat</span><strong style="color:#fbbf24;">2.45M vs 1.89M ₺</strong></div>
        <div class="sim-input-box"><span>Motor Gücü</span><strong style="color:#6ee7b7;">510 HP vs 258 HP</strong></div>
        <div class="sim-input-box"><span>Ağır Hasar</span><strong>Yok vs Yok</strong></div>
        <div class="sim-input-box"><span>Satıcı Demo Hat</span><strong>1544 000 00 00</strong></div>
      </div>
    `,
  },
  seller: {
    title: 'Görünür Satıcı Telefonu & Hızlı İlan Stüdyosu',
    desc: 'Araç ekleyen kullanıcılar telefon numarasını girer; hem mobilde hem web sitesinde alıcılar numarayı doğrudan görür ve tek tıkla kopyalayıp iletişime geçebilir.',
    bullets: [
      'Çoklu fotoğraf seçimi (Web bellek & Mobil galeri uyumlu)',
      'Her kartın altında satıcı adı + telefon şeridi',
      'Mevcut demo ilanlarda örnek 1544 000 00 00 numaraları aktiftir',
    ],
    previewHtml: `
      <div style="font-weight:800;color:#fbbf24;margin-bottom:8px;">
        <i class="fas fa-phone-volume"></i> Doğrudan Satıcı İletişim Kartı
      </div>
      <div class="sim-input-box" style="margin-bottom:10px;">
        <span>Satıcı · Demo İletişim Numarası</span>
        <strong style="font-size:1rem;color:#67e8f9;">Ahmet Yılmaz · 1544 000 00 00</strong>
      </div>
      <div class="sim-chips">
        <span class="sim-chip on-amber"><i class="fas fa-copy"></i> Numarayı Kopyala</span>
        <span class="sim-chip on-green"><i class="fas fa-paper-plane"></i> Teklif Gönder</span>
      </div>
    `,
  },
};

const studioTabs = document.getElementById('studioTabs');
const studioContent = document.getElementById('studioContent');

function renderStudioTab(key) {
  const data = STUDIO_DATA[key] || STUDIO_DATA.filter;
  studioContent.innerHTML = `
    <div>
      <h3 style="font-family:var(--font-display);font-size:1.35rem;margin-bottom:10px;">${data.title}</h3>
      <p style="color:var(--text-dim);font-size:0.94rem;margin-bottom:16px;">${data.desc}</p>
      <ul class="feature-checklist">
        ${data.bullets.map((b) => `<li><i class="fas fa-check-circle"></i> ${b}</li>`).join('')}
      </ul>
    </div>
    <div class="studio-preview-box">${data.previewHtml}</div>
  `;
}

if (studioTabs) {
  renderStudioTab('filter');
  studioTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.studio-tab');
    if (!btn) return;
    studioTabs.querySelectorAll('.studio-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderStudioTab(btn.dataset.tab);
  });
}

// =======================================================
//  4. SCROLL REVEAL ANİMASYONU
// =======================================================
function triggerReveals() {
  const els = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  els.forEach((el) => observer.observe(el));
}

if (!document.body.classList.contains('portal-locked')) {
  triggerReveals();
}
