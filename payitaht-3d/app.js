import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

// ==========================================
// 1. LIVE 3D OLD ISTANBUL DIORAMA
// ==========================================
(() => {
  const canvas = document.getElementById('istanbulCanvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87b5e0);
  scene.fog = new THREE.FogExp2(0x87b5e0, 0.012);

  const camera = new THREE.PerspectiveCamera(48, 1.5, 0.1, 220);
  let camAngle = 0.65;
  let camPitch = 0.42;
  let camDist = 36;

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  // Drag orbit
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
  window.addEventListener('pointerup', () => { dragging = false; });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    camAngle -= (e.clientX - lastX) * 0.008;
    camPitch = Math.max(0.18, Math.min(1.1, camPitch + (e.clientY - lastY) * 0.006));
    lastX = e.clientX;
    lastY = e.clientY;
  });

  // Lights
  const ambientLight = new THREE.AmbientLight(0xfff4e0, 0.65);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xfff6e5, 1.8);
  sunLight.position.set(22, 32, 18);
  sunLight.castShadow = true;
  scene.add(sunLight);

  // Ground (Cobblestone)
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x575046, roughness: 0.9 });
  const ground = new THREE.Mesh(new THREE.BoxGeometry(52, 1, 64), groundMat);
  ground.position.set(-8, -0.5, 0);
  ground.receiveShadow = true;
  scene.add(ground);

  // Bosphorus Sea
  const seaMat = new THREE.MeshStandardMaterial({
    color: 0x0b3a5b,
    roughness: 0.16,
    metalness: 0.45
  });
  const sea = new THREE.Mesh(new THREE.BoxGeometry(60, 0.6, 80), seaMat);
  sea.position.set(44, -0.7, 0);
  scene.add(sea);

  // Grand Ottoman Mosque
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xdad2c0, roughness: 0.72 });
  const domeMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.45, metalness: 0.3 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.9 });

  const mosque = new THREE.Group();
  mosque.position.set(-4, 0, -14);
  const hall = new THREE.Mesh(new THREE.BoxGeometry(12, 5.5, 11), stoneMat);
  hall.position.y = 2.75;
  hall.castShadow = true;
  mosque.add(hall);

  const mainDome = new THREE.Mesh(new THREE.SphereGeometry(4.4, 24, 16), domeMat);
  mainDome.position.set(0, 5.6, 0);
  mosque.add(mainDome);

  const alem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.15, 1.4, 8), goldMat);
  alem.position.set(0, 10.4, 0);
  mosque.add(alem);

  [-6.8, 6.8].forEach((mx) => {
    const minaret = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 14, 12), stoneMat);
    minaret.position.set(mx, 7, 4.8);
    mosque.add(minaret);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.6, 2.8, 12), domeMat);
    spire.position.set(mx, 15.2, 4.8);
    mosque.add(spire);
  });
  scene.add(mosque);

  // Ottoman Cumba Houses + Glowing Windows
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c361e, roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x8f3824, roughness: 0.8 });
  const windowMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.2
  });

  function addKonak(x, z) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const base = new THREE.Mesh(new THREE.BoxGeometry(5, 2.4, 5), stoneMat);
    base.position.y = 1.2;
    g.add(base);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.3, 5.6), woodMat);
    upper.position.y = 3.5;
    g.add(upper);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 1.8, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 5.5;
    g.add(roof);
    const win = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.8, 1.1), windowMat);
    win.position.y = 3.6;
    g.add(win);
    scene.add(g);
  }
  addKonak(-13, -2);
  addKonak(-13, 8);
  addKonak(6, -2);
  addKonak(6, 8);

  // Street Lanterns (TorchLights)
  const torches = [];
  [[-6, -3], [2, -3], [-6, 6], [2, 6]].forEach(([tx, tz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.4, 8), woodMat);
    post.position.set(tx, 1.2, tz);
    scene.add(post);
    const light = new THREE.PointLight(0xffa733, 0, 12);
    light.position.set(tx, 2.6, tz);
    scene.add(light);
    torches.push(light);
  });

  // Bosphorus Ottoman Galleon Ship
  const ship = new THREE.Group();
  ship.position.set(28, 0.1, 2);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.6, 11), woodMat);
  ship.add(hull);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 8, 8), woodMat);
  mast.position.y = 4.2;
  ship.add(mast);
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xf5ecd8, roughness: 0.7 });
  const sail = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.6, 0.12), sailMat);
  sail.position.set(0, 4.6, -0.2);
  ship.add(sail);
  const flagMat = new THREE.MeshStandardMaterial({ color: 0xdc2626 });
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 1.5), flagMat);
  flag.position.set(0, 7.8, 0.8);
  ship.add(flag);
  scene.add(ship);

  // Time-of-day controller
  const hudTimeBadge = document.getElementById('hudTimeBadge');
  const ezanBanner = document.getElementById('ezanBanner');
  let ezanTimer = null;

  function setTimeOfDay(hour) {
    let bg, fogCol, sunCol, sunInt, ambInt, torchInt, winEmissive, label, ezanText;
    if (hour === 6) {
      bg = 0xd99b78; fogCol = 0xd99b78; sunCol = 0xffb380; sunInt = 1.2; ambInt = 0.55;
      torchInt = 0.8; winEmissive = 0.4; label = '06:00 | Sabah Vakti'; ezanText = '🕌 Sabah Ezanı Okunuyor...';
    } else if (hour === 13) {
      bg = 0x87b5e0; fogCol = 0x87b5e0; sunCol = 0xfff6e5; sunInt = 1.8; ambInt = 0.65;
      torchInt = 0.0; winEmissive = 0.15; label = '13:00 | Öğle Vakti'; ezanText = '🕌 Öğle Ezanı Okunuyor...';
    } else if (hour === 19) {
      bg = 0x7c3a2d; fogCol = 0x8c4432; sunCol = 0xff7b42; sunInt = 1.1; ambInt = 0.4;
      torchInt = 3.2; winEmissive = 1.4; label = '19:00 | Akşam Vakti'; ezanText = '🕌 Akşam Ezanı Okunuyor...';
    } else {
      bg = 0x0b1026; fogCol = 0x0b1026; sunCol = 0x5c72b8; sunInt = 0.35; ambInt = 0.2;
      torchInt = 4.5; winEmissive = 2.0; label = '22:00 | Yatsı Vakti'; ezanText = '🕌 Yatsı Ezanı Okunuyor...';
    }
    scene.background.setHex(bg);
    scene.fog.color.setHex(fogCol);
    sunLight.color.setHex(sunCol);
    sunLight.intensity = sunInt;
    ambientLight.intensity = ambInt;
    torches.forEach(t => { t.intensity = torchInt; });
    windowMat.emissiveIntensity = winEmissive;

    if (hudTimeBadge) hudTimeBadge.textContent = label;
    if (ezanBanner) {
      ezanBanner.textContent = ezanText;
      ezanBanner.classList.add('show');
      clearTimeout(ezanTimer);
      ezanTimer = setTimeout(() => ezanBanner.classList.remove('show'), 3200);
    }
  }

  document.querySelectorAll('.time-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      setTimeOfDay(Number(btn.dataset.time));
    });
  });

  // Animate
  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.016;
    if (!dragging) camAngle += 0.0022;
    camera.position.x = Math.cos(camAngle) * Math.cos(camPitch) * camDist;
    camera.position.y = Math.sin(camPitch) * camDist;
    camera.position.z = Math.sin(camAngle) * Math.cos(camPitch) * camDist;
    camera.lookAt(4, 2, -2);

    ship.position.y = 0.1 + Math.sin(t * 1.4) * 0.22;
    ship.rotation.z = Math.sin(t * 1.1) * 0.03;

    renderer.render(scene, camera);
  }
  animate();
})();

