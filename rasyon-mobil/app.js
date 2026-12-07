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
//  2. CANLI TELEFON EKRANLARI (UI RENDERER)
// ============================================
const PHONE_SCREENS = {
  home: `
    <div class="ui-topbar dark">
      <span><i class="fas fa-tractor"></i> Rasyon Mobil</span>
      <span class="ui-pill-badge" style="background:#2E7D32;color:#fff;">Aktif</span>
    </div>
    <div class="ui-body">
      <div class="ui-grid-2">
        <div class="ui-tile" style="background:#4CAF50;"><i class="fas fa-paw"></i><strong>Hayvan Yönetimi</strong><span>48 Baş Sürü</span></div>
        <div class="ui-tile" style="background:#FF9800;"><i class="fas fa-leaf"></i><strong>Yem Stok</strong><span>14 Yem Çeşidi</span></div>
        <div class="ui-tile" style="background:#2196F3;"><i class="fas fa-calculator"></i><strong>Rasyon Hesapla</strong><span>Akıllı Formül</span></div>
        <div class="ui-tile" style="background:#9C27B0;"><i class="fas fa-chart-line"></i><strong>Raporlar</strong><span>Verim Analizi</span></div>
        <div class="ui-tile" style="background:#E91E63;"><i class="fas fa-clock"></i><strong>Yem Saati</strong><span>3 Aktif Alarm</span></div>
        <div class="ui-tile" style="background:#388E3C;"><i class="fas fa-seedling"></i><strong>Bitki Alanı</strong><span>Tarla &amp; Bakım</span></div>
      </div>
      <div class="ui-card">
        <h4>Hızlı Stok Özeti</h4>
        <div class="ui-muted">48 Hayvan · 14 Yem · 6 Aktif Rasyon</div>
      </div>
    </div>
  `,
  login: `
    <div class="ui-topbar dark">
      <span><i class="fas fa-lock"></i> Güvenli Giriş</span>
      <span>RM</span>
    </div>
    <div class="ui-body" style="justify-content:center;">
      <div style="text-align:center;margin-bottom:4px;">
        <img src="assets/logo.jpg" alt="RM" style="width:90px;height:52px;object-fit:cover;border-radius:10px;margin:0 auto 4px;display:block;"/>
        <strong style="font-size:0.84rem;color:#142438;">Hesabınıza Giriş Yapın</strong>
      </div>
      <div class="ui-card"><div class="ui-muted"><i class="fas fa-envelope"></i> ornek@ciftlik.com</div></div>
      <div class="ui-card"><div class="ui-muted"><i class="fas fa-key"></i> ••••••••</div></div>
      <div class="ui-btn">Giriş Yap</div>
      <div class="ui-chip-row" style="justify-content:center;margin-top:4px;">
        <span class="ui-chip"><i class="fab fa-google"></i> Google</span>
        <span class="ui-chip"><i class="fab fa-apple"></i> Apple</span>
        <span class="ui-chip"><i class="fab fa-facebook"></i> Facebook</span>
      </div>
    </div>
  `,
  feeding: `
    <div class="ui-topbar" style="border-bottom-color:#E91E63;">
      <span style="color:#be185d;"><i class="fas fa-clock"></i> Yem Verme Saatleri</span>
      <span class="ui-pill-badge" style="background:#fdf2f8;color:#be185d;">3 Aktif</span>
    </div>
    <div class="ui-body">
      <div class="ui-card"><h4>Sabah Öğünü · 08:00</h4><div class="ui-muted">Karma Rasyon + Mısır Silajı · Bildirim Açık</div></div>
      <div class="ui-card"><h4>Öğle Öğünü · 12:00</h4><div class="ui-muted">Yonca Kuru Otu + Kesif Yem · Bildirim Açık</div></div>
      <div class="ui-card"><h4>Akşam Öğünü · 18:00</h4><div class="ui-muted">Akşam Rasyonu + Mineral · Bildirim Açık</div></div>
      <div class="ui-btn" style="background:#E91E63;">+ Yeni Hatırlatıcı Ekle</div>
    </div>
  `,
  rationChoice: `
    <div class="ui-topbar" style="border-bottom-color:#0a7ea4;">
      <span style="color:#0a7ea4;"><i class="fas fa-cow"></i> Rasyon Seçimi</span>
      <span class="ui-pill-badge">2 Mod</span>
    </div>
    <div class="ui-body">
      <div class="ui-card" style="border-left:4px solid #0a7ea4;">
        <h4><i class="fas fa-calculator" style="color:#0a7ea4;"></i> Hayvan Türüne Göre</h4>
        <div class="ui-muted">Buzağı, Süt İneği veya Besi Danası ağırlık &amp; verim değerlerine göre KM, HP, NE hesabı.</div>
      </div>
      <div class="ui-card" style="border-left:4px solid #2E7D32;">
        <h4><i class="fas fa-wheat-awn" style="color:#2E7D32;"></i> Eldeki Yeme Göre</h4>
        <div class="ui-muted">Mevcut ambar stoğunuzdaki yemlere göre optimum karışım oranı.</div>
      </div>
      <div class="ui-card">
        <h4>Süt İneği (600 kg · 35 kg Süt)</h4>
        <div class="ui-chip-row">
          <span class="ui-chip">KM: 18.5 kg</span>
          <span class="ui-chip">HP: 70g</span>
          <span class="ui-chip">NE: 33.5 Mcal</span>
        </div>
      </div>
    </div>
  `,
  rationFeed: `
    <div class="ui-topbar" style="border-bottom-color:#FF9800;">
      <span style="color:#b45309;"><i class="fas fa-balance-scale"></i> Eldeki Yeme Göre</span>
      <span class="ui-pill-badge">Stok Bağlı</span>
    </div>
    <div class="ui-body">
      <div class="ui-card"><h4>Seçili Ambar Yemleri</h4><div class="ui-muted">Mısır Silajı (12 kg) + Yonca (4 kg) + Süt Yemi (7 kg) + Arpa (2.5 kg)</div></div>
      <div class="ui-card">
        <h4>Karışım Besin Analizi</h4>
        <div class="ui-chip-row">
          <span class="ui-chip">Ca: Dengeli</span>
          <span class="ui-chip">P: Dengeli</span>
          <span class="ui-chip">Rasyon Maliyeti: Hesaplandı</span>
        </div>
      </div>
      <div class="ui-btn" style="background:#0a7ea4;">Rasyonu Kaydet &amp; Uygula</div>
    </div>
  `,
  rationAi: `
    <div class="ui-topbar dark">
      <span><i class="fas fa-wand-magic-sparkles"></i> Gemini AI Rasyon</span>
      <span class="ui-pill-badge" style="background:#2E7D32;color:#fff;">@google/genai</span>
    </div>
    <div class="ui-body">
      <div class="ui-chat-bubble user">600 kg süt ineğim için kış dönemi süt verimini artıracak rasyon önerir misin?</div>
      <div class="ui-chat-bubble bot"><strong>AI Önerisi:</strong> Günlük 18.5 kg kuru madde içinde %16.5 ham protein hedefleyerek mısır silajını arpa ezmesi ve pamuk küspesiyle dengeleyin.</div>
      <div class="ui-btn" style="background:#0a7ea4;">Rasyon Tablosuna Aktar</div>
    </div>
  `,
  animals: `
    <div class="ui-topbar" style="border-bottom-color:#4CAF50;">
      <span style="color:#2E7D32;"><i class="fas fa-paw"></i> Hayvan Yönetimi</span>
      <span class="ui-pill-badge">48 Baş</span>
    </div>
    <div class="ui-body">
      <div class="ui-card"><h4>#TR-3401 · Süt İneği (Holstein)</h4><div class="ui-muted">600 kg · 35 kg/gün süt · Aktif Rasyon: Yüksek Verim</div></div>
      <div class="ui-card"><h4>#TR-3412 · Besi Danası (Simental)</h4><div class="ui-muted">400 kg · +0.8 kg/gün artış · Besi Bitiş Rasyonu</div></div>
      <div class="ui-card"><h4>#TR-3428 · Buzağı (6 Aylık)</h4><div class="ui-muted">150 kg · +1.0 kg/gün · Büyütme Başlangıç</div></div>
    </div>
  `,
  feedStock: `
    <div class="ui-topbar" style="border-bottom-color:#FF9800;">
      <span style="color:#b45309;"><i class="fas fa-warehouse"></i> Yem Stok Yönetimi</span>
      <span class="ui-pill-badge" style="background:#fef3c7;color:#92400e;">1 Kritik</span>
    </div>
    <div class="ui-body">
      <div class="ui-card"><h4>Mısır Silajı</h4><div class="ui-muted">4.200 kg mevcut · ~28 günlük stok</div></div>
      <div class="ui-card"><h4>Yonca Kuru Otu</h4><div class="ui-muted">1.850 kg mevcut · ~22 günlük stok</div></div>
      <div class="ui-card" style="border-left:4px solid #ef4444;"><h4>Süt Yemi (%19 HP) · Kritik!</h4><div class="ui-muted">420 kg kaldı · Yeniden sipariş önerilir</div></div>
    </div>
  `,
  plantArea: `
    <div class="ui-topbar" style="border-bottom-color:#388E3C;">
      <span style="color:#166534;"><i class="fas fa-seedling"></i> Bitki Yaşam Alanı</span>
      <span class="ui-pill-badge">3 Parsel</span>
    </div>
    <div class="ui-body">
      <div class="ui-card"><h4>Parsel A · Silajlık Mısır (45 Dönüm)</h4><div class="ui-muted">Vejetatif Gelişim · Damla Sulama Aktif</div></div>
      <div class="ui-card"><h4>Parsel B · Yonca (30 Dönüm)</h4><div class="ui-muted">2. Biçim Hazır · Nem %62</div></div>
      <div class="ui-card"><h4>Parsel C · Arpa (25 Dönüm)</h4><div class="ui-muted">Sağlıklı · Hasat Planı Yaklaşıyor</div></div>
    </div>
  `,
  plantHealth: `
    <div class="ui-topbar" style="border-bottom-color:#558B2F;">
      <span style="color:#365314;"><i class="fas fa-leaf"></i> Bitki Sağlığı</span>
      <span class="ui-pill-badge">İyi Durum</span>
    </div>
    <div class="ui-body">
      <div class="ui-card"><h4>Sulama &amp; Toprak Nemi</h4><div class="ui-muted">Son sulama: 2 gün önce · Toprak pH: 6.8 (İdeal)</div></div>
      <div class="ui-card"><h4>Bakım &amp; Gübreleme Kaydı</h4><div class="ui-muted">Organik azot takviyesi tamamlandı · Zararlı riski düşük</div></div>
    </div>
  `,
  reports: `
    <div class="ui-topbar" style="border-bottom-color:#9C27B0;">
      <span style="color:#7e22ce;"><i class="fas fa-chart-line"></i> Raporlar &amp; Analiz</span>
      <span class="ui-pill-badge" style="background:#f3e8ff;color:#7e22ce;">Aylık</span>
    </div>
    <div class="ui-body">
      <div class="ui-card"><h4>Aylık Yem Maliyeti &amp; Verim</h4><div class="ui-muted">Süt verimi %18 arttı · Yem israfı %12 azaltıldı</div></div>
      <div class="ui-card"><h4>En Çok Tüketilen Yemler</h4><div class="ui-muted">1. Mısır Silajı · 2. Süt Yemi · 3. Yonca Kuru Otu</div></div>
    </div>
  `,
  supportChat: `
    <div class="ui-topbar dark">
      <span><i class="fas fa-headset"></i> Canlı Destek</span>
      <span class="ui-pill-badge" style="background:#22c55e;color:#fff;">Çevrimiçi</span>
    </div>
    <div class="ui-body">
      <div class="ui-chat-bubble user">Merhaba, 600 kg süt ineğim için rasyon oranlarını nasıl kaydedebilirim?</div>
      <div class="ui-chat-bubble bot">Merhaba! Rasyon Hesapla &gt; Kaydet dediğinizde otomatik olarak aktif rasyonlara eklenir ve stoktan düşüm başlar.</div>
      <div class="ui-card" style="margin-top:auto;"><div class="ui-muted">Destek ekibine mesaj yazın...</div></div>
    </div>
  `,
  adminPanel: `
    <div class="ui-topbar" style="background:#e74c3c;color:#fff;">
      <span><i class="fas fa-shield-alt"></i> Süper Admin Paneli</span>
      <span>Yönetici</span>
    </div>
    <div class="ui-body">
      <div class="ui-grid-2">
        <div class="ui-card"><h4>Kullanıcılar</h4><div class="ui-muted">Aktif hesap yönetimi</div></div>
        <div class="ui-card"><h4>Destek Talepleri</h4><div class="ui-muted">Anlık chat yanıtları</div></div>
        <div class="ui-card"><h4>Admin Raporlar</h4><div class="ui-muted">Sistem kullanım analizi</div></div>
        <div class="ui-card"><h4>Bildirimler</h4><div class="ui-muted">Toplu duyuru gönder</div></div>
      </div>
    </div>
  `
};

