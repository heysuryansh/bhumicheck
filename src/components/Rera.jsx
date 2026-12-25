import Section, { Loading, Ext, Row } from './Section.jsx';
import { resolveRERA, RERA_LIST } from '../data/rera.js';
import { RERA_CHECKS } from '../data/checklists.js';
import { placeText } from '../lib/report.js';
import CheckGroups from './CheckGroups.jsx';

export default function Rera({ data, ticks, onTick }) {
  const { state, district } = placeText(data);
  const r = resolveRERA(state);
  let row;
  if (data.P === undefined) row = <Loading>Finding the state portal…</Loading>;
  else if (r.type === 'state' || r.type === 'dependent') {
    row = (
      <Row title={r.n} action={<Ext className="btn" href={r.s || r.u}>Open the portal</Ext>}>
        Search by project name, builder or RERA number{r.type === 'state' && district ? `. The district is probably ${district}` : ''}.
      </Row>
    );
  } else if (r.type === 'none') {
    row = (
      <Row title={`${state} has no RERA portal`} action={<Ext className="btn ghost" href={RERA_LIST}>See the official list</Ext>}>
        The housing ministry listed none in December 2026. Check approvals with the local planning office and a property lawyer.
      </Row>
    );
  } else {
    row = (
      <Row title="Find your state's portal" action={<Ext className="btn" href={RERA_LIST}>See the official list</Ext>}>
        We could not tell which state this is. The housing ministry lists every portal.
      </Row>
    );
  }
  return (
    <Section id="rera" title="RERA registration">
      <p>RERA is the state regulator for new housing projects. A project above 500 sq m or 8 flats must be registered before it is sold.</p>
      {row}
      <CheckGroups list="rera" groups={RERA_CHECKS} ticks={ticks} onTick={onTick} openFirst />
      <p className="hint">If the portal does not open, try <Ext href={RERA_LIST}>the ministry's list</Ext>.</p>
    </Section>
  );
}
