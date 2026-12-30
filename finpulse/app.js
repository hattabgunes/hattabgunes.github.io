// =====================================================
//  FinPulse — Live Market, CSV Analytics & ML Forecast
// =====================================================
const STORAGE_KEY = 'finpulse_transactions_v1';
const CACHE_RATES_KEY = 'finpulse_rates_cache_v1';

let lang = 'tr';
let transactions = [];
let rates = {
  USD_TRY: null,
  EUR_TRY: null,
  GBP_TRY: null,
  BTC_USD: null,
  ETH_USD: null,
  fxLive: false,
  cryptoLive: false,
};

const PALETTE = ['#10b981', '#06b6d4', '#6366f1', '#f59e0b', '#ec4899', '#8b5cf6', '#64748b'];

const I18N = {
  tr: {
    'nav.back': '<i class="fas fa-arrow-left"></i> Portföye Dön',
    'nav.sub': 'Canlı Finans & Veri Analizi (PWA)',
    'btn.install': 'Uygulamayı Kur',
    'btn.csv': 'CSV İndir',
    'btn.pdf': 'PDF / Rapor',
    'btn.sample': '6 Aylık Örnek Veri Yükle',
    'btn.clear': 'Verileri Sıfırla',
    'market.loading': 'Canlı kurlar yükleniyor...',
    'market.live': 'Canlı Piyasa API',
    'market.partial': 'Kısmi Canlı / Önbellek',
    'market.cached': 'Önbellek / Çevrimdışı Kur',
    'hero.badge': 'PWA · Web & Mobil Ana Ekrana Kurulabilir',
    'hero.title': 'Kişisel Finans, Canlı Kur & ML Harcama Tahmin Paneli',
    'hero.desc': 'Banka/harcama CSV dosyanızı sürükleyip bırakın ya da manuel işlem ekleyin. Tarayıcınızdan tek veri bile dışarı çıkmadan nakit akışı, kategori analizi, abonelik tespiti ve lineer regresyon gelecek ay tahmini alın.',
    'kpi.income': 'Toplam Gelir',
    'kpi.expense': 'Toplam Gider',
    'kpi.net': 'Net Nakit & Tasarruf',
    'kpi.forecast': 'ML Gelecek Ay Tahmini',
    'chart.trendTitle': 'Aylık Gelir / Gider & ML Tahmini',
    'chart.trendSub': 'Son aylar gerçekleşen nakit akışı + lineer regresyon gider trendi',
    'chart.catTitle': 'Kategori Dağılımı',
    'chart.catSub': 'Gider kalemlerinin oransal analizi',
    'csv.title': 'CSV / Banka Ekstresi İçe Aktar',
    'csv.dropBold': 'CSV dosyanızı buraya sürükleyin',
    'csv.dropSub': 'veya tıklayıp seçin',
    'conv.title': 'Canlı Döviz & Kripto Çevirici',
    'conv.amount': 'Miktar',
    'conv.pair': 'Birim Dönüşümü',
    'conv.calc': 'Hesapla',
    'sub.title': 'Tekrarlayan Abonelik & Akıllı Bulgular',
    'sub.sub': 'Aylık düzenli ödemelerin otomatik tespiti ve yıllık maliyet',
    'tx.title': 'İşlem Ekle & Hareket Dökümü',
    'tx.sub': 'Tarayıcınızda yerel (localStorage) olarak saklanır',
    'tx.searchPh': 'İşlem veya kategori ara...',
    'tx.date': 'Tarih',
    'tx.desc': 'Açıklama',
    'tx.descPh': 'Örn. Market / Maaş / Netflix',
    'tx.cat': 'Kategori',
    'tx.amount': 'Tutar (₺)',
    'tx.type': 'Tür',
    'tx.expense': 'Gider',
    'tx.income': 'Gelir',
    'tx.add': 'Ekle',
    'footer.copy': '<strong>FinPulse</strong> · Muhammed Hattab Güneş · Tarayıcı &amp; PWA Finans Analitiği · 2026',
    savingsLabel: 'Tasarruf Oranı',
    healthLabel: 'Finansal Skor',
    trendUp: 'Artış trendi',
    trendDown: 'Düşüş trendi',
    trendStable: 'Dengeli seyir',
    noSub: 'Tekrarlayan düzenli abonelik henüz tespit edilmedi.',
    perYear: '/ yıl',
    perMonth: '/ ay',
  },
  en: {
    'nav.back': '<i class="fas fa-arrow-left"></i> Back to Portfolio',
    'nav.sub': 'Live Finance & Data Analytics (PWA)',
    'btn.install': 'Install App',
    'btn.csv': 'Export CSV',
    'btn.pdf': 'PDF / Report',
    'btn.sample': 'Load 6-Month Sample',
    'btn.clear': 'Reset Data',
    'market.loading': 'Fetching live market rates...',
    'market.live': 'Live Market API',
    'market.partial': 'Partial Live / Cached',
    'market.cached': 'Cached / Offline Rates',
    'hero.badge': 'PWA · Installable on Mobile & Desktop',
    'hero.title': 'Personal Finance, Live FX & ML Spend Forecast',
    'hero.desc': 'Drop your bank/expense CSV or add transactions manually. Get instant cashflow, category breakdowns, recurring subscription detection, and linear-regression next-month forecasting 100% locally.',
    'kpi.income': 'Total Income',
    'kpi.expense': 'Total Expenses',
    'kpi.net': 'Net Cash & Savings',
    'kpi.forecast': 'ML Next-Month Forecast',
    'chart.trendTitle': 'Monthly Cashflow & ML Forecast',
    'chart.trendSub': 'Historical monthly cashflow + linear regression expense trend',
    'chart.catTitle': 'Expense Breakdown',
    'chart.catSub': 'Proportional spending by category',
    'csv.title': 'Import CSV / Bank Statement',
    'csv.dropBold': 'Drag & drop your CSV file here',
    'csv.dropSub': 'or click to browse',
    'conv.title': 'Live FX & Crypto Converter',
    'conv.amount': 'Amount',
    'conv.pair': 'Conversion Pair',
    'conv.calc': 'Convert',
    'sub.title': 'Recurring Subscriptions & Smart Insights',
    'sub.sub': 'Automatic detection of recurring monthly charges and annual cost',
    'tx.title': 'Add Transaction & Ledger',
    'tx.sub': 'Stored locally in your browser (localStorage)',
    'tx.searchPh': 'Search merchant or category...',
    'tx.date': 'Date',
    'tx.desc': 'Description',
    'tx.descPh': 'e.g. Grocery / Salary / Netflix',
    'tx.cat': 'Category',
    'tx.amount': 'Amount (₺)',
    'tx.type': 'Type',
    'tx.expense': 'Expense',
    'tx.income': 'Income',
    'tx.add': 'Add',
    'footer.copy': '<strong>FinPulse</strong> · Muhammed Hattab Güneş · Browser &amp; PWA Financial Analytics · 2026',
    savingsLabel: 'Savings Rate',
    healthLabel: 'Health Score',
    trendUp: 'Upward trend',
    trendDown: 'Downward trend',
    trendStable: 'Stable trend',
    noSub: 'No recurring subscriptions detected yet.',
    perYear: '/ yr',
    perMonth: '/ mo',
  },
};

