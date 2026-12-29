// ===========================
//  CANVAS: Akan Kod Animasyonu
// ===========================
const canvas = document.getElementById('codeCanvas');
const ctx    = canvas.getContext('2d');

const CODE_CHARS = [
  'const', 'let', 'var', 'function', 'return', 'import', 'export', 'class',
  'async', 'await', 'if', 'else', 'for', 'while', 'try', 'catch', '{}', '=>',
  '()', '[]', '===', '!==', '&&', '||', '++', '--', '0x', 'null', 'true',
  'false', 'new', 'this', 'super', 'extends', 'typeof', 'void', '.map()',
  '.filter()', '.reduce()', 'Promise', 'fetch()', 'useState', 'useEffect',
  'def', 'print', 'int', 'str', 'list', 'dict', 'class', 'self', 'import',
  '#include', 'public', 'static', 'void', 'main', 'System.out', 'printf',
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'INSERT', 'DELETE', 'UPDATE',
  '01', '10', '11', '00', '1010', '0110', 'xFF', 'x00',
  '<div>', '</div>', '<span>', '<p>', '<h1>', '/>', '<!--', '-->',
  'git push', 'npm run', 'docker', 'kubectl', 'pip install', 'yarn add',
  'def __init__', 'lambda x:', 'map(lambda', '@decorator', '__name__',
];

let columns = [];
let lastCanvasWidth = 0;
const FONT_SIZE = 14;
const SPEED_MIN = 1;
const SPEED_MAX = 3;

function initCanvas(forceReset = false) {
  const newWidth  = window.innerWidth;
  const newHeight = window.innerHeight;
  canvas.width  = newWidth;
  canvas.height = newHeight;

  if (!forceReset && columns.length > 0 && newWidth === lastCanvasWidth) {
    return;
  }
  lastCanvasWidth = newWidth;

  const numColumns = Math.max(1, Math.floor(canvas.width / (FONT_SIZE * 8)));
  columns = [];

  for (let i = 0; i < numColumns; i++) {
    columns.push({
      x:     (canvas.width / numColumns) * i,
      y:     Math.random() * -canvas.height,
      speed: SPEED_MIN + Math.random() * (SPEED_MAX - SPEED_MIN),
      opacity: 0.08 + Math.random() * 0.18,
      chars:  generateStream(),
      charIndex: 0,
      interval: Math.floor(8 + Math.random() * 20),
      tick: 0,
      color: Math.random() > 0.7 ? '#7c3aed' : '#00d4ff',
    });
  }
}

function generateStream() {
  const len = 8 + Math.floor(Math.random() * 15);
  const stream = [];
  for (let i = 0; i < len; i++) {
    stream.push(CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]);
  }
  return stream;
}

function drawCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  columns.forEach(col => {
    col.tick++;
    if (col.tick % col.interval === 0) {
      col.charIndex = (col.charIndex + 1) % col.chars.length;
    }

    const text = col.chars[col.charIndex] || '';

    // trailing glow
    ctx.save();
    ctx.globalAlpha = col.opacity * 0.4;
    ctx.fillStyle   = col.color;
    ctx.font        = `300 ${FONT_SIZE - 2}px 'Fira Code', monospace`;
    ctx.fillText(text, col.x, col.y - FONT_SIZE * 1.5);
    ctx.restore();

    // main text
    ctx.save();
    ctx.globalAlpha = col.opacity;
    ctx.fillStyle   = col.color;
    ctx.font        = `400 ${FONT_SIZE}px 'Fira Code', monospace`;
    ctx.fillText(text, col.x, col.y);
    ctx.restore();

    // bright leading char
    ctx.save();
    ctx.globalAlpha = Math.min(col.opacity * 3, 0.6);
    ctx.fillStyle   = col.color === '#00d4ff' ? '#a0f0ff' : '#c084fc';
    ctx.font        = `600 ${FONT_SIZE}px 'Fira Code', monospace`;
    ctx.fillText(text[0] || '', col.x, col.y + FONT_SIZE);
    ctx.restore();

    col.y += col.speed;

    if (col.y > canvas.height + 100) {
      col.y      = Math.random() * -200;
      col.speed  = SPEED_MIN + Math.random() * (SPEED_MAX - SPEED_MIN);
      col.opacity= 0.08 + Math.random() * 0.18;
      col.chars  = generateStream();
      col.charIndex = 0;
    }
  });

  requestAnimationFrame(drawCanvas);
}

