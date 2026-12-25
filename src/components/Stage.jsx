import { t } from '../lib/i18n.js';
import { STAGES } from '../data/stages.js';

/* Where the buyer is. The choice moves the sections they need now to the top of the report. */
export default function Stage({ stage, setStage, names }) {
  return (
    <fieldset className="stages no-print">
      <legend>{t('Where are you in buying?')}</legend>
      <div>
        {STAGES.map(s => (
          <label key={s.id}>
            <input type="radio" name="buying-stage" value={s.id} checked={stage === s.id} onChange={() => setStage(s.id)} />
            <span>{t(s.label)}</span>
          </label>
        ))}
      </div>
      <p className="hint" role="status">{t('First in your report now: {list}.', { list: names.join(', ') })}</p>
    </fieldset>
  );
}
