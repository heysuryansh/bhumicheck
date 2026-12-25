import { useState } from 'react';
import Section from './Section.jsx';
import { CHECKLIST } from '../data/checklists.js';
import DocPreview from './DocPreview.jsx';
import CheckGroups, { Progress, progress } from './CheckGroups.jsx';
import { t } from '../lib/i18n.js';

export default function DocChecklist({ buyer, setBuyer, ticks, onTick }) {
  const data = CHECKLIST[buyer];
  const [preview, setPreview] = useState(null);
  const done = progress(buyer, data, ticks);
  return (
    <Section id="documents" title={t('Documents to collect')} done={done}>
      <fieldset className="segmented">
        <legend>{t('Who is the buyer?')}</legend>
        {[['resident', t('Living in India')], ['nri', t('NRI or OCI')]].map(([v, l]) => (
          <label key={v}><input type="radio" name="buyer" value={v} checked={buyer === v} onChange={() => setBuyer(v)} /><span>{l}</span></label>
        ))}
      </fieldset>
      <Progress {...done} line="{done} of {total} collected" />
      <CheckGroups list={buyer} groups={data} ticks={ticks} onTick={onTick} onSample={setPreview} mark="Must have" />
      <p className="hint">{t('Papers differ by state and property type. Ask a property lawyer to check the title before you pay.')}</p>
      {preview && <DocPreview id={preview} onClose={() => setPreview(null)} />}
    </Section>
  );
}
