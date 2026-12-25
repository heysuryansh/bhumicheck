import Section, { Loading, Ext, Row } from './Section.jsx';

/* Home pages of the planning authorities, so the button names the authority and not a plan */
const AUTHORITIES = [
  [/^(bengaluru|bangalore)/i, 'https://bdabangalore.org/', 'Bangalore Development Authority'],
  [/delhi/i, 'https://dda.gov.in/', 'Delhi Development Authority'],
  [/^mumbai/i, 'https://mcgm.gov.in/', 'Mumbai municipal corporation'],
  [/^hyderabad/i, 'https://www.hmda.gov.in/', 'Hyderabad development authority (HMDA)'],
  [/^chennai/i, 'https://www.cmdachennai.gov.in/', 'Chennai development authority (CMDA)'],
  [/^madhya pradesh/i, 'https://mptownplan.gov.in/', 'MP Town and Country Planning']
];

export default function Zoning({ data, xyz, cogs, onShowPlan }) {
  const a = data.P?.address || {};
  const names = [a.city, a.state_district, a.state].filter(Boolean);
  const hit = AUTHORITIES.find(x => names.some(n => x[0].test(n)));

  return (
    <Section id="zoning" title="Zoning and land use">
      <p>The zone decides what you may legally build. No public data source gives it for a single plot, so confirm it with the planning office.</p>
      <Row title="Ask for the zone of your survey number"
        action={hit && <Ext className="btn ghost" href={hit[1]}>Open website</Ext>}>
        {hit ? <>Your planning office is {hit[2]}.</> : 'Ask the municipal corporation or the town planning office.'} Get the answer in writing.
      </Row>
      {xyz && (
        <Row title={xyz[0]} action={<button className="btn ghost no-print" onClick={onShowPlan}>Show on the map</button>}>
          A scan of the plan, placed on the map by volunteers. It can be off by tens of metres.
        </Row>
      )}
      {cogs.length > 0 && (
        <Row title="Master plan scans for this area" action={<Ext className="btn ghost" href="https://datsvarun.github.io/master-plan-viewer/">Open plan viewer</Ext>}>
          {cogs.join(', ')}.
        </Row>
      )}
      {data.nuis === undefined && data.P !== null && <Loading>Looking up current land use…</Loading>}
      {data.nuis && (
        <Row title={`Current land use: ${data.nuis.cls}`}>
          From an ISRO survey of how the land is used today. It is not the legal zone.
        </Row>
      )}
    </Section>
  );
}
