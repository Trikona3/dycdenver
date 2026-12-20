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
        <p>A practice to make your own.<br />A community to grow with.</p>
        <nav aria-label="Footer navigation">
          <a href="/#programmes">Explore programmes <ArrowUpRight size={14} /></a>
          <a href="/#connect">Register for details <ArrowUpRight size={14} /></a>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Om Yoga Denver. All rights reserved.</span>
        <span>Rooted in tradition. Together in Denver.</span>
        <a href="/privacy">Privacy & cookies</a>
        <button className="footer-cookie-settings" type="button" onClick={openCookiePreferences}>Cookie settings</button>
      </div>
    </footer>
  );
}
