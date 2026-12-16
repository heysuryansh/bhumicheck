import Section, { Skel } from './Section.jsx';
import { resolveRERA } from '../data/rera.js';

const VERIFY_ITEMS = [
  ['Project is registered', 'For projects >500 sqm or >8 units, RERA registration is mandatory. No registration = walk away.'],
  ['Registration number is valid & current', 'Cross-check the number the builder quotes against the live portal entry.'],
  ['Approved plans & approvals uploaded', 'Sanctioned layout, approvals and land title documents are visible.'],
  ['Promoter track record & complaints', 'Check past/ongoing projects, delays and complaints against the promoter.'],
  ['Carpet-area & possession date', 'Declared carpet area (not super built-up) and committed possession quarter.']
];

export default function Rera({ data }) {
  if (data.loading) return <Section num="06" title="RERA Verification" tag="official portal"><Skel /></Section>;
  const addr = (data.P && data.P.address) || {};
  const st = addr.state || null;
  const district = addr.state_district || addr.county || addr.city || null;
  const r = resolveRERA(st);
  let head;
  if (r.type === 'state') {
    head = (
      <div className="lrow">
        <div className="lt">
          <b>{r.n}</b>
          <span>Detected state: <b>{st}</b>{district && <> · likely district: <b>{district}</b></>}. The portal has <b>no public API or shareable search link</b> <span className="inf">VERIFIED-GAP</span> — open it, select your district, and search by project name / promoter / RERA number.
            {r.s && <> · <a href={r.s} target="_blank" rel="noopener noreferrer">project-search form ↗</a></>}
          </span>
        </div>
        <a className="btn" target="_blank" rel="noopener noreferrer" href={r.s || r.u}>Verify on {r.n} ↗</a>
      </div>
    );
  } else if (r.type === 'dependent') {
    head = (
      <div className="lrow">
        <div className="lt"><b>{r.n}</b><span>{st} has no separate authority — it is regulated by the parent authority shown. Search the project there.</span></div>
        <a className="btn" target="_blank" rel="noopener noreferrer" href={r.u}>Open {r.n} ↗</a>
      </div>
    );
  } else if (r.type === 'none') {
    head = (
      <div className="lrow">
        <div className="lt"><b>No operational RERA portal</b><span>{st} has notified rules but <b>no functioning searchable RERA portal</b> (interim / central jurisdiction as of 2026). Verify approvals directly with the local planning authority and a property lawyer.</span></div>
        <a className="btn ghost" target="_blank" rel="noopener noreferrer" href="https://www.india.gov.in/topics/housing/real-estate-regulatory-authority">Central reference ↗</a>
      </div>
    );
  } else {
    head = (
      <div className="lrow">
        <div className="lt"><b>State RERA portal</b><span>{st ? `No portal mapped for ${st}.` : 'State not detected.'} Use the central reference to find your state's authority.</span></div>
        <a className="btn" target="_blank" rel="noopener noreferrer" href="https://www.india.gov.in/topics/housing/real-estate-regulatory-authority">Find state RERA ↗</a>
      </div>
    );
  }
  return (
    <Section num="06" title="RERA Verification" tag="official portal">
      {head}
      <div style={{ marginTop: 6 }}>
        <h4 className="serif" style={{ fontSize: 14, color: 'var(--green-deep)', margin: '14px 0 8px' }}>What to verify on the RERA portal</h4>
        {VERIFY_ITEMS.map(x => (
          <div className="lrow" key={x[0]}><div className="lt"><b>{x[0]}</b><span>{x[1]}</span></div></div>
        ))}
      </div>
      <div className="note gap">
        <b>No free coordinate API exists for RERA</b> <span className="inf">VERIFIED-GAP</span> — records are searchable by project on each state's portal only. Portal URLs verified 2026; confirm the domain is official before entering details.
      </div>
    </Section>
  );
}
