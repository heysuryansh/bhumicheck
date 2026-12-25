/* Downloads the lists of registered projects and writes the small files the site reads, in public/rera/.
   Run it to refresh the data: npm run update:rera. Needs the `unzip` command.
   Only what the page shows is kept. The sources also hold PAN, bank and contact details, which are left out. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../public/rera/', import.meta.url));
const KA = 'https://raw.githubusercontent.com/Vonter/karnataka-rera-projects/main/data/rera-projects.csv.zip';
const MH = 'https://askrera.com/data/maharera-registered-projects.csv';
const TODAY = new Date().toISOString().slice(0, 10);

async function download(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} answered ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

/* CSV with quoted fields, which may hold commas, quotes and line breaks */
function rowsOf(text, columns) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift().map(h => h.replace(/^\uFEFF/, ''));
  for (const c of columns) if (!head.includes(c)) throw new Error(`The source has no column "${c}" any more`);
  return rows.filter(r => r.length === head.length).map(r => Object.fromEntries(columns.map(c => [c, r[head.indexOf(c)].trim().replace(/\s+/g, ' ')])));
}

const day = s => (/^20\d\d-\d\d-\d\d$/.test(s) ? s : '');
const count = s => parseInt(s, 10) || 0;
const lines = rows => `[\n${rows.map(r => JSON.stringify(r)).join(',\n')}\n]`; // one project on a line, so git sees only what changed
const newest = days => days.filter(d => d && d <= TODAY).sort().pop();

/* A source that suddenly lost many rows is more likely broken than true */
function check(name, now, file) {
  const before = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).total : 0;
  if (now < 1000 || now < before * 0.9) throw new Error(`${name}: ${now} projects, but there were ${before}. Nothing was written.`);
  console.log(`${name}: ${now} projects, ${before} before`);
}

async function karnataka() {
  const dir = mkdtempSync(join(tmpdir(), 'rera-'));
  let text;
  try {
    writeFileSync(join(dir, 'k.zip'), await download(KA));
    text = execFileSync('unzip', ['-p', join(dir, 'k.zip')], { maxBuffer: 2 ** 28 }).toString('utf8');
  } finally { rmSync(dir, { recursive: true }); }
  const list = rowsOf(text, ['reg_number', 'project_name', 'promoter_name', 'status', 'project_status', 'registration_date',
    'proposed_completion_date', 'project_completion_date', 'complaints_against_project', 'complaints_against_promoter', 'latitude', 'longitude']);
  const rows = list.map(r => {
    const lat = +r.latitude, lon = +r.longitude, placed = lat > 11.5 && lat < 18.5 && lon > 74 && lon < 78.6; // inside the state
    const status = /^(WITHDRAWN|REVOKED|CANCEL)/i.test(r.status) ? 4 : r.project_status === 'Completed' ? 0 : 1;
    return [r.reg_number, r.project_name, r.promoter_name, status, day(r.proposed_completion_date), day(r.project_completion_date),
      count(r.complaints_against_project), count(r.complaints_against_promoter), ...(placed ? [+lat.toFixed(5), +lon.toFixed(5)] : [])];
  });
  const file = join(OUT, 'karnataka.json');
  check('Karnataka', rows.length, file);
  return () => writeFileSync(file, `{"asOf":"${newest(list.map(r => day(r.registration_date)))}","total":${rows.length},"rows":${lines(rows)}}\n`);
}

/* 57,000 projects are too many for one download, so there is a file for each start of a PIN code, such as 411 */
async function maharashtra() {
  const CODES = { completed: 0, ongoing: 1, ongoing_extended: 1, lapsed: 2, abeyance: 3, deregistered: 4 };
  const list = rowsOf((await download(MH)).toString('utf8'), ['rera_id', 'project_name', 'promoter_name', 'status', 'pincode', 'original_completion', 'proposed_completion', 'as_of']);
  const files = {};
  for (const r of list) {
    if (!(r.status in CODES)) throw new Error(`Maharashtra has a new status, "${r.status}"`);
    const pin = /^\d{6}$/.test(r.pincode) ? r.pincode : '';
    (files[pin.slice(0, 3) || 'other'] ||= []).push([r.rera_id, r.project_name, r.promoter_name, CODES[r.status], day(r.original_completion), day(r.proposed_completion), pin]);
  }
  const dir = join(OUT, 'maharashtra'), index = join(dir, 'index.json');
  check('Maharashtra', list.length, index);
  return () => {
    mkdirSync(dir, { recursive: true });
    for (const f of readdirSync(dir)) rmSync(join(dir, f));
    for (const [k, rows] of Object.entries(files)) writeFileSync(join(dir, `${k}.json`), `${lines(rows)}\n`);
    writeFileSync(index, JSON.stringify({ asOf: newest(list.map(r => r.as_of)), total: list.length, files: Object.keys(files).sort() }));
  };
}

mkdirSync(OUT, { recursive: true });
const write = await Promise.all([karnataka(), maharashtra()]); // both must be good before anything changes
write.forEach(w => w());
