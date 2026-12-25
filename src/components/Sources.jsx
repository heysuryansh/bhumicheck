import Section from './Section.jsx';

export default function Sources() {
  return (
    <Section num="10" title="Sources & Disclaimers" tag="provenance">
      <div className="foot" style={{ fontSize: 12, lineHeight: 1.7 }}>
        <b>Live data sources (free, no key):</b> Open-Meteo — weather, elevation &amp; air quality (CC-BY-NC 4.0, non-commercial) · OpenStreetMap / Nominatim &amp; Overpass — place, boundaries, amenities (© OpenStreetMap contributors, ODbL) · ISRO Bhuvan WMS — indicative land-use &amp; NUIS 1:10k urban land-use (© NRSC/ISRO).<br />
        <b>Master-plan rasters:</b> respective planning authorities; georeferencing by the Mapwarper community and V. Phadke's open Master Plan Viewer (datsvarun.github.io/master-plan-viewer) — community-georeferenced, verify against authority originals.<br />
        <b>Official link-outs (no free coordinate API):</b> state RERA portals (compared with the housing ministry's list, December 2026) · municipal master plans (BDA/DDA/etc.) · state land records (Bhoomi/Bhulekh/Dharani) · BMTPC seismic zonation.<br /><br />
        <b>Honesty notes:</b> Items tagged <span className="inf">INFERENCE</span> are early signals derived from live data, not statutory determinations. Items tagged <span className="inf">VERIFIED-GAP</span> have <b>no free public coordinate API</b> and must be checked on the official portal. Nothing here is fabricated; absence of data is shown as such. <b>This tool is not legal, financial or title advice.</b>
      </div>
    </Section>
  );
}
