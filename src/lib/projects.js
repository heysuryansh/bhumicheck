/* Registered housing projects in Karnataka and Maharashtra, from the files in public/rera/.
   They are copies of public lists, made by scripts/update-rera.mjs. Nothing about the reader is sent anywhere. */
import { dist } from './geo.js';

export const NEAR_KM = 2;
export const SOURCES = {
  karnataka: { name: 'karnataka-rera-projects', by: 'Vonter', url: 'https://github.com/Vonter/karnataka-rera-projects', licence: 'ODbL', licenceUrl: 'https://opendatacommons.org/licenses/odbl/1-0/' },
  maharashtra: { name: 'MahaRERA registered projects', by: 'AskRera', url: 'https://askrera.com/data/maharera-registered-projects/', licence: 'CC BY 4.0', licenceUrl: 'https://creativecommons.org/licenses/by/4.0/' }
};

/* MahaRERA also covers Dadra and Nagar Haveli and Daman and Diu */
export const sourceFor = state =>
  state === 'Karnataka' ? 'karnataka' : state === 'Maharashtra' || /dadra|nagar haveli|daman|diu/i.test(state) ? 'maharashtra' : null;

const files = {};
function read(path) {
  files[path] ||= fetch(`${import.meta.env.BASE_URL}rera/${path}.json`).then(r => {
    if (!r.ok) throw new Error(`${path} answered ${r.status}`);
    return r.json();
  }).catch(e => { delete files[path]; throw e; }); // so that "Try again" really tries again
  return files[path];
}

const STATUS = ['done', 'open', 'open', 'hold', 'cancelled'];
const plain = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const today = () => new Date().toLocaleDateString('en-CA'); // 2026-12-26, in the reader's own time

/* state: building | late | done | hold | cancelled. "late" = the end date passed and nobody marked it complete. */
function project([id, name, builder, status, first, end], rest, now) {
  const s = STATUS[status];
  return { id, name, builder, first, end, state: s !== 'open' ? s : status === 2 || (end && end < now) ? 'late' : 'building', text: plain(`${name} ${builder} ${id}`), ...rest };
}

async function karnataka() {
  const { asOf, rows } = await read('karnataka'), now = today();
  return { asOf, list: rows.map(r => project(r, { onProject: r[6], onBuilder: r[7], lat: r[8], lon: r[9], paper: `https://rera.karnataka.gov.in/certificate?CER_NO=${r[0]}` }, now)) };
}

async function maharashtra(only) {
  const index = await read('maharashtra/index'), now = today();
  const parts = await Promise.all(index.files.filter(f => !only || f === only).map(f => read(`maharashtra/${f}`)));
  return { asOf: index.asOf, list: parts.flat().map(r => project(r, { pin: r[6] }, now)) };
}

/* Within 2 km, nearest first */
export async function nearby(lat, lon) {
  const { asOf, list } = await karnataka();
  const near = list.filter(p => p.lat).map(p => ({ ...p, km: dist(lat, lon, p.lat, p.lon) })).filter(p => p.km <= NEAR_KM).sort((a, b) => a.km - b.km);
  return { asOf, list: near };
}

/* The ones still being built first, then by name */
const ORDER = ['building', 'late', 'hold', 'cancelled', 'done'];
const byState = (a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state) || a.name.localeCompare(b.name);

export async function inPin(pin) {
  const { asOf, list } = await maharashtra(pin.slice(0, 3));
  return { asOf, list: list.filter(p => p.pin === pin).sort(byState) };
}

/* Every word must be in the name, the builder or the RERA number. Names that start with the words come first. */
export async function search(source, query) {
  const { asOf, list } = await (source === 'karnataka' ? karnataka() : maharashtra());
  const q = plain(query), words = q.split(' ');
  const rank = p => (p.text.startsWith(q) ? 0 : plain(p.name).includes(q) ? 1 : 2);
  return { asOf, list: list.filter(p => words.every(w => p.text.includes(w))).map(p => [rank(p), p]).sort(([a, p], [b, r]) => a - b || byState(p, r)).map(([, p]) => p) };
}
export const longEnough = query => plain(query).replace(/ /g, '').length >= 3;