initCanvas(true);
drawCanvas();
window.addEventListener('resize', () => initCanvas(false));


// ===========================
//  TYPEWRITER
// ===========================
const texts  = ['Developer', 'Engineer', 'Problem Solver', 'Full Stack Dev', 'Code Wizard'];
let tIdx     = 0;
let cIdx     = 0;
let deleting = false;
const el     = document.getElementById('typedText');

function type() {
  const current = texts[tIdx];

  if (!deleting) {
    el.textContent = current.slice(0, ++cIdx);
    if (cIdx === current.length) {
      deleting = true;
      setTimeout(type, 1800);
      return;
    }
    setTimeout(type, 90);
  } else {
    el.textContent = current.slice(0, --cIdx);
    if (cIdx === 0) {
      deleting = false;
      tIdx = (tIdx + 1) % texts.length;
      setTimeout(type, 400);
      return;
    }
    setTimeout(type, 45);
  }
}
setTimeout(type, 800);


// ===========================
//  NAVBAR SCROLL
// ===========================
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
});


// ===========================
//  HAMBURGER MENU
// ===========================
const hamburger = document.getElementById('hamburger');
const navLinks  = document.querySelector('.nav-links');
const navbarEl  = document.getElementById('navbar');

function setMenuOpen(isOpen) {
  navLinks.classList.toggle('open', isOpen);
  hamburger.classList.toggle('active', isOpen);
  if (navbarEl) navbarEl.classList.toggle('menu-open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
}

hamburger.addEventListener('click', (e) => {
  e.stopPropagation();
  setMenuOpen(!navLinks.classList.contains('open'));
});

navLinks.querySelectorAll('a').forEach(a =>
  a.addEventListener('click', () => setMenuOpen(false))
);

document.addEventListener('click', (e) => {
  if (navLinks.classList.contains('open') && navbarEl && !navbarEl.contains(e.target)) {
    setMenuOpen(false);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navLinks.classList.contains('open')) {
    setMenuOpen(false);
  }
});


// ===========================
//  SCROLL REVEAL
// ===========================
const reveals = document.querySelectorAll('.skill-category, .project-card, .lab-card, .contact-link, .about-grid, .form-group');
reveals.forEach(el => el.classList.add('reveal'));

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.05 });

reveals.forEach(el => observer.observe(el));


// ===========================
//  SKILL BARS ANIMATE
// ===========================
const skillFills = document.querySelectorAll('.skill-fill');
const skillObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const w = entry.target.dataset.w;
      entry.target.style.width = w + '%';
    }
  });
}, { threshold: 0.3 });

skillFills.forEach(el => skillObserver.observe(el));


// ===========================
//  CONTACT FORM (FormSubmit AJAX + Mailto Yedek)
// ===========================
const contactForm = document.getElementById('contactForm');
const formStatus  = document.getElementById('formStatus');

function setFormStatus(type, html) {
  if (!formStatus) return;
  formStatus.className = `form-status visible ${type}`;
  formStatus.innerHTML = html;
}

