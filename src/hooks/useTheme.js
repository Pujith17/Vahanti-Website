import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import ripple from './ripple';

const KEY = 'pebbl_theme';

const saved = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};

/* Keeps the browser's own toolbar the same colour as the page. */
export const syncBrowserColour = () => {
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.body).backgroundColor);
};

const apply = (theme) => {
  document.documentElement.dataset.theme = theme;
  syncBrowserColour();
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

  /* The new appearance spreads out from the button. */
  const toggle = (e) => {
    const next = theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch { /* still switches for this visit */ }
    ripple('theme', e.currentTarget, () => {
      apply(next);
      flushSync(() => setTheme(next));
    });
  };

  return [theme, toggle];
};

export default useTheme;
