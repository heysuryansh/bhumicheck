import { keyOf } from '../data/checklists.js';
import { Ext } from './Section.jsx';
import { t } from '../lib/i18n.js';

export function progress(list, groups, ticks) {
  let done = 0, total = 0;
  groups.forEach((g, gi) => g.items.forEach((it, ii) => { total++; if (ticks[keyOf(list, g, gi, it, ii)]) done++; }));
  return { done, total };
}

export const Progress = ({ done, total, line }) => (
  <div className="progress">
    <span>{t(line, { done, total })}</span>
    <progress value={done} max={total} aria-hidden="true" />
  </div>
);

/* Groups start folded so a long list stays short, with the first few items named so it is clear what is inside.
   Printing opens them all (see App.jsx). */
export default function CheckGroups({ list, groups, ticks, onTick, onSample, mark = 'Important' }) {
  return groups.map((grp, gi) => {
    const done = grp.items.filter((it, ii) => ticks[keyOf(list, grp, gi, it, ii)]).length;
    return (
      <details className="clgroup" key={list + grp.g}>
        <summary>
          <div className="cl-head"><h4>{t(grp.g)}</h4><p className="peek">{grp.items.slice(0, 3).map(it => t(it.t)).join(', ')}{grp.items.length > 3 && '…'}</p></div>
          <span className="count">{t('{done} of {total}', { done, total: grp.items.length })}</span>
        </summary>
        {grp.items.map((it, ii) => {
          const key = keyOf(list, grp, gi, it, ii);
          return (
            <div className="clitem" key={key}>
              <label>
                <input type="checkbox" checked={!!ticks[key]} onChange={e => onTick(key, e.target.checked)} />
                <span className="cltext">
                  <span className="cltitle">{t(it.t)}{it.c && <span className="crit">{t(mark)}</span>}</span>
                  {it.r && <span><b>{t('Red flag:')}</b> {t(it.r)}</span>}
                  <span>{it.r && <b>{t('Ask for:')} </b>}{t(it.d)}</span>
                </span>
              </label>
              {it.u && <Ext className="link" href={it.u}>{t(it.l)}</Ext>}
              {it.p && (
                <button className="link no-print" onClick={() => onSample(it.p)} aria-label={`${t('See a sample')}: ${t(it.t)}`}>{t('See a sample')}</button>
              )}
            </div>
          );
        })}
      </details>
    );
  });
}
