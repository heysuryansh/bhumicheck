import { t } from '../lib/i18n.js';
import { PURPOSES, STAGES } from '../data/stages.js';

export const Choices = ({ name, legend, quiet, list, value, onChange }) => (
  <fieldset className="stages">
    <legend className={quiet ? 'sr-only' : ''}>{legend}</legend>
    <div>
      {list.map(s => (
        <label key={s.id}>
          <input type="radio" name={name} value={s.id} checked={value === s.id} onChange={() => onChange(s.id)} />
          <span>{t(s.label)}</span>
        </label>
      ))}
    </div>
  </fieldset>
);

/* Asked before the search, and again at the top of the report so it can be changed. The heading above it is the question. */
export const AskPurpose = ({ quiet, purpose, setPurpose }) => (
  <Choices name="purpose" legend={t('Why are you checking this place?')} quiet={quiet} list={PURPOSES} value={purpose} onChange={setPurpose} />
);

/* In the report: the same question, how far a buyer is, and a way to see what was left out */
export default function Purpose({ purpose, setPurpose, stage, setStage, hidden, all, setAll }) {
  return (
    <div className="purpose no-print">
      <AskPurpose purpose={purpose} setPurpose={setPurpose} />
      {purpose === 'buying' && <Choices name="buying-stage" legend={t('How far along are you?')} list={STAGES} value={stage} onChange={setStage} />}
      <p className="hint" role="status">
        {!purpose ? t('Choose one to see only what you need.')
          : hidden.length > 0 && (all ? t('Showing every section.') : t('Left out: {list}.', { list: hidden.join(', ') }))}
        {purpose && hidden.length > 0 && <> <button className="link" onClick={() => setAll(!all)}>{all ? t('Show only what I need') : t('Show everything')}</button></>}
      </p>
    </div>
  );
}
