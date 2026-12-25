import Section from './Section.jsx';
import { SITE_VISIT } from '../data/checklists.js';
import CheckGroups, { Progress, progress } from './CheckGroups.jsx';

export default function SiteVisit({ clState, setClState }) {
  return (
    <Section num="08" title="Site Visit Checklist" tag="interactive">
      <Progress {...progress('visit', SITE_VISIT, clState)} verb="checked" label="Take it with you" />
      <CheckGroups list="visit" groups={SITE_VISIT} unit="checks" clState={clState} setClState={setClState} />
      <div className="note" style={{ margin: '14px 18px' }}>
        Tick items on your phone as you walk around, or print them from the PDF. Skip what does not apply to a plot or a resale flat. This does not replace a structural engineer or a property lawyer. The idea for this section came from <a href="https://github.com/himanshudongre/propops" target="_blank" rel="noopener noreferrer">PropOps ↗</a>, an open-source toolkit for home buyers.
      </div>
    </Section>
  );
}
