import Section, { Loading, Failed } from './Section.jsx';
import { amenityRows } from '../lib/report.js';
import { fmtKm } from '../lib/geo.js';
import { t } from '../lib/i18n.js';

export default function Connectivity({ data, onRetry }) {
  const rows = amenityRows(data);
  return (
    <Section id="nearby" title={t("What's nearby")}>
      {data.AM === undefined ? <Loading>{t('Looking for hospitals, schools and stations. This can take 20 seconds.')}</Loading>
        : data.AM === null ? <Failed onRetry={() => onRetry('AM')}>{t('The nearby places did not load. The free map service may be busy.')}</Failed> : (
          <>
            <div className="amenities">
              {rows.map(r => (
                <div key={r.id}>
                  <h4>{r.title} <span className="count">{r.count}{r.capped ? '+' : ''}</span></h4>
                  {r.count ? (
                    <ul>{r.nearest.map((p, i) => <li key={i}><span>{p.name}</span><span>{fmtKm(p.d)}</span></li>)}</ul>
                  ) : <p className="hint">{t('None on the map nearby')}</p>}
                </div>
              ))}
            </div>
            <p className="hint">{t('Straight-line distances within 2.5 km, or 6 km for stations. The dots on the map show these places. The data is from OpenStreetMap, which misses some.')}</p>
          </>
        )}
    </Section>
  );
}
