import { clKey } from '../data/checklists.js';
import { Ext } from './Section.jsx';

export function progress(list, groups, ticks) {
  let done = 0, total = 0;
  groups.forEach((g, gi) => g.items.forEach((_, ii) => { total++; if (ticks[clKey(list, gi, ii)]) done++; }));
  return { done, total };
}

export const Progress = ({ done, total, verb }) => (
  <div className="progress">
    <span>{done} of {total} {verb}</span>
    <progress value={done} max={total} aria-hidden="true" />
  </div>
);

/* Groups fold so a long list stays short. Printing opens them all (see App.jsx). */
export default function CheckGroups({ list, groups, ticks, onTick, onSample, openFirst, mark = 'Important' }) {
  return groups.map((grp, gi) => {
    const done = grp.items.filter((_, ii) => ticks[clKey(list, gi, ii)]).length;
    return (
      <details className="clgroup" key={list + grp.g} open={!!openFirst && gi === 0}>
        <summary><h4>{grp.g}</h4><span className="count">{done} of {grp.items.length}</span></summary>
        {grp.items.map((it, ii) => {
          const key = clKey(list, gi, ii);
          return (
            <div className="clitem" key={key}>
              <label>
                <input type="checkbox" checked={!!ticks[key]} onChange={e => onTick(key, e.target.checked)} />
                <span className="cltext">
                  <span className="cltitle">{it.t}{it.c && <span className="crit">{mark}</span>}</span>
                  {it.r && <span><b>Red flag:</b> {it.r}</span>}
                  <span>{it.r && <b>Ask for: </b>}{it.d}</span>
                </span>
              </label>
              {it.u && <Ext className="link" href={it.u}>{it.l}</Ext>}
              {it.p && (
                <button className="link no-print" onClick={() => onSample(it.p)} aria-label={`See a sample: ${it.t}`}>See a sample</button>
              )}
            </div>
          );
        })}
      </details>
    );
  });
}
