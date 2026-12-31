import { useCallback, useEffect, useRef, useState } from 'react';

type TurnstileApi = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  getResponse: (widgetId: string) => string | undefined;
  isExpired: (widgetId: string) => boolean;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
    onTurnstileLoad?: () => void;
  }
}

let scriptPromise: Promise<TurnstileApi> | undefined;

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (scriptPromise) return scriptPromise;

  const script = document.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad';
  script.async = true;
  script.defer = true;

  scriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
    const timeout = window.setTimeout(() => reject(new Error('Verification timed out')), 15000);
    window.onTurnstileLoad = () => {
      window.clearTimeout(timeout);
      if (window.turnstile) resolve(window.turnstile);
      else reject(new Error('Verification failed to load'));
    };
    script.onerror = () => {
      window.clearTimeout(timeout);
      reject(new Error('Verification failed to load'));
    };
    document.head.appendChild(script);
  }).catch(error => {
    script.remove();
    scriptPromise = undefined;
    throw error;
  });

  return scriptPromise;
}

export function useTurnstile() {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const containerRef = useCallback((element: HTMLDivElement | null) => setContainer(element), []);
  const widgetRef = useRef<string | undefined>(undefined);
  const [attempt, setAttempt] = useState(0);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [widgetSize, setWidgetSize] = useState<'normal' | 'compact' | null>(null);

  useEffect(() => {
    if (!container) { setWidgetSize(null); return; }
    const measure = () => {
      if (container.clientWidth > 0) setWidgetSize(container.clientWidth < 300 ? 'compact' : 'normal');
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [container]);

  useEffect(() => {
    if (!container || !widgetSize) return;
    let cancelled = false;
    let api: TurnstileApi | undefined;
    let widgetId: string | undefined;
    const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
    setIsVerified(false);
    setError(null);

    if (!siteKey) {
      setError('Spam verification is unavailable. Please try again later.');
      return;
    }

    loadTurnstile().then(turnstile => {
      if (cancelled) return;
      api = turnstile;
      widgetId = turnstile.render(container, {
        sitekey: siteKey,
        size: widgetSize,
        appearance: 'always',
        execution: 'render',
        theme: document.documentElement.dataset.theme === 'midnight' ? 'dark' : 'light',
        'response-field': false,
        callback: () => {
          if (cancelled) return;
          setIsVerified(true);
          setError(null);
        },
        'error-callback': () => {
          if (cancelled) return;
          setIsVerified(false);
          setError('Spam verification failed. Please retry the check.');
        },
        'expired-callback': () => {
          if (cancelled) return;
          setIsVerified(false);
          if (widgetId !== undefined) turnstile.reset(widgetId);
        },
        'timeout-callback': () => {
          if (cancelled) return;
          setIsVerified(false);
          setError('Spam verification timed out. Please retry the check.');
        },
      });
      widgetRef.current = widgetId;
    }).catch(() => {
      if (!cancelled) setError('Spam verification could not load. Please check your connection and retry.');
    });

    return () => {
      cancelled = true;
      if (api && widgetId !== undefined) api.remove(widgetId);
      widgetRef.current = undefined;
    };
  }, [container, attempt, widgetSize]);

  const getToken = useCallback(async (): Promise<string> => {
    const id = widgetRef.current;
    const api = window.turnstile;
    const token = id !== undefined && api ? api.getResponse(id) : undefined;
    if (!token || !api || id === undefined || api.isExpired(id)) {
      throw new Error('Please complete the spam verification before submitting.');
    }
    return token;
  }, []);

  const reset = useCallback(() => {
    setIsVerified(false);
    const id = widgetRef.current;
    if (id !== undefined && window.turnstile) window.turnstile.reset(id);
  }, []);

  const retry = useCallback(() => setAttempt(value => value + 1), []);

  return { containerRef, widgetSize, getToken, reset, retry, isVerified, error, isUnavailable: error !== null };
}
