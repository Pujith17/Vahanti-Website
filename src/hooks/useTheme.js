import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

const KEY = 'pebbl_theme';

const saved = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};

const apply = (theme) => {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0e1513' : '#e8efec');
};

/* index.html sets the first value before paint. Until the visitor picks one, follow the system. */
const useTheme = () => {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');

  useEffect(() => {
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => {
      if (saved()) return;
      const next = e.matches ? 'dark' : 'light';
      apply(next);
      setTheme(next);
    };
    system.addEventListener('change', onChange);
    return () => system.removeEventListener('change', onChange);
  }, []);

  /* The new appearance spreads out from the button, like a ripple from a dropped pebble. */
  const toggle = (e) => {
    const next = theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch { /* still switches for this visit */ }
    const swap = () => {
      apply(next);
      flushSync(() => setTheme(next));
    };
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      swap();
      return;
    }
    const box = e.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const root = document.documentElement;
    root.style.setProperty('--ripple-x', `${x}px`);
    root.style.setProperty('--ripple-y', `${y}px`);
    root.style.setProperty('--ripple-r', `${r}px`);
    root.dataset.transition = 'theme';
    document.startViewTransition(swap).finished.finally(() => { delete root.dataset.transition; });
  };

  return [theme, toggle];
};

export default useTheme;
