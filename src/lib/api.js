/* Live, free, key-less endpoints. Nominatim usage policy: at most 1 request a second, no bulk use.
   Nominatim is always asked for English names, because the state name picks the RERA portal and the stamp duty. */
import { dist } from './geo.js';
import { indiaAqi, POLLUTANTS } from './aqi.js';

async function getJSON(url, ms = 12000) {
  const r = await fetch(url, { signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

export const fetchPlace = (lat, lon) =>
  getJSON(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1&accept-language=en`);

export const fetchWeather = (lat, lon) =>
  getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&forecast_days=7`);

/* The last 24 hours, because India's index is worked out from averages */
export const fetchAir = async (lat, lon) =>
  indiaAqi((await getJSON(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&hourly=${POLLUTANTS}&past_hours=24&forecast_hours=0`)).hourly);

/* Land height at the point and on three rings around it (0.5, 1 and 2 km, 12 points each).
   In this height model the sea and tidal water read 0 or less, so the rings also show how near the coast is. */
const RINGS = [0.5, 1, 2], PER_RING = 12;

export async function fetchTerrain(lat, lon) {
  const pts = [[lat, lon]];
  for (const km of RINGS) {
    for (let i = 0; i < PER_RING; i++) {
      const t = 2 * Math.PI * i / PER_RING;
      pts.push([lat + km / 111.2 * Math.cos(t), lon + km / (111.2 * Math.cos(lat * Math.PI / 180)) * Math.sin(t)]);
    }
  }
  const j = await getJSON(`https://api.open-meteo.com/v1/elevation?latitude=${pts.map(p => p[0].toFixed(5))}&longitude=${pts.map(p => p[1].toFixed(5))}`);
  const [here, ...around] = j.elevation;
  const near = around.slice(0, 2 * PER_RING).sort((a, b) => a - b); // everything within 1 km
  let water = here <= 0 ? 1 : 0, seaKm = null;
  RINGS.forEach((km, r) => {
    water += around.slice(r * PER_RING, (r + 1) * PER_RING).filter(h => h <= 0).length;
    if (seaKm == null && water >= 2) seaKm = km; // two points, so one odd reading cannot raise it
  });
  return {
    here, seaKm,
    below: (near[PER_RING - 1] + near[PER_RING]) / 2 - here,
    shareHigher: near.filter(h => h > here).length / near.length
  };
}

/* Nearby amenities. Overpass answers in one call, but its public servers are often at
   capacity. Nominatim reads the same OpenStreetMap data and is the fallback: one category
   per call, at most one call a second, at most 40 results per category. */
const AMENITY_CAP = 40;

async function amenitiesOverpass(lat, lon) {
  const q = `[out:json][timeout:8];(node["amenity"~"^(hospital|clinic|school|bank|atm|pharmacy)$"](around:2500,${lat},${lon});node["railway"="station"](around:6000,${lat},${lon}););out body 500;`;
  for (const m of ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']) {
    try {
      const r = await fetch(m, { method: 'POST', body: new URLSearchParams({ data: q }), signal: AbortSignal.timeout(9000) });
      if (!r.ok) continue;
      const j = await r.json();
      // A "remark" means the server gave up part-way, so the list is not complete
      if (j && Array.isArray(j.elements) && !j.remark) return j.elements;
    } catch { /* try the next server */ }
  }
  return null;
}

async function amenitiesNominatim(lat, lon) {
  const kinds = [['hospital', 2.5], ['clinic', 2.5], ['school', 2.5], ['bank', 2.5], ['atm', 2.5], ['pharmacy', 2.5], ['railway station', 6]];
  const out = [];
  for (const [i, [q, km]] of kinds.entries()) {
    const key = q === 'railway station' ? 'railway' : 'amenity', val = q === 'railway station' ? 'station' : q;
    const dy = km / 111, dx = km / (111 * Math.cos(lat * Math.PI / 180));
    const box = [lon - dx, lat + dy, lon + dx, lat - dy].map(v => v.toFixed(5)).join(',');
    if (i) await new Promise(r => setTimeout(r, 1100));
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&accept-language=en&limit=${AMENITY_CAP}&bounded=1&viewbox=${box}&q=${encodeURIComponent(q)}`, { signal: AbortSignal.timeout(9000) });
    if (!r.ok) return null;
    const hits = (await r.json()).filter(e => e.category === key && e.type === val);
    const capped = hits.length >= AMENITY_CAP;
    for (const e of hits) {
      const p = { lat: parseFloat(e.lat), lon: parseFloat(e.lon), tags: { [key]: val, name: e.name }, capped };
      if (dist(lat, lon, p.lat, p.lon) <= km) out.push(p);
    }
  }
  return out;
}

export async function fetchAmenities(lat, lon) {
  return (await amenitiesOverpass(lat, lon)) || amenitiesNominatim(lat, lon);
}

const KIND = { highway: 'Road', railway: 'Station', boundary: 'Area', place: 'Area', landuse: 'Area' };

/* Place search. Returns up to 5 matches as {lat, lon, name, area, kind, rough}; [] when nothing matches.
   rough = an area or a road, so the point is only somewhere in it and not at a plot.
   "23.21, 77.43" is read as coordinates. Nominatim first, Open-Meteo as the fallback. */
export async function searchPlaces(q) {
  const c = q.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*°?\s*N?\s*[, ]\s*(-?\d{1,3}(?:\.\d+)?)\s*°?\s*E?\s*$/i);
  if (c && Math.abs(c[1]) <= 90 && Math.abs(c[2]) <= 180) return [{ lat: +c[1], lon: +c[2], name: '', area: '', kind: '' }];

  const j = await getJSON(`https://nominatim.openstreetmap.org/search?format=jsonv2&accept-language=en&limit=5&countrycodes=in&q=${encodeURIComponent(q)}`);
  const seen = new Set(), out = [];
  for (const h of j) {
    const parts = h.display_name.split(',').map(s => s.trim());
    const name = h.name || parts[0];
    const area = parts.filter((s, i) => i > 0 && s !== name && s !== 'India' && !/^\d{6}$/.test(s)).join(', ');
    const key = `${name}|${area}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ lat: parseFloat(h.lat), lon: parseFloat(h.lon), name, area, kind: KIND[h.category] || '', rough: ['Area', 'Road'].includes(KIND[h.category]) });
  }
  if (out.length) return out;

  const j2 = await getJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&country=IN`);
  return (j2.results || []).map(h => ({
    lat: h.latitude, lon: h.longitude, name: h.name, area: [h.admin2, h.admin1].filter(Boolean).join(', '), kind: '', rough: true
  }));
}

const words = s => s.toLowerCase().normalize('NFKD').match(/[\p{L}\p{N}]+/gu) || [];

/* Is this match surely the place that was typed? Its whole name was typed, and nothing was typed that it does not have.
   "Koramangla Bangalor" finds a "Nexus Mall Koramangla", which must not open by itself. */
export function sureMatch(q, hit) {
  if (!hit.name) return true; // typed as coordinates
  const typed = words(q), name = words(hit.name), all = [...name, ...words(hit.area)];
  return name.every(w => typed.includes(w)) && typed.every(w => all.includes(w));
}
