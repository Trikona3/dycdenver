import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { images } from '@/data/images';
import { Logo } from '@/components/logo';

export function Hero() {
  return <section className="hero" aria-labelledby="hero-title"><div className="hero-eyebrow"><span className="eyebrow">A COMMUNITY FOR INNER GROWTH</span></div><div className="hero-heading"><h1 id="hero-title">A quiet mind. <span>A deeper connection.</span></h1><Logo className="hero-logo" /></div><div className="hero-intro"><p>Rooted in Tradition. Guided by Scriptures. Authentic Practices</p><p className="free-note">All programs and events are free.</p><a className="button button-light" href="#programmes">Find your practice <ArrowUpRight size={18} /></a></div><div className="hero-photo-frame"><img {...images.hero} sizes="(min-width: 1440px) 1328px, 94vw" width={1472} height={640} alt="A group seated in quiet meditation in a sunlit yoga studio" fetchPriority="high" /><div className="photo-label"><span className="photo-dot" /> A MOMENT TO SIMPLY BE</div><a href="#programmes" className="photo-arrow" aria-label="Explore our programmes"><ArrowDown size={23} strokeWidth={1.5} /></a></div><div className="caption-rail"><span>01 / THE PRACTICE OF PRESENCE</span><span>CHANTING · YOGA · MUSIC · COMMUNITY</span><span>ALL JOURNEYS WELCOME</span></div></section>;
}
