import { useState } from 'react';
import Section from './Section.jsx';
import { CHECKLIST } from '../data/checklists.js';
import DocPreview from './DocPreview.jsx';
import CheckGroups, { Progress, progress } from './CheckGroups.jsx';

export default function DocChecklist({ buyer, setBuyer, ticks, onTick }) {
  const data = CHECKLIST[buyer];
  const [preview, setPreview] = useState(null);
  return (
    <Section id="documents" title="Documents to collect">
      <fieldset className="segmented">
        <legend>Who is buying?</legend>
        {[['resident', 'Living in India'], ['nri', 'NRI or OCI']].map(([v, l]) => (
          <label key={v}><input type="radio" name="buyer" value={v} checked={buyer === v} onChange={() => setBuyer(v)} /><span>{l}</span></label>
        ))}
      </fieldset>
      <Progress {...progress(buyer, data, ticks)} verb="collected" />
      <CheckGroups list={buyer} groups={data} ticks={ticks} onTick={onTick} onSample={setPreview} mark="Must have" openFirst />
      <p className="hint">Papers differ by state and property type. Ask a property lawyer to check the title before you pay.</p>
      {preview && <DocPreview id={preview} onClose={() => setPreview(null)} />}
    </Section>
  );
}
