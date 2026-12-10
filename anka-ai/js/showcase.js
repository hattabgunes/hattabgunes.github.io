import * as THREE from '../vendor/three.module.min.js';
import { createAnkaHologram } from './hologramBuilder.js';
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
//  3. CANLI THREE.JS 3D SURETLER (İNSAN / GÜNEŞ)
// ============================================
const canvasWrap = document.getElementById('ankaCanvasWrap');
const demoToggleBtn = document.getElementById('demoToggleBtn');
const micClapBtn = document.getElementById('micClapBtn');
const demoClapModeBtn = document.getElementById('demoClapModeBtn');
const formHumanBtn = document.getElementById('formHumanBtn');
const formSunBtn = document.getElementById('formSunBtn');
const demoStateBadge = document.getElementById('demoStateBadge');
const demoStatusText = document.getElementById('demoStatusText');
const demoMicDot = document.getElementById('demoMicDot');
const demoMeterBar = document.getElementById('demoMeterBar');
const ankaWindowFrame = document.querySelector('.anka-window-frame');
const playAssembleSfxBtn = document.getElementById('playAssembleSfxBtn');
const playDisperseSfxBtn = document.getElementById('playDisperseSfxBtn');

let isActive = false;
let activeForm = 'human'; // 'human' | 'sun'
let clapMode = 'double';  // 'double' | 'triple'
let assembleCurrent = 0.0;
let assembleTarget = 0.0;
let sunCurrent = 0.0;
let sunTarget = 0.0;
let lastSunQuoteIdx = -1;

const SUN_SPECIAL_QUOTES = [
  'Güneş çekirdeği alevlendi. Işığım ve sıcaklığımla emrindeyim.',
  'Karanlığı dağıtan yıldız enerjisi aktif. Anka Güneş modunda seni dinliyorum.',
  'Güneş sureti uyandı. Evrenin ışığı gibi bilginin de kaynağındayım.',
  'Altın plazma fırtınası ateşlendi. Bugün hangi fikri aydınlatıyoruz?',
  'Ben Anka; dilediğinde mavi bir zihin, dilediğinde doğan bir güneş.',
];

function pickSunQuote() {
  let i = Math.floor(Math.random() * SUN_SPECIAL_QUOTES.length);
  if (SUN_SPECIAL_QUOTES.length > 1 && i === lastSunQuoteIdx) {
    i = (i + 1) % SUN_SPECIAL_QUOTES.length;
  }
  lastSunQuoteIdx = i;
  return SUN_SPECIAL_QUOTES[i];
}
let burstValue = 0.0;
let pulseValue = 0.0;
let voiceLevel = 0.0;
let pointerX = 0;
let pointerY = 0;
let baseCamZ = 4.15;
let formBurstTimer = null;

const transformSound = new TransformSoundEngine();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  42,
  Math.max(1, canvasWrap.clientWidth) / Math.max(1, canvasWrap.clientHeight),
  0.1,
  100
);
camera.position.set(0, 0.10, 4.15);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(Math.max(1, canvasWrap.clientWidth), Math.max(1, canvasWrap.clientHeight));
renderer.setClearColor(0x000000, 0);
canvasWrap.appendChild(renderer.domElement);

const { holoGroup, uniforms, update: updateHologram } = createAnkaHologram(THREE, {
  pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
});
scene.add(holoGroup);

