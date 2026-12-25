import Scene from './Scene.jsx';
import { t } from '../lib/i18n.js';
import { placeText, warningsFor, warningLine, amenityRows } from '../lib/report.js';
import { resolveRERA } from '../data/rera.js';
import { listsFor } from '../data/checklists.js';
import { aqiClass, fmtKm } from '../lib/geo.js';
import { inWords } from '../lib/cost.js';
import { progress } from './CheckGroups.jsx';

/* The answer first: this place drawn from its own data, with the same facts in words beside it */
export default function Picture({ data, ticks, cost, buyer, purpose, ids, next }) {
  const warnings = warningsFor(data);
  const aqi = data.A?.current?.us_aqi;
  const rows = amenityRows(data, 1).filter(r => r.count && ['hospital', 'school', 'station'].includes(r.id));
  const nearest = id => rows.find(r => r.id === id)?.nearest[0];
  const school = nearest('school'), hospital = nearest('hospital');
  const rera = resolveRERA(placeText(data).state);
  // The building stands for the builder's checks and the papers for the documents. For a tenant: the visit and the rent checks.
  const renting = purpose === 'renting', lists = listsFor(ids, buyer, purpose), priced = ids.includes('cost') && cost.total;
  const share = id => { const l = lists.find(([k]) => k === id), p = l && progress(l[1], l[2], ticks); return p ? p.done / p.total : 0; };
  const papers = share(renting ? 'rent' : 'documents');

  const live = {
    water: warnings.some(w => w.water),
    school: school && `${t('School')} ${fmtKm(school.d)}`,
    hospital: hospital && `${hospital.tags.amenity === 'clinic' ? t('Clinic') : t('Hospital')} ${fmtKm(hospital.d)}`,
    air: aqi != null && `AQI ${Math.round(aqi)}`,
    clouds: aqi == null || aqi <= 50 ? 0 : aqi <= 100 ? 1 : aqi <= 150 ? 2 : 3,
    floors: Math.round(4 * share(renting ? 'visit' : 'builder')),
    cost: priced && inWords(cost.total),
    ticks: papers ? Math.floor(3 * papers) : null
  };

  const wait = t('Loading…'), none = t('Did not load');
  const count = Object.keys(ticks).length;
  const facts = [
    [t('Warnings'), warnings.length ? warningLine(warnings)
      : data.T === undefined || data.W === undefined ? wait
        : data.T === null ? none : t('None in the data we have. Ask about flooding.'), warnings.length > 0],
    [t('Nearest'), data.AM === undefined ? wait : data.AM === null ? none
      : rows.map(r => `${r.one} ${fmtKm(r.nearest[0].d)}`).join(', ') || t('Nothing on the map nearby')],
    [t('Air now'), data.A === undefined ? wait : aqi == null ? none : `${aqiClass(aqi)[1]} (${Math.round(aqi)})`],
    [t('Next step'), next ? t(next)
      : data.P === undefined ? wait : rera.n ? t('Look up the project on {name}', { name: rera.n }) : t('Check the approvals with the planning office')],
    ...(priced ? [[cost.missing ? t('Cost so far') : t('Full cost'), inWords(cost.total)]] : []),
    [t('Your ticks'), count ? t('{n} so far', { n: count }) : t('None yet')]
  ];
  return (
    <div className="picture">
      <div className="picture-in">
        <Scene live={live} />
        <dl className="summary">
          {facts.map(([k, v, warn]) => <div key={k} className={warn ? 'is-warn' : ''}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <p className="hint no-print">{renting ? t('The building and papers appear as you tick the site visit and the rent checks.')
          : ids.includes('cost') ? t('The building, coins and papers appear as you check the builder, work out the cost and collect documents.')
            : ids.includes('builder') && t('The building and papers appear as you check the builder and collect documents.')} {t('It is a drawing, not a map of the plot.')}</p>
      </div>
    </div>
  );
}
