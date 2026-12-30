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
//  TR / EN LOCALIZATION (i18n)
// ===========================
let currentLang = 'tr';
const TYPE_WORDS = {
  tr: ['Bilgisayar Mühendisi', 'Mobil Uygulama Geliştirici', 'Yapay Zekâ Mühendisi', '3D & Oyun Geliştirici'],
  en: ['Computer Engineer', 'Mobile App Developer', 'AI & Gemini Engineer', '3D & Game Developer'],
};
let texts = TYPE_WORDS.tr;
let tIdx     = 0;
let cIdx     = 0;
let deleting = false;
const el     = document.getElementById('typedText');

const I18N = {
  tr: {
    pageTitle: 'Muhammed Hattab Güneş | Bilgisayar Mühendisi · Mobil, Web & AI Geliştirici',
    'nav.home': 'Ana Sayfa',
    'nav.about': 'Hakkımda',
    'nav.skills': 'Beceriler',
    'nav.projects': 'Projeler',
    'nav.lab': '3D Lab',
    'nav.contact': 'İletişim',
    'hero.greeting': 'Merhaba, ben',
    'hero.desc': 'Bilgisayar Mühendisi · Mobil, Web & Yapay Zekâ Geliştirici',
    'hero.ctaProjects': 'Projelerimi Gör',
    'hero.ctaPlay': '<i class="fab fa-google-play"></i> Google Play Hesabım',
    'hero.ctaContact': 'İletişime Geç',
    'about.title': '<span class="title-comment">// </span>Hakkımda',
    'about.statExp': 'Yıl Deneyim',
    'about.statPlay': 'Google Play Yayını',
    'about.statProd': 'Aktif Ürün',
    aboutCode: `<span class="kw">const</span> <span class="var">developer</span> = {
  <span class="prop">ad</span>: <span class="str">"Muhammed Hattab Güneş"</span>,
  <span class="prop">unvan</span>: <span class="str">"Bilgisayar Mühendisi"</span>,
  <span class="prop">odak</span>: [
    <span class="str">"Mobil Uygulamalar (Flutter &amp; React Native)"</span>,
    <span class="str">"Yapay Zekâ &amp; Gemini Live / Vision"</span>,
    <span class="str">"Web Platformları &amp; Masaüstü Yazılım"</span>,
    <span class="str">"3D WebGL &amp; Godot 4 Oyun Geliştirme"</span>
  ],
  <span class="prop">yayinlar</span>: [<span class="str">"FitLab"</span>, <span class="str">"FarmAsistan"</span>],
  <span class="prop">konum</span>: <span class="str">"Türkiye"</span>,
  <span class="fn">vizyon</span>: () =&gt; <span class="str">"Fikirleri çalışan, ölçeklenebilir ürünlere dönüştürmek."</span>
};`,
    'skills.title': '<span class="title-comment">// </span>Teknoloji Yığını &amp; Beceriler',
    'skills.c1Title': '<i class="fas fa-mobile-screen-button"></i> Mobil Uygulama',
    'skills.c1Desc': 'Android & iOS mağaza yayınından çoklu medya ve yerel depolamaya uçtan uca mobil geliştirme.',
    'skills.c2Title': '<i class="fas fa-brain"></i> Yapay Zekâ &amp; LLM',
    'skills.c2Desc': 'Görsel analiz, gerçek zamanlı sesli asistan ve alana özel akıllı öneri sistemleri.',
    'skills.bTts': 'TTS & Sesli Komut',
    'skills.bPrompt': 'Prompt Mühendisliği',
    'skills.c3Title': '<i class="fas fa-server"></i> Web, Masaüstü &amp; Bulut',
    'skills.c3Desc': 'Tek kod tabanından responsive web platformları, gerçek zamanlı veritabanları ve masaüstü araçlar.',
    'skills.c4Title': '<i class="fas fa-cubes"></i> 3D, Oyun &amp; Araçlar',
    'skills.c4Desc': 'Tarayıcı içi WebGL hologram/simülasyonlar, çok oyunculu oyun mekanikleri ve modern DevOps akışı.',
    'projects.title': '<span class="title-comment">// </span>Projeler',
    'filter.all': 'Tümü (9)',
    'filter.play': 'Google Play (2)',
    'filter.mobile': 'Mobil & Web (7)',
    'filter.game': '3D & Oyun (2)',
    'filter.ai': 'Yapay Zekâ & Veri (5)',
    'common.gplayLive': '<i class="fab fa-google-play"></i> Google Play\'de Yayında',
    'common.gplayBtn': '<i class="fab fa-google-play"></i> Google Play\'den İndir',
    'p1.badge': '<i class="fas fa-pause-circle"></i> Askıda · Taslak &amp; Veritabanı Hazır',
    'p1.title': 'Uzaktan Muhasebe — Mobil & Masaüstü Sistem',
    'p1.desc': 'Muhasebecilerin cep telefonundan bordro, borcu yoktur ve beyanname süreçlerini yönetip ofis bilgisayarına otomatik PDF aktarımı yapması için tasarlanan sistem. Alan bilgisi toplama aşamasında askıda olup PostgreSQL veritabanı hazırdır.',
    'p1.t5': 'Masaüstü Ajan',
    'p1.t6': 'Taslak',
    'p1.cta': '<i class="fas fa-cube"></i> 3D Sayılarla Vitrine Gir · Bilgi Desteği Ver <i class="fas fa-arrow-right"></i>',
    'p2.badge': '<i class="fas fa-lock"></i> Özel Repo · 3D Mobil Oyun',
    'p2.title': 'Save Me: Rising Tide — 3D Kurtarma Bulmacası',
    'p2.desc': 'Yükselen sulara karşı zamana yarışılan 50 bölümlük; 6×6 Match-3 su tahliyesi, lav/su fizikli Demir Çekme odaları ve Boss savaşları sunan mobil bulmaca oyunu. 18 animasyonlu kahraman ve 5 temalı bölge içerir.',
    'p2.t5': '50 Bölüm',
    'p2.t6': '18 Kahraman',
    'p2.cta': '<i class="fas fa-dungeon"></i> Kapıyı Aç · 3D Oyun Sitesine Gir <i class="fas fa-arrow-right"></i>',
    'p3.badge': '<i class="fas fa-rocket"></i> Çok Yakında Yayında',
    'p3.title': 'Urfa Mobil — Şanlıurfa Rehberi',
    'p3.desc': 'Şanlıurfa için GPS yakınlık sensörlü TR/EN/AR sesli tarih anlatımı, 42 hatlı BELSAN/UrfaKart canlı takibi ve Diyanet namaz vakitleri sunan akıllı şehir uygulaması. Nöbetçi eczaneler, hava durumu ve Gemini AI rehberi tek çatı altında.',
    'p3.cta': '<i class="fas fa-compass"></i> Şanlıurfa\'ya Gir · 3D Proje Sitesini Aç <i class="fas fa-arrow-right"></i>',
    'p_payitaht.badge': '<i class="fas fa-hammer"></i> Geliştirme Aşamasında · 3D Aksiyon-RPG',
    'p_payitaht.title': 'Payitahtın Gölgesi — Eski İstanbul RPG',
    'p_payitaht.desc': 'Godot 4 ile geliştirilen; Eski İstanbul sokaklarında Hasan Sabbah\'ın suikastçilerine karşı mücadele edilen 3D üçüncü şahıs aksiyon-gizlilik RPG oyunu. 24 saatlik ezan ve ışık döngüsü, itibar/ahlak sistemi, yaşayan NPC rutinleri ve Boğaz gemileri içerir.',
    'p_payitaht.cta': '<i class="fas fa-bomb"></i> Şahi Topunu Ateşle · 3D Tanıtımı Aç <i class="fas fa-arrow-right"></i>',
    'p4.badge': '<i class="fas fa-lock"></i> Özel Repo · 3D Oyun',
    'p4.title': 'HaliSaha 3D — Pro Arena',
    'p4.desc': 'Godot 4 ile geliştirilen, 7v7 ve 5v5 IP odalarında tek oyuncu kontrolü ya da milli/lig takımlarıyla 11v11 maç deneyimi sunan stilize 3D futbol oyunu. Pas kilidi, kayarak müdahale, 360° çalım ve prosedürel stadyum sesleri içerir.',
    'p4.cta': '<i class="fas fa-futbol"></i> Sahaya Gir · Proje Sitesini Aç <i class="fas fa-arrow-right"></i>',
    'p5.title': 'FitLab — AI Fitness & Kalori',
    'p5.desc': 'Fotoğraftan kalori analizi (AI Vision), ağrı dostu kişisel yapay zekâ antrenman koçu, adım sayar ve su/rutin takibi sunan mobil fitness asistanı. Google Play\'de yayında olup kaynak kodu özel repo olarak korunmaktadır.',
    'p5.cta1': '<i class="fas fa-cube"></i> 3D Tanıtımı Aç <i class="fas fa-arrow-right"></i>',
    'p6.badge': '<i class="fas fa-atom"></i> Masaüstü AI',
    'p6.title': 'Anka AI — Masaüstü Asistan',
    'p6.desc': '2–3 alkışla uyanıp 22.000 3D hologram atomundan dinamik suretlere dönüşen, canlı ekranı görerek hata ve tabloları yorumlayan masaüstü yapay zekâ asistanı. Sesli komutla uygulama açıp klasör gezebilir ve Gemini 3.8 Live ile konuşur.',
    'p6.cta': '<i class="fas fa-laptop"></i> 3D Bilgisayarı Aç · İndirmek için siteyi gör <i class="fas fa-arrow-right"></i>',
    'p7.desc': 'Tek tıkla fotoğraftan bitki teşhisi ve toprak analizi yapan; büyükbaş ve küçükbaş sürüler için Gemini AI destekli bilimsel rasyon reçeteleri üreten tarım asistanı. Google Play\'de yayında olup kaynak kodu özel repo olarak korunmaktadır.',
    'p7.cta1': '<i class="fas fa-cube"></i> 3D Uygulama Tanıtımını Aç <i class="fas fa-arrow-right"></i>',
    'p8.badge': '<i class="fas fa-layer-group"></i> Mobil + Web · Demo',
    'p8.title': 'eAraç Satış (OTOAPEX)',
    'p8.desc': 'Hem Mobil Uygulama hem de Web Sitesi olarak 2 kulvarda geliştirilen yeni nesil araç satış platformu (Demo). Manuel fiyat/km/yıl filtreleri, boya–değişen–ağır hasar ekspertizi, kıyaslama ve taksit hesabı içerir.',
    'p8.t2': 'Mobil App',
    'p8.t3': 'Web Sitesi',
    'p8.t4': '2 Kulvar',
    'p8.cta1': '<i class="fas fa-cube"></i> 3D Drift Tanıtımı Aç <i class="fas fa-arrow-right"></i>',
    'p8.cta2': '<i class="fas fa-eye"></i> eAraç Satış Demo\'ya Bak',
    'p9.badge': '<i class="fas fa-chart-line"></i> Canlı Web · PWA',
    'p9.title': 'FinPulse — Canlı Finans & Veri Analizi',
    'p9.desc': 'Canlı döviz/kripto API kurları, CSV banka ekstresi içe aktarma, abonelik tespiti ve lineer regresyon harcama tahmini sunan PWA platformu. Hem tarayıcıda hem telefona kurularak çevrimdışı da çalışır.',
    'p9.cta': '<i class="fas fa-chart-column"></i> Canlı Platformu Aç <i class="fas fa-arrow-right"></i>',
    'lab.title': '<span class="title-comment">// </span>3D &amp; Deneysel Laboratuvar',
    'lab.subtitle': 'Ana ürünlerin dışındaki interaktif WebGL simülasyonları, günlük UI kod koleksiyonu ve tarayıcı gizlilik araçları.',
    'lab.l1Tag': 'Three.js · 360° Simülasyon',
    'lab.l1Title': 'KAAN 3D Kokpit & TULGAR Kask',
    'lab.l1Desc': 'Milli Muharip Uçak KAAN\'ın 5. nesil 3D WebGL kokpit deneyimi ve TULGAR kask vizörüyle 360° görünüm simülatörü.',
    'lab.l1Cta': '<i class="fas fa-fighter-jet"></i> Kokpite Gir',
    'lab.l2Tag': '@suncode.dev Serisi',
    'lab.l2Title': 'Günlük Kod Serisi',
    'lab.l2Desc': 'Her Gün 1 Kod serisinden ücretsiz, kopyala-yapıştır modern UI bileşenleri ve CSS/JS web animasyonları kütüphanesi.',
    'lab.l2Cta': '<i class="fas fa-code"></i> Kütüphaneyi Aç',
    'lab.l3Tag': 'Canlı Güvenlik Aracı',
    'lab.l3Title': 'Tarayıcı Gizlilik & İzin Testi',
    'lab.l3Desc': 'Tek tıkla tarayıcınızın web sitelerine hangi cihaz, konum ve izin verilerini açık bıraktığını canlı analiz edin.',
    'lab.l3Cta': '<i class="fas fa-shield-alt"></i> Testi Başlat',
    'contact.title': '<span class="title-comment">// </span>İletişim',
    'contact.intro': 'Yeni projeler, fırsatlar veya sadece merhaba demek için ulaşabilirsiniz.',
    'contact.country': 'Türkiye',
    'contact.lblName': 'İsim',
    'contact.phName': 'Adınız Soyadınız',
    'contact.lblEmail': 'E-posta',
    'contact.lblMsg': 'Mesaj',
    'contact.phMsg': 'Mesajınızı buraya yazın...',
    'contact.submit': '<i class="fas fa-paper-plane"></i> Gönder',
    'footer.copy': '<span class="logo-bracket">&lt;</span><span class="logo-text">dev</span><span class="logo-bracket">/&gt;</span> &nbsp;·&nbsp; Sevgiyle kodlandı &nbsp;·&nbsp; 2026',
    'scroll.down': 'Aşağı Kaydır',
  },
  en: {
    pageTitle: 'Muhammed Hattab Güneş | Computer Engineer · Mobile, Web & AI Developer',
    'nav.home': 'Home',
    'nav.about': 'About',
    'nav.skills': 'Skills',
    'nav.projects': 'Projects',
    'nav.lab': '3D Lab',
    'nav.contact': 'Contact',
    'hero.greeting': 'Hello, I\'m',
    'hero.desc': 'Computer Engineer · Mobile, Web & AI Developer',
    'hero.ctaProjects': 'View Projects',
    'hero.ctaPlay': '<i class="fab fa-google-play"></i> Google Play Store',
    'hero.ctaContact': 'Contact Me',
    'about.title': '<span class="title-comment">// </span>About Me',
    'about.statExp': 'Years Experience',
    'about.statPlay': 'Google Play Apps',
    'about.statProd': 'Active Products',
    aboutCode: `<span class="kw">const</span> <span class="var">developer</span> = {
  <span class="prop">name</span>: <span class="str">"Muhammed Hattab Güneş"</span>,
  <span class="prop">role</span>: <span class="str">"Computer Engineer"</span>,
  <span class="prop">focus</span>: [
    <span class="str">"Mobile Apps (Flutter &amp; React Native)"</span>,
    <span class="str">"Artificial Intelligence &amp; Gemini Live / Vision"</span>,
    <span class="str">"Web Platforms &amp; Desktop Software"</span>,
    <span class="str">"3D WebGL &amp; Godot 4 Game Development"</span>
  ],
  <span class="prop">published</span>: [<span class="str">"FitLab"</span>, <span class="str">"FarmAsistan"</span>],
  <span class="prop">location</span>: <span class="str">"Turkey"</span>,
  <span class="fn">vision</span>: () =&gt; <span class="str">"Turning ideas into working, scalable products."</span>
};`,
    'skills.title': '<span class="title-comment">// </span>Tech Stack &amp; Skills',
    'skills.c1Title': '<i class="fas fa-mobile-screen-button"></i> Mobile Development',
    'skills.c1Desc': 'End-to-end mobile apps from Android/iOS store release to rich media, sensors, and local persistence.',
    'skills.c2Title': '<i class="fas fa-brain"></i> Artificial Intelligence &amp; LLM',
    'skills.c2Desc': 'Computer vision analysis, real-time voice assistants, and domain-specific intelligent recommendations.',
    'skills.bTts': 'TTS & Voice Commands',
    'skills.bPrompt': 'Prompt Engineering',
    'skills.c3Title': '<i class="fas fa-server"></i> Web, Desktop &amp; Cloud',
    'skills.c3Desc': 'Single-codebase responsive web platforms, real-time cloud databases, and desktop utilities.',
    'skills.c4Title': '<i class="fas fa-cubes"></i> 3D, Games &amp; Tooling',
    'skills.c4Desc': 'In-browser WebGL holograms and simulations, multiplayer game systems, and modern DevOps workflows.',
    'projects.title': '<span class="title-comment">// </span>Projects',
    'filter.all': 'All (9)',
    'filter.play': 'Google Play (2)',
    'filter.mobile': 'Mobile & Web (7)',
    'filter.game': '3D & Games (2)',
    'filter.ai': 'AI & Data (5)',
    'common.gplayLive': '<i class="fab fa-google-play"></i> Live on Google Play',
    'common.gplayBtn': '<i class="fab fa-google-play"></i> Get it on Google Play',
    'p1.badge': '<i class="fas fa-pause-circle"></i> On Hold · Draft &amp; Database Ready',
    'p1.title': 'Remote Accounting — Mobile & Desktop System',
    'p1.desc': 'Cross-platform system enabling accountants to manage payroll and tax workflows from mobile and sync PDFs to office archives automatically. Currently on hold during domain research with PostgreSQL schema ready.',
    'p1.t5': 'Desktop Agent',
    'p1.t6': 'Draft',
    'p1.cta': '<i class="fas fa-cube"></i> Enter 3D Showcase · Share Domain Input <i class="fas fa-arrow-right"></i>',
    'p2.badge': '<i class="fas fa-lock"></i> Private Repo · 3D Mobile Game',
    'p2.title': 'Save Me: Rising Tide — 3D Rescue Puzzle',
    'p2.desc': '50-level rescue puzzle game racing rising floods with 6×6 Match-3 drainage, physics-based Pull-the-Pin chambers, and Boss encounters. Features 18 animated heroes across 5 themed zones.',
    'p2.t5': '50 Levels',
    'p2.t6': '18 Heroes',
    'p2.cta': '<i class="fas fa-dungeon"></i> Open Gate · Enter 3D Game Site <i class="fas fa-arrow-right"></i>',
    'p3.badge': '<i class="fas fa-rocket"></i> Launching Soon',
    'p3.title': 'Urfa Mobil — Şanlıurfa City Guide',
    'p3.desc': 'Smart city & tourism guide for Şanlıurfa featuring GPS-triggered TR/EN/AR audio history, 42-line live transit tracking, and prayer time alerts. Combines on-duty pharmacies, weather, and a Gemini AI assistant.',
    'p3.cta': '<i class="fas fa-compass"></i> Explore Şanlıurfa · Open 3D Showcase <i class="fas fa-arrow-right"></i>',
    'p_payitaht.badge': '<i class="fas fa-hammer"></i> In Development · 3D Action-RPG',
    'p_payitaht.title': 'Payitahtın Gölgesi — Old Istanbul RPG',
    'p_payitaht.desc': 'Third-person 3D action-stealth RPG built in Godot 4 set in Old Istanbul against Hasan Sabbah\'s assassins. Features a 24-hour dynamic day/night & Ezan cycle, honor/morality system, living NPC routines, and Bosphorus ships.',
    'p_payitaht.cta': '<i class="fas fa-bomb"></i> Fire Şahi Cannon · Open 3D Showcase <i class="fas fa-arrow-right"></i>',
    'p4.badge': '<i class="fas fa-lock"></i> Private Repo · 3D Game',
    'p4.title': 'HaliSaha 3D — Pro Arena',
    'p4.desc': 'Stylized 3D football game built in Godot 4 featuring single-player control in 7v7/5v5 IP lobbies alongside full 11v11 matches. Includes target-locked passing, sliding tackles, 360° dribbling, and procedural stadium audio.',
    'p4.cta': '<i class="fas fa-futbol"></i> Enter the Pitch · Open Game Site <i class="fas fa-arrow-right"></i>',
    'p5.title': 'FitLab — AI Fitness & Calorie Coach',
    'p5.desc': 'Published mobile fitness assistant offering AI Vision meal calorie analysis, a pain-aware AI workout coach, step counter, and hydration/streak tracking. Live on Google Play with a private source repository.',
    'p5.cta1': '<i class="fas fa-cube"></i> Open 3D Showcase <i class="fas fa-arrow-right"></i>',
    'p6.badge': '<i class="fas fa-atom"></i> Desktop AI',
    'p6.title': 'Anka AI — Desktop Assistant',
    'p6.desc': 'Desktop AI assistant that wakes on 2–3 claps, morphs 22,000 3D hologram particles into dynamic forms, and inspects your live screen to explain errors or tables. Opens apps by voice and speaks via Gemini 3.8 Live.',
    'p6.cta': '<i class="fas fa-laptop"></i> Open 3D Laptop · Download & Explore <i class="fas fa-arrow-right"></i>',
    'p7.desc': 'Smart agriculture assistant providing one-tap plant disease and soil analysis from photos, plus scientific Gemini AI livestock ration plans. Live on Google Play with a private source repository.',
    'p7.cta1': '<i class="fas fa-cube"></i> Open 3D App Showcase <i class="fas fa-arrow-right"></i>',
    'p8.badge': '<i class="fas fa-layer-group"></i> Mobile + Web · Demo',
    'p8.title': 'eAraç Satış (OTOAPEX)',
    'p8.desc': 'Dual-track vehicle marketplace built as both a Mobile App and a Web Platform (Demo). Includes manual price/mileage/year range filters, paint/replaced/heavy-damage inspection, side-by-side comparison, and loan calculator.',
    'p8.t2': 'Mobile App',
    'p8.t3': 'Web Platform',
    'p8.t4': 'Dual-Track',
    'p8.cta1': '<i class="fas fa-cube"></i> Launch 3D Drift Intro <i class="fas fa-arrow-right"></i>',
    'p8.cta2': '<i class="fas fa-eye"></i> Try Live Web Demo',
    'p9.badge': '<i class="fas fa-chart-line"></i> Live Web · PWA',
    'p9.title': 'FinPulse — Live Finance & Data Analytics',
    'p9.desc': 'Installable PWA analytics dashboard offering live FX/crypto API feeds, CSV statement import, subscription detection, and linear-regression expense forecasting. Works on both desktop browsers and mobile home screens.',
    'p9.cta': '<i class="fas fa-chart-column"></i> Open Live Platform <i class="fas fa-arrow-right"></i>',
    'lab.title': '<span class="title-comment">// </span>3D &amp; Experimental Lab',
    'lab.subtitle': 'Interactive WebGL simulations, daily UI code snippets, and live browser privacy tools beyond flagship apps.',
    'lab.l1Tag': 'Three.js · 360° Simulation',
    'lab.l1Title': 'KAAN 3D Cockpit & TULGAR Helmet',
    'lab.l1Desc': '5th-generation WebGL 3D cockpit experience for the KAAN fighter jet with a 360° see-through TULGAR helmet HUD.',
    'lab.l1Cta': '<i class="fas fa-fighter-jet"></i> Enter Cockpit',
    'lab.l2Tag': '@suncode.dev Series',
    'lab.l2Title': 'Daily Code Library',
    'lab.l2Desc': 'Free copy-paste modern UI components and CSS/JS web animations from the Daily Code series.',
    'lab.l2Cta': '<i class="fas fa-code"></i> Open Library',
    'lab.l3Tag': 'Live Security Tool',
    'lab.l3Title': 'Browser Privacy & Permission Test',
    'lab.l3Desc': 'Analyze in one click which device details, location data, and permissions your browser exposes to websites.',
    'lab.l3Cta': '<i class="fas fa-shield-alt"></i> Start Test',
    'contact.title': '<span class="title-comment">// </span>Contact',
    'contact.intro': 'Feel free to reach out for new projects, collaborations, or opportunities.',
    'contact.country': 'Turkey',
    'contact.lblName': 'Name',
    'contact.phName': 'Your Full Name',
    'contact.lblEmail': 'Email',
    'contact.lblMsg': 'Message',
    'contact.phMsg': 'Write your message here...',
    'contact.submit': '<i class="fas fa-paper-plane"></i> Send Message',
    'footer.copy': '<span class="logo-bracket">&lt;</span><span class="logo-text">dev</span><span class="logo-bracket">/&gt;</span> &nbsp;·&nbsp; Coded with care &nbsp;·&nbsp; 2026',
    'scroll.down': 'Scroll Down',
  },
};

