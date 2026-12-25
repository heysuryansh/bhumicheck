import Section, { Loading, Failed, Ext, Row } from './Section.jsx';
import { warningsFor, placeText } from '../lib/report.js';

export default function RiskFlags({ data, onRetry }) {
  const loading = data.T === undefined || data.W === undefined;
  const warnings = warningsFor(data);
  const { district } = placeText(data);

  return (
    <Section id="risks" title="Risks to check">
      {warnings.map(w => <Row key={w.title} title={w.title} warn>{w.text}</Row>)}
      {loading ? <Loading>Checking land height and distance to the sea…</Loading>
        : data.T === null ? <Failed onRetry={() => onRetry('T')}>Land height and distance to the sea did not load.</Failed>
          : !warnings.length && <p>Nothing stood out in the land height, coast and rain data. That does not mean the place is safe. Check these two yourself:</p>}
      <Row title="Flooding" action={<Ext className="btn ghost" href="https://bhuvan-app1.nrsc.gov.in/disaster/disaster.php?id=flood_hz">Open ISRO flood map</Ext>}>
        This report cannot tell whether the plot floods. Ask three neighbours how high the water came in the last few monsoons.
      </Row>
      <Row title="Earthquakes" action={<Ext className="btn ghost" href="https://bmtpc.org/">Open BMTPC</Ext>}>
        Look up the earthquake zone{district ? ` for ${district}` : ''} in the government's hazard atlas, then ask the builder which zone the building is designed for.
      </Row>
    </Section>
  );
}
