import Section from './Section.jsx';
import { RENT_CHECKS } from '../data/checklists.js';
import CheckGroups, { Progress, progress } from './CheckGroups.jsx';
import { t } from '../lib/i18n.js';

export default function RentChecks({ ticks, onTick }) {
  const done = progress('rent', RENT_CHECKS, ticks);
  return (
    <Section id="rent" title={t('Before you rent')} done={done}>
      <p>{t('Go through these before you pay a deposit or sign.')}</p>
      <Progress {...done} line="{done} of {total} checked" />
      <CheckGroups list="rent" groups={RENT_CHECKS} ticks={ticks} onTick={onTick} />
      <p className="hint">{t('Rent rules differ by state. This list tells you what to ask. It is not legal advice.')}</p>
    </Section>
  );
}
