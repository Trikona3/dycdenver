import { ArrowUpRight } from 'lucide-react';

export function Volunteer({ onEnquire }: { onEnquire: (programme: string) => void }) {
  return (
    <section id="volunteer" className="landing-volunteer" aria-labelledby="volunteer-heading">
      <div>
        <h2 id="volunteer-heading">Volunteer with us</h2>
        <p>Share your time and skills to help our programs and community grow.</p>
      </div>
      <a className="text-link" href="#connect" onClick={() => onEnquire('Volunteer opportunities')}>
        Get involved <ArrowUpRight size={16} />
      </a>
    </section>
  );
}