function applyLanguage(lang) {
  currentLang = lang === 'en' ? 'en' : 'tr';
  const dict = I18N[currentLang];
  document.documentElement.lang = currentLang;
  document.title = dict.pageTitle;

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    if (dict[key] !== undefined) node.textContent = dict[key];
  });
  document.querySelectorAll('[data-i18n-html]').forEach((node) => {
    const key = node.getAttribute('data-i18n-html');
    if (dict[key] !== undefined) node.innerHTML = dict[key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
    const key = node.getAttribute('data-i18n-placeholder');
    if (dict[key] !== undefined) node.placeholder = dict[key];
  });

  const codeEl = document.getElementById('aboutCodeContent');
  if (codeEl && dict.aboutCode) codeEl.innerHTML = dict.aboutCode;

  texts = TYPE_WORDS[currentLang];
  tIdx = 0;
  cIdx = 0;
  deleting = false;
  if (el) el.textContent = '';

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === currentLang);
  });

  try {
    localStorage.setItem('site_lang', currentLang);
  } catch (_) {}
}

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
});

// ===========================
//  PROJECT CATEGORY FILTERING
// ===========================
const projectsFilter = document.getElementById('projectsFilter');
if (projectsFilter) {
  projectsFilter.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    const filter = btn.dataset.filter || 'all';
    projectsFilter.querySelectorAll('.filter-btn').forEach((b) => {
      b.classList.toggle('active', b === btn);
    });
    document.querySelectorAll('.projects-grid .project-card').forEach((card) => {
      const cats = (card.dataset.cats || '').split(/\s+/);
      const show = filter === 'all' || cats.includes(filter);
      card.classList.toggle('is-filtered-out', !show);
      if (show) card.classList.add('visible');
    });
  });
}

