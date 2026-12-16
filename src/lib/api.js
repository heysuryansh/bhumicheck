/* Live, free, key-less endpoints — all verified working 02-Jul-2026.
   Nominatim usage policy: ≤1 req/s, no heavy bulk use. */
import { NUIS_BY_STATE } from '../data/masterplans.js';

export async function fetchPlace(lat, lon) {
  const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`);
  return await r.json();
}

export async function fetchWeather(lat, lon) {
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&forecast_days=7`);
  return await r.json();
}

export async function fetchAir(lat, lon) {
  const r = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone`);
  return await r.json();
}

export async function fetchAmenities(lat, lon) {
  const q = `[out:json][timeout:12];(node["amenity"~"hospital|clinic"](around:2500,${lat},${lon});node["amenity"="school"](around:2500,${lat},${lon});node["amenity"~"bank|atm"](around:2500,${lat},${lon});node["amenity"="pharmacy"](around:2500,${lat},${lon});node["railway"="station"](around:6000,${lat},${lon}););out body 60;`;
  const mirrors = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
  ];
  for (const m of mirrors) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 12000);
    try {
      const r = await fetch(m, { method: 'POST', body: q, signal: ctrl.signal });
      clearTimeout(t);
      if (!r.ok) continue;
      const j = await r.json();
      if (j && j.elements) return j.elements;
    } catch (e) { clearTimeout(t); }
  }
  return null;
}

/* ISRO Bhuvan NUIS 1:10k urban land-use — GetFeatureInfo by coordinate.
   Existing land use, NOT the proposed statutory zone. Verified live 02-Jul-2026. */
export async function fetchNUIS(lat, lon, state) {
  const hit = NUIS_BY_STATE.find(x => x[0].test(state || ''));
  if (!hit) return null;
  const d = 0.02, bbox = [lon - d, lat - d, lon + d, lat + d].join(',');
  for (const layer of hit[1]) {
    try {
      const u = 'https://bhuvan-vec1.nrsc.gov.in/bhuvan/wms?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetFeatureInfo&LAYERS=' + layer +
        '&QUERY_LAYERS=' + layer + '&SRS=EPSG:4326&BBOX=' + bbox +
        '&WIDTH=101&HEIGHT=101&X=50&Y=50&INFO_FORMAT=application/json&FEATURE_COUNT=1';
      const r = await fetch(u, { signal: AbortSignal.timeout(9000) });
      if (!r.ok) continue;
      const j = await r.json();
      const p = j.features && j.features[0] && j.features[0].properties;
      if (p) {
        const cls = p.LU_Class || p.lu_class || p.LANDUSE || p.landuse || p.CLASS ||
          Object.values(p).find(v => typeof v === 'string');
        if (cls) return { cls: String(cls), layer };
      }
    } catch (e) { /* try next layer */ }
  }
  return null;
}

/* Geocoding: Nominatim first (better Indian locality resolution), Open-Meteo fallback. */
export async function searchPlace(q) {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&q=${encodeURIComponent(q)}`);
  const j = await r.json();
  if (Array.isArray(j) && j.length) return { lat: parseFloat(j[0].lat), lon: parseFloat(j[0].lon) };
  const r2 = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&country=IN`);
  const j2 = await r2.json();
  if (j2.results && j2.results.length) return { lat: j2.results[0].latitude, lon: j2.results[0].longitude };
  return null;
}
