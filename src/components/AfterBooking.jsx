import Section, { Ext } from './Section.jsx';
import { AFTER_BOOKING } from '../data/checklists.js';
import CheckGroups, { Progress, progress } from './CheckGroups.jsx';

export default function AfterBooking({ ticks, onTick }) {
  return (
    <Section id="after" title="After you book">
      <p>For a home bought from a builder. These rights come from the RERA Act, and most run until years after you move in.</p>
      <Progress {...progress('after', AFTER_BOOKING, ticks)} verb="done" />
      <CheckGroups list="after" groups={AFTER_BOOKING} ticks={ticks} onTick={onTick} />
      <p className="hint">Section numbers are from the <Ext href="https://rera.karnataka.gov.in/resources/staticpage/Real_Estate_Act.pdf">RERA Act, 2016</Ext>. Ask a lawyer before you cancel or stop paying.</p>
    </Section>
  );
}
