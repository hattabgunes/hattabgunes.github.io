/* =========================================================
   Save Me: Rising Tide — 3D Portal Intro, Particles & Gallery
   ========================================================= */

(() => {
  const RUNNER_IDS = ['princess', 'cat', 'dog', 'bunny', 'dragon', 'unicorn', 'robot', 'phoenix'];

  const portalEl = document.getElementById('intro-portal');
  const runnersLayer = document.getElementById('portal-runners');
  const btnOpenPortal = document.getElementById('btn-open-portal');
  const btnSkipIntro = document.getElementById('btn-skip-intro');
  const btnReplayIntro = document.getElementById('btn-replay-intro');
  const btnHeroReplay = document.getElementById('btn-hero-replay');
  const btnMobileMenu = document.getElementById('btn-mobile-menu');
  const navLinks = document.getElementById('nav-links');

  let activeFilter = 'all';
  let activeMood = 'calm';
  let portalBusy = false;

  /* ==================== 3D CANVAS PARTICLE SYSTEM ==================== */
  function start3DCanvas(canvasId, count, speedMult) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const particles = [];

    function resize() {
      w = canvas.width = canvas.offsetWidth || window.innerWidth;
      h = canvas.height = canvas.offsetHeight || window.innerHeight;
    }

    function spawn(randomZ = false) {
      return {
        x: (Math.random() - 0.5) * 1600,
        y: (Math.random() - 0.5) * 1100,
        z: randomZ ? Math.random() * 900 + 80 : 950,
        r: Math.random() * 4 + 1.8,
        hue: Math.random() > 0.3 ? '125, 211, 252' : '253, 224, 71',
        diamond: Math.random() > 0.65
      };
    }

    resize();
    window.addEventListener('resize', resize);
    for (let i = 0; i < count; i++) particles.push(spawn(true));

    function tick() {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.z -= 2.4 * speedMult;
        p.y -= 0.45 * speedMult;
        if (p.z <= 25) particles[i] = spawn(false);

        const scale = 320 / p.z;
        const sx = cx + p.x * scale;
        const sy = cy + p.y * scale;
        const rad = Math.max(0.8, p.r * scale);
        const alpha = Math.min(0.85, (950 - p.z) / 700);

        if (sx < -40 || sx > w + 40 || sy < -40 || sy > h + 40) continue;

        ctx.fillStyle = `rgba(${p.hue}, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        if (p.diamond) {
          ctx.moveTo(sx, sy - rad * 1.4);
          ctx.lineTo(sx + rad, sy);
          ctx.lineTo(sx, sy + rad * 1.4);
          ctx.lineTo(sx - rad, sy);
          ctx.closePath();
        } else {
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  /* ==================== 3D ESCAPE PORTAL INTRO ==================== */
  function populatePortalPeekers() {
    const cat = document.getElementById('peeker-cat');
    const princess = document.getElementById('peeker-princess');
    const dog = document.getElementById('peeker-dog');
    if (cat) cat.innerHTML = Characters.render('cat', 'worried');
    if (princess) princess.innerHTML = Characters.render('princess', 'panic');
    if (dog) dog.innerHTML = Characters.render('dog', 'worried');
  }

  function spawnRunnerWave() {
    runnersLayer.innerHTML = '';

    // Sparkle burst outward from center doorway
    for (let s = 0; s < 22; s++) {
      const sp = document.createElement('div');
      sp.className = 'runner-sparkle';
      const ang = (Math.PI * 2 * s) / 22;
      const dist = 140 + Math.random() * 240;
      sp.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
      sp.style.setProperty('--dy', `${Math.sin(ang) * dist}px`);
      sp.style.animationDelay = `${Math.random() * 0.25}s`;
      runnersLayer.appendChild(sp);
    }

    // 8 animated characters rush straight toward the viewer's screen!
    RUNNER_IDS.forEach((charId, idx) => {
      const actor = document.createElement('div');
      actor.className = 'runner-actor';

      const spreadX = (idx - 3.5) * 72 + (Math.random() * 34 - 17);
      const startX = (idx - 3.5) * 14;
      const endY = -30 + (idx % 3 - 1) * 58;
      const rot = (idx % 2 === 0 ? 1 : -1) * (5 + Math.random() * 6);

      actor.style.setProperty('--sx', `${startX}px`);
      actor.style.setProperty('--sy', '16px');
      actor.style.setProperty('--ex', `${spreadX}px`);
      actor.style.setProperty('--ey', `${endY}px`);
      actor.style.setProperty('--rot', `${rot}deg`);
      actor.style.animationDelay = `${idx * 95}ms`;
      actor.innerHTML = Characters.render(charId, 'rescued');

      runnersLayer.appendChild(actor);
    });
  }

  function openPortal() {
    if (portalBusy) return;
    portalBusy = true;

    if (typeof SoundFX !== 'undefined') {
      SoundFX.pinPull();
      setTimeout(() => SoundFX.win(), 240);
    }

    portalEl.classList.add('opening');
    setTimeout(spawnRunnerWave, 220);

    setTimeout(() => {
      portalEl.classList.add('dismissed');
      portalBusy = false;
    }, 1780);
  }

  function skipPortal() {
    if (typeof SoundFX !== 'undefined') SoundFX.click();
    portalEl.classList.add('dismissed');
    portalBusy = false;
  }

  function replayIntro() {
    if (typeof SoundFX !== 'undefined') SoundFX.click();
    portalBusy = false;
    runnersLayer.innerHTML = '';
    portalEl.classList.remove('opening', 'dismissed');
  }

  /* ==================== HERO ART & 3D TILT ==================== */
  function populateHeroShowcase() {
    const brandGem = document.getElementById('nav-brand-gem');
    if (brandGem) brandGem.innerHTML = GemArt.renderGem(0, null);

    const featGem = document.getElementById('feat-gem-icon');
    if (featGem) featGem.innerHTML = GemArt.renderGem(1, null);

    [0, 1, 2, 3].forEach((i) => {
      const slot = document.getElementById(`hero-gem-${i}`);
      if (slot) slot.innerHTML = GemArt.renderGem(i, i === 0 ? 'pump' : null);
    });

    const cat = document.getElementById('hero-char-cat');
    const princess = document.getElementById('hero-char-princess');
    const dog = document.getElementById('hero-char-dog');
    if (cat) cat.innerHTML = Characters.render('cat', 'happy');
    if (princess) princess.innerHTML = Characters.render('princess', 'calm');
    if (dog) dog.innerHTML = Characters.render('dog', 'happy');
  }

  function setupDesktopTilt() {
    if (window.matchMedia('(hover: none)').matches) return;

    const heroStage = document.getElementById('hero-3d-stage');
    if (heroStage) {
      heroStage.addEventListener('mousemove', (e) => {
        const rect = heroStage.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        heroStage.style.transform = `rotateY(${(x * 16).toFixed(2)}deg) rotateX(${(-y * 14).toFixed(2)}deg)`;
      });
      heroStage.addEventListener('mouseleave', () => {
        heroStage.style.transform = 'rotateY(0deg) rotateX(0deg)';
      });
    }

    document.addEventListener('mousemove', (e) => {
      const card = e.target.closest('.tilt-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateY(${(x * 12).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg) translateY(-4px)`;
    });

    document.addEventListener('mouseout', (e) => {
      const card = e.target.closest('.tilt-card');
      if (card && !card.contains(e.relatedTarget)) {
        card.style.transform = '';
      }
    });
  }

  /* ==================== 18-CHARACTER INTERACTIVE GALLERY ==================== */
  function renderHeroesGallery() {
    const grid = document.getElementById('heroes-gallery-grid');
    if (!grid) return;
    grid.innerHTML = '';

    Characters.LIST.forEach((charId) => {
      const meta = Characters.META[charId];
      if (!meta) return;
      if (activeFilter !== 'all' && meta.unlockType !== activeFilter) return;

      const card = document.createElement('article');
      card.className = 'hero-card tilt-card';
      if (meta.unlockType === 'paid') card.classList.add('is-paid');

      const badgeClass = meta.unlockType;
      const badgeLabel = meta.unlockType === 'free'
        ? 'Başlangıç'
        : meta.unlockType === 'level'
          ? `Seviye ${meta.unlockLevel}`
          : meta.priceLabel;

      const quote = (meta.lines[activeMood] && meta.lines[activeMood][0]) || '';
      const powerTitle = (meta.power && meta.power.title) ? `✦ ${meta.power.title}` : '';
      const powerDesc = (meta.power && meta.power.desc) || '';

      card.innerHTML = `
        <div class="hc-svg">${Characters.render(charId, activeMood)}</div>
        <div class="hc-name">${meta.name}</div>
        ${powerTitle ? `<div class="hc-power" title="${powerDesc}">${powerTitle}</div>` : ''}
        <div class="hc-quote">"${quote}"</div>
        <span class="hc-badge ${badgeClass}">${badgeLabel}</span>
      `;
      grid.appendChild(card);
    });
  }

  function bindGalleryControls() {
    const filterWrap = document.getElementById('hero-filters');
    const moodWrap = document.getElementById('hero-moods');

    if (filterWrap) {
      filterWrap.querySelectorAll('.ctrl-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (typeof SoundFX !== 'undefined') SoundFX.click();
          activeFilter = btn.dataset.filter;
          filterWrap.querySelectorAll('.ctrl-pill').forEach((b) => b.classList.toggle('active', b === btn));
          renderHeroesGallery();
        });
      });
    }

    if (moodWrap) {
      moodWrap.querySelectorAll('.ctrl-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (typeof SoundFX !== 'undefined') SoundFX.click();
          activeMood = btn.dataset.mood;
          moodWrap.querySelectorAll('.ctrl-pill').forEach((b) => b.classList.toggle('active', b === btn));
          renderHeroesGallery();
        });
      });
    }
  }

  /* ==================== INIT & NAVIGATION ==================== */
  function init() {
    if (new URLSearchParams(window.location.search).get('entered') === '1' && portalEl) {
      portalEl.classList.add('dismissed');
    }
    start3DCanvas('portal-canvas', 75, 1.45);
    start3DCanvas('bg-canvas', 55, 0.75);
    populatePortalPeekers();
    populateHeroShowcase();
    bindGalleryControls();
    renderHeroesGallery();
    setupDesktopTilt();

    if (btnOpenPortal) btnOpenPortal.addEventListener('click', openPortal);
    if (btnSkipIntro) btnSkipIntro.addEventListener('click', skipPortal);
    if (btnReplayIntro) btnReplayIntro.addEventListener('click', () => {
      navLinks.classList.remove('open');
      replayIntro();
    });
    if (btnHeroReplay) btnHeroReplay.addEventListener('click', replayIntro);

    if (btnMobileMenu && navLinks) {
      btnMobileMenu.addEventListener('click', () => {
        navLinks.classList.toggle('open');
      });
      navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => navLinks.classList.remove('open'));
      });
    }
  }

  window.addEventListener('DOMContentLoaded', init);
})();
