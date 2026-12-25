import { createContext, useContext } from 'react';
import { t } from '../lib/i18n.js';
import Icon from './Icon.jsx';

/* The ids of the sections that start open. The others are folded, so a long report stays short. */
export const OpenSections = createContext([]);

/* One report section, plus the small pieces every section shares. done = {done, total} of its checklist, shown while folded.
   onOpen runs when it opens, also when it starts open, so a section can wait with a large download. */
export default function Section({ id, title, done, onOpen, children }) {
  const open = useContext(OpenSections).includes(id);
  return (
    <section className="section" id={id} aria-labelledby={`${id}-h`}>
      <details open={open} onToggle={e => { if (e.target === e.currentTarget && e.currentTarget.open) onOpen?.(); }}>
        <summary>
          <h3 id={`${id}-h`}>{title}</h3>
          {done && <span className="count">{t('{done} of {total}', done)}</span>}
        </summary>
        <div className="section-in">{children}</div>
      </details>
    </section>
  );
}

/* Links to a section scroll by script, because the address holds the place and must not change */
export function goTo(id) {
  const s = document.getElementById(id), smooth = !window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  s.querySelector('details').open = true;
  s.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  s.querySelector('summary').focus({ preventScroll: true });
}

export const Loading = ({ children }) => (
  <div className="loading"><span className="spinner" aria-hidden="true" />{children}</div>
);

export const Failed = ({ children, onRetry }) => (
  <div className="failed">
    <Icon name="alert" />
    <span>{children}</span>
    {onRetry && <button className="btn ghost no-print" onClick={onRetry}>{t('Try again')}</button>}
  </div>
);

/* Link to another site. It opens in a new tab, and says so. */
export const Ext = ({ href, className = '', children }) => (
  <a className={className} href={href} target="_blank" rel="noopener noreferrer">
    {children}
    <Icon name="external" className="ext" label={t('(opens in a new tab)')} />
  </a>
);

/* A finding or task with an optional button */
export const Row = ({ title, action, warn, children }) => (
  <div className={`row ${warn ? 'warn' : ''}`}>
    {warn && <Icon name="alert" />}
    <div className="row-text"><h4>{title}</h4><p>{children}</p></div>
    {action}
  </div>
);
