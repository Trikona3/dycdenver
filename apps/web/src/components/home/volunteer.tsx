import { ArrowUpRight } from 'lucide-react';

export function Volunteer() {
  return (
    <section id="volunteer" className="volunteer section-rail" aria-labelledby="volunteer-heading">
      <div>
        <span className="eyebrow">BE PART OF THE COMMUNITY</span>
        <h2 id="volunteer-heading">Contribute as a Volunteer</h2>
        <p>Share your time and skills to help our programs and community grow.</p>
      </div>
      <a className="button button-dark" href="/?programme=Volunteer%20opportunities#connect">
        Register your interest <ArrowUpRight size={17} />
      </a>
    </section>
  );
}
