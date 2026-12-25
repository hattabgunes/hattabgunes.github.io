// Her gün yeni bir bileşen eklemek için bu diziye en üste yeni bir obje eklemeniz yeterlidir.
const DAILY_COMPONENTS = [
  {
    id: "day-03",
    day: "Gün #03",
    title: "Web Dynamic Island Bar",
    category: "effect",
    categoryLabel: "Efektler",
    description: "iPhone Dynamic Island tarzı elastik yay fiziğiyle (spring) genişleyen, canlı ekolayzır, müzik çalar ve bildirim modlu akıllı kapsül.",
    html: `<div class="island" id="dynamicIsland" data-mode="compact" title="Mod değiştirmek için tıkla">
  <!-- Compact Mod -->
  <div class="island-view view-compact">
    <div class="disc"><span>♪</span></div>
    <span class="compact-label">Çalıyor</span>
    <div class="eq"><i></i><i></i><i></i><i></i></div>
  </div>

  <!-- Müzik Çalar Modu -->
  <div class="island-view view-music">
    <div class="music-top">
      <div class="album-art">✦</div>
      <div class="track-meta">
        <strong>Midnight Coding</strong>
        <span>@suncode.dev • Canlı</span>
      </div>
      <div class="eq"><i></i><i></i><i></i><i></i></div>
    </div>
    <div class="music-bar">
      <span>01:42</span>
      <div class="bar-track"><div class="bar-fill"></div></div>
      <span>03:15</span>
    </div>
    <div class="music-ctrls">
      <span>⏮</span>
      <span class="play-pill">⏸</span>
      <span>⏭</span>
    </div>
  </div>

  <!-- Bildirim Modu -->
  <div class="island-view view-notify">
    <div class="notify-icon">⚡</div>
    <div class="notify-text">
      <strong>Yeni Kod Yayında!</strong>
      <span>Gün #03 • Tek tıkla kopyala</span>
    </div>
    <span class="notify-btn">Aç</span>
  </div>
</div>`,
    css: `.island {
  position: relative;
  width: 172px;
  height: 42px;
  border-radius: 999px;
  background: #05070c;
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: #f8fafc;
  font-family: Inter, system-ui, sans-serif;
  cursor: pointer;
  overflow: hidden;
  user-select: none;
  box-shadow:
    0 18px 40px rgba(0, 0, 0, 0.7),
    0 0 0 1px rgba(56, 189, 248, 0.12),
    0 0 28px rgba(56, 189, 248, 0.18);
  transition:
    width 0.55s cubic-bezier(0.32, 1.35, 0.45, 1),
    height 0.55s cubic-bezier(0.32, 1.35, 0.45, 1),
    border-radius 0.55s cubic-bezier(0.32, 1.35, 0.45, 1),
    box-shadow 0.4s ease;
}

.island[data-mode="music"] {
  width: 286px;
  height: 132px;
  border-radius: 28px;
  box-shadow:
    0 24px 50px rgba(0, 0, 0, 0.8),
    0 0 36px rgba(168, 85, 247, 0.28);
}

.island[data-mode="notify"] {
  width: 272px;
  height: 66px;
  border-radius: 24px;
  box-shadow:
    0 20px 44px rgba(0, 0, 0, 0.75),
    0 0 32px rgba(56, 189, 248, 0.3);
}

.island-view {
  position: absolute;
  inset: 0;
  opacity: 0;
  transform: scale(0.92);
  pointer-events: none;
  transition: opacity 0.25s ease, transform 0.35s ease;
}

.island[data-mode="compact"] .view-compact,
.island[data-mode="music"] .view-music,
.island[data-mode="notify"] .view-notify {
  opacity: 1;
  transform: scale(1);
  pointer-events: auto;
  transition-delay: 0.1s;
}

/* Compact */
.view-compact {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
}

.disc {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: linear-gradient(135deg, #38bdf8, #a855f7);
  display: grid;
  place-items: center;
  font-size: 11px;
  animation: spinDisc 4s linear infinite;
}

.compact-label {
  font-size: 12px;
  font-weight: 600;
  color: #cbd5e1;
}

/* Equalizer */
.eq {
  display: flex;
  align-items: flex-end;
  gap: 2.5px;
  height: 14px;
}

.eq i {
  display: block;
  width: 3px;
  border-radius: 99px;
  background: linear-gradient(180deg, #38bdf8, #a855f7);
  animation: eqBounce 0.85s ease-in-out infinite alternate;
}

.eq i:nth-child(1) { height: 6px; animation-delay: 0s; }
.eq i:nth-child(2) { height: 13px; animation-delay: 0.18s; }
.eq i:nth-child(3) { height: 8px; animation-delay: 0.34s; }
.eq i:nth-child(4) { height: 11px; animation-delay: 0.5s; }

/* Music */
.view-music {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.music-top {
  display: flex;
  align-items: center;
  gap: 11px;
}

.album-art {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(135deg, #38bdf8, #9333ea);
  display: grid;
  place-items: center;
  font-size: 17px;
  box-shadow: 0 6px 18px rgba(147, 51, 234, 0.4);
}

.track-meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  text-align: left;
}

.track-meta strong { font-size: 13.5px; font-weight: 700; }
.track-meta span { font-size: 11px; color: #94a3b8; }

.music-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 10px;
  color: #94a3b8;
}

.bar-track {
  flex: 1;
  height: 4px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.12);
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  width: 58%;
  border-radius: inherit;
  background: linear-gradient(90deg, #38bdf8, #c084fc);
  animation: progressPulse 3s ease-in-out infinite alternate;
}

.music-ctrls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 22px;
  font-size: 13px;
  color: #e2e8f0;
}

.play-pill {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  display: grid;
  place-items: center;
  font-size: 11px;
}

/* Notify */
.view-notify {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 0 14px;
}

.notify-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(56, 189, 248, 0.16);
  border: 1px solid rgba(56, 189, 248, 0.35);
  display: grid;
  place-items: center;
  font-size: 15px;
}

.notify-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  text-align: left;
}

.notify-text strong { font-size: 12.5px; font-weight: 700; }
.notify-text span { font-size: 10.8px; color: #94a3b8; }

.notify-btn {
  padding: 5px 12px;
  border-radius: 999px;
  background: linear-gradient(135deg, #38bdf8, #a855f7);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
}

@keyframes spinDisc { to { transform: rotate(360deg); } }
@keyframes eqBounce { from { height: 4px; } to { height: 14px; } }
@keyframes progressPulse { from { width: 42%; } to { width: 78%; } }`,
    js: `const island = document.getElementById("dynamicIsland");
const modes = ["compact", "music", "notify"];
let idx = 0;

function nextMode() {
  idx = (idx + 1) % modes.length;
  island.dataset.mode = modes[idx];
}

let timer = setInterval(nextMode, 2200);

island.addEventListener("click", () => {
  clearInterval(timer);
  nextMode();
  timer = setInterval(nextMode, 2600);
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
      <span class="holo-icon">✦</span>
      <span class="holo-badge">3D • 60 FPS</span>
    </div>
    <h3>Holografik UI Kart</h3>
    <p>Mouse ile üzerine gel veya dokun; gerçek zamanlı 3D derinlik ve ışık takibi.</p>
    <div class="holo-footer">
      <span>suncode.dev</span>
      <span class="holo-arrow">→</span>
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
  day: "Gün #04",
  title: "Mıknatıslı (Magnetic) Neon Buton",
  description: "Mouse yaklaştığında yerçekimi varmış gibi imleci kendine çeken mıknatıs buton yarın yayında! Kaçırmamak için Instagram'dan takip et."
};
