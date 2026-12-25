import Section from './Section.jsx';
import { BUILDER_CHECKS } from '../data/checklists.js';
import CheckGroups from './CheckGroups.jsx';

export default function Builder({ ticks, onTick }) {
  return (
    <Section id="builder" title="The builder">
      <p>Search for court cases and insolvency before you pay a booking amount. These sites ask for a captcha, so you have to search yourself.</p>
      <CheckGroups list="builder" groups={BUILDER_CHECKS} ticks={ticks} onTick={onTick} openFirst />
      <p className="hint">Finding nothing does not prove a clean record. A name spelled another way will not show up.</p>
    </Section>
  );
}