if (contactForm) {
  contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const btn     = document.getElementById('contactSubmitBtn') || this.querySelector('button[type="submit"]');
    const name    = document.getElementById('name').value.trim();
    const email   = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    const subject   = encodeURIComponent(`Portföy İletişim · ${name}`);
    const body      = encodeURIComponent(`Gönderen: ${name} (${email})\n\nMesaj:\n${message}`);
    const mailtoUrl = `mailto:gunesyazilim00@gmail.com?subject=${subject}&body=${body}`;

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Gönderiliyor...';
    setFormStatus('info', 'Mesajınız <strong>gunesyazilim00@gmail.com</strong> adresine iletiliyor...');

    try {
      const response = await fetch('https://formsubmit.co/ajax/gunesyazilim00@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          message,
          _subject: `Portföy Sitenizden Yeni Mesaj - ${name}`,
          _replyto: email,
          _template: 'table',
          _captcha: 'false',
        }),
      });

      const data = await response.json().catch(() => ({}));
      const isOk = response.ok && (data.success === true || data.success === 'true');
      const needsActivation =
        typeof data.message === 'string' &&
        data.message.toLowerCase().includes('activation');

      if (isOk) {
        btn.innerHTML = '<i class="fas fa-check"></i> Gönderildi!';
        btn.style.background = 'linear-gradient(135deg, #00ff88, #00d4ff)';
        setFormStatus(
          'success',
          '<i class="fas fa-check-circle"></i> Mesajınız başarıyla <strong>gunesyazilim00@gmail.com</strong> adresine gönderildi!'
        );
        this.reset();
      } else if (needsActivation) {
        btn.innerHTML = '<i class="fas fa-envelope-open-text"></i> Onay Bekliyor';
        setFormStatus(
          'info',
          `İlk gönderim için <strong>gunesyazilim00@gmail.com</strong> adresine FormSubmit aktivasyon e-postası gönderildi (kutunuzdaki onay linkine bir kez tıklamanız yeterlidir).<br/>` +
            `<a class="mailto-fallback" href="${mailtoUrl}"><i class="fas fa-envelope"></i> Doğrudan E-posta Uygulamasıyla Gönder</a>`
        );
      } else {
        throw new Error(data.message || 'Sunucu yanıt vermedi');
      }
    } catch (_) {
      btn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Yedek Gönderim';
      setFormStatus(
        'error',
        `Otomatik sunucu yanıt vermedi. Mesajınızı tek tıkla e-posta uygulamanız üzerinden gönderebilirsiniz:<br/>` +
          `<a class="mailto-fallback" href="${mailtoUrl}"><i class="fas fa-envelope"></i> E-posta Uygulamasında Aç (gunesyazilim00@gmail.com)</a>`
      );
    } finally {
      setTimeout(() => {
        btn.innerHTML = '<i class="fas fa-paper-plane"></i> Gönder';
        btn.style.background = '';
        btn.disabled = false;
      }, 3500);
    }
  });
}


// ===========================
//  SMOOTH ACTIVE NAV
// ===========================
const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.style.color = a.getAttribute('href') === '#' + current ? 'var(--accent)' : '';
  });
});


// ===========================
//  FLOATING SCROLL ARROWS
// ===========================
const scrollIndicator = document.getElementById('scrollIndicator');
const scrollUpBtn     = document.getElementById('scrollUpBtn');
const scrollDownBtn   = document.getElementById('scrollDownBtn');

function updateScrollIndicator() {
  if (!scrollIndicator) return;
  const y = window.scrollY || window.pageYOffset;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

  scrollIndicator.classList.remove('state-top', 'state-middle', 'state-bottom');
  if (y <= 80) {
    scrollIndicator.classList.add('state-top');
  } else if (y >= maxScroll - 80) {
    scrollIndicator.classList.add('state-bottom');
  } else {
    scrollIndicator.classList.add('state-middle');
  }
}

if (scrollDownBtn) {
  scrollDownBtn.addEventListener('click', () => {
    const y = window.scrollY || window.pageYOffset;
    const nextSection = Array.from(sections).find(s => s.offsetTop > y + 80);
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
    }
  });
}

