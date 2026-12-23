import { useEffect, useState } from 'react';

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

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch { /* still switches for this visit */ }
    apply(next);
    setTheme(next);
  };

  return [theme, toggle];
};

export default useTheme;