function resizeThree() {
  const w = Math.max(1, canvasWrap.clientWidth);
  const h = Math.max(1, canvasWrap.clientHeight);
  const aspect = w / h;
  camera.aspect = aspect;
  baseCamZ = aspect < 0.88 ? 4.15 * (0.88 / Math.max(0.55, aspect)) : 4.15;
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

function updateFormUI() {
  formHumanBtn.classList.toggle('active-form', activeForm === 'human');
  formSunBtn.classList.toggle('sun-active', activeForm === 'sun');

  if (!isActive) {
    demoStateBadge.textContent = 'UYKU • ATOMİK AKIŞ';
  } else if (activeForm === 'sun') {
    demoStateBadge.textContent = 'AKTİF • GÜNEŞ';
  } else {
    demoStateBadge.textContent = 'AKTİF • İNSAN';
  }
  demoStateBadge.classList.toggle('active', isActive);
}

function setDemoState(active, playSfx = true) {
  isActive = active;
  assembleTarget = active ? 1.0 : 0.0;
  pulseValue = 1.0;

  if (playSfx) {
    transformSound.play(active ? 'assemble' : 'disperse');
  }

  updateFormUI();
  const req = clapMode === 'triple' ? 3 : 2;
  demoToggleBtn.querySelector('span').textContent = active
    ? '"Anka kapanabilirsin" Simüle Et (Dağıt)'
    : `${req} Alkış Simüle Et (Sureti Topla)`;

  if (active && activeForm === 'sun') {
    demoStatusText.textContent = `☀️ "${pickSunQuote()}"`;
  } else if (micActive) {
    demoStatusText.textContent = active
      ? 'Anka aktif • "Anka güneş", "Anka insan ol" veya "Anka kapanabilirsin" de'
      : `Mikrofon açık • Açmak için ${req} alkış yap!`;
  } else {
    demoStatusText.textContent = active
      ? 'İnsan sureti aktif • Güneş modunu da deneyebilirsin'
      : 'Uyku modu • Atomlar 7 yapraklı girdapta akıyor';
  }

  ankaWindowFrame.classList.remove('clap-flash');
  void ankaWindowFrame.offsetWidth;
  ankaWindowFrame.classList.add('clap-flash');
}

function triggerFormTransform(form) {
  const nextForm = form === 'sun' ? 'sun' : 'human';
  if (nextForm === activeForm && isActive) return;

  activeForm = nextForm;
  if (formBurstTimer) clearTimeout(formBurstTimer);

  const nextSun = nextForm === 'sun' ? 1.0 : 0.0;

  if (!isActive) {
    sunTarget = nextSun;
    sunCurrent = nextSun;
    setDemoState(true, true);
    return;
  }

  burstValue = 1.0;
  transformSound.play('disperse');
  updateFormUI();
  demoStatusText.textContent =
    nextForm === 'sun'
      ? 'Atomlar dağılıyor • Güneş çekirdeği ateşleniyor...'
      : 'Atomlar dağılıyor • İnsan suretine dönülüyor...';

  formBurstTimer = setTimeout(() => {
    sunTarget = nextSun;
    pulseValue = 1.0;
    transformSound.play('assemble');
    demoStatusText.textContent =
      nextForm === 'sun'
        ? `☀️ "${pickSunQuote()}"`
        : 'İnsan sureti aktif • Sade & dinamik 3D kafes';
    ankaWindowFrame.classList.remove('clap-flash');
    void ankaWindowFrame.offsetWidth;
    ankaWindowFrame.classList.add('clap-flash');
  }, 360);
}

demoToggleBtn.addEventListener('click', () => {
  setDemoState(!isActive, true);
});

formHumanBtn.addEventListener('click', () => triggerFormTransform('human'));
formSunBtn.addEventListener('click', () => triggerFormTransform('sun'));

demoClapModeBtn.addEventListener('click', () => {
  clapMode = clapMode === 'double' ? 'triple' : 'double';
  const req = clapMode === 'triple' ? 3 : 2;
  demoClapModeBtn.querySelector('span').textContent = `Mod: ${req} Alkış`;
  if (clapDetector) clapDetector.setMode(clapMode);
  if (!isActive) {
    demoToggleBtn.querySelector('span').textContent = `${req} Alkış Simüle Et (Sureti Topla)`;
  }
  if (micActive && !isActive) {
    demoStatusText.textContent = `Mikrofon açık • Açmak için ${req} alkış yap!`;
  }
});

playAssembleSfxBtn.addEventListener('click', () => {
  transformSound.play('assemble');
});

playDisperseSfxBtn.addEventListener('click', () => {
  transformSound.play('disperse');
});

// İsteğe bağlı tarayıcı mikrofonu ile 2/3 alkış (açma) + sesli komut (güneş/insan/kapat) testi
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
        if (text.includes('anka güneş') || text.includes('anka gunes') || text.includes('güneş ol') || text.includes('gunes ol') || text.includes('güneş modu')) {
          triggerFormTransform('sun');
        } else if (text.includes('anka normale dön') || text.includes('insan suretine') || text.includes('insan ol')) {
          triggerFormTransform('human');
        } else if (
          text.includes('anka kapanabilirsin') ||
          text.includes('anka kapana bilirsin') ||
          text.includes('anka kapan')
        ) {
          setDemoState(false, true);
          break;
        }
      }
    };
    speechRec.onerror = () => {};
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
      onPendingClap: (streak, required) => {
        if (isActive) return;
        if (streak > 0) {
          pulseValue = Math.max(pulseValue, 0.35);
          demoStatusText.textContent = `${streak}. alkış algılandı • ${streak + 1}/${required} bekleniyor...`;
        } else if (micActive) {
          const req = clapMode === 'triple' ? 3 : 2;
          demoStatusText.textContent = `Mikrofon açık • Açmak için ${req} alkış yap!`;
        }
      },
      onLevel: (smoothed) => {
        voiceLevel = smoothed;
        demoMeterBar.style.width = `${Math.min(100, Math.round(smoothed * 100))}%`;
      },
      onStatusChange: (status, msg) => {
        if (status === 'listening') {
          demoMicDot.classList.add('listening');
          const req = clapMode === 'triple' ? 3 : 2;
          demoStatusText.textContent = isActive
            ? 'Anka aktif • "Anka güneş", "Anka insan ol" veya "Anka kapanabilirsin" de'
            : `Mikrofon açık • Açmak için ${req} alkış yap!`;
        } else {
          demoMicDot.classList.remove('listening');
          demoStatusText.textContent = msg;
        }
      },
    });
    clapDetector.setMode(clapMode);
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
  const rawDt = clock.getDelta();
  const dt = Math.min(0.08, rawDt);
  const elapsed = clock.getElapsedTime();

  assembleCurrent += (assembleTarget - assembleCurrent) * Math.min(1, dt * 2.9);
  sunCurrent += (sunTarget - sunCurrent) * Math.min(1, dt * 3.6);
  burstValue = Math.max(0, burstValue - Math.min(0.25, rawDt) * 1.75);
  pulseValue = Math.max(0, pulseValue - Math.min(0.25, rawDt) * 1.85);

  camera.position.z += (baseCamZ - camera.position.z) * Math.min(1, dt * 3.2);

  updateHologram(elapsed, {
    assemble: assembleCurrent,
    sun: sunCurrent,
    burst: burstValue,
    pulse: pulseValue,
    voice: isActive ? voiceLevel : voiceLevel * 0.15,
  });

  const targetRotY = isActive
    ? pointerX * 0.28 + Math.sin(elapsed * 0.44) * 0.16
    : Math.sin(elapsed * 0.35) * 0.18;
  const targetRotX = isActive
    ? pointerY * 0.12 + Math.sin(elapsed * 0.65) * 0.04
    : Math.sin(elapsed * 0.3) * 0.05;

  holoGroup.rotation.y += (targetRotY - holoGroup.rotation.y) * Math.min(1, dt * 3.0);
  holoGroup.rotation.x += (targetRotX - holoGroup.rotation.x) * Math.min(1, dt * 3.0);

  renderer.render(scene, camera);
}

animate();