function fmtTRY(num) {
  return `${Math.round(num).toLocaleString('tr-TR')} ₺`;
}

// =====================================================
//  1. 6 AYLIK ÖRNEK VERİ
// =====================================================
function createSampleData() {
  const now = new Date();
  const rows = [];
  const monthOffsets = [5, 4, 3, 2, 1, 0];

  monthOffsets.forEach((mOff, idx) => {
    const d = new Date(now.getFullYear(), now.getMonth() - mOff, 1);
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

    rows.push(
      { id: `${ym}-1`, date: `${ym}-02`, desc: 'Yazılım Maaş Ödemesi', cat: 'Maaş & Gelir', amount: 64000 + idx * 1500, type: 'income' },
      { id: `${ym}-2`, date: `${ym}-16`, desc: 'Freelance Web/Mobil Proje', cat: 'Maaş & Gelir', amount: 12000 + (idx % 3) * 4500, type: 'income' },
      { id: `${ym}-3`, date: `${ym}-05`, desc: 'Ev Kirası', cat: 'Kira & Ev', amount: 19500, type: 'expense' },
      { id: `${ym}-4`, date: `${ym}-09`, desc: 'Migros & Pazar Alışverişi', cat: 'Market & Gıda', amount: 9400 + idx * 550, type: 'expense' },
      { id: `${ym}-5`, date: `${ym}-12`, desc: 'Elektrik + Su + Doğalgaz', cat: 'Faturalar', amount: 3100 + (idx % 2) * 700, type: 'expense' },
      { id: `${ym}-6`, date: `${ym}-14`, desc: 'Netflix Ultra HD', cat: 'Abonelikler', amount: 349, type: 'expense' },
      { id: `${ym}-7`, date: `${ym}-15`, desc: 'Spotify Duo', cat: 'Abonelikler', amount: 139, type: 'expense' },
      { id: `${ym}-8`, date: `${ym}-18`, desc: 'Fiber İnternet & GSM', cat: 'Abonelikler', amount: 920, type: 'expense' },
      { id: `${ym}-9`, date: `${ym}-21`, desc: 'Akaryakıt & Ulaşım', cat: 'Ulaşım', amount: 4200 + idx * 250, type: 'expense' },
      { id: `${ym}-10`, date: `${ym}-25`, desc: 'ETF / Altın Birikim', cat: 'Yatırım', amount: 8500, type: 'expense' }
    );
  });
  return rows;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      transactions = JSON.parse(raw);
      return;
    }
  } catch (_) {}
  transactions = createSampleData();
  saveState();
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (_) {}
}

