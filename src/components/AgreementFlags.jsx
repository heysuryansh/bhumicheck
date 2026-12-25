import Section, { Ext } from './Section.jsx';
import { AGREEMENT } from '../data/checklists.js';
import CheckGroups, { Progress, progress } from './CheckGroups.jsx';

export default function AgreementFlags({ ticks, onTick }) {
  return (
    <Section id="agreement" title="Builder's agreement">
      <p>Tick a clause when the draft is fair. Leave it empty if you see the red flag or cannot find the clause, then take those to the builder and your lawyer.</p>
      <Progress {...progress('agreement', AGREEMENT, ticks)} verb="look fair" />
      <CheckGroups list="agreement" groups={AGREEMENT} ticks={ticks} onTick={onTick} />
      <p className="hint">For new RERA projects, not resale. Section numbers are from the <Ext href="https://rera.karnataka.gov.in/resources/staticpage/Real_Estate_Act.pdf">RERA Act, 2016</Ext>.</p>
    </Section>
  );
}
