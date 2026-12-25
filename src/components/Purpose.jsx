import { t } from '../lib/i18n.js';
import { PURPOSES, STAGES } from '../data/stages.js';

/* On the start page, asked before the search. The heading above it is the question. */
export const AskPurpose = ({ purpose, setPurpose }) => (
  <fieldset className="stages">
    <legend className="sr-only">{t('Why are you checking this place?')}</legend>
    <div>
      {PURPOSES.map(s => (
        <label key={s.id}>
          <input type="radio" name="purpose" value={s.id} checked={purpose === s.id} onChange={() => setPurpose(s.id)} />
          <span>{t(s.label)}</span>
        </label>
      ))}
    </div>
  </fieldset>
);

const Pick = ({ label, list, value, onChange, empty }) => (
  <label className="pick">
    <span>{label}</span>
    <select value={value || ''} onChange={e => onChange(e.target.value)}>
      {!value && <option value="" disabled>{empty}</option>}
      {list.map(s => <option key={s.id} value={s.id}>{t(s.label)}</option>)}
    </select>
  </label>
);

/* In the report, on one line: the same question, how far a buyer is, and how much is left out */
export default function Purpose({ purpose, setPurpose, stage, setStage, shown, total, all, setAll }) {
  return (
    <div className="purpose no-print">
      <Pick label={t('Purpose')} list={PURPOSES} value={purpose} onChange={setPurpose} empty={t('Choose one')} />
      {purpose === 'buying' && <Pick label={t('Stage')} list={STAGES} value={stage} onChange={setStage} />}
      <p className="hint" role="status">
        {!purpose ? t('Choose one to see only what you need.')
          : all ? t('Showing every section.') : t('Showing {n} of {all} sections.', { n: shown, all: total })}
        {purpose && shown < total && <> <button className="link" onClick={() => setAll(!all)}>{all ? t('Show only what I need') : t('Show everything')}</button></>}
      </p>
    </div>
  );
}
