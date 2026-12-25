import Section, { Ext } from './Section.jsx';
import { SITE_VISIT } from '../data/checklists.js';
import CheckGroups, { Progress, progress } from './CheckGroups.jsx';

export default function SiteVisit({ ticks, onTick }) {
  return (
    <Section id="visit" title="Site visit">
      <Progress {...progress('visit', SITE_VISIT, ticks)} verb="checked" />
      <CheckGroups list="visit" groups={SITE_VISIT} ticks={ticks} onTick={onTick} />
      <p className="hint">Skip what does not apply to a plot or a resale flat. Idea from <Ext href="https://github.com/himanshudongre/propops">PropOps</Ext>, an open-source toolkit for home buyers.</p>
    </Section>
  );
}
