import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';

const NAV_LINKS = [
  { href: '/events', label: 'Events' },
  { href: '/#programmes', label: 'Our programmes' },
  { href: '/#about', label: 'Our centre' },
  { href: '/#community', label: 'For families' },
  { href: '/#questions', label: 'Questions' },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <a className="brand" href="/#" aria-label="Datta Yoga Centre home" onClick={close}>
        <Logo className="brand-mark" />
        <span>
          DATTA YOGA
          <span className="brand-sub">CENTRE · DENVER</span>
        </span>
      </a>

      <nav className="desktop-nav" aria-label="Main navigation">
        {NAV_LINKS.map((link) => (
          <a key={link.href} href={link.href}>{link.label}</a>
        ))}
      </nav>

      <ThemeToggle />
      <a className="header-cta" href="/#connect">
        Come as you are <ArrowUpRight size={16} />
      </a>

      <button
        className="menu-button"
        type="button"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>

      {open && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} onClick={close}>{link.label}</a>
          ))}
          <a className="mobile-cta" href="/#connect" onClick={close}>
            Plan your first visit <ArrowUpRight size={18} />
          </a>
        </nav>
      )}
    </header>
  );
}
