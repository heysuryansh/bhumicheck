import { useEffect, useMemo, useRef, useState } from 'react';
import { fetchPlace, fetchWeather, fetchAir, fetchTerrain, fetchAmenities } from './lib/api.js';
import { placeText, heightOf, warningsFor, amenityRows } from './lib/report.js';
import { loadSaved, storeSaved, findSaved, setTick, setCost, takeOldTicks } from './lib/saved.js';
import { costFor, inWords, parseMoney } from './lib/cost.js';
import { aqiClass, fmtKm } from './lib/geo.js';
import { mpXyzFor, mpCogFor, landuseFor } from './data/masterplans.js';
import { resolveRERA } from './data/rera.js';
import SearchBox from './components/SearchBox.jsx';
import MapPanel from './components/MapPanel.jsx';
import Environment from './components/Environment.jsx';
import RiskFlags from './components/RiskFlags.jsx';
import Connectivity from './components/Connectivity.jsx';
import Zoning from './components/Zoning.jsx';
import Rera from './components/Rera.jsx';
import Builder from './components/Builder.jsx';
import Cost from './components/Cost.jsx';
import DocChecklist from './components/DocChecklist.jsx';
import SiteVisit from './components/SiteVisit.jsx';
import AgreementFlags from './components/AgreementFlags.jsx';
import AfterBooking from './components/AfterBooking.jsx';
import Sources from './components/Sources.jsx';

