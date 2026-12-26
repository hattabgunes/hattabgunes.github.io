function getGpuInfo() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) return "WebGL Kapalı";
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (ext) {
      const renderer = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      return renderer.replace(/ANGLE \((.+)\)/, "$1");
    }
    return gl.getParameter(gl.RENDERER) || "Standart GPU";
  } catch {
    return "Gizlenmiş GPU";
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
    return "#AF92C04E";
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
  if (/Edg\//.test(ua)) browser = "Microsoft Edge";
  else if (/Chrome\//.test(ua) && !/Chromium/.test(ua)) browser = "Google Chrome";
  else if (/Safari\//.test(ua) && !/Chrome/.test(ua)) browser = "Apple Safari";
  else if (/Firefox\//.test(ua)) browser = "Mozilla Firefox";
  if (/Instagram/.test(ua)) browser = "Instagram Uygulama İçi Tarayıcı";

  return `${os} • ${browser}`;
}

async function getBatteryStatus() {
  if (!navigator.getBattery) {
    return "Tarayıcı Korumalı (Safari/iOS gizliyor)";
  }
  try {
    const bat = await navigator.getBattery();
    const level = Math.round(bat.level * 100);
    const state = bat.charging ? "Şarjda" : "Pil Kullanımda";
    return `%${level} • ${state}`;
  } catch {
    return "Korumalı";
  }
}

async function renderScanner() {
  document.getElementById("fpHash").textContent = getCanvasFingerprint();

  const batteryText = await getBatteryStatus();
  const cores = navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency} Çekirdek İşlemci` : "Çok Çekirdekli";
  const ram = navigator.deviceMemory ? `~${navigator.deviceMemory} GB+ RAM` : "Tarayıcı tarafından gizlendi";
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const netInfo = conn
    ? `${(conn.effectiveType || "4g").toUpperCase()} • ~${conn.downlink || "?"} Mbps`
    : (navigator.onLine ? "Çevrimiçi Aktif Bağlantı" : "Çevrimdışı");
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Bilinmiyor";
  const screenInfo = `${window.screen.width}×${window.screen.height} px (${window.devicePixelRatio || 1}x Piksel Yoğunluğu)`;

  const items = [
    {
      icon: "fa-microchip",
      label: "1. Cihaz & Tarayıcı Kimliğin",
      value: detectOsBrowser(),
      why: "Siteye girdiğin an hangi cihazdan ve hangi uygulama içinden tıkladığın görünür."
    },
    {
      icon: "fa-display",
      label: "2. Ekran Kartı (GPU) Modelin",
      value: getGpuInfo(),
      why: "WebGL çizim motoru sayesinde donanım modelin hiçbir izin sorulmadan okunur."
    },
    {
      icon: "fa-battery-half",
      label: "3. Şarj Seviyen & Güç Durumu",
      value: batteryText,
      why: "Destekleyen tarayıcılarda siteler pil yüzdesini ve telefonun şarjda olup olmadığını görebilir."
    },
    {
      icon: "fa-memory",
      label: "4. İşlemci & Bellek Kapasiten",
      value: `${cores} • ${ram}`,
      why: "Cihazının üst segment mi yoksa giriş seviyesi mi olduğunu tahmin etmek için kullanılır."
    },
    {
      icon: "fa-globe",
      label: "5. Saat Dilimin & Sistem Dilin",
      value: `${tz} • ${navigator.language}`,
      why: "Konum izni kapalı olsa bile saat dilimi ve IP üzerinden hangi bölgede olduğun anlaşılır."
    },
    {
      icon: "fa-wifi",
      label: "6. Ekran Boyutu & Ağ Hızın",
      value: `${screenInfo} • ${netInfo}`,
      why: "Ekranının tam çözünürlüğü ve anlık internet bant genişliğin saniyesinde ölçülür."
    }
  ];

  const grid = document.getElementById("scannerGrid");
  grid.innerHTML = "";
  items.forEach((item, idx) => {
    const card = document.createElement("article");
    card.className = "info-card";
    card.style.animationDelay = `${idx * 0.08}s`;
    card.innerHTML = `
      <div class="card-head">
        <div class="card-icon"><i class="fa-solid ${item.icon}"></i></div>
        <span class="status-dot">AÇIK VERİ</span>
      </div>
      <div class="card-label">${item.label}</div>
      <div class="card-value">${item.value}</div>
      <div class="card-why">${item.why}</div>
    `;
    grid.appendChild(card);
  });
}

renderScanner();
