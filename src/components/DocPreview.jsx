import { useEffect } from 'react';
import { SPECIMENS } from '../data/specimens.js';

function Paper({ s }) {
  return (
    <div className="paper">
      <div className="paper-wm" aria-hidden="true">SPECIMEN</div>
      <div className="paper-head">
        <div className="paper-auth">{s.authority}</div>
        <div className="paper-title serif">{s.title}</div>
        <div className="paper-form mono">{s.form}</div>
      </div>

      {s.layout === 'table' ? (
        <table className="paper-table">
          <thead>
            <tr>{s.columns.map((c) => <th key={c}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {s.rows.map((r, ri) => (
              <tr key={ri}>{r.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className={`paper-fields ${s.layout === 'card' ? 'is-card' : ''}`}>
          {s.fields.map((f) => (
            <div className="paper-row" key={f.label}>
              <span className="paper-lbl">{f.label}</span>
              <span className="paper-val mono">{f.ph}</span>
            </div>
          ))}
        </div>
      )}

      <div className="paper-foot">
        <div className="paper-seal">SEAL</div>
        <div className="paper-sign">
          <div className="paper-sign-line" />
          <span>Signature &amp; office stamp</span>
        </div>
      </div>
    </div>
  );
}

export default function DocPreview({ id, onClose }) {
  const s = id ? SPECIMENS[id] : null;

  useEffect(() => {
    if (!s) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [s, onClose]);

  if (!s) return null;

  return (
    <div className="docprev-overlay no-print" onClick={onClose} role="dialog" aria-modal="true" aria-label={`${s.title} specimen`}>
      <div className="docprev" onClick={(e) => e.stopPropagation()}>
        <div className="docprev-bar">
          <div className="docprev-heading">
            <span className={`pill ${s.level === 'Central' ? 'info' : ''}`}>{s.level} Govt.</span>
            <b>{s.title}</b>
          </div>
          <button className="docprev-close" onClick={onClose} aria-label="Close preview">×</button>
        </div>

        <div className="docprev-body">
          <p className="docprev-intro">{s.intro}</p>
          <Paper s={s} />
          <div className="docprev-disclaim">
            Illustrative layout only — every value shown is a placeholder. This is <b>not</b> a real,
            valid, or issued document, and no field represents an actual statutory value.
          </div>
          <div className="docprev-checks">
            <h5>What to verify on the real document</h5>
            <ul>{s.checks.map((c, i) => <li key={i}>{c}</li>)}</ul>
          </div>
        </div>
      </div>
    </div>
  );
}
