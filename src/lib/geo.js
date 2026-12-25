import { t } from './i18n.js';

export function dist(lat1, lon1, lat2, lon2) {
  const R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLon = (lon2 - lon1) * Math.PI / 180,
    s = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

/* US AQI bands: [style, label] */
export function aqiClass(v) {
  if (v == null) return ['', ''];
  if (v <= 50) return ['good', t('Good')];
  if (v <= 100) return ['mod', t('Moderate')];
  if (v <= 150) return ['bad', t('Unhealthy for sensitive people')];
  if (v <= 200) return ['bad', t('Unhealthy')];
  if (v <= 300) return ['bad', t('Very unhealthy')];
  return ['bad', t('Hazardous')];
}

export const fmtKm = d => (d < 1 ? t('{n} m', { n: Math.round(d * 1000) }) : t('{n} km', { n: d.toFixed(1) }));