// =====================================================
//  2. CANLI PİYASA KURLARI (Anahtarsız Public API)
// =====================================================
async function fetchLiveMarkets() {
  const statusEl = document.getElementById('marketStatusText');
  statusEl.textContent = I18N[lang]['market.loading'];

  try {
    const cached = localStorage.getItem(CACHE_RATES_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      rates.USD_TRY = parsed.USD_TRY ?? rates.USD_TRY;
      rates.EUR_TRY = parsed.EUR_TRY ?? rates.EUR_TRY;
      rates.GBP_TRY = parsed.GBP_TRY ?? rates.GBP_TRY;
      rates.BTC_USD = parsed.BTC_USD ?? rates.BTC_USD;
      rates.ETH_USD = parsed.ETH_USD ?? rates.ETH_USD;
    }
  } catch (_) {}

  rates.fxLive = false;
  rates.cryptoLive = false;

  const applyFxRates = (r) => {
    if (r?.TRY && r?.EUR && r?.GBP) {
      rates.USD_TRY = r.TRY;
      rates.EUR_TRY = r.TRY / r.EUR;
      rates.GBP_TRY = r.TRY / r.GBP;
      return true;
    }
    return false;
  };

  try {
    const fx = await fetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY,EUR,GBP').then((res) => res.json());
    rates.fxLive = applyFxRates(fx?.rates);
  } catch (_) {}

  if (!rates.fxLive) {
    try {
      const fx2 = await fetch('https://open.er-api.com/v6/latest/USD').then((res) => res.json());
      rates.fxLive = applyFxRates(fx2?.rates);
    } catch (_) {}
  }

  try {
    const crypto = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd'
    ).then((res) => res.json());
    if (crypto?.bitcoin?.usd && crypto?.ethereum?.usd) {
      rates.BTC_USD = crypto.bitcoin.usd;
      rates.ETH_USD = crypto.ethereum.usd;
      rates.cryptoLive = true;
    }
  } catch (_) {}

  if (rates.fxLive || rates.cryptoLive) {
    try {
      localStorage.setItem(CACHE_RATES_KEY, JSON.stringify({
        USD_TRY: rates.USD_TRY,
        EUR_TRY: rates.EUR_TRY,
        GBP_TRY: rates.GBP_TRY,
        BTC_USD: rates.BTC_USD,
        ETH_USD: rates.ETH_USD,
      }));
    } catch (_) {}
  }

  renderTicker();
  calculateConversion();
}

