import { useEffect, useRef, type ReactNode } from 'react';

/** Desktop sections fit the viewport; phones retain natural, readable content. */
export function ViewportSection({ children, className = '' }: { children: ReactNode; className?: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const content = contentRef.current;
    if (!frame || !content) return;
    const mobile = window.matchMedia('(max-width: 767px)');
    let animation = 0;
    let fitting = false;
    let disposed = false;
    let fittedWidth = 0;
    let fittedHeight = 0;
    const setScale = (scale: number) => {
      content.style.zoom = String(scale);
      content.style.setProperty('--home-fit-inverse', String(1 / scale));
    };
    const fit = () => {
      if (fitting) return;
      fitting = true;
      setScale(1);
      if (mobile.matches) {
        delete frame.dataset.homeFit;
        const bounds = content.getBoundingClientRect();
        fittedWidth = bounds.width;
        fittedHeight = bounds.height;
        fitting = false;
        return;
      }
      frame.dataset.homeFit = 'true';
      const maximum = Number.parseFloat(getComputedStyle(frame).maxHeight);
      const available = Number.isFinite(maximum) ? maximum : frame.clientHeight;
      if (content.getBoundingClientRect().height > available) {
        let low = 0.1;
        let high = 1;
        // Zoom reflows text at the available width; find the largest fitting size.
        for (let step = 0; step < 10; step++) {
          const middle = (low + high) / 2;
          setScale(middle);
          if (content.getBoundingClientRect().height <= available) low = middle;
          else high = middle;
        }
        setScale(low);
      }
      const bounds = content.getBoundingClientRect();
      fittedWidth = bounds.width;
      fittedHeight = bounds.height;
      fitting = false;
    };
    const schedule = () => {
      if (disposed) return;
      cancelAnimationFrame(animation);
      animation = requestAnimationFrame(fit);
    };
    // Observe the frame, and content mutations that can change its natural height.
    const resize = new ResizeObserver(schedule);
    resize.observe(frame);
    const header = document.querySelector('.site-header');
    if (header) resize.observe(header);
    window.addEventListener('resize', schedule);
    mobile.addEventListener('change', schedule);
    const contentResize = new ResizeObserver(() => {
      const bounds = content.getBoundingClientRect();
      if (Math.abs(bounds.width - fittedWidth) > 0.5 || Math.abs(bounds.height - fittedHeight) > 0.5) schedule();
    });
    contentResize.observe(content);
    const mutations = new MutationObserver(schedule);
    mutations.observe(content, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['open', 'class', 'hidden'] });
    content.addEventListener('load', schedule, true);
    document.fonts?.ready.then(schedule);
    schedule();
    return () => {
      disposed = true;
      cancelAnimationFrame(animation);
      resize.disconnect();
      window.removeEventListener('resize', schedule);
      mobile.removeEventListener('change', schedule);
      contentResize.disconnect();
      mutations.disconnect();
      content.removeEventListener('load', schedule, true);
    };
  }, []);

  return <div ref={frameRef} className="home-section home-viewport"><div ref={contentRef} className={`home-viewport-content ${className}`}>{children}</div></div>;
}
