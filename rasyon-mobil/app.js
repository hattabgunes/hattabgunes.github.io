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
      <span><i class="fas fa-tractor"></i> FarmAsistan</span>
      <span class="ui-pill-badge" style="background:#2E7D32;color:#fff;">AI Aktif</span>
    </div>
    <div class="ui-body">
      <div class="ui-grid-2">
        <div class="ui-tile" style="background:#0a7ea4;"><i class="fas fa-calculator"></i><strong>AI Rasyon</strong><span>Bilimsel Reçete</span></div>
        <div class="ui-tile" style="background:#2E7D32;"><i class="fas fa-camera"></i><strong>AI Bitki Tanı</strong><span>Fotoğraftan Teşhis</span></div>
        <div class="ui-tile" style="background:#4CAF50;"><i class="fas fa-paw"></i><strong>Hayvan Yönetimi</strong><span>48 Baş Sürü</span></div>
        <div class="ui-tile" style="background:#FF9800;"><i class="fas fa-leaf"></i><strong>Yem Stok</strong><span>14 Yem Çeşidi</span></div>
        <div class="ui-tile" style="background:#9C27B0;"><i class="fas fa-chart-line"></i><strong>Raporlar</strong><span>Verim Analizi</span></div>
        <div class="ui-tile" style="background:#E91E63;"><i class="fas fa-clock"></i><strong>Yem Saati</strong><span>3 Aktif Alarm</span></div>
      </div>
      <div class="ui-card">
        <h4>Hızlı Çiftlik Özeti</h4>
        <div class="ui-muted">48 Hayvan · 14 Yem · 12 AI Analiz &amp; Rasyon</div>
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
        <img src="assets/logo.png" alt="RM" style="width:64px;height:64px;object-fit:cover;border-radius:16px;margin:0 auto 4px;display:block;"/>
        <strong style="font-size:0.84rem;color:#142438;">Hesabınıza Giriş Yapın</strong>
      </div>
      <div class="ui-card"><div class="ui-muted"><i class="fas fa-envelope"></i> ornek@ciftlik.com</div></div>
      <div class="ui-card"><div class="ui-muted"><i class="fas fa-key"></i> ••••••••</div></div>
      <div class="ui-btn">Giriş Yap</div>
      <div class="ui-chip-row" style="justify-content:center;margin-top:4px;">
        <span class="ui-chip"><i class="fab fa-google"></i> Google ile Devam Et</span>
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
  rationAi: `
    <div class="ui-topbar dark">
      <span><i class="fas fa-wand-magic-sparkles"></i> AI Rasyon Reçetesi</span>
      <span class="ui-pill-badge" style="background:#2E7D32;color:#fff;">Dengeli</span>
    </div>
    <div class="ui-body">
      <div class="ui-card" style="border-left:4px solid #0a7ea4;">
        <h4>Süt İneği (600 kg · 35 kg Süt)</h4>
        <div class="ui-chip-row">
          <span class="ui-chip">KM: 18.5 kg</span>
          <span class="ui-chip">HP: 2850g</span>
          <span class="ui-chip">NE: 33.5 Mcal</span>
        </div>
      </div>
      <div class="ui-card">
        <h4>Günlük Reçete</h4>
        <div class="ui-muted">• Mısır Silajı (Kaba): 22 kg (7.7 kg KM)<br/>• Yonca Kuru Otu (Kaba): 4.5 kg<br/>• Süt Yemi %19 HP (Kesif): 7.5 kg<br/>• Ca:P Oranı: 1.8:1 (İdeal)</div>
      </div>
      <div class="ui-btn" style="background:#0a7ea4;">Reçeteyi Kaydet</div>
    </div>
  `,
  rationFeed: `
    <div class="ui-topbar" style="border-bottom-color:#FF9800;">
      <span style="color:#b45309;"><i class="fas fa-balance-scale"></i> Eldeki Yem Analizi</span>
      <span class="ui-pill-badge">Eksik / Fazla</span>
    </div>
    <div class="ui-body">
      <div class="ui-card"><h4>Girilen Günlük Yemler</h4><div class="ui-muted">Mısır Silajı 18 kg + Arpa 3 kg + Saman 4 kg</div></div>
      <div class="ui-card" style="border-left:4px solid #FB8C00;">
        <h4>Besin Farkı &amp; Düzeltme</h4>
        <div class="ui-muted">• Ham Protein: -320g Eksik<br/>• Öneri: 1.5 kg Soya / Pamuk Küspesi ekleyin</div>
      </div>
      <div class="ui-btn" style="background:#FF9800;">Karışımı Güncelle</div>
    </div>
  `,
  rationChoice: `
    <div class="ui-topbar" style="border-bottom-color:#0a7ea4;">
      <span style="color:#0a7ea4;"><i class="fas fa-cow"></i> Hayvan Türü &amp; Mod</span>
      <span class="ui-pill-badge">2 Tür</span>
    </div>
    <div class="ui-body">
      <div class="ui-card" style="border-left:4px solid #0a7ea4;">
        <h4><i class="fas fa-cow" style="color:#0a7ea4;"></i> Büyükbaş Rasyonu</h4>
        <div class="ui-muted">Buzağı, Düve, Süt İneği, Besi Danası · Yaş, ağırlık ve gebelik ayı hesabı.</div>
      </div>
      <div class="ui-card" style="border-left:4px solid #2E7D32;">
        <h4><i class="fas fa-paw" style="color:#2E7D32;"></i> Küçükbaş Rasyonu</h4>
        <div class="ui-muted">Koyun, Kuzu, Keçi · Kaba/kesif oranı ve mineral dengesi.</div>
      </div>
      <div class="ui-btn" style="background:#0a7ea4;">Yapay Zekâ ile Hesapla</div>
    </div>
  `,
  plantAiResult: `
    <div class="ui-topbar" style="border-bottom-color:#2E7D32;">
      <span style="color:#2E7D32;"><i class="fas fa-wand-magic-sparkles"></i> AI Bitki Tanıma</span>
      <span class="ui-pill-badge">Güven: Yüksek</span>
    </div>
    <div class="ui-body">
      <div class="ui-card" style="border-left:4px solid #2E7D32;">
        <h4>🌿 Domates (Solanum lycopersicum)</h4>
        <div class="ui-muted">Sebze • Patlıcangiller · Yaprak ve gövde formu sağlıklı.</div>
      </div>
      <div class="ui-card" style="border-left:4px solid #43A047;">
        <h4>Sağlıklı Gelişim · Yaprak Kontrolü</h4>
        <div class="ui-muted">Koruyucu Bakım: Alt yapraklarda sabah sulaması ve hava sirkülasyonu önerilir.</div>
      </div>
      <div class="ui-btn" style="background:#2E7D32;">Bitki Kartını Kaydet</div>
    </div>
  `,
  plantSoilEnv: `
    <div class="ui-topbar" style="border-bottom-color:#795548;">
      <span style="color:#795548;"><i class="fas fa-layer-group"></i> Toprak &amp; Ortam</span>
      <span class="ui-pill-badge">pH 6.0–6.8</span>
    </div>
    <div class="ui-body">
      <div class="ui-card">
        <h4>🪴 Nasıl Toprakta Yetişir?</h4>
        <div class="ui-muted">• Toprak Tipi: Organik maddece zengin tınlı toprak<br/>• İdeal pH: 6.0 – 6.8 · İyi drenajlı yapı<br/>• Gübre: Potasyum ve kalsiyum dengeli</div>
      </div>
      <div class="ui-card">
        <h4>☀️ Ortam &amp; Sulama Düzeni</h4>
        <div class="ui-muted">• Işık: Günde 6–8 saat doğrudan güneş<br/>• Sıcaklık: 20–26°C · Nem: %55–70<br/>• Sulama: Kökten, toprak yüzeyi kurudukça</div>
      </div>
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
  proQuota: `
    <div class="ui-topbar dark">
      <span><i class="fas fa-crown" style="color:#fbbf24;"></i> AI Kota &amp; Pro</span>
      <span class="ui-pill-badge" style="background:#fbbf24;color:#142438;">Ücretsiz / Pro</span>
    </div>
    <div class="ui-body">
      <div class="ui-card"><h4>Ücretsiz AI Analiz Kotası</h4><div class="ui-muted">2 / 2 Ücretsiz Bitki &amp; Rasyon Analizi · Gerçek zamanlı Firestore senkronizasyonu.</div></div>
      <div class="ui-card" style="border-left:4px solid #9C27B0;"><h4>Pro Üyelik Avantajları</h4><div class="ui-muted">• Sınırsız Gemini AI Bitki &amp; Hastalık Teşhisi<br/>• Sınırsız AI Hayvan Rasyon Reçetesi</div></div>
      <div class="ui-btn" style="background:linear-gradient(135deg,#7e22ce,#4f46e5);">Tek Tıkla Pro Talep Gönder</div>
    </div>
  `,
  supportChat: `
    <div class="ui-topbar dark">
      <span><i class="fas fa-headset"></i> Canlı Destek</span>
      <span class="ui-pill-badge" style="background:#22c55e;color:#fff;">Çevrimiçi</span>
    </div>
    <div class="ui-body">
      <div class="ui-chat-bubble user">Merhaba, Pro üyelik talebimi gönderdim, ne zaman aktif olur?</div>
      <div class="ui-chat-bubble bot">Merhaba! Talebiniz Süper Admin paneline düştü, onaylandığı anda bildirim alacaksınız.</div>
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
        <div class="ui-card"><h4>Kullanıcılar</h4><div class="ui-muted">Pro onay &amp; kota yönetimi</div></div>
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
    title: 'Çiftliğinizin Dijital Beyni Tek Ekranda',
    desc: 'Tek tıkla bitki bilgilerine, hastalık teşhisine ve bilimsel hayvan beslenme reçetelerine ulaşın. FarmAsistan; sürü, ambar, tarla ve yapay zekâ gücünü tek bir modern arayüzde buluşturur.',
    points: [
      ['Tek Dokunuşla Erişim', 'Hayvan besleme, AI bitki teşhisi, yem stok ve analiz tek menüde.'],
      ['Canlı Çiftlik Nabzı', 'Toplam hayvan, yem çeşidi ve aktif rasyon sayısını anlık izleyin.'],
      ['Akıllı Yem Saatleri', 'Sabah, öğle ve akşam öğünlerini bildirim alarmlarıyla asla kaçırmayın.']
    ]
  },
  'overview-login': {
    title: 'Firebase Güvenli & Google Giriş Sistemi',
    desc: 'E-posta/şifre girişinin yanı sıra tek tıkla Google OAuth ile hızlı giriş sağlar; kullanıcı verilerini, kalıcı oturumu ve AI kotasını Firebase Firestore üzerinde senkronize eder.',
    points: [
      ['Google & E-posta Girişi', 'Expo AuthSession ile güvenli Google girişi ve şifremi unuttum desteği.'],
      ['Rol Bazlı Yönlendirme', 'Normal kullanıcı ve Süper Admin hesaplarını otomatik ayırt eder.'],
      ['Kalıcı Oturum', 'AsyncStorage ve Firebase Auth ile uygulama kapansa bile kesintisiz oturum.']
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
  'ration-ai': {
    title: 'Saniyeler İçinde Bilimsel Hayvan Beslenme Reçetesi',
    desc: 'Büyükbaş veya küçükbaş hayvanınızın türünü, ağırlığını ve verimini seçin; yapay zekâ tek tıkla günlük KM, HP, NE, Kalsiyum ve Fosfor ihtiyacını çıkarıp size özel reçete yazsın.',
    points: [
      ['Büyükbaş & Küçükbaş', 'Buzağı, süt ineği, besi danası, koyun ve keçi için ayrı hesap.'],
      ['Kaba/Kesif & Ca:P Analizi', 'Rasyonun dengeli, dikkat veya eksik durumunu anında raporlar.'],
      ['Eldeki Yem Kontrolü', 'Kendi verdiğiniz yem miktarlarındaki eksik ve fazlayı tespit eder.']
    ]
  },
  'ration-feed': {
    title: 'Eldeki Yem Miktarına Göre Eksik/Fazla Analizi',
    desc: 'Hayvanınıza verdiğiniz mevcut kaba ve kesif yemleri kg bazında girin; yapay zekâ rasyonun protein, enerji, kalsiyum ve fosfor açığını tespit edip düzeltme önerileri sunsun.',
    points: [
      ['Yem Bazlı Hesaplama', 'Her yemin sağladığı KM, HP, NE, Ca ve P değerini tek tek döker.'],
      ['Eksik/Fazla Tespiti', 'İhtiyaca göre fazla veya eksik kalan besin öğelerini net gösterir.'],
      ['Pratik Düzeltme', 'Açığı kapatmak için hangi yemden ne kadar ekleneceğini önerir.']
    ]
  },
  'ration-choice': {
    title: 'Tür, Yaş, Süt Verimi ve Gebelik Ayı Seçimi',
    desc: 'Büyükbaş ve küçükbaş hayvanların tüm alt türleri için yaş (ay), canlı ağırlık, günlük süt verimi, ağırlık artışı ve gebelik ayı parametrelerine göre hassas rasyon kurgular.',
    points: [
      ['Esnek Parametreler', 'Süt verimi, canlı ağırlık artışı ve gebelik dönemi otomatik hesaba katılır.'],
      ['Ambar Bağlantısı', 'Stoktaki mevcut yemleriniz doğrudan AI rasyon reçetesine dahil edilir.'],
      ['Tek Tıkla Kayıt', 'Oluşturulan reçeteyi kaydedip çiftlik istatistiklerine ekleyebilirsiniz.']
    ]
  },
  'plants-ai': {
    title: 'Fotoğrafını Çek, Bitkinin Tüm Sırlarını Öğren',
    desc: 'Tek bir fotoğrafla bitkinin Türkçe ve Latince adını, sağlık durumunu, olası hastalık nedenlerini ve pratik tedavi adımlarını tek tıkla ekrana getirin.',
    points: [
      ['Anında Bitki Tanıma', 'Türkçe yaygın ad, Latince bilimsel ad, aile bilgisi ve güven skoru.'],
      ['Hastalık & Zararlı Teşhisi', 'Sağlıklı, Dikkat Gerekli veya Hastalıklı/Zararlı durumunu renkli kartla gösterir.'],
      ['Tedavi & Koruma', 'Tespit edilen sorun için uygulanabilir bakım ve tedavi adımlarını listeler.']
    ]
  },
  'plants-soil': {
    title: 'Nasıl Toprakta Yetişir? İklim & Sulama Rehberi',
    desc: 'Tanınan bitkinin ihtiyaç duyduğu toprak tipini, ideal pH aralığını, drenaj yapısını, gübre önerisini, ışık, sıcaklık, nem ve sulama düzenini tek dokunuşla öğrenin.',
    points: [
      ['Toprak & İdeal pH', 'Tınlı, humuslu toprak yapısı ve ideal pH aralığı bilgisini verir.'],
      ['Işık, Sıcaklık & Nem', 'Yetişme ortamı, güneş ihtiyacı ve ideal °C / nem yüzdesini listeler.'],
      ['Sulama & Uyarılar', 'Doğru sulama sıklığını ve bitkiye özel kritik uyarıları sunar.']
    ]
  },
  'plants-area': {
    title: 'Bitki Yaşam Alanı & Tarla Yönetimi',
    desc: 'Silajlık mısır, yonca ve arpa gibi yem bitkilerini yetiştirdiğiniz parselleri dönüm, konum, sulama ve gelişim evrelerine göre dijital ortamda yönetin.',
    points: [
      ['Parsel Kartları', 'Her yaşam alanının dönüm bilgisi ve ekili bitki türünü listeler.'],
      ['Sulama & Bakım Takibi', 'Damla sulama ve gübreleme periyotlarını kayıt altına alır.'],
      ['Hasat Planlaması', 'Biçim ve hasat dönemine yaklaşan tarlaları önceden planlar.']
    ]
  },
  'stock-animals': {
    title: 'Sürünüzün ve Ambarınızın Her Gramına Hâkim Olun',
    desc: 'Küpe numarası, ağırlık ve verim gruplarıyla tüm sürünüzü yönetin; silaj, yonca ve kesif yem stoklarınız azaldığında kritik uyarılarla önceden önlem alın.',
    points: [
      ['Detaylı Hayvan Kayıtları', 'Buzağı, süt ineği ve besi gruplarının gelişimini izler.'],
      ['Akıllı Yem Ambarı', 'Mevcut yem tonajını ve kaç günlük stok kaldığını gösterir.'],
      ['Verim & Maliyet Grafikleri', 'Haftalık yem verimliliğini ve tasarruf oranını analiz eder.']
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
  'stock-reports': {
    title: 'Detaylı Raporlar & Verim Analizi',
    desc: 'Sürü performansını, aylık yem tüketim trendlerini ve rasyon maliyet dağılımlarını görsel grafiklerle inceleyip daha kârlı kararlar alın.',
    points: [
      ['Tüketim Grafikleri', 'En çok tüketilen yemleri ve haftalık/aylık değişimleri gösterir.'],
      ['Maliyet & Verim Oranı', 'Süt ve besi artışının yem maliyetine oranını analiz eder.'],
      ['Karşılaştırmalı Özet', 'Çiftlik performansını tek ekranda netleştirir.']
    ]
  },
  'admin-pro': {
    title: 'Gerçek Zamanlı Kota, Canlı Destek & Admin Gücü',
    desc: 'Kullanıcılar ücretsiz AI analiz haklarını canlı kota çubuğundan izlerken dilediklerinde tek tıkla Pro Üyelik talebi gönderebilir; yöneticiler ise Süper Admin Panelinden tüm sistemi yönetir.',
    points: [
      ['Canlı AI Kota & Pro Akışı', 'Firestore anlık dinleme ile ücretsiz hak ve Pro durumu.'],
      ['Tek Tıkla Pro Talebi', 'Destek sohbeti ve admin bildirim sistemine otomatik talep iletir.'],
      ['Adil Kullanım Kontrolü', 'Her kullanıcı için şeffaf kota sayacı ve bilgilendirme kartı.']
    ]
  },
  'admin-chat': {
    title: 'Firebase Firestore Canlı Destek Hattı',
    desc: 'Kullanıcılar uygulama içinden ayrılmadan yöneticiyle gerçek zamanlı mesajlaşabilir; rasyon, bitki analizi ve Pro üyelik konularında hızlı destek alabilir.',
    points: [
      ['Gerçek Zamanlı İletişim', 'Firestore üzerinden anlık mesaj gönderme ve okundu takibi.'],
      ['Talep Geçmişi', 'Geçmiş destek konuşmalarını kullanıcı hesabına bağlı saklar.'],
      ['Hızlı Geri Dönüş', 'Admin tarafından yanıtlandığında anında bildirim iletir.']
    ]
  },
  'admin-panel': {
    title: 'Süper Admin Kontrol & Bildirim Paneli',
    desc: 'Yetkili yöneticiler için özel tasarlanmış Süper Admin Paneli üzerinden kullanıcı yönetimi, Pro onayları, sistem raporları ve toplu bildirim gönderimi yapılır.',
    points: [
      ['Kullanıcı & Kota Yönetimi', 'Kayıtlı hesapların Pro planını ve AI limitlerini yönetme.'],
      ['Destek & Rapor Merkezi', 'Bekleyen destek mesajlarını tek panelden yanıtlayıp kapatma.'],
      ['Sistem Bildirimleri', 'Tüm kullanıcılara duyuru ve güncelleme bildirimi yayınlama.']
    ]
  }
};

function renderPhoneScreen(screenId, key) {
  const vp = document.getElementById(screenId);
  if (!vp || !PHONE_SCREENS[key]) return;
  const phone = vp.closest('.phone-frame');
  if (phone) {
    phone.classList.add('is-flipping');
  }
  vp.style.opacity = '0.35';
  vp.style.transform = 'translateY(6px)';
  setTimeout(() => {
    vp.innerHTML = PHONE_SCREENS[key];
    vp.style.opacity = '1';
    vp.style.transform = 'translateY(0)';
    if (phone) {
      phone.classList.remove('is-flipping');
    }
  }, 150);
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
renderPhoneScreen('rationPhoneScreen', 'rationAi');
renderPhoneScreen('plantsPhoneScreen', 'plantAiResult');
renderPhoneScreen('livestockPhoneScreen', 'animals');
renderPhoneScreen('adminPhoneScreen', 'proQuota');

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
}, { threshold: 0.04, rootMargin: '0px 0px 80px 0px' });

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) activateSectionAnimations(entry.target);
  });
}, { threshold: 0.14 });

