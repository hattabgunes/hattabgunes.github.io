import * as THREE from '../vendor/three.module.min.js';
import { generateAnkaParticles } from './humanPointCloud.js';
import { TransformSoundEngine } from './transformSound.js';
import { ClapDetector } from './clapDetector.js';

// ============================================
//  1. 3D BİLGİSAYAR GİRİŞ PORTALI & EKRAN ÖNİZLEME
// ============================================
const portalOverlay = document.getElementById('portalOverlay');
const laptopTrigger = document.getElementById('laptopTrigger');
const replayBtn = document.getElementById('replayPortalBtn');
const previewCanvas = document.getElementById('laptopPreviewCanvas');

function runLaptopPreview() {
  if (!previewCanvas) return;
  const ctx = previewCanvas.getContext('2d');
  let w = 0;
  let h = 0;

  function resize() {
    const rect = previewCanvas.getBoundingClientRect();
    w = Math.max(200, Math.floor(rect.width * Math.min(window.devicePixelRatio || 1, 2)));
    h = Math.max(120, Math.floor(rect.height * Math.min(window.devicePixelRatio || 1, 2)));
    previewCanvas.width = w;
    previewCanvas.height = h;
  }
  resize();
  window.addEventListener('resize', resize);

  const dots = Array.from({ length: 160 }, (_, i) => {
    const isHead = i < 85;
    const angle = Math.random() * Math.PI * 2;
    const rad = Math.sqrt(Math.random());
    const tx = isHead
      ? Math.cos(angle) * rad * 0.14
      : (Math.random() - 0.5) * 0.44;
    const ty = isHead
      ? -0.14 + Math.sin(angle) * rad * 0.18
      : 0.12 + Math.random() * 0.22;
    return {
      tx,
      ty,
      sx: (Math.random() - 0.5) * 0.8,
      sy: (Math.random() - 0.5) * 0.8,
      phase: Math.random() * Math.PI * 2,
      size: 1.4 + Math.random() * 2.8,
      color: i % 3 === 0 ? '#22d3ee' : i % 2 === 0 ? '#38bdf8' : '#2563eb',
    };
  });

  function draw(now) {
    if (!portalOverlay.classList.contains('is-hidden')) {
      const t = now * 0.001;
      const assemble = Math.sin(t * 0.7) * 0.5 + 0.5;
      ctx.clearRect(0, 0, w, h);

      for (const d of dots) {
        const swayX = Math.cos(t * 1.3 + d.phase) * 0.015;
        const swayY = Math.sin(t * 1.1 + d.phase) * 0.015;
        const x = (0.5 + d.sx * (1 - assemble) + d.tx * assemble + swayX) * w;
        const y = (0.5 + d.sy * (1 - assemble) + d.ty * assemble + swayY) * h;

        ctx.beginPath();
        ctx.arc(x, y, d.size, 0, Math.PI * 2);
        ctx.fillStyle = d.color;
        ctx.globalAlpha = 0.45 + assemble * 0.45;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

runLaptopPreview();

function enterAnkaShowcase() {
  if (portalOverlay.classList.contains('entering')) return;
  portalOverlay.classList.add('entering');

  setTimeout(() => {
    portalOverlay.classList.add('is-hidden');
    document.body.classList.remove('portal-locked');
    window.scrollTo({ top: 0, behavior: 'instant' });
    triggerInitialReveals();
    resizeThree();
  }, 920);
}

function replayPortal() {
  window.scrollTo({ top: 0, behavior: 'instant' });
  portalOverlay.classList.remove('is-hidden', 'entering');
  document.body.classList.add('portal-locked');
}

laptopTrigger.addEventListener('click', enterAnkaShowcase);
replayBtn.addEventListener('click', replayPortal);

// ============================================
//  2. SCROLL REVEAL ANİMASYONLARI
// ============================================
const revealItems = document.querySelectorAll('.reveal-up, .reveal-scale');
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  },
  { threshold: 0.08 }
);
revealItems.forEach((el) => revealObserver.observe(el));

function triggerInitialReveals() {
  const hero = document.getElementById('live-demo');
  if (hero) {
    hero.querySelectorAll('.reveal-up, .reveal-scale').forEach((el) => el.classList.add('in-view'));
  }
}

// ============================================
//  3. CANLI THREE.JS 3D ATOMİK SURET & TRANSFORM SESİ
// ============================================
const canvasWrap = document.getElementById('ankaCanvasWrap');
const demoToggleBtn = document.getElementById('demoToggleBtn');
const micClapBtn = document.getElementById('micClapBtn');
const demoStateBadge = document.getElementById('demoStateBadge');
const demoStatusText = document.getElementById('demoStatusText');
const demoMicDot = document.getElementById('demoMicDot');
const demoMeterBar = document.getElementById('demoMeterBar');
const ankaWindowFrame = document.querySelector('.anka-window-frame');
const playAssembleSfxBtn = document.getElementById('playAssembleSfxBtn');
const playDisperseSfxBtn = document.getElementById('playDisperseSfxBtn');

let isActive = false;
let assembleCurrent = 0.0;
let assembleTarget = 0.0;
let pulseValue = 0.0;
let voiceLevel = 0.0;
let pointerX = 0;
let pointerY = 0;

const transformSound = new TransformSoundEngine();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  42,
  Math.max(1, canvasWrap.clientWidth) / Math.max(1, canvasWrap.clientHeight),
  0.1,
  100
);
camera.position.set(0, 0.14, 4.35);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(Math.max(1, canvasWrap.clientWidth), Math.max(1, canvasWrap.clientHeight));
renderer.setClearColor(0x000000, 0);
canvasWrap.appendChild(renderer.domElement);

const { targetPositions, scatterPositions, seeds } = generateAnkaParticles(10500);

const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', new THREE.BufferAttribute(targetPositions, 3));
geometry.setAttribute('aScatter', new THREE.BufferAttribute(scatterPositions, 3));
geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));

