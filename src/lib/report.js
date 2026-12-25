/* What the report says about a place. The page and the PDF both read from here, so they cannot disagree. */
import { dist } from './geo.js';
import { t, isHindi } from './i18n.js';

/* data fields: undefined = still loading, null = could not load */
const CODE = /^[a-z]{0,4}[\s-]*\d+[a-z]?$/i;

export function placeText(data) {
  const a = data.P?.address || {};
  // Road and block numbers, such as "MD3118" or "E-4", mean nothing to a reader, so a landmark is better
  const named = [a.suburb, a.neighbourhood, a.residential, a.village, a.town, a.road].find(s => s && !CODE.test(s));
  const mark = data.P?.name && !CODE.test(data.P.name) && data.P.name;
  const title = data.label || named || (mark && t('Near {name}', { name: mark })) || a.city || t('Selected point');
  const city = a.city || a.town || a.village || a.county || a.state_district || '';
  const area = [city, a.state].filter((s, i, l) => s && s !== title && l.indexOf(s) === i).join(', ');
  return {
    title, city,
    area: [area, a.postcode].filter(Boolean).join(' '),
    coords: `${data.lat.toFixed(5)}, ${data.lon.toFixed(5)}`,
    district: a.state_district || a.county || a.city || '',
    state: a.state || '',
    outside: !!a.country_code && a.country_code !== 'in'
  };
}

export const heightOf = data => {
  const h = data.W?.elevation ?? data.T?.here;
  return typeof h === 'number' ? Math.round(h) : null;
};

export function weatherOf(data) {
  const cur = data.W?.current || {}, d = data.W?.daily;
  return {
    now: cur.temperature_2m != null ? Math.round(cur.temperature_2m) : null,
    humidity: cur.relative_humidity_2m ?? null,
    min: d ? Math.round(Math.min(...d.temperature_2m_min)) : null,
    max: d ? Math.round(Math.max(...d.temperature_2m_max)) : null,
    rain: d ? Math.round(d.precipitation_sum.reduce((x, y) => x + y, 0)) : null
  };
}

/* Only warnings that the data supports. No warning never means "safe", so there is no all-clear.
   water = about flooding or standing water; the picture then shows the lake reaching the plot. */
export function warningsFor(data) {
  const out = [], T = data.T, h = heightOf(data), { rain } = weatherOf(data);
  if (h != null && h < 10) {
    out.push({ water: true, title: t('Low ground: {h} m above sea level', { h }), text: t('Low land near the sea or a river floods more easily.') });
  }
  if (T && T.below >= 3 && T.shareHigher >= 0.75) {
    out.push({ water: true, title: t('Lower than the land around it'), text: t('About {n} m below most of the land within 1 km. Rainwater may collect here.', { n: Math.round(T.below) }) });
  }
  if (T && T.seaKm != null) {
    out.push({
      title: t('Sea or tidal water within about {d}', { d: T.seaKm < 1 ? t('{n} m', { n: T.seaKm * 1000 }) : t('{n} km', { n: T.seaKm }) }),
      text: t('Coastal rules (CRZ) may limit what can be built. Ask the seller for the coastal clearance.')
    });
  }
  if (rain != null && rain > 120) {
    out.push({ water: true, title: t('Heavy rain expected: {n} mm in 7 days', { n: rain }), text: t('A good week to visit and look for waterlogging.') });
  }
  return out;
}

export const AMENITIES = [
  ['hospital', 'Hospitals and clinics', 'Hospital or clinic', e => /^(hospital|clinic)$/.test(e.tags?.amenity || '')],
  ['school', 'Schools', 'School', e => e.tags?.amenity === 'school'],
  ['bank', 'Banks and ATMs', 'Bank or ATM', e => /^(bank|atm)$/.test(e.tags?.amenity || '')],
  ['pharmacy', 'Pharmacies', 'Pharmacy', e => e.tags?.amenity === 'pharmacy'],
  ['station', 'Railway stations', 'Railway station', e => e.tags?.railway === 'station']
];

/* One row per kind, nearest first: {id, title, one, count, capped, nearest: [{name, d, lat, lon}]} */
export function amenityRows(data, top = 3) {
  if (!data?.AM) return [];
  return AMENITIES.map(([id, title, one, test]) => {
    const l = data.AM.filter(test).map(e => ({
      lat: e.lat, lon: e.lon, capped: e.capped, tags: e.tags,
      name: e.tags.name || e.tags.brand || e.tags.operator || t('{kind}, name not listed', { kind: t(one) }),
      d: dist(data.lat, data.lon, e.lat, e.lon)
    })).sort((a, b) => a.d - b.d);
    return { id, title: t(title), one: t(one), count: l.length, capped: l.some(e => e.capped), nearest: l.slice(0, top) };
  });
}

/* All warnings on one line */
export const warningLine = warnings => warnings.map(w => w.title).join(isHindi() ? '। ' : '. ');

/* The facts of a place, small enough to keep in the browser for comparing. The same shape as data,
   with only the nearest of each kind, so everything above works on it too. */
export function snapshot(data) {
  const a = data.P?.address || {};
  return {
    lat: data.lat, lon: data.lon, label: data.label, gen: data.gen.toISOString(),
    P: { name: data.P?.name, address: Object.fromEntries(['suburb', 'neighbourhood', 'residential', 'village', 'town', 'road', 'city', 'county', 'state_district', 'state', 'postcode', 'country_code'].filter(k => a[k]).map(k => [k, a[k]])) },
    W: data.W ? { elevation: data.W.elevation } : null, // no rain forecast: it would be old by the time it is compared
    T: data.T || null,
    A: data.A ? { aqi: data.A.aqi } : null,
    AM: data.AM ? amenityRows(data, 1).flatMap(r => r.nearest.map(({ lat, lon, tags: g }) => ({ lat, lon, tags: { name: g.name || g.brand || g.operator, amenity: g.amenity, railway: g.railway } }))) : null
  };
}
