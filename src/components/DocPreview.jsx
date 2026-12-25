import { useEffect, useRef } from 'react';
import { SPECIMENS } from '../data/specimens.js';
import { t } from '../lib/i18n.js';

/* The paper itself stays in English, as a sample */
function Paper({ s }) {
  return (
    <div className="paper" lang="en">
      <div className="paper-wm" aria-hidden="true">SPECIMEN</div>
      <div className="paper-head">
        <div className="paper-auth">{s.authority}</div>
        <div className="paper-title">{s.title}</div>
        <div className="paper-form">{s.form}</div>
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
              <span className="paper-val">{f.ph}</span>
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

/* A native dialog: it takes focus, keeps Tab inside, closes on Esc and gives focus back. */
export default function DocPreview({ id, onClose }) {
  const ref = useRef(null);
  const s = SPECIMENS[id];
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  const close = () => ref.current.close();

  return (
    <dialog ref={ref} className="docprev no-print" aria-labelledby="docprev-h" onClose={onClose}
      onClick={e => { if (e.target === ref.current) close(); }}>
      <div className="docprev-bar">
        <h2 id="docprev-h">{t(s.title)}</h2>
        <button className="docprev-close" onClick={close} aria-label={t('Close')}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>
        </button>
      </div>
      <div className="docprev-body">
        <p>{t(s.intro)}</p>
        <Paper s={s} />
        <p className="hint">{t('A made-up layout to show what to look for. It is not a real document.')}</p>
        <h3>{t('Check on the real one')}</h3>
        <ul>{s.checks.map(c => <li key={c}>{t(c)}</li>)}</ul>
      </div>
    </dialog>
  );
}