const uniforms = {
  uTime: { value: 0 },
  uAssemble: { value: 0 },
  uPulse: { value: 0 },
  uVoice: { value: 0 },
  uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
};

const vertexShader = /* glsl */ `
  attribute vec3 aScatter;
  attribute vec4 aSeed;

  uniform float uTime;
  uniform float uAssemble;
  uniform float uPulse;
  uniform float uVoice;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying float vTone;
  varying float vEnergy;

  vec3 atomicFlow(vec3 p, float t, float phase) {
    float wx = sin(p.y * 2.4 + t * 1.35 + phase) * cos(p.z * 1.9 - t * 0.9);
    float wy = cos(p.x * 2.1 - t * 1.1 + phase * 0.7) * 0.65 + 0.35;
    float wz = sin(p.x * 2.3 + p.y * 1.7 + t * 1.25 + phase);
    return vec3(wx, wy, wz);
  }

  void main() {
    float phase = aSeed.x;
    float drift = aSeed.y;
    float sizeScale = aSeed.z;
    vTone = aSeed.w;

    float sleepAngle = uTime * 0.22 + length(aScatter.xz) * 0.25;
    float cs = cos(sleepAngle);
    float sn = sin(sleepAngle);
    vec3 rotatedScatter = vec3(
      aScatter.x * cs - aScatter.z * sn,
      aScatter.y + sin(uTime * 0.8 + phase) * 0.14,
      aScatter.x * sn + aScatter.z * cs
    );

    vec3 target = position;
    float breathe = sin(uTime * 1.55) * 0.012;
    target.y += breathe;
    target.xz *= 1.0 + breathe * 0.35;

    float flowWave = sin(uTime * 2.1 + phase + target.y * 2.4) * 0.5 + 0.5;
    vec3 flowVec = atomicFlow(target, uTime, phase);

    float detachCycle = pow(sin(uTime * 0.85 + phase) * 0.5 + 0.5, 2.5) * drift;
    vec3 activePos = target + flowVec * (0.015 + detachCycle * 0.22);

    float voiceJitter = uVoice * (0.02 + drift * 0.06);
    activePos += normalize(target + vec3(0.001)) * sin(uTime * 18.0 + phase) * voiceJitter;

    float tMix = smoothstep(0.0, 1.0, uAssemble);
    float swirlIntensity = sin(tMix * 3.14159265) * 0.65;
    vec3 midSwirl = vec3(-rotatedScatter.z, rotatedScatter.y * 0.5, rotatedScatter.x) * swirlIntensity;
    vec3 finalPos = mix(rotatedScatter, activePos, tMix) + midSwirl * 0.35;

    float distFromCenter = length(finalPos);
    float shockWave = exp(-pow(distFromCenter - (1.0 - uPulse) * 2.6, 2.0) * 5.0) * uPulse;
    finalPos += normalize(finalPos + vec3(0.0001)) * shockWave * 0.22;

    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float baseSize = mix(11.0, 16.5, tMix) * sizeScale;
    baseSize += uVoice * 4.0 * sizeScale + shockWave * 8.0;
    gl_PointSize = clamp(baseSize * uPixelRatio / max(0.8, -mvPosition.z), 1.4, 34.0);

    float sleepFade = mix(0.45, 0.96, tMix);
    vAlpha = sleepFade * (0.76 + 0.24 * flowWave) * (1.0 - min(0.45, detachCycle * 0.25));
    vEnergy = clamp(tMix * 0.55 + uVoice * 0.6 + shockWave * 1.0, 0.0, 1.5);
  }
`;

