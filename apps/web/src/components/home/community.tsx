import { ArrowUpRight } from 'lucide-react';
import { images } from '@/data/images';

export function Community({ onEnquire }: { onEnquire: (programme: string) => void }) {
  return <section id="community" className="community section-rail"><figure><img {...images.children} sizes="(min-width: 1024px) 42vw, 94vw" width={1216} height={912} loading="lazy" alt="Children listening to a teacher share a story in a welcoming learning circle" /><figcaption className="caption-rail"><span>03 / ROOTS FOR THE NEXT GENERATION</span></figcaption></figure><div className="community-copy"><span className="eyebrow">03 / BALA DATTA</span><h2>Small beginnings.<br />Lifelong connections.</h2><p>Give children a joyful connection to their heritage. Through shlokas and stories from the Puranas and Itihasas, Bala Datta makes space for curiosity, kindness and discovery.</p><div className="community-topics"><span>Learn a shloka</span><span>Discover a story</span><span>Grow together</span></div><a href="#connect" className="button button-dark" onClick={() => onEnquire('Bala Datta for Children')}>Register for Bala Datta details <ArrowUpRight size={18} /></a></div></section>;
}