revealItems.forEach(el => revealObserver.observe(el));
sections.forEach(sec => sectionObserver.observe(sec));

function triggerInitialReveals() {
  const overview = document.getElementById('overview');
  if (overview) {
    overview.querySelectorAll('.reveal-up, .reveal-scale').forEach(el => el.classList.add('in-view'));
    activateSectionAnimations(overview);
  }
}

const supportMessages = [
  'AI Bitki: Fotoğraf analiz edildi — Domates (Solanum lycopersicum), ideal pH 6.0–6.8, Güven: Yüksek.',
  'AI Rasyon: 600 kg Süt İneği için 18.5 kg KM ve Ca:P 1.8:1 dengeli reçete oluşturuldu.',
  'Pro Kota: Pro üyelik talebiniz admin onayına iletildi; onaylandığında sınırsız AI açılır.'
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
    setTimeout(startSupportTyping, 24);
  } else {
    supportTypedEl.textContent = cur.slice(0, --sCharIdx);
    if (sCharIdx === 0) { sDel = false; sMsgIdx = (sMsgIdx + 1) % supportMessages.length; setTimeout(startSupportTyping, 350); return; }
    setTimeout(startSupportTyping, 12);
  }
}

const navLinks = document.querySelectorAll('.section-nav a, .mobile-section-bar a');
const mobileNavBar = document.querySelector('.mobile-section-bar');
let lastActiveSection = '';

