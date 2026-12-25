import { useLayoutEffect, useRef, useState } from 'react';
import { t } from '../lib/i18n.js';

/* Isometric drawing: x runs down-right, y runs down-left, z is up. One unit is 30 by 15. */
const at = (x, y, z = 0) => [320 + (x - y) * 30, 95 + (x + y) * 15 - z];
const poly = (pts, fill, more = '') => `<polygon points="${pts.map(p => at(...p).join()).join(' ')}" fill="${fill}" ${more}/>`;
const flat = (x, y, w, d, fill, more) => poly([[x, y], [x + w, y], [x + w, y + d], [x, y + d]], fill, more);
const LILAC = ['#E4DAED', '#B7A5C8', '#8D77A2'], MINT = ['#FFFFFF', '#D3F8E5', '#7AF1B7'];
const box = (x, y, w, d, h, [top, left, right], z = 0) =>
  poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left) +
  poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right) +
  poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
/* n windows on each of the two faces we can see */
const windows = (x, y, w, d, z, h, n, fill) => Array.from({ length: n }, (_, i) => {
  const a = (i + .25) / n, b = (i + .75) / n;
  return poly([[x + w * a, y + d, z], [x + w * b, y + d, z], [x + w * b, y + d, z + h], [x + w * a, y + d, z + h]], fill) +
    poly([[x + w, y + d * a, z], [x + w, y + d * b, z], [x + w, y + d * b, z + h], [x + w, y + d * a, z + h]], fill);
}).join('');
const tower = (x, y, w, d, floors) => box(x, y, w, d, floors * 15, LILAC) +
  Array.from({ length: floors }, (_, f) => windows(x, y, w, d, f * 15 + 4, 7, 3, '#5B3A78')).join('');
const house = (x, y, w = 1.2, d = 1.2) => {
  const h = 15, r = 13, m = y + d / 2;
  return box(x, y, w, d, h, LILAC) +
    poly([[x + w, y, h], [x + w, y + d, h], [x + w, m, h + r]], '#8D77A2') +
    poly([[x, y + d, h], [x + w, y + d, h], [x + w, m, h + r], [x, m, h + r]], '#F0A58F') +
    poly([[x, y, h], [x + w, y, h], [x + w, m, h + r], [x, m, h + r]], '#C97C6A') +
    poly([[x + w * .4, y + d, 0], [x + w * .65, y + d, 0], [x + w * .65, y + d, 9], [x + w * .4, y + d, 9]], '#5B3A78');
};
const tree = (x, y, s = 1) => {
  const [a, b] = at(x, y);
  return `<ellipse cx="${a + 4}" cy="${b + 1}" rx="${9 * s}" ry="${4 * s}" fill="#2C0E40" opacity=".45"/><path d="M${a} ${b}v${-10 * s}" stroke="#8A5A44" stroke-width="3"/><circle cx="${a}" cy="${b - 17 * s}" r="${10 * s}" fill="#2FA876"/><circle cx="${a - 3 * s}" cy="${b - 20 * s}" r="${6 * s}" fill="#5CD6A0"/>`;
};
const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#CFC5D8"><circle r="17"/><circle cx="21" cy="-9" r="21"/><circle cx="45" cy="0" r="17"/><rect x="-2" y="0" width="50" height="17" rx="8"/></g>`;
const CLOUDS = [cloud(300, 90, 1.25), cloud(150, 130, 1), cloud(430, 170, .95)];

/* Everything below is fixed art made from numbers in this file, so it is safe to set as HTML.
   Words that come from data are React text, in Label. */
