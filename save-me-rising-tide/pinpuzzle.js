/* =========================================================
   Pull-the-Pin Studio Chamber Puzzles (Levels 4, 6, 8, 10)
   ========================================================= */

const PinPuzzleEngine = (() => {
  let containerEl = null;
  let callbacks = null;
  let active = false;
  let busy = false;
  let state = {};

  function init(el, puzzleId, cbs) {
    stop();
    containerEl = el;
    callbacks = cbs;
    active = true;
    busy = false;

    if (puzzleId === 'pin_level_4') buildLevel4();
    else if (puzzleId === 'pin_level_6') buildLevel6();
    else if (puzzleId === 'pin_level_8') buildLevel8();
    else buildLevel10();
  }

  function stop() {
    active = false;
    busy = false;
  }

  function sharedDefs() {
    return `
      <defs>
        <linearGradient id="pWater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7dd3fc"/>
          <stop offset="50%" stop-color="#0ea5e9"/>
          <stop offset="100%" stop-color="#0369a1"/>
        </linearGradient>
        <linearGradient id="pLava" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="35%" stop-color="#f97316"/>
          <stop offset="100%" stop-color="#b91c1c"/>
        </linearGradient>
        <linearGradient id="pStone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#94a3b8"/>
          <stop offset="100%" stop-color="#475569"/>
        </linearGradient>
        <linearGradient id="pMetal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e2e8f0"/>
          <stop offset="50%" stop-color="#94a3b8"/>
          <stop offset="100%" stop-color="#475569"/>
        </linearGradient>
        <linearGradient id="pChamber" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#14233d"/>
          <stop offset="100%" stop-color="#0a1324"/>
        </linearGradient>
      </defs>
    `;
  }

  function exitArchIcon(cx, cy, gold = false) {
    const stroke = gold ? '#fbbf24' : '#94a3b8';
    const fill = gold ? '#fde047' : '#fbbf24';
    return `
      <g transform="translate(${cx - 18}, ${cy - 22})">
        <path d="M4,42 V16 A14,14 0 0,1 32,16 V42 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>
        <path d="M8,40 V17 A10,10 0 0,1 28,17 V40 Z" fill="#fef9c3" opacity="0.7"/>
        <circle cx="23" cy="28" r="2.2" fill="#78350f"/>
      </g>
    `;
  }

  function pinMarkup(id, x1, y1, x2, y2, knobX, knobY, pullDir, color = '#fbbf24', label = '') {
    return `
      <g class="pin-group" data-pin="${id}" data-dir="${pullDir}">
        <!-- Shadow -->
        <line x1="${x1}" y1="${y1 + 3}" x2="${x2}" y2="${y2 + 3}" stroke="rgba(0,0,0,0.45)" stroke-width="12" stroke-linecap="round"/>
        <!-- Metallic Rod -->
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="url(#pMetal)" stroke-width="11" stroke-linecap="round"/>
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#f8fafc" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
        <!-- Ring Handle -->
        <circle class="pin-knob" cx="${knobX}" cy="${knobY}" r="17" fill="${color}" stroke="#451a03" stroke-width="3"/>
        <circle cx="${knobX}" cy="${knobY}" r="11" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="2"/>
        <circle cx="${knobX}" cy="${knobY}" r="6.5" fill="#0f172a"/>
        ${label ? `<text x="${knobX}" y="${knobY + 31}" text-anchor="middle" fill="#fef08a" font-size="10.5" font-weight="900" letter-spacing="0.5">${label}</text>` : ''}
      </g>
    `;
  }

  function bindPins(handler) {
    containerEl.querySelectorAll('.pin-group').forEach((g) => {
      g.addEventListener('click', () => {
        if (!active || busy) return;
        const pinId = g.dataset.pin;
        const dir = g.dataset.dir;
        if (g.classList.contains('pulled-right') || g.classList.contains('pulled-left') || g.classList.contains('pulled-up')) return;
        SoundFX.pinPull();
        g.classList.add(`pulled-${dir}`);
        handler(pinId);
      });
    });
  }

  function setHint(text) {
    if (callbacks && callbacks.onHint) callbacks.onHint(text);
  }

  /* ---------- LEVEL 4 ---------- */
  function buildLevel4() {
    state = { waterDrained: false };
    setHint('Önce suyu gidere boşalt, sonra çıkış kapısını aç!');

    containerEl.innerHTML = `
      <div class="pin-svg-wrap">
        <svg class="pin-svg" viewBox="0 0 320 290">
          ${sharedDefs()}
          <!-- Main Tank -->
          <rect x="75" y="24" width="170" height="126" rx="14" fill="url(#pChamber)" stroke="#64748b" stroke-width="6"/>
          <!-- Drain Pipe -->
          <path d="M22 104 L75 104 L75 140 L52 140 L52 246 L22 246 Z" fill="#122038" stroke="#64748b" stroke-width="4.5"/>
          <text x="37" y="268" text-anchor="middle" fill="#7dd3fc" font-size="10.5" font-weight="900">GİDER</text>
          <!-- Escape Chamber -->
          <rect x="245" y="92" width="60" height="58" rx="10" fill="#122038" stroke="#64748b" stroke-width="4.5"/>
          ${exitArchIcon(275, 121)}
          <text x="275" y="168" text-anchor="middle" fill="#fde68a" font-size="10.5" font-weight="900">ÇIKIŞ</text>

          <!-- Water -->
          <rect id="l4-water" class="liquid-rect" x="80" y="54" width="160" height="92" rx="8" fill="url(#pWater)"/>
          <text id="l4-water-label" x="160" y="106" text-anchor="middle" fill="#f0f9ff" font-size="12" font-weight="900" letter-spacing="0.8">SU TANKI</text>

          <rect id="l4-stream" class="liquid-rect" x="28" y="110" width="18" height="0" rx="6" fill="url(#pWater)" opacity="0"/>

          ${pinMarkup('drain', 75, 92, 75, 148, 75, 198, 'left', '#38bdf8', 'TAHLİYE')}
          ${pinMarkup('door', 245, 92, 245, 148, 245, 198, 'right', '#fbbf24', 'KAPI')}
        </svg>
      </div>
    `;

    bindPins((pinId) => {
      busy = true;
      if (pinId === 'drain') {
        state.waterDrained = true;
        SoundFX.waterDrain();
        const w = containerEl.querySelector('#l4-water');
        const lbl = containerEl.querySelector('#l4-water-label');
        const st = containerEl.querySelector('#l4-stream');
        w.setAttribute('y', '146');
        w.setAttribute('height', '0');
        lbl.setAttribute('opacity', '0');
        st.setAttribute('opacity', '0.95');
        st.setAttribute('height', '132');
        if (callbacks.onGoodStep) callbacks.onGoodStep(24, 'Su tahliye edildi! Şimdi kapıyı aç!');
        setTimeout(() => { st.setAttribute('opacity', '0'); busy = false; }, 520);
      } else if (pinId === 'door') {
        if (!state.waterDrained) {
          containerEl.querySelector('#l4-water').setAttribute('width', '222');
          setTimeout(() => {
            if (active && callbacks.onFail) callbacks.onFail('Önce suyu tahliye etmeliydin!');
          }, 480);
        } else {
          setTimeout(() => { if (active && callbacks.onWin) callbacks.onWin(); }, 380);
        }
      }
    });
  }

  /* ---------- LEVEL 6 ---------- */
  function buildLevel6() {
    state = { upperDropped: false, drainOpen: false, middleHasWater: false };
    setHint('Önce alt gideri aç, sonra üst suyu bırak!');

    containerEl.innerHTML = `
      <div class="pin-svg-wrap">
        <svg class="pin-svg" viewBox="0 0 320 295">
          ${sharedDefs()}
          <rect x="95" y="14" width="130" height="72" rx="12" fill="url(#pChamber)" stroke="#64748b" stroke-width="5"/>
          <rect id="l6-top-water" class="liquid-rect" x="100" y="25" width="120" height="56" rx="8" fill="url(#pWater)"/>
          <text id="l6-top-lbl" x="160" y="58" text-anchor="middle" fill="#f0f9ff" font-size="11.5" font-weight="900">ÜST SU</text>

          <rect x="95" y="106" width="130" height="86" rx="12" fill="url(#pChamber)" stroke="#64748b" stroke-width="5"/>
          <rect id="l6-mid-water" class="liquid-rect" x="100" y="188" width="120" height="0" rx="8" fill="url(#pWater)"/>

          <rect x="132" y="210" width="56" height="62" rx="8" fill="#122038" stroke="#64748b" stroke-width="4.5"/>
          <rect id="l6-drain-stream" class="liquid-rect" x="146" y="210" width="28" height="0" rx="6" fill="url(#pWater)" opacity="0"/>
          <text x="160" y="287" text-anchor="middle" fill="#7dd3fc" font-size="10.5" font-weight="900">GİDER</text>

          <rect x="240" y="120" width="60" height="58" rx="10" fill="#122038" stroke="#64748b" stroke-width="4.5"/>
          ${exitArchIcon(270, 149)}
          <text x="270" y="196" text-anchor="middle" fill="#fde68a" font-size="10.5" font-weight="900">ÇIKIŞ</text>

          ${pinMarkup('top', 95, 96, 225, 96, 52, 96, 'left', '#38bdf8', 'ÜST')}
          ${pinMarkup('drain', 95, 202, 225, 202, 52, 202, 'left', '#34d399', 'GİDER')}
          ${pinMarkup('door', 232, 118, 232, 180, 232, 238, 'right', '#fbbf24', 'KAPI')}
        </svg>
      </div>
    `;

    bindPins((pinId) => {
      busy = true;
      const topW = containerEl.querySelector('#l6-top-water');
      const topLbl = containerEl.querySelector('#l6-top-lbl');
      const midW = containerEl.querySelector('#l6-mid-water');
      const dStream = containerEl.querySelector('#l6-drain-stream');

      if (pinId === 'drain') {
        state.drainOpen = true;
        if (state.middleHasWater) {
          state.middleHasWater = false;
          SoundFX.waterDrain();
          midW.setAttribute('y', '188');
          midW.setAttribute('height', '0');
          dStream.setAttribute('opacity', '0.95');
          dStream.setAttribute('height', '62');
          if (callbacks.onGoodStep) callbacks.onGoodStep(24, 'Su giderden aktı! Şimdi kapıyı aç!');
          setTimeout(() => { dStream.setAttribute('opacity', '0'); busy = false; }, 500);
        } else {
          if (callbacks.onGoodStep) callbacks.onGoodStep(10, 'Gider açıldı! Şimdi üst suyu bırak!');
          setTimeout(() => { busy = false; }, 320);
        }
      } else if (pinId === 'top') {
        state.upperDropped = true;
        topW.setAttribute('y', '82');
        topW.setAttribute('height', '0');
        topLbl.setAttribute('opacity', '0');
        if (state.drainOpen) {
          SoundFX.waterDrain();
          dStream.setAttribute('opacity', '0.95');
          dStream.setAttribute('height', '62');
          if (callbacks.onGoodStep) callbacks.onGoodStep(26, 'Mükemmel! Şimdi kapıyı aç!');
          setTimeout(() => { dStream.setAttribute('opacity', '0'); busy = false; }, 500);
        } else {
          state.middleHasWater = true;
          midW.setAttribute('y', '120');
          midW.setAttribute('height', '68');
          if (callbacks.onGoodStep) callbacks.onGoodStep(6, 'Su orta odada! Önce gideri aç!');
          setTimeout(() => { busy = false; }, 400);
        }
      } else if (pinId === 'door') {
        if (!state.upperDropped || state.middleHasWater) {
          setTimeout(() => {
            if (active && callbacks.onFail) {
              callbacks.onFail(state.middleHasWater ? 'Su kapıdan içeri doldu!' : 'Üstteki su hâlâ tehlike oluşturuyor!');
            }
          }, 420);
        } else {
          setTimeout(() => { if (active && callbacks.onWin) callbacks.onWin(); }, 380);
        }
      }
    });
  }

  /* ---------- LEVEL 8: Lava + Water ---------- */
  function buildLevel8() {
    state = { lavaCooled: false, drained: false };
    setHint('Suyu lavın üstüne bırakıp taşa çevir!');

    containerEl.innerHTML = `
      <div class="pin-svg-wrap">
        <svg class="pin-svg" viewBox="0 0 320 295">
          ${sharedDefs()}
          <rect x="88" y="14" width="144" height="68" rx="12" fill="url(#pChamber)" stroke="#64748b" stroke-width="5"/>
          <rect id="l8-water" class="liquid-rect" x="93" y="24" width="134" height="54" rx="8" fill="url(#pWater)"/>
          <text id="l8-water-lbl" x="160" y="55" text-anchor="middle" fill="#f0f9ff" font-size="11.5" font-weight="900">SU</text>

          <rect x="88" y="106" width="144" height="82" rx="12" fill="url(#pChamber)" stroke="#64748b" stroke-width="5"/>
          <rect id="l8-lava" class="liquid-rect" x="93" y="126" width="134" height="58" rx="8" fill="url(#pLava)"/>
          <text id="l8-lava-lbl" x="160" y="159" text-anchor="middle" fill="#fff7ed" font-size="12" font-weight="900">LAV</text>

          <rect x="130" y="208" width="60" height="58" rx="8" fill="#122038" stroke="#64748b" stroke-width="4.5"/>
          <text x="160" y="282" text-anchor="middle" fill="#94a3b8" font-size="10.5" font-weight="900">BOŞLUK</text>

          <rect x="246" y="118" width="58" height="58" rx="10" fill="#122038" stroke="#64748b" stroke-width="4.5"/>
          ${exitArchIcon(275, 147)}
          <text x="275" y="194" text-anchor="middle" fill="#fde68a" font-size="10.5" font-weight="900">ÇIKIŞ</text>

          ${pinMarkup('water', 88, 94, 232, 94, 46, 94, 'left', '#38bdf8', 'SUYU BIRAK')}
          ${pinMarkup('pit', 88, 198, 232, 198, 46, 198, 'left', '#94a3b8', 'BOŞALT')}
          ${pinMarkup('door', 239, 118, 239, 178, 239, 238, 'right', '#fbbf24', 'KAPI')}
        </svg>
      </div>
    `;

    bindPins((pinId) => {
      busy = true;
      const w = containerEl.querySelector('#l8-water');
      const wLbl = containerEl.querySelector('#l8-water-lbl');
      const lava = containerEl.querySelector('#l8-lava');
      const lavaLbl = containerEl.querySelector('#l8-lava-lbl');

      if (pinId === 'water') {
        state.lavaCooled = true;
        SoundFX.sizzle();
        w.setAttribute('y', '78');
        w.setAttribute('height', '0');
        wLbl.setAttribute('opacity', '0');
        lava.setAttribute('fill', 'url(#pStone)');
        lavaLbl.textContent = 'TAŞA DÖNDÜ';
        if (callbacks.onGoodStep) callbacks.onGoodStep(22, 'Lav taşa dönüştü! Şimdi boşalt!');
        setTimeout(() => { busy = false; }, 480);
      } else if (pinId === 'pit') {
        if (!state.lavaCooled) {
          lava.setAttribute('y', '210');
          setTimeout(() => {
            if (active && callbacks.onFail) callbacks.onFail('Lavı soğutmadan bırakırsan odayı yakar!');
          }, 460);
        } else {
          state.drained = true;
          SoundFX.waterDrain();
          lava.setAttribute('y', '212');
          lava.setAttribute('height', '44');
          lavaLbl.setAttribute('opacity', '0');
          if (callbacks.onGoodStep) callbacks.onGoodStep(18, 'Yol temizlendi! Kapıyı aç!');
          setTimeout(() => { busy = false; }, 460);
        }
      } else if (pinId === 'door') {
        if (!state.lavaCooled || !state.drained) {
          setTimeout(() => {
            if (active && callbacks.onFail) callbacks.onFail('Yol hâlâ lav veya taşla kapalı!');
          }, 420);
        } else {
          setTimeout(() => { if (active && callbacks.onWin) callbacks.onWin(); }, 380);
        }
      }
    });
  }

  /* ---------- LEVEL 10 BOSS STAGE 2 ---------- */
  function buildLevel10() {
    state = { cooled: false, drained: false };
    setHint('SON AŞAMA: Lavı söndür, suyu boşalt, altın kapıyı aç!');

    containerEl.innerHTML = `
      <div class="pin-svg-wrap">
        <svg class="pin-svg" viewBox="0 0 320 295">
          ${sharedDefs()}
          <rect x="24" y="22" width="118" height="82" rx="12" fill="url(#pChamber)" stroke="#64748b" stroke-width="5"/>
          <rect id="l10-water" class="liquid-rect" x="29" y="34" width="108" height="66" rx="8" fill="url(#pWater)"/>
          <text id="l10-wlbl" x="83" y="71" text-anchor="middle" fill="#f0f9ff" font-size="11.5" font-weight="900">SU</text>

          <rect x="166" y="22" width="128" height="82" rx="12" fill="url(#pChamber)" stroke="#64748b" stroke-width="5"/>
          <rect id="l10-lava" class="liquid-rect" x="171" y="42" width="118" height="58" rx="8" fill="url(#pLava)"/>
          <text id="l10-llbl" x="230" y="75" text-anchor="middle" fill="#fff7ed" font-size="11.5" font-weight="900">LAV</text>

          <rect x="52" y="136" width="62" height="72" rx="10" fill="#122038" stroke="#64748b" stroke-width="4.5"/>
          <rect id="l10-stream" class="liquid-rect" x="68" y="138" width="30" height="0" rx="6" fill="url(#pWater)" opacity="0"/>
          <text x="83" y="226" text-anchor="middle" fill="#7dd3fc" font-size="10.5" font-weight="900">GİDER</text>

          <rect x="188" y="138" width="84" height="70" rx="12" fill="#3b1806" stroke="#fbbf24" stroke-width="4"/>
          ${exitArchIcon(230, 174, true)}
          <text x="230" y="226" text-anchor="middle" fill="#fde047" font-size="10.5" font-weight="900">ALTIN KAPI</text>

          ${pinMarkup('cool', 154, 24, 154, 102, 154, 154, 'up', '#38bdf8', 'SOĞUT')}
          ${pinMarkup('drain', 30, 120, 134, 120, 83, 258, 'left', '#34d399', 'TAHLİYE')}
          ${pinMarkup('gate', 172, 120, 286, 120, 230, 258, 'right', '#fbbf24', 'KURTAR')}
        </svg>
      </div>
    `;

    bindPins((pinId) => {
      busy = true;
      const w = containerEl.querySelector('#l10-water');
      const wLbl = containerEl.querySelector('#l10-wlbl');
      const lava = containerEl.querySelector('#l10-lava');
      const lLbl = containerEl.querySelector('#l10-llbl');
      const stream = containerEl.querySelector('#l10-stream');

      if (pinId === 'cool') {
        if (state.drained) {
          setTimeout(() => {
            if (active && callbacks.onFail) callbacks.onFail('Suyu önce boşalttın, lavı söndürecek su kalmadı!');
          }, 420);
          return;
        }
        state.cooled = true;
        SoundFX.sizzle();
        lava.setAttribute('fill', 'url(#pStone)');
        lLbl.textContent = 'SÖNDÜ';
        w.setAttribute('y', '64');
        w.setAttribute('height', '36');
        if (callbacks.onGoodStep) callbacks.onGoodStep(20, 'Lav söndü! Şimdi kalan suyu tahliye et!');
        setTimeout(() => { busy = false; }, 480);
      } else if (pinId === 'drain') {
        state.drained = true;
        SoundFX.waterDrain();
        w.setAttribute('y', '100');
        w.setAttribute('height', '0');
        wLbl.setAttribute('opacity', '0');
        stream.setAttribute('opacity', '0.95');
        stream.setAttribute('height', '68');
        if (callbacks.onGoodStep) callbacks.onGoodStep(18, state.cooled ? 'Harika! Şimdi Altın Kapıyı aç!' : 'Dikkat! Lav hâlâ yanıyor!');
        setTimeout(() => { stream.setAttribute('opacity', '0'); busy = false; }, 480);
      } else if (pinId === 'gate') {
        if (!state.cooled || !state.drained) {
          setTimeout(() => {
            if (active && callbacks.onFail) {
              callbacks.onFail(!state.cooled ? 'Önce suyla lavı söndürmelisin!' : 'Kalan suyu da tahliye etmelisin!');
            }
          }, 420);
        } else {
          setTimeout(() => { if (active && callbacks.onWin) callbacks.onWin(); }, 380);
        }
      }
    });
  }

  return { init, stop };
})();
