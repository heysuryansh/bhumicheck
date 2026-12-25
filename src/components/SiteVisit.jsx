import Section, { Ext } from './Section.jsx';
import { visitFor } from '../data/checklists.js';
import CheckGroups, { Progress, progress } from './CheckGroups.jsx';
import { t, tx } from '../lib/i18n.js';

export default function SiteVisit({ purpose, ticks, onTick }) {
  const groups = visitFor(purpose);
  const done = progress('visit', groups, ticks);
  return (
    <Section id="visit" title={t('Site visit')} done={done}>
      <Progress {...done} line="{done} of {total} checked" />
      <CheckGroups list="visit" groups={groups} ticks={ticks} onTick={onTick} />
      {purpose !== 'renting' && <p className="hint">{tx('Skip what does not apply to a plot or a resale flat. Idea from {link}, an open-source toolkit for home buyers.', { link: <Ext href="https://github.com/himanshudongre/propops">PropOps</Ext> })}</p>}
    </Section>
  );
}
