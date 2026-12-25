/* Two languages. The English text is the key, as in gettext and Lingui, so a missing translation shows English.
   Hindi is in src/data/hi.js and loads only when it is chosen. `npm run check:hindi` lists what is missing. */
import { Fragment, createElement } from 'react';

const KEY = 'bhumicheck-lang';
let dict = null;

export const isHindi = () => dict !== null;
export const locale = () => (dict ? 'hi-IN' : 'en-IN');

/* t('{n} km', {n: 3}) */
export const t = (s, vars) => {
  const out = dict?.[s] ?? s;
  return vars ? out.replace(/\{(\w+)\}/g, (all, k) => vars[k] ?? all) : out;
};

/* The same, when a value is an element, such as a link in the middle of a sentence */
export const tx = (s, vars) =>
  t(s).split(/\{(\w+)\}/).map((part, i) => (i % 2 ? createElement(Fragment, { key: i }, vars[part]) : part));

export async function setLanguage(l, remember) {
  dict = l === 'hi' ? (await import('../data/hi.js')).default : null;
  document.documentElement.lang = l === 'hi' ? 'hi' : 'en';
  if (remember) try { localStorage.setItem(KEY, l); } catch { /* private mode */ }
}

export function savedLanguage() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

/* The PDF font has no Hindi letters, so the PDF is always made in English */
export function inEnglish(fn) {
  const was = dict;
  dict = null;
  try { return fn(); } finally { dict = was; }
}