function renderTicker() {
  const items = document.getElementById('tickerItems');
  const statusEl = document.getElementById('marketStatusText');
  const fmtRate = (v, suffix) =>
    typeof v === 'number' ? `${v.toFixed(2)} ${suffix}` : '--';
  const fmtCoin = (v) =>
    typeof v === 'number' ? `$${Math.round(v).toLocaleString('en-US')}` : '--';

  items.innerHTML = `
    <span class="ticker-chip">USD/TRY: <strong>${fmtRate(rates.USD_TRY, '₺')}</strong></span>
    <span class="ticker-chip">EUR/TRY: <strong>${fmtRate(rates.EUR_TRY, '₺')}</strong></span>
    <span class="ticker-chip">GBP/TRY: <strong>${fmtRate(rates.GBP_TRY, '₺')}</strong></span>
    <span class="ticker-chip">BTC/USD: <strong>${fmtCoin(rates.BTC_USD)}</strong></span>
    <span class="ticker-chip">ETH/USD: <strong>${fmtCoin(rates.ETH_USD)}</strong></span>
  `;
  if (rates.fxLive && rates.cryptoLive) {
    statusEl.textContent = I18N[lang]['market.live'];
  } else if (rates.fxLive || rates.cryptoLive) {
    statusEl.textContent = I18N[lang]['market.partial'];
  } else {
    statusEl.textContent = I18N[lang]['market.cached'];
  }
}

function calculateConversion() {
  const amount = parseFloat(document.getElementById('convAmount').value) || 0;
  const pair = document.getElementById('convPair').value;
  let out = null;
  let unit = '₺';

  switch (pair) {
    case 'USD_TRY': out = rates.USD_TRY != null ? amount * rates.USD_TRY : null; unit = '₺'; break;
    case 'EUR_TRY': out = rates.EUR_TRY != null ? amount * rates.EUR_TRY : null; unit = '₺'; break;
    case 'GBP_TRY': out = rates.GBP_TRY != null ? amount * rates.GBP_TRY : null; unit = '₺'; break;
    case 'BTC_USD': out = rates.BTC_USD != null ? amount * rates.BTC_USD : null; unit = '$'; break;
    case 'BTC_TRY': out = (rates.BTC_USD != null && rates.USD_TRY != null) ? amount * rates.BTC_USD * rates.USD_TRY : null; unit = '₺'; break;
    case 'ETH_USD': out = rates.ETH_USD != null ? amount * rates.ETH_USD : null; unit = '$'; break;
  }

  document.getElementById('convResult').textContent = out == null
    ? '--'
    : `${amount.toLocaleString('tr-TR')} → ${out.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ${unit}`;
}

