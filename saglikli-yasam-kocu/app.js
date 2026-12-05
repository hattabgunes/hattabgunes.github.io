// ============================================
//  1. 3D DÖNEN TELEFON GİRİŞ PORTALI
// ============================================
const portalOverlay = document.getElementById('portalOverlay');
const phoneTrigger  = document.getElementById('phone3dTrigger');
const replayBtn     = document.getElementById('replayPortalBtn');

function enterAppShowcase() {
  if (portalOverlay.classList.contains('entering')) return;
  portalOverlay.classList.add('entering');

  setTimeout(() => {
    portalOverlay.classList.add('is-hidden');
    document.body.classList.remove('portal-locked');
    window.scrollTo({ top: 0, behavior: 'instant' });
    triggerInitialReveals();
  }, 900);
}

function replayPortal() {
  window.scrollTo({ top: 0, behavior: 'instant' });
  portalOverlay.classList.remove('is-hidden', 'entering');
  document.body.classList.add('portal-locked');
}

phoneTrigger.addEventListener('click', enterAppShowcase);
replayBtn.addEventListener('click', replayPortal);

// ============================================
//  2. KAYDIRMA İLE TETİKLENEN ANİMASYONLAR
// ============================================
const revealItems = document.querySelectorAll('.reveal-up, .reveal-scale');
const sections    = document.querySelectorAll('.section[id]');

function animateCounters(container) {
  container.querySelectorAll('.count-num').forEach(el => {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const target = Number(el.dataset.target || 0);
    const duration = 1200;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = Math.round(target * eased);
      el.textContent = target >= 1000 ? val.toLocaleString('tr-TR') : String(val);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

function activateSectionAnimations(sectionEl) {
  // Halka grafikleri
  sectionEl.querySelectorAll('.mini-ring').forEach(ring => {
    const pct = Number(ring.dataset.ring || 0);
    const fg = ring.querySelector('.ring-fg');
    const circ = 2 * Math.PI * 34;
    if (fg) fg.style.strokeDashoffset = String(circ * (1 - pct / 100));
  });

  // İlerleme çubukları
  sectionEl.querySelectorAll('.meter-fill').forEach(bar => {
    bar.style.width = (bar.dataset.width || 0) + '%';
  });

  // Su şişesi animasyonu
  const waterFill = sectionEl.querySelector('#waterFill');
  if (waterFill) waterFill.style.height = '82%';

  // Sayı sayaçları
  animateCounters(sectionEl);

  // Yapay zeka yazma animasyonu
  if (sectionEl.id === 'ai-coach' && !aiTypingStarted) {
    aiTypingStarted = true;
    startAiTyping();
  }
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
    }
  });
}, { threshold: 0.08 });

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      activateSectionAnimations(entry.target);
    }
  });
}, { threshold: 0.22 });

revealItems.forEach(el => revealObserver.observe(el));
sections.forEach(sec => sectionObserver.observe(sec));

function triggerInitialReveals() {
  const overview = document.getElementById('overview');
  if (overview) {
    overview.querySelectorAll('.reveal-up, .reveal-scale').forEach(el => el.classList.add('in-view'));
    activateSectionAnimations(overview);
  }
}

// ============================================
//  3. YAPAY ZEKA KOÇU CANLI YAZIM SİMÜLASYONU
// ============================================
const aiMessages = [
  'Bugün 95g protein ve 2000 ml su hedefine ulaşman için öğle öğününe ızgara tavuk + salata ekleyelim.',
  '45 dk ağırlık antrenmanından sonra esneme rutini ve 7+ saat uyku toparlanmanı hızlandıracaktır!',
  'Günlük 10.000 adım hedefine yaklaşmak için akşam 20 dakikalık tempolu yürüyüş öneriyorum.'
];
let aiTypingStarted = false;
let aiMsgIdx = 0;
let aiCharIdx = 0;
let aiDeleting = false;
const aiTypedEl = document.getElementById('aiTypedLine');

function startAiTyping() {
  if (!aiTypedEl) return;
  const current = aiMessages[aiMsgIdx];

  if (!aiDeleting) {
    aiTypedEl.textContent = current.slice(0, ++aiCharIdx);
    if (aiCharIdx === current.length) {
      aiDeleting = true;
      setTimeout(startAiTyping, 2200);
      return;
    }
    setTimeout(startAiTyping, 28);
  } else {
    aiTypedEl.textContent = current.slice(0, --aiCharIdx);
    if (aiCharIdx === 0) {
      aiDeleting = false;
      aiMsgIdx = (aiMsgIdx + 1) % aiMessages.length;
      setTimeout(startAiTyping, 350);
      return;
    }
    setTimeout(startAiTyping, 14);
  }
}

// ============================================
//  4. TELEFON EKRAN SEKMELERİ
// ============================================
document.querySelectorAll('.screen-tabs').forEach(group => {
  const targetId = group.dataset.target;
  const phone = document.getElementById(targetId);
  if (!phone) return;
  const img = phone.querySelector('.phone-viewport img');
  const caption = phone.querySelector('.phone-caption');

  group.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      group.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (img) {
        img.style.opacity = '0.35';
        setTimeout(() => {
          img.src = btn.dataset.img;
          img.alt = btn.textContent.trim();
          img.style.opacity = '1';
        }, 120);
      }
      if (caption && btn.dataset.caption) {
        caption.textContent = btn.dataset.caption;
      }
    });
  });
});

// ============================================
//  5. LIGHTBOX GALERİ
// ============================================
const lightbox      = document.getElementById('lightbox');
const lightboxImg   = document.getElementById('lightboxImg');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxClose = document.getElementById('lightboxClose');

function openLightbox(src, title) {
  lightboxImg.src = src;
  lightboxImg.alt = title || '';
  lightboxTitle.textContent = title || '';
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
}

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
}

document.querySelectorAll('.screen-thumb').forEach(thumb => {
  thumb.addEventListener('click', () => openLightbox(thumb.dataset.full, thumb.dataset.title));
});

document.querySelectorAll('.phone-frame .phone-viewport img').forEach(phoneImg => {
  phoneImg.style.cursor = 'zoom-in';
  phoneImg.addEventListener('click', () => {
    const cap = phoneImg.closest('.phone-frame')?.querySelector('.phone-caption')?.textContent || '';
    openLightbox(phoneImg.src, cap);
  });
});

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
});

// ============================================
//  6. ÜST MENÜ AKTİF BÖLÜM VURGUSU
// ============================================
const navLinks = document.querySelectorAll('.section-nav a');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 160) current = sec.id;
  });
  navLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
});