function updateActiveNavLinks() {
  let current = sections[0]?.id || 'overview';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 180) current = sec.id;
  });

  if (current === lastActiveSection) return;
  lastActiveSection = current;

  navLinks.forEach(a => {
    const isActive = a.getAttribute('href') === '#' + current;
    a.classList.toggle('active', isActive);
    if (isActive && mobileNavBar && a.closest('.mobile-section-bar')) {
      const targetLeft = Math.max(
        0,
        a.offsetLeft - mobileNavBar.clientWidth / 2 + a.offsetWidth / 2
      );
      mobileNavBar.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
  });
}

navLinks.forEach(a => {
  a.addEventListener('click', () => {
    const href = a.getAttribute('href') || '';
    if (!href.startsWith('#')) return;
    const sec = document.getElementById(href.slice(1));
    if (sec) {
      sec.querySelectorAll('.reveal-up, .reveal-scale').forEach(el => el.classList.add('in-view'));
      activateSectionAnimations(sec);
    }
  });
});

window.addEventListener('scroll', updateActiveNavLinks, { passive: true });
updateActiveNavLinks();

// 3D Pointer Parallax Tilt (Masaüstü cihaz sahneleri)
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.device-stage-3d[data-tilt="true"]').forEach(stage => {
    const isReverse = Boolean(stage.closest('.split-grid.reverse'));
    const baseRy = isReverse ? 8 : -8;
    const baseRx = 4;

    stage.addEventListener('mousemove', (e) => {
      const rect = stage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      stage.style.setProperty('--ry', `${(baseRy * 0.35 + x * 18).toFixed(2)}deg`);
      stage.style.setProperty('--rx', `${(-y * 14).toFixed(2)}deg`);
    });

    stage.addEventListener('mouseleave', () => {
      stage.style.setProperty('--ry', `${baseRy}deg`);
      stage.style.setProperty('--rx', `${baseRx}deg`);
    });
  });
}