(function initLanguage() {
  const urlLang = new URLSearchParams(window.location.search).get('lang');
  let saved = 'tr';
  try {
    saved = localStorage.getItem('site_lang') || 'tr';
  } catch (_) {}
  const initial = urlLang === 'en' || urlLang === 'tr' ? urlLang : saved;
  if (initial === 'en') applyLanguage('en');
})();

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
    btn.innerHTML = currentLang === 'en'
      ? '<i class="fas fa-spinner fa-spin"></i> Sending...'
      : '<i class="fas fa-spinner fa-spin"></i> Gönderiliyor...';
    setFormStatus(
      'info',
      currentLang === 'en'
        ? 'Delivering your message to <strong>gunesyazilim00@gmail.com</strong>...'
        : 'Mesajınız <strong>gunesyazilim00@gmail.com</strong> adresine iletiliyor...'
    );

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
        btn.innerHTML = currentLang === 'en'
          ? '<i class="fas fa-check"></i> Sent!'
          : '<i class="fas fa-check"></i> Gönderildi!';
        btn.style.background = 'linear-gradient(135deg, #00ff88, #00d4ff)';
        setFormStatus(
          'success',
          currentLang === 'en'
            ? '<i class="fas fa-check-circle"></i> Your message has been sent to <strong>gunesyazilim00@gmail.com</strong>!'
            : '<i class="fas fa-check-circle"></i> Mesajınız başarıyla <strong>gunesyazilim00@gmail.com</strong> adresine gönderildi!'
        );
        this.reset();
      } else if (needsActivation) {
        btn.innerHTML = currentLang === 'en'
          ? '<i class="fas fa-envelope-open-text"></i> Pending Activation'
          : '<i class="fas fa-envelope-open-text"></i> Onay Bekliyor';
        setFormStatus(
          'info',
          currentLang === 'en'
            ? `A one-time FormSubmit activation email was sent to <strong>gunesyazilim00@gmail.com</strong>.<br/><a class="mailto-fallback" href="${mailtoUrl}"><i class="fas fa-envelope"></i> Send Directly via Email App</a>`
            : `İlk gönderim için <strong>gunesyazilim00@gmail.com</strong> adresine FormSubmit aktivasyon e-postası gönderildi (kutunuzdaki onay linkine bir kez tıklamanız yeterlidir).<br/><a class="mailto-fallback" href="${mailtoUrl}"><i class="fas fa-envelope"></i> Doğrudan E-posta Uygulamasıyla Gönder</a>`
        );
      } else {
        throw new Error(data.message || 'Server error');
      }
    } catch (_) {
      btn.innerHTML = currentLang === 'en'
        ? '<i class="fas fa-exclamation-triangle"></i> Fallback Ready'
        : '<i class="fas fa-exclamation-triangle"></i> Yedek Gönderim';
      setFormStatus(
        'error',
        currentLang === 'en'
          ? `Automatic delivery failed. You can send your message with one click via your email client:<br/><a class="mailto-fallback" href="${mailtoUrl}"><i class="fas fa-envelope"></i> Open in Email App (gunesyazilim00@gmail.com)</a>`
          : `Otomatik sunucu yanıt vermedi. Mesajınızı tek tıkla e-posta uygulamanız üzerinden gönderebilirsiniz:<br/><a class="mailto-fallback" href="${mailtoUrl}"><i class="fas fa-envelope"></i> E-posta Uygulamasında Aç (gunesyazilim00@gmail.com)</a>`
      );
    } finally {
      setTimeout(() => {
        btn.innerHTML = I18N[currentLang]['contact.submit'];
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


// ===========================
//  PAYİTAHTIN GÖLGESİ — ŞAHİ TOPU ATEŞLEME GEÇİŞİ
// ===========================
(() => {
  const overlay = document.getElementById('cannonTransitionOverlay');
  const canvas = document.getElementById('cannonCanvas');
  const flash = document.getElementById('cannonFlash');
  const titleBox = document.getElementById('cannonTitleBox');
  if (!overlay || !canvas) return;

  let running = false;

  window.addEventListener('pageshow', () => {
    running = false;
    overlay.classList.remove('active', 'shake');
    if (flash) flash.classList.remove('boom');
    if (titleBox) titleBox.classList.remove('show');
  });

  function playCannonBlast() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ac = new AudioCtx();
      const now = ac.currentTime;

      // Sub-bass cannon boom
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now + 0.34);
      osc.frequency.exponentialRampToValueAtTime(28, now + 1.35);
      gain.gain.setValueAtTime(0.001, now + 0.34);
      gain.gain.linearRampToValueAtTime(0.55, now + 0.37);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now + 0.34);
      osc.stop(now + 1.5);

      // Explosion noise burst
      const bufferSize = ac.sampleRate * 1.1;
      const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * 0.25));
      }
      const noise = ac.createBufferSource();
      noise.buffer = buffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now + 0.34);
      const nGain = ac.createGain();
      nGain.gain.setValueAtTime(0.42, now + 0.34);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ac.destination);
      noise.start(now + 0.34);
    } catch {
      // ignore audio autoplay restrictions
    }
  }

  function triggerCannonTransition(targetUrl) {
    if (running) return;
    running = true;
    overlay.classList.add('active');
    playCannonBlast();

    const ctx = canvas.getContext('2d');
    const w = canvas.width = window.innerWidth;
    const h = canvas.height = window.innerHeight;
    const cx = w * 0.5;
    const cy = h * 0.62;

    const embers = [];
    const smokes = [];
    let fired = false;
    let impacted = false;
    const start = performance.now();

    function spawnBlast() {
      for (let i = 0; i < 65; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 4 + Math.random() * 14;
        embers.push({
          x: cx,
          y: cy - 30,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          r: 2 + Math.random() * 4.5,
          life: 1.0,
          decay: 0.015 + Math.random() * 0.02
        });
      }
      for (let i = 0; i < 24; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() * 5;
        smokes.push({
          x: cx,
          y: cy - 30,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          r: 24 + Math.random() * 45,
          life: 0.85,
          decay: 0.012 + Math.random() * 0.01
        });
      }
    }

    function frame(now) {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);

      // Draw Şahi Cannon barrel pointing at viewer
      const recoil = t > 0.35 ? Math.max(0, Math.sin((t - 0.35) * 14) * 16 * Math.exp(-(t - 0.35) * 4)) : 0;
      ctx.save();
      ctx.translate(cx, h * 0.78 + recoil);

      // Wooden carriage
      ctx.fillStyle = '#3b2314';
      ctx.fillRect(-95, -18, 190, 44);
      ctx.fillStyle = '#24140b';
      ctx.beginPath();
      ctx.arc(-85, 18, 32, 0, Math.PI * 2);
      ctx.arc(85, 18, 32, 0, Math.PI * 2);
      ctx.fill();

      // Bronze Şahi barrel
      const grad = ctx.createRadialGradient(0, -45, 12, 0, -45, 85);
      grad.addColorStop(0, '#d97706');
      grad.addColorStop(0.55, '#78350f');
      grad.addColorStop(1, '#291709');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, -45, 68, 0, Math.PI * 2);
      ctx.fill();

      // Dark muzzle bore
      ctx.fillStyle = '#090706';
      ctx.beginPath();
      ctx.arc(0, -45, 38, 0, Math.PI * 2);
      ctx.fill();

      // Fuse spark before firing
      if (t < 0.35) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(38 - t * 90, -110 + t * 80, 5 + Math.sin(t * 60) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Fire event
      if (t >= 0.35 && !fired) {
        fired = true;
        spawnBlast();
        overlay.classList.add('shake');
        if (flash) {
          flash.classList.add('boom');
          setTimeout(() => flash.classList.remove('boom'), 180);
        }
      }

      // Flying cannonball zooming toward screen
      if (t >= 0.35 && t < 0.92) {
        const p = (t - 0.35) / 0.57;
        const ballR = 26 + Math.pow(p, 2.2) * 340;
        const ballY = (h * 0.72) - p * (h * 0.22);
        const bGrad = ctx.createRadialGradient(cx - ballR * 0.25, ballY - ballR * 0.25, ballR * 0.1, cx, ballY, ballR);
        bGrad.addColorStop(0, '#fef08a');
        bGrad.addColorStop(0.25, '#ea580c');
        bGrad.addColorStop(0.65, '#1c1917');
        bGrad.addColorStop(1, '#09090b');
        ctx.fillStyle = bGrad;
        ctx.beginPath();
        ctx.arc(cx, ballY, ballR, 0, Math.PI * 2);
        ctx.fill();
      }

      if (t >= 0.85 && !impacted) {
        impacted = true;
        if (titleBox) titleBox.classList.add('show');
      }

      // Smokes
      for (let i = smokes.length - 1; i >= 0; i--) {
        const s = smokes[i];
        s.x += s.vx;
        s.y += s.vy;
        s.r += 1.2;
        s.life -= s.decay;
        if (s.life <= 0) {
          smokes.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(120, 113, 108, ${s.life * 0.28})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Golden embers
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.x += e.vx;
        e.y += e.vy;
        e.vy += 0.18;
        e.life -= e.decay;
        if (e.life <= 0) {
          embers.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(251, 191, 36, ${e.life})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (t < 2.4) {
        requestAnimationFrame(frame);
      } else {
        window.location.href = targetUrl;
      }
    }

    requestAnimationFrame(frame);
  }

  document.querySelectorAll('[data-cannon-transition]').forEach(link => {
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      const targetUrl = link.getAttribute('data-cannon-transition') || link.getAttribute('href');
      triggerCannonTransition(targetUrl);
    });
  });
})();
