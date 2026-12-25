import { useState } from 'react';
import Section from './Section.jsx';
import { CHECKLIST } from '../data/checklists.js';
import DocPreview from './DocPreview.jsx';
import CheckGroups, { Progress, progress } from './CheckGroups.jsx';

export default function DocChecklist({ activeTab, setActiveTab, clState, setClState }) {
  const data = CHECKLIST[activeTab];
  const [preview, setPreview] = useState(null);

  return (
    <Section num="07" title="Document Checklist — Resident & NRI" tag="interactive">
      <div className="tabs no-print">
        <div className={`tab ${activeTab === 'resident' ? 'active' : ''}`} onClick={() => setActiveTab('resident')}>🇮🇳 Resident Buyer</div>
        <div className={`tab ${activeTab === 'nri' ? 'active' : ''}`} onClick={() => setActiveTab('nri')}>✈️ NRI Buyer</div>
      </div>
      <Progress {...progress(activeTab, data, clState)} verb="collected" label={activeTab === 'resident' ? 'Resident · India' : 'NRI / OCI'} />
      <CheckGroups list={activeTab} groups={data} unit="docs" clState={clState} setClState={setClState} onSample={setPreview} />
      <div className="note" style={{ margin: '14px 18px' }}>
        Tick items as you collect them — the bar tracks your readiness, ticks persist in this browser, and ticked items carry into the PDF. <span className="crit">CRITICAL</span> items are deal-breakers if missing. General guidance across states; exact documents vary by state &amp; property type. Items marked <b>👁 Sample</b> open an illustrative specimen so you know what the paper looks like. <b>Not legal advice</b> — engage a property lawyer for title verification.
      </div>
      <DocPreview id={preview} onClose={() => setPreview(null)} />
    </Section>
  );
}
