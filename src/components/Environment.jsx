import Section, { Loading, Failed, Ext } from './Section.jsx';
import { aqiClass } from '../lib/geo.js';
import { weatherOf } from '../lib/report.js';
import { t, tx } from '../lib/i18n.js';

export default function Environment({ data, onRetry }) {
  const air = data.A?.current;
  const aqi = air?.us_aqi != null ? Math.round(air.us_aqi) : null;
  const [cls, label] = aqiClass(aqi);
  const w = weatherOf(data);

  return (
    <Section id="air" title={t('Air and weather')}>
      {data.A === undefined ? <Loading>{t('Loading air quality…')}</Loading>
        : aqi == null ? <Failed onRetry={() => onRetry('A')}>{t('Air quality did not load.')}</Failed> : (
          <div className="air">
            <div className="air-num">{aqi}</div>
            <div>
              <span className={`pill ${cls}`}>{label}</span>
              <p>{t('US air quality index right now. PM2.5 is {a} and PM10 is {b} µg/m³.', { a: Math.round(air.pm2_5), b: Math.round(air.pm10) })}</p>
            </div>
          </div>
        )}
      {data.W === undefined ? <Loading>{t('Loading weather…')}</Loading>
        : w.now == null ? <Failed onRetry={() => onRetry('W')}>{t('Weather did not load.')}</Failed> : (
          <p>
            {w.humidity != null ? t('It is {now}°C now with {h}% humidity.', { now: w.now, h: w.humidity }) : t('It is {now}°C now.', { now: w.now })}
            {' '}{t('Over the next 7 days expect {min} to {max}°C and {rain} mm of rain.', w)}
          </p>
        )}
      <p className="hint">{tx('Air is a model estimate for the wider area, for this hour only. It changes a lot by season, so compare with the nearest station on {link}.', { link: <Ext href="https://airquality.cpcb.gov.in/AQI_India/">{t("the pollution board's site")}</Ext> })}</p>
    </Section>
  );
}
