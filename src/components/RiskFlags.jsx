import Section, { Skel } from './Section.jsx';

export default function RiskFlags({ data }) {
  if (data.loading) return <Section num="03" title="Risk Flags" tag="indicative"><Skel /></Section>;
  const W = data.W || {}, P = data.P || {};
  const elev = typeof W.elevation === 'number' ? W.elevation : null;
  const rain7 = W.daily ? W.daily.precipitation_sum.reduce((a, b) => a + b, 0) : 0;
  const a = P.address || {};
  const coastal = /goa|kerala|mumbai|chennai|visakhapatnam|kochi|mangal|udupi|puri|kanyakumari|alappuzha/i
    .test((P.display_name || '') + JSON.stringify(a));

  const stamps = [];
  if (elev != null) {
    if (elev < 10) stamps.push(['bad', '▲', 'Low-lying terrain', `${Math.round(elev)} m MSL — elevated waterlogging/flood exposure near water bodies`]);
    else if (elev < 50) stamps.push(['mod', '◆', 'Moderate elevation', `${Math.round(elev)} m MSL — check local drainage & lake/drain buffers`]);
    else stamps.push(['good', '●', 'Elevated terrain', `${Math.round(elev)} m MSL — lower passive flood exposure`]);
  }
  if (rain7 > 120) stamps.push(['mod', '☂', 'High near-term rainfall', `${Math.round(rain7)} mm forecast in 7 days — assess monsoon drainage`]);
  if (coastal) stamps.push(['mod', '〜', 'Possible coastal zone', 'Verify CRZ (Coastal Regulation Zone) restrictions before purchase']);

  return (
    <Section num="03" title="Risk Flags" tag="indicative">
      {stamps.length ? (
        <div className="stamps">
          {stamps.map(s => (
            <div className={`stamp ${s[0]}`} key={s[2]}>
              <span className="si">{s[1]}</span>
              <div><div>{s[2]}</div><div className="sd">{s[3]}</div></div>
            </div>
          ))}
        </div>
      ) : (
        <Skel>No risk signals computable — live terrain/weather data unavailable for this point.</Skel>
      )}
      <div className="note">
        <b>How to read this:</b> elevation &amp; rainfall flags are <span className="inf">INFERENCE</span> from live terrain/weather data — useful early signals, <b>not</b> a statutory flood/CRZ determination. Buffer-zone &amp; seismic verification needs ISRO Bhuvan flood-hazard layers (bhuvan.nrsc.gov.in), the city's storm-water-drain (rajakaluve) map, and the BMTPC seismic zone for your district.
      </div>
    </Section>
  );
}
