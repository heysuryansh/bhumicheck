import Section, { Loading, Failed, Ext } from './Section.jsx';
import { aqiClass } from '../lib/geo.js';
import { weatherOf } from '../lib/report.js';

export default function Environment({ data, onRetry }) {
  const air = data.A?.current;
  const aqi = air?.us_aqi != null ? Math.round(air.us_aqi) : null;
  const [cls, label] = aqiClass(aqi);
  const w = weatherOf(data);

  return (
    <Section id="air" title="Air and weather">
      {data.A === undefined ? <Loading>Loading air quality…</Loading>
        : aqi == null ? <Failed onRetry={() => onRetry('A')}>Air quality did not load.</Failed> : (
          <div className="air">
            <div className="air-num">{aqi}</div>
            <div>
              <span className={`pill ${cls}`}>{label}</span>
              <p>US air quality index right now. PM2.5 is {Math.round(air.pm2_5)} and PM10 is {Math.round(air.pm10)} µg/m³.</p>
            </div>
          </div>
        )}
      {data.W === undefined ? <Loading>Loading weather…</Loading>
        : w.now == null ? <Failed onRetry={() => onRetry('W')}>Weather did not load.</Failed> : (
          <p>It is {w.now}°C now{w.humidity != null && <> with {w.humidity}% humidity</>}. Over the next 7 days expect {w.min} to {w.max}°C and {w.rain} mm of rain.</p>
        )}
      <p className="hint">Air is a model estimate for the wider area, for this hour only. It changes a lot by season, so compare with the nearest station on <Ext href="https://airquality.cpcb.gov.in/AQI_India/">the pollution board's site</Ext>.</p>
    </Section>
  );
}
