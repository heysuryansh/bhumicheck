import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { resolveRERA, RERA_LIST } from '../data/rera.js';
import { CHECKLIST, SITE_VISIT, AGREEMENT, clKey } from '../data/checklists.js';
import { mpXyzFor } from '../data/masterplans.js';
import { dist } from './geo.js';

export function generatePDF(data, activeTab, clState) {
  if (!data.lat) { alert('Mark a location first.'); return; }
  let doc;
  try {
    doc = new jsPDF('p', 'mm', 'a4');
  } catch (e) {
    alert('PDF library failed to load — falling back to Print View. Choose "Save as PDF".');
    window.print(); return;
  }
  const W = doc.internal.pageSize.getWidth();
  const M = 14; let y = 0;
  const INK = [34, 34, 34], FAINT = [118, 118, 118], LINE = [222, 222, 222], SOFT = [248, 248, 248], ACCENT = [170, 238, 196];

  // title block: paper, ink, one hairline, one accent
  doc.setTextColor(...INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(22);
  doc.text('BHUMICHECK', M, 15);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...FAINT);
  doc.text('Location Insights & First-Time Buyer Dossier \u00b7 India', M, 21);
  const P = data.P || {}, a = P.address || {};
  doc.setFontSize(8);
  doc.text(`SHEET ${Math.abs(data.lat).toFixed(2)}N-${Math.abs(data.lon).toFixed(2)}E`, W - M, 11, { align: 'right' });
  doc.text(`GEN ${data.gen.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`, W - M, 16, { align: 'right' });
  doc.text('DATUM WGS-84', W - M, 21, { align: 'right' });
  doc.setFillColor(...ACCENT); doc.rect(M, 25, 24, 1.4, 'F');
  doc.setDrawColor(...LINE); doc.setLineWidth(0.2); doc.line(M + 24, 25.7, W - M, 25.7);
  y = 34;

  const heading = (n, t) => {
    doc.setFillColor(...INK); doc.roundedRect(M, y - 4.5, 7, 6, 1, 1, 'F');
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(8);
    doc.text(n, M + 3.5, y - .3, { align: 'center' });
    doc.setTextColor(...INK); doc.setFontSize(12); doc.text(t, M + 11, y); y += 4;
  };
  const checkPage = need => { if (y + need > 280) { doc.addPage(); y = 20; } };
  const table = opts => { autoTable(doc, opts); y = doc.lastAutoTable.finalY + 8; };

  // 01 identity
  heading('01', 'Location Identity');
  table({
    startY: y, margin: { left: M, right: M }, theme: 'grid',
    styles: { font: 'helvetica', fontSize: 9, cellPadding: 2, textColor: INK, lineColor: LINE },
    columnStyles: { 0: { fontStyle: 'bold', fillColor: SOFT, cellWidth: 46 } },
    body: [
      ['Display name', (P.display_name || '—').split(',').slice(0, 4).join(', ')],
      ['Locality / Ward', a.suburb || a.neighbourhood || a.village || a.town || '—'],
      ['City / District', a.city || a.county || a.state_district || '—'],
      ['State', a.state || '—'], ['PIN code', a.postcode || '—'],
      ['Coordinates', `${data.lat.toFixed(5)}, ${data.lon.toFixed(5)}`],
      ['Elevation', (data.W && typeof data.W.elevation === 'number') ? Math.round(data.W.elevation) + ' m MSL' : '—']
    ]
  });
  checkPage(40);

  // 02 environment
  const cur = (data.W && data.W.current) || {}, air = (data.A && data.A.current) || {};
  const dly = data.W && data.W.daily;
  const rain7 = dly ? Math.round(dly.precipitation_sum.reduce((x, z) => x + z, 0)) : '—';
  const tr = dly ? (Math.round(Math.min(...dly.temperature_2m_min)) + '–' + Math.round(Math.max(...dly.temperature_2m_max)) + ' C') : '—';
  heading('02', 'Environment & Livability');
  table({
    startY: y, margin: { left: M, right: M }, theme: 'striped', headStyles: { fillColor: INK },
    styles: { font: 'helvetica', fontSize: 9, cellPadding: 2 },
    head: [['Indicator', 'Value', 'Note']],
    body: [
      ['Air Quality (US AQI)', air.us_aqi != null ? Math.round(air.us_aqi) : '—', 'nearest-grid model (Open-Meteo)'],
      ['PM2.5 / PM10', `${air.pm2_5 != null ? Math.round(air.pm2_5) : '—'} / ${air.pm10 != null ? Math.round(air.pm10) : '—'} ug/m3`, 'particulate'],
      ['Temperature now', cur.temperature_2m != null ? Math.round(cur.temperature_2m) + ' C' : '—', (cur.relative_humidity_2m != null ? cur.relative_humidity_2m + '% humidity' : '')],
      ['7-day temp range', tr, 'forecast min-max'],
      ['Rainfall (7-day)', rain7 + ' mm', 'forecast — assess drainage']
    ]
  });
  checkPage(40);

  // 03 risk — results only; statutory reminder demoted to caveat line
  heading('03', 'Risk Flags (indicative)');
  const elev = (data.W && typeof data.W.elevation === 'number') ? data.W.elevation : null;
  const rrows = [];
  if (elev != null) rrows.push(['Terrain / flood proxy', `${Math.round(elev)} m MSL`,
    elev < 10 ? 'LOW-LYING — higher waterlogging exposure' : elev < 50 ? 'MODERATE — check local drainage' : 'ELEVATED — lower passive exposure']);
  if (rrows.length) {
    autoTable(doc, {
      startY: y, margin: { left: M, right: M }, theme: 'grid', styles: { font: 'helvetica', fontSize: 9, cellPadding: 2 },
      head: [['Flag', 'Reading', 'Action']], headStyles: { fillColor: INK }, body: rrows
    });
    y = doc.lastAutoTable.finalY + 4;
  } else {
    doc.setFontSize(9); doc.setTextColor(120);
    doc.text('No risk signals computable (live terrain/weather unavailable).', M, y); y += 6;
  }
  doc.setFontSize(8); doc.setTextColor(120);
  doc.text('Not shown as flags: statutory layers (Bhuvan flood-hazard, drain/lake buffers, BMTPC seismic) require manual GIS verification.', M, y);
  doc.setTextColor(0); y += 8; checkPage(40);

  // 04 connectivity
  if (data.AM) {
    const { lat, lon } = data;
    const cat = test => data.AM.filter(test).map(e => ({ ...e, d: dist(lat, lon, e.lat, e.lon) })).sort((x, z) => x.d - z.d);
    const g = [['Hospitals/clinics', e => /hospital|clinic/.test(e.tags?.amenity || '')],
      ['Schools', e => e.tags?.amenity === 'school'],
      ['Banks/ATMs', e => /bank|atm/.test(e.tags?.amenity || '')],
      ['Pharmacies', e => e.tags?.amenity === 'pharmacy'],
      ['Railway station', e => e.tags?.railway === 'station']];
    heading('04', 'Connectivity & Amenities');
    table({
      startY: y, margin: { left: M, right: M }, theme: 'striped', headStyles: { fillColor: INK },
      styles: { font: 'helvetica', fontSize: 9, cellPadding: 2 },
      head: [['Category', 'Count (<=2.5km)', 'Nearest']],
      body: g.map(x => { const l = cat(x[1]); const n = l.length; return [x[0], String(n) + (l.some(e => e.capped) ? '+' : ''), n ? (l[0].d < 1 ? Math.round(l[0].d * 1000) + ' m' : l[0].d.toFixed(1) + ' km') : '—']; })
    });
    checkPage(30);
  }

  // 05/06 zoning + RERA
  heading('05', 'Zoning, Master Plan & RERA');
  const rr = resolveRERA(a.state);
  const reraTxt = rr.type === 'state' ? `${rr.n} — ${rr.s || rr.u}` :
    rr.type === 'dependent' ? `${rr.n} — ${rr.u}` :
    rr.type === 'none' ? `No portal listed for ${a.state} (verify with the local planning authority)` :
    `Find your state's portal: ${RERA_LIST}`;
  table({
    startY: y, margin: { left: M, right: M }, theme: 'grid', styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 2 },
    columnStyles: { 0: { fontStyle: 'bold', fillColor: SOFT, cellWidth: 40 } },
    body: [
      ['Master plan', (data.nuis ? ('Land-use at pin (NUIS, existing-use, indicative): ' + data.nuis.cls + '. ') : '') +
        (mpXyzFor(data.lat, data.lon) ? 'Georeferenced plan sheet was overlaid on the map. ' : '') +
        'Statutory zone of the exact survey number must be confirmed on the authority notified plan (no official coordinate API).'],
      ['Indicative LULC', 'ISRO Bhuvan — bhuvan.nrsc.gov.in (not statutory zoning).'],
      ['RERA portal', reraTxt],
      ['Land title', 'State land-records portal (Bhoomi/Bhulekh/Dharani) — captcha-gated, by survey number; no free coordinate API.']
    ]
  });

  // 07 to 09 checklists, with ticks. The site visit and agreement lists always print: they are the pages you carry.
  const plain = s => s.replace(/[“”]/g, '"').replace(/’/g, "'"); // the PDF font has no curly quotes
  const checklist = (num, title, list, groups, cols, pad = 1.8) => {
    doc.addPage(); y = 20;
    heading(num, title);
    const rows = [];
    groups.forEach((grp, gi) => {
      rows.push([{ content: grp.g.toUpperCase(), colSpan: cols.length + 1, styles: { fillColor: [237, 237, 237], textColor: INK, fontStyle: 'bold' } }]);
      grp.items.forEach((it, ii) => {
        const on = clState[clKey(list, gi, ii)];
        rows.push([on ? '[x]' : '[ ]', it.t + (it.c ? '  *CRITICAL*' : ''), ...(it.r ? [it.r, it.d] : [it.d])].map(plain));
      });
    });
    autoTable(doc, {
      startY: y, margin: { left: M, right: M }, theme: 'grid',
      styles: { font: 'helvetica', fontSize: 8, cellPadding: pad, valign: 'top' },
      columnStyles: { 0: { cellWidth: 10, halign: 'center', fontStyle: 'bold' }, 1: { cellWidth: cols.length > 2 ? 38 : 58, fontStyle: 'bold' }, 2: { cellWidth: 'auto', textColor: FAINT }, 3: { cellWidth: 'auto', textColor: INK } },
      head: [[cols.length > 2 ? 'Fair' : '', ...cols]], headStyles: { fillColor: INK }, body: rows
    });
    y = doc.lastAutoTable.finalY + 6;
  };
  checklist('07', activeTab === 'resident' ? 'Document Checklist — Resident Buyer' : 'Document Checklist — NRI Buyer', activeTab, CHECKLIST[activeTab], ['Document', 'Why it matters']);
  checklist('08', 'Site Visit Checklist', 'visit', SITE_VISIT, ['Check', 'What to do'], 1.4);
  checklist('09', 'Agreement Red Flags (builder agreement, new project)', 'agreement', AGREEMENT, ['Clause', 'Red flag', 'Ask for'], 1.4);

  // disclaimer + page numbers
  doc.setFontSize(7.5); doc.setTextColor(...FAINT);
  const disc = 'Sources: Open-Meteo (CC-BY-NC), OpenStreetMap/Nominatim/Overpass (ODbL), ISRO Bhuvan incl. NUIS urban land-use (NRSC/ISRO), master-plan rasters: respective planning authorities, georeferencing by Mapwarper community / V. Phadke Master Plan Viewer. INFERENCE = derived signal, not statutory. VERIFIED-GAP = no free coordinate API; check official portal. This dossier is not legal, financial or title advice. Verify all statutory items with the competent authority and a property lawyer.';
  const lines = doc.splitTextToSize(disc, W - 2 * M);
  if (y + lines.length * 3 > 285) { doc.addPage(); y = 20; }
  doc.text(lines, M, y);
  const pages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i); doc.setFontSize(7.5); doc.setTextColor(...FAINT);
    doc.text(`BhumiCheck dossier · page ${i}/${pages}`, W / 2, 292, { align: 'center' });
  }
  doc.save(`BhumiCheck_${data.lat.toFixed(4)}_${data.lon.toFixed(4)}.pdf`);
}
