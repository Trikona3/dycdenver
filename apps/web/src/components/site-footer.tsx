import { ArrowUpRight } from 'lucide-react';
import { Logo } from '@/components/logo';
import { openCookiePreferences } from '@/lib/cookie-consent';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <a href="/#" className="brand" aria-label="Om Yoga Denver home">
          <Logo className="brand-mark" />
        </a>
        <p>A practice to make your own.<br />A community to grow with.<br /><span className="free-note">All programs and events are free.</span></p>
        <nav aria-label="Footer navigation">
          <a href="/#programmes">Explore programmes <ArrowUpRight size={14} /></a>
          <a href="/#connect">Register for details <ArrowUpRight size={14} /></a>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Om Yoga Denver. All rights reserved.</span>
        <span>Rooted in tradition. Together in Denver.</span>
        <nav className="footer-links" aria-label="Site information">
          <a href="/calendar">Calendar</a>
          <a href="/privacy">Privacy</a>
          <a href="/login">Sign in</a>
          <a href="/account">My events</a>
          <a href="/signup">Create account</a>
          <button className="footer-cookie-settings" type="button" onClick={openCookiePreferences}>Cookies</button>
          <a href="/admin">Admin</a>
        </nav>
      </div>
    </footer>
  );
}
