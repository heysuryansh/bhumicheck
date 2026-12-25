import { useState } from 'react';
import { t } from '../lib/i18n.js';
import { shareLink } from '../lib/link.js';
import { Ext } from './Section.jsx';

export const WhatsApp = ({ pt, purpose, text }) => {
  const message = `${[text.title, text.area].filter(Boolean).join(', ')}\n${t('See the risks, what is nearby and the checklists for this place:')}\n${shareLink(pt, purpose)}`;
  return <Ext className="btn ghost" href={`https://wa.me/?text=${encodeURIComponent(message)}`}>{t('Share on WhatsApp')}</Ext>;
};

export function CopyLink({ pt, purpose }) {
  const [said, setSaid] = useState('');
  async function copy() {
    try { await navigator.clipboard.writeText(shareLink(pt, purpose)); setSaid(t('Link copied. Your ticks and costs are not in it.')); }
    catch { setSaid(t('The link was not copied. Copy it from the address bar.')); }
  }
  return <><button className="link" onClick={copy}>{t('Copy link')}</button><span className="hint" role="status">{said}</span></>;
}
