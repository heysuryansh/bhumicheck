import Section, { Skel } from './Section.jsx';

const AUTHORITIES = [
  [/bengaluru|bangalore/, { u: 'https://bdabangalore.org/', n: 'BDA Revised Master Plan' }],
  [/delhi/, { u: 'https://dda.gov.in/', n: 'DDA Master Plan for Delhi' }],
  [/mumbai/, { u: 'https://mcgm.gov.in/', n: 'MCGM Development Plan' }],
  [/hyderabad/, { u: 'https://www.hmda.gov.in/', n: 'HMDA Master Plan' }],
  [/chennai/, { u: 'https://www.cmdachennai.gov.in/', n: 'CMDA Master Plan' }]
];

export default function Zoning({ data, xyz, cogs }) {
  if (data.loading) return <Section num="05" title="Zoning & Master Plan" tag="link-out"><Skel /></Section>;
  const a = (data.P || {}).address || {};
  const city = (a.city || a.state_district || a.state || '').toLowerCase();
  const hit = AUTHORITIES.find(x => x[0].test(city));
  const planLink = hit ? hit[1] : { u: 'https://bhuvan.nrsc.gov.in/', n: 'ISRO Bhuvan (land-use / thematic layers)' };
  const isKA = /karnataka/i.test(a.state || '');
  const tag = xyz || cogs.length ? 'sheet + link-out' : 'link-out';

  return (
    <Section num="05" title="Zoning & Master Plan" tag={tag}>
      {xyz && (
        <div className="lrow">
          <div className="lt">
            <b>Statutory plan sheet under your pin</b>
            <span><b>{xyz[0]}</b> is loaded as a map overlay — toggle <b>“Master-plan sheet”</b> in the map layers control (top-right) and read the zone colour at your exact pin against the plan legend. Georeferenced sheet <span className="inf">COMMUNITY-GEOREF</span> — verify against the authority original.</span>
          </div>
        </div>
      )}
      {cogs.length > 0 && (
        <div className="lrow">
          <div className="lt">
            <b>Georeferenced master plan available</b>
            <span>Covers this area: <b>{cogs.join(', ')}</b>. View the full plan raster over a base map, free.</span>
          </div>
          <a className="btn ghost" target="_blank" rel="noopener noreferrer" href="https://datsvarun.github.io/master-plan-viewer/">Open Master Plan Viewer ↗</a>
        </div>
      )}
      {data.nuis === undefined && (
        <div className="lrow"><div className="lt"><b>Land-use class at pin (live)</b><span className="skel">⟳ Querying ISRO Bhuvan NUIS…</span></div></div>
      )}
      {data.nuis && (
        <div className="lrow">
          <div className="lt">
            <b>Land-use class at pin (live)</b>
            <span><b>{data.nuis.cls}</b> — ISRO Bhuvan NUIS 1:10k urban land-use <span className="inf">INDICATIVE</span> (existing use as surveyed, not the proposed statutory zone)</span>
          </div>
        </div>
      )}
      <div className="lrow">
        <div className="lt">
          <b>Statutory zoning / land-use</b>
          <span>Whether your plot is residential, commercial, green-belt, agricultural or reserved — this decides what you can legally build.</span>
        </div>
        <a className="btn ghost" target="_blank" rel="noopener noreferrer" href={planLink.u}>Open {planLink.n} ↗</a>
      </div>
      <div className="lrow">
        <div className="lt">
          <b>Indicative land-use overlay</b>
          <span>
            {isKA
              ? <>Toggle the <b>Bhuvan land-use overlay</b> on the map (top-right) to see broad LULC class around your pin.</>
              : <>ISRO Bhuvan LULC shows broad land-use class — useful context, not statutory zoning.</>}
          </span>
        </div>
        <a className="btn ghost" target="_blank" rel="noopener noreferrer" href="https://bhuvan.nrsc.gov.in/">Open Bhuvan ↗</a>
      </div>
      <div className="note gap">
        <b>Honest status:</b> there is still <b>no official public API</b> returning the statutory zone as a value for a coordinate <span className="inf">VERIFIED-GAP</span>. What this tool does instead: (1) overlays the <b>actual plan sheet</b> on the map where a georeferenced raster exists, (2) queries ISRO Bhuvan <b>NUIS urban land-use</b> where published — that is <b>existing</b> land use, not the proposed statutory zone, and (3) links the authority plan. Always confirm the zone of your exact survey number on the authority's notified plan before buying.
      </div>
    </Section>
  );
}