// ============================================
//  3. DİNAMİK SEKME İÇERİKLERİ
// ============================================
const TAB_CONTENT = {
  'overview-home': {
    title: 'Tek Ekranda Tüm Çiftlik Yönetimi',
    desc: 'Rasyon Mobil ana sayfası; hayvan yönetimi, yem stok, rasyon hesaplama, bitki sağlığı, raporlar ve yem verme saati hatırlatıcılarını renk kodlu hızlı erişim kartlarıyla sunar.',
    points: [
      ['Hızlı İstatistikler', 'Toplam hayvan, yem çeşidi ve aktif rasyon sayısını anlık gösterir.'],
      ['Çoklu Giriş & Tema', 'Aydınlık / karanlık tema ve çoklu dil tercihlerini kalıcı tutar.'],
      ['Anlık Bildirimler', 'Yem saatleri ve sistem bildirimlerini tek çan ikonunda toplar.']
    ]
  },
  'overview-login': {
    title: 'Firebase Güvenli & Sosyal Giriş Sistemi',
    desc: 'E-posta/şifre girişinin yanı sıra Google, Apple ve Facebook OAuth seçenekleriyle hızlı giriş sağlar; kullanıcı verilerini Firebase Firestore üzerinde senkronize eder.',
    points: [
      ['Çoklu OAuth Desteği', 'Expo AuthSession ile Google, Apple ve Facebook giriş entegrasyonu.'],
      ['Rol Bazlı Yönlendirme', 'Normal kullanıcı ve Süper Admin hesaplarını otomatik ayırt eder.'],
      ['Kalıcı Oturum', 'AsyncStorage ve Firebase Auth ile kesintisiz oturum deneyimi.']
    ]
  },
  'overview-feeding': {
    title: 'Akıllı Yem Verme Saati Hatırlatıcıları',
    desc: 'Sabah (08:00), Öğle (12:00) ve Akşam (18:00) yemleme saatleri için isteğe bağlı alarm ve bildirim oluşturun; yemleme düzenini asla aksatmayın.',
    points: [
      ['Özelleştirilebilir Saatler', 'Her öğün için saat ve dakika seçerek hatırlatıcıları açıp kapatın.'],
      ['Expo Notifications', 'Zamanı geldiğinde cihaza yerel bildirim ve titreşim uyarısı gönderir.'],
      ['Aktif Alarm Sayacı', 'Ana menüde kaç aktif yem saati hatırlatıcısı olduğunu gösterir.']
    ]
  },
  'ration-choice': {
    title: 'İki Farklı Modda Hassas Rasyon Hesabı',
    desc: 'İster hayvan türü ve verim bilgilerini girerek sıfırdan rasyon oluşturun, ister elinizdeki mevcut yem stokuna göre en verimli karışım oranlarını hesaplayın.',
    points: [
      ['Buzağı, Süt İneği & Besi Danası', 'Ağırlık, günlük artış ve süt verimine göre KM, HP, NE hesabı.'],
      ['Mineral Dengesi', 'Kalsiyum (Ca) ve Fosfor (P) oranlarını bilimsel aralıklarda kontrol eder.'],
      ['Aktif Rasyon Kaydı', 'Hesaplanan rasyonu kaydedip ana sayfa istatistiklerine ekler.']
    ]
  },
  'ration-feed': {
    title: 'Eldeki Yeme Göre Rasyon Planlama',
    desc: 'Ambarınızda halihazırda bulunan mısır silajı, yonca, arpa ve kesif yem miktarlarını seçerek eldeki stoğa en uygun dengeli karışımı oluşturun.',
    points: [
      ['Stok Entegreli Seçim', 'Yem Stok Yönetimi ekranındaki gerçek kg verilerini kullanır.'],
      ['Maliyet Optimizasyonu', 'Ekstra yem almadan mevcut kaynaklarla maksimum verim hedefler.'],
      ['Anında Analiz', 'Karışımın toplam protein, enerji ve kuru madde değerini gösterir.']
    ]
  },
  'ration-ai': {
    title: 'Google Gemini AI Destekli Akıllı Rasyon',
    desc: '@google/genai altyapısıyla hayvanınızın yaşına, verim hedeflerine ve mevsime göre kişiselleştirilmiş rasyon tavsiyeleri alın.',
    points: [
      ['Akıllı Yem Önerisi', 'Eksik besin değerlerini tamamlamak için uygun yem alternatifleri sunar.'],
      ['Doğal Dil Desteği', 'Karmaşık formüller yerine anlaşılır, uygulanabilir öneriler üretir.'],
      ['Hızlı Uygulama', 'Önerilen oranları tek dokunuşla rasyon listenize aktarabilirsiniz.']
    ]
  },
  'stock-animals': {
    title: 'Kapsamlı Hayvan & Sürü Yönetimi',
    desc: 'Küpe numarası, tür, yaş, canlı ağırlık ve günlük verim bilgileriyle sürünüzdeki her hayvanı ayrı ayrı takip edin.',
    points: [
      ['Grup Bazlı Filtreleme', 'Buzağı, Süt İneği ve Besi Danası gruplarını kolayca ayırın.'],
      ['Büyüme & Verim Takibi', 'Canlı ağırlık artışı ve günlük süt verimi geçmişini kaydedin.'],
      ['Rasyon Eşleştirme', 'Her hayvana veya gruba özel aktif rasyon atayın.']
    ]
  },
  'stock-feed': {
    title: 'Yem Ambarı & Kritik Stok Uyarıları',
    desc: 'Çiftliğinizdeki tüm kaba ve kesif yemlerin mevcut kilogramını izleyin, azalan yemler kritik seviyeye düştüğünde erken uyarı alın.',
    points: [
      ['Anlık Miktar Güncelleme', 'Yeni yem alımı veya tüketim olduğunda stoğu tek dokunuşla güncelleyin.'],
      ['Kritik Seviye Rozeti', 'Tükenmeye yaklaşan yemleri kırmızı uyarı kartıyla öne çıkarır.'],
      ['Tüketim Tahmini', 'Mevcut stoğun sürüye kaç gün yeteceğini hesaplar.']
    ]
  },
  'plants-area': {
    title: 'Bitki Yaşam Alanı & Tarla Yönetimi',
    desc: 'Silajlık mısır, yonca ve arpa gibi yem bitkilerini yetiştirdiğiniz parselleri dönüm, konum ve ekim tarihine göre dijital ortamda yönetin.',
    points: [
      ['Parsel Kartları', 'Her yaşam alanının dönüm bilgisi ve ekili bitki türünü listeler.'],
      ['Sulama Sistemi Takibi', 'Damla sulama ve bakım periyotlarını kayıt altına alır.'],
      ['Hasat Planlaması', 'Biçim ve hasat dönemine yaklaşan tarlaları önceden planlar.']
    ]
  },
  'plants-health': {
    title: 'Bitki Sağlığı & Gelişim Takibi',
    desc: 'Yem bitkilerinizin gelişim evrelerini, toprak nemi / pH durumunu ve gübreleme kayıtlarını takip ederek kaliteli kaba yem elde edin.',
    points: [
      ['Gelişim Durumu', 'Çimlenme, vejetatif büyüme ve hasat olgunluğu aşamalarını izler.'],
      ['Bakım Geçmişi', 'Sulama ve organik takviye işlemlerini tarih sırasıyla kaydeder.'],
      ['Verim Kalitesi', 'Sağlıklı yem bitkisi üretimiyle dışa bağımlılığı azaltır.']
    ]
  },
  'plants-reports': {
    title: 'Detaylı Raporlar & Verim Analizi',
    desc: 'Sürü performansını, aylık yem tüketim trendlerini ve rasyon maliyet dağılımlarını görsel grafiklerle inceleyip daha kârlı kararlar alın.',
    points: [
      ['Tüketim Grafikleri', 'En çok tüketilen yemleri ve haftalık/aylık değişimleri gösterir.'],
      ['Maliyet & Verim Oranı', 'Süt ve besi artışının yem maliyetine oranını analiz eder.'],
      ['PDF / Özet Görünüm', 'Çiftlik performans özetini tek ekranda karşılaştırır.']
    ]
  },
  'admin-chat': {
    title: 'Firebase Firestore Canlı Destek Hattı',
    desc: 'Kullanıcılar uygulama içinden ayrılmadan yöneticiyle gerçek zamanlı mesajlaşabilir; rasyon ve teknik konularda hızlı destek alabilir.',
    points: [
      ['Gerçek Zamanlı İletişim', 'Firestore üzerinden anlık mesaj gönderme ve okundu takibi.'],
      ['Talep Geçmişi', 'Geçmiş destek konuşmalarını kullanıcı hesabına bağlı saklar.'],
      ['Hızlı Geri Dönüş', 'Admin tarafından yanıtlandığında anında bildirim iletir.']
    ]
  },
  'admin-panel': {
    title: 'Süper Admin Kontrol & Bildirim Paneli',
    desc: 'Yetkili yöneticiler için özel tasarlanmış Süper Admin Paneli üzerinden kullanıcı yönetimi, sistem raporları ve toplu bildirim gönderimi yapılır.',
    points: [
      ['Kullanıcı Yönetimi', 'Kayıtlı çiftlik hesaplarını görüntüleme ve rol düzenleme.'],
      ['Destek & Rapor Merkezi', 'Bekleyen destek mesajlarını tek panelden yanıtlayıp kapatma.'],
      ['Sistem Bildirimleri', 'Tüm kullanıcılara duyuru ve güncelleme bildirimi yayınlama.']
    ]
  }
};

