import type { useTurnstile } from '@/hooks/use-turnstile';

export function SpamCheck({ verification }: { verification: ReturnType<typeof useTurnstile> }) {
  return (
    <div className="spam-check" role="group" aria-label="Spam protection">
      <div className="turnstile-widget" data-size={verification.widgetSize ?? undefined} ref={verification.containerRef} />
      {verification.error && (
        <div>
          <p className="field-error" role="alert">{verification.error}</p>
          <button className="text-link" type="button" onClick={verification.retry}>Retry verification</button>
        </div>
      )}
    </div>
  );
}