const LAND = [
  box(0, 0, 10, 10, 16, ['#4B2668', '#35154B', '#2A0D3D'], -16),
  flat(.35, .35, 3.9, 3.9, '#553073'), flat(5.85, .35, 3.8, 3.9, '#553073'),
  flat(0, 4.55, 10, 1, '#7C5C97'), flat(4.55, 0, 1, 10, '#7C5C97'),
  ...[.6, 1.9, 3.2, 6, 7.3, 8.6].map(v => flat(v, 5.01, .7, .08, '#E4DAED') + flat(5.01, v, .08, .7, '#E4DAED')),
  tower(.7, .7, 1.3, 1.3, 5), tree(3.6, .8), tower(2.5, 1.2, 1.2, 1.2, 3), tree(.7, 3.8),
  box(1.5, 2.8, 2.2, 1, 20, LILAC), windows(1.5, 2.8, 2.2, 1, 6, 8, 4, '#5B3A78'),
  house(6.2, .7), tree(8, .8), house(8.3, .9), tree(6.2, 3.7),
  box(6.9, 2.5, 1.5, 1.3, 32, ['#FFFFFF', '#E4DAED', '#B7A5C8']), windows(6.9, 2.5, 1.5, 1.3, 7, 8, 3, '#5B3A78'), tree(9.2, 3.6)
].join('');
const CAR = box(0, 4.75, .8, .42, 10, ['#FFD27A', '#F2B84B', '#C98A1E']);
const LAKE = flat(.35, 5.85, 3.9, 3.8, '#3F92C4') + flat(5.85, 5.85, 3.8, 3.8, '#FFF3D6');
const FLOOD_AREA = flat(.35, 5.85, 6.6, 3.8, '#fff');
const FLOOD = flat(-.5, 5.85, 7.2, 3.8, '#6CC3EE', 'opacity=".9"');
const WAVES = [[1, 6.8], [2.4, 7.5], [1.2, 8.6], [3, 6.5], [2.8, 8.8]].map(([x, y]) => `<path d="M${at(x, y).join(' ')}l16 8"/>`).join('');
const FENCE = flat(6, 6, 3.5, 3.5, 'none', 'stroke="#1B0529" stroke-width="2.5" stroke-dasharray="9 6"');
const STOREY = 22;
const FLOORS = [0, 1, 2, 3].map(k => box(6.35, 6.35, 1.9, 1.9, STOREY, MINT, k * STOREY) + windows(6.35, 6.35, 1.9, 1.9, k * STOREY + 6, 10, 3, '#3A1552'));
const [px, py] = at(7.3, 7.3), [cx, cy] = at(9.05, 6.75), [dx, dy] = at(6.75, 9.1);
const COINS = [0, 1, 2, 3, 4].map(k => `<path d="M${cx - 19} ${cy - k * 9}v-8h38v8a19 9.5 0 0 1 -38 0z" fill="#C98A1E"/><ellipse cx="${cx}" cy="${cy - k * 9 - 8}" rx="19" ry="9.5" fill="#FFD27A"/>`
  + (k === 4 ? `<text x="${cx}" y="${cy - k * 9 - 3}" text-anchor="middle" font-size="15" font-weight="700" fill="#7A5200">₹</text>` : ''));
/* Where the two nearby places stand: the end of the line, and the label above the roof */
const SPOTS = { school: [2.6, 3.9, at(2.6, 3.3, 26)], hospital: [7.6, 3.9, at(7.6, 3.2, 40)] };
const route = (x, y) => { const [c, d] = at(x, y); return `M${px} ${py}Q${(px + c) / 2} ${Math.min(py, d) - 30} ${c} ${d}`; };

const Art = ({ html, ...props }) => <g {...props} dangerouslySetInnerHTML={{ __html: html }} />;

/* A white tag as wide as its text, in any script */
function Label({ x, y, children }) {
  const ref = useRef(null);
  const [w, setW] = useState(80);
  useLayoutEffect(() => {
    let on = true;
    const measure = () => on && setW(ref.current.getComputedTextLength() + 20);
    measure();
    document.fonts?.ready.then(measure);
    return () => { on = false; };
  }, [children]);
  const left = Math.min(Math.max(x - w / 2, 0), 640 - w);
  return (
    <g>
      <rect x={left} y={y - 27} width={w} height="27" rx="6" fill="#fff" />
      <text ref={ref} x={left + w / 2} y={y - 8} textAnchor="middle" fontSize="17" fontWeight="600" fill="#1B0529">{children}</text>
    </g>
  );
}

