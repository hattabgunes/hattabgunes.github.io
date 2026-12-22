// Her gün yeni bir bileşen eklemek için bu diziye en üste yeni bir obje eklemeniz yeterlidir.
const DAILY_COMPONENTS = [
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
  day: "Gün #02",
  title: "3D Eğilen Glassmorphism Kart",
  description: "Mouse hareketine göre 3 boyutlu derinlik kazanan cam efektli kart yarın yayında! Kaçırmamak için Instagram'dan takip et."
};