if (scrollUpBtn) {
  scrollUpBtn.addEventListener('click', () => {
    if (scrollIndicator && scrollIndicator.classList.contains('state-bottom')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const y = window.scrollY || window.pageYOffset;
    const prevSections = Array.from(sections).filter(s => s.offsetTop < y - 80);
    const prevSection = prevSections[prevSections.length - 1];
    if (prevSection) {
      prevSection.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
}

window.addEventListener('scroll', updateScrollIndicator, { passive: true });
window.addEventListener('resize', updateScrollIndicator);
updateScrollIndicator();


// ===========================
//  HALISAHA 3D — BALL IMPACT SCREEN-SHATTER TRANSITION
// ===========================
(() => {
  const overlay = document.getElementById('ballImpactOverlay');
  const bCanvas = document.getElementById('ballImpactCanvas');
  if (!overlay || !bCanvas) return;

  const bctx = bCanvas.getContext('2d');
  let running = false;

  // Reset cleanly if user navigates back via browser Back button
  window.addEventListener('pageshow', () => {
    running = false;
    overlay.classList.remove('active');
    document.body.classList.remove('impact-shaking');
    bctx.clearRect(0, 0, bCanvas.width, bCanvas.height);
  });

  function playBallImpactAudio() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ac = new AudioCtx();
      const now = ac.currentTime;

      // 1) Incoming ball whoosh (0s -> 0.35s)
      const whooshLen = Math.floor(ac.sampleRate * 0.36);
      const whooshBuf = ac.createBuffer(1, whooshLen, ac.sampleRate);
      const wd = whooshBuf.getChannelData(0);
      for (let i = 0; i < whooshLen; i++) {
        const u = i / whooshLen;
        wd[i] = (Math.random() * 2 - 1) * Math.sin(u * Math.PI) * (0.3 + u * 0.7);
      }
      const whooshSrc = ac.createBufferSource();
      whooshSrc.buffer = whooshBuf;
      const wFilter = ac.createBiquadFilter();
      wFilter.type = 'bandpass';
      wFilter.frequency.setValueAtTime(320, now);
      wFilter.frequency.exponentialRampToValueAtTime(1600, now + 0.34);
      const wGain = ac.createGain();
      wGain.gain.setValueAtTime(0.28, now);
      whooshSrc.connect(wFilter).connect(wGain).connect(ac.destination);
      whooshSrc.start(now);

      // 2) Heavy soccer ball THUMP on screen impact (at 0.36s)
      const impactTime = now + 0.36;
      const osc = ac.createOscillator();
      const thumpGain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(175, impactTime);
      osc.frequency.exponentialRampToValueAtTime(38, impactTime + 0.24);
      thumpGain.gain.setValueAtTime(0.9, impactTime);
      thumpGain.gain.exponentialRampToValueAtTime(0.001, impactTime + 0.28);
      osc.connect(thumpGain).connect(ac.destination);
      osc.start(impactTime);
      osc.stop(impactTime + 0.3);

      // 3) Crisp glass crackle burst (at 0.36s)
      const crackLen = Math.floor(ac.sampleRate * 0.32);
      const crackBuf = ac.createBuffer(1, crackLen, ac.sampleRate);
      const cd = crackBuf.getChannelData(0);
      for (let i = 0; i < crackLen; i++) {
        const u = i / crackLen;
        cd[i] = (Math.random() * 2 - 1) * Math.exp(-u * 9.5);
      }
      const crackSrc = ac.createBufferSource();
      crackSrc.buffer = crackBuf;
      const cFilter = ac.createBiquadFilter();
      cFilter.type = 'highpass';
      cFilter.frequency.setValueAtTime(1800, impactTime);
      const cGain = ac.createGain();
      cGain.gain.setValueAtTime(0.55, impactTime);
      crackSrc.connect(cFilter).connect(cGain).connect(ac.destination);
      crackSrc.start(impactTime);
    } catch (_) {
      // Ignore if browser blocks audio
    }
  }

  function drawSoccerBall(ctx, x, y, r, rot, sx = 1, sy = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);

    // Outer glow halo
    const halo = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 1.45);
    halo.addColorStop(0, 'rgba(30, 240, 170, 0.32)');
    halo.addColorStop(1, 'rgba(30, 240, 170, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // Clip sphere
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();

    // 3D spherical lighting gradient
    const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.34, r * 0.08, 0, 0, r * 1.06);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.58, '#e2e8f0');
    grad.addColorStop(1, '#64748b');
    ctx.fillStyle = grad;
    ctx.fillRect(-r, -r, r * 2, r * 2);

    // Rotating pentagon panels
    ctx.rotate(rot);
    const drawPentagon = (px, py, pr) => {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
        const vx = px + Math.cos(a) * pr;
        const vy = py + Math.sin(a) * pr;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = Math.max(1.2, r * 0.02);
      ctx.stroke();
    };

    // Center pentagon + 5 surrounding pentagons + seam lines
    drawPentagon(0, 0, r * 0.34);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.lineWidth = Math.max(1.5, r * 0.025);
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      const ox = Math.cos(a) * r * 0.86;
      const oy = Math.sin(a) * r * 0.86;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32);
      ctx.lineTo(ox, oy);
      ctx.stroke();
      drawPentagon(ox, oy, r * 0.32);
    }

    // Specular shine
    const shine = ctx.createRadialGradient(-r * 0.34, -r * 0.36, 0, -r * 0.34, -r * 0.36, r * 0.55);
    shine.addColorStop(0, 'rgba(255,255,255,0.55)');
    shine.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = shine;
    ctx.fillRect(-r, -r, r * 2, r * 2);

    ctx.restore();
  }

  function buildCracks(cx, cy, maxR) {
    const rays = [];
    const count = 16;
    for (let i = 0; i < count; i++) {
      const baseAngle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.24;
      const pts = [{ x: cx, y: cy }];
      let dist = 0;
      const targetDist = maxR * (0.55 + Math.random() * 0.65);
      while (dist < targetDist) {
        dist += 35 + Math.random() * 75;
        const jitter = baseAngle + (Math.random() - 0.5) * 0.14;
        pts.push({
          x: cx + Math.cos(jitter) * dist,
          y: cy + Math.sin(jitter) * dist
        });
      }
      rays.push({ pts, width: 1.2 + Math.random() * 2.2 });
    }
    return rays;
  }

  function buildShards(cx, cy) {
    const shards = [];
    for (let i = 0; i < 42; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 6 + Math.random() * 22;
      shards.push({
        x: cx + (Math.random() - 0.5) * 60,
        y: cy + (Math.random() - 0.5) * 60,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 4,
        size: 6 + Math.random() * 18,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.35,
        isSpark: i % 3 === 0
      });
    }
    return shards;
  }

  function triggerBallTransition(targetUrl, originX, originY) {
    if (running) return;
    running = true;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    bCanvas.width = Math.floor(vw * dpr);
    bCanvas.height = Math.floor(vh * dpr);
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    overlay.classList.add('active');
    playBallImpactAudio();

    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const maxR = Math.hypot(vw, vh) * 0.75;
    const cracks = buildCracks(cx, cy, maxR);
    const shards = buildShards(cx, cy);
    const trail = [];

    const IMPACT_MS = 360;
    const TOTAL_MS = 1140;
    let shook = false;
    const startTime = performance.now();

    function frame(now) {
      const elapsed = now - startTime;
      bctx.clearRect(0, 0, vw, vh);

      if (elapsed < IMPACT_MS) {
        // PHASE 1: Ball rockets toward screen
        const t = elapsed / IMPACT_MS;
        const ease = t * t * t;
        const bx = originX + (cx - originX) * t;
        const by = originY + (cy - originY) * t - Math.sin(t * Math.PI) * 90;
        const br = 18 + ease * Math.min(vw, vh) * 0.29;

        trail.unshift({ x: bx, y: by, r: br * 0.72 });
        if (trail.length > 9) trail.pop();

        // Subtle dark vignette as ball closes in
        bctx.fillStyle = `rgba(6, 12, 22, ${t * 0.38})`;
        bctx.fillRect(0, 0, vw, vh);

        // Golden-emerald comet trail
        for (let i = trail.length - 1; i >= 0; i--) {
          const tp = trail[i];
          const alpha = (1 - i / trail.length) * 0.36;
          bctx.fillStyle = i % 2 === 0
            ? `rgba(250, 204, 21, ${alpha})`
            : `rgba(30, 240, 170, ${alpha})`;
          bctx.beginPath();
          bctx.arc(tp.x, tp.y, tp.r * (1 - i * 0.08), 0, Math.PI * 2);
          bctx.fill();
        }

        drawSoccerBall(bctx, bx, by, br, t * 9.5);
      } else {
        // PHASE 2 & 3: IMPACT + SHATTER + STADIUM WIPE
        if (!shook) {
          shook = true;
          document.body.classList.add('impact-shaking');
          setTimeout(() => document.body.classList.remove('impact-shaking'), 440);
        }

        const postT = Math.min(1, (elapsed - IMPACT_MS) / (TOTAL_MS - IMPACT_MS));

        // Dark stadium backdrop ramping in
        const bgAlpha = Math.min(1, 0.35 + postT * 0.85);
        bctx.fillStyle = `rgba(8, 13, 22, ${bgAlpha})`;
        bctx.fillRect(0, 0, vw, vh);

        // Bright impact flash right at 0..0.18
        if (postT < 0.22) {
          const fAlpha = (1 - postT / 0.22) * 0.72;
          const flash = bctx.createRadialGradient(cx, cy, 10, cx, cy, maxR * 0.9);
          flash.addColorStop(0, `rgba(255, 255, 255, ${fAlpha})`);
          flash.addColorStop(0.35, `rgba(30, 240, 170, ${fAlpha * 0.7})`);
          flash.addColorStop(1, 'rgba(8, 13, 22, 0)');
          bctx.fillStyle = flash;
          bctx.fillRect(0, 0, vw, vh);
        }

        // Expanding emerald stadium shockwave ring
        const waveR = 90 + postT * maxR * 1.15;
        bctx.strokeStyle = `rgba(30, 240, 170, ${(1 - postT) * 0.9})`;
        bctx.lineWidth = Math.max(2, (1 - postT) * 14);
        bctx.beginPath();
        bctx.arc(cx, cy, waveR, 0, Math.PI * 2);
        bctx.stroke();

        // Shattered glass spiderweb cracks
        const crackAlpha = Math.max(0, 1 - Math.max(0, postT - 0.55) / 0.45);
        if (crackAlpha > 0.01) {
          bctx.save();
          bctx.strokeStyle = `rgba(226, 248, 255, ${crackAlpha * 0.85})`;
          bctx.shadowColor = 'rgba(56, 232, 255, 0.85)';
          bctx.shadowBlur = 10;
          cracks.forEach(ray => {
            bctx.lineWidth = ray.width;
            bctx.beginPath();
            ray.pts.forEach((pt, idx) => {
              if (idx === 0) bctx.moveTo(pt.x, pt.y);
              else bctx.lineTo(pt.x, pt.y);
            });
            bctx.stroke();
          });

          // Concentric glass fracture rings around impact
          [72, 145, 235].forEach((rr, idx) => {
            bctx.lineWidth = 1.6;
            bctx.beginPath();
            for (let a = 0; a <= Math.PI * 2 + 0.2; a += 0.42) {
              const rad = rr + Math.sin(a * 5 + idx) * 14;
              const px = cx + Math.cos(a) * rad;
              const py = cy + Math.sin(a) * rad;
              if (a === 0) bctx.moveTo(px, py);
              else bctx.lineTo(px, py);
            }
            bctx.stroke();
          });
          bctx.restore();
        }

        // Rebounding squashed ball (first half of post-impact)
        if (postT < 0.65) {
          const bt = postT / 0.65;
          const squashX = bt < 0.22 ? 1.18 : 1.0;
          const squashY = bt < 0.22 ? 0.84 : 1.0;
          const baseR = Math.min(vw, vh) * 0.29;
          const curR = baseR * (1 - bt * 0.42);
          const bounceY = cy + bt * bt * 260;
          bctx.save();
          bctx.globalAlpha = Math.max(0, 1 - bt * 1.15);
          drawSoccerBall(bctx, cx + bt * 55, bounceY, curR, 9.5 + bt * 6, squashX, squashY);
          bctx.restore();
        }

        // Flying glass shards & emerald sparks
        shards.forEach(s => {
          s.x += s.vx;
          s.y += s.vy;
          s.vy += 0.65;
          s.rot += s.vrot;
          bctx.save();
          bctx.translate(s.x, s.y);
          bctx.rotate(s.rot);
          bctx.globalAlpha = Math.max(0, 1 - postT * 1.1);
          if (s.isSpark) {
            bctx.fillStyle = '#1ef0aa';
            bctx.fillRect(-s.size * 0.3, -s.size * 0.3, s.size * 0.6, s.size * 0.6);
          } else {
            bctx.fillStyle = 'rgba(210, 245, 255, 0.72)';
            bctx.beginPath();
            bctx.moveTo(0, -s.size);
            bctx.lineTo(s.size * 0.7, s.size * 0.6);
            bctx.lineTo(-s.size * 0.6, s.size * 0.4);
            bctx.closePath();
            bctx.fill();
          }
          bctx.restore();
        });

        // Stadium HUD entry text
        if (postT > 0.14) {
          const textAlpha = Math.min(1, (postT - 0.14) * 3.2);
          bctx.save();
          bctx.globalAlpha = textAlpha;
          bctx.textAlign = 'center';
          bctx.fillStyle = '#1ef0aa';
          bctx.font = '800 36px Inter, sans-serif';
          bctx.fillText('HALISAHA 3D', cx, cy - 8);
          bctx.fillStyle = '#facc15';
          bctx.font = '600 15px "Fira Code", monospace';
          bctx.fillText('SAHAYA GİRİLİYOR...', cx, cy + 24);
          bctx.restore();
        }
      }

      if (elapsed < TOTAL_MS) {
        requestAnimationFrame(frame);
      } else {
        window.location.href = targetUrl;
      }
    }

    requestAnimationFrame(frame);
  }

  document.querySelectorAll('[data-ball-transition]').forEach(link => {
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      const targetUrl = link.getAttribute('data-ball-transition') || link.getAttribute('href');
      const rect = link.getBoundingClientRect();
      triggerBallTransition(targetUrl, rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
    });
  });
})();


