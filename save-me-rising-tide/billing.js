/* =========================================================
   Save Me: Rising Tide — Google Play Billing Bridge
   Uses cordova-plugin-purchase (CdvPurchase) inside Capacitor Android
   and gracefully falls back to local test checkout in browser previews.
   ========================================================= */

const StoreBilling = (() => {
  const PRODUCTS = [
    { id: 'unlimited_lives', fallbackPrice: '₺199.99' },
    { id: 'char_penguin', fallbackPrice: '₺49.99' },
    { id: 'char_mermaid', fallbackPrice: '₺49.99' },
    { id: 'char_robot', fallbackPrice: '₺49.99' },
    { id: 'char_dragon', fallbackPrice: '₺49.99' },
    { id: 'char_wizard', fallbackPrice: '₺49.99' },
    { id: 'char_unicorn', fallbackPrice: '₺49.99' },
    { id: 'char_phoenix', fallbackPrice: '₺49.99' }
  ];

  let initialized = false;
  let onEntitlementsCb = null;
  let pendingPurchase = null;
  const priceCache = new Map();

  function charIdToProductId(charId) {
    return `char_${charId}`;
  }

  function productIdToCharId(productId) {
    return productId && productId.startsWith('char_') ? productId.slice(5) : null;
  }

  function getCdvStore() {
    if (typeof window !== 'undefined' && window.CdvPurchase && window.CdvPurchase.store) {
      return window.CdvPurchase.store;
    }
    return null;
  }

  function isNativeStore() {
    return Boolean(getCdvStore());
  }

  function notifyOwnedIds(ids) {
    if (typeof onEntitlementsCb === 'function' && ids && ids.length) {
      onEntitlementsCb(ids);
    }
  }

  function init(options = {}) {
    if (options.onEntitlements) onEntitlementsCb = options.onEntitlements;
    if (initialized) return;

    const store = getCdvStore();
    if (!store) {
      // Browser/desktop preview mode — safe local test fallback
      initialized = true;
      return;
    }

    const { ProductType, Platform } = window.CdvPurchase;
    initialized = true;

    try {
      store.register(
        PRODUCTS.map((p) => ({
          id: p.id,
          type: ProductType.NON_CONSUMABLE,
          platform: Platform.GOOGLE_PLAY
        }))
      );

      store.when().productUpdated((product) => {
        const offer = product.getOffer && product.getOffer();
        const pricing = offer && offer.pricingPhases && offer.pricingPhases[0];
        if (pricing && pricing.price) {
          priceCache.set(product.id, pricing.price);
        }
        if (product.owned) {
          notifyOwnedIds([product.id]);
        }
      });

      store.when().approved((transaction) => {
        transaction.verify();
      });

      store.when().verified((receipt) => {
        const ownedIds = (receipt.collection || [])
          .map((item) => item.id)
          .filter(Boolean);
        receipt.finish();
        if (ownedIds.length) {
          notifyOwnedIds(ownedIds);
        }
        if (pendingPurchase) {
          const hit = ownedIds.includes(pendingPurchase.productId) || !ownedIds.length;
          if (hit) {
            const { resolve } = pendingPurchase;
            pendingPurchase = null;
            resolve({ ok: true, mode: 'google_play' });
          }
        }
      });

      store.error((err) => {
        if (pendingPurchase) {
          const { resolve } = pendingPurchase;
          pendingPurchase = null;
          const cancelled = err && (err.code === 6777001 || /cancel/i.test(err.message || ''));
          resolve({ ok: false, cancelled: Boolean(cancelled), error: (err && err.message) || 'Ödeme tamamlanamadı.' });
        }
      });

      store.initialize([Platform.GOOGLE_PLAY]);
    } catch (e) {
      console.warn('Google Play Billing init error:', e);
    }
  }

  function getPrice(productId, fallback) {
    if (priceCache.has(productId)) return priceCache.get(productId);
    const meta = PRODUCTS.find((p) => p.id === productId);
    return fallback || (meta && meta.fallbackPrice) || '';
  }

  function purchase(productId) {
    const store = getCdvStore();
    if (!store) {
      // Local browser test fallback
      return new Promise((resolve) => {
        setTimeout(() => {
          notifyOwnedIds([productId]);
          resolve({ ok: true, mode: 'local_test' });
        }, 350);
      });
    }

    const { Platform } = window.CdvPurchase;
    const product = store.get(productId, Platform.GOOGLE_PLAY);
    const offer = product && product.getOffer && product.getOffer();

    if (!offer) {
      return Promise.resolve({
        ok: false,
        cancelled: false,
        error: 'Ürün şu an Google Play üzerinde hazır değil. Lütfen biraz sonra tekrar deneyin.'
      });
    }

    return new Promise((resolve) => {
      pendingPurchase = { productId, resolve };
      store.order(offer).then((orderErr) => {
        if (orderErr && pendingPurchase) {
          pendingPurchase = null;
          const cancelled = orderErr.code === 6777001 || /cancel/i.test(orderErr.message || '');
          resolve({
            ok: false,
            cancelled: Boolean(cancelled),
            error: orderErr.message || 'Satın alma iptal edildi.'
          });
        }
      });
    });
  }

  async function restorePurchases() {
    const store = getCdvStore();
    if (!store) {
      return { ok: true, mode: 'local_test', restored: [] };
    }

    try {
      await store.restorePurchases();
      const ownedIds = PRODUCTS
        .filter((p) => {
          const prod = store.get(p.id);
          return prod && prod.owned;
        })
        .map((p) => p.id);
      if (ownedIds.length) notifyOwnedIds(ownedIds);
      return { ok: true, mode: 'google_play', restored: ownedIds };
    } catch (e) {
      return { ok: false, mode: 'google_play', restored: [], error: (e && e.message) || 'Geri yükleme başarısız.' };
    }
  }

  return {
    PRODUCTS,
    charIdToProductId,
    productIdToCharId,
    isNativeStore,
    init,
    getPrice,
    purchase,
    restorePurchases
  };
})();
