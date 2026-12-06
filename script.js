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
const reveals = document.querySelectorAll('.skill-category, .project-card, .contact-link, .about-grid, .form-group');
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
//  CONTACT FORM
// ===========================
document.getElementById('contactForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const btn = this.querySelector('button[type="submit"]');
  btn.innerHTML = '<i class="fas fa-check"></i> Gönderildi!';
  btn.style.background = 'linear-gradient(135deg, #00ff88, #00d4ff)';
  btn.disabled = true;
  setTimeout(() => {
    btn.innerHTML = '<i class="fas fa-paper-plane"></i> Gönder';
    btn.style.background = '';
    btn.disabled = false;
    this.reset();
  }, 3000);
});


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
