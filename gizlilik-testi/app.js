const scanBtn = document.getElementById("scanBtn");
const scanBtnText = document.getElementById("scanBtnText");
const scanProgressWrap = document.getElementById("scanProgressWrap");
const scanStepLabel = document.getElementById("scanStepLabel");
const scanPercent = document.getElementById("scanPercent");
const scanFill = document.getElementById("scanFill");
const fpRow = document.getElementById("fpRow");
const fpHash = document.getElementById("fpHash");
const verdictBanner = document.getElementById("verdictBanner");
const verdictIcon = document.getElementById("verdictIcon");
const verdictTitle = document.getElementById("verdictTitle");
const verdictDesc = document.getElementById("verdictDesc");
const verdictScore = document.getElementById("verdictScore");
const grid = document.getElementById("scannerGrid");

const PLACEHOLDERS = [
  { icon: "fa-mobile-screen-button", label: "1. Cihaz & Uygulama Kimliği" },
  { icon: "fa-microchip", label: "2. Ekran Kartı (GPU) Sızıntısı" },
  { icon: "fa-battery-half", label: "3. Şarj Seviyesi Erişimi" },
  { icon: "fa-memory", label: "4. RAM & İşlemci Bilgisi" },
  { icon: "fa-key", label: "5. Tarayıcı İzinleri & Takip Koruması" },
  { icon: "fa-globe", label: "6. Bölge, Çözünürlük & Ağ İzi" }
];

function renderPlaceholders() {
  grid.innerHTML = "";
  PLACEHOLDERS.forEach((p) => {
    const card = document.createElement("article");
    card.className = "info-card locked";
    card.innerHTML = `
      <div class="card-head">
        <div class="card-icon"><i class="fa-solid ${p.icon}"></i></div>
        <span class="status-dot waiting">BEKLİYOR</span>
      </div>
      <div class="card-label">${p.label}</div>
      <div class="card-value">Testi başlatın...</div>
      <div class="card-why">Butona bastığınızda tarayıcınızın bu veriyi açık verip vermediği kontrol edilecek.</div>
    `;
    grid.appendChild(card);
  });
}

function getGpuData() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) return { text: "WebGL Kapatılmış (Gizli)", exposed: false };
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (ext) {
      const raw = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "";
      const clean = raw.replace(/ANGLE \((.+)\)/, "$1");
      const isGeneric = /Apple GPU|Generic|SwiftShader/i.test(clean);
      return { text: clean || "Standart GPU", exposed: !isGeneric };
    }
    return { text: "Tarayıcı GPU modelini maskeliyor", exposed: false };
  } catch {
    return { text: "Korumalı", exposed: false };
  }
}

function getCanvasFingerprint() {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 220;
    canvas.height = 50;
    const ctx = canvas.getContext("2d");
    ctx.textBaseline = "top";
    ctx.font = "15px Arial";
    ctx.fillStyle = "#f60";
    ctx.fillRect(10, 4, 80, 24);
    ctx.fillStyle = "#069";
    ctx.fillText("suncode.dev-fp-2026", 14, 12);
    const data = canvas.toDataURL();
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      hash = (hash << 5) - hash + data.charCodeAt(i);
      hash |= 0;
    }
    return "#" + Math.abs(hash).toString(16).toUpperCase().padStart(8, "0");
  } catch {
    return "Engellendi (Korumalı)";
  }
}

