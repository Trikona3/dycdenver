import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { stripTypeScriptTypes } from 'node:module';

const consentSource = stripTypeScriptTypes(fs.readFileSync('apps/web/src/lib/cookie-consent.ts', 'utf8')).replace(/^export /gm, '');
const googleSource = fs.readFileSync('apps/web/plugins/horizons-runtime/google-consent-bootstrap.js', 'utf8');
const pixelSource = fs.readFileSync('apps/web/plugins/horizons-runtime/ecommerce-tracking-runtime.js', 'utf8');

function browser({ gpc = false, https = false, storedCategories } = {}) {
  const jar = new Map();
  if (storedCategories) jar.set('cc_cookie', encodeURIComponent(JSON.stringify({ categories: storedCategories })));
  const writes = [];
  const scripts = [];
  let reloads = 0;
  const document = { readyState: 'complete', createElement: () => ({}), head: { appendChild: script => scripts.push(script) } };
  Object.defineProperty(document, 'cookie', {
    get: () => [...jar].map(([key, value]) => `${key}=${value}`).join('; '),
    set: value => {
      writes.push(value);
      const [entry] = value.split(';');
      const separator = entry.indexOf('=');
      const key = entry.slice(0, separator);
      if (/max-age=0(?:;|$)/i.test(value)) jar.delete(key);
      else jar.set(key, entry.slice(separator + 1));
    },
  });
  const target = new EventTarget();
  const window = {
    location: { protocol: https ? 'https:' : 'http:', hostname: https ? 'dycdenver.org' : 'localhost', reload: () => { reloads++; } },
    dispatchEvent: target.dispatchEvent.bind(target), addEventListener: target.addEventListener.bind(target), removeEventListener: target.removeEventListener.bind(target),
    setTimeout: callback => { callback(); return 1; },
    __HORIZONS_ECOMMERCE_TRACKING__: { googleAnalyticsId: 'G-TEST', metaPixelId: '12345' },
  };
  const context = vm.createContext({ document, window, navigator: { globalPrivacyControl: gpc }, Event, CustomEvent, localStorage: { getItem: () => null, setItem: () => {} } });
  vm.runInContext(`${consentSource}\nglobalThis.api = { getConsentCategories, hasConsentDecision, isConsentGranted, acceptAllCookies, rejectOptionalCookies, saveConsent, openCookiePreferences, onCookiePreferencesRequested };`, context);
  const categories = () => JSON.parse(JSON.stringify(context.api.getConsentCategories()));
  return { context, api: context.api, categories, jar, writes, scripts, window, reloads: () => reloads };
}

test('new visitors have no optional consent; rejection stores essential-only choice', () => {
  const b = browser();
  assert.equal(b.api.hasConsentDecision(), false);
  assert.equal(b.api.isConsentGranted('necessary'), true);
  assert.equal(b.api.isConsentGranted('analytics'), false);
  b.api.rejectOptionalCookies();
  assert.deepEqual(b.categories(), ['necessary']);
  assert.equal(b.api.hasConsentDecision(), true);
  assert(b.writes.some(value => value.includes('SameSite=Lax') && !value.includes('Secure')));
});

test('HTTPS preferences use secure storage; localhost preferences persist without Secure', () => {
  const b = browser({ https: true });
  b.api.acceptAllCookies();
  assert.deepEqual(b.categories(), ['necessary', 'analytics', 'marketing', 'platformAnalytics']);
  assert(b.writes.some(value => value.includes('SameSite=None; Secure; Partitioned')));
});

test('Global Privacy Control overrides new and previously saved marketing permission', () => {
  const b = browser({ gpc: true, storedCategories: ['necessary', 'marketing'] });
  assert.equal(b.api.isConsentGranted('marketing'), false);
  b.api.acceptAllCookies();
  assert(!b.categories().includes('marketing'));
});

test('withdrawing permission removes known tracking cookies and reloads with saved denial', () => {
  const b = browser();
  b.api.acceptAllCookies();
  b.jar.set('_ga', 'old-tracking-id');
  b.jar.set('_fbp', 'old-ad-id');
  b.jar.set('essential_session', 'keep');
  b.api.rejectOptionalCookies();
  assert.deepEqual(b.categories(), ['necessary']);
  assert(!b.jar.has('_ga') && !b.jar.has('_fbp'));
  assert.equal(b.jar.get('essential_session'), 'keep');
  assert.equal(b.reloads(), 1);
});

test('footer preference event can reopen settings and unsubscribe cleanly', () => {
  const b = browser();
  let opens = 0;
  const unsubscribe = b.api.onCookiePreferencesRequested(() => { opens++; });
  b.api.openCookiePreferences();
  unsubscribe();
  b.api.openCookiePreferences();
  assert.equal(opens, 1);
});

test('Google and Meta scripts and analytics events are blocked before consent', () => {
  const b = browser();
  vm.runInContext(googleSource, b.context);
  vm.runInContext(pixelSource, b.context);
  b.window.horizonsEcommerceTracking.track('view_item', { items: [] });
  assert.equal(b.scripts.length, 0);
  assert(!b.window.dataLayer.some(args => args[0] === 'event'));
  b.api.rejectOptionalCookies();
  assert.equal(b.scripts.length, 0);
});

test('analytics permission loads Google only; withdrawal stops new events', () => {
  const b = browser();
  vm.runInContext(googleSource, b.context);
  vm.runInContext(pixelSource, b.context);
  b.api.saveConsent({ analytics: true, marketing: false, platformAnalytics: false });
  assert.equal(b.scripts.length, 1);
  assert(b.scripts[0].src.includes('googletagmanager.com'));
  b.window.horizonsEcommerceTracking.track('view_item', { items: [] });
  const count = b.window.dataLayer.filter(args => args[0] === 'event').length;
  assert.equal(count, 1);
  b.api.rejectOptionalCookies();
  b.window.horizonsEcommerceTracking.track('view_item', { items: [] });
  assert.equal(b.window.dataLayer.filter(args => args[0] === 'event').length, count);
  assert.equal(b.window['ga-disable-G-TEST'], true);
});

test('Global Privacy Control prevents Meta loading even with a legacy marketing cookie', () => {
  const b = browser({ gpc: true, storedCategories: ['necessary', 'marketing'] });
  vm.runInContext(googleSource, b.context);
  vm.runInContext(pixelSource, b.context);
  assert.equal(b.scripts.length, 0);
  assert.equal(b.window.fbq, undefined);
});
