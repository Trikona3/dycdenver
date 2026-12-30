import { createContext, useContext, type ReactNode } from 'react';
import { useCookieBanner } from '@/hooks/use-cookie-banner';
import { isGlobalPrivacyControlEnabled } from '@/lib/cookie-consent';

const CookieBannerVisibility = createContext(true);

export function useCookieBannerVisibility() {
  return useContext(CookieBannerVisibility);
}

export function CookieBannerProvider({ children }: { children: ReactNode }) {
  const banner = useCookieBanner();
  return (
    <CookieBannerVisibility.Provider value={banner.isOpen}>
      {children}
      <CookieBanner banner={banner} />
    </CookieBannerVisibility.Provider>
  );
}

function CookieBanner({ banner }: { banner: ReturnType<typeof useCookieBanner> }) {
  if (!banner.isOpen) return null;
  const globalOptOut = isGlobalPrivacyControlEnabled();

  return (
    <section className="cookie-banner" aria-labelledby="cookie-heading" aria-describedby="cookie-description">
      <div className="cookie-banner-copy">
        <h2 id="cookie-heading">Your cookie choices</h2>
        <p id="cookie-description">Essential storage keeps the site and spam protection working. Optional analytics and marketing are off unless you choose them. <a href="/privacy#cookies">Privacy & cookies</a></p>
        {globalOptOut && <p className="cookie-gpc">Your browser’s Global Privacy Control is respected. Marketing is off.</p>}
      </div>
      {banner.isCustomizing && (
        <fieldset className="cookie-options">
          <legend>Optional cookies</legend>
          <label><input type="checkbox" checked={banner.choices.analytics} onChange={event => banner.setChoice('analytics', event.target.checked)} /><span>Analytics <small>Understand how the website is used.</small></span></label>
          <label><input type="checkbox" checked={banner.choices.platformAnalytics} onChange={event => banner.setChoice('platformAnalytics', event.target.checked)} /><span>Site performance <small>Optional hosting-platform measurements.</small></span></label>
          <label><input type="checkbox" checked={!globalOptOut && banner.choices.marketing} disabled={globalOptOut} onChange={event => banner.setChoice('marketing', event.target.checked)} /><span>Marketing <small>Optional advertising measurements, if configured.</small></span></label>
        </fieldset>
      )}
      <div className="cookie-actions">
        <button type="button" className="cookie-choice" onClick={banner.rejectOptional}>Reject optional</button>
        {banner.isCustomizing
          ? <button type="button" className="cookie-choice" onClick={banner.saveChoices}>Save choices</button>
          : <button type="button" className="cookie-choice" onClick={banner.acceptAll}>Accept optional</button>}
        {!banner.isCustomizing && <button type="button" className="cookie-settings" onClick={banner.customize}>Settings</button>}
      </div>
    </section>
  );
}
