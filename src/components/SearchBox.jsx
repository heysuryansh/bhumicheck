import { useRef, useState } from 'react';
import { searchPlaces, sureMatch } from '../lib/api.js';
import { t } from '../lib/i18n.js';

/* onPick gets the chosen match. current is the name of the place already on screen, if any.
   examples = places to try, for someone who has none in mind yet. */
export default function SearchBox({ query, setQuery, onPick, current, inputRef, examples }) {
  const [busy, setBusy] = useState(false);
  const [hits, setHits] = useState([]);
  const [error, setError] = useState('');
  const [locating, setLocating] = useState(false);
  const turn = useRef(0); // a slow answer about the location is dropped once something else was chosen

  function choose(h) { turn.current++; setLocating(false); setHits([]); setError(''); onPick(h); }

  const onSubmit = e => { e.preventDefault(); find(query.trim()); };

  function locate() {
    if (locating) return;
    const mine = ++turn.current;
    setLocating(true); setHits([]); setError('');
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => { if (turn.current === mine) choose({ lat: c.latitude, lon: c.longitude, name: '', rough: c.accuracy > 100 }); },
      e => {
        if (turn.current !== mine) return;
        setLocating(false);
        setError(e.code === 1 ? t('Your browser did not share your location. Allow it for this site, or search instead.') : t('Your location was not found. Search, or tap the map.'));
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  }

  async function find(q) {
    if (busy) return;
    if (!q) { setHits([]); setError(t('Type a place first.')); inputRef.current?.focus(); return; }
    turn.current++; setLocating(false);
    setBusy(true); setHits([]); setError('');
    try {
      const l = await searchPlaces(q);
      if (l.length === 1 && sureMatch(q, l[0])) choose(l[0]);
      else if (l.length) setHits(l);
      else setError(t('No place found for “{q}”. Check the spelling, or add the city.', { q }));
    } catch {
      setError(t('Search did not work. Check your connection and try again, or tap the map.'));
    }
    setBusy(false);
  }

  return (
    <form className="search" role="search" onSubmit={onSubmit}>
      <label htmlFor="q">{t('Find a place')}</label>
      <div className="searchbar">
        <input id="q" ref={inputRef} type="text" autoComplete="off" enterKeyHint="search" value={query} placeholder={t('e.g. Arera Colony, Bhopal')}
          aria-invalid={!!error} aria-describedby="q-msg"
          onChange={e => { setQuery(e.target.value); setError(''); setHits([]); }} />
        <button className="btn" aria-disabled={busy}>{busy ? t('Searching…') : t('Search')}</button>
      </div>
      <div id="q-msg" role="status">
        {error && <p className="search-error">{error}{current && ` ${t('The report still shows {name}.', { name: current })}`}</p>}
        {hits.length > 0 && <p className="search-info">{hits.length === 1 ? t('One place matches. Is it yours?') : t('{n} places match. Pick yours:', { n: hits.length })}</p>}
      </div>
      {hits.length > 0 && (
        <ul className="hits">
          {hits.map(h => (
            <li key={`${h.lat},${h.lon}`}>
              <button type="button" onClick={() => choose(h)}>
                <b>{h.name}</b>{h.kind && <span className="count">{t(h.kind)}</span>}
                <span className="hit-area">{h.area}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {!hits.length && (
        <div className="tries">
          {navigator.geolocation && (
            <button type="button" className="link locate" aria-disabled={locating} onClick={locate}>
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6.5" /><path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22" /></svg>
              {locating ? t('Finding you…') : t('Use my location')}
            </button>
          )}
          {examples && <span>{t('Try')}</span>}
          {examples?.map(x => <button key={x} type="button" className="link" onClick={() => { setQuery(x); setError(''); find(x); }}>{x}</button>)}
        </div>
      )}
    </form>
  );
}
