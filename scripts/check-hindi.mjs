/* Lists the English text on the page that has no Hindi yet, and Hindi that nothing uses any more.
   Run it after changing any text: npm run check:hindi */
import { readFileSync, readdirSync } from 'node:fs';
import * as lists from '../src/data/checklists.js';
import { SPECIMENS } from '../src/data/specimens.js';
import { STAGES, PURPOSES } from '../src/data/stages.js';
import { PRICES } from '../src/data/costs.js';
import { RERA } from '../src/data/rera.js';
import hi from '../src/data/hi.js';

const src = new URL('../src/', import.meta.url);
const code = readdirSync(src, { recursive: true }).filter(f => /\.jsx?$/.test(f) && !f.startsWith('data')).sort()
  .map(f => readFileSync(new URL(f, src), 'utf8')).join('\n');
const need = new Set();
const add = s => { if (s) need.add(s); };
const every = (text, re) => { for (const m of text.matchAll(re)) add((m[1] ?? m[2]).replace(/\\'/g, "'")); };

every(code, /\btx?\(\s*(?:'((?:[^'\\]|\\.)*)'|"([^"]*)")/g);                  // t('...'), tx("...")
every(code, /\bline="([^"]*)"/g);                                              // progress lines
every(code, /\bmark = '([^']*)'/g); every(code, /\bmark="([^"]*)"/g);
for (const block of [/const NAV = \[([\s\S]*?)\n\];/, /const AMENITIES = \[([\s\S]*?)\n\];/]) {
  for (const m of code.match(block)[1].matchAll(/\['\w+', '([^']*)'(?:, '([^']*)')?/g)) { add(m[1]); add(m[2]); }
}
every(code.match(/const KIND = \{(.*?)\}/)[1], /: '([^']*)'/g);
every(readFileSync(new URL('data/costs.js', src), 'utf8'), /note: '([^']*)'/g);
for (const p of Object.values(PRICES)) { add(p.d); add(p.slow); }
for (const s of [...STAGES, ...PURPOSES]) { add(s.label); add(s.next); }
const walk = v => {
  if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === 'object') { ['g', 't', 'r', 'd', 'l'].forEach(k => add(v[k])); Object.values(v).filter(x => typeof x === 'object').forEach(walk); }
};
walk({ ...lists });
for (const s of Object.values(SPECIMENS)) { add(s.title); add(s.intro); s.checks.forEach(add); }
Object.keys(RERA).forEach(add);

const missing = [...need].filter(s => !hi[s]), unused = Object.keys(hi).filter(s => !need.has(s));
const slots = s => (s.match(/\{\w+\}/g) || []).sort().join();
const broken = [...need].filter(s => hi[s] && slots(s) !== slots(hi[s]));
for (const [title, l] of [['No Hindi yet', missing], ['Different {blanks}', broken], ['Not used', unused]]) {
  if (l.length) console.log(`${title}: ${l.length}\n${l.map(s => '  ' + s).join('\n')}`);
}
console.log(`${need.size - missing.length} of ${need.size} texts are in Hindi.`);
process.exitCode = missing.length || broken.length ? 1 : 0;