/* The picture. With no `live` it is the loop on the start page. With `live` it stands still and shows this place:
   {water, school, hospital, clouds: 0-3, air, floors: 0-4, cost, ticks: 0-3 or null}. Anything not known is left out. */
export default function Scene({ live }) {
  const floors = live ? live.floors : 4;
  const near = live ? { school: live.school, hospital: live.hospital } : { school: t('School'), hospital: t('Hospital') };
  return (
    <svg className={live ? 'scene is-live' : 'scene is-loop'} viewBox="0 0 640 424" aria-hidden="true">
      <Art html={LAND} />
      <Art html={CAR} className="car" />
      <Art html={LAKE} />
      <clipPath id="flood-area" dangerouslySetInnerHTML={{ __html: FLOOD_AREA }} />
      <g clipPath="url(#flood-area)"><Art html={FLOOD} className={`flood ${live?.water ? 'is-up' : ''}`} /></g>
      <Art html={WAVES} className="wave" stroke="#CDEBFA" strokeWidth="2.5" strokeLinecap="round" />
      <Art html={FENCE} />
      <ellipse className="ring" cx={px} cy={py} rx="62" ry="31" fill="none" stroke="#1DBF7C" strokeWidth="4" />

      {FLOORS.slice(0, floors).map((f, k) => <Art key={k} html={f} className="floor" style={{ '--k': k }} />)}
      {(!live || live.cost) && COINS.map((c, k) => <Art key={k} html={c} className="coin" style={{ '--k': k }} />)}
      {(!live || live.ticks != null) && (
        <g className="sheet">
          <rect x={dx - 22} y={dy - 62} width="50" height="62" rx="4" fill="#fff" stroke="#1B0529" strokeWidth="2" />
          {[0, 1, 2].map(k => (
            <g key={k} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={`M${dx + 2} ${dy - 48 + k * 17}h18`} stroke="#B7A5C8" strokeWidth="4" />
              {(!live || k < live.ticks) && <path className="tick" style={{ '--k': k }} d={`M${dx - 15} ${dy - 48 + k * 17}l4 4 7-8`} stroke="#1F6B47" strokeWidth="3" />}
            </g>
          ))}
        </g>
      )}

      <g className="st" style={{ '--i': 1 }}>
        {Object.entries(SPOTS).map(([k, [x, y, [lx, ly]]]) => near[k] && (
          <g key={k}>
            <path className="route" d={route(x, y)} fill="none" stroke="#7AF1B7" strokeWidth="3" strokeLinecap="round" />
            <Label x={lx} y={ly}>{near[k]}</Label>
          </g>
        ))}
      </g>
      <g className="pin" style={live && { transform: `translateY(${-floors * STOREY - (floors ? 4 : 0)}px)` }}>
        <path transform={`translate(${px - 21} ${py - 57}) scale(1.4)`} d="M15 1C7.3 1 1 7.2 1 14.8 1 25 15 41 15 41s14-16 14-26.2C29 7.2 22.7 1 15 1z" fill="#1B0529" stroke="#fff" strokeWidth="2" />
        <circle cx={px} cy={py - 36.7} r="7.7" fill="#7AF1B7" />
      </g>
      <g className="st" style={{ '--i': 2 }}><Art html={CLOUDS.slice(0, live ? live.clouds : 3).join('')} className="haze" opacity=".9" /></g>
      {live?.air && <Label x={110} y={70}>{live.air}</Label>}
      {live?.cost && <Label x={cx + 60} y={cy - 62}>{live.cost}</Label>}
    </svg>
  );
}
