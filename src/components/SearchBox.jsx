import { useState } from 'react';
import { searchPlaces } from '../lib/api.js';
import { t } from '../lib/i18n.js';

/* onPick gets the chosen match. current is the name of the place already on screen, if any.
   examples = places to try, for someone who has none in mind yet. */
export default function SearchBox({ query, setQuery, onPick, current, inputRef, examples }) {
  const [busy, setBusy] = useState(false);
  const [hits, setHits] = useState([]);
  const [error, setError] = useState('');

  function choose(h) { setHits([]); setError(''); onPick(h); }

  const onSubmit = e => { e.preventDefault(); find(query.trim()); };

  async function find(q) {
    if (!q || busy) return;
    setBusy(true); setHits([]); setError('');
    try {
      const l = await searchPlaces(q);
      if (l.length === 1) choose(l[0]);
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
        {hits.length > 0 && <p className="search-info">{t('{n} places match. Pick yours:', { n: hits.length })}</p>}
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
      {examples && !hits.length && (
        <div className="tries">
          <span>{t('Try')}</span>
          {examples.map(x => <button key={x} type="button" className="link" onClick={() => { setQuery(x); setError(''); find(x); }}>{x}</button>)}
        </div>
      )}
    </form>
  );
}