const fragmentShader = /* glsl */ `
  varying float vAlpha;
  varying float vTone;
  varying float vEnergy;

  void main() {
    vec2 uv = (gl_PointCoord - vec2(0.5)) * 2.0;
    float r = length(uv);
    if (r > 1.0) discard;

    float nz = sqrt(max(0.0, 1.0 - r * r));
    vec3 normal = normalize(vec3(uv.x, -uv.y, nz));
    vec3 lightDir = normalize(vec3(-0.42, 0.55, 0.72));

    float diff = max(0.28, dot(normal, lightDir));
    float spec = pow(max(0.0, dot(reflect(-lightDir, normal), vec3(0.0, 0.0, 1.0))), 14.0);

    vec3 cobaltBlue = vec3(0.09, 0.28, 0.92);
    vec3 electricBlue = vec3(0.05, 0.56, 0.98);
    vec3 cyanAccent = vec3(0.18, 0.86, 1.0);

    vec3 baseColor = vTone < 0.45
      ? mix(cobaltBlue, electricBlue, vTone / 0.45)
      : mix(electricBlue, cyanAccent, (vTone - 0.45) / 0.55);

    vec3 litColor = baseColor * (0.55 + diff * 0.75) + vec3(0.75, 0.95, 1.0) * spec * (0.55 + vEnergy * 0.35);
    float edgeAlpha = smoothstep(1.0, 0.72, r);
    gl_FragColor = vec4(litColor, edgeAlpha * vAlpha);
  }
`;

const material = new THREE.ShaderMaterial({
  uniforms,
  vertexShader,
  fragmentShader,
  transparent: true,
  depthWrite: false,
  blending: THREE.NormalBlending,
});

const particleSystem = new THREE.Points(geometry, material);
scene.add(particleSystem);

function resizeThree() {
  const w = Math.max(1, canvasWrap.clientWidth);
  const h = Math.max(1, canvasWrap.clientHeight);
  const aspect = w / h;
  camera.aspect = aspect;
  camera.position.z = aspect < 0.85 ? 4.35 * (0.85 / Math.max(0.55, aspect)) : 4.35;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

const resizeObserver = new ResizeObserver(resizeThree);
resizeObserver.observe(canvasWrap);

canvasWrap.addEventListener('pointermove', (e) => {
  const rect = canvasWrap.getBoundingClientRect();
  pointerX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
  pointerY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
});

function setDemoState(active, playSfx = true) {
  isActive = active;
  assembleTarget = active ? 1.0 : 0.0;
  pulseValue = 1.0;

  if (playSfx) {
    transformSound.play(active ? 'assemble' : 'disperse');
  }

  demoStateBadge.textContent = active ? 'AKTİF • SURET' : 'UYKU • ATOMİK AKIŞ';
  demoStateBadge.classList.toggle('active', active);
  demoToggleBtn.querySelector('span').textContent = active
    ? '"Anka kapanabilirsin" Simüle Et (Dağıt)'
    : '2 Alkış Simüle Et (Sureti Topla)';

  if (micActive) {
    demoStatusText.textContent = active
      ? 'Anka aktif • Kapatmak için "Anka kapanabilirsin" de veya butona bas'
      : 'Mikrofon açık • Açmak için 2 alkış yap!';
  }

  ankaWindowFrame.classList.remove('clap-flash');
  void ankaWindowFrame.offsetWidth;
  ankaWindowFrame.classList.add('clap-flash');
}

demoToggleBtn.addEventListener('click', () => {
  setDemoState(!isActive, true);
});

playAssembleSfxBtn.addEventListener('click', () => {
  transformSound.play('assemble');
});

playDisperseSfxBtn.addEventListener('click', () => {
  transformSound.play('disperse');
});

// İsteğe bağlı tarayıcı mikrofonu ile canlı 2 alkış (açma) + "Anka kapanabilirsin" (kapatma) testi
let clapDetector = null;
let micActive = false;
let speechRec = null;

function startWebSpeechSleepListener() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec || speechRec) return;
  try {
    speechRec = new SpeechRec();
    speechRec.lang = 'tr-TR';
    speechRec.continuous = true;
    speechRec.interimResults = true;
    speechRec.onresult = (event) => {
      if (!isActive) return;
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = (event.results[i][0]?.transcript || '')
          .toLocaleLowerCase('tr-TR')
          .replace(/\s+/g, ' ')
          .trim();
        if (
          text.includes('anka kapanabilirsin') ||
          text.includes('anka kapana bilirsin') ||
          text.includes('anka kapan')
        ) {
          setDemoState(false, true);
          break;
        }
      }
    };
    speechRec.onerror = () => {
      // Ses yok veya gecici hata durumunda onend yeniden baslatir
    };
    speechRec.onend = () => {
      if (micActive && speechRec) {
        setTimeout(() => {
          if (micActive && speechRec) {
            try {
              speechRec.start();
            } catch {
              // yoksay
            }
          }
        }, 250);
      }
    };
    speechRec.start();
  } catch {
    speechRec = null;
  }
}