function renderPhoneScreen(screenId, key) {
  const vp = document.getElementById(screenId);
  if (!vp || !PHONE_SCREENS[key]) return;
  vp.style.opacity = '0.35';
  setTimeout(() => {
    vp.innerHTML = PHONE_SCREENS[key];
    vp.style.opacity = '1';
  }, 110);
}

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

// İlk ekranları doldur
renderPhoneScreen('overviewPhoneScreen', 'home');
renderPhoneScreen('rationPhoneScreen', 'rationChoice');
renderPhoneScreen('livestockPhoneScreen', 'animals');
renderPhoneScreen('plantsPhoneScreen', 'plantArea');
renderPhoneScreen('adminPhoneScreen', 'supportChat');

document.querySelectorAll('.screen-tabs').forEach(group => {
  const targetId = group.dataset.target;
  const copyId   = group.dataset.copy;
  const phone    = document.getElementById(targetId);
  const copyEl   = copyId ? document.getElementById(copyId) : null;
  if (!phone) return;
  const caption  = phone.querySelector('.phone-caption');
  const screenId = targetId + 'Screen';

  group.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      group.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (btn.dataset.screen) renderPhoneScreen(screenId, btn.dataset.screen);
      if (caption && btn.dataset.caption) caption.textContent = btn.dataset.caption;
      if (copyEl && btn.dataset.key && TAB_CONTENT[btn.dataset.key]) {
        updateCopyBlock(copyEl, TAB_CONTENT[btn.dataset.key]);
      }
    });
  });
});

