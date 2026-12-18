/* =========================================================
   Save Me: Rising Tide — Google AdMob Rewarded Video Bridge
   Uses @capacitor-community/admob inside Capacitor Android
   and gracefully falls back to an interactive preview modal
   when running in browser/desktop previews.
   ========================================================= */

const AdManager = (() => {
  const CONFIG = {
    // Google Play yayını öncesi TESTING_MODE: false yapıp kendi AdMob Ödüllü Reklam Birimi ID'ni yaz
    TESTING_MODE: true,
    ANDROID_REWARDED_AD_UNIT_ID: 'ca-app-pub-3940256099942544/5224354917'
  };

  let initialized = false;
  let isLoaded = false;
  let loadingPromise = null;
  let busy = false;

  function getAdMob() {
    if (
      typeof window !== 'undefined' &&
      window.Capacitor &&
      window.Capacitor.Plugins &&
      window.Capacitor.Plugins.AdMob
    ) {
      return window.Capacitor.Plugins.AdMob;
    }
    return null;
  }

  function isNative() {
    return Boolean(getAdMob());
  }

  async function init() {
    if (initialized) return;
    initialized = true;
    const admob = getAdMob();
    if (!admob) return;
    try {
      await admob.initialize({ initializeForTesting: CONFIG.TESTING_MODE });
      preloadRewarded();
    } catch (e) {
      console.warn('AdMob init error:', e);
    }
  }

  function preloadRewarded() {
    const admob = getAdMob();
    if (!admob) return Promise.resolve(false);
    if (isLoaded) return Promise.resolve(true);
    if (loadingPromise) return loadingPromise;

    loadingPromise = admob
      .prepareRewardVideoAd({
        adId: CONFIG.ANDROID_REWARDED_AD_UNIT_ID,
        isTesting: CONFIG.TESTING_MODE
      })
      .then(() => {
        isLoaded = true;
        return true;
      })
      .catch((e) => {
        console.warn('AdMob prepare error:', e);
        isLoaded = false;
        return false;
      })
      .finally(() => {
        loadingPromise = null;
      });

    return loadingPromise;
  }

  async function showNativeRewarded(admob) {
    if (!isLoaded) {
      const ok = await preloadRewarded();
      if (!ok) {
        return {
          rewarded: false,
          mode: 'admob',
          error: 'Reklam şu an hazır değil. Lütfen birkaç saniye sonra tekrar dene.'
        };
      }
    }

    return new Promise((resolve) => {
      let settled = false;
      let earned = false;
      const handles = [];
      const safetyTimer = setTimeout(() => finish({ rewarded: earned, mode: 'admob' }), 90000);

      async function cleanup() {
        clearTimeout(safetyTimer);
        while (handles.length) {
          const h = handles.pop();
          try {
            if (h && typeof h.remove === 'function') await h.remove();
          } catch (_) {}
        }
        isLoaded = false;
        preloadRewarded();
      }

      function finish(result) {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(result);
      }

      Promise.all([
        admob.addListener('onRewardedVideoAdReward', () => {
          earned = true;
        }),
        admob.addListener('onRewardedVideoAdDismissed', () => {
          finish({ rewarded: earned, cancelled: !earned, mode: 'admob' });
        }),
        admob.addListener('onRewardedVideoAdFailedToShow', () => {
          finish({
            rewarded: false,
            mode: 'admob',
            error: 'Reklam gösterilemedi. Lütfen tekrar dene.'
          });
        })
      ])
        .then((added) => {
          added.forEach((h) => handles.push(h));
          return admob.showRewardVideoAd();
        })
        .catch(() => {
          finish({
            rewarded: false,
            mode: 'admob',
            error: 'Reklam şu an hazır değil. Lütfen biraz sonra tekrar dene.'
          });
        });
    });
  }

  function showBrowserPreview(rewardLabel) {
    const modal = document.getElementById('ad-preview-modal');
    const rewardEl = document.getElementById('ad-preview-reward');
    const timerEl = document.getElementById('ad-preview-countdown');
    const barEl = document.getElementById('ad-preview-bar-fill');
    const claimBtn = document.getElementById('btn-ad-claim');
    const cancelBtn = document.getElementById('btn-ad-cancel');

    if (!modal || !claimBtn || !cancelBtn) {
      return Promise.resolve({ rewarded: true, mode: 'browser_preview' });
    }

    return new Promise((resolve) => {
      let remaining = 4;
      let settled = false;
      let intervalId = null;

      if (rewardEl) rewardEl.textContent = rewardLabel || 'Ödül';
      if (timerEl) timerEl.textContent = `${remaining} saniye kaldı...`;
      if (barEl) {
        barEl.style.transition = 'none';
        barEl.style.width = '0%';
        void barEl.offsetWidth;
        barEl.style.transition = 'width 4s linear';
        barEl.style.width = '100%';
      }

      claimBtn.disabled = true;
      claimBtn.textContent = `Ödül Hazırlanıyor (${remaining}s)...`;
      modal.classList.remove('hidden');

      function cleanup() {
        clearInterval(intervalId);
        claimBtn.removeEventListener('click', onClaim);
        cancelBtn.removeEventListener('click', onCancel);
        modal.classList.add('hidden');
      }

      function finish(result) {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(result);
      }

      function onClaim() {
        if (claimBtn.disabled) return;
        finish({ rewarded: true, mode: 'browser_preview' });
      }

      function onCancel() {
        finish({ rewarded: false, cancelled: true, mode: 'browser_preview' });
      }

      claimBtn.addEventListener('click', onClaim);
      cancelBtn.addEventListener('click', onCancel);

      intervalId = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          clearInterval(intervalId);
          if (timerEl) timerEl.textContent = 'Reklam tamamlandı — ödülün hazır!';
          claimBtn.disabled = false;
          claimBtn.textContent = 'Ödülü Al!';
        } else {
          if (timerEl) timerEl.textContent = `${remaining} saniye kaldı...`;
          claimBtn.textContent = `Ödül Hazırlanıyor (${remaining}s)...`;
        }
      }, 1000);
    });
  }

  async function showRewarded({ rewardLabel = 'Ödül' } = {}) {
    if (busy) return { rewarded: false, reason: 'busy' };
    busy = true;
    try {
      const admob = getAdMob();
      if (admob) {
        return await showNativeRewarded(admob);
      }
      return await showBrowserPreview(rewardLabel);
    } finally {
      busy = false;
    }
  }

  return {
    CONFIG,
    isNative,
    init,
    preloadRewarded,
    showRewarded
  };
})();