// =====================================================
//  3. ANALİTİK HESAPLAMA & ML LİNEER REGRESYON TAHMİNİ
// =====================================================
function computeAnalytics() {
  let totalIncome = 0;
  let totalExpense = 0;
  const byMonth = {};
  const byCat = {};
  const merchantMap = {};

  transactions.forEach((tx) => {
    const ym = (tx.date || '').slice(0, 7) || '2026-01';
    if (!byMonth[ym]) byMonth[ym] = { income: 0, expense: 0 };

    if (tx.type === 'income') {
      totalIncome += tx.amount;
      byMonth[ym].income += tx.amount;
    } else {
      totalExpense += tx.amount;
      byMonth[ym].expense += tx.amount;
      byCat[tx.cat] = (byCat[tx.cat] || 0) + tx.amount;

      const key = tx.desc.trim().toLowerCase();
      if (!merchantMap[key]) {
        merchantMap[key] = { name: tx.desc.trim(), months: new Set(), total: 0, count: 0 };
      }
      merchantMap[key].months.add(ym);
      merchantMap[key].total += tx.amount;
      merchantMap[key].count += 1;
    }
  });

  const sortedMonths = Object.keys(byMonth).sort().slice(-6);
  const expSeries = sortedMonths.map((m) => byMonth[m].expense);

  // Lineer Regresyon: y = mx + b
  let forecast = totalExpense;
  let slope = 0;
  if (expSeries.length >= 2) {
    const n = expSeries.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
    expSeries.forEach((y, x) => {
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumXX += x * x;
    });
    const denom = n * sumXX - sumX * sumX;
    slope = denom !== 0 ? (n * sumXY - sumX * sumY) / denom : 0;
    const intercept = (sumY - slope * sumX) / n;
    forecast = Math.max(0, intercept + slope * n);
  } else if (expSeries.length === 1) {
    forecast = expSeries[0];
  }

  const net = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? Math.max(0, (net / totalIncome) * 100) : 0;
  const healthScore = Math.min(100, Math.max(15, Math.round(40 + savingsRate * 1.4)));

  // Tekrarlayan Abonelikler (en az 2 farklı ayda görünen harcamalar)
  const subscriptions = Object.values(merchantMap)
    .filter((m) => m.months.size >= 2 && m.total / m.count < 5000)
    .map((m) => ({
      name: m.name,
      monthlyAvg: m.total / m.count,
      monthsCount: m.months.size,
    }))
    .sort((a, b) => b.monthlyAvg - a.monthlyAvg);

  return {
    totalIncome,
    totalExpense,
    net,
    savingsRate,
    healthScore,
    sortedMonths,
    byMonth,
    byCat,
    forecast,
    slope,
    subscriptions,
  };
}

// =====================================================
//  4. CANVAS GRAFİKLER (RETINA KALİTESİ)
// =====================================================
function drawTrendChart(data) {
  const canvas = document.getElementById('trendCanvas');
  const rect = canvas.parentElement.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  ctx.clearRect(0, 0, w, h);

  const labels = [...data.sortedMonths, lang === 'en' ? 'Forecast' : 'Tahmin'];
  const incomes = [...data.sortedMonths.map((m) => data.byMonth[m].income), 0];
  const expenses = [...data.sortedMonths.map((m) => data.byMonth[m].expense), data.forecast];

  if (labels.length <= 1 && data.totalIncome === 0 && data.totalExpense === 0) return;

  const padL = 56, padR = 16, padT = 26, padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxVal = Math.max(1000, ...incomes, ...expenses) * 1.15;

  // Yatay kılavuz çizgileri
  ctx.strokeStyle = 'rgba(148,163,184,0.14)';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px Inter, sans-serif';
  for (let i = 0; i <= 4; i++) {
    const y = padT + (plotH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();

    const val = Math.round(maxVal * (1 - i / 4));
    ctx.fillText(`${Math.round(val / 1000)}k`, 8, y + 4);
  }

  const slotW = plotW / labels.length;
  const barW = Math.min(22, slotW * 0.3);

  labels.forEach((lbl, idx) => {
    const cx = padL + slotW * idx + slotW / 2;
    const isForecast = idx === labels.length - 1;

    if (!isForecast) {
      const incH = (incomes[idx] / maxVal) * plotH;
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.roundRect(cx - barW - 2, padT + plotH - incH, barW, incH, [4, 4, 0, 0]);
      ctx.fill();
    }

    const expH = (expenses[idx] / maxVal) * plotH;
    ctx.fillStyle = isForecast ? '#f59e0b' : '#06b6d4';
    ctx.beginPath();
    ctx.roundRect(isForecast ? cx - barW / 2 : cx + 2, padT + plotH - expH, barW, expH, [4, 4, 0, 0]);
    ctx.fill();

    ctx.fillStyle = isForecast ? '#fbbf24' : '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText(lbl.slice(-5), cx, h - 10);
  });

  // Lejant üst sağ
  ctx.textAlign = 'left';
  ctx.fillStyle = '#10b981';
  ctx.fillRect(w - 235, 6, 10, 10);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(lang === 'en' ? 'Income' : 'Gelir', w - 220, 15);

  ctx.fillStyle = '#06b6d4';
  ctx.fillRect(w - 165, 6, 10, 10);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(lang === 'en' ? 'Expense' : 'Gider', w - 150, 15);

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(w - 92, 6, 10, 10);
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(lang === 'en' ? 'ML Forecast' : 'ML Tahmin', w - 77, 15);
}

function drawDonutChart(data) {
  const canvas = document.getElementById('donutCanvas');
  const legendEl = document.getElementById('donutLegend');
  const dpr = window.devicePixelRatio || 1;
  canvas.width = 185 * dpr;
  canvas.height = 185 * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, 185, 185);

  const entries = Object.entries(data.byCat).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, v]) => s + v, 0);

  if (total <= 0) {
    legendEl.innerHTML = '<div style="color:var(--text-dim);font-size:0.84rem;">--</div>';
    return;
  }

  let startAng = -Math.PI / 2;
  const cx = 92.5, cy = 92.5, rOuter = 80, rInner = 48;

  entries.forEach(([cat, val], i) => {
    const slice = (val / total) * Math.PI * 2;
    ctx.fillStyle = PALETTE[i % PALETTE.length];
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter, startAng, startAng + slice);
    ctx.arc(cx, cy, rInner, startAng + slice, startAng, true);
    ctx.closePath();
    ctx.fill();
    startAng += slice;
  });

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 13px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(fmtTRY(total), cx, cy + 5);

  legendEl.innerHTML = entries
    .slice(0, 6)
    .map(([cat, val], i) => {
      const pct = Math.round((val / total) * 100);
      return `
        <div class="legend-row">
          <div class="legend-left">
            <span class="legend-dot" style="background:${PALETTE[i % PALETTE.length]};"></span>
            <span>${cat}</span>
          </div>
          <strong>%${pct} · ${fmtTRY(val)}</strong>
        </div>
      `;
    })
    .join('');
}

