/* Checklist ticks, kept in this browser and stored per place:
   [{lat, lon, name, ticks: {key: true}}] */
import { dist } from './geo.js';

const KEY = 'bhumicheck-places-v2', OLD_KEY = 'bhumicheck-checklist-v1';

export function loadSaved() {
  try { const l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? l : []; } catch { return []; }
}

export function storeSaved(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* private mode */ }
}

/* Same spot = within 30 m, so a second pin on the same plot finds its ticks */
export const findSaved = (list, pt) => (pt ? list.find(p => dist(p.lat, p.lon, pt.lat, pt.lon) < 0.03) : undefined);

export function setTick(list, pt, name, key, on) {
  const cur = findSaved(list, pt) || { lat: pt.lat, lon: pt.lon, ticks: {} };
  const ticks = { ...cur.ticks };
  if (on) ticks[key] = true; else delete ticks[key];
  const rest = list.filter(p => p !== cur);
  return Object.keys(ticks).length ? [{ ...cur, name, ticks }, ...rest] : rest;
}

/* Ticks used to be shared by every place. Give them to the first place opened after the update. */
export function takeOldTicks() {
  try {
    const old = JSON.parse(localStorage.getItem(OLD_KEY)) || {};
    localStorage.removeItem(OLD_KEY);
    const ticks = Object.fromEntries(Object.entries(old).filter(([, v]) => v));
    return Object.keys(ticks).length ? ticks : null;
  } catch { return null; }
}