// ============================================
//  4. KAYDIRMA ANİMASYONLARI & SAYAÇLAR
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
      const p = Math.min((now - start) / 1100, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

function activateSectionAnimations(sectionEl) {
  sectionEl.querySelectorAll('.meter-fill').forEach(bar => {
    bar.style.width = (bar.dataset.width || 0) + '%';
  });
  sectionEl.querySelectorAll('.vbar-fill').forEach(bar => {
    bar.style.height = (bar.dataset.height || 0) + '%';
  });
  animateCounters(sectionEl);

  if (sectionEl.id === 'admin' && !supportTypingStarted) {
    supportTypingStarted = true;
    startSupportTyping();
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

// Canlı destek yazım simülasyonu
const supportMessages = [
  'Destek: Süt ineğiniz için rasyon kaydı yaptığınızda yem stoğundan otomatik düşüm ayarlayabilirsiniz.',
  'Admin: Tüm çiftlik hesaplarına saat 18:00 yemleme hatırlatma bildirimi gönderildi.',
  'AI Rasyon: Kış dönemi için mısır silajı ve arpa oranı %16.5 ham protein hedefine göre optimize edildi.'
];
let supportTypingStarted = false;
let sMsgIdx = 0, sCharIdx = 0, sDel = false;
const supportTypedEl = document.getElementById('supportTypedLine');

function startSupportTyping() {
  if (!supportTypedEl) return;
  const cur = supportMessages[sMsgIdx];
  if (!sDel) {
    supportTypedEl.textContent = cur.slice(0, ++sCharIdx);
    if (sCharIdx === cur.length) { sDel = true; setTimeout(startSupportTyping, 2200); return; }
    setTimeout(startSupportTyping, 26);
  } else {
    supportTypedEl.textContent = cur.slice(0, --sCharIdx);
    if (sCharIdx === 0) { sDel = false; sMsgIdx = (sMsgIdx + 1) % supportMessages.length; setTimeout(startSupportTyping, 350); return; }
    setTimeout(startSupportTyping, 14);
  }
}

// Aktif menü vurgusu
const navLinks = document.querySelectorAll('.section-nav a');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 160) current = sec.id;
  });
  navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
});