// =====================================================
//  5. TÜM ARAYÜZÜ GÜNCELLE
// =====================================================
function renderDashboard() {
  const analytics = computeAnalytics();
  const dict = I18N[lang];

  document.getElementById('kpiIncome').textContent = fmtTRY(analytics.totalIncome);
  document.getElementById('kpiIncomeSub').textContent = `${analytics.sortedMonths.length} ${lang === 'en' ? 'months' : 'aylık veri'}`;

  document.getElementById('kpiExpense').textContent = fmtTRY(analytics.totalExpense);
  document.getElementById('kpiExpenseSub').textContent = `${Object.keys(analytics.byCat).length} ${lang === 'en' ? 'categories' : 'kategori'}`;

  document.getElementById('kpiNet').textContent = fmtTRY(analytics.net);
  document.getElementById('kpiScoreSub').textContent =
    `${dict.savingsLabel}: %${Math.round(analytics.savingsRate)} · ${dict.healthLabel}: ${analytics.healthScore}/100`;

  document.getElementById('kpiForecast').textContent = fmtTRY(analytics.forecast);
  document.getElementById('kpiForecastSub').textContent =
    analytics.slope > 200
      ? dict.trendUp
      : (analytics.slope < -200 ? dict.trendDown : dict.trendStable);

  // Abonelik & İçgörü Listesi
  const insightEl = document.getElementById('insightList');
  if (analytics.subscriptions.length === 0) {
    insightEl.innerHTML = `<div class="insight-item">${dict.noSub}</div>`;
  } else {
    insightEl.innerHTML = analytics.subscriptions
      .slice(0, 6)
      .map(
        (s) => `
          <div class="insight-item">
            <div>
              <strong>${s.name}</strong>
              <div style="font-size:0.75rem;color:var(--text-dim);">${s.monthsCount} ${lang === 'en' ? 'months detected' : 'aydır düzenli'}</div>
            </div>
            <div style="text-align:right;">
              <span class="insight-tag">${fmtTRY(s.monthlyAvg)} ${dict.perMonth}</span>
              <div style="font-size:0.74rem;color:var(--text-dim);margin-top:3px;">${fmtTRY(s.monthlyAvg * 12)} ${dict.perYear}</div>
            </div>
          </div>
        `
      )
      .join('');
  }

  renderTransactionsTable();
  drawTrendChart(analytics);
  drawDonutChart(analytics);
}