function detectOsBrowser() {
  const ua = navigator.userAgent;
  let os = "Bilinmeyen Sistem";
  if (/iPhone|iPad|iPod/.test(ua)) os = "iOS (iPhone / iPad)";
  else if (/Android/.test(ua)) os = "Android Cihaz";
  else if (/Windows/.test(ua)) os = "Windows PC";
  else if (/Mac OS X/.test(ua)) os = "macOS";
  else if (/Linux/.test(ua)) os = "Linux";

  let browser = "Tarayıcı";
  if (/Instagram/.test(ua)) browser = "Instagram İçi Tarayıcı";
  else if (/Edg\//.test(ua)) browser = "Microsoft Edge";
  else if (/Chrome\//.test(ua) && !/Chromium/.test(ua)) browser = "Google Chrome";
  else if (/Safari\//.test(ua) && !/Chrome/.test(ua)) browser = "Apple Safari";
  else if (/Firefox\//.test(ua)) browser = "Mozilla Firefox";

  return `${os} • ${browser}`;
}

async function getBatteryData() {
  if (!navigator.getBattery) {
    return { text: "Gizlendi (Tarayıcın pil verisini engelliyor)", exposed: false };
  }
  try {
    const bat = await navigator.getBattery();
    const level = Math.round(bat.level * 100);
    const state = bat.charging ? "Şarjda" : "Pil Kullanımda";
    return { text: `%${level} • ${state}`, exposed: true };
  } catch {
    return { text: "Gizlendi (Korumalı)", exposed: false };
  }
}

async function checkPermissionsAndDnt() {
  const grantedList = [];
  const names = [
    { key: "geolocation", tr: "Konum" },
    { key: "notifications", tr: "Bildirim" },
    { key: "camera", tr: "Kamera" },
    { key: "microphone", tr: "Mikrofon" }
  ];

  if (navigator.permissions && navigator.permissions.query) {
    for (const item of names) {
      try {
        const res = await navigator.permissions.query({ name: item.key });
        if (res.state === "granted") grantedList.push(item.tr);
      } catch {
        // Bazı tarayıcılar kamera/mikrofon sorgusunu desteklemez
      }
    }
  }

  const dnt =
    navigator.doNotTrack === "1" ||
    window.doNotTrack === "1" ||
    navigator.globalPrivacyControl === true;

  if (grantedList.length > 0) {
    return {
      text: `Açık İzinler: ${grantedList.join(", ")}`,
      exposed: true,
      hasOpenPerms: true
    };
  }

  if (!dnt) {
    return {
      text: "İzleme Koruması (Do Not Track) Kapalı",
      exposed: true,
      hasOpenPerms: false
    };
  }

  return {
    text: "Açık İzin Yok • Takip Koruması Aktif",
    exposed: false,
    hasOpenPerms: false
  };
}

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function runPrivacyTest() {
  scanBtn.disabled = true;
  scanBtnText.textContent = "Cihazın Taranıyor...";
  verdictBanner.hidden = true;
  fpRow.hidden = true;
  scanProgressWrap.hidden = false;
  renderPlaceholders();

  const steps = [
    { pct: 18, msg: "Cihaz ve uygulama kimliği okunuyor..." },
    { pct: 38, msg: "WebGL ekran kartı sızıntısı test ediliyor..." },
    { pct: 58, msg: "Pil ve donanım belleği erişimi kontrol ediliyor..." },
    { pct: 80, msg: "Tarayıcı izinleri ve takip koruması taranıyor..." },
    { pct: 100, msg: "Gizlilik raporu oluşturuldu!" }
  ];

  const [battery, permData] = await Promise.all([
    getBatteryData(),
    checkPermissionsAndDnt()
  ]);

  const gpu = getGpuData();
  const hasRamLeak = Boolean(navigator.deviceMemory);
  const cores = navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency} Çekirdek` : "Gizli";
  const ram = hasRamLeak ? `~${navigator.deviceMemory} GB+ RAM` : "RAM Gizlendi";
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const netInfo = conn && conn.effectiveType ? `${conn.effectiveType.toUpperCase()} Bağlantı` : "Ağ Hızı Gizlendi";
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Standart";
  const screenInfo = `${window.screen.width}×${window.screen.height} px`;

  for (const s of steps) {
    scanStepLabel.textContent = s.msg;
    scanPercent.textContent = `${s.pct}%`;
    scanFill.style.width = `${s.pct}%`;
    await wait(340);
  }

  const results = [
    {
      icon: "fa-mobile-screen-button",
      label: "1. Cihaz & Uygulama Kimliği",
      value: detectOsBrowser(),
      exposed: true,
      why: "Standart User-Agent bilgisi tüm web sitelerine otomatik gönderilir."
    },
    {
      icon: "fa-microchip",
      label: "2. Ekran Kartı (GPU) Sızıntısı",
      value: gpu.text,
      exposed: gpu.exposed,
      why: gpu.exposed
        ? "Tam ekran kartı modelin maskelenmeden sitelere açık görünüyor."
        : "Tarayıcın gerçek GPU modelini başarıyla maskeliyor."
    },
    {
      icon: "fa-battery-half",
      label: "3. Şarj Seviyesi Erişimi",
      value: battery.text,
      exposed: battery.exposed,
      why: battery.exposed
        ? "Tarayıcın pil yüzdesini ve şarj durumunu sitelerin okumasına izin veriyor."
        : "Harika! Tarayıcın pil seviyesi takibini engelliyor."
    },
    {
      icon: "fa-memory",
      label: "4. RAM & İşlemci Bilgisi",
      value: `${cores} • ${ram}`,
      exposed: hasRamLeak,
      why: hasRamLeak
        ? "Bellek kapasiten cihaz parmak izi çıkarmak için okunabiliyor."
        : "Tarayıcın bellek (RAM) miktarını sitelerden gizliyor."
    },
    {
      icon: "fa-key",
      label: "5. Tarayıcı İzinleri & Takip Koruması",
      value: permData.text,
      exposed: permData.exposed,
      why: permData.exposed
        ? "Tarayıcı ayarlarından 'İzleme Koruması / Do Not Track' özelliğini açman ve site izinlerini kontrol etmen önerilir."
        : "Açık unutulmuş hassas izin bulunamadı ve takip koruması aktif."
    },
    {
      icon: "fa-globe",
      label: "6. Bölge, Çözünürlük & Ağ İzi",
      value: `${tz} • ${screenInfo} • ${netInfo}`,
      exposed: Boolean(conn && conn.effectiveType),
      why: "Saat dilimi ve ekran boyutu sayfa uyumu için paylaşılır; ağ hızı ise bazı tarayıcılarda açıktır."
    }
  ];

  // Kartları sırayla aç
  grid.innerHTML = "";
  results.forEach((item, idx) => {
    const card = document.createElement("article");
    card.className = "info-card";
    card.style.animationDelay = `${idx * 0.08}s`;
    card.innerHTML = `
      <div class="card-head">
        <div class="card-icon"><i class="fa-solid ${item.icon}"></i></div>
        <span class="status-dot ${item.exposed ? "exposed" : "protected"}">
          ${item.exposed ? "AÇIK VERİ" : "KORUMALI"}
        </span>
      </div>
      <div class="card-label">${item.label}</div>
      <div class="card-value">${item.value}</div>
      <div class="card-why">${item.why}</div>
    `;
    grid.appendChild(card);
  });

  fpHash.textContent = getCanvasFingerprint();
  fpRow.hidden = false;

  // Güvenlik Kararı: Hassas sızıntı sayısı (Cihaz User-Agent hariç diğer 5 kalemden kaçı açık?)
  const sensitiveExposures = results.slice(1).filter((r) => r.exposed).length;
  const isSafe = !permData.hasOpenPerms && sensitiveExposures <= 1;

  verdictBanner.hidden = false;
  if (isSafe) {
    verdictBanner.className = "verdict-banner safe";
    verdictIcon.innerHTML = '<i class="fa-solid fa-shield-check fa-shield-halved"></i>';
    verdictTitle.textContent = "Güvendesin! Tarayıcın Hassas Verilerin Çoğunu Koruyor";
    verdictDesc.textContent = "Tarayıcın pil durumu, bellek ve hassas donanım sızıntılarının büyük kısmını maskeliyor. Yine de bilmediğin linklere karşı dikkatli ol.";
    verdictScore.textContent = `${6 - sensitiveExposures - 1}/5 Korumalı`;
  } else {
    verdictBanner.className = "verdict-banner warn";
    verdictIcon.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i>';
    verdictTitle.textContent = "Tarayıcındaki İzinleri ve Gizlilik Ayarlarını Kontrol Et!";
    verdictDesc.textContent = `Tarayıcın ${sensitiveExposures + 1} farklı cihaz ve takip verisini sitelere açık sunuyor. Tarayıcı Ayarları > Gizlilik ve Güvenlik > Site İzinleri kısmından izleme korumasını artırmanı öneririz.`;
    verdictScore.textContent = `${sensitiveExposures + 1}/6 Açık Veri`;
  }

  scanBtn.disabled = false;
  scanBtnText.textContent = "Tekrar Test Et";
}

scanBtn.addEventListener("click", runPrivacyTest);
renderPlaceholders();