function stopWebSpeechSleepListener() {
  if (!speechRec) return;
  const rec = speechRec;
  speechRec = null;
  try {
    rec.onend = null;
    rec.stop();
  } catch {
    // yoksay
  }
}

micClapBtn.addEventListener('click', async () => {
  if (micActive && clapDetector) {
    clapDetector.stop();
    stopWebSpeechSleepListener();
    micActive = false;
    demoMicDot.classList.remove('listening');
    demoMeterBar.style.width = '0%';
    micClapBtn.querySelector('span').textContent = 'Mikrofonla Alkış Dene';
    demoStatusText.textContent = 'Mikrofon kapatıldı • Butonla denemeye devam edebilirsin';
    return;
  }

  if (!clapDetector) {
    clapDetector = new ClapDetector({
      onClap: () => {
        if (isActive) return;
        setDemoState(true, true);
      },
      onPendingClap: (pending) => {
        if (isActive) return;
        if (pending) {
          pulseValue = Math.max(pulseValue, 0.35);
          demoStatusText.textContent = '1. alkış algılandı • 2. alkış bekleniyor...';
        } else if (micActive) {
          demoStatusText.textContent = 'Mikrofon açık • Açmak için 2 alkış yap!';
        }
      },
      onLevel: (smoothed) => {
        voiceLevel = smoothed;
        demoMeterBar.style.width = `${Math.min(100, Math.round(smoothed * 100))}%`;
      },
      onStatusChange: (status, msg) => {
        if (status === 'listening') {
          demoMicDot.classList.add('listening');
          demoStatusText.textContent = isActive
            ? 'Anka aktif • Kapatmak için "Anka kapanabilirsin" de veya butona bas'
            : 'Mikrofon açık • Açmak için 2 alkış yap!';
        } else {
          demoMicDot.classList.remove('listening');
          demoStatusText.textContent = msg;
        }
      },
    });
  }

  try {
    await clapDetector.start();
    micActive = true;
    startWebSpeechSleepListener();
    micClapBtn.querySelector('span').textContent = 'Mikrofonu Kapat';
  } catch {
    demoStatusText.textContent = 'Mikrofon izni verilmedi • Butonla test edebilirsin';
  }
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  const elapsed = clock.getElapsedTime();

  assembleCurrent += (assembleTarget - assembleCurrent) * Math.min(1, dt * 2.8);
  pulseValue = Math.max(0, pulseValue - dt * 1.45);

  uniforms.uTime.value = elapsed;
  uniforms.uAssemble.value = assembleCurrent;
  uniforms.uPulse.value = pulseValue;
  uniforms.uVoice.value = isActive ? voiceLevel : voiceLevel * 0.15;

  const targetRotY = isActive
    ? pointerX * 0.30 + Math.sin(elapsed * 0.55) * 0.08
    : elapsed * 0.08;
  const targetRotX = isActive
    ? pointerY * 0.13
    : Math.sin(elapsed * 0.3) * 0.06;

  particleSystem.rotation.y += (targetRotY - particleSystem.rotation.y) * Math.min(1, dt * 3.0);
  particleSystem.rotation.x += (targetRotX - particleSystem.rotation.x) * Math.min(1, dt * 3.0);

  renderer.render(scene, camera);
}

animate();
