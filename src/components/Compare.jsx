import { useEffect, useRef } from 'react';
import { t, locale } from '../lib/i18n.js';
import { placeText, warningsFor, warningLine, amenityRows } from '../lib/report.js';
import { costFor, inWords } from '../lib/cost.js';
import { fmtKm } from '../lib/geo.js';
import { aqiClass } from '../lib/aqi.js';
import { keyOf, listsFor } from '../data/checklists.js';

const none = () => t('Did not load');

/* Of the items marked important, how many are not ticked yet */
function importantLeft(ticks, lists) {
  let left = 0, all = 0;
  for (const [, list, groups] of lists) {
    groups.forEach((g, gi) => g.items.forEach((it, ii) => { if (it.c) { all++; if (!ticks[keyOf(list, g, gi, it, ii)]) left++; } }));
  }
  return t('{left} of {all}', { left, all });
}

/* One column of facts per place, in the order of ROWS. null = not part of this report */
function factsOf(p, lists, priced) {
  const f = p.facts, warnings = warningsFor(f), near = Object.fromEntries(amenityRows(f, 1).map(r => [r.id, r.nearest[0]]));
  const dist = id => (!f.AM ? none() : near[id] ? fmtKm(near[id].d) : t('None on the map nearby'));
  const aqi = f.A?.aqi, cost = costFor(p.cost || {}, placeText(f));
  return [
    warnings.length ? warningLine(warnings) : f.T ? t('None in the data we have') : none(),
    dist('hospital'), dist('school'), dist('station'),
    aqi == null ? none() : `${aqiClass(aqi)[1]} (${aqi})`,
    !priced ? null : cost.total ? (cost.missing ? t('{n} so far', { n: inWords(cost.total) }) : inWords(cost.total)) : t('No price yet'),
    lists.length ? importantLeft(p.ticks, lists) : null,
    new Date(f.gen).toLocaleString(locale(), { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
  ];
}

/* A native dialog, like the sample papers. On a phone each row is a heading with the places side by side under it,
   so the table roles are written out: changing display can drop them. */
export default function Compare({ places, buyer, purpose, ids, onOpen, onRemove, onClose }) {
  const ref = useRef(null);
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  const close = () => ref.current.close();
  const ROWS = [t('Warnings'), t('Hospital or clinic'), t('School'), t('Railway station'), t('Air when checked'), t('Full cost'), t('Important checks left'), t('Checked on')];
  const lists = listsFor(ids, buyer, purpose), cols = places.map(p => factsOf(p, lists, ids.includes('cost')));

  return (
    <dialog ref={ref} className="docprev compare" aria-labelledby="compare-h" onClose={onClose} onClick={e => { if (e.target === ref.current) close(); }}>
      <div className="docprev-bar">
        <h2 id="compare-h">{t('Compare places')}</h2>
        <button className="docprev-close" onClick={close} aria-label={t('Close')}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>
        </button>
      </div>
      <div className="docprev-body">
        <table role="table" style={{ '--n': places.length }}>
          <thead role="rowgroup">
            <tr role="row">
              <td role="cell" />
              {places.map(p => (
                <th role="columnheader" scope="col" key={`${p.lat},${p.lon}`}>
                  <span>{p.name}</span>
                  {p.rough && <p className="hint">{t('Rough spot, not a plot')}</p>}
                  <button className="link" onClick={() => { close(); onOpen(p); }} aria-label={t('Open {name}', { name: p.name })}>{t('Open')}</button>
                  <button className="link" onClick={() => onRemove(p)} aria-label={t('Remove {name}', { name: p.name })}>{t('Remove')}</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {ROWS.map((r, i) => cols[0][i] != null && (
              <tr role="row" key={r}>
                <th role="rowheader" scope="row">{r}</th>
                {cols.map((c, j) => <td role="cell" key={j}>{c[i]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="hint">{t('Air changes by the hour and the season, so compare it only between places checked close together. No warning does not mean a place is safe.')}</p>
      </div>
    </dialog>
  );
}
