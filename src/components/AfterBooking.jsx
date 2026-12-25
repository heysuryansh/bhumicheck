import Section, { Ext } from './Section.jsx';
import { AFTER_BOOKING } from '../data/checklists.js';
import CheckGroups, { Progress, progress } from './CheckGroups.jsx';
import { t, tx } from '../lib/i18n.js';

export default function AfterBooking({ ticks, onTick }) {
  const done = progress('after', AFTER_BOOKING, ticks);
  return (
    <Section id="after" title={t('After you book')} done={done}>
      <p>{t('For a home bought from a builder. These rights come from the RERA Act, and most run until years after you move in.')}</p>
      <Progress {...done} line="{done} of {total} done" />
      <CheckGroups list="after" groups={AFTER_BOOKING} ticks={ticks} onTick={onTick} />
      <p className="hint">{tx('Section numbers are from the {link}. Ask a lawyer before you cancel or stop paying.', { link: <Ext href="https://rera.karnataka.gov.in/resources/staticpage/Real_Estate_Act.pdf">{t('RERA Act, 2016')}</Ext> })}</p>
    </Section>
  );
}
