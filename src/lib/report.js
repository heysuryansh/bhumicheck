/* What the report says about a place. The page and the PDF both read from here, so they cannot disagree. */
import { dist } from './geo.js';

/* data fields: undefined = still loading, null = could not load */
export function placeText(data) {
  const a = data.P?.address || {};
  const title = data.label || a.suburb || a.neighbourhood || a.village || a.town || a.road || a.city || 'Selected point';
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

/* Only warnings that the data supports. No warning never means "safe", so there is no all-clear. */
export function warningsFor(data) {
  const out = [], T = data.T, h = heightOf(data), { rain } = weatherOf(data);
  if (h != null && h < 10) {
    out.push({ title: `Low ground: ${h} m above sea level`, text: 'Low land near the sea or a river floods more easily.' });
  }
  if (T && T.below >= 3 && T.shareHigher >= 0.75) {
    out.push({ title: 'Lower than the land around it', text: `About ${Math.round(T.below)} m below most of the land within 1 km. Rainwater may collect here.` });
  }
  if (T && T.seaKm != null) {
    out.push({
      title: `Sea or tidal water within about ${T.seaKm < 1 ? T.seaKm * 1000 + ' m' : T.seaKm + ' km'}`,
      text: 'Coastal rules (CRZ) may limit what can be built. Ask the seller for the coastal clearance.'
    });
  }
  if (rain != null && rain > 120) {
    out.push({ title: `Heavy rain expected: ${rain} mm in 7 days`, text: 'A good week to visit and look for waterlogging.' });
  }
  return out;
}

export const AMENITIES = [
  ['Hospitals and clinics', 'Hospital or clinic', e => /^(hospital|clinic)$/.test(e.tags?.amenity || '')],
  ['Schools', 'School', e => e.tags?.amenity === 'school'],
  ['Banks and ATMs', 'Bank or ATM', e => /^(bank|atm)$/.test(e.tags?.amenity || '')],
  ['Pharmacies', 'Pharmacy', e => e.tags?.amenity === 'pharmacy'],
  ['Railway stations', 'Railway station', e => e.tags?.railway === 'station']
];

/* One row per kind, nearest first: {title, one, count, capped, nearest: [{name, d, lat, lon}]} */
export function amenityRows(data, top = 3) {
  if (!data?.AM) return [];
  return AMENITIES.map(([title, one, test]) => {
    const l = data.AM.filter(test).map(e => ({
      lat: e.lat, lon: e.lon, capped: e.capped,
      name: e.tags.name || e.tags.brand || e.tags.operator || `${one}, name not listed`,
      d: dist(data.lat, data.lon, e.lat, e.lon)
    })).sort((a, b) => a.d - b.d);
    return { title, one, count: l.length, capped: l.some(e => e.capped), nearest: l.slice(0, top) };
  });
}
