/* The visitor's answer to the cookie banner: 'accepted', 'rejected' or 'dismissed'. */
const KEY = 'pebbl_cookie_consent';
const EVENT = 'pebbl:consent';

export const readConsent = () => {
  try { return localStorage.getItem(KEY); } catch { return null; }
};

export const saveConsent = (value) => {
  try { localStorage.setItem(KEY, value); } catch { /* storage unavailable */ }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: value }));
};

export const onConsent = (listener) => {
  const handler = (e) => listener(e.detail);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
};
