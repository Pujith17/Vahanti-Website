import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import './CookieBanner.css';

const COOKIE_KEY = 'pebbl_cookie_consent';

const readConsent = () => {
  try { return localStorage.getItem(COOKIE_KEY); } catch { return null; }
};

const CookieBanner = () => {
  const [visible, setVisible] = useState(() => !readConsent());

  const handleConsent = (value) => {
    try { localStorage.setItem(COOKIE_KEY, value); } catch { /* storage unavailable */ }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <section className="cookie glass" aria-label="Cookie consent">
      <button type="button" className="cookie-close" onClick={() => handleConsent('dismissed')} aria-label="Close">
        <X size={18} />
      </button>
      <p>
        Pebbl uses cookies to understand how visitors interact with our site and to improve your
        experience. We collect anonymised usage data (including IP addresses) via analytics cookies.
        No personal data is shared with third parties. See our{' '}
        <Link className="text-link" to="/privacy">Privacy Policy</Link> for full details.
      </p>
      <div className="cookie-actions">
        <button type="button" className="btn btn--plain" onClick={() => handleConsent('rejected')}>Reject</button>
        <button type="button" className="btn btn--plain" onClick={() => handleConsent('accepted')}>Accept</button>
      </div>
    </section>
  );
};

export default CookieBanner;
