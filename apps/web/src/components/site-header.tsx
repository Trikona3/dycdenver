import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/events', label: 'Events' },
  { href: '/#programmes', label: 'Programs' },
  { href: '/#about', label: 'Individuals' },
  { href: '/#community', label: 'Children & Families' },
  { href: '/calendar', label: 'Calendar' },
  { href: '/#questions', label: 'FAQ' },
  { href: '/#connect', label: 'Join Us' },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <a className="brand" href="/#" aria-label="Om Yoga Denver home" onClick={close}>
        <Logo className="brand-mark" variant="menu" />
      </a>

      <nav className="desktop-nav" aria-label="Main navigation">
        {NAV_LINKS.map((link) => (
          <a key={link.href} href={link.href}>{link.label}</a>
        ))}
      </nav>

      <ThemeToggle />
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
        </nav>
      )}
    </header>
  );
}
