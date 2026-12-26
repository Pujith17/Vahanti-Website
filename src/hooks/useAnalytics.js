import { useEffect } from 'react';
import { onConsent, readConsent } from './consent';

const TOKEN = import.meta.env.VITE_CLOUDFLARE_ANALYTICS_TOKEN;
const ID = 'cloudflare-analytics-beacon';

const load = () => {
  if (document.getElementById(ID)) return;
  const script = document.createElement('script');
  script.id = ID;
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  script.defer = true;
  script.setAttribute('data-cf-beacon', JSON.stringify({ token: TOKEN }));
  document.body.append(script);
};

/* Cloudflare Web Analytics. Live builds only, and only once the visitor has pressed Accept. */
const useAnalytics = () => {
  useEffect(() => {
    if (!import.meta.env.PROD || !TOKEN) return undefined;
    if (readConsent() === 'accepted') load();
    return onConsent((value) => { if (value === 'accepted') load(); });
  }, []);
};

export default useAnalytics;