// ===========================
//  URFA MOBİL — 3D BALIKLIGÖL PORTAL TRANSITION
// ===========================
(() => {
  const overlay = document.getElementById('urfaPortalOverlay');
  if (!overlay) return;

  let running = false;

  window.addEventListener('pageshow', () => {
    running = false;
    overlay.classList.remove('active');
  });

  function playUrfaPortalChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ac = new AudioCtx();
      const now = ac.currentTime;
      [293.66, 440, 587.33].forEach((freq, idx) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        gain.gain.setValueAtTime(0.001, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.09 + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.09 + 1.1);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 1.15);
      });
    } catch {
      // ignore autoplay blocks
    }
  }

  document.querySelectorAll('[data-urfa-transition]').forEach(link => {
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      if (running) return;
      running = true;
      const targetUrl = link.getAttribute('data-urfa-transition') || link.getAttribute('href');
      overlay.classList.add('active');
      playUrfaPortalChime();
      setTimeout(() => {
        window.location.href = targetUrl;
      }, 2150);
    });
  });
})();


// ===========================
//  SAVE ME: RISING TIDE — 3D CHARACTER ESCAPE TRANSITION
// ===========================
(() => {
  const overlay = document.getElementById('tideEscapeOverlay');
  const runners = document.getElementById('tideEscapeRunners');
  if (!overlay || !runners) return;

  const RUNNER_IDS = ['princess', 'cat', 'dog', 'bunny', 'dragon', 'unicorn', 'robot', 'phoenix'];
  let running = false;

  window.addEventListener('pageshow', () => {
    running = false;
    overlay.classList.remove('active');
    runners.innerHTML = '';
  });

  function playEscapeChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ac = new AudioCtx();
      const now = ac.currentTime;
      [380, 523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.085);
        gain.gain.setValueAtTime(0.001, now + idx * 0.085);
        gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.085 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.085 + 0.35);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(now + idx * 0.085);
        osc.stop(now + idx * 0.085 + 0.38);
      });
    } catch (_) {
      // ignore autoplay blocks
    }
  }

  function spawnEscapeWave() {
    runners.innerHTML = '';

    for (let s = 0; s < 20; s++) {
      const sp = document.createElement('div');
      sp.className = 'tide-spark';
      const ang = (Math.PI * 2 * s) / 20;
      const dist = 130 + Math.random() * 230;
      sp.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
      sp.style.setProperty('--dy', `${Math.sin(ang) * dist}px`);
      sp.style.animationDelay = `${Math.random() * 0.25}s`;
      runners.appendChild(sp);
    }

    if (typeof Characters === 'undefined') return;

    RUNNER_IDS.forEach((charId, idx) => {
      const actor = document.createElement('div');
      actor.className = 'tide-runner';
      const spreadX = (idx - 3.5) * 70 + (Math.random() * 32 - 16);
      const startX = (idx - 3.5) * 14;
      const endY = -28 + ((idx % 3) - 1) * 56;
      const rot = (idx % 2 === 0 ? 1 : -1) * (5 + Math.random() * 6);

      actor.style.setProperty('--sx', `${startX}px`);
      actor.style.setProperty('--ex', `${spreadX}px`);
      actor.style.setProperty('--ey', `${endY}px`);
      actor.style.setProperty('--rot', `${rot}deg`);
      actor.style.animationDelay = `${0.16 + idx * 0.09}s`;
      actor.innerHTML = Characters.render(charId, 'rescued');
      runners.appendChild(actor);
    });
  }

  document.querySelectorAll('[data-tide-transition]').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      if (running) return;
      running = true;

      const targetUrl = link.getAttribute('data-tide-transition') || link.getAttribute('href');
      overlay.classList.add('active');
      playEscapeChime();
      setTimeout(spawnEscapeWave, 150);

      setTimeout(() => {
        window.location.href = targetUrl;
      }, 1950);
    });
  });
})();
