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
    const start = performance.now();

    function step(now) {
      const p = Math.min((now - start) / 1200, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(target * eased);
      el.textContent = target >= 1000 ? val.toLocaleString('tr-TR') : String(val);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

function activateSectionAnimations(sectionEl) {
  sectionEl.querySelectorAll('.mini-ring').forEach(ring => {
    const pct = Number(ring.dataset.ring || 0);
    const fg = ring.querySelector('.ring-fg');
    const circ = 2 * Math.PI * 34;
    if (fg) fg.style.strokeDashoffset = String(circ * (1 - pct / 100));
  });

  sectionEl.querySelectorAll('.meter-fill').forEach(bar => {
    bar.style.width = (bar.dataset.width || 0) + '%';
  });

  const waterFill = sectionEl.querySelector('#waterFill');
  if (waterFill) waterFill.style.height = '88%';

  animateCounters(sectionEl);

  if (sectionEl.id === 'ai-coach' && !aiTypingStarted) {
    aiTypingStarted = true;
    startAiTyping();
  }
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('in-view');
  });
}, { threshold: 0.08 });

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) activateSectionAnimations(entry.target);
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
//  3. FITLAB AI KOÇU CANLI YAZIM SİMÜLASYONU
// ============================================
const aiMessages = [
  'Diz ağrını dikkate aldım: Dizlerini zorlamadan 30 Dk Üst Vücut & Core antrenmanı listene eklendi!',
  'Fotoğrafla Kalori Analizi: Izgara Tavuk & Kinoa tabağı 520 kcal (42g Protein · Puan 9/10) olarak öğüne eklendi.',
  'Bugün kahvaltı ve öğleni tamamladın (1.120 / 2.000 kcal). Akşam için ızgara balık ve bol yeşil salata harika olur!'
];
let aiTypingStarted = false;
let aiMsgIdx = 0, aiCharIdx = 0, aiDeleting = false;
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
    setTimeout(startAiTyping, 26);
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
//  4. DİNAMİK SEKME ANLATIMI & GÖRSEL GEÇİŞİ
// ============================================
const TAB_CONTENT = {
  'overview-home': {
    title: 'Günlük Sağlık Özeti Tek Ekranda',
    desc: 'FitLab; günlük kalori dengesi (1.480 / 2.000 kcal), canlı adım sayar (8.420 / 10.000), su tüketimi, egzersiz süresi ve AI araçlarını tek ve ferah bir ana ekranda birleştirir.',
    points: [
      ['Canlı İlerleme Kartı', 'Günlük kalori yayı, adım yüzdesi, su, spor ve rutin özeti.'],
      ['Hızlı AI Kısayolları', 'Ana sayfadan tek dokunuşla Fotoğrafla Kalori ve AI Antrenman Koçu.'],
      ['Günlük Motivasyon', 'Her güne özel değişen motive edici mesajlar ve hedef yüzdesi.']
    ]
  },
  'overview-login': {
    title: 'Tek Dokunuşla Google ile Güvenli Giriş',
    desc: 'E-posta/şifre girişi veya tek dokunuşla Google hesabıyla hızlı başlangıç yapın; tüm adımlarınız, öğünleriniz ve hedefleriniz cihazlar arasında güvenle senkronize edilsin.',
    points: [
      ['Google ile Devam Et', 'Şifre hatırlama derdi olmadan tek dokunuşla hızlı oturum açma.'],
      ['Şifremi Unuttum & Kayıt', 'Sade ve güvenli hesap oluşturma ve şifre yenileme akışı.'],
      ['Kalıcı Senkronizasyon', 'Firebase altyapısıyla tüm verileriniz her cihazda güncel kalır.']
    ]
  },
  'nutrition-photo': {
    title: 'Fotoğraf Çek, Kaloriyi ve Makroları Anında Öğren',
    desc: 'Tabağınızın fotoğrafını çekin veya seçin; AI Vision yemeği tanısın, porsiyon puanını, kalorisini (520 kcal), protein, karbonhidrat, yağ ve lif değerlerini hesaplayıp tek tıkla öğüne eklesin.',
    points: [
      ['AI Vision Yemek Tanıma', 'Örn. Izgara Tavuk & Kinoa — 42g Protein, 44g Karb, 14g Yağ, 7g Lif.'],
      ['Koç Puanı & Özet', 'Öğününüzün hedefinize uygunluğunu 10 üzerinden puanlar ve yorumlar.'],
      ['Tek Tıkla Ekleme', 'Hesaplanan kaloriyi anında bugünkü öğün toplamınıza ekler.']
    ]
  },
  'nutrition-recipes': {
    title: 'Öğün Takibi ve Kendi Özel Tarif Defterin',
    desc: 'Günlük kalori ve makro (Protein, Karb, Yağ) dengenizi izleyin; FitLab’in hazır fit tariflerini keşfedin veya "+ Tarif Ekle" ile kendi özel tariflerinizi kaydedin.',
    points: [
      ['Dengeli Makro Takibi', 'Tamamlanan öğün oranı ve hedef yüzdesi anlık güncellenir.'],
      ['Kendi Tarif Defterin', 'Yulaflı Pankek, Avokadolu Salata ve kendi özel tariflerini sakla.'],
      ['Menü & Plan Sekmeleri', 'Bugün, Tarifler, Menü & Plan ve Öneriler arasında akıcı geçiş.']
    ]
  },
  'exercise-summary': {
    title: 'Antrenmanını Planla, Serini Koru',
    desc: 'Günlük 60 dk egzersiz hedefinizi canlı zamanlayıcı (Başlat / Bitir) ile takip edin, yakılan kaloriyi görün ve FitLab Premium ile sınırsız AI Koç & Yemek Tarama deneyimine geçin.',
    points: [
      ['Canlı Egzersiz Özeti', 'Tamamlanan hareket (4/6), süre (45 dk) ve yakılan kalori (~225 kcal).'],
      ['Yerleşik Zamanlayıcı', 'Ağırlık, yürüyüş ve kardiyo setlerinde tek dokunuşla kronometre.'],
      ['FitLab Premium (PRO)', 'Reklamsız deneyim, sınırsız AI Koç ve sınırsız Yemek Tarama.']
    ]
  },
  'exercise-planner': {
    title: 'Ağrına ve Hedefine Özel Antrenman Planlayıcı',
    desc: 'Hedef (Kilo Ver / Kas Kazan), ortam (Evde / Spor Salonu), süre ve varsa ağrı/hassasiyet bölgeni (Diz / Bacak, Bel / Sırt, Omuz / Kol) seç; yapay zeka güvenli programını saniyeler içinde çıkarsın.',
    points: [
      ['Ağrı Dostu Seçim', 'Diz veya bel hassasiyetine göre eklemleri koruyan güvenli egzersizler.'],
      ['Anında Kişisel Liste', 'Set, tekrar ve tahmini yakılan kalori (~210 kcal) detaylarıyla plan üretir.'],
      ['Listelerime Kaydet', 'Oluşturulan özel programı tek dokunuşla egzersiz listelerine kaydeder.']
    ]
  },
  'routine-streak': {
    title: 'Su, Uyku ve Meditasyonla Zinciri Kırma',
    desc: 'Günlük 2.000 ml su, en az 7 saat kaliteli uyku ve zamanlayıcılı 10 dk meditasyon rutinlerini tamamlayarak günlük skorunu (%83) ve 14 Gün Seri zincirini koru.',
    points: [
      ['14 Günlük Seri (Streak)', 'Üst üste tamamlanan her gün motivasyon zincirini uzatır.'],
      ['Odaklanma Zamanlayıcısı', 'Meditasyon ve okuma rutinleri için yerleşik oynat/duraklat sayacı.'],
      ['Su & Uyku Takibi', 'Günlük hedefler tamamlandığında otomatik yeşil onay işareti.']
    ]
  },
  'routine-home': {
    title: 'Ana Sayfa Üzerinden Hızlı Rutin & Su Kontrolü',
    desc: 'Rutinler sekmesine geçmeden bile ana ekrandaki özet kutucuklarından su (+250 ml), adım, egzersiz ve rutin ilerlemesini tek bakışta kontrol edebilirsiniz.',
    points: [
      ['Tek Dokunuşla Su Ekleme', '2.000 ml hedefine doğru her bardakta hızlı güncelleme.'],
      ['Tüm Hedefler Senkron', 'Beslenme, spor ve rutin ilerlemeleri tek bir günlük puanda birleşir.'],
      ['Yüksek Görsel Netlik', 'Temiz kart tasarımıyla hangi hedefe ne kadar kaldığı anında görülür.']
    ]
  },
  'ai-chat': {
    title: 'Ağrına, Öğünlerine ve Hedefine Özel AI Koç',
    desc: 'Akıllı Hafıza sayesinde profilini, bugünkü öğünlerini ve sakatlık/ağrı hassasiyetlerini bilen AI Koç; saniyeler içinde güvenli program ve beslenme yorumu üretir.',
    points: [
      ['Ağrı Dostu Program', '"Dizim ağrıyor" dediğinizde dizleri zorlamayan üst vücut listesi hazırlar.'],
      ['Canlı Beslenme Yorumu', 'Günlük aldığınız kaloriye (1.120 / 2.000 kcal) göre akşam öğünü önerir.'],
      ['Listelerime Kaydet', 'Üretilen antrenman ve beslenme planlarını tek tıkla kaydedin.']
    ]
  },
  'ai-planner': {
    title: 'Tek Tıkla Özel Plan Oluştur & Listelere Kaydet',
    desc: 'Hedef, süre, ekipman ve ağrı hassasiyeti filtreleriyle kişiselleştirilmiş 30 dakikalık antrenman planları oluşturun ve egzersiz veya beslenme listenize ekleyin.',
    points: [
      ['Süre & Ortam Filtresi', 'Evde ekipmansız 30 dakikada tamamlanabilen güvenli setler.'],
      ['Kalori Tahmini', 'Her oluşturulan programın tahmini kalori yakımını hesaplar.'],
      ['Çift Sekmeli Yapı', 'Özel Plan Oluştur ve Koç ile Sohbet arasında anında geçiş.']
    ]
  }
};

