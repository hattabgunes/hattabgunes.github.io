import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

// ==========================================
// 3D WEAPON & ŞAHİ CANNON STUDIO
// ==========================================
(() => {
  const canvas = document.getElementById('studioCanvas');
  const fireBtn = document.getElementById('fireStudioCannon');
  const badge = document.getElementById('studioWeaponBadge');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1.5, 0.1, 100);
  camera.position.set(0, 1.0, 4.4);

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    renderer.setSize(parent.clientWidth, parent.clientHeight, false);
    camera.aspect = parent.clientWidth / parent.clientHeight;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  scene.add(new THREE.AmbientLight(0xfff4e0, 0.8));
  const keyLight = new THREE.DirectionalLight(0xffebc2, 2.2);
  keyLight.position.set(3, 5, 4);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xd97706, 2.6, 12);
  rimLight.position.set(-3, 1, -2);
  scene.add(rimLight);

  const muzzleFlashLight = new THREE.PointLight(0xff9900, 0, 14);
  muzzleFlashLight.position.set(0, 0.2, 1.5);
  scene.add(muzzleFlashLight);

  const holder = new THREE.Group();
  scene.add(holder);

  const steelMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.92, roughness: 0.18 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.88, roughness: 0.22 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.8 });
  const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xf5ecd8, roughness: 0.45 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.85, roughness: 0.28 });

  let cannonBall = null;
  let cannonRecoil = 0;
  let flashIntensity = 0;

  // Drag to rotate
  let dragging = false;
  let lastX = 0;
  canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; });
  window.addEventListener('pointerup', () => { dragging = false; });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    holder.rotation.y += (e.clientX - lastX) * 0.012;
    lastX = e.clientX;
  });

  function playCannonSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ac = new AudioCtx();
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.9);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 1.0);
    } catch {
      // ignore autoplay block
    }
  }

  function buildWeapon(type) {
    while (holder.children.length) holder.remove(holder.children[0]);
    cannonBall = null;
    if (fireBtn) fireBtn.style.display = type === 'sahi' ? 'inline-flex' : 'none';

    const names = {
      sahi: 'Şahi Topu · 3D İnceleme',
      sam: 'Şam Kılıcı · 150 Akçe',
      yatagan: 'Yatağan · 90 Akçe',
      hancer: 'Suikastçi Hançeri · 50 Akçe'
    };
    if (badge) badge.textContent = names[type] || '3D İnceleme';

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

  buildWeapon('sahi');

  document.querySelectorAll('.weapon-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.weapon-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      buildWeapon(tab.dataset.weapon);
    });
  });

  if (fireBtn) {
    fireBtn.addEventListener('click', () => {
      playCannonSound();
      cannonRecoil = 0.42;
      flashIntensity = 8.0;
      if (cannonBall) scene.remove(cannonBall);
      cannonBall = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 16, 16),
        new THREE.MeshStandardMaterial({ color: 0x1c1917, emissive: 0xea580c, emissiveIntensity: 2.0 })
      );
      // Fire along the barrel's current facing direction
      const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), holder.rotation.y);
      cannonBall.position.copy(forward.clone().multiplyScalar(1.15));
      cannonBall.position.y = 0.12;
      cannonBall.userData.vel = forward.multiplyScalar(0.32);
      scene.add(cannonBall);
    });
  }

  function animate() {
    requestAnimationFrame(animate);
    if (!dragging) holder.rotation.y += 0.005;
    if (cannonRecoil > 0.005) {
      cannonRecoil *= 0.86;
      const back = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), holder.rotation.y);
      holder.position.copy(back.multiplyScalar(cannonRecoil));
    } else {
      holder.position.set(0, 0, 0);
    }
    if (flashIntensity > 0.05) {
      flashIntensity *= 0.82;
      muzzleFlashLight.intensity = flashIntensity;
    } else {
      muzzleFlashLight.intensity = 0;
    }
    if (cannonBall) {
      cannonBall.position.add(cannonBall.userData.vel);
      if (cannonBall.position.length() > 14) {
        scene.remove(cannonBall);
        cannonBall = null;
      }
    }
    renderer.render(scene, camera);
  }
  animate();
})();
