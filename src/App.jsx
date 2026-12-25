import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { fetchPlace, fetchWeather, fetchAir, fetchTerrain, fetchAmenities } from './lib/api.js';
import { placeText, heightOf, amenityRows, snapshot } from './lib/report.js';
import { loadSaved, storeSaved, findSaved, setTick, setCost, setStage, setFacts, removePlace, takeOldTicks, loadPurpose, storePurpose, COMPARE_MAX } from './lib/saved.js';
import { t, isHindi, locale, setLanguage, inEnglish } from './lib/i18n.js';
import { readPlace, linkPurpose, showInAddress } from './lib/link.js';
import { costFor, inWords, parseMoney } from './lib/cost.js';
import { mpXyzFor, mpCogFor, landuseFor } from './data/masterplans.js';
import { stageOf, planFor } from './data/stages.js';
import SearchBox from './components/SearchBox.jsx';
import MapPanel from './components/MapPanel.jsx';
import Start from './components/Start.jsx';
import Picture from './components/Picture.jsx';
import Purpose, { AskPurpose } from './components/Purpose.jsx';
import Compare from './components/Compare.jsx';
import { WhatsApp, CopyLink } from './components/Share.jsx';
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
import RentChecks from './components/RentChecks.jsx';
import AfterBooking from './components/AfterBooking.jsx';
import Sources from './components/Sources.jsx';
import Toast from './components/Toast.jsx';
import { OpenSections, goTo } from './components/Section.jsx';

