import Scene from './Scene.jsx';
import { t } from '../lib/i18n.js';
import { placeText, warningsFor, warningLine, amenityRows } from '../lib/report.js';
import { resolveRERA } from '../data/rera.js';
import { listsFor } from '../data/checklists.js';
import { fmtKm } from '../lib/geo.js';
import { aqiClass } from '../lib/aqi.js';
import { inWords } from '../lib/cost.js';
import { progress } from './CheckGroups.jsx';
import { goTo } from './Section.jsx';

/* The answer first: this place drawn from its own data, with the same facts in words beside it, and the next step.
   Only facts from the sections that are showing. */
export default function Picture({ data, ticks, cost, buyer, purpose, ids, next, to }) {
  const warnings = warningsFor(data);
  const has = id => ids.includes(id);
  const aqi = has('air') ? data.A?.aqi : null;
  const rows = !has('nearby') ? [] : amenityRows(data, 1).filter(r => r.count && ['hospital', 'school', 'station'].includes(r.id));
  const nearest = id => rows.find(r => r.id === id)?.nearest[0];
  const school = nearest('school'), hospital = nearest('hospital');
  const rera = resolveRERA(placeText(data).state);
  // The building stands for the builder's checks and the papers for the documents. For a tenant: the visit and the rent checks.
  const renting = purpose === 'renting', lists = listsFor(ids, buyer, purpose), priced = has('cost') && cost.total;
  const share = id => { const l = lists.find(([k]) => k === id), p = l && progress(l[1], l[2], ticks); return p ? p.done / p.total : 0; };
  const papers = share(renting ? 'rent' : 'documents');

  const live = {
    water: warnings.some(w => w.water),
    school: school && `${t('School')} ${fmtKm(school.d)}`,
    hospital: hospital && `${hospital.tags.amenity === 'clinic' ? t('Clinic') : t('Hospital')} ${fmtKm(hospital.d)}`,
    air: aqi != null && `AQI ${aqi}`,
    clouds: aqi == null || aqi <= 50 ? 0 : aqi <= 100 ? 1 : aqi <= 200 ? 2 : 3,
    floors: Math.round(4 * share(renting ? 'visit' : 'builder')),
    cost: priced && inWords(cost.total),
    ticks: papers ? Math.floor(3 * papers) : null
  };

  const wait = t('Loading…'), none = t('Did not load');
  const sum = lists.map(([, l, groups]) => progress(l, groups, ticks)).reduce((a, b) => ({ done: a.done + b.done, total: a.total + b.total }), { done: 0, total: 0 });
  // With no step of its own, the next one is the state's RERA portal, or the planning office where there is none
  const [step, at] = next ? [t(next), to] : data.P === undefined ? [] : rera.n ? [t('Look up the project on {name}', { name: rera.n }), 'rera'] : [t('Check the approvals with the planning office'), 'zoning'];
  const facts = [
    [t('Warnings'), warnings.length ? warningLine(warnings)
      : data.T === undefined || data.W === undefined ? wait
        : data.T === null ? none : t('None in the data we have. Ask about flooding.'), warnings.length > 0],
    has('nearby') && [t('Nearest'), data.AM === undefined ? wait : data.AM === null ? none
      : rows.map(r => `${r.one} ${fmtKm(r.nearest[0].d)}`).join(', ') || t('Nothing on the map nearby')],
    has('air') && [t('Air today'), data.A === undefined ? wait : aqi == null ? none : `${aqiClass(aqi)[1]} (${aqi})`],
    ...(priced ? [[cost.missing ? t('Cost so far') : t('Full cost'), inWords(cost.total)]] : []),
    sum.total > 0 && [t('Checks done'), <>{t('{done} of {total}', sum)} <span className="saved-here">{t('Saved on this device only.')}</span></>],
    [t('Next step'), step ? <button className="btn main no-print" onClick={() => goTo(at)}>{step}</button> : wait]
  ].filter(Boolean);
  return (
    <div className="picture">
      <div className="picture-in">
        <Scene live={live} />
        <dl className="summary">
          {facts.map(([k, v, warn]) => <div key={k} className={warn ? 'is-warn' : ''}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <p className="hint no-print">{renting ? t('The building and papers appear as you tick the site visit and the rent checks.')
          : has('cost') ? t('The building, coins and papers appear as you check the builder, work out the cost and collect documents.')
            : has('builder') && t('The building and papers appear as you check the builder and collect documents.')} {t('It is a drawing, not a map of the plot.')}</p>
      </div>
    </div>
  );
}
