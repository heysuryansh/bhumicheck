import { t } from './i18n.js';

/* India's National Air Quality Index, from the pollution board's own table:
   https://airquality.cpcb.gov.in/ccr_docs/About_AQI.pdf
   Each pollutant gets a score in a straight line between these limits, and the worst score is the index.
   PM2.5, PM10, NO2 and SO2 use the average of 24 hours, ozone and CO the highest average of 8 hours. */
const SCORES = [0, 50, 100, 200, 300, 400];
const LIMITS = {
  pm2_5: [0, 30, 60, 90, 120, 250],
  pm10: [0, 50, 100, 250, 350, 430],
  nitrogen_dioxide: [0, 40, 80, 180, 280, 400],
  sulphur_dioxide: [0, 40, 80, 380, 800, 1600],
  ozone: [0, 50, 100, 168, 208, 748],
  carbon_monoxide: [0, 1000, 2000, 10000, 17000, 34000] // µg/m³ here, mg/m³ in the table
};
const EIGHT_HOURS = ['ozone', 'carbon_monoxide'];
export const POLLUTANTS = Object.keys(LIMITS);

const mean = l => l.reduce((a, b) => a + b, 0) / l.length;

/* Above the last limit the line goes on, up to 500 */
function score(limits, v) {
  const i = Math.min(Math.max(limits.findIndex(l => v <= l), 1), 5), k = v > limits[5] ? 5 : i;
  return Math.min(500, SCORES[k - 1] + (v - limits[k - 1]) / (limits[k] - limits[k - 1]) * (SCORES[k] - SCORES[k - 1]));
}

/* hourly = {pm2_5: [24 values], ...}. The board asks for three pollutants or more, one of them PM. Returns {aqi, worst, pm2_5, pm10} or null.
   worst = the pollutant that sets the index. */
export function indiaAqi(hourly) {
  const got = {};
  for (const k of POLLUTANTS) {
    const l = (hourly?.[k] || []).filter(v => v != null);
    if (l.length < 16) continue; // the board needs 16 of the 24 hours
    got[k] = EIGHT_HOURS.includes(k) ? Math.max(...l.slice(7).map((v, i) => mean(l.slice(i, i + 8)))) : mean(l);
  }
  if (Object.keys(got).length < 3 || (got.pm2_5 == null && got.pm10 == null)) return null;
  const [worst, aqi] = Object.entries(got).map(([k, v]) => [k, score(LIMITS[k], v)]).sort((a, b) => b[1] - a[1])[0];
  return { aqi: Math.round(aqi), worst, pm2_5: got.pm2_5, pm10: got.pm10 };
}

export const pollutantName = k => ({
  pm2_5: 'PM2.5', pm10: 'PM10', ozone: t('ozone'), carbon_monoxide: t('carbon monoxide'), nitrogen_dioxide: t('nitrogen dioxide'), sulphur_dioxide: t('sulphur dioxide')
})[k];

/* [style, label] */
export function aqiClass(v) {
  if (v == null) return ['', ''];
  if (v <= 50) return ['good', t('Good')];
  if (v <= 100) return ['good', t('Satisfactory')];
  if (v <= 200) return ['mod', t('Moderately polluted')];
  if (v <= 300) return ['bad', t('Poor')];
  if (v <= 400) return ['bad', t('Very poor')];
  return ['bad', t('Severe')];
}
