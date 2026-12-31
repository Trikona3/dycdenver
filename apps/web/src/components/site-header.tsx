import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Menu, UserRound, X } from 'lucide-react';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { useAuth } from '@/hooks/use-auth';
import { programmes } from '@/data/programmes';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/events', label: 'Events' },
  { href: '/programmes', label: 'All programs' },
  { href: '/programmes/bala', label: 'Children & Families' },
  { href: '/calendar', label: 'Calendar' },
];

function ProgrammesMenu({ onNavigate, mobile = false }: { onNavigate: () => void; mobile?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!expanded) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setExpanded(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [expanded]);
  const navigate = () => { setExpanded(false); onNavigate(); };
  return <div className={`programmes-nav${mobile ? ' programmes-nav-mobile' : ''}`} ref={container} onKeyDown={event => {
    if (event.key === 'Escape' && expanded) { event.preventDefault(); event.stopPropagation(); setExpanded(false); toggle.current?.focus(); }
  }}>
    <div className="programmes-nav-heading">
      <a href="/programmes" onClick={navigate}>All programs</a>
      <button ref={toggle} type="button" aria-label={expanded ? 'Hide programme links' : 'Show programme links'} aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(value => !value)}><ChevronDown size={15} /></button>
    </div>
    {expanded && <div className="programmes-nav-links" id={id}>
      {programmes.map(programme => <a key={programme.id} href={`/programmes/${programme.id}`} onClick={navigate}>{programme.title}</a>)}
    </div>}
  </div>;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user, isLoading } = useAuth();

  const close = () => setOpen(false);
  useEffect(() => {
    if (!open) return;
    const onEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, [open]);

  return (
    <header className="site-header">
      <a className="brand" href="/#" aria-label="Om Yoga Denver home" onClick={close}>
        <Logo className="brand-mark" variant="menu" />
      </a>

      <nav className="desktop-nav" aria-label="Main navigation">
        {NAV_LINKS.map(link => link.href === '/programmes' ? <ProgrammesMenu key={link.href} onNavigate={close} /> : <a key={link.href} href={link.href}>{link.label}</a>)}
      </nav>

      <div className="site-account-actions">
        {!isLoading && (user ? (
          <a className="account-entry" href="/account" onClick={close}>
            <UserRound size={16} aria-hidden="true" /><span>My events</span>
          </a>
        ) : (
          <a className="account-entry" href="/login" onClick={close}>
            <UserRound size={16} aria-hidden="true" /><span>Sign in</span>
          </a>
        ))}
      </div>
      <ThemeToggle />
      <button
        className="menu-button"
        type="button"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>

      {open && (
        <nav className="mobile-nav" id="mobile-navigation" aria-label="Mobile navigation">
          {NAV_LINKS.map(link => link.href === '/programmes' ? <ProgrammesMenu key={link.href} mobile onNavigate={close} /> : <a key={link.href} href={link.href} onClick={close}>{link.label}</a>)}
          <div className="mobile-menu-settings">
            {!isLoading && <a className="account-entry" href={user ? '/account' : '/login'} onClick={close}><UserRound size={18} aria-hidden="true" />{user ? 'My events' : 'Sign in'}</a>}
            <ThemeToggle />
          </div>
        </nav>
      )}
    </header>
  );
}
