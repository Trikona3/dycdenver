import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const STORAGE_KEY = 'theme';
const THEMES = ['warm', 'midnight'] as const;
type Theme = (typeof THEMES)[number];

function readTheme(): Theme {
  if (typeof document === 'undefined') return 'midnight';
  const attr = document.documentElement.getAttribute('data-theme');
  return attr === 'warm' ? 'warm' : 'midnight';
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('midnight');

  useEffect(() => {
    setTheme(readTheme());
    const sync = () => setTheme(readTheme());
    window.addEventListener('themechange', sync);
    return () => window.removeEventListener('themechange', sync);
  }, []);

  const toggle = () => {
    const next: Theme = theme === 'midnight' ? 'warm' : 'midnight';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    window.dispatchEvent(new Event('themechange'));
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* localStorage unavailable — session only */
    }
  };

  const isMidnight = theme === 'midnight';

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={isMidnight ? 'Switch to light theme' : 'Switch to midnight theme'}
      title={isMidnight ? 'Light theme' : 'Midnight theme'}
    >
      {isMidnight ? <Sun size={18} strokeWidth={1.5} /> : <Moon size={18} strokeWidth={1.5} />}
    </button>
  );
}
