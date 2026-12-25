import Section, { Loading, Ext, Row } from './Section.jsx';
import { placeText } from '../lib/report.js';
import { costFor, inWords, parseMoney, parseRate, rupees } from '../lib/cost.js';
import { PRICES, dutyFor } from '../data/costs.js';
import { t } from '../lib/i18n.js';

export default function Cost({ data, form, setForm }) {
  const place = placeText(data);
  const prices = PRICES[place.state], rates = dutyFor(place.state);
  const set = patch => setForm({ ...form, ...patch });
  const c = costFor(form, place);
  const badPrice = !!form.price && !c.price;

  return (
    <Section id="cost" title={t('Price and full cost')}>
      {data.P === undefined ? <Loading>{t("Finding the state's price records…")}</Loading> : prices ? (
        <Row title={t('Check the official rate')} action={<Ext className="btn ghost" href={prices.u}>{t('Open official rates')}</Ext>}>
          {t(prices.d)}{prices.slow && ` ${t(prices.slow)}`}
        </Row>
      ) : (
        <Row title={t('Check the official rate')}>{t("Ask the sub-registrar's office for the government rate in this area. Stamp duty is charged on that rate or your price, whichever is higher.")}</Row>
      )}

      <form className="costform no-print" onSubmit={e => e.preventDefault()}>
        <Field id="c-price" label={t('Price of the home')} value={form.price} onChange={price => set({ price })} placeholder={t('For example, 75 lakh')}
          error={badPrice && t('Type an amount, like 75 lakh or 7500000.')} />
        <Choice name="stage" legend={t('What are you buying?')} value={form.building ? 'b' : 'r'} onChange={v => set({ building: v === 'b' })}
          options={[['r', t('Ready or resale')], ['b', t('Under construction')]]} />
        {form.building && c.canBeAffordable && (
          <label className="check">
            <input type="checkbox" checked={!!form.affordable} onChange={e => set({ affordable: e.target.checked })} />
            <span>{t('The carpet area is 60 sq m or less in a metro city, or 90 sq m or less elsewhere. If the builder charges Rs 45 lakh or less in all, GST is then 1%, not 5%.')}</span>
          </label>
        )}
        {rates?.byBuyer && (
          <Choice name="owner" legend={t('Who will own it?')} value={form.owner || 'm'} onChange={owner => set({ owner })}
            options={[['m', t('A man, or a couple')], ['f', t('Only women')]]} />
        )}
        <div className="pair">
          <Field id="c-duty" label={t('Stamp duty %')} value={form.duty ?? (c.std.duty ?? '')} onChange={duty => set({ duty })}
            error={!!form.duty && parseRate(form.duty) == null && t('Type a number, like 7.5.')} />
          {c.std.regFee == null && <Field id="c-reg" label={t('Registration %')} value={form.reg ?? (c.std.reg ?? '')} onChange={reg => set({ reg })}
            error={!!form.reg && parseRate(form.reg) == null && t('Type a number, like 1.')} />}
        </div>
        <p className="hint">{rates ? `${t(rates.note)} ${t('Rates change, so confirm with the sub-registrar.')}` : t('We do not have the rates for this state. Ask the sub-registrar and type them in.')}</p>
        {rates && (form.duty != null || form.reg != null) && (
          <button type="button" className="link" onClick={() => set({ duty: undefined, reg: undefined })}>{t('Use the usual rates again')}</button>
        )}
        <Field id="c-extras" label={t('Other charges')} value={form.extras} onChange={extras => set({ extras })} placeholder={t('For example, 3 lakh')}
          hint={t('Parking, club, deposits, maintenance paid in advance, lawyer and loan fees. Include any GST on them.')}
          error={!!form.extras && parseMoney(form.extras) == null && t('Type an amount, like 3 lakh.')} />
      </form>

      <div role="status">
        {c.total ? (
          <>
            <dl className="summary cost">
              {c.lines.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v == null ? t('Rate needed') : rupees(v)}</dd></div>)}
              <div className="total"><dt>{c.missing ? t('Total so far') : t('Total')}</dt><dd>{rupees(c.total)}</dd></div>
            </dl>
            <p>{c.missing ? t('Add the missing rate to see the full cost.') : t('That is {n} more than the price.', { n: inWords(c.over) })}</p>
          </>
        ) : <p className="hint">{t('Type the price to see the full cost.')}</p>}
      </div>
      {c.price >= 5e6 && (
        <p className="hint">{t('You must also hold back 1% of the price as tax (TDS) and pay it to the government for the seller. It comes out of the price, so it is not an extra cost. If the seller is an NRI, the tax is much higher and applies at any price.')}</p>
      )}
    </Section>
  );
}

function Field({ id, label, value, onChange, placeholder, hint, error }) {
  const notes = [hint && `${id}-h`, error && `${id}-e`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="hint" id={`${id}-h`}>{hint}</p>}
      <input id={id} type="text" autoComplete="off" value={value ?? ''} placeholder={placeholder}
        aria-invalid={!!error} aria-describedby={notes} onChange={e => onChange(e.target.value)} />
      {error && <p className="search-error" id={`${id}-e`}>{error}</p>}
    </div>
  );
}

const Choice = ({ name, legend, value, onChange, options }) => (
  <fieldset className="segmented">
    <legend>{legend}</legend>
    {options.map(([v, l]) => (
      <label key={v}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} /><span>{l}</span></label>
    ))}
  </fieldset>
);
