import Section, { Ext } from './Section.jsx';
import { SITE_VISIT } from '../data/checklists.js';
import CheckGroups, { Progress, progress } from './CheckGroups.jsx';
import { t, tx } from '../lib/i18n.js';

export default function SiteVisit({ ticks, onTick }) {
  return (
    <Section id="visit" title={t('Site visit')}>
      <Progress {...progress('visit', SITE_VISIT, ticks)} line="{done} of {total} checked" />
      <CheckGroups list="visit" groups={SITE_VISIT} ticks={ticks} onTick={onTick} />
      <p className="hint">{tx('Skip what does not apply to a plot or a resale flat. Idea from {link}, an open-source toolkit for home buyers.', { link: <Ext href="https://github.com/himanshudongre/propops">PropOps</Ext> })}</p>
    </Section>
  );
}
