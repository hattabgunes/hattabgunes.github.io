// Her gün yeni bir bileşen eklemek için bu diziye en üste yeni bir obje eklemeniz yeterlidir.
const DAILY_COMPONENTS = [
  {
    id: "day-05",
    day: "Gün #05",
    title: "Atomlardan Kükreyen Aslan",
    category: "effect",
    categoryLabel: "Efektler",
    description: "Binlerce altın atom parçacığının manyetik yay fiziğiyle birleşip aslana dönüştüğü, kükreyip şok dalgasıyla ekranda patladığı sinematik Canvas 2D efekti.",
    html: `<div class="lion-stage">
  <canvas id="lionCanvas"></canvas>
  <button class="lion-btn" id="lionReplay">Tekrar Başlat</button>
</div>`,
    css: `.lion-stage {
  position: relative;
  width: 280px;
  height: 190px;
  border-radius: 16px;
  overflow: hidden;
  background: radial-gradient(circle at center, #1a0d04, #04050a);
  border: 1px solid rgba(251, 191, 36, 0.4);
}

#lionCanvas {
  width: 100%;
  height: 100%;
  display: block;
}

.lion-btn {
  position: absolute;
  bottom: 10px;
  right: 10px;
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid rgba(251, 191, 36, 0.35);
  background: rgba(12, 10, 6, 0.78);
  color: #fde68a;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}`,
    js: `const canvas = document.getElementById("lionCanvas");
const ctx = canvas.getContext("2d");
const W = (canvas.width = 280);
const H = (canvas.height = 190);
const cx = W / 2, cy = H / 2 - 4;

// Atomik aslan silüeti ve yele halkaları için hedef noktalar
const targets = [];
for (let i = 0; i < 420; i++) {
  const a = (i / 420) * Math.PI * 2;
  const r = 46 + Math.sin(a * 12) * 8 + (i % 3) * 5;
  targets.push({ tx: cx + Math.cos(a) * r, ty: cy + Math.sin(a) * r, col: i % 2 ? "#f59e0b" : "#fbbf24" });
}
for (let y = -34; y <= 34; y += 4.5) {
  for (let x = -32; x <= 32; x += 4.5) {
    if (x * x + y * y <= 32 * 32) {
      const eye = Math.hypot(Math.abs(x) - 11, y + 6) < 4.5;
      const mouth = y > 10 && Math.abs(x) < 11;
      targets.push({
        tx: cx + x,
        ty: cy + y,
        col: eye ? "#fef08a" : mouth ? "#ef4444" : "#f97316"
      });
    }
  }
}

let particles = [];
let t = 0;
function reset() {
  t = 0;
  particles = targets.map((pt) => {
    const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 90;
    return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, vx: 0, vy: 0, ...pt };
  });
}
document.getElementById("lionReplay").addEventListener("click", reset);
reset();

function loop() {
  requestAnimationFrame(loop);
  t += 0.016;
  ctx.fillStyle = "rgba(5, 6, 11, 0.25)";
  ctx.fillRect(0, 0, W, H);

  const explode = t > 3.8;
  particles.forEach((p) => {
    if (explode) {
      if (t < 3.84) {
        const a = Math.atan2(p.y - cy, p.x - cx);
        const s = 3 + Math.random() * 5.5;
        p.vx = Math.cos(a) * s;
        p.vy = Math.sin(a) * s;
      }
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.97;
      p.vy *= 0.97;
    } else {
      p.vx = (p.vx + (p.tx - p.x) * 0.08) * 0.8;
      p.vy = (p.vy + (p.ty - p.y) * 0.08) * 0.8;
      p.x += p.vx;
      p.y += p.vy;
    }
    ctx.fillStyle = p.col;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
    ctx.fill();
  });
  if (t > 5.4) reset();
}
loop();`
  },
  {
    id: "day-04",
    day: "Gün #04",
    title: "Havai Fişeklerle Türk Bayrağı",
    category: "effect",
    categoryLabel: "Efektler",
    description: "HTML5 Canvas üzerinde patlayan havai fişek parçacıklarının yay fiziğiyle dalgalanan Ay-Yıldızlı Türk Bayrağı'na dönüştüğü sinematik efekt.",
    html: `<div class="flag-sky">
  <canvas id="flagCanvas"></canvas>
  <button class="replay-btn" id="replayBtn">Tekrar Patlat</button>
</div>`,
    css: `.flag-sky {
  position: relative;
  width: 280px;
  height: 190px;
  border-radius: 16px;
  overflow: hidden;
  background: radial-gradient(circle at center, #180912, #050812);
  border: 1px solid rgba(227, 10, 23, 0.45);
}

#flagCanvas {
  width: 100%;
  height: 100%;
  display: block;
}

.replay-btn {
  position: absolute;
  bottom: 10px;
  right: 10px;
  padding: 5px 10px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(10, 14, 24, 0.75);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}`,
    js: `const canvas = document.getElementById("flagCanvas");
const ctx = canvas.getContext("2d");
const W = (canvas.width = 280);
const H = (canvas.height = 190);

function inStar(px, py, cx, cy, r1, r2) {
  let inside = false;
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5;
    const r = i % 2 === 0 ? r1 : r2;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  for (let i = 0, j = 9; i < 10; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi) inside = !inside;
  }
  return inside;
}

const fw = 198, fh = 132, fx = (W - fw) / 2, fy = (H - fh) / 2 - 4;
const ocx = fx + fh * 0.5, ocy = fy + fh * 0.5, icx = fx + fh * 0.5625, scx = fx + fh * 0.79;
const targets = [];

for (let y = 0; y <= fh; y += 4.2) {
  for (let x = 0; x <= fw; x += 4.2) {
    const px = fx + x, py = fy + y;
    const crescent = Math.hypot(px - ocx, py - ocy) <= fh * 0.25 && Math.hypot(px - icx, py - ocy) > fh * 0.20;
    const star = inStar(px, py, scx, ocy, fh * 0.125, fh * 0.048);
    targets.push({ tx: px, ty: py, relX: x / fw, color: crescent || star ? "#fff" : "#e30a17" });
  }
}

let particles = [];
function burst() {
  particles = targets.map((t) => {
    const ang = Math.random() * Math.PI * 2, spd = 1.5 + Math.random() * 5;
    return { x: W / 2, y: H / 2, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, ...t };
  });
}

document.getElementById("replayBtn").addEventListener("click", burst);
burst();

let time = 0;
function loop() {
  requestAnimationFrame(loop);
  time += 0.04;
  ctx.fillStyle = "rgba(5, 8, 18, 0.28)";
  ctx.fillRect(0, 0, W, H);
  particles.forEach((p) => {
    const wave = Math.sin(time - p.relX * 5) * (3.5 * p.relX);
    p.vx = (p.vx + (p.tx - p.x) * 0.09) * 0.78;
    p.vy = (p.vy + (p.ty + wave - p.y) * 0.09) * 0.78;
    p.x += p.vx;
    p.y += p.vy;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
    ctx.fill();
  });
}
loop();`
  },
  {
    id: "day-03",
    day: "Gün #03",
    title: "iOS Dynamic Island",
    category: "effect",
    categoryLabel: "Efektler",
    description: "Gerçek iOS yay fiziği (spring), SVG ikon seti, müzik çalar ve gelen arama modlarıyla birebir Apple Dynamic Island bileşeni.",
    html: `<div class="di" id="dynamicIsland" data-state="compact">
  <!-- 1. Kompakt Mod -->
  <div class="di-layer di-compact">
    <div class="di-thumb">
      <div class="di-vinyl"></div>
    </div>
    <div class="di-wave"><i></i><i></i><i></i><i></i><i></i></div>
  </div>

  <!-- 2. Müzik Çalar Modu -->
  <div class="di-layer di-music">
    <div class="di-music-head">
      <div class="di-cover">
        <div class="di-vinyl"></div>
      </div>
      <div class="di-track">
        <strong>Blinding Lights</strong>
        <span>The Weeknd</span>
      </div>
      <div class="di-wave"><i></i><i></i><i></i><i></i><i></i></div>
    </div>

    <div class="di-progress">
      <span>1:24</span>
      <div class="di-bar"><div class="di-bar-fill"></div></div>
      <span>-1:56</span>
    </div>

    <div class="di-controls">
      <button type="button" aria-label="Önceki">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6 8.5 6V6z"/></svg>
      </button>
      <button type="button" class="di-play" aria-label="Duraklat">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>
      </button>
      <button type="button" aria-label="Sonraki">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>
      </button>
    </div>
  </div>

  <!-- 3. Gelen Arama Modu -->
  <div class="di-layer di-call">
    <div class="di-avatar">MG</div>
    <div class="di-caller">
      <span>iPhone • Gelen Arama</span>
      <strong>Muhammed Güneş</strong>
    </div>
    <div class="di-call-btns">
      <span class="di-btn-decline">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08a.99.99 0 0 1 0-1.41C3.36 8.77 7.46 7 12 7s8.64 1.77 11.71 4.67c.39.39.39 1.02 0 1.41l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28a11.27 11.27 0 0 0-2.66-1.85.99.99 0 0 1-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z"/></svg>
      </span>
      <span class="di-btn-accept">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
      </span>
    </div>
  </div>
</div>`,
    css: `.di {
  position: relative;
  width: 164px;
  height: 38px;
  border-radius: 999px;
  background: #000000;
  box-shadow:
    inset 0 0.5px 0 rgba(255, 255, 255, 0.16),
    0 16px 36px rgba(0, 0, 0, 0.65);
  color: #ffffff;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", sans-serif;
  cursor: pointer;
  overflow: hidden;
  user-select: none;
  transition:
    width 0.52s cubic-bezier(0.32, 1.32, 0.42, 1),
    height 0.52s cubic-bezier(0.32, 1.32, 0.42, 1),
    border-radius 0.52s cubic-bezier(0.32, 1.32, 0.42, 1);
}

.di[data-state="music"] {
  width: 298px;
  height: 144px;
  border-radius: 34px;
}

.di[data-state="call"] {
  width: 288px;
  height: 66px;
  border-radius: 33px;
}

.di-layer {
  position: absolute;
  inset: 0;
  opacity: 0;
  transform: scale(0.94);
  pointer-events: none;
  transition: opacity 0.22s ease, transform 0.32s ease;
}

.di[data-state="compact"] .di-compact,
.di[data-state="music"] .di-music,
.di[data-state="call"] .di-call {
  opacity: 1;
  transform: scale(1);
  pointer-events: auto;
  transition-delay: 0.08s;
}

/* Kompakt */
.di-compact {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 11px;
}

.di-thumb {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  background: linear-gradient(145deg, #dc2626, #7c2d12);
  display: grid;
  place-items: center;
}

.di-vinyl {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.85);
}

/* Ses Dalgaları */
.di-wave {
  display: flex;
  align-items: center;
  gap: 2.5px;
  height: 14px;
}

.di-wave i {
  display: block;
  width: 2.5px;
  border-radius: 99px;
  background: #f97316;
  animation: waveAnim 0.75s ease-in-out infinite alternate;
}

.di-wave i:nth-child(1) { height: 5px; animation-delay: 0s; }
.di-wave i:nth-child(2) { height: 12px; animation-delay: 0.15s; }
.di-wave i:nth-child(3) { height: 8px; animation-delay: 0.3s; }
.di-wave i:nth-child(4) { height: 14px; animation-delay: 0.12s; }
.di-wave i:nth-child(5) { height: 6px; animation-delay: 0.28s; }

/* Müzik */
.di-music {
  padding: 15px 18px 14px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.di-music-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.di-cover {
  width: 44px;
  height: 44px;
  border-radius: 11px;
  background: linear-gradient(145deg, #ef4444, #9a3412);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.di-cover .di-vinyl {
  width: 18px;
  height: 18px;
  border-width: 3px;
}

.di-track {
  flex: 1;
  display: flex;
  flex-direction: column;
  text-align: left;
  min-width: 0;
}

.di-track strong {
  font-size: 13.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.di-track span {
  font-size: 11.5px;
  color: #8e8e93;
}

.di-progress {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
  color: #8e8e93;
}

.di-bar {
  flex: 1;
  height: 4px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.2);
  overflow: hidden;
}

.di-bar-fill {
  height: 100%;
  width: 46%;
  border-radius: inherit;
  background: #ffffff;
  animation: scrubAnim 4s linear infinite alternate;
}

.di-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 28px;
}

.di-controls button {
  background: none;
  border: none;
  color: #ffffff;
  cursor: pointer;
  display: grid;
  place-items: center;
  padding: 0;
  opacity: 0.92;
}

/* Gelen Arama */
.di-call {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 0 13px;
}

.di-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #2c2c2e;
  color: #e5e5ea;
  font-size: 13px;
  font-weight: 600;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.di-caller {
  flex: 1;
  display: flex;
  flex-direction: column;
  text-align: left;
}

.di-caller span {
  font-size: 10.5px;
  color: #8e8e93;
}

.di-caller strong {
  font-size: 13.5px;
  font-weight: 600;
}

.di-call-btns {
  display: flex;
  align-items: center;
  gap: 8px;
}

.di-btn-decline,
.di-btn-accept {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: #fff;
}

.di-btn-decline { background: #ff3b30; }
.di-btn-accept { background: #30d158; }

@keyframes waveAnim {
  from { transform: scaleY(0.45); }
  to { transform: scaleY(1.15); }
}

@keyframes scrubAnim {
  from { width: 38%; }
  to { width: 64%; }
}`,
    js: `const island = document.getElementById("dynamicIsland");
const states = ["compact", "music", "call"];
let i = 0;

function cycle() {
  i = (i + 1) % states.length;
  island.dataset.state = states[i];
}

let loop = setInterval(cycle, 2200);

island.addEventListener("click", () => {
  clearInterval(loop);
  cycle();
  loop = setInterval(cycle, 2600);
});`
  },
  {
    id: "day-02",
    day: "Gün #02",
    title: "3D Holografik Spotlight Kart",
    category: "card",
    categoryLabel: "Kartlar",
    description: "Mouse hareketine göre 3 boyutlu eğilen, dinamik ışık takipli ve katmanlı cam efektli (Glassmorphism) premium kart.",
    html: `<div class="holo-card" id="holoCard">
  <div class="holo-glow"></div>
  <div class="holo-content">
    <div class="holo-top">
      <span class="holo-icon">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg>
      </span>
      <span class="holo-badge">3D • 60 FPS</span>
    </div>
    <h3>Glass Surface Pro</h3>
    <p>Mouse hareketine duyarlı gerçek zamanlı perspektif ve yüzey ışık kırılması.</p>
    <div class="holo-footer">
      <span>suncode.dev</span>
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
    </div>
  </div>
</div>`,
    css: `.holo-card {
  position: relative;
  width: 260px;
  padding: 20px;
  border-radius: 20px;
  background: linear-gradient(145deg, rgba(22, 30, 50, 0.85), rgba(10, 14, 26, 0.95));
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: #f8fafc;
  font-family: Inter, system-ui, sans-serif;
  transform-style: preserve-3d;
  transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
  transition: transform 0.15s ease-out, box-shadow 0.25s ease;
  box-shadow: 0 20px 45px rgba(0, 0, 0, 0.55);
  overflow: hidden;
  cursor: pointer;
}

.holo-glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    220px circle at var(--mx, 50%) var(--my, 50%),
    rgba(56, 189, 248, 0.28),
    rgba(168, 85, 247, 0.14) 45%,
    transparent 75%
  );
  pointer-events: none;
  transition: opacity 0.2s ease;
}

.holo-content {
  position: relative;
  z-index: 2;
  transform: translateZ(26px);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.holo-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.holo-icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #38bdf8, #a855f7);
  font-size: 16px;
  box-shadow: 0 6px 16px rgba(56, 189, 248, 0.35);
}

.holo-badge {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: #38bdf8;
  background: rgba(56, 189, 248, 0.14);
  border: 1px solid rgba(56, 189, 248, 0.3);
  padding: 4px 9px;
  border-radius: 999px;
}

.holo-content h3 {
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.holo-content p {
  font-size: 12.5px;
  line-height: 1.45;
  color: #94a3b8;
}

.holo-footer {
  margin-top: 4px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  font-weight: 600;
  color: #cbd5e1;
}`,
    js: `const card = document.getElementById("holoCard");
let hovering = false;

card.addEventListener("mousemove", (e) => {
  hovering = true;
  const r = card.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  const rx = ((y - r.height / 2) / r.height) * -18;
  const ry = ((x - r.width / 2) / r.width) * 18;
  card.style.setProperty("--rx", rx.toFixed(2) + "deg");
  card.style.setProperty("--ry", ry.toFixed(2) + "deg");
  card.style.setProperty("--mx", x + "px");
  card.style.setProperty("--my", y + "px");
});

card.addEventListener("mouseleave", () => {
  hovering = false;
});

// Mouse yokken otomatik yumuşak 3D vitrin animasyonu
let t = 0;
(function autoOrbit() {
  if (!hovering) {
    t += 0.03;
    card.style.setProperty("--rx", (Math.sin(t) * 9).toFixed(2) + "deg");
    card.style.setProperty("--ry", (Math.cos(t * 0.8) * 12).toFixed(2) + "deg");
    card.style.setProperty("--mx", (50 + Math.cos(t) * 35) + "%");
    card.style.setProperty("--my", (50 + Math.sin(t) * 35) + "%");
  }
  requestAnimationFrame(autoOrbit);
})();`
  },
  {
    id: "day-01",
    day: "Gün #01",
    title: "Border Glow Buton",
    category: "button",
    categoryLabel: "Butonlar",
    description: "Stripe & Linear tarzı, etrafında dönen neon ışık efektli modern CTA butonu. Sadece HTML ve CSS ile çalışır.",
    html: `<button class="glow-btn">
  <span>Hemen Başla</span>
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
    <path d="M5 12h14M13 5l7 7-7 7"/>
  </svg>
</button>`,
    css: `.glow-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 14px 28px;
  border: none;
  border-radius: 999px;
  background: #0b0f19;
  color: #f8fafc;
  font-family: Inter, system-ui, sans-serif;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  overflow: hidden;
  isolation: isolate;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.glow-btn::before {
  content: "";
  position: absolute;
  inset: -2px;
  z-index: -2;
  background: conic-gradient(
    from var(--angle, 0deg),
    transparent 65%,
    #38bdf8 82%,
    #a855f7 95%,
    transparent 100%
  );
  animation: spinGlow 2.6s linear infinite;
}

.glow-btn::after {
  content: "";
  position: absolute;
  inset: 2px;
  z-index: -1;
  border-radius: inherit;
  background: linear-gradient(180deg, #131a2b, #0b0f19);
}

.glow-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 28px rgba(56, 189, 248, 0.28);
}

.glow-btn:hover svg {
  transform: translateX(3px);
}

.glow-btn svg {
  transition: transform 0.2s ease;
}

@property --angle {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}

@keyframes spinGlow {
  to {
    --angle: 360deg;
  }
}`,
    js: `// Saf HTML + CSS ile çalışır, ekstra JS gerekmez.`
  }
];

const UPCOMING_TEASER = {
  day: "Gün #06",
  title: "Mıknatıslı (Magnetic) Neon Buton",
  description: "Mouse yaklaştığında yerçekimi varmış gibi imleci kendine çeken mıknatıs buton yarın yayında! Kaçırmamak için Instagram'dan takip et."
};
