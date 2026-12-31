import { Logo } from '@/components/logo';

export function IntroductionCopy() {
  return <div className="landing-copy">
    <p>Spiritual practice is not separate from everyday life. It's how we listen, how we learn, and how we connect with one another.</p>
    <p>Our Denver community brings together the wisdom of the Bhagavad Gita, devotional music and Datta Kriya Yoga through shared learning. We help individuals and families nurture a practice, one step at a time.</p>
  </div>;
}

export function IntroductionValues() {
  return <div className="landing-values">
    <span>Tradition with meaning</span>
    <span>Learning at your pace</span>
    <span>Connection across generations</span>
  </div>;
}

export function Hero() {
  return (
    <section className="landing-introduction" id="about" aria-labelledby="hero-title">
      <div className="landing-brand">
        <Logo className="landing-logo" />
        <h1 id="hero-title">A quiet mind.<br /><span>A deeper connection.</span></h1>
      </div>
      <p className="landing-description">Rooted in Tradition. Guided by Scriptures. Authentic Practices</p>
      <p className="mobile-intro-sentence">Chanting, yoga and shared learning for all ages in Denver.</p>
      <p className="mobile-intro-sentence">Our community brings together the wisdom of the Bhagavad Gita, devotional music and Datta Kriya Yoga. Individuals and families can learn at their own pace, one step at a time.</p>
      <IntroductionCopy />
      <p className="free-note">All programs and events are free.</p>
      <IntroductionValues />
    </section>
  );
}
