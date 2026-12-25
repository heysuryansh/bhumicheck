import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Loading, Failed, Ext } from './Section.jsx';
import { NEAR_KM, SOURCES, nearby, inPin, search, longEnough } from '../lib/projects.js';
import { fmtKm } from '../lib/geo.js';
import { t, tx, locale } from '../lib/i18n.js';

const PAGE = 6;
const day = s => new Date(`${s}T12:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });

/* Which projects are registered around the place, and a search in the whole state.
   Karnataka's list has map points, so it uses distance. Maharashtra's has only PIN codes, and the map often guesses
   the wrong one, so the reader confirms it first. onNear gets the projects to draw on the map. */
export default function Projects({ source, lat, lon, pin, onNear }) {
  const placed = source === 'karnataka';
  const [ask, setAsk] = useState(placed ? { near: true } : null); // {near} | {pin} | {q}: what the list below answers
  const [found, setFound] = useState(null);                       // {asOf, list} | 'failed' | null while loading
  const [shownPin, setShownPin] = useState(null);                 // clearing a search goes back to it
  const [typedPin, setTypedPin] = useState(null);
  const [pinError, setPinError] = useState(false);
  const [q, setQ] = useState('');
  const [qError, setQError] = useState(false);
  const [state, setState] = useState('all');
  const [max, setMax] = useState(PAGE);
  const [turn, setTurn] = useState(0);
  const listRef = useRef(null), pinRef = useRef(null), qRef = useRef(null);
  const pinNow = typedPin ?? pin?.replace(/\s/g, '') ?? '';

  useEffect(() => {
    if (!ask) return;
    let old = false;
    setFound(null); setState('all'); setMax(PAGE);
    (ask.q ? search(source, ask.q) : ask.pin ? inPin(ask.pin) : nearby(lat, lon)).then(
      r => { if (!old) { setFound(r); if (ask.near) onNear(r.list); } },
      e => { console.error(e); if (!old) setFound('failed'); });
    return () => { old = true; };
  }, [ask, turn, source, lat, lon, onNear]);
  useEffect(() => () => onNear([]), [onNear]);

  function showPin(e) {
    e.preventDefault();
    const p = pinNow.replace(/\s/g, ''), ok = /^[1-9]\d{5}$/.test(p);
    setPinError(!ok);
    if (ok) { setQ(''); setQError(false); setShownPin(p); setAsk({ pin: p }); } else pinRef.current.focus();
  }
  function showSearch(e) {
    e.preventDefault();
    const ok = longEnough(q);
    setQError(!ok);
    if (ok) setAsk({ q: q.trim() }); else qRef.current.focus();
  }
  function clear() {
    setQ('');
    setAsk(placed ? { near: true } : shownPin && { pin: shownPin });
    qRef.current.focus();
  }
  // The button leaves when nothing is left to show, so the focus goes to the first new project
  function more() {
    const n = max;
    flushSync(() => setMax(n + PAGE * 2));
    listRef.current.children[n].querySelector('h5').focus();
  }

  const STATES = { building: t('Being built'), late: t('End date passed'), hold: t('On hold by RERA'), cancelled: t('Cancelled or withdrawn'), done: t('Completed') };
  const all = found?.list || [];
  const list = state === 'all' ? all : all.filter(p => p.state === state);
  const n = all.length.toLocaleString('en-IN');
  const src = SOURCES[source];

  return (
    <div className="projects">
      <h4>{t('Registered projects near here')}</h4>
      {!placed && (
        <form className="field no-print" onSubmit={showPin}>
          <label htmlFor="rera-pin">{t('PIN code of the project')}</label>
          <p className="hint" id="rera-pin-hint">{pin ? t('This PIN code is a guess from the map and is often wrong. Check it against the address in the builder’s papers.') : t('Take it from the address in the builder’s papers.')}</p>
          <div className="searchbar is-pin">
            <input id="rera-pin" ref={pinRef} type="text" inputMode="numeric" autoComplete="off" maxLength={7} value={pinNow} aria-invalid={pinError} aria-describedby="rera-pin-hint rera-pin-msg"
              onChange={e => { setTypedPin(e.target.value); setPinError(false); }} />
            <button className="btn ghost">{t('Show projects')}</button>
          </div>
          <div id="rera-pin-msg" role="status">{pinError && <p className="search-error">{t('A PIN code has 6 digits.')}</p>}</div>
        </form>
      )}
      <form className="field no-print" role="search" onSubmit={showSearch}>
        <label htmlFor="rera-q">{t('Find a project anywhere in the state')}</label>
        <p className="hint" id="rera-q-hint">{t('Type the project, the builder or the RERA number.')}{!placed && ` ${t('The first search downloads about 2 MB.')}`}</p>
        <div className="searchbar">
          <input id="rera-q" ref={qRef} type="text" autoComplete="off" enterKeyHint="search" value={q} aria-invalid={qError} aria-describedby="rera-q-hint rera-q-msg"
            onChange={e => { setQ(e.target.value); setQError(false); }} />
          <button className="btn ghost">{t('Find')}</button>
        </div>
        <div id="rera-q-msg" role="status">{qError && <p className="search-error">{t('Type at least 3 letters.')}</p>}</div>
      </form>

      {ask && (found === 'failed' ? <Failed onRetry={() => setTurn(turn + 1)}>{t('The list of projects did not load.')}</Failed>
        : !found ? <Loading>{t('Loading the projects…')}</Loading> : (
          <>
            <div>
              <p role="status"><b>{
                ask.q ? t('Projects that match “{q}”: {n}', { n, q: ask.q })
                  : ask.pin ? t('Registered projects in PIN code {pin}: {n}', { n, pin: ask.pin })
                    : t('Registered projects within {km} km: {n}', { n, km: NEAR_KM })
              }</b></p>
              {ask.near && all.length > 0 && <p>{t('The rings on the map show them.')}</p>}
              {!all.length && <p>{ask.q ? t('Try one word of the name, or another spelling.') : ask.pin ? t('Check the PIN code, or search by name.') : t('Search by name to be sure.')} {t('A project that is missing here can still be registered, so check the portal.')}</p>}
              {ask.q && <button className="link no-print" onClick={clear}>{t('Clear the search')}</button>}
            </div>
            {all.length > 1 && (
              <label className="pick no-print">
                <span>{t('Status')}</span>
                <select value={state} onChange={e => { setState(e.target.value); setMax(PAGE); }}>
                  <option value="all">{t('All')} ({n})</option>
                  {Object.entries(STATES).map(([k, label]) => {
                    const c = all.filter(p => p.state === k).length;
                    return c > 0 && <option key={k} value={k}>{label} ({c.toLocaleString('en-IN')})</option>;
                  })}
                </select>
              </label>
            )}
            {list.length > 0 && <ul ref={listRef}>{list.slice(0, max).map(p => <Project key={p.id} p={p} aside={ask.near ? fmtKm(p.km) : ask.q && p.pin} label={STATES[p.state]} />)}</ul>}
            {list.length > max && <button className="btn ghost no-print more" onClick={more}>{t('Show more ({n} left)', { n: (list.length - max).toLocaleString('en-IN') })}</button>}
            <p className="hint">
              {ask.near && `${t('About half of Karnataka’s projects have no map point, most of them registered before 2022. They show up only in the search.')} `}{t('Being listed here does not mean a project is safe or on time.')}{' '}
              {tx('This is a copy from {date}, made from {source} by {by} ({licence}). The portal has the latest.', { date: day(found.asOf), source: <Ext href={src.url}>{src.name}</Ext>, by: src.by, licence: <Ext href={src.licenceUrl}>{src.licence}</Ext> })}
            </p>
          </>
        ))}
    </div>
  );
}

function Project({ p, aside, label }) {
  const moved = (p.state === 'building' || p.state === 'late') && p.first && p.end > p.first;
  return (
    <li className="project">
      <div className="project-top">
        <h5 tabIndex={-1}>{p.name}</h5>
        {aside && <span className="count">{aside}</span>}
      </div>
      <p>{p.builder || t('The builder is not named in this list.')}</p>
      <p className={p.state === 'building' || p.state === 'done' ? '' : 'is-late'}>
        {p.state === 'building' && p.end ? t('Being built. The end date is {date}.', { date: day(p.end) })
          : p.state === 'late' && p.end ? t('The end date, {date}, has passed and the project is not marked complete.', { date: day(p.end) })
            : p.state === 'hold' ? t('On hold by RERA. Do not book until the portal shows it running again.')
              : `${label}.`}
        {moved && ` ${t('The first end date was {date}.', { date: day(p.first) })}`}
      </p>
      {(p.onProject > 0 || p.onBuilder > 0) && <p>{t('Complaints: {a} about this project, {b} about the builder.', { a: p.onProject, b: p.onBuilder })}</p>}
      <div className="project-foot">
        <span className="hint">{p.id}</span>
        {p.paper && <Ext className="link no-print" href={p.paper}>{t('Open the certificate (PDF)')}</Ext>}
      </div>
    </li>
  );
}
