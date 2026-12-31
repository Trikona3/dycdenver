import { useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';

export function EventSlider({ children, count, resetKey }: { children: ReactNode; count: number; resetKey: string }) {
  const id = useId();
  const track = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ start: 1, end: 1, previous: false, next: false });
  function measure() {
    const node = track.current;
    if (!node) return;
    const bounds = node.getBoundingClientRect();
    const cards = [...node.children];
    const visible = cards.flatMap((card, index) => {
      const rect = card.getBoundingClientRect();
      return rect.left < bounds.right - 20 && rect.right > bounds.left + 20 ? [index + 1] : [];
    });
    const first = cards[0]?.getBoundingClientRect();
    const last = cards.at(-1)?.getBoundingClientRect();
    const nextPosition = { start: visible[0] || 1, end: visible.at(-1) || 1, previous: Boolean(first && first.left < bounds.left - 3), next: Boolean(last && last.right > bounds.right + 3) };
    setPosition(current => Object.keys(nextPosition).every(key => current[key as keyof typeof current] === nextPosition[key as keyof typeof nextPosition]) ? current : nextPosition);
  }
  useEffect(() => {
    const node = track.current;
    if (!node) return;
    node.scrollLeft = 0;
    const resize = new ResizeObserver(measure);
    resize.observe(node);
    const animation = requestAnimationFrame(measure);
    return () => { resize.disconnect(); cancelAnimationFrame(animation); };
  }, [resetKey, count]);
  function move(direction: number) {
    const node = track.current;
    if (!node) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    node.scrollBy({ left: direction * node.clientWidth * 0.95, behavior: reduceMotion ? 'instant' : 'smooth' });
  }
  return <div className="event-slider" role="region" aria-label="Event and class slider" aria-roledescription="carousel">
    <div className="event-slider-controls">
      <span aria-live="polite" aria-atomic="true">{position.start === position.end ? position.start : `${position.start}–${position.end}`} of {count}</span>
      <button type="button" onClick={() => move(-1)} disabled={!position.previous} aria-label="Previous cards" aria-controls={id}><ChevronLeft size={19} /></button>
      <button type="button" onClick={() => move(1)} disabled={!position.next} aria-label="Next cards" aria-controls={id}><ChevronRight size={19} /></button>
    </div>
    <div ref={track} id={id} className="events-carousel" tabIndex={0} aria-label="Programmes; use left and right arrow keys or swipe to browse" onScroll={measure} onKeyDown={event => {
      if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1);
    }}>{children}</div>
  </div>;
}