function renderTransactionsTable() {
  const q = (document.getElementById('txSearch').value || '').trim().toLowerCase();
  const tbody = document.getElementById('txTableBody');
  const filtered = [...transactions]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .filter(
      (t) =>
        !q ||
        t.desc.toLowerCase().includes(q) ||
        t.cat.toLowerCase().includes(q)
    )
    .slice(0, 40);

  tbody.innerHTML = filtered
    .map(
      (t) => `
        <tr>
          <td>${t.date}</td>
          <td><strong>${t.desc}</strong></td>
          <td>${t.cat}</td>
          <td><span class="badge-type ${t.type === 'income' ? 'in' : 'out'}">${
            t.type === 'income' ? I18N[lang]['tx.income'] : I18N[lang]['tx.expense']
          }</span></td>
          <td><strong>${fmtTRY(t.amount)}</strong></td>
          <td>
            <button type="button" class="del-btn" data-del="${t.id}" title="Sil">
              <i class="fas fa-trash"></i>
            </button>
          </td>
        </tr>
      `
    )
    .join('');
}

// =====================================================
//  6. CSV PARSER & EXPORT
// =====================================================
function parseCsvAmount(raw) {
  let s = String(raw || '0').trim().replace(/\s+/g, '');
  const hasComma = s.includes(',');
  const hasDot = s.includes('.');
  if (hasComma && hasDot) {
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      s = s.replace(/,/g, '');
    }
  } else if (hasComma) {
    s = s.replace(',', '.');
  } else if (hasDot && /\.\d{3}(?!\d)/.test(s) && !/\.\d{1,2}$/.test(s)) {
    s = s.replace(/\./g, '');
  }
  return Math.abs(parseFloat(s.replace(/[^0-9.-]/g, '')) || 0);
}

function handleCsvText(text) {
  const clean = text.replace(/^\uFEFF/, '');
  const lines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const statusEl = document.getElementById('csvStatus');
  if (lines.length < 2) {
    statusEl.textContent = lang === 'en'
      ? 'No valid rows found. Format: Date,Description,Category,Amount,Type'
      : 'Geçerli satır bulunamadı. Örnek format: Tarih,Açıklama,Kategori,Tutar,Tür';
    return;
  }

  const sep = lines[0].includes(';') ? ';' : ',';
  const imported = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(sep).map((c) => c.replace(/^"|"$/g, '').trim());
    if (cols.length < 3) continue;

    const date = cols[0].slice(0, 10) || new Date().toISOString().slice(0, 10);
    const desc = cols[1] || 'CSV İşlemi';
    const cat = cols[2] || 'Diğer';
    const amount = parseCsvAmount(cols[3]);
    const typeRaw = (cols[4] || '').toLowerCase();
    const type =
      typeRaw.includes('gelir') || typeRaw.includes('income') || (typeRaw === '' && cat.toLowerCase().includes('gelir'))
        ? 'income'
        : 'expense';

    if (amount > 0) {
      imported.push({
        id: `csv-${Date.now()}-${i}`,
        date,
        desc,
        cat,
        amount,
        type,
      });
    }
  }

  if (imported.length > 0) {
    transactions = [...imported, ...transactions];
    saveState();
    renderDashboard();
    statusEl.textContent =
      lang === 'en'
        ? `${imported.length} transactions imported successfully.`
        : `${imported.length} işlem başarıyla içe aktarıldı.`;
  } else {
    statusEl.textContent = lang === 'en'
      ? 'Could not read valid amounts from CSV. Format: Date,Description,Category,Amount,Type'
      : 'CSV içinden geçerli tutar okunamadı. Örnek: Tarih,Açıklama,Kategori,Tutar,Tür';
  }
}

