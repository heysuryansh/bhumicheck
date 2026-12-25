/* Checklist ticks, kept in this browser and stored per place:
   [{lat, lon, rough?, name, ticks: {key: true}, cost?: {price, building, ...}, stage?, facts?}]
   facts = kept for comparing, see snapshot() in report.js. */
import { dist } from './geo.js';
import { purposeOf } from '../data/stages.js';

const PURPOSE_KEY = 'bhumicheck-purpose';
const KEY = 'bhumicheck-places-v2', OLD_KEY = 'bhumicheck-checklist-v1';

export function loadSaved() {
  try { const l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? l : []; } catch { return []; }
}

export function storeSaved(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* private mode */ }
}

/* Why this reader checks places: buying, renting and so on. Kept for all places, unlike the ticks. */
export function loadPurpose() {
  try { return purposeOf(localStorage.getItem(PURPOSE_KEY))?.id; } catch { return undefined; }
}
export function storePurpose(id) {
  try { localStorage.setItem(PURPOSE_KEY, id); } catch { /* private mode */ }
}

/* Default answers do not count as a start */
const started = c => c.price || c.extras || c.duty || c.reg || c.building || c.owner === 'f';

/* Same spot = within 30 m, so a second pin on the same plot finds its ticks */
export const findSaved = (list, pt) => (pt ? list.find(p => dist(p.lat, p.lon, pt.lat, pt.lon) < 0.03) : undefined);

export function setTick(list, pt, name, key, on) {
  const ticks = { ...findSaved(list, pt)?.ticks };
  if (on) ticks[key] = true; else delete ticks[key];
  return save(list, pt, name, { ticks });
}

export const setCost = (list, pt, name, cost) =>
  save(list, pt, name, { cost: started(cost) ? cost : undefined });

/* How far a buyer is with this place. The first stage is the default, so it is not stored. */
export const setStage = (list, pt, name, stage) => save(list, pt, name, { stage: stage === 'looking' ? undefined : stage });

export const COMPARE_MAX = 3;
export const setFacts = (list, pt, name, facts) => save(list, pt, name, { facts });

/* The place last changed comes first. A place with nothing filled in is dropped. */
function save(list, pt, name, patch) {
  const cur = findSaved(list, pt);
  const next = { ...(cur || { lat: pt.lat, lon: pt.lon, ...(pt.rough && { rough: true }), ticks: {} }), name, ...patch };
  const rest = list.filter(p => p !== cur);
  return Object.keys(next.ticks).length || next.cost || next.stage || next.facts ? [next, ...rest] : rest;
}

export const removePlace = (list, p) => list.filter(x => x.lat !== p.lat || x.lon !== p.lon);

/* Ticks used to be shared by every place. Give them to the first place opened after the update. */
export function takeOldTicks() {
  try {
    const old = JSON.parse(localStorage.getItem(OLD_KEY)) || {};
    localStorage.removeItem(OLD_KEY);
    const ticks = Object.fromEntries(Object.entries(old).filter(([, v]) => v));
    return Object.keys(ticks).length ? ticks : null;
  } catch { return null; }
}