const NAV = [
  ['risks', 'Risks'], ['nearby', 'Nearby'], ['air', 'Air'], ['zoning', 'Zoning'], ['rera', 'RERA'],
  ['builder', 'Builder'], ['cost', 'Cost'], ['documents', 'Documents'], ['visit', 'Site visit'], ['agreement', 'Agreement'], ['after', 'After booking'],
  ['rent', 'Rent checks']
];
const nameOf = id => t(NAV.find(n => n[0] === id)[1]);
const TRY = ['Arera Colony, Bhopal', 'Kharadi, Pune'];
const LOADERS = { P: fetchPlace, W: fetchWeather, A: fetchAir, T: fetchTerrain, AM: fetchAmenities };
const isPhone = () => window.matchMedia('(max-width:920px)').matches;
const scrollMode = () => (window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth');

const PAGE_TITLE = document.title;

export default function App() {
  const [pt, setPt] = useState(readPlace);  // {lat, lon, label}. A shared link opens straight on its place
  const [loaded, setData] = useState(() => pt && { ...pt, gen: new Date() }); // pt + gen, P, W, A, T, AM. undefined = loading, null = failed
  const [query, setQuery] = useState(pt?.label || '');
  const [, setHindi] = useState(isHindi);   // changing the language draws everything again
  const [buyer, setBuyer] = useState('resident');
  const [purpose, setPurpose] = useState(() => linkPurpose() || loadPurpose());
  const [all, setAll] = useState(false);    // show the sections the purpose leaves out too
  const [saved, setSaved] = useState(loadSaved);
  const [shown, setShown] = useState({});
  const [pdfError, setPdfError] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [toast, setToast] = useState(null);
  const [projects, setProjects] = useState([]); // registered projects to draw on the map
  const data = pt ? loaded : null;          // going back to the start clears pt first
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
    setAll(false);
    if (!pt) { setData(null); return; }
    setData({ ...pt, gen: new Date() });
    for (const k of Object.keys(LOADERS)) load(k, pt, mySeq);
    if (isPhone()) setTimeout(() => reportRef.current?.scrollIntoView({ behavior: scrollMode(), block: 'start' }), 200);
  }, [pt]);

  // Back, forward, or a new link pasted into this tab
  useEffect(() => {
    const go = () => { setToast(null); const p = readPlace(); setPt(p); setQuery(p?.label || ''); if (linkPurpose()) setPurpose(linkPurpose()); };
    window.addEventListener('popstate', go);
    return () => window.removeEventListener('popstate', go);
  }, []);

  // A place kept for comparing gets the newest facts each time it is opened, unless less loaded than last time
  useEffect(() => {
    const keys = Object.keys(LOADERS);
    if (!data || keys.some(k => data[k] === undefined)) return;
    setSaved(l => {
      const old = findSaved(l, data)?.facts, now = snapshot(data), parts = f => keys.filter(k => f[k]).length;
      return old && parts(now) >= parts(old) ? setFacts(l, data, placeText(data).title, now) : l;
    });
  }, [data]);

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
    const next = { lat: p.lat, lon: p.lon, label: p.name || '', rough: !!p.rough };
    setToast(null);
    setQuery(next.label);
    setPt(next);
    showInAddress(next);
  }

  // A tap on the map while a report is open can be a slip, so it offers the way back
  function tapMap(lat, lon) {
    const from = data && text.title;
    open({ lat, lon });
    if (from) setToast({ text: t('Showing the spot you tapped.'), action: t('Go back to {name}', { name: from }), onAction: () => window.history.back() });
  }

  function forget(p) {
    setSaved(l => removePlace(l, p));
    setToast({ text: t('{name} was removed.', { name: p.name }), action: t('Undo'), onAction: () => setSaved(l => [p, ...removePlace(l, p)]), focus: true });
  }

  function switchLanguage() {
    setToast(null);
    const to = isHindi() ? 'en' : 'hi';
    setLanguage(to, true).then(() => setHindi(to === 'hi'), e => console.error(e));
  }

  function choose(id) {
    setPurpose(id);
    setAll(false);
    storePurpose(id);
  }

  function startOver() {
    setToast(null);
    setPt(null);
    setQuery('');
    showInAddress(null);
    window.scrollTo({ top: 0, behavior: scrollMode() });
    inputRef.current?.focus({ preventScroll: true });
  }

  function showPlan() {
    setShown(s => ({ ...s, plan: true }));
    document.getElementById('map')?.scrollIntoView({ behavior: scrollMode(), block: 'center' });
  }

  async function downloadPDF() {
    setPdfError(false);
    try {
      const { generatePDF } = await import('./lib/pdf.js');
      inEnglish(() => generatePDF(data, { buyer, purpose, ids: plan.ids }, ticks, costFor(costForm, placeText(data))));
      return true;
    } catch (e) { console.error(e); setPdfError(true); }
  }

  // Browsers name a printed file after the page title. A desktop app with a browser inside, such as Claude, names it
  // after itself ("Claude.pdf") and a page cannot change that, so there Print saves our own PDF, named after the place.
  async function print() {
    if (!/\b(Claude|Electron)\//.test(navigator.userAgent)) window.print();
    else if (await downloadPDF()) setToast({ text: t('Downloading a PDF named after this place. Open it to print.') });
  }

  const text = data && placeText(data);
  // The tab, and the file name when the report is printed to PDF
  const heading = text ? `BhūmiCheck - ${[...new Set([text.title, text.city])].filter(Boolean).join(', ')}` : PAGE_TITLE;
  useEffect(() => { document.title = heading; }, [heading]);
  const mine = findSaved(saved, pt);
  const ticks = mine?.ticks || {};
  const onTick = (key, on) => {
    if (on && !saved.some(p => Object.keys(p.ticks).length)) setToast({ text: t('Ticks are saved on this device only. Download the PDF to keep a copy.') });
    setSaved(l => setTick(l, pt, text.title, key, on));
  };
  const costForm = mine?.cost || {};
  const cost = costFor(costForm, text);
  const onCost = form => setSaved(l => setCost(l, pt, text.title, form));
  const others = saved.filter(p => p !== mine);
  const kept = saved.filter(p => p.facts);
  const full = kept.length >= COMPARE_MAX && !mine?.facts;
  const onKeep = () => setSaved(l => setFacts(l, pt, text.title, mine?.facts ? undefined : snapshot(data)));
  const stage = stageOf(mine?.stage);
  const plan = planFor(purpose, stage.id, all);
  const nav = plan.ids.map(id => NAV.find(n => n[0] === id));
  const xyz = useMemo(() => (pt ? mpXyzFor(pt.lat, pt.lon) : null), [pt]);
  const cogs = pt ? mpCogFor(pt.lat, pt.lon) : [];
  const state = text?.state;
  const overlays = useMemo(() => [
    ...(xyz ? [{ id: 'plan', label: t('Show {name}', { name: xyz[0] }), src: xyz[1] }] : []),
    ...(landuseFor(state) ? [{
      id: 'landuse', label: t('Show forest and built-up land (ISRO)'), src: landuseFor(state),
      key: t('Green is forest and beige is built-up. Uncoloured land is neither. This is how the land was used when surveyed, not the legal zone.')
    }] : [])
  ], [xyz, state, isHindi()]);
  const am = data?.AM;
  const places = useMemo(() => amenityRows(data).flatMap(r => r.nearest.map(p => ({ ...p, one: r.one }))), [am, isHindi()]);
  const ready = data && ['P', 'W', 'A', 'T'].every(k => data[k] !== undefined);
  const offline = data && ['P', 'W', 'A', 'T'].every(k => data[k] === null);
  const retry = k => load(k, pt, seq.current);

  const sections = data && {
    risks: <RiskFlags data={data} onRetry={retry} />,
    nearby: <Connectivity data={data} onRetry={retry} />,
    air: <Environment data={data} onRetry={retry} />,
    zoning: <Zoning data={data} xyz={xyz} cogs={cogs} onShowPlan={showPlan} />,
    rera: <Rera data={data} ticks={ticks} onTick={onTick} onProjects={setProjects} />,
    builder: <Builder ticks={ticks} onTick={onTick} />,
    cost: <Cost data={data} form={costForm} setForm={onCost} />,
    documents: <DocChecklist buyer={buyer} setBuyer={setBuyer} ticks={ticks} onTick={onTick} />,
    visit: <SiteVisit purpose={purpose} ticks={ticks} onTick={onTick} />,
    agreement: <AgreementFlags ticks={ticks} onTick={onTick} />,
    rent: <RentChecks ticks={ticks} onTick={onTick} />,
    after: <AfterBooking ticks={ticks} onTick={onTick} />
  };
  const compareButton = kept.length > 1 && (
    <button className="btn ghost" onClick={() => setComparing(true)}>{t('Compare {n} places', { n: kept.length })}</button>
  );

  return (
    <>
      <header className="titleblock">
        <div className="tb-inner">
          <img className="tb-mark" src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="56" height="56" />
          <div className="tb-title">
            <h1 aria-label="BhūmiCheck"><span aria-hidden="true">Bh<span className="tb-u">u</span>miCheck</span></h1>
            <p>{t('Check a place before you decide')}</p>
          </div>
          <button className="lang no-print" lang={isHindi() ? 'en' : 'hi'} onClick={switchLanguage}>{isHindi() ? 'English' : 'हिन्दी'}</button>
        </div>
      </header>

      <div className={`wrap ${data ? '' : 'is-empty'}`}>
        {!data && (
          <div className="lead">
            <h2>{t('Buying, renting or verifying a place?')}</h2>
            <p>{t('Choose one, then find the place.')}</p>
          </div>
        )}
        <div className="panel no-print">
          {!data && <AskPurpose purpose={purpose} setPurpose={choose} />}
          <SearchBox query={query} setQuery={setQuery} onPick={open} current={text?.title} inputRef={inputRef} examples={data ? null : TRY} />
          {(others.length > 0 || compareButton) && (
            <div className="saved">
              <h2>{t('Places you have started')}</h2>
              <ul>
                {others.map(p => (
                  <li key={`${p.lat},${p.lon}`}><button className="link" onClick={() => open(p)}>{p.name}</button> <span className="count">{progressOf(p)}</span>
                    <button className="link remove" onClick={() => forget(p)} aria-label={t('Remove {name}', { name: p.name })}>{t('Remove')}</button></li>
                ))}
              </ul>
              {compareButton}
            </div>
          )}
          <p className="hint map-hint">{t('Or tap your place on the map.')}</p>
          <MapPanel pt={pt} onPick={tapMap} places={places} projects={projects} overlays={overlays} shown={shown} setShown={setShown} />
        </div>

        <main className="report" ref={reportRef}>
          <p className="sr-only" role="status">{data && (ready ? t('Report ready for {name}', { name: text.title }) : t('Loading the report'))}</p>
          {!data ? <Start purpose={purpose} names={purpose && plan.ids.map(nameOf)} /> : (
            <>
              <div className="rep-head">
                <h2>{!data.label && data.P === undefined ? t('Finding this place…') : text.title}</h2>
                <p>{text.area}</p>
                <p className="hint">
                  {text.coords}{heightOf(data) != null && `, ${t('{h} m above sea level', { h: heightOf(data) })}`}<br />
                  {t('Checked on {date}.', { date: data.gen.toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' }) })}
                </p>
                {text.outside && <p className="search-error">{t('This point is outside India. The checklists and portals here are for India only.')}</p>}
                {pt?.rough && (
                  <p className="note">
                    {t('This is a rough pin for {name}, not your plot. Tap your plot on the map for its own distances and land height.', { name: text.title })}
                    <button className="link to-map no-print" onClick={() => document.getElementById('map')?.scrollIntoView({ behavior: scrollMode(), block: 'center' })}>{t('Go to the map')}</button>
                  </p>
                )}
                {offline && <p className="search-error" role="alert">{t('Live data did not load. Check your connection or ad blocker. The checklists still work.')}</p>}
                {isHindi() && <p className="note">{t('HINDI_NOTE')}</p>}
              </div>

              <Purpose purpose={purpose} setPurpose={choose} stage={stage.id} setStage={id => setSaved(l => setStage(l, pt, text.title, id))}
                shown={plan.shown} total={plan.total} all={all} setAll={setAll} />

              <Picture data={data} ticks={ticks} cost={cost} buyer={buyer} purpose={purpose} ids={plan.ids} next={plan.next} to={plan.to} />

              <div>
                <div className="actions no-print">
                  <button className="btn ghost" onClick={downloadPDF}>{t('Download PDF')}</button>
                  <WhatsApp pt={pt} purpose={purpose} text={text} />
                  <button className="btn ghost" onClick={onKeep} aria-disabled={full} disabled={full}>{mine?.facts ? t('Remove from compare') : t('Add to compare')}</button>
                </div>
                <div className="actions-more no-print">
                  <button className="link" onClick={startOver}>{t('Check another place')}</button>
                  <button className="link" onClick={print}>{t('Print')}</button>
                  <CopyLink pt={pt} purpose={purpose} key={`${pt?.lat},${pt?.lon}`} />
                </div>
                <div role="status" className="no-print">
                  {full ? <p className="hint">{t('You can compare {n} places. Remove one first.', { n: COMPARE_MAX })}</p>
                    : mine?.facts && (compareButton || <p className="hint">{t('Kept. Add one more place to compare them.')}</p>)}
                </div>
                {pdfError && <p className="search-error" role="alert">{t('The PDF could not be made. Use Print and choose “Save as PDF”.')}</p>}
              </div>

              <SectionNav items={nav} />

              <OpenSections value={[...plan.open, 'sources']}>
                {nav.map(([id]) => <Fragment key={id}>{sections[id]}</Fragment>)}
                <Sources />
              </OpenSections>
            </>
          )}
        </main>
      </div>
      {comparing && kept.length > 0 && (
        <Compare places={kept} buyer={buyer} purpose={purpose} ids={plan.ids} onOpen={open} onRemove={p => setSaved(l => setFacts(l, p, p.name, undefined))} onClose={() => setComparing(false)} />
      )}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}

/* "3 ticked, price 75 lakh" */
function progressOf({ ticks, cost, facts }) {
  const n = Object.keys(ticks).length, price = parseMoney(cost?.price);
  return [n && t('{n} ticked', { n }), price && t('price {p}', { p: inWords(price) }), facts && t('in compare')].filter(Boolean).join(', ') || t('started');
}

function SectionNav({ items }) {
  const [cur, setCur] = useState(items[0][0]);
  const ref = useRef(null);
  useEffect(() => {
    // The current section is the last one whose top has passed under the bar
    const onScroll = () => {
      let id = items[0][0];
      for (const [k] of items) if (document.getElementById(k)?.getBoundingClientRect().top < 120) id = k;
      setCur(id);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [items.map(i => i[0]).join()]);
  useEffect(() => {
    const bar = ref.current, a = bar?.querySelector('[aria-current]');
    if (a) bar.scrollTo({ left: a.offsetLeft - 16 });
  }, [cur]);
  return (
    <nav className="secnav no-print" aria-label={t('Report sections')} ref={ref}>
      {items.map(([id, l]) => <a key={id} href={`#${id}`} onClick={e => { e.preventDefault(); goTo(id); }} aria-current={cur === id ? 'true' : undefined}>{t(l)}</a>)}
    </nav>
  );
}