const NAV = [
  ['risks', 'Risks'], ['nearby', 'Nearby'], ['air', 'Air'], ['zoning', 'Zoning'], ['rera', 'RERA'],
  ['builder', 'Builder'], ['cost', 'Cost'], ['documents', 'Documents'], ['visit', 'Site visit'], ['agreement', 'Agreement'], ['after', 'After booking']
];
const LOADERS = { P: fetchPlace, W: fetchWeather, A: fetchAir, T: fetchTerrain, AM: fetchAmenities };
const isPhone = () => window.matchMedia('(max-width:920px)').matches;
const scrollMode = () => (window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth');

export default function App() {
  const [pt, setPt] = useState(null);       // {lat, lon, label}
  const [data, setData] = useState(null);   // pt + gen, P, W, A, T, AM. undefined = loading, null = failed
  const [query, setQuery] = useState('');
  const [buyer, setBuyer] = useState('resident');
  const [saved, setSaved] = useState(loadSaved);
  const [shown, setShown] = useState({});
  const [pdfError, setPdfError] = useState(false);
  const reportRef = useRef(null), inputRef = useRef(null), seq = useRef(0);

  useEffect(() => { storeSaved(saved); }, [saved]);

  // Each source loads on its own, so a slow or failed one never holds up the rest
  function load(key, at, mySeq) {
    const set = v => { if (seq.current === mySeq) setData(d => (d ? { ...d, [key]: v } : d)); };
    set(undefined);
    LOADERS[key](at.lat, at.lon).then(v => set(v ?? null), () => set(null));
  }

  useEffect(() => {
    const mySeq = ++seq.current; // answers for an earlier place are dropped
    setShown({});
    setPdfError(false);
    if (!pt) { setData(null); return; }
    setData({ ...pt, gen: new Date() });
    for (const k of Object.keys(LOADERS)) load(k, pt, mySeq);
    if (isPhone()) setTimeout(() => reportRef.current?.scrollIntoView({ behavior: scrollMode(), block: 'start' }), 200);
  }, [pt]);

  // Folded checklists must be open on paper
  useEffect(() => {
    let closed = [];
    const before = () => { closed = [...document.querySelectorAll('details:not([open])')]; closed.forEach(d => { d.open = true; }); };
    const after = () => closed.forEach(d => { d.open = false; });
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => { window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after); };
  }, []);

  function open(p) {
    const old = takeOldTicks();
    if (old && !saved.length) setSaved([{ lat: p.lat, lon: p.lon, name: p.name || 'Selected point', ticks: old }]);
    setQuery(p.name || '');
    setPt({ lat: p.lat, lon: p.lon, label: p.name || '' });
  }

  function startOver() {
    setPt(null);
    setQuery('');
    window.scrollTo({ top: 0, behavior: scrollMode() });
    inputRef.current?.focus({ preventScroll: true });
  }

  function showPlan() {
    setShown(s => ({ ...s, plan: true }));
    document.getElementById('map')?.scrollIntoView({ behavior: scrollMode(), block: 'center' });
  }

  async function downloadPDF() {
    setPdfError(false);
    try { (await import('./lib/pdf.js')).generatePDF(data, buyer, ticks, cost); } catch (e) { console.error(e); setPdfError(true); }
  }

  const text = data && placeText(data);
  const mine = findSaved(saved, pt);
  const ticks = mine?.ticks || {};
  const onTick = (key, on) => setSaved(l => setTick(l, pt, text.title, key, on));
  const costForm = mine?.cost || {};
  const cost = costFor(costForm, text);
  const onCost = form => setSaved(l => setCost(l, pt, text.title, form));
  const others = saved.filter(p => p !== mine);
  const xyz = useMemo(() => (pt ? mpXyzFor(pt.lat, pt.lon) : null), [pt]);
  const cogs = pt ? mpCogFor(pt.lat, pt.lon) : [];
  const state = text?.state;
  const overlays = useMemo(() => [
    ...(xyz ? [{ id: 'plan', label: `Show ${xyz[0]}`, src: xyz[1] }] : []),
    ...(landuseFor(state) ? [{
      id: 'landuse', label: 'Show forest and built-up land (ISRO)', src: landuseFor(state),
      key: 'Green is forest and beige is built-up. Uncoloured land is neither. This is how the land was used when surveyed, not the legal zone.'
    }] : [])
  ], [xyz, state]);
  const am = data?.AM;
  const places = useMemo(() => amenityRows(data).flatMap(r => r.nearest.map(p => ({ ...p, one: r.one }))), [am]);
  const ready = data && ['P', 'W', 'A', 'T'].every(k => data[k] !== undefined);
  const offline = data && ['P', 'W', 'A', 'T'].every(k => data[k] === null);
  const retry = k => load(k, pt, seq.current);

  return (
    <>
      <header className="titleblock">
        <div className="tb-inner">
          <img className="tb-mark" src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="56" height="56" />
          <div className="tb-title">
            <h1 aria-label="BhūmiCheck"><span aria-hidden="true">Bh<span className="tb-u">u</span>miCheck</span></h1>
            <p>Check a place before you buy</p>
          </div>
        </div>
      </header>

      <div className={`wrap ${data ? '' : 'is-empty'}`}>
        <div className="panel no-print">
          <SearchBox query={query} setQuery={setQuery} onPick={open} current={text?.title} inputRef={inputRef} />
          {others.length > 0 && (
            <div className="saved">
              <h2>Places you have started</h2>
              <ul>
                {others.map(p => (
                  <li key={`${p.lat},${p.lon}`}><button className="link" onClick={() => open(p)}>{p.name}</button> <span className="count">{progressOf(p)}</span></li>
                ))}
              </ul>
            </div>
          )}
          <MapPanel pt={pt} onPick={(lat, lon) => open({ lat, lon })} places={places} overlays={overlays} shown={shown} setShown={setShown} />
          <p className="hint">Or tap the map to drop a pin.</p>
        </div>

        <main className="report" ref={reportRef}>
          <p className="sr-only" role="status">{data && (ready ? `Report ready for ${text.title}` : 'Loading the report')}</p>
          {!data ? (
            <div className="intro">
              <h2>Buying a home or a plot?</h2>
              <p>Search the place to see its risks, air and what is nearby. Then check the builder, work out the full cost, and use the checklists for the papers, the site visit and the agreement.</p>
              <p className="hint">Free, no sign-up. Your ticks stay in this browser.</p>
            </div>
          ) : (
            <>
              <div className="rep-head">
                <h2>{!data.label && data.P === undefined ? 'Finding this place…' : text.title}</h2>
                <p>{text.area}</p>
                <p className="hint">{text.coords}{heightOf(data) != null && `, ${heightOf(data)} m above sea level`}. Checked on {data.gen.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}.</p>
                {text.outside && <p className="search-error">This point is outside India. The checklists and portals here are for India only.</p>}
                <div className="actions no-print">
                  <button className="btn" onClick={downloadPDF}>Download PDF</button>
                  <button className="btn ghost" onClick={() => window.print()}>Print</button>
                  <button className="btn ghost" onClick={startOver}>Check another place</button>
                </div>
                {pdfError && <p className="search-error" role="alert">The PDF could not be made. Use Print and choose “Save as PDF”.</p>}
                {offline && <p className="search-error" role="alert">Live data did not load. Check your connection or ad blocker. The checklists still work.</p>}
              </div>

              <Summary data={data} ticks={ticks} />

              <SectionNav />

              <RiskFlags data={data} onRetry={retry} />
              <Connectivity data={data} onRetry={retry} />
              <Environment data={data} onRetry={retry} />
              <Zoning data={data} xyz={xyz} cogs={cogs} onShowPlan={showPlan} />
              <Rera data={data} ticks={ticks} onTick={onTick} />
              <Builder ticks={ticks} onTick={onTick} />
              <Cost data={data} form={costForm} setForm={onCost} />
              <DocChecklist buyer={buyer} setBuyer={setBuyer} ticks={ticks} onTick={onTick} />
              <SiteVisit ticks={ticks} onTick={onTick} />
              <AgreementFlags ticks={ticks} onTick={onTick} />
              <AfterBooking ticks={ticks} onTick={onTick} />
              <Sources />
            </>
          )}
        </main>
      </div>
    </>
  );
}

