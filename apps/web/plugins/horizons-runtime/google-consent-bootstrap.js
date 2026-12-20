(() => {
  const measurementId = (window.__HORIZONS_ECOMMERCE_TRACKING__ || {}).googleAnalyticsId;
  if (!measurementId) return;
  let loaded = false;
  const readCategories = () => {
    const prefix = 'cc_cookie=';
    const cookie = document.cookie.split('; ').find(entry => entry.startsWith(prefix));
    try {
      const categories = cookie ? JSON.parse(decodeURIComponent(cookie.slice(prefix.length))).categories : [];
      return Array.isArray(categories) ? categories : [];
    } catch {
      return [];
    }
  };
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  });
  window.gtag('set', 'ads_data_redaction', true);

  const applyConsent = () => {
    const categories = readCategories();
    const analytics = categories.includes('analytics');
    const marketing = navigator.globalPrivacyControl !== true && categories.includes('marketing');
    window[`ga-disable-${measurementId}`] = !analytics;
    window.gtag('consent', 'update', {
      analytics_storage: analytics ? 'granted' : 'denied',
      ad_storage: marketing ? 'granted' : 'denied',
      ad_user_data: marketing ? 'granted' : 'denied',
      ad_personalization: marketing ? 'granted' : 'denied',
    });
    if (analytics && !loaded) {
      loaded = true;
      window.gtag('js', new Date());
      window.gtag('config', measurementId);
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
      document.head.appendChild(script);
    }
  };
  window.addEventListener('cc:onConsent', applyConsent);
  window.addEventListener('cc:onChange', applyConsent);
  applyConsent();
})();
