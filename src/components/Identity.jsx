import Section, { Skel } from './Section.jsx';

export default function Identity({ data }) {
  if (data.loading) return <Section num="01" title="Location Identity" tag="OSM / Nominatim"><Skel /></Section>;
  const P = data.P || {}, a = P.address || {};
  const elev = (data.W && typeof data.W.elevation === 'number') ? Math.round(data.W.elevation) : null;
  const cells = [
    ['Display name', P.display_name ? P.display_name.split(',').slice(0, 3).join(', ') : '—'],
    ['Locality / Ward', a.suburb || a.neighbourhood || a.village || a.town || '—'],
    ['City / District', a.city || a.county || a.state_district || '—'],
    ['State', a.state || '—'],
    ['PIN code', a.postcode || '—'],
    ['Coordinates', `${data.lat.toFixed(5)}, ${data.lon.toFixed(5)}`, 'mono'],
    ['Elevation', elev != null ? elev + ' m MSL' : '—', 'mono'],
    ['Survey datum', 'WGS-84', 'mono']
  ];
  return (
    <Section num="01" title="Location Identity" tag="OSM / Nominatim">
      <div className="idgrid">
        {cells.map(c => (
          <div className="idcell" key={c[0]}>
            <div className="l">{c[0]}</div>
            <div className={`d ${c[2] || ''}`}>{c[1]}</div>
          </div>
        ))}
      </div>
      <div className="note">
        Administrative hierarchy &amp; place name are reverse-geocoded from OpenStreetMap. <b>This is locality identification, not a land record.</b> Cadastral title/survey-number ownership must be verified at the state land-records portal (see §07 checklist).
      </div>
    </Section>
  );
}