// ==========================================
// 2. 3D WEAPON & ŞAHİ CANNON STUDIO
// ==========================================
(() => {
  const canvas = document.getElementById('studioCanvas');
  const fireBtn = document.getElementById('fireStudioCannon');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1.5, 0.1, 100);
  camera.position.set(0, 1.1, 4.4);

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    renderer.setSize(parent.clientWidth, parent.clientHeight, false);
    camera.aspect = parent.clientWidth / parent.clientHeight;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  scene.add(new THREE.AmbientLight(0xfff4e0, 0.75));
  const keyLight = new THREE.DirectionalLight(0xffebc2, 2.0);
  keyLight.position.set(3, 5, 4);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xd97706, 2.5, 12);
  rimLight.position.set(-3, 1, -2);
  scene.add(rimLight);

  const holder = new THREE.Group();
  scene.add(holder);

  const steelMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.92, roughness: 0.18 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.88, roughness: 0.22 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.8 });
  const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xf5ecd8, roughness: 0.45 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.85, roughness: 0.28 });

  let cannonBall = null;
  let cannonRecoil = 0;

  function buildWeapon(type) {
    while (holder.children.length) holder.remove(holder.children[0]);
    cannonBall = null;
    if (fireBtn) fireBtn.style.display = type === 'sahi' ? 'inline-flex' : 'none';

    if (type === 'sahi') {
      const carriage = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 1.9), leatherMat);
      carriage.position.y = -0.35;
      holder.add(carriage);
      [-0.65, 0.65].forEach(wx => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.14, 16), leatherMat);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, -0.45, 0.2);
        holder.add(wheel);
      });
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 2.2, 20), bronzeMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.y = 0.08;
      holder.add(barrel);
      const muzzle = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.06, 10, 20), goldMat);
      muzzle.position.set(0, 0.08, 1.08);
      holder.add(muzzle);
      return;
    }

    const len = type === 'hancer' ? 1.1 : (type === 'yatagan' ? 1.9 : 2.3);
    const hiltMat = type === 'yatagan' ? ivoryMat : leatherMat;
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.45, 12), hiltMat);
    grip.position.y = -len * 0.42;
    holder.add(grip);

    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.07, 0.1), goldMat);
    guard.position.y = -len * 0.42 + 0.24;
    holder.add(guard);

    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, len, 0.03), steelMat);
    blade.position.y = guard.position.y + len * 0.5;
    if (type !== 'hancer') blade.rotation.z = -0.06;
    holder.add(blade);
  }

  buildWeapon('sam');

  document.querySelectorAll('.weapon-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.weapon-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      buildWeapon(tab.dataset.weapon);
    });
  });

  if (fireBtn) {
    fireBtn.addEventListener('click', () => {
      cannonRecoil = 0.35;
      if (cannonBall) scene.remove(cannonBall);
      cannonBall = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0x1c1917, emissive: 0xea580c, emissiveIntensity: 1.5 })
      );
      cannonBall.position.set(0, 0.15, 1.1);
      scene.add(cannonBall);
    });
  }

  function animate() {
    requestAnimationFrame(animate);
    holder.rotation.y += 0.008;
    if (cannonRecoil > 0) {
      cannonRecoil *= 0.88;
      holder.position.z = -cannonRecoil;
    }
    if (cannonBall) {
      cannonBall.position.z += 0.28;
      if (cannonBall.position.z > 8) {
        scene.remove(cannonBall);
        cannonBall = null;
      }
    }
    renderer.render(scene, camera);
  }
  animate();
})();
