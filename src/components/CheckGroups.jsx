import { clKey } from '../data/checklists.js';

export function progress(list, groups, clState) {
  let done = 0, total = 0;
  groups.forEach((g, gi) => g.items.forEach((_, ii) => { total++; if (clState[clKey(list, gi, ii)]) done++; }));
  return { done, total, pct: total ? Math.round(done / total * 100) : 0 };
}

export function Progress({ done, total, pct, verb, label }) {
  return (
    <div className="progress-wrap">
      <div className="progress-bar"><div className="progress-fill" style={{ width: pct + '%' }} /></div>
      <div className="progress-lbl">
        <span>{done} of {total} {verb} · {pct}%</span>
        <span>{label}</span>
      </div>
    </div>
  );
}

export default function CheckGroups({ list, groups, unit, clState, setClState, onSample }) {
  return (
    <div>
      {groups.map((grp, gi) => (
        <div className="clgroup" key={grp.g}>
          <h4>{grp.g} <span className="cnt">{grp.items.length} {unit}</span></h4>
          {grp.items.map((it, ii) => {
            const key = clKey(list, gi, ii);
            const on = !!clState[key];
            return (
              <div className={`clitem ${on ? 'checked' : ''}`} key={key}
                onClick={() => setClState(s => ({ ...s, [key]: !s[key] }))}>
                <div className="clbox">✓</div>
                <div className="cltext">
                  <b>{it.t}{it.c && <span className="crit">CRITICAL</span>}</b>
                  {it.r ? (
                    <>
                      <span className="flag"><strong>Red flag</strong> {it.r}</span>
                      <span className="flag"><strong>Ask for</strong> {it.d}</span>
                    </>
                  ) : <span>{it.d}</span>}
                </div>
                {it.p && (
                  <button className="docprev-btn no-print" title="See a sample of this document"
                    onClick={(e) => { e.stopPropagation(); onSample(it.p); }}>
                    👁 Sample
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