function exportCsv() {
  const header = 'Tarih,Açıklama,Kategori,Tutar,Tür\n';
  const rows = transactions
    .map((t) => `"${t.date}","${t.desc}","${t.cat}",${t.amount},${t.type === 'income' ? 'Gelir' : 'Gider'}`)
    .join('\n');
  const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = 'finpulse-rapor.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// =====================================================
//  7. ETKİLEŞİM & DİL & PWA KAYDI
// =====================================================
function applyLang(next) {
  lang = next === 'en' ? 'en' : 'tr';
  const dict = I18N[lang];
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.getAttribute('data-i18n');
    if (dict[k]) el.textContent = dict[k];
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const k = el.getAttribute('data-i18n-html');
    if (dict[k]) el.innerHTML = dict[k];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const k = el.getAttribute('data-i18n-placeholder');
    if (dict[k]) el.placeholder = dict[k];
  });
  document.querySelectorAll('.lang-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.lang === lang);
  });
  try {
    localStorage.setItem('site_lang', lang);
  } catch (_) {}

  renderTicker();
  renderDashboard();
}

// Events
document.getElementById('txDate').value = new Date().toISOString().slice(0, 10);

document.getElementById('txForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const tx = {
    id: `tx-${Date.now()}`,
    date: document.getElementById('txDate').value,
    desc: document.getElementById('txDesc').value.trim(),
    cat: document.getElementById('txCat').value,
    amount: parseFloat(document.getElementById('txAmount').value) || 0,
    type: document.getElementById('txType').value,
  };
  if (tx.amount <= 0 || !tx.desc) return;
  transactions.unshift(tx);
  saveState();
  e.target.reset();
  document.getElementById('txDate').value = new Date().toISOString().slice(0, 10);
  renderDashboard();
});

document.getElementById('txTableBody').addEventListener('click', (e) => {
  const btn = e.target.closest('.del-btn');
  if (!btn) return;
  transactions = transactions.filter((t) => t.id !== btn.dataset.del);
  saveState();
  renderDashboard();
});

document.getElementById('txSearch').addEventListener('input', renderTransactionsTable);
document.getElementById('convCalcBtn').addEventListener('click', calculateConversion);
document.getElementById('convAmount').addEventListener('input', calculateConversion);
document.getElementById('convPair').addEventListener('change', calculateConversion);
document.getElementById('refreshMarketsBtn').addEventListener('click', fetchLiveMarkets);
document.getElementById('exportCsvBtn').addEventListener('click', exportCsv);
document.getElementById('printPdfBtn').addEventListener('click', () => window.print());

document.getElementById('loadSampleBtn').addEventListener('click', () => {
  transactions = createSampleData();
  saveState();
  renderDashboard();
});

document.getElementById('clearDataBtn').addEventListener('click', () => {
  transactions = [];
  saveState();
  renderDashboard();
});

const dropZone = document.getElementById('csvDropZone');
const fileInput = document.getElementById('csvFileInput');
dropZone.addEventListener('click', () => fileInput.click());
dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('dragover');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  if (file) file.text().then(handleCsvText);
});
fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    file.text().then(handleCsvText);
    fileInput.value = '';
  }
});

document.querySelectorAll('.lang-btn').forEach((b) => {
  b.addEventListener('click', () => applyLang(b.dataset.lang));
});

window.addEventListener('resize', () => renderDashboard());

// PWA Install Prompt & Service Worker
let deferredPrompt = null;
const installBtn = document.getElementById('installBtn');
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.hidden = false;
});
installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.hidden = true;
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// Init
loadState();
try {
  const saved = localStorage.getItem('site_lang');
  if (saved === 'en') lang = 'en';
} catch (_) {}
applyLang(lang);
fetchLiveMarkets();
