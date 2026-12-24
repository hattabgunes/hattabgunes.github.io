// Her gün yeni bir bileşen eklemek için bu diziye en üste yeni bir obje eklemeniz yeterlidir.
const DAILY_COMPONENTS = [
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
  day: "Gün #03",
  title: "Web Dynamic Island Bar",
  description: "iPhone Dynamic Island tarzı genişleyen akıllı bildirim ve müzik çubuğu yarın yayında! Kaçırmamak için Instagram'dan takip et."
};
