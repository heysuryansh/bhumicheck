import Section, { Skel } from './Section.jsx';
import { dist, fmtKm } from '../lib/geo.js';

const GROUPS = [
  ['🏥', 'Hospitals / clinics', e => /hospital|clinic/.test(e.tags?.amenity || '')],
  ['🏫', 'Schools', e => e.tags?.amenity === 'school'],
  ['🏧', 'Banks / ATMs', e => /bank|atm/.test(e.tags?.amenity || '')],
  ['💊', 'Pharmacies', e => e.tags?.amenity === 'pharmacy'],
  ['🚉', 'Railway station', e => e.tags?.railway === 'station']
];

export default function Connectivity({ data, onRetry }) {
  if (data.loading) return <Section num="04" title="Connectivity & Amenities" tag="OSM · live"><Skel /></Section>;
  if (data.AM === undefined) return <Section num="04" title="Connectivity & Amenities" tag="OSM · live"><Skel>⟳ Looking up nearby amenities…</Skel></Section>;
  const AM = data.AM;
  if (AM === null) {
    return (
      <Section num="04" title="Connectivity & Amenities" tag="OSM · best-effort">
        <div className="note">
          Nearby-amenities lookup (OpenStreetMap) timed out or is rate-limited. <b>Best-effort only.</b> <button className="btn ghost" style={{ padding: '3px 10px', fontSize: 12 }} onClick={onRetry}>Try again</button> or check amenities directly on <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">openstreetmap.org</a>.
        </div>
      </Section>
    );
  }
  const { lat, lon } = data;
  const cat = test => AM.filter(test).map(e => ({ ...e, d: dist(lat, lon, e.lat, e.lon) })).sort((a, b) => a.d - b.d);
  return (
    <Section num="04" title="Connectivity & Amenities" tag="OSM · live">
      <div className="amlist">
        {GROUPS.map(g => {
          const l = cat(g[2]); const n = l.length;
          const more = l.some(e => e.capped);
          const sub = n ? `${n}${more ? '+' : ''} within range · nearest ${more ? 'listed ' : ''}${fmtKm(l[0].d)}` : 'none found nearby';
          return (
            <div className="am" key={g[1]}>
              <div className="ai">{g[0]}</div>
              <div><div className="at">{g[1]}</div><div className="as">{sub}</div></div>
            </div>
          );
        })}
      </div>
      <div className="note">
        Counts &amp; distances are from <b>OpenStreetMap</b> within ~2.5 km (≤6 km for railway) <span className="inf">BEST-EFFORT</span>. OSM coverage varies by area — absence here does not prove absence on the ground.{AM.some(e => e.capped) && <> A “+” means the lookup returns at most 40 places per kind, so there are more and a nearer one may exist.</>} For schools cross-check UDISE+ (udiseplus.gov.in).
      </div>
    </Section>
  );
}
