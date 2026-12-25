import { dutyFor } from '../data/costs.js';
import { t } from './i18n.js';

/* What a home really costs: the price plus tax, stamp duty, registration and the builder's extra charges. */

/* Hindi digits and words are read too: "७५ लाख", "1.2 करोड़" */
const latin = s => String(s ?? '').normalize('NFC').replace(/[०-९]/g, d => d.charCodeAt(0) - 0x966)
  .replace(/करोड\u093c?/g, 'cr').replace(/लाख/g, 'lakh').replace(/हज\u093c?ार/g, 'k').replace(/रुपये|रु\.?/g, '');

/* "75 lakh", "1.2 cr", "Rs 75,00,000" and "7500000" all work. Returns rupees, or null. */
export function parseMoney(s) {
  const m = latin(s).toLowerCase().replace(/[₹,\s]|rs\.?/g, '').match(/^(\d+(?:\.\d+)?|\.\d+)(crores?|cr|c|lakhs?|lacs?|l|k|thousand)?$/);
  if (!m) return null;
  const by = !m[2] ? 1 : m[2][0] === 'c' ? 1e7 : m[2][0] === 'l' ? 1e5 : 1e3;
  return Math.round(parseFloat(m[1]) * by);
}

/* "7.5" or "7.5%". Returns a number from 0 to 100, or null. */
export function parseRate(s) {
  const m = latin(s).replace(/[%\s]/g, '').match(/^(\d+(?:\.\d+)?|\.\d+)$/);
  return m && +m[1] <= 100 ? +m[1] : null;
}

export const rupees = n => '₹' + Math.round(n).toLocaleString('en-IN');

/* 7500000 -> "75 lakh", for reading a long number back to the buyer */
export function inWords(n) {
  if (n >= 1e7) return t('{n} crore', { n: +(n / 1e7).toFixed(2) });
  if (n >= 1e5) return t('{n} lakh', { n: +(n / 1e5).toFixed(2) });
  return n.toLocaleString('en-IN');
}

/* The buyer's form plus the usual rates for the place, worked out. A rate the buyer typed wins. */
export function costFor(form, place) {
  const price = parseMoney(form.price);
  const std = dutyFor(place?.state)?.rates(price || 0, form.owner === 'f', !!form.building, place) || {};
  const own = (typed, usual) => (typed == null || typed === '' ? (typed === '' ? null : usual) : parseRate(typed));
  const canBeAffordable = price > 0 && price <= 4.5e6;
  const base = { price, std, canBeAffordable };
  if (!price) return base;
  return {
    ...base,
    ...costOf(
      { price, building: form.building, affordable: canBeAffordable && form.affordable, extras: parseMoney(form.extras) },
      { duty: own(form.duty, std.duty), reg: own(form.reg, std.reg), regCap: form.reg == null ? std.regCap : null, regFee: std.regFee }
    )
  };
}

/* rates = {duty, reg, regCap, regFee}. A missing rate leaves the line empty, and the total then says so. */
export function costOf({ price, building, affordable, extras }, { duty, reg, regCap, regFee }) {
  const lines = [[t('Price'), price]];
  if (building) lines.push([t('GST at {n}%', { n: affordable ? 1 : 5 }), price * (affordable ? 0.01 : 0.05)]);
  lines.push([duty == null ? t('Stamp duty') : t('Stamp duty at {n}%', { n: duty }), duty == null ? null : price * duty / 100]);
  const regRs = regFee != null ? regFee : reg == null ? null : Math.min(price * reg / 100, regCap || Infinity);
  lines.push([regFee != null ? t('Registration fee') : reg == null ? t('Registration')
    : regCap && regRs === regCap ? t('Registration at {n}%, up to {max}', { n: reg, max: rupees(regCap) }) : t('Registration at {n}%', { n: reg }), regRs]);
  if (extras) lines.push([t('Other charges'), extras]);
  const total = lines.reduce((s, [, v]) => s + (v || 0), 0);
  return { lines, total, over: total - price, missing: lines.some(([, v]) => v == null) };
}
