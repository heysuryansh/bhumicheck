import { useEffect, useRef, useState } from 'react';
import { fetchPlace, fetchWeather, fetchAir, fetchAmenities, fetchNUIS, searchPlace } from './lib/api.js';
import { mpXyzFor, mpCogFor } from './data/masterplans.js';
import MapPanel from './components/MapPanel.jsx';
import Identity from './components/Identity.jsx';
import Environment from './components/Environment.jsx';
import RiskFlags from './components/RiskFlags.jsx';
import Connectivity from './components/Connectivity.jsx';
import Zoning from './components/Zoning.jsx';
import Rera from './components/Rera.jsx';
import DocChecklist from './components/DocChecklist.jsx';
import SiteVisit from './components/SiteVisit.jsx';
import AgreementFlags from './components/AgreementFlags.jsx';
import Sources from './components/Sources.jsx';

const CL_LS_KEY = 'bhumicheck-checklist-v1';

export default function App() {
  const [pt, setPt] = useState(null);                 // {lat, lon}
  const [data, setData] = useState(null);             // {gen,P,W,A,AM,nuis,allBlocked,loading}
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [activeTab, setActiveTab] = useState('resident');
  const [clState, setClState] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CL_LS_KEY)) || {}; } catch { return {}; }
  });
  const reportRef = useRef(null);
  const seq = useRef(0);

  useEffect(() => {
    try { localStorage.setItem(CL_LS_KEY, JSON.stringify(clState)); } catch { /* private mode */ }
  }, [clState]);

  // Build the dossier whenever a point is marked
  useEffect(() => {
    if (!pt) return;
    const mySeq = ++seq.current;
    const gen = new Date();
    setData({ ...pt, gen, loading: true });
    (async () => {
      // Amenities can be slow or rate-limited, so they load on their own and never hold up the report
      const amenitiesP = fetchAmenities(pt.lat, pt.lon).catch(() => null);
      const [place, weather, air] = await Promise.allSettled([
        fetchPlace(pt.lat, pt.lon), fetchWeather(pt.lat, pt.lon), fetchAir(pt.lat, pt.lon)
      ]);
      if (seq.current !== mySeq) return; // stale — user re-marked
      const P = place.value || {}, W = weather.value || {}, A = air.value || {};
      const allBlocked = !place.value && !weather.value && !air.value;
      setData({ ...pt, gen, P, W, A, AM: undefined, nuis: undefined, allBlocked, loading: false });
      amenitiesP.then(am => { if (seq.current === mySeq) setData(d => d ? { ...d, AM: am } : d); });
      // NUIS is a second-stage live query keyed on detected state
      fetchNUIS(pt.lat, pt.lon, P.address && P.address.state)
        .then(n => { if (seq.current === mySeq) setData(d => d ? { ...d, nuis: n || null } : d); })
        .catch(() => { if (seq.current === mySeq) setData(d => d ? { ...d, nuis: null } : d); });
    })();
    if (window.matchMedia('(max-width:920px)').matches) {
      setTimeout(() => reportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 200);
    }
  }, [pt]);

  function retryAmenities() {
    if (!pt) return;
    const mySeq = seq.current;
    setData(d => d ? { ...d, AM: undefined } : d);
    fetchAmenities(pt.lat, pt.lon).catch(() => null)
      .then(am => { if (seq.current === mySeq) setData(d => d ? { ...d, AM: am } : d); });
  }

  async function onSearch() {
    const q = query.trim(); if (!q) return;
    setSearching(true);
    try {
      const hit = await searchPlace(q);
      if (hit) setPt(hit);
      else alert('Place not found. Try a more specific name or drop a pin manually.');
    } catch { alert('Search failed — drop a pin on the map instead.'); }
    setSearching(false);
  }

  const xyz = pt ? mpXyzFor(pt.lat, pt.lon) : null;
  const cogs = pt ? mpCogFor(pt.lat, pt.lon) : [];
  const elev = data && data.W && typeof data.W.elevation === 'number' ? Math.round(data.W.elevation) : null;
  const genLabel = (data ? data.gen : new Date()).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <>
      <header className="titleblock">
        <svg className="contour" preserveAspectRatio="none" viewBox="0 0 1200 120">
          <g fill="none" stroke="#F1EEE3" strokeWidth="1">
            <path d="M0,60 Q150,20 300,55 T600,50 T900,58 T1200,45" />
            <path d="M0,75 Q150,40 300,72 T600,66 T900,74 T1200,62" />
            <path d="M0,92 Q150,58 300,90 T600,84 T900,92 T1200,80" />
            <path d="M0,40 Q150,8 300,38 T600,32 T900,42 T1200,28" />
          </g>
        </svg>
        <div className="tb-inner">
          <img className="tb-mark" src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="64" height="64" />
          <div className="tb-title">
            <h1>BhūmiCheck</h1>
            <p>Location Insights &amp; First-Time Buyer Dossier · India</p>
          </div>
          <div className="tb-meta">
            <div>SHEET <b>{pt ? `${Math.abs(pt.lat).toFixed(2)}N-${Math.abs(pt.lon).toFixed(2)}E` : '—'}</b></div>
            <div>GEN <b>{genLabel}</b></div>
            <div>DATUM <b>WGS-84</b></div>
          </div>
        </div>
      </header>

      <div className="wrap">
        <aside className="panel no-print">
          <div className="searchbar">
            <input value={query} onChange={e => setQuery(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') onSearch(); }}
              type="text" placeholder="Search place (e.g. Singasandra, Bengaluru)" />
            <button className="btn" disabled={searching} onClick={onSearch}>{searching ? '…' : 'Search'}</button>
          </div>
          <MapPanel pt={pt} onPick={(lat, lon) => setPt({ lat, lon })} planXyz={xyz} />
          <div className="map-hint">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7C857C" strokeWidth="2">
              <path d="M12 21s-7-5.6-7-11a7 7 0 1114 0c0 5.4-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" />
            </svg>
            <span><b>Drop a pin</b> anywhere, or search a place. In Karnataka, toggle the <b>Bhuvan land-use overlay</b> (top-right layer control) for indicative zoning context.</span>
          </div>
          <div className="coordbar">
            <span><span className="k">LAT</span> <span className="v">{pt ? pt.lat.toFixed(5) : '—'}</span></span>
            <span><span className="k">LON</span> <span className="v">{pt ? pt.lon.toFixed(5) : '—'}</span></span>
            <span><span className="k">ELEV</span> <span className="v">{elev != null ? elev + ' m' : '—'}</span></span>
          </div>
          <p className="foot" style={{ marginTop: 12 }}>
            Live data: Open-Meteo (weather, air, elevation), OpenStreetMap / Nominatim (place &amp; amenities), ISRO Bhuvan WMS (indicative land-use &amp; NUIS urban land-use). No login or key required. Statutory layers (master-plan zoning, RERA, title) link out to official portals — <b>no free coordinate API exists for them</b>.
          </p>
        </aside>

        <main className="report" id="report" ref={reportRef}>
          {!data ? (
            <div className="empty">
              <div className="ico">⌖</div>
              <h2>No location marked yet</h2>
              <p>Drop a pin on the map or search a place to generate a full insights dossier — livability, environment, risk flags, connectivity, plus RERA, the complete document checklist for resident &amp; NRI buyers, a site visit checklist, and red flags to look for in the builder&rsquo;s agreement.</p>
            </div>
          ) : (
            <div>
              <div className="actionbar no-print">
                <button className="btn" onClick={async () => (await import('./lib/pdf.js')).generatePDF(data, activeTab, clState)}>⤓ Download PDF Report</button>
                <button className="btn ghost" onClick={() => window.print()}>🖨 Print View</button>
                <button className="btn ghost" onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }}>↻ Mark Another</button>
              </div>
              {data.allBlocked && !data.loading && (
                <div className="netwarn no-print">
                  <strong>⚠ Live data unreachable.</strong> Identity, weather, air and amenities could not load — check your connection or ad-blocker. Zoning links, RERA directory and document checklists below work regardless.
                </div>
              )}
              <Identity data={data} />
              <Environment data={data} />
              <RiskFlags data={data} />
              <Connectivity data={data} onRetry={retryAmenities} />
              <Zoning data={data} xyz={xyz} cogs={cogs} />
              <Rera data={data} />
              <DocChecklist activeTab={activeTab} setActiveTab={setActiveTab} clState={clState} setClState={setClState} />
              <SiteVisit clState={clState} setClState={setClState} />
              <AgreementFlags clState={clState} setClState={setClState} />
              <Sources />
            </div>
          )}
        </main>
      </div>
    </>
  );
}
