/* =========================================================
   Custom Studio Faceted SVG Jewels & Obstacle Overlays
   ========================================================= */

const GemArt = (() => {
  const SHARD_COLORS = ['#38bdf8', '#fb7185', '#4ade80', '#fde047', '#c084fc'];
  let defsInjected = false;

  function ensureDefs() {
    if (defsInjected || typeof document === 'undefined' || !document.body) return;
    if (document.getElementById('gem-shared-defs')) {
      defsInjected = true;
      return;
    }
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'gem-shared-defs';
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    svg.innerHTML = `
      <defs>
        <linearGradient id="gSap" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#bae6fd"/>
          <stop offset="45%" stop-color="#0ea5e9"/>
          <stop offset="100%" stop-color="#0369a1"/>
        </linearGradient>
        <linearGradient id="gRub" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fecdd3"/>
          <stop offset="40%" stop-color="#f43f5e"/>
          <stop offset="100%" stop-color="#9f1239"/>
        </linearGradient>
        <linearGradient id="gEm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#bbf7d0"/>
          <stop offset="45%" stop-color="#22c55e"/>
          <stop offset="100%" stop-color="#15803d"/>
        </linearGradient>
        <linearGradient id="gAmb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef9c3"/>
          <stop offset="45%" stop-color="#facc15"/>
          <stop offset="100%" stop-color="#b45309"/>
        </linearGradient>
        <linearGradient id="gAme" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f3e8ff"/>
          <stop offset="45%" stop-color="#a855f7"/>
          <stop offset="100%" stop-color="#6b21a8"/>
        </linearGradient>
        <linearGradient id="gSuper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#38bdf8"/>
          <stop offset="33%" stop-color="#4ade80"/>
          <stop offset="66%" stop-color="#fde047"/>
          <stop offset="100%" stop-color="#fb7185"/>
        </linearGradient>
      </defs>
    `;
    document.body.appendChild(svg);
    defsInjected = true;
  }

  function renderGem(colorIndex, special) {
    ensureDefs();
    if (special === 'super') return renderSuperPrism();
    if (special === 'pump') return renderPumpOrb(colorIndex);

    switch (colorIndex) {
      case 0: return renderSapphireDrop();
      case 1: return renderRubyHeart();
      case 2: return renderEmeraldHex();
      case 3: return renderAmberSun();
      default: return renderAmethystCrystal();
    }
  }

  // 0: Faceted Sapphire Water Drop
  function renderSapphireDrop() {
    return `<svg class="gem-svg" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M32 6 C32 6 52 28 52 40 C52 51 43 58 32 58 C21 58 12 51 12 40 C12 28 32 6 32 6 Z" fill="url(#gSap)" stroke="#7dd3fc" stroke-width="2.2"/><polygon points="32,12 44,38 32,52 20,38" fill="rgba(255,255,255,0.2)"/><path d="M24 32 Q27 20 32 14" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" opacity="0.75" fill="none"/><circle cx="24" cy="40" r="3" fill="#ffffff" opacity="0.65"/></svg>`;
  }

  // 1: Faceted Crimson Ruby
  function renderRubyHeart() {
    return `<svg class="gem-svg" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><polygon points="20,10 44,10 56,22 56,42 44,54 20,54 8,42 8,22" fill="url(#gRub)" stroke="#fda4af" stroke-width="2.2"/><polygon points="24,18 40,18 46,25 46,39 40,46 24,46 18,39 18,25" fill="rgba(255,255,255,0.18)"/><polygon points="20,10 44,10 40,18 24,18" fill="rgba(255,255,255,0.45)"/><circle cx="23" cy="23" r="3" fill="#fff" opacity="0.8"/></svg>`;
  }

  // 2: Faceted Emerald Leaf-Hex
  function renderEmeraldHex() {
    return `<svg class="gem-svg" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><polygon points="32,7 54,20 54,44 32,57 10,44 10,20" fill="url(#gEm)" stroke="#86efac" stroke-width="2.2"/><polygon points="32,16 45,24 45,40 32,48 19,40 19,24" fill="rgba(255,255,255,0.2)"/><polygon points="32,7 54,20 45,24 32,16 19,24 10,20" fill="rgba(255,255,255,0.34)"/><circle cx="24" cy="24" r="2.8" fill="#fff" opacity="0.8"/></svg>`;
  }

  // 3: Faceted Golden Amber Diamond
  function renderAmberSun() {
    return `<svg class="gem-svg" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><polygon points="32,6 58,32 32,58 6,32" fill="url(#gAmb)" stroke="#fef08a" stroke-width="2.2"/><polygon points="32,16 48,32 32,48 16,32" fill="rgba(255,255,255,0.24)"/><polygon points="32,6 58,32 48,32 32,16" fill="rgba(255,255,255,0.4)"/><circle cx="26" cy="25" r="3" fill="#fff" opacity="0.85"/></svg>`;
  }

  // 4: Faceted Royal Amethyst Crystal
  function renderAmethystCrystal() {
    return `<svg class="gem-svg" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><polygon points="32,6 52,18 48,50 32,58 16,50 12,18" fill="url(#gAme)" stroke="#e9d5ff" stroke-width="2.2"/><polygon points="32,14 43,22 40,46 32,50 24,46 21,22" fill="rgba(255,255,255,0.2)"/><polygon points="32,6 52,18 43,22 32,14" fill="rgba(255,255,255,0.42)"/><circle cx="25" cy="24" r="2.8" fill="#fff" opacity="0.8"/></svg>`;
  }

  // Special 4-Match: Glowing Brass/Energy Pump Turbine
  function renderPumpOrb(colorIndex) {
    const core = SHARD_COLORS[colorIndex] || '#38bdf8';
    return `<svg class="gem-svg" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="26" fill="${core}" stroke="#fef08a" stroke-width="3.5"/><circle cx="32" cy="32" r="18" fill="rgba(15,23,42,0.55)" stroke="#ffffff" stroke-width="2"/><path d="M32 10 L36 22 L28 22 Z M32 54 L36 42 L28 42 Z M10 32 L22 28 L22 36 Z M54 32 L42 28 L42 36 Z" fill="#fef08a"/><circle cx="32" cy="32" r="7" fill="#ffffff"/></svg>`;
  }

  // Special 5-Match: Prismatic Super Drain Star
  function renderSuperPrism() {
    return `<svg class="gem-svg" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="26" fill="url(#gSuper)" stroke="#ffffff" stroke-width="3"/><polygon points="32,10 38,25 54,26 41,36 45,52 32,43 19,52 23,36 10,26 26,25" fill="#ffffff" opacity="0.92"/><circle cx="32" cy="32" r="6" fill="#fef08a"/></svg>`;
  }

  // Crystalline Ice Overlay
  function renderIceOverlay() {
    return `
      <svg class="gem-overlay-svg" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="3" width="58" height="58" rx="12" fill="rgba(186,230,253,0.45)" stroke="#e0f2fe" stroke-width="3"/>
        <path d="M12 14 L26 26 L18 40 M48 16 L36 30 L50 48" stroke="#ffffff" stroke-width="2.2" fill="none" opacity="0.85" stroke-linecap="round"/>
        <polygon points="8,8 26,8 8,24" fill="rgba(255,255,255,0.55)"/>
      </svg>
    `;
  }

  // Metallic Chain Lock Overlay
  function renderLockOverlay() {
    return `
      <svg class="gem-overlay-svg" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
        <path d="M8 14 L56 50 M56 14 L8 50" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
        <path d="M8 14 L56 50 M56 14 L8 50" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 5" stroke-linecap="round"/>
        <rect x="22" y="28" width="20" height="16" rx="4" fill="#f59e0b" stroke="#78350f" stroke-width="2.2"/>
        <path d="M26 28 V23 A6 6 0 0 1 38 23 V28" fill="none" stroke="#e2e8f0" stroke-width="3.5"/>
        <circle cx="32" cy="36" r="2.6" fill="#451a03"/>
      </svg>
    `;
  }

  return { renderGem, renderIceOverlay, renderLockOverlay, SHARD_COLORS };
})();
