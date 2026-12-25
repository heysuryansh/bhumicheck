import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { resolveRERA, RERA_LIST } from '../data/rera.js';
import { listsFor, keyOf } from '../data/checklists.js';
import { placeText, heightOf, weatherOf, warningsFor, amenityRows } from './report.js';
import { inWords, rupees } from './cost.js';
import { fmtKm } from './geo.js';
import { aqiClass } from './aqi.js';

const INK = [31, 21, 38], BRAND = [27, 5, 41], SOFT = [87, 78, 94], LINE = [221, 216, 224], TINT = [244, 242, 246], AMBER = [122, 82, 0], MINT = [122, 241, 183];

/* The built-in PDF font has Latin characters only */
const plain = s => String(s).replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/₹/g, 'Rs ').replace(/[^\x20-\x7E\u00A0-\u00FF]+/g, '').trim();

const cell = s => s.split('\n').map(plain).join('\n');

/* {buyer, purpose, ids}: only the sections that show in the report are printed */
export function buildPDF(data, { buyer, purpose, ids }, ticks, cost) {
  const has = id => ids.includes(id);
  const doc = new jsPDF('p', 'mm', 'a4');
  const W = doc.internal.pageSize.getWidth(), M = 14, WIDTH = W - 2 * M;
  const place = placeText(data), weather = weatherOf(data), height = heightOf(data);
  let y = 16;

  const room = need => { if (y + need > 280) { doc.addPage(); y = 20; } };
  const text = (s, { size = 10, color = INK, bold = false, gap = 2 } = {}) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(size); doc.setTextColor(...color);
    const lines = doc.splitTextToSize(plain(s), WIDTH), h = size * 0.46;
    room(lines.length * h);
    doc.text(lines, M, y); y += lines.length * h + gap;
  };
  const heading = s => { room(24); y += 4; text(s, { size: 13, color: BRAND, bold: true, gap: 1 }); };
  const table = opts => {
    autoTable(doc, { startY: y, margin: { left: M, right: M }, theme: 'grid', ...opts,
      styles: { font: 'helvetica', fontSize: 9.5, cellPadding: 2, textColor: INK, lineColor: LINE, valign: 'top', ...opts.styles } });
    y = doc.lastAutoTable.finalY + 5;
  };
  const facts = rows => table({ body: rows.map(r => r.map(plain)), columnStyles: { 0: { fontStyle: 'bold', fillColor: TINT, cellWidth: 46 } } });

  // Top
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(...SOFT);
  doc.text('BHUMICHECK', M, y);
  doc.text(data.gen.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }), W - M, y, { align: 'right' });
  doc.setFillColor(...MINT); doc.rect(M, y + 3, 24, 1.2, 'F');
  y += 14;
  // A name in another script cannot be printed with this font, so fall back to the area
  text(plain(place.title) || place.area || 'Selected point', { size: 20, color: BRAND, bold: true });
  text(place.area, { size: 11 });
  text(place.coords + (height != null ? `, ${height} m above sea level` : ''), { color: SOFT });
  if (data.rough) text('This pin is only roughly at this place, so distances and land height are not exact.', { color: AMBER });

  if (has('risks')) {
    heading('Risks to check');
    const warnings = warningsFor(data);
    if (warnings.length) {
      warnings.forEach(w => { text(w.title, { bold: true, color: AMBER, gap: 0.5 }); text(w.text); });
    } else if (data.T && data.W) text('Nothing stood out in the land height, coast and rain data. That does not mean the place is safe.');
    if (!data.T) text('Land height and distance to the sea were not checked, because the data did not load.');
    text('This report cannot tell whether the plot floods. Ask three neighbours how high the water came in the last few monsoons. Look up the earthquake zone at bmtpc.org.');
  }

  if (has('nearby')) {
    heading("What's nearby");
    if (data.AM) {
      table({
        head: [['Kind', 'Found', 'Nearest']], headStyles: { fillColor: BRAND, textColor: 255 },
        columnStyles: { 0: { cellWidth: 46, fontStyle: 'bold' }, 1: { cellWidth: 18 } },
        body: amenityRows(data).map(r => [r.title, `${r.count}${r.capped ? '+' : ''}`, r.nearest.map(p => `${plain(p.name) || r.one} (${fmtKm(p.d)})`).join('\n') || 'None on the map'])
      });
      text('Straight-line distances within 2.5 km, or 6 km for stations, from OpenStreetMap.', { size: 9, color: SOFT });
    } else text('The nearby places had not loaded when this PDF was made.');
  }

  if (has('air')) {
    heading('Air and weather');
    const air = data.A;
    facts([
      ["Air quality (India's index)", air ? `${air.aqi}, ${aqiClass(air.aqi)[1].toLowerCase()}, over the last 24 hours. PM2.5 ${Math.round(air.pm2_5)}, PM10 ${Math.round(air.pm10)} ug/m3` : 'Did not load'],
      ['Weather now', weather.now != null ? `${weather.now} C` : 'Did not load'],
      ['Next 7 days', weather.min != null ? `${weather.min} to ${weather.max} C, ${weather.rain} mm of rain` : 'Did not load']
    ]);
  }

  if (has('zoning') || has('rera')) {
    heading([has('zoning') && 'Zoning', has('rera') && 'RERA'].filter(Boolean).join(' and '));
    const r = resolveRERA(place.state);
    facts([
      ...(has('zoning') ? [['Zone', 'Confirm the zone of your survey number with the planning office, in writing.']] : []),
      ...(has('rera') ? [['RERA portal', r.n ? `${r.n}: ${r.s || r.u}` : r.type === 'none' ? `${place.state} has no portal. Check with the planning office.` : `Find your state's portal: ${RERA_LIST}`]] : [])
    ]);
  }

  if (has('cost') && cost?.total) {
    heading('Full cost');
    facts([...cost.lines.map(([k, v]) => [k, v == null ? 'Ask the sub-registrar for the rate' : rupees(v)]),
      [cost.missing ? 'Total so far' : 'Total', `${rupees(cost.total)}${cost.missing ? '' : ` (${inWords(cost.over)} more than the price)`}`]]);
  }

  const checklist = (title, list, groups, cols, mark, samePage) => {
    if (samePage) { room(60); y += 4; } else { doc.addPage(); y = 20; }
    text(title, { size: 13, color: BRAND, bold: true, gap: 1 });
    const body = [];
    groups.forEach((grp, gi) => {
      body.push([{ content: plain(grp.g), colSpan: cols.length + 1, styles: { fillColor: TINT, fontStyle: 'bold' } }]);
      grp.items.forEach((it, ii) => body.push([
        { content: '', tick: !!ticks[keyOf(list, grp, gi, it, ii)], box: true },
        plain(it.t) + (it.c ? `\n(${mark})` : ''), ...(it.r ? [it.r, it.d] : [it.d + (it.u ? `\n${it.u}` : '')]).map(cell)
      ]));
    });
    table({
      head: [['', ...cols]], headStyles: { fillColor: BRAND, textColor: 255 }, body, rowPageBreak: 'avoid',
      styles: { fontSize: 9, cellPadding: 1.7 },
      columnStyles: { 0: { cellWidth: 9 }, 1: { cellWidth: cols.length > 2 ? 40 : 58, fontStyle: 'bold' } },
      didDrawCell: c => {
        if (c.section !== 'body' || !c.cell.raw?.box) return;
        const bx = c.cell.x + 2.6, by = c.cell.y + 1.9;
        doc.setDrawColor(...INK); doc.setLineWidth(0.3); doc.rect(bx, by, 3.6, 3.6);
        if (c.cell.raw.tick) { doc.setLineWidth(0.6); doc.lines([[1, 1.1], [1.8, -2.3]], bx + 0.4, by + 1.9); }
      }
    });
  };
  const TITLES = {
    documents: [buyer === 'nri' ? 'Documents to collect (NRI or OCI buyer)' : 'Documents to collect', ['Document', 'Why it matters'], 'must have'],
    rera: ['RERA portal', ['Check', 'What to do'], 'important'],
    builder: ['The builder', ['Check', 'What to do'], 'important', true],
    rent: ['Before you rent', ['Check', 'What to do'], 'important'],
    visit: ['Site visit', ['Check', 'What to do'], 'important'],
    agreement: ["Builder's agreement (new RERA project). Tick a clause when it is fair", ['Clause', 'Red flag', 'Ask for'], 'important'],
    after: ['After you book', ['Step', 'What to do'], 'important']
  };
  for (const [id, list, groups] of listsFor(ids, buyer, purpose)) checklist(TITLES[id][0], list, groups, ...TITLES[id].slice(1));

  text('Sources: Open-Meteo (CC BY-NC 4.0), OpenStreetMap contributors (ODbL), ISRO Bhuvan (NRSC/ISRO). General information, not legal, financial or title advice.', { size: 8.5, color: SOFT });

  const pages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...SOFT);
    doc.text(`Page ${i} of ${pages}`, W / 2, 290, { align: 'center' });
  }
  return doc;
}

/* "BhumiCheck - Arera Colony, Bhopal". A name in another script falls back to the city, then to the coordinates. */
export function pdfName(data) {
  const { title, city, coords } = placeText(data);
  const safe = s => plain(s).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
  const names = [title, city].map(safe).filter((s, i, l) => /[a-z0-9]/i.test(s) && l.indexOf(s) === i);
  return `BhumiCheck - ${names.join(', ') || coords}`;
}

export function generatePDF(data, show, ticks, cost) {
  const name = pdfName(data);
  buildPDF(data, show, ticks, cost).setProperties({ title: name, creator: 'BhumiCheck' }).save(`${name}.pdf`);
}
