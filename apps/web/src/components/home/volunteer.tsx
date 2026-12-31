import { ArrowUpRight } from 'lucide-react';

export function Volunteer({ onEnquire, id = 'volunteer', compact = false }: { onEnquire: (programme: string) => void; id?: string; compact?: boolean }) {
  return (
    <section id={id} className="landing-volunteer" aria-labelledby={`${id}-heading`}>
      <div>
        <h2 id={`${id}-heading`}>Volunteer with us</h2>
        <p>{compact ? 'Share your time and skills.' : 'Share your time and skills to help our programs and community grow.'}</p>
      </div>
      <a className="text-link" href="#connect" onClick={() => onEnquire('Volunteer opportunities')}>
        Get involved <ArrowUpRight size={16} />
      </a>
    </section>
  );
}
