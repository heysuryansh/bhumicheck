/* A place as a link: #at=23.21190,77.43400. The part after # is never sent to a server.
   The spot is in it, whether it is only roughly right (&rough=1), and why it is being checked (&for=renting), so family sees the same report. Ticks and costs stay in the browser they were typed in. */
import { isHindi } from './i18n.js';
import { purposeOf } from '../data/stages.js';

const params = () => new URLSearchParams(window.location.hash.slice(1));

export function readPlace() {
  const m = /^(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)$/.exec(params().get('at') || '');
  if (!m || Math.abs(m[1]) > 90 || Math.abs(m[2]) > 180) return null;
  // The searched name is kept with this browser's history, so a reload still shows it
  return { lat: +m[1], lon: +m[2], label: window.history.state?.name || '', rough: params().has('rough') };
}

export const linkPurpose = () => purposeOf(params().get('for'))?.id;
export const linkLanguage = () => (params().get('lang') === 'hi' ? 'hi' : null);

const home = () => window.location.origin + window.location.pathname;
const at = p => `at=${p.lat.toFixed(5)},${p.lon.toFixed(5)}${p.rough ? '&rough=1' : ''}`;

export const shareLink = (p, purpose) => `${home()}#${at(p)}${purpose ? `&for=${purpose}` : ''}${isHindi() ? '&lang=hi' : ''}`;

export function showInAddress(p) {
  window.history.pushState(p ? { name: p.label } : null, '', p ? `#${at(p)}` : window.location.pathname);
}
