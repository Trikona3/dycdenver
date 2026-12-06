import { ArrowUpRight } from 'lucide-react';
import { Logo } from '@/components/logo';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <a href="/#" className="brand">
          <Logo className="brand-mark" />
          <span>
            DATTA YOGA
            <span className="brand-sub">CENTRE · DENVER</span>
          </span>
        </a>
        <p>A place to practise.<br />A community to grow with.</p>
        <nav aria-label="Footer navigation">
          <a href="/#programmes">Explore programmes <ArrowUpRight size={14} /></a>
          <a href="/#connect">Contact the centre <ArrowUpRight size={14} /></a>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Datta Yoga Centre. All rights reserved.</span>
        <span>Rooted in tradition. Together in Denver.</span>
        <a href="/#privacy">Enquiry privacy</a>
      </div>
    </footer>
  );
}
