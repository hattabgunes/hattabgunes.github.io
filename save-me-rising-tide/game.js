/* =========================================================
   Save Me: Rising Tide — Main Game Controller
   ========================================================= */

const Game = (() => {
  const STORAGE_KEY = 'save_me_rising_tide_v1';
  const MAX_LIVES = 5;
  const LIFE_REGEN_MS = 5 * 60 * 1000; // 5 minutes
  const WEB_DEMO_MAX_LEVEL = 3; // Web sürümünde ilk 3 bölüm oynanabilir; sonrası mobil uygulamada

  let save = {
    character: 'princess',
    unlockedLevel: 1,
    stars: {},
    lives: MAX_LIVES,
    nextLifeAt: null,
    purchasedCharacters: [],
    unlimitedLives: false,
    boosters: { valve: 3, hammer: 3, shuffle: 3 }
  };

  let currentLevel = null;
  let bossStage = 1;
  let waterLevel = 15;
  let visualWaterLevel = 15;
  let lastWaterPct = -1;
  let lastWaterDanger = null;
  let drainProgress = 0;
  let running = false;
  let isMatch3Active = false;
  let hammerActive = false;
  let pendingUnlockCharId = null;
  let activeScreenName = 'select';
  let toastTimer = null;
  let rafId = null;
  let lastTs = 0;
  let currentMood = 'calm';
  let moodLockUntil = 0;
  let speechTimer = null;
  let victoryTimers = [];
  let revivedThisAttempt = false;
  let adBusy = false;

  const screens = {
    select: document.getElementById('screen-select'),
    map: document.getElementById('screen-map'),
    game: document.getElementById('screen-game')
  };

  const els = {
    app: document.getElementById('app'),
    selectTopbar: document.getElementById('select-topbar'),
    btnWebBack: document.getElementById('btn-web-back'),
    btnRestorePurchases: document.getElementById('btn-restore-purchases'),
    btnSelectSound: document.getElementById('btn-select-sound'),
    appToast: document.getElementById('app-toast'),
    charGrid: document.getElementById('character-grid'),
    charCounterPill: document.getElementById('char-counter-pill'),
    selectedPowerTitle: document.getElementById('selected-power-title'),
    selectedPowerDesc: document.getElementById('selected-power-desc'),
    btnStart: document.getElementById('btn-start-adventure'),
    btnChangeChar: document.getElementById('btn-change-char'),
    mapCharMini: document.getElementById('map-char-mini'),
    totalStars: document.getElementById('total-stars'),
    levelGrid: document.getElementById('level-grid'),
    mapLivesPill: document.getElementById('map-lives-pill'),
    mapLivesCount: document.getElementById('map-lives-count'),
    mapLivesTimer: document.getElementById('map-lives-timer'),
    btnBuyUnlimited: document.getElementById('btn-buy-unlimited'),
    gameLivesPill: document.getElementById('game-lives-pill'),
    gameLivesCount: document.getElementById('game-lives-count'),
    btnMapMusic: document.getElementById('btn-map-music'),
    btnMapSound: document.getElementById('btn-map-sound'),
    btnGameSound: document.getElementById('btn-game-sound'),
    btnBackMap: document.getElementById('btn-back-map'),
    btnRestart: document.getElementById('btn-restart-level'),

    hudTitle: document.getElementById('hud-level-title'),
    hudSub: document.getElementById('hud-level-sub'),
    rescueStage: document.getElementById('rescue-stage'),
    dangerVignette: document.getElementById('danger-vignette'),
    escapeDoor: document.getElementById('escape-door'),
    charActor: document.getElementById('character-actor'),
    speechBubble: document.getElementById('speech-bubble'),
    stageChar: document.getElementById('stage-character'),
    waterLayer: document.getElementById('water-layer'),
    waterMeterPill: document.getElementById('water-meter-pill'),
    hudPowerText: document.getElementById('hud-power-text'),
    waterPercentText: document.getElementById('water-percent-text'),
    stageFx: document.getElementById('stage-fx'),

    match3ProgressWrap: document.getElementById('match3-progress-wrap'),
    drainProgressText: document.getElementById('drain-progress-text'),
    drainProgressFill: document.getElementById('drain-progress-fill'),
    pinInfoBar: document.getElementById('pin-info-bar'),
    pinInfoText: document.getElementById('pin-info-text'),
    match3Container: document.getElementById('match3-container'),
    match3Board: document.getElementById('match3-board'),
    pinContainer: document.getElementById('pin-container'),

    stageBanner: document.getElementById('stage-banner'),
    resultModal: document.getElementById('result-modal'),
    modalConfetti: document.getElementById('modal-confetti'),
    modalStars: document.getElementById('modal-stars'),
    modalChar: document.getElementById('modal-char'),
    modalTitle: document.getElementById('modal-title'),
    modalDesc: document.getElementById('modal-desc'),
    modalLifeNote: document.getElementById('modal-life-note'),
    btnModalMap: document.getElementById('btn-modal-map'),
    btnModalRetry: document.getElementById('btn-modal-retry'),
    btnModalNext: document.getElementById('btn-modal-next'),
    btnModalRevive: document.getElementById('btn-modal-revive'),

    noLivesModal: document.getElementById('nolives-modal'),
    noLivesTimerText: document.getElementById('nolives-timer-text'),
    btnNoLivesAd: document.getElementById('btn-nolives-ad'),
    btnNoLivesBuy: document.getElementById('btn-nolives-buy'),
    btnNoLivesOk: document.getElementById('btn-nolives-ok'),

    charUnlockModal: document.getElementById('char-unlock-modal'),
    unlockModalBadge: document.getElementById('unlock-modal-badge'),
    unlockModalChar: document.getElementById('unlock-modal-char'),
    unlockModalTitle: document.getElementById('unlock-modal-title'),
    unlockModalPower: document.getElementById('unlock-modal-power'),
    unlockModalDesc: document.getElementById('unlock-modal-desc'),
    unlockModalPrice: document.getElementById('unlock-modal-price'),
    btnUnlockBuy: document.getElementById('btn-unlock-buy'),
    btnUnlockClose: document.getElementById('btn-unlock-close'),

    unlimitedModal: document.getElementById('unlimited-lives-modal'),
    btnUnlimitedConfirm: document.getElementById('btn-unlimited-confirm'),
    btnUnlimitedCancel: document.getElementById('btn-unlimited-cancel'),
    btnUnlimitedRestore: document.getElementById('btn-unlimited-restore'),

    downloadModal: document.getElementById('download-app-modal'),
    downloadModalChar: document.getElementById('download-modal-char'),
    btnStoreAndroid: document.getElementById('btn-store-android'),
    btnStoreIos: document.getElementById('btn-store-ios'),
    storeToast: document.getElementById('store-toast'),
    btnDownloadClose: document.getElementById('btn-download-close'),

    hammerHintBanner: document.getElementById('hammer-hint-banner'),
    btnValve: document.getElementById('btn-booster-valve'),
    btnHammer: document.getElementById('btn-booster-hammer'),
    btnShuffle: document.getElementById('btn-booster-shuffle'),
    countValve: document.getElementById('count-valve'),
    countHammer: document.getElementById('count-hammer'),
    countShuffle: document.getElementById('count-shuffle')
  };

  function init() {
    if (window.self !== window.top && els.selectTopbar) {
      els.selectTopbar.classList.add('hidden');
    }
    loadSave();
    syncLives();
    setInterval(syncLives, 1000);
    renderCharacterGrid();
    bindEvents();
    selectCharacterCard(save.character);
    showScreen('select');
    if (typeof StoreBilling !== 'undefined') {
      StoreBilling.init({ onEntitlements: applyStoreEntitlements });
    }
    if (typeof AdManager !== 'undefined') {
      AdManager.init();
    }
    initNativeBridge();
    dismissSplash();
  }

  function dismissSplash() {
    const splash = document.getElementById('app-splash');
    if (!splash) return;
    setTimeout(() => {
      splash.classList.add('fade-out');
      setTimeout(() => splash.remove(), 420);
    }, 750);
  }

  function showToast(msg, duration = 2600) {
    if (!els.appToast) return;
    els.appToast.textContent = msg;
    els.appToast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.appToast.classList.add('hidden');
    }, duration);
  }

  function applyStoreEntitlements(productIds = []) {
    let changed = false;
    productIds.forEach((pid) => {
      if (pid === 'unlimited_lives' && !save.unlimitedLives) {
        save.unlimitedLives = true;
        save.lives = MAX_LIVES;
        save.nextLifeAt = null;
        changed = true;
      } else {
        const charId = typeof StoreBilling !== 'undefined' ? StoreBilling.productIdToCharId(pid) : null;
        if (charId && Characters.META[charId] && !save.purchasedCharacters.includes(charId)) {
          save.purchasedCharacters.push(charId);
          changed = true;
        }
      }
    });
    if (changed) {
      persistSave();
      syncLives();
      renderCharacterGrid();
    }
    return changed;
  }

  function initNativeBridge() {
    const cap = window.Capacitor;
    if (!cap || !cap.Plugins) return;
    try {
      if (cap.Plugins.StatusBar) {
        cap.Plugins.StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
        cap.Plugins.StatusBar.setBackgroundColor({ color: '#0d1a30' }).catch(() => {});
        cap.Plugins.StatusBar.setStyle({ style: 'DARK' }).catch(() => {});
      }
      if (cap.Plugins.App && cap.Plugins.App.addListener) {
        cap.Plugins.App.addListener('backButton', () => {
          const openModal = document.querySelector('.modal-backdrop:not(.hidden)');
          if (openModal) {
            openModal.classList.add('hidden');
            return;
          }
          if (activeScreenName === 'game') {
            stopLevel();
            renderLevelMap();
            showScreen('map');
          } else if (activeScreenName === 'map') {
            renderCharacterGrid();
            showScreen('select');
          } else if (cap.Plugins.App.exitApp) {
            cap.Plugins.App.exitApp();
          }
        });
      }
    } catch (_) {}
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        save = { ...save, ...parsed };
        if (typeof save.lives !== 'number' || Number.isNaN(save.lives)) save.lives = MAX_LIVES;
        if (save.lives > MAX_LIVES) save.lives = MAX_LIVES;
        if (save.lives < 0) save.lives = 0;
        if (!Array.isArray(save.purchasedCharacters)) save.purchasedCharacters = [];
        save.unlimitedLives = Boolean(save.unlimitedLives);
        if (!save.boosters || typeof save.boosters !== 'object') {
          save.boosters = { valve: 3, hammer: 3, shuffle: 3 };
        } else {
          save.boosters = {
            valve: typeof save.boosters.valve === 'number' ? save.boosters.valve : 3,
            hammer: typeof save.boosters.hammer === 'number' ? save.boosters.hammer : 3,
            shuffle: typeof save.boosters.shuffle === 'number' ? save.boosters.shuffle : 3
          };
        }
      }
    } catch (_) {}
    if (WEB_DEMO_MAX_LEVEL && save.unlockedLevel > WEB_DEMO_MAX_LEVEL) {
      save.unlockedLevel = WEB_DEMO_MAX_LEVEL;
    }
    if (!isCharacterUnlocked(save.character)) {
      save.character = 'princess';
    }
  }

  function formatCountdown(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function syncLives() {
    if (save.unlimitedLives) {
      let changed = false;
      if (save.lives !== MAX_LIVES || save.nextLifeAt !== null) {
        save.lives = MAX_LIVES;
        save.nextLifeAt = null;
        changed = true;
      }
      if (changed) persistSave();

      els.mapLivesCount.textContent = '∞';
      els.gameLivesCount.textContent = '∞';
      els.mapLivesTimer.textContent = 'SINIRSIZ';
      els.mapLivesPill.classList.add('unlimited');
      els.gameLivesPill.classList.add('unlimited');
      els.btnBuyUnlimited.classList.add('hidden');

      if (!els.noLivesModal.classList.contains('hidden')) {
        els.noLivesModal.classList.add('hidden');
      }
      return;
    }

    els.mapLivesPill.classList.remove('unlimited');
    els.gameLivesPill.classList.remove('unlimited');
    els.btnBuyUnlimited.classList.remove('hidden');

    let changed = false;
    const now = Date.now();

    if (save.lives < MAX_LIVES) {
      if (!save.nextLifeAt) {
        save.nextLifeAt = now + LIFE_REGEN_MS;
        changed = true;
      }
      while (save.lives < MAX_LIVES && now >= save.nextLifeAt) {
        save.lives += 1;
        save.nextLifeAt += LIFE_REGEN_MS;
        changed = true;
      }
      if (save.lives >= MAX_LIVES) {
        save.lives = MAX_LIVES;
        save.nextLifeAt = null;
        changed = true;
      }
    } else if (save.nextLifeAt !== null) {
      save.nextLifeAt = null;
      changed = true;
    }

    if (changed) persistSave();

    // Update Lives UI
    els.mapLivesCount.textContent = save.lives;
    els.gameLivesCount.textContent = save.lives;

    if (save.lives >= MAX_LIVES || !save.nextLifeAt) {
      els.mapLivesTimer.textContent = 'TAM';
      els.noLivesTimerText.textContent = '00:00';
    } else {
      const rem = Math.max(0, save.nextLifeAt - now);
      const formatted = formatCountdown(rem);
      els.mapLivesTimer.textContent = formatted;
      els.noLivesTimerText.textContent = formatted;
    }

    if (save.lives > 0 && !els.noLivesModal.classList.contains('hidden')) {
      els.noLivesModal.classList.add('hidden');
    }
  }

  function consumeLife() {
    if (save.unlimitedLives) return;
    syncLives();
    if (save.lives <= 0) return;
    if (save.lives === MAX_LIVES) {
      save.nextLifeAt = Date.now() + LIFE_REGEN_MS;
    }
    save.lives -= 1;
    persistSave();
    syncLives();
  }

  function openNoLivesModal() {
    syncLives();
    SoundFX.invalid();
    els.noLivesModal.classList.remove('hidden');
  }

  function openUnlimitedModal() {
    SoundFX.click();
    els.unlimitedModal.classList.remove('hidden');
  }

  async function purchaseUnlimitedLives() {
    if (els.btnUnlimitedConfirm) els.btnUnlimitedConfirm.disabled = true;
    try {
      const res = typeof StoreBilling !== 'undefined'
        ? await StoreBilling.purchase('unlimited_lives')
        : { ok: true, mode: 'local_test' };

      if (!res || !res.ok) {
        if (res && !res.cancelled) {
          SoundFX.invalid();
          showToast(res.error || 'Satın alma tamamlanamadı.');
        }
        return;
      }

      save.unlimitedLives = true;
      save.lives = MAX_LIVES;
      save.nextLifeAt = null;
      persistSave();
      syncLives();
      SoundFX.win();
      els.unlimitedModal.classList.add('hidden');
      els.noLivesModal.classList.add('hidden');
      showToast('Sınırsız Can aktif edildi!');
    } finally {
      if (els.btnUnlimitedConfirm) els.btnUnlimitedConfirm.disabled = false;
    }
  }

  async function purchasePendingCharacter() {
    if (!pendingUnlockCharId) return;
    const charId = pendingUnlockCharId;
    const meta = Characters.META[charId];
    if (!meta) return;

    if (els.btnUnlockBuy) els.btnUnlockBuy.disabled = true;
    try {
      const productId = typeof StoreBilling !== 'undefined'
        ? StoreBilling.charIdToProductId(charId)
        : `char_${charId}`;
      const res = typeof StoreBilling !== 'undefined'
        ? await StoreBilling.purchase(productId)
        : { ok: true, mode: 'local_test' };

      if (!res || !res.ok) {
        if (res && !res.cancelled) {
          SoundFX.invalid();
          showToast(res.error || 'Satın alma tamamlanamadı.');
        }
        return;
      }

      if (!save.purchasedCharacters.includes(charId)) {
        save.purchasedCharacters.push(charId);
      }
      save.character = charId;
      persistSave();
      renderCharacterGrid();
      selectCharacterCard(charId);
      SoundFX.win();
      els.charUnlockModal.classList.add('hidden');
      showToast(`${meta.name} açıldı ve seçildi!`);
    } finally {
      if (els.btnUnlockBuy) els.btnUnlockBuy.disabled = false;
    }
  }

  async function handleRestorePurchases() {
    SoundFX.click();
    if (typeof StoreBilling === 'undefined') {
      showToast('Geri yükleme sadece mobil uygulamada kullanılabilir.');
      return;
    }
    showToast('Satın alımlar kontrol ediliyor...', 1800);
    const res = await StoreBilling.restorePurchases();
    if (!res || !res.ok) {
      SoundFX.invalid();
      showToast((res && res.error) || 'Geri yükleme başarısız oldu.');
      return;
    }
    const count = (res.restored || []).length;
    if (count > 0) {
      applyStoreEntitlements(res.restored);
      SoundFX.win();
      showToast(`${count} satın alım geri yüklendi!`);
    } else if (res.mode === 'local_test') {
      const localCount = save.purchasedCharacters.length + (save.unlimitedLives ? 1 : 0);
      showToast(localCount > 0 ? `${localCount} yerel kayıt doğrulandı.` : 'Geri yüklenecek satın alım bulunamadı.');
    } else {
      showToast('Geri yüklenecek satın alım bulunamadı.');
    }
  }

  function persistSave() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch (_) {}
  }

  function isCharacterUnlocked(charId) {
    const meta = Characters.META[charId];
    if (!meta) return false;
    if (meta.unlockType === 'free') return true;
    if (meta.unlockType === 'level') return save.unlockedLevel >= meta.unlockLevel;
    if (meta.unlockType === 'paid') return save.purchasedCharacters.includes(charId);
    return false;
  }

  function padlockIconSvg() {
    return `
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="4" y="11" width="16" height="10" rx="2.5"></rect>
        <path d="M8 11V7a4 4 0 0 1 8 0v4"></path>
      </svg>
    `;
  }

  function renderCharacterGrid() {
    els.charGrid.innerHTML = '';
    let unlockedCount = 0;

    Characters.LIST.forEach((charId) => {
      const meta = Characters.META[charId];
      const unlocked = isCharacterUnlocked(charId);
      if (unlocked) unlockedCount++;
      const isPaid = meta.unlockType === 'paid';

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'char-card';
      card.dataset.char = charId;

      if (!unlocked) {
        card.classList.add('locked');
        if (isPaid) card.classList.add('is-paid');
      } else if (save.character === charId) {
        card.classList.add('selected');
      }

      const bottomHtml = unlocked
        ? `<div class="char-tag">${meta.tag}</div>`
        : isPaid
          ? `<div class="char-unlock-pill paid">★ ${meta.priceLabel}</div>`
          : `<div class="char-unlock-pill level">Seviye ${meta.unlockLevel}</div>`;

      const cornerHtml = unlocked
        ? `<div class="selected-check">✓</div>`
        : `<div class="lock-corner">${padlockIconSvg()}</div>`;

      card.innerHTML = `
        <div class="char-glow"></div>
        <div class="char-preview">${Characters.render(charId, 'calm')}</div>
        <div class="char-name">${meta.name}</div>
        ${bottomHtml}
        ${cornerHtml}
      `;

      card.addEventListener('click', () => {
        if (unlocked) {
          SoundFX.click();
          selectCharacterCard(charId);
        } else {
          SoundFX.invalid();
          openCharUnlockModal(charId);
        }
      });

      els.charGrid.appendChild(card);
    });

    if (els.charCounterPill) {
      els.charCounterPill.textContent = `${unlockedCount} / ${Characters.LIST.length} Kahraman Açık`;
    }
    updateSelectedPowerStrip();
  }

  function getActivePower() {
    const meta = Characters.META[save.character];
    return (meta && meta.power) || {};
  }

  function updateSelectedPowerStrip() {
    const power = getActivePower();
    if (els.selectedPowerTitle) els.selectedPowerTitle.textContent = power.title || '';
    if (els.selectedPowerDesc) els.selectedPowerDesc.textContent = power.desc || '';
  }

  function openCharUnlockModal(charId) {
    const meta = Characters.META[charId];
    if (!meta) return;
    pendingUnlockCharId = charId;

    els.unlockModalChar.innerHTML = Characters.render(charId, 'calm');
    els.unlockModalTitle.textContent = meta.name;
    if (els.unlockModalPower && meta.power) {
      els.unlockModalPower.textContent = `✦ ${meta.power.title}: ${meta.power.desc}`;
    }

    if (meta.unlockType === 'paid') {
      const pid = typeof StoreBilling !== 'undefined' ? StoreBilling.charIdToProductId(charId) : `char_${charId}`;
      const priceText = typeof StoreBilling !== 'undefined' ? StoreBilling.getPrice(pid, meta.priceLabel) : meta.priceLabel;
      els.unlockModalBadge.textContent = 'PREMİUM KARAKTER';
      els.unlockModalBadge.classList.add('is-paid');
      els.unlockModalPrice.textContent = priceText;
      els.unlockModalPrice.classList.remove('hidden');
      els.unlockModalDesc.textContent = 'Bu özel kahramanı tek seferlik satın alımla kalıcı olarak aç!';
      if (els.btnUnlockBuy) {
        els.btnUnlockBuy.textContent = `Satın Al — ${priceText}`;
        els.btnUnlockBuy.classList.remove('hidden');
      }
      els.btnUnlockClose.textContent = 'Vazgeç';
      els.btnUnlockClose.className = 'btn-secondary btn-full';
    } else {
      els.unlockModalBadge.textContent = 'SEVİYE KİLİDİ';
      els.unlockModalBadge.classList.remove('is-paid');
      els.unlockModalPrice.classList.add('hidden');
      els.unlockModalDesc.textContent = `Bu karakteri açmak için Seviye ${meta.unlockLevel}'e ulaşmalısın! (Mevcut seviyen: ${save.unlockedLevel})`;
      if (els.btnUnlockBuy) els.btnUnlockBuy.classList.add('hidden');
      els.btnUnlockClose.textContent = 'Tamam';
      els.btnUnlockClose.className = 'btn-primary btn-full';
    }

    els.charUnlockModal.classList.remove('hidden');
  }

  function selectCharacterCard(charId) {
    if (!isCharacterUnlocked(charId)) return;
    save.character = charId;
    persistSave();
    els.charGrid.querySelectorAll('.char-card').forEach((card) => {
      card.classList.toggle('selected', card.dataset.char === charId);
    });
    updateSelectedPowerStrip();
  }

  function bindEvents() {
    els.btnStart.addEventListener('click', () => {
      SoundFX.click();
      renderLevelMap();
      showScreen('map');
    });

    els.btnChangeChar.addEventListener('click', () => {
      SoundFX.click();
      renderCharacterGrid();
      showScreen('select');
    });

    const toggleSound = () => {
      const on = SoundFX.toggle();
      const icon = on ? '🔊' : '🔇';
      if (els.btnSelectSound) els.btnSelectSound.textContent = icon;
      els.btnMapSound.textContent = icon;
      els.btnGameSound.textContent = icon;
    };
    if (els.btnSelectSound) els.btnSelectSound.addEventListener('click', toggleSound);
    if (els.btnRestorePurchases) els.btnRestorePurchases.addEventListener('click', handleRestorePurchases);
    if (els.btnUnlimitedRestore) els.btnUnlimitedRestore.addEventListener('click', handleRestorePurchases);
    if (els.btnUnlockBuy) els.btnUnlockBuy.addEventListener('click', purchasePendingCharacter);
    if (els.btnMapMusic) {
      els.btnMapMusic.addEventListener('click', () => {
        const on = SoundFX.toggleMusic();
        els.btnMapMusic.textContent = on ? '♪' : '♪✕';
        els.btnMapMusic.style.opacity = on ? '1' : '0.45';
      });
    }
    els.btnMapSound.addEventListener('click', toggleSound);
    els.btnGameSound.addEventListener('click', toggleSound);

    els.btnBackMap.addEventListener('click', () => {
      SoundFX.click();
      stopLevel();
      renderLevelMap();
      showScreen('map');
    });

    els.btnRestart.addEventListener('click', () => {
      SoundFX.click();
      if (currentLevel) startLevel(currentLevel.id);
    });

    els.btnModalMap.addEventListener('click', () => {
      SoundFX.click();
      els.resultModal.classList.add('hidden');
      renderLevelMap();
      showScreen('map');
    });

    els.btnModalRetry.addEventListener('click', () => {
      SoundFX.click();
      els.resultModal.classList.add('hidden');
      if (currentLevel) startLevel(currentLevel.id);
    });

    els.btnModalNext.addEventListener('click', () => {
      SoundFX.click();
      els.resultModal.classList.add('hidden');
      const nextId = currentLevel.id + 1;
      if (WEB_DEMO_MAX_LEVEL && nextId > WEB_DEMO_MAX_LEVEL) {
        openDownloadModal();
      } else if (nextId <= LEVELS.length) {
        startLevel(nextId);
      } else {
        renderLevelMap();
        showScreen('map');
      }
    });

    if (els.btnWebBack) {
      els.btnWebBack.addEventListener('click', () => {
        SoundFX.click();
        if (window.history.length > 1 && document.referrer) {
          window.history.back();
        } else {
          window.location.href = 'index.html?entered=1';
        }
      });
    }

    if (els.btnStoreAndroid) {
      els.btnStoreAndroid.addEventListener('click', () => {
        SoundFX.click();
        if (els.storeToast) els.storeToast.classList.remove('hidden');
      });
    }

    if (els.btnStoreIos) {
      els.btnStoreIos.addEventListener('click', () => {
        SoundFX.click();
        if (els.storeToast) els.storeToast.classList.remove('hidden');
      });
    }

    if (els.btnDownloadClose) {
      els.btnDownloadClose.addEventListener('click', () => {
        SoundFX.click();
        els.downloadModal.classList.add('hidden');
        renderLevelMap();
        showScreen('map');
      });
    }

    els.btnNoLivesOk.addEventListener('click', () => {
      SoundFX.click();
      els.noLivesModal.classList.add('hidden');
      renderLevelMap();
      showScreen('map');
    });

    els.btnUnlockClose.addEventListener('click', () => {
      SoundFX.click();
      els.charUnlockModal.classList.add('hidden');
    });

    els.btnBuyUnlimited.addEventListener('click', openUnlimitedModal);

    if (els.btnNoLivesAd) {
      els.btnNoLivesAd.addEventListener('click', watchAdForLife);
    }
    if (els.btnModalRevive) {
      els.btnModalRevive.addEventListener('click', watchAdToRevive);
    }

    els.btnNoLivesBuy.addEventListener('click', () => {
      els.noLivesModal.classList.add('hidden');
      openUnlimitedModal();
    });

    els.gameLivesPill.addEventListener('click', () => {
      if (!save.unlimitedLives) openUnlimitedModal();
    });

    els.btnUnlimitedCancel.addEventListener('click', () => {
      SoundFX.click();
      els.unlimitedModal.classList.add('hidden');
    });

    els.btnUnlimitedConfirm.addEventListener('click', purchaseUnlimitedLives);

    if (els.btnValve) {
      els.btnValve.addEventListener('click', () => {
        if (!running || adBusy) return;
        setHammerActive(false);
        if (save.boosters.valve <= 0) {
          watchAdForBooster('valve', 'Vana');
          return;
        }
        save.boosters.valve -= 1;
        persistSave();
        waterLevel = Math.max(6, waterLevel - 30);
        updateWaterUI();
        SoundFX.waterDrain();
        spawnFloatText('-30% SU! VANA');
        triggerHappyReaction('Vana açıldı! Su hızla iniyor!');
        updateBoosterUI();
      });
    }

    if (els.btnHammer) {
      els.btnHammer.addEventListener('click', () => {
        if (!running || adBusy || !isMatch3Active) {
          SoundFX.invalid();
          return;
        }
        if (hammerActive) {
          SoundFX.click();
          setHammerActive(false);
          return;
        }
        if (save.boosters.hammer <= 0) {
          watchAdForBooster('hammer', 'Çekiç');
          return;
        }
        SoundFX.click();
        setHammerActive(true);
      });
    }

    if (els.btnShuffle) {
      els.btnShuffle.addEventListener('click', () => {
        if (!running || adBusy || !isMatch3Active) {
          SoundFX.invalid();
          return;
        }
        setHammerActive(false);
        if (save.boosters.shuffle <= 0) {
          watchAdForBooster('shuffle', 'Karıştır');
          return;
        }
        if (Match3Engine.shuffleBoard()) {
          save.boosters.shuffle -= 1;
          persistSave();
          spawnFloatText('TAHTA KARIŞTIRILDI!');
          updateBoosterUI();
        }
      });
    }
  }

  function showScreen(name) {
    activeScreenName = name;
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle('active', key === name);
    });
  }

  function triggerScreenShake() {
    els.app.classList.remove('screen-shake');
    void els.app.offsetWidth;
    els.app.classList.add('screen-shake');
  }

  function openDownloadModal() {
    if (els.downloadModalChar) {
      els.downloadModalChar.innerHTML = Characters.render(save.character, 'happy');
    }
    if (els.storeToast) els.storeToast.classList.add('hidden');
    SoundFX.click();
    if (els.downloadModal) els.downloadModal.classList.remove('hidden');
  }

  /* ==================== LEVEL MAP (50 LEVELS / 5 CHAPTERS) ==================== */
  function renderLevelMap() {
    syncLives();
    els.mapCharMini.innerHTML = Characters.render(save.character, 'happy');
    const total = Object.values(save.stars).reduce((a, b) => a + b, 0);
    els.totalStars.textContent = total;

    els.levelGrid.innerHTML = '';
    let currentTileEl = null;
    let lastChapterId = null;

    LEVELS.forEach((lvl) => {
      if (lvl.chapterId !== lastChapterId) {
        lastChapterId = lvl.chapterId;
        const ch = CHAPTERS.find((c) => c.id === lvl.chapterId);
        if (ch) {
          const div = document.createElement('div');
          div.className = 'chapter-divider';
          div.textContent = ch.title;
          els.levelGrid.appendChild(div);
        }
      }

      const isAppOnly = Boolean(WEB_DEMO_MAX_LEVEL && lvl.id > WEB_DEMO_MAX_LEVEL);
      const unlocked = !isAppOnly && lvl.id <= save.unlockedLevel;
      const earned = save.stars[lvl.id] || 0;
      const isCurrent = !isAppOnly && lvl.id === Math.min(save.unlockedLevel, WEB_DEMO_MAX_LEVEL || LEVELS.length);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-tile';
      if (isAppOnly) {
        btn.classList.add('app-locked');
      } else if (!unlocked) {
        btn.classList.add('locked');
      }
      if (isCurrent) {
        btn.classList.add('current');
        currentTileEl = btn;
      }
      if (lvl.type === 'boss') btn.classList.add('boss');

      const typeLabel = lvl.type === 'match3' ? '◆ Eşleştir' : lvl.type === 'pin' ? '⚙ Demir Çek' : '♛ BOSS';
      let starHtml = '';
      for (let i = 1; i <= 3; i++) {
        starHtml += `<span class="${i <= earned ? '' : 'dim'}">★</span>`;
      }

      btn.innerHTML = `
        <div class="level-top-row">
          <span class="level-num">${unlocked || isAppOnly ? `Seviye ${lvl.id}` : `Kilitli ${lvl.id}`}</span>
          <span class="level-type-badge">${typeLabel}</span>
        </div>
        <div class="level-name">${lvl.name}</div>
        ${isAppOnly ? '<div class="level-app-pill">Uygulamada Aç</div>' : `<div class="level-stars">${starHtml}</div>`}
      `;

      if (isAppOnly) {
        btn.addEventListener('click', () => {
          openDownloadModal();
        });
      } else if (unlocked) {
        btn.addEventListener('click', () => {
          SoundFX.click();
          startLevel(lvl.id);
        });
      }
      els.levelGrid.appendChild(btn);
    });

    if (currentTileEl) {
      setTimeout(() => currentTileEl.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
    }
  }

  /* ==================== GAMEPLAY LIFECYCLE ==================== */
  function startLevel(levelId) {
    if (WEB_DEMO_MAX_LEVEL && levelId > WEB_DEMO_MAX_LEVEL) {
      openDownloadModal();
      return;
    }
    syncLives();
    if (!save.unlimitedLives && save.lives <= 0) {
      openNoLivesModal();
      return;
    }

    stopLevel();
    currentLevel = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    const power = getActivePower();
    bossStage = 1;
    revivedThisAttempt = false;
    waterLevel = Math.max(6, currentLevel.waterStart + (power.startWaterDelta || 0));
    visualWaterLevel = waterLevel;
    lastWaterPct = -1;
    lastWaterDanger = null;
    drainProgress = 0;
    currentMood = 'calm';
    moodLockUntil = 0;

    // Reset Rescue Stage & Character Actor Position
    els.resultModal.classList.add('hidden');
    els.stageBanner.classList.add('hidden');
    els.escapeDoor.classList.remove('open');
    els.charActor.classList.remove('escaping', 'entered-door');
    els.waterLayer.classList.remove('water-smooth');
    els.rescueStage.className = `rescue-stage theme-${currentLevel.theme || 'dungeon'}`;
    els.hudTitle.textContent = `Seviye ${currentLevel.id} • ${currentLevel.name}`;
    els.hudSub.textContent = currentLevel.subtitle;
    if (els.hudPowerText) els.hudPowerText.textContent = power.title || '';

    updateCharacterVisual('calm', true);
    updateWaterUI(true);
    updateDrainUI();
    showScreen('game');

    if (currentLevel.type === 'match3' || currentLevel.type === 'boss') {
      activateMatch3Mode();
    } else {
      activatePinMode(currentLevel.pinPuzzleId);
    }

    showSpeech(Characters.getLine(save.character, 'calm'));
    running = true;
    SoundFX.startMusic(waterLevel >= 70 ? 'danger' : 'normal');
    lastTs = performance.now();
    rafId = requestAnimationFrame(gameLoop);
  }

  function stopLevel() {
    running = false;
    hammerActive = false;
    SoundFX.stopMusic();
    if (els.hammerHintBanner) els.hammerHintBanner.classList.add('hidden');
    cancelAnimationFrame(rafId);
    clearTimeout(speechTimer);
    victoryTimers.forEach((t) => clearTimeout(t));
    victoryTimers = [];
    Match3Engine.stop();
    PinPuzzleEngine.stop();
  }

  function updateBoosterUI() {
    if (!els.countValve) return;

    const valveEmpty = save.boosters.valve <= 0;
    els.countValve.textContent = valveEmpty ? '🎬+1' : save.boosters.valve;
    els.btnValve.classList.toggle('ad-refill', valveEmpty);
    els.btnValve.classList.remove('disabled');

    const hammerEmpty = save.boosters.hammer <= 0;
    els.countHammer.textContent = isMatch3Active && hammerEmpty ? '🎬+1' : save.boosters.hammer;
    els.btnHammer.classList.toggle('ad-refill', isMatch3Active && hammerEmpty);
    els.btnHammer.classList.toggle('disabled', !isMatch3Active);

    const shuffleEmpty = save.boosters.shuffle <= 0;
    els.countShuffle.textContent = isMatch3Active && shuffleEmpty ? '🎬+1' : save.boosters.shuffle;
    els.btnShuffle.classList.toggle('ad-refill', isMatch3Active && shuffleEmpty);
    els.btnShuffle.classList.toggle('disabled', !isMatch3Active);

    els.btnHammer.classList.toggle('active', hammerActive);
    if (els.hammerHintBanner) els.hammerHintBanner.classList.toggle('hidden', !hammerActive);
  }

  function pauseLevelForAd() {
    running = false;
    cancelAnimationFrame(rafId);
    SoundFX.stopMusic();
    hammerActive = false;
    if (els.hammerHintBanner) els.hammerHintBanner.classList.add('hidden');
  }

  function resumeLevelAfterAd() {
    if (!currentLevel || activeScreenName !== 'game') return;
    if (!els.resultModal.classList.contains('hidden')) return;
    running = true;
    SoundFX.startMusic(waterLevel >= 70 ? 'danger' : 'normal');
    lastTs = performance.now();
    rafId = requestAnimationFrame(gameLoop);
  }

  async function watchAdForBooster(key, label) {
    if (adBusy || !running || typeof AdManager === 'undefined') return;
    adBusy = true;
    pauseLevelForAd();
    SoundFX.click();

    const res = await AdManager.showRewarded({ rewardLabel: `+1 ${label}` });
    if (res && res.rewarded) {
      save.boosters[key] = Math.min(9, (save.boosters[key] || 0) + 1);
      persistSave();
      updateBoosterUI();
      SoundFX.win();
      spawnFloatText(`+1 ${label.toUpperCase()}!`);
      showToast(`🎬 +1 ${label} kazandın!`);
    } else if (res && !res.cancelled) {
      SoundFX.invalid();
      showToast(res.error || 'Reklam yüklenemedi, tekrar dene.');
    }

    adBusy = false;
    resumeLevelAfterAd();
  }

  async function watchAdForLife() {
    if (adBusy || typeof AdManager === 'undefined') return;
    adBusy = true;
    SoundFX.click();

    const res = await AdManager.showRewarded({ rewardLabel: '+1 Can' });
    if (res && res.rewarded) {
      if (!save.unlimitedLives && save.lives < MAX_LIVES) {
        save.lives += 1;
        if (save.lives >= MAX_LIVES) save.nextLifeAt = null;
        persistSave();
      }
      syncLives();
      els.noLivesModal.classList.add('hidden');
      SoundFX.win();
      showToast('🎬 +1 Can kazandın! Hemen oynayabilirsin.');
    } else if (res && !res.cancelled) {
      SoundFX.invalid();
      showToast(res.error || 'Reklam şu an hazır değil.');
    }

    adBusy = false;
  }

  async function watchAdToRevive() {
    if (adBusy || !currentLevel || revivedThisAttempt || typeof AdManager === 'undefined') return;
    adBusy = true;
    SoundFX.click();

    const label = isMatch3Active ? 'Suyu %40 Boşalt & Devam Et' : 'Odayı Sıfırla & Devam Et';
    const res = await AdManager.showRewarded({ rewardLabel: label });
    if (res && res.rewarded) {
      revivedThisAttempt = true;
      if (!save.unlimitedLives && save.lives < MAX_LIVES) {
        save.lives += 1;
        if (save.lives >= MAX_LIVES) save.nextLifeAt = null;
        persistSave();
        syncLives();
      }

      els.resultModal.classList.add('hidden');
      els.waterLayer.classList.remove('water-smooth');
      waterLevel = isMatch3Active
        ? Math.max(15, waterLevel - 40)
        : Math.min(35, Math.max(15, waterLevel - 40));

      updateWaterUI(true);
      updateCharacterVisual('happy', true);
      showSpeech('Sular çekildi, devam ediyoruz!');
      spawnFloatText('-40% SU! DEVAM!');
      SoundFX.waterDrain();

      if (isMatch3Active) {
        Match3Engine.resume();
      } else {
        activatePinMode(currentLevel.pinPuzzleId);
      }

      running = true;
      SoundFX.startMusic(waterLevel >= 70 ? 'danger' : 'normal');
      lastTs = performance.now();
      rafId = requestAnimationFrame(gameLoop);
      updateBoosterUI();
    } else if (res && !res.cancelled) {
      SoundFX.invalid();
      showToast(res.error || 'Reklam şu an hazır değil.');
    }

    adBusy = false;
  }

  function setHammerActive(flag) {
    hammerActive = Boolean(flag) && isMatch3Active && running;
    Match3Engine.setHammerMode(hammerActive);
    updateBoosterUI();
  }

  function activateMatch3Mode() {
    isMatch3Active = true;
    hammerActive = false;
    els.match3ProgressWrap.classList.remove('hidden');
    els.match3Container.classList.remove('hidden');
    els.pinInfoBar.classList.add('hidden');
    els.pinContainer.classList.add('hidden');

    Match3Engine.init(els.match3Board, currentLevel, {
      onMatch: handleMatch3Result,
      onHammerUsed: () => {
        if (save.boosters.hammer > 0) save.boosters.hammer -= 1;
        hammerActive = false;
        persistSave();
        updateBoosterUI();
        triggerScreenShake();
        spawnFloatText('ÇEKİÇ DARBESİ!');
      }
    }, getActivePower());
    updateBoosterUI();
  }

  function activatePinMode(puzzleId) {
    isMatch3Active = false;
    hammerActive = false;
    els.match3ProgressWrap.classList.add('hidden');
    els.match3Container.classList.add('hidden');
    els.pinInfoBar.classList.remove('hidden');
    els.pinContainer.classList.remove('hidden');

    PinPuzzleEngine.init(els.pinContainer, puzzleId, {
      onHint: (txt) => { els.pinInfoText.textContent = txt; },
      onGoodStep: (waterDrop, msg) => {
        waterLevel = Math.max(8, waterLevel - waterDrop);
        updateWaterUI();
        triggerHappyReaction(msg);
        spawnFloatText(`-${waterDrop}% SU`);
      },
      onWin: () => handleVictory(),
      onFail: (reason) => handleDefeat(reason)
    });
    updateBoosterUI();
  }

  function handleMatch3Result({ clearedCount, combo, isBig }) {
    if (!running) return;
    const power = getActivePower();
    const comboExtra = (combo >= 2 || clearedCount >= 4) ? (power.comboBonus || 0) : 0;
    const bonusMult = 1 + (combo - 1) * 0.35 + (isBig ? 0.35 : 0) + comboExtra;
    const drainGain = clearedCount * currentLevel.drainPerGem * bonusMult * (power.drainMult || 1);
    const waterDrop = clearedCount * currentLevel.waterDropPerGem * bonusMult * (power.waterDropMult || 1);

    drainProgress = Math.min(currentLevel.targetDrain, drainProgress + drainGain);
    waterLevel = Math.max(6, waterLevel - waterDrop);

    updateDrainUI();
    updateWaterUI();

    if (isBig) {
      triggerScreenShake();
      spawnFloatText('POMPA PATLAMASI!');
      triggerHappyReaction();
    } else if (combo >= 2) {
      spawnFloatText(`KOMBO x${combo}!`);
      triggerHappyReaction();
    } else if (clearedCount >= 4) {
      spawnFloatText(`-${Math.round(waterDrop)}% SU`);
      triggerHappyReaction();
    }

    if (drainProgress >= currentLevel.targetDrain) {
      if (currentLevel.type === 'boss' && bossStage === 1) {
        transitionToBossStage2();
      } else {
        handleVictory();
      }
    }
  }

  function transitionToBossStage2() {
    bossStage = 2;
    running = false;
    cancelAnimationFrame(rafId);
    Match3Engine.stop();
    SoundFX.win();

    els.stageBanner.classList.remove('hidden');
    const t = setTimeout(() => {
      els.stageBanner.classList.add('hidden');
      els.waterLayer.classList.remove('water-smooth');
      waterLevel = Math.max(18, Math.min(waterLevel, 32));
      updateWaterUI(true);
      els.hudSub.textContent = 'Aşama 2: Lavı söndür, suyu boşalt, kapıyı aç!';
      activatePinMode(currentLevel.pinPuzzleId);
      running = true;
      lastTs = performance.now();
      rafId = requestAnimationFrame(gameLoop);
    }, 1650);
    victoryTimers.push(t);
  }

  /* ==================== WATER LOOP & REACTIONS ==================== */
  function gameLoop(ts) {
    if (!running) return;
    const dt = Math.min(0.1, (ts - lastTs) / 1000);
    lastTs = ts;

    const power = getActivePower();
    let speed = currentLevel.waterSpeed * (power.waterSpeedMult || 1);
    if (!isMatch3Active && power.pinSlowMult) speed *= power.pinSlowMult;

    waterLevel += speed * dt;
    if (waterLevel >= 100) {
      waterLevel = 100;
      updateWaterUI(true);
      handleDefeat('Sular çok yükseldi! Biraz daha hızlı hamle yap.');
      return;
    }

    const diff = waterLevel - visualWaterLevel;
    if (Math.abs(diff) < 0.08) visualWaterLevel = waterLevel;
    else visualWaterLevel += diff * Math.min(1, dt * 11);

    updateWaterUI(false);
    updateAutoMood(ts);
    rafId = requestAnimationFrame(gameLoop);
  }

  function updateWaterUI(snap = false) {
    if (snap) visualWaterLevel = waterLevel;
    const clamped = Math.min(96, Math.max(6, visualWaterLevel));
    els.waterLayer.style.transform = `translate3d(0, ${(100 - clamped).toFixed(2)}%, 0)`;

    const pct = Math.round(waterLevel);
    if (pct !== lastWaterPct) {
      lastWaterPct = pct;
      els.waterPercentText.textContent = `${pct}%`;
    }

    const isDanger = waterLevel >= 70;
    if (isDanger !== lastWaterDanger) {
      lastWaterDanger = isDanger;
      els.dangerVignette.classList.toggle('active', isDanger);
      els.waterMeterPill.classList.toggle('danger', isDanger);
      if (running) SoundFX.setMusicIntensity(isDanger ? 'danger' : 'normal');
    }
  }

  function updateDrainUI() {
    if (!currentLevel || !currentLevel.targetDrain) return;
    const pct = Math.min(100, Math.round((drainProgress / currentLevel.targetDrain) * 100));
    els.drainProgressFill.style.width = `${pct}%`;
    els.drainProgressText.textContent = `${pct}%`;
  }

  function updateAutoMood(now) {
    if (now < moodLockUntil) return;
    let nextMood = 'calm';
    if (waterLevel >= 72) nextMood = 'panic';
    else if (waterLevel >= 42) nextMood = 'worried';

    if (nextMood !== currentMood) {
      updateCharacterVisual(nextMood);
      showSpeech(Characters.getLine(save.character, nextMood));
    }
  }

  function triggerHappyReaction(customText = null) {
    moodLockUntil = performance.now() + 1150;
    updateCharacterVisual('happy');
    showSpeech(customText || Characters.getLine(save.character, 'happy'));
  }

  function updateCharacterVisual(mood, force = false) {
    if (!force && currentMood === mood) return;
    currentMood = mood;
    els.stageChar.innerHTML = Characters.render(save.character, mood);
  }

  function showSpeech(text) {
    els.speechBubble.textContent = text;
    els.speechBubble.classList.add('show');
    clearTimeout(speechTimer);
    speechTimer = setTimeout(() => {
      els.speechBubble.classList.remove('show');
    }, 2200);
  }

  function spawnFloatText(text) {
    const node = document.createElement('div');
    node.className = 'float-text';
    node.textContent = text;
    els.stageFx.appendChild(node);
    setTimeout(() => node.remove(), 950);
  }

  /* ==================== VICTORY (CHARACTER RUNS TO OPEN DOOR!) ==================== */
  function handleVictory() {
    stopLevel();
    SoundFX.win();

    // Calculate stars BEFORE draining water
    let stars = 1;
    if (waterLevel < 40) stars = 3;
    else if (waterLevel < 75) stars = 2;

    // Save progress immediately
    const prevUnlocked = save.unlockedLevel;
    const prev = save.stars[currentLevel.id] || 0;
    if (stars > prev) save.stars[currentLevel.id] = stars;
    const maxAllowedLevel = WEB_DEMO_MAX_LEVEL || LEVELS.length;
    if (currentLevel.id >= save.unlockedLevel && currentLevel.id < maxAllowedLevel) {
      save.unlockedLevel = currentLevel.id + 1;
    }

    // Grant +1 to the lowest-count booster (max 9) as a victory reward
    const boosterOrder = ['valve', 'hammer', 'shuffle'];
    const boosterLabels = { valve: 'Vana', hammer: 'Çekiç', shuffle: 'Karıştır' };
    let rewardKey = boosterOrder[0];
    boosterOrder.forEach((k) => {
      if (save.boosters[k] < save.boosters[rewardKey]) rewardKey = k;
    });
    let rewardText = '';
    if (save.boosters[rewardKey] < 9) {
      save.boosters[rewardKey] += 1;
      rewardText = ` Ödül: +1 ${boosterLabels[rewardKey]}!`;
    }

    persistSave();

    const newlyUnlocked = Characters.LIST.find((id) => {
      const m = Characters.META[id];
      return m.unlockType === 'level' && m.unlockLevel === save.unlockedLevel && prevUnlocked < save.unlockedLevel;
    });

    // Step 1: Drain water + Swing Escape Door Open + Character Celebrates
    els.escapeDoor.classList.add('open');
    els.waterLayer.classList.add('water-smooth');
    waterLevel = 6;
    updateWaterUI(true);
    updateCharacterVisual('rescued', true);
    showSpeech('Kapı açıldı! Kurtuldum!');
    spawnFloatText('KURTULDU!');

    // Step 2: Character leaps off pedestal & runs toward the glowing open door!
    victoryTimers.push(setTimeout(() => {
      els.speechBubble.classList.remove('show');
      els.charActor.classList.add('escaping');
    }, 320));

    // Step 3: Character steps inside the glowing doorway and vanishes into the light
    victoryTimers.push(setTimeout(() => {
      els.charActor.classList.remove('escaping');
      els.charActor.classList.add('entered-door');
    }, 1150));

    // Step 4: Show Victory Modal with stars & confetti
    victoryTimers.push(setTimeout(() => {
      let msg = currentLevel.id === LEVELS.length
        ? 'Tüm 50 bölümü tamamlayıp büyük kahraman oldun!'
        : `${Characters.META[save.character].name} kapıdan güvenle çıktı!`;
      if (newlyUnlocked) {
        msg += ` Yeni karakter açıldı: ${Characters.META[newlyUnlocked].name}!`;
      }
      if (rewardText) msg += rewardText;
      showResultModal(true, stars, msg);
    }, 1680));
  }

  function handleDefeat(reason) {
    stopLevel();
    consumeLife();
    SoundFX.lose();
    triggerScreenShake();
    updateCharacterVisual('panic', true);
    victoryTimers.push(setTimeout(() => {
      showResultModal(false, 0, reason);
    }, 480));
  }

  function showResultModal(isWin, stars, desc) {
    els.modalTitle.textContent = isWin ? 'Kurtardın!' : 'Eyvah, Su Doldu!';
    els.modalDesc.textContent = desc;
    els.modalChar.innerHTML = Characters.render(save.character, isWin ? 'rescued' : 'panic');

    if (isWin) {
      els.modalLifeNote.classList.add('hidden');
      els.modalLifeNote.classList.remove('unlimited');
    } else {
      els.modalLifeNote.classList.remove('hidden');
      if (save.unlimitedLives) {
        els.modalLifeNote.classList.add('unlimited');
        els.modalLifeNote.textContent = '♥ ∞ Sınırsız Can — Can Gitmedi!';
      } else {
        els.modalLifeNote.classList.remove('unlimited');
        els.modalLifeNote.textContent = `♥ -1 Can (Kalan: ${save.lives}/${MAX_LIVES})`;
      }
    }

    const starNodes = els.modalStars.querySelectorAll('.star');
    starNodes.forEach((s, i) => {
      s.classList.toggle('earned', isWin && i < stars);
    });

    if (els.btnModalRevive) {
      const canRevive = !isWin && !revivedThisAttempt && Boolean(currentLevel);
      els.btnModalRevive.classList.toggle('hidden', !canRevive);
      els.btnModalRevive.textContent = isMatch3Active
        ? '🎬 Reklam İzle → Suyu %40 Boşalt & Devam Et'
        : '🎬 Reklam İzle → Odayı Sıfırla & Devam Et';
    }

    els.btnModalNext.classList.toggle('hidden', !isWin);
    if (isWin && WEB_DEMO_MAX_LEVEL && currentLevel.id >= WEB_DEMO_MAX_LEVEL) {
      els.btnModalNext.textContent = 'Uygulamayı İndir (4–50) ➜';
    } else {
      els.btnModalNext.textContent = currentLevel.id === LEVELS.length ? 'Haritaya Dön ➜' : 'Sonraki Seviye ➜';
    }

    els.modalConfetti.innerHTML = '';
    if (isWin) {
      const colors = ['#fde047', '#38bdf8', '#fb7185', '#4ade80', '#c084fc'];
      for (let i = 0; i < 32; i++) {
        const p = document.createElement('span');
        p.className = 'confetti-piece';
        p.style.left = `${Math.random() * 100}%`;
        p.style.background = colors[i % colors.length];
        p.style.animationDelay = `${Math.random() * 0.45}s`;
        els.modalConfetti.appendChild(p);
      }
    }

    els.resultModal.classList.remove('hidden');
  }

  return { init };
})();

window.addEventListener('DOMContentLoaded', Game.init);
