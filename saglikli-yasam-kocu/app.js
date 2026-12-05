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
//  4. TELEFON EKRAN SEKMELERİ & DİNAMİK ANLATIM
// ============================================
const TAB_CONTENT = {
  'overview-home': {
    title: 'İstikrar Mükemmellikten Güçlüdür',
    desc: 'Uygulama açılışında sizi günlük motivasyon kartı karşılar. Üstteki özet kutularından günlük öğün (0/4), egzersiz dakikası (0/90) ve rutin durumunuzu tek bakışta takip edersiniz.',
    points: [
      ['Günlük İlerleme Halkaları', 'Genel, Su ve Adım yüzdelerini canlı dairesel grafiklerle gösterir.'],
      ['Günün Motivasyonu', 'Her güne özel ilham mesajları ve tarih bilgisini sunar.'],
      ['Tek Bakışta Özet', 'Öğün, spor dakikası ve tamamlanan rutin sayısını anlık günceller.']
    ]
  },
  'overview-step': {
    title: 'Sensör Tabanlı Adım Sayacı & AI Kısayolu',
    desc: 'Telefonun gerçek hareket sensörleriyle (Pedometer) adımlarınızı otomatik sayar; kat edilen mesafeyi (km) ve yakılan kaloriyi anlık hesaplar. Hemen altında Yapay Zeka Koçu kısayolu bulunur.',
    points: [
      ['Canlı Adım Takibi', '10.000 adım hedef çubuğu, Durdur/Başlat kontrolü ve hedef kutlaması.'],
      ['Mesafe & Kalori', 'Adım sayınıza göre kat edilen kilometre ve yakılan kcal hesabı.'],
      ['Yapay Zeka Koçu Butonu', 'Tek dokunuşla kişisel beslenme ve antrenman asistanını açar.']
    ]
  },
  'overview-login': {
    title: 'Firebase Güvenli Giriş & Kalıcı Oturum',
    desc: 'E-posta ve şifreyle güvenli giriş, şifremi unuttum desteği ve 30 günlük kalıcı oturum yönetimi sunar. Verileriniz Firebase Firestore üzerinde şifreli şekilde korunur.',
    points: [
      ['Çift Katmanlı Güvenlik', 'Firebase Auth ve yerel AsyncStorage senkronizasyonu ile oturum korunur.'],
      ['Şifre Sıfırlama', 'E-posta doğrulamasıyla uygulama içinden veya web üzerinden hızlı sıfırlama.'],
      ['Anında Açılış', 'Aktif oturumlarda tekrar şifre sormadan doğrudan panele geçer.']
    ]
  },
  'exercise-summary': {
    title: 'Her Dakika Seni Güçlendirir',
    desc: 'Günlük 90 dakika hareket hedefinizi dakika ve kalori kartlarıyla takip edin. Yerleşik zamanlayıcı, özel egzersiz ekleme ve AI Antrenman Koçu bu ekranda elinizin altındadır.',
    points: [
      ['Zamanlayıcı (Timer)', 'Antrenman sürenizi anlık başlatıp durdurun ve hedefe ekleyin.'],
      ['Özel Egzersiz & Listelerim', 'Kendi antrenman listelerinizi oluşturup arkadaşlarınızla paylaşın.'],
      ['AI Antrenman Koçu', 'Hedef ve ekipmanınıza uygun özel programı tek dokunuşla açın.']
    ]
  },
  'exercise-all': {
    title: 'Hazır Antrenman Kartları & Zorluk Seviyeleri',
    desc: 'Hızlı Yürüyüş, Koşu, Ağırlık ve Yoga gibi hazır egzersizler süre, tahmini kalori ve zorluk derecesiyle (Kolay / Orta / Zor) listelenir; tek dokunuşla tamamlanır.',
    points: [
      ['Net Süre & Kalori', 'Örneğin Hızlı Yürüyüş 30 dk (150 kcal), Ağırlık 45 dk (300 kcal).'],
      ['Zorluk Etiketleri', 'Kolay, Orta ve Zor seviyelerine göre kolayca antrenman seçimi.'],
      ['Anında Hedefe Ekleme', 'Tamamlandı butonuna basıldığında günlük dakika hedefinize otomatik işlenir.']
    ]
  },
  'nutrition-overview': {
    title: 'Bedenini Doğal Yakıtla Besle',
    desc: 'Günlük 2000 kcal hedefinizi ve Protein, Karbonhidrat, Yağ dağılımınızı anlık izleyin. Günün Beslenmesi skoruyla sağlıklı beslenme alışkanlığınızı ölçün.',
    points: [
      ['Makro Dengesi', 'Protein, karbonhidrat ve yağ gramajları öğün ekledikçe otomatik güncellenir.'],
      ['Kalori İlerleme Çubuğu', 'Günlük hedefinize kaç kcal kaldığını net olarak gösterir.'],
      ['Beslenme Skoru', 'Öğün tamamlama oranınıza göre anlık skor hesaplar.']
    ]
  },
  'nutrition-menus': {
    title: 'Zayıflama ve Kilo Alma Menüleri',
    desc: 'Kalori açığı (1200–1400 kcal) veya kalori fazlası (2500–2800 kcal) hedeflerine uygun, protein/karbonhidrat/yağ değerleri hesaplanmış alternatif günlük menüler sunar.',
    points: [
      ['Menüyü Değiştir', 'Zayıflama ve kilo alma için 3 farklı alternatif menü arasında tek tıkla geçiş.'],
      ['Hazır Makro Özeti', 'Her menünün toplam protein, karb ve yağ miktarı kart altında listelenir.'],
      ['Anında Yansıma', 'Seçilen menü doğrudan günlük öğün kartlarınıza otomatik uygulanır.']
    ]
  },
  'nutrition-actions': {
    title: 'Planlayıcı, Market Listesi & Haftalık Rapor',
    desc: 'Haftalık menü planlayıcıdan otomatik alışveriş listesi çıkarabilir, haftalık beslenme analiz raporunu inceleyebilir ve kişisel listelerinizi paylaşabilirsiniz.',
    points: [
      ['Otomatik Market Listesi', 'Seçtiğiniz menülerin malzemelerini alışveriş listesine dönüştürür.'],
      ['Haftalık Rapor', 'Hafta boyunca kalori ve makro düzeninizi grafiklerle analiz eder.'],
      ['Paylaşılan Listeler', 'Kişisel beslenme listelerinizi kaydedip arkadaşlarınızla paylaşma desteği.']
    ]
  },
  'nutrition-meals': {
    title: '4 Öğünlük Akıllı Öğün Takibi',
    desc: 'Kahvaltı (440 kcal), Öğle Yemeği (660 kcal), Ara Öğün (300 kcal) ve Akşam Yemeği (600 kcal) kartlarıyla her öğünü takip edip tek dokunuşla tamamlayın.',
    points: [
      ['Öğün Bazlı İlerleme', 'Her öğünün ayrı kalori hedef çubuğu ve içerik önerisi bulunur.'],
      ['Tek Dokunuşla Tamamlama', 'Tamamla butonuna basıldığında günlük kalori ve skor güncellenir.'],
      ['Öğün Hatırlatıcıları', 'İsteğe bağlı bildirimlerle öğün saatlerinizi kaçırmazsınız.']
    ]
  },
  'nutrition-recipes': {
    title: 'Fit Tarifler ve Haftalık Menü Takvimi',
    desc: 'Hazırlama süresi, kalori ve protein değeri belirtilmiş pratik fit tarifleri inceleyin; Pazartesi\'den itibaren haftalık öğün planınızı takip edin.',
    points: [
      ['Protein Odaklı Tarifler', 'Protein Smoothie (5 dk · 25g protein), Izgara Tavuk (25 dk · 35g protein) ve fazlası.'],
      ['Adım Adım Tarif Görünümü', 'Tarifi Gör butonuna basıldığında malzeme ve yapılış detayları açılır.'],
      ['Haftalık Menü Planı', 'Gün gün kahvaltı, öğle ve akşam öğünlerini toplam kalorisiyle listeler.']
    ]
  },
  'routine-water': {
    title: 'Günü Planla, Zihnini Rahatlat',
    desc: 'Günlük 2000 ml su tüketimi ve en az 7 saat kaliteli uyku gibi temel sağlık alışkanlıklarını tek dokunuşla takip edin, akıllı hatırlatıcılarla düzeninizi koruyun.',
    points: [
      ['Su İçme Takibi', 'Günlük 2000 ml hedefini adım adım tamamlayıp ilerlemeyi görün.'],
      ['Kaliteli Uyku & Skor', 'Düzenli uyku ve mental rutinlerle günlük skorunuzu yükseltin.'],
      ['Streak Serisi', 'Üst üste tamamlanan günlerde seri puanı (Streak) kazanın.']
    ]
  },
  'routine-templates': {
    title: '12 Hazır Şablon, Zamanlayıcı & Özel Rutinler',
    desc: 'Temel, Sağlık ve Mental kategorilerinde sabah, akşam, fitness, öğrenci veya çalışma rutinlerinden oluşan 12 hazır paket seçin ya da kendi rutininizi oluşturun.',
    points: [
      ['12 Hazır Rutin Paketi', 'Sabah, Akşam, Detoks, Mental Sağlık, Kitap Okuma ve Odak rutinleri.'],
      ['Rutin Zamanlayıcısı', 'Meditasyon ve 30 dk kitap okuma gibi rutinler için yerleşik sayaç.'],
      ['Kalıcı Kayıt', 'Tüm özel rutinleriniz ve streak geçmişiniz güvenle saklanır.']
    ]
  },
  'ai-chat': {
    title: 'Hafızalı Kişisel AI Antrenman Koçu',
    desc: 'Koç Hafızası Aktif özelliği sayesinde önceki konuşmalarınızı ve hedeflerinizi hatırlar. Hazır hızlı sorulara dokunarak veya kendi sorunuzu yazarak anında öneri alabilirsiniz.',
    points: [
      ['Sohbet Hafızası', '"En son ne konuştuk?" gibi sorularda geçmiş konuşmayı hatırlar.'],
      ['Hızlı Öneri Balonları', '"Bugün ne yapabilirim?" gibi tek dokunuşluk pratik sorular sunar.'],
      ['Kişiye Özel Yanıt', 'İsminize, hedeflerinize ve son antrenmanınıza göre yanıt üretir.']
    ]
  },
  'ai-plan': {
    title: '4 Adımda Kişiye Özel Antrenman Planı',
    desc: 'Hedefinizi (Kilo Ver / Kas Kazanımı / Kondisyon / Esneklik), fitness seviyenizi, ekipman durumunuzu ve sürenizi seçerek size özel program oluşturun.',
    points: [
      ['Ekipmana Göre Uyarlama', 'Evde ekipmansız, dambıl/lastik veya spor salonuna özel program.'],
      ['Seviye Kontrolü', 'Başlangıç, Orta ve İleri Düzey seçenekleriyle güvenli yoğunluk.'],
      ['Esnek Süre Seçimi', '15, 30, 45 veya 60 dakikalık antrenman planları üretir.']
    ]
  },
  'ai-api': {
    title: 'Ücretsiz Google Gemini & Çevrimdışı Akıllı Koç',
    desc: '4 adımlı rehberle kendi ücretsiz Google AI Studio anahtarınızı 1 dakikada bağlayabilir ya da hiçbir anahtar girmeden yerleşik çevrimdışı akıllı koçu kullanmaya devam edebilirsiniz.',
    points: [
      ['Anahtar Gizliliği', 'Girilen Gemini API anahtarı yalnızca kullanıcının kendi cihazında saklanır.'],
      ['1 Dakikada Kurulum', 'Adım adım rehber ve doğrudan Google AI Studio bağlantısı içerir.'],
      ['Anahtarsız Kullanım', 'API anahtarı olmadan da yerleşik çevrimdışı akıllı koç kesintisiz çalışır.']
    ]
  },
  'ai-profile': {
    title: 'Kişisel Profil, BMI ve Günlük Hedefler',
    desc: 'Adım, su, spor ve kalori yüzdelerinizi bugünkü ilerleme panelinde görün; yaş, boy, kilo gibi fiziksel özelliklerinizi ve günlük hedeflerinizi istediğiniz an güncelleyin.',
    points: [
      ['4\'lü İlerleme Özeti', 'Adım, Su, Spor ve Kalori hedeflerinin anlık yüzdesel dağılımı.'],
      ['Fiziksel Özellikler & BMI', 'Boy, kilo ve yaş bilgilerinize göre kişiselleştirilmiş hedef hesabı.'],
      ['Hesap & Tercihler', 'Tema, bildirim izinleri ve güvenli kalıcı hesap yönetimi.']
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
  }, 150);
}

document.querySelectorAll('.screen-tabs').forEach(group => {
  const targetId = group.dataset.target;
  const copyId   = group.dataset.copy;
  const phone    = document.getElementById(targetId);
  const copyEl   = copyId ? document.getElementById(copyId) : null;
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
