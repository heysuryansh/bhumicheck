import Section from './Section.jsx';
import { AGREEMENT } from '../data/checklists.js';
import CheckGroups, { Progress, progress } from './CheckGroups.jsx';

export default function AgreementFlags({ clState, setClState }) {
  return (
    <Section num="09" title="Agreement Red Flags" tag="before you sign">
      <Progress {...progress('agreement', AGREEMENT, clState)} verb="clauses look fair" label="Builder agreement" />
      <p className="cl-lead">Tick a clause when the draft is <b>fair</b>. Leave it empty if you see the red flag, or cannot find the clause.</p>
      <CheckGroups list="agreement" groups={AGREEMENT} unit="clauses" clState={clState} setClState={setClState} />
      <div className="note" style={{ margin: '14px 18px' }}>
        Take the unticked clauses to the builder in writing, and to your lawyer. This list is for a builder's agreement in a new RERA project; a resale agreement needs different checks. States also set a standard form of agreement, so ask your lawyer to compare. Section numbers are from the <a href="https://rera.karnataka.gov.in/resources/staticpage/Real_Estate_Act.pdf" target="_blank" rel="noopener noreferrer">RERA Act, 2016 ↗</a>. <b>Not legal advice.</b>
      </div>
    </Section>
  );
}
