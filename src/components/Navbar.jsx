import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import Logo from './Logo';
import useTheme from '../hooks/useTheme';
import useLiquidGlass from '../hooks/useLiquidGlass';
import './Navbar.css';

const LINKS = [
  { to: '/#about', label: 'About' },
  { to: '/#services', label: 'Capabilities' },
  { to: '/products', label: 'Products' },
  { to: '/#team', label: 'Our Team' },
];

const Navbar = () => {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [theme, toggleTheme] = useTheme();
  const nextTheme = theme === 'dark' ? 'Light' : 'Dark';
  const ThemeIcon = theme === 'dark' ? Sun : Moon;
  const headerRef = useRef(null);
  const toggleRef = useRef(null);
  const barRef = useRef(null);
  useLiquidGlass(barRef, { rim: 16, strength: 54 });

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointer = (e) => {
      if (!headerRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  const close = () => setOpen(false);

  const links = LINKS.map(({ to, label }) => (
    <li key={to}>
      <Link to={to} onClick={close} aria-current={to === pathname ? 'page' : undefined}>
        {label}
      </Link>
    </li>
  ));

  return (
    <header className="nav" ref={headerRef}>
      <div className="nav-bar glass" ref={barRef}>
        <Link to="/" className="nav-brand" onClick={close} aria-label="Pebbl home"><Logo /></Link>

        <nav className="nav-links" aria-label="Primary">
          <ul>{links}</ul>
        </nav>

        <button
          type="button"
          className="nav-icon nav-theme"
          onClick={toggleTheme}
          aria-label={`Switch to ${nextTheme.toLowerCase()} mode`}
          title={`${nextTheme} Mode`}
        >
          <ThemeIcon size={20} />
        </button>

        <Link to="/#contact" className="btn btn--prominent nav-cta" onClick={close}>Contact Us</Link>

        <button
          ref={toggleRef}
          type="button"
          className="nav-icon nav-toggle"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="nav-menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <nav id="nav-menu" className="nav-menu glass" aria-label="Primary">
          <ul>{links}</ul>
          <button type="button" className="nav-menu-theme" onClick={toggleTheme}>
            {nextTheme} Mode <ThemeIcon size={20} aria-hidden="true" />
          </button>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
