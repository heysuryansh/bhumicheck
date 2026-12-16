import { useMemo, useState } from 'react';
import Section from './Section.jsx';
import { CHECKLIST } from '../data/checklists.js';
import DocPreview from './DocPreview.jsx';

const clKey = (tab, gi, ii) => `${tab}-${gi}-${ii}`;

export default function DocChecklist({ activeTab, setActiveTab, clState, setClState }) {
  const data = CHECKLIST[activeTab];
  const { done, total } = useMemo(() => {
    let d = 0, t = 0;
    data.forEach((g, gi) => g.items.forEach((_, ii) => { t++; if (clState[clKey(activeTab, gi, ii)]) d++; }));
    return { done: d, total: t };
  }, [data, clState, activeTab]);
  const pct = total ? Math.round(done / total * 100) : 0;
  const [preview, setPreview] = useState(null);

  return (
    <Section num="07" title="Document Checklist — Resident & NRI" tag="interactive">
      <div className="tabs no-print">
        <div className={`tab ${activeTab === 'resident' ? 'active' : ''}`} onClick={() => setActiveTab('resident')}>🇮🇳 Resident Buyer</div>
        <div className={`tab ${activeTab === 'nri' ? 'active' : ''}`} onClick={() => setActiveTab('nri')}>✈️ NRI Buyer</div>
      </div>
      <div className="progress-wrap">
        <div className="progress-bar"><div className="progress-fill" style={{ width: pct + '%' }} /></div>
        <div className="progress-lbl">
          <span>{done} of {total} collected · {pct}%</span>
          <span>{activeTab === 'resident' ? 'Resident · India' : 'NRI / OCI'}</span>
        </div>
      </div>
      <div>
        {data.map((grp, gi) => (
          <div className="clgroup" key={grp.g}>
            <h4>{grp.g} <span className="cnt">{grp.items.length} docs</span></h4>
            {grp.items.map((it, ii) => {
              const key = clKey(activeTab, gi, ii);
              const on = !!clState[key];
              return (
                <div className={`clitem ${on ? 'checked' : ''}`} key={key}
                  onClick={() => setClState(s => ({ ...s, [key]: !s[key] }))}>
                  <div className="clbox">✓</div>
                  <div className="cltext">
                    <b>{it.t}{it.c && <span className="crit">CRITICAL</span>}</b>
                    <span>{it.d}</span>
                  </div>
                  {it.p && (
                    <button className="docprev-btn no-print" title="See a sample of this document"
                      onClick={(e) => { e.stopPropagation(); setPreview(it.p); }}>
                      👁 Sample
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="note" style={{ margin: '14px 18px' }}>
        Tick items as you collect them — the bar tracks your readiness, ticks persist in this browser, and ticked items carry into the PDF. <span className="crit">CRITICAL</span> items are deal-breakers if missing. General guidance across states; exact documents vary by state &amp; property type. Items marked <b>👁 Sample</b> open an illustrative specimen so you know what the paper looks like. <b>Not legal advice</b> — engage a property lawyer for title verification.
      </div>
      <DocPreview id={preview} onClose={() => setPreview(null)} />
    </Section>
  );
}
