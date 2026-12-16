import Section, { Skel } from './Section.jsx';
import { aqiClass } from '../lib/geo.js';

const Metric = ({ l, v, u, pill }) => (
  <div className="metric">
    <div className="ml">{l}</div>
    <div className="mv">{v}</div>
    {u ? <div className="mu">{u}</div> : null}
    {pill}
  </div>
);

export default function Environment({ data }) {
  if (data.loading) return <Section num="02" title="Environment & Livability" tag="Open-Meteo · live"><Skel /></Section>;
  const W = data.W || {}, A = data.A || {};
  const cur = W.current || {}, air = A.current || {};
  const aqi = air.us_aqi != null ? Math.round(air.us_aqi) : null;
  const [ac, al] = aqiClass(aqi);
  const tmax = W.daily ? Math.round(Math.max(...W.daily.temperature_2m_max)) : null;
  const tmin = W.daily ? Math.round(Math.min(...W.daily.temperature_2m_min)) : null;
  const rain7 = W.daily ? Math.round(W.daily.precipitation_sum.reduce((a, b) => a + b, 0)) : null;
  return (
    <Section num="02" title="Environment & Livability" tag="Open-Meteo · live">
      <div className="metrics">
        <Metric l="Air Quality (US AQI)" v={aqi != null ? aqi : '—'} u="nearest grid" pill={<span className={`pill ${ac}`}>{al}</span>} />
        <Metric l="PM2.5" v={air.pm2_5 != null ? Math.round(air.pm2_5) : '—'} u="µg/m³" />
        <Metric l="PM10" v={air.pm10 != null ? Math.round(air.pm10) : '—'} u="µg/m³" />
        <Metric l="Temp now" v={cur.temperature_2m != null ? Math.round(cur.temperature_2m) + '°' : '—'} u={cur.relative_humidity_2m != null ? cur.relative_humidity_2m + '% humidity' : ''} />
        <Metric l="7-day range" v={tmin != null ? `${tmin}–${tmax}°` : '—'} u="forecast min–max" />
        <Metric l="Rain (7-day)" v={rain7 != null ? rain7 : '—'} u="mm forecast" />
      </div>
      <div className="note">
        Air quality is the <b>nearest-grid model estimate</b> from Open-Meteo (CAMS), not a CPCB station reading <span className="inf">INFERENCE</span>. Weather is current + 7-day forecast, not climate normals. For station-grade AQI cross-check CPCB (cpcb.nic.in) or the Sameer app.
      </div>
    </Section>
  );
}
