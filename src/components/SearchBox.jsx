import { useState } from 'react';
import { searchPlaces } from '../lib/api.js';

/* onPick gets the chosen match. current is the name of the place already on screen, if any. */
export default function SearchBox({ query, setQuery, onPick, current, inputRef }) {
  const [busy, setBusy] = useState(false);
  const [hits, setHits] = useState([]);
  const [error, setError] = useState('');

  function choose(h) { setHits([]); setError(''); onPick(h); }

  async function onSubmit(e) {
    e.preventDefault();
    const q = query.trim();
    if (!q || busy) return;
    setBusy(true); setHits([]); setError('');
    try {
      const l = await searchPlaces(q);
      if (l.length === 1) choose(l[0]);
      else if (l.length) setHits(l);
      else setError(`No place found for “${q}”. Check the spelling, or add the city.`);
    } catch {
      setError('Search did not work. Check your connection and try again, or tap the map.');
    }
    setBusy(false);
  }

  return (
    <form className="search" role="search" onSubmit={onSubmit}>
      <label htmlFor="q">Find a place</label>
      <div className="searchbar">
        <input id="q" ref={inputRef} type="text" autoComplete="off" enterKeyHint="search" value={query} placeholder="e.g. Arera Colony, Bhopal"
          aria-invalid={!!error} aria-describedby="q-msg"
          onChange={e => { setQuery(e.target.value); setError(''); setHits([]); }} />
        <button className="btn" aria-disabled={busy}>{busy ? 'Searching…' : 'Search'}</button>
      </div>
      <div id="q-msg" role="status">
        {error && <p className="search-error">{error}{current && ` The report still shows ${current}.`}</p>}
        {hits.length > 0 && <p className="search-info">{hits.length} places match. Pick yours:</p>}
      </div>
      {hits.length > 0 && (
        <ul className="hits">
          {hits.map(h => (
            <li key={`${h.lat},${h.lon}`}>
              <button type="button" onClick={() => choose(h)}>
                <b>{h.name}</b>{h.kind && <span className="count">{h.kind}</span>}
                <span className="hit-area">{h.area}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