function updateCopyBlock(copyEl, data) {
  if (!copyEl || !data) return;
  copyEl.classList.add('is-switching');
  setTimeout(() => {
    const titleEl = copyEl.querySelector('h2');
    const descEl  = copyEl.querySelector('.lead');
    const listEl  = copyEl.querySelector('.feature-points');
    if (titleEl) titleEl.textContent = data.title;
    if (descEl)  descEl.textContent  = data.desc;
    if (listEl && Array.isArray(data.points)) {
      listEl.innerHTML = '';
      data.points.forEach(([label, text]) => {
        const li = document.createElement('li');
        const icon = document.createElement('i');
        icon.className = 'fas fa-check-circle';
        const span = document.createElement('span');
        const strong = document.createElement('strong');
        strong.textContent = label + ': ';
        span.appendChild(strong);
        span.appendChild(document.createTextNode(text));
        li.appendChild(icon);
        li.appendChild(span);
        listEl.appendChild(li);
      });
    }
    copyEl.classList.remove('is-switching');
  }, 140);
}

document.querySelectorAll('.screen-tabs').forEach(group => {
  const targetId = group.dataset.target;
  const copyId   = group.dataset.copy;
  const frame    = document.getElementById(targetId);
  const copyEl   = copyId ? document.getElementById(copyId) : null;
  if (!frame) return;
  const img = frame.querySelector('.poster-viewport img');
  const caption = frame.querySelector('.phone-caption');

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
      if (copyEl && btn.dataset.key && TAB_CONTENT[btn.dataset.key]) {
        updateCopyBlock(copyEl, TAB_CONTENT[btn.dataset.key]);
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

document.querySelectorAll('.screen-thumb, .feature-banner-btn').forEach(el => {
  el.addEventListener('click', () => openLightbox(el.dataset.full, el.dataset.title));
});

document.querySelectorAll('.poster-frame .poster-viewport img').forEach(posterImg => {
  posterImg.addEventListener('click', () => {
    const cap = posterImg.closest('.poster-frame')?.querySelector('.phone-caption')?.textContent || '';
    openLightbox(posterImg.src, cap);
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
  navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
});
