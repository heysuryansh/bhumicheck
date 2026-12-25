import Section from './Section.jsx';

export default function Sources() {
  return (
    <Section id="sources" title="Where this comes from">
      <ul className="sources">
        <li><b>Air, weather and land height:</b> Open-Meteo (CC BY-NC 4.0)</li>
        <li><b>Places and amenities:</b> © OpenStreetMap contributors (ODbL)</li>
        <li><b>Current land use:</b> ISRO Bhuvan, © NRSC/ISRO</li>
        <li><b>Plan scans:</b> planning authorities, placed on the map by the Mapwarper community and V. Phadke's Master Plan Viewer</li>
        <li><b>RERA portals:</b> compared with the housing ministry's list in December 2026</li>
      </ul>
      <p className="hint">General information, not legal, financial or title advice.</p>
    </Section>
  );
}
