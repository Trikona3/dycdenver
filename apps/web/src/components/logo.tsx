type Props = { className?: string };

/**
 * Datta Yoga Centre mark — a stylized lotus whose petals rise like gentle
 * flames, evoking spirited warmth balanced with serenity. Pure SVG so it
 * scales crisply and inherits the accent color.
 */
export function Logo({ className }: Props) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="23" stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.75" />
      {/* outer petals */}
      <path d="M24 39c-9-5-11-15-7-23 5 6 7 13 7 23Z" fill="currentColor" fillOpacity="0.85" />
      <path d="M24 39c9-5 11-15 7-23-5 6-7 13-7 23Z" fill="currentColor" fillOpacity="0.85" />
      {/* inner petals */}
      <path d="M24 39c-6-3-8-10-5-17 3 5 5 9 5 17Z" fill="currentColor" />
      <path d="M24 39c6-3 8-10 5-17-3 5-5 9-5 17Z" fill="currentColor" />
      {/* flame core */}
      <path d="M24 39c-2.5-2-3.5-6-1.5-11 1.5 3 1.5 6 1.5 11Z" fill="#fff" fillOpacity="0.9" />
      <path d="M24 39c2.5-2 3.5-6 1.5-11-1.5 3-1.5 6-1.5 11Z" fill="#fff" fillOpacity="0.9" />
    </svg>
  );
}