/* "3 ticked, price 75 lakh" */
function progressOf({ ticks, cost }) {
  const n = Object.keys(ticks).length, price = parseMoney(cost?.price);
  return [n && `${n} ticked`, price && `price ${inWords(price)}`].filter(Boolean).join(', ') || 'started';
}

/* The answer first: what we found, in four lines */
function Summary({ data, ticks }) {
  const warnings = warningsFor(data);
  const aqi = data.A?.current?.us_aqi;
  const near = amenityRows(data, 1).filter(r => r.count && r.title !== 'Banks and ATMs' && r.title !== 'Pharmacies');
  const rera = resolveRERA(placeText(data).state);
  const wait = 'Loading…', none = 'Did not load';
  const rows = [
    ['Warnings', warnings.length ? warnings.map(w => w.title).join('. ')
      : data.T === undefined || data.W === undefined ? wait
        : data.T === null ? none : 'None in the data we have. Ask about flooding.', warnings.length > 0],
    ['Nearest', data.AM === undefined ? wait : data.AM === null ? none
      : near.map(r => `${r.one} ${fmtKm(r.nearest[0].d)}`).join(', ') || 'Nothing on the map nearby'],
    ['Air now', data.A === undefined ? wait : aqi == null ? none : `${aqiClass(aqi)[1]} (${Math.round(aqi)})`],
    ['Next step', data.P === undefined ? wait : rera.n ? `Look up the project on ${rera.n}` : 'Check the approvals with the planning office'],
    ['Your ticks', Object.keys(ticks).length ? `${Object.keys(ticks).length} so far` : 'None yet']
  ];
  return (
    <dl className="summary">
      {rows.map(([k, v, warn]) => <div key={k} className={warn ? 'is-warn' : ''}><dt>{k}</dt><dd>{v}</dd></div>)}
    </dl>
  );
}

function SectionNav() {
  const [cur, setCur] = useState(NAV[0][0]);
  const ref = useRef(null);
  useEffect(() => {
    // The current section is the last one whose top has passed under the bar
    const onScroll = () => {
      let id = NAV[0][0];
      for (const [k] of NAV) if (document.getElementById(k)?.getBoundingClientRect().top < 120) id = k;
      setCur(id);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    const bar = ref.current, a = bar?.querySelector('[aria-current]');
    if (a) bar.scrollTo({ left: a.offsetLeft - 16 });
  }, [cur]);
  return (
    <nav className="secnav no-print" aria-label="Report sections" ref={ref}>
      {NAV.map(([id, l]) => <a key={id} href={`#${id}`} aria-current={cur === id ? 'true' : undefined}>{l}</a>)}
    </nav>
  );
}
