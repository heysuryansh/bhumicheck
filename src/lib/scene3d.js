/* The start page picture in 3D. Loaded only on the start page, and only where the browser can draw it;
   Scene.jsx is the still drawing everyone else sees. Both use the same ground plan:
   x runs down-right and y runs down-left from 0 to 10, and heights are in the drawing's own units. */
import * as THREE from 'three';

const H = 1 / 36.75;                       // one height unit of the drawing, in ground units
const LILAC = '#E4DAED', WINDOW = '#5B3A78', LIT = '#FFD27A', MINT = '#7AF1B7', ROAD = '#7C5C97', INK = '#1B0529';
const FLOOR = 22, FLOORS = 4, FLAT = 5 * 15; // storey height of the new building; height of the block of flats
/* What each reason for checking brings up on the plot */
const PIN = { buying: [7.3, 7.3, FLOOR * FLOORS], renting: [1.35, 1.35, FLAT] };
const HOME = [7.3, 7.3, 0];

export function createScene(canvas, { still, labels }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); // throws without WebGL
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene(), town = new THREE.Group();
  scene.add(town);

  // The same view as the drawing: 640 by 424, one ground unit is 30 across and 15 down
  const px = 42.43, camera = new THREE.OrthographicCamera(-320 / px, 320 / px, 245 / px, -179 / px, 0.1, 60);
  camera.position.set(14, 11.43, 14);      // 30 degrees above the ground
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight('#ffffff', 1.75));
  const sun = new THREE.DirectionalLight('#ffffff', 2.3);
  sun.position.set(-6, 12, 7.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.002;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 32 });
  scene.add(sun);

  const cube = new THREE.BoxGeometry(1, 1, 1), mats = {};
  const paint = c => (mats[c] ??= new THREE.MeshLambertMaterial({ color: c }));
  const mesh = (geo, mat, into, x, y, z) => {
    const m = new THREE.Mesh(geo, typeof mat === 'string' ? paint(mat) : mat);
    m.position.set(x - 5, z * H, y - 5);
    m.castShadow = m.receiveShadow = true;
    into.add(m);
    return m;
  };
  const box = (into, x, y, w, d, h, mat, z = 0) => {
    const m = mesh(cube, mat, into, x + w / 2, y + d / 2, z + h / 2);
    m.scale.set(w, h * H, d);
    return m;
  };
  /* n windows on each of the four sides, in one draw call */
  const windows = (into, x, y, w, d, floors, step, up, h, n, mat) => {
    const all = new THREE.InstancedMesh(cube, typeof mat === 'string' ? paint(mat) : mat, floors * n * 2);
    const o = new THREE.Object3D();
    let i = 0;
    for (let f = 0; f < floors; f++) for (let k = 0; k < n; k++) {
      const u = (k + .5) / n, z = (f * step + up + h / 2) * H;
      o.position.set(x + w * u - 5, z, y + d / 2 - 5); o.scale.set(w * .5 / n, h * H, d + .03); o.updateMatrix(); all.setMatrixAt(i++, o.matrix);
      o.position.set(x + w / 2 - 5, z, y + d * u - 5); o.scale.set(w + .03, h * H, d * .5 / n); o.updateMatrix(); all.setMatrixAt(i++, o.matrix);
    }
    into.add(all);
  };
  const tower = (x, y, w, d, floors, mat = WINDOW) => { box(town, x, y, w, d, floors * 15, LILAC); windows(town, x, y, w, d, floors, 15, 4, 7, 3, mat); };
  const gable = new THREE.Shape([[-.65, 0], [.65, 0], [0, 13 * H]].map(p => new THREE.Vector2(...p)));
  const roof = new THREE.ExtrudeGeometry(gable, { depth: 1.3, bevelEnabled: false }).rotateY(Math.PI / 2);
  const house = (x, y) => {
    box(town, x, y, 1.2, 1.2, 15, LILAC);
    box(town, x + .48, y + 1.19, .3, .03, 9, WINDOW);
    mesh(roof, '#F0A58F', town, x - .05, y + .6, 15);
  };
  const ball = new THREE.IcosahedronGeometry(1, 2), trunk = new THREE.CylinderGeometry(.05, .05, .4, 6);
  const tree = (x, y) => { mesh(trunk, '#8A5A44', town, x, y, 7); mesh(ball, '#2FA876', town, x, y, 20).scale.setScalar(.27); };

  // Ground
  box(town, 0, 0, 10, 10, 16, '#4B2668', -16.4).castShadow = false;
  const tile = (x, y, w, d, c, z = 0) => { const m = box(town, x, y, w, d, 1, c, z - 1); m.castShadow = false; return m; };
  tile(.35, .35, 3.9, 3.9, '#553073', .5); tile(5.85, .35, 3.8, 3.9, '#553073', .5);
  tile(0, 4.55, 10, 1, ROAD, .5); tile(4.55, 0, 1, 10, ROAD, .5);
  for (const v of [.6, 1.9, 3.2, 6, 7.3, 8.6]) { tile(v, 5.01, .7, .08, LILAC, .9); tile(5.01, v, .08, .7, LILAC, .9); }
  tile(.35, 5.85, 3.9, 3.8, '#4FAEE0', .5); tile(5.85, 5.85, 3.8, 3.8, '#FFF3D6', .5);
  for (let i = 0; i < 9; i++) {            // the plot's boundary, dashed
    const v = 6 + i * .4;
    for (const [x, y, w, d] of [[v, 6, .24, .06], [v, 9.44, .24, .06], [6, v, .06, .24], [9.44, v, .06, .24]]) tile(x, y, w, d, INK, .9);
  }

  // Buildings that are always there. The windows of the flats light up for someone renting.
  const flats = new THREE.MeshLambertMaterial({ color: WINDOW }), dark = new THREE.Color(WINDOW), lit = new THREE.Color(LIT);
  tower(.7, .7, 1.3, 1.3, 5, flats); tower(2.5, 1.2, 1.2, 1.2, 3);
  box(town, 1.5, 2.8, 2.2, 1, 20, LILAC); windows(town, 1.5, 2.8, 2.2, 1, 1, 15, 6, 8, 4, WINDOW);
  box(town, 6.9, 2.5, 1.5, 1.3, 32, '#FFFFFF'); windows(town, 6.9, 2.5, 1.5, 1.3, 1, 15, 7, 8, 3, WINDOW);
  house(6.2, .7); house(8.3, .9);
  for (const [x, y] of [[3.6, .8], [.7, 3.8], [8, .8], [6.2, 3.7], [9.2, 3.6]]) tree(x, y);

  // Things that come and go with the answer: {o, on, delay, from: height they drop from}
  const parts = [];
  const part = (on, delay = 0) => { const o = new THREE.Group(); o.scale.setScalar(.001); town.add(o); parts.push({ o, on, delay, s: 0 }); return o; };
  for (let k = 0; k < FLOORS; k++) {
    const g = part(['buying'], k * .16);
    box(g, 6.35, 6.35, 1.9, 1.9, FLOOR - 1.5, '#D3F8E5', k * FLOOR); box(g, 6.35, 6.35, 1.9, 1.9, 1.5, MINT, (k + 1) * FLOOR - 1.5);
    const w = new THREE.Group(); w.position.y = k * FLOOR * H; g.add(w);
    windows(w, 6.35, 6.35, 1.9, 1.9, 1, FLOOR, 6, 10, 3, '#3A1552');
  }
  const disc = new THREE.CylinderGeometry(.32, .32, .2, 28);
  for (let k = 0; k < 5; k++) mesh(disc, k % 2 ? '#F2B84B' : LIT, part(['buying'], .7 + k * .1), 9, 6.75, 4 + k * 8.2);
  const sheet = (on, delay) => { const g = part(on, delay), s = new THREE.Group(); s.position.set(2.75, 0, 2.75); s.rotation.y = Math.PI / 4; g.add(s); return s; };
  const slab = (into, x, z, w, h, c, turn = 0, lift = 0) => { // on a sheet standing up, facing the reader
    const m = new THREE.Mesh(cube, paint(c)); m.position.set(x, z, lift); m.scale.set(w, h, .06); m.rotation.z = turn; m.castShadow = !lift; into.add(m);
  };
  const paper = sheet(['verifying'], 0);
  slab(paper, 0, 1.5, 1.9, 2.5, '#FFFFFF');
  for (let k = 0; k < 3; k++) {
    slab(paper, .25, 2.2 - k * .7, .9, .13, '#B7A5C8', 0, .04);
    const tick = sheet(['verifying'], .5 + k * .3);
    slab(tick, -.62, 2.14 - k * .7, .22, .1, '#1F6B47', -Math.PI / 4, .06); slab(tick, -.46, 2.22 - k * .7, .42, .1, '#1F6B47', Math.PI / 4, .06);
  }

  // Dots that run from the home to the school and the hospital
  const bead = new THREE.SphereGeometry(.055, 8, 6), DOTS = 16;
  const spots = { school: [2.6, 3.3, 20], hospital: [7.65, 3.1, 32] };
  const route = (from, to, on) => {
    const a = new THREE.Vector3(from[0] - 5, from[2] * H + .1, from[1] - 5), b = new THREE.Vector3(to[0] - 5, to[2] * H, to[1] - 5);
    const mid = a.clone().lerp(b, .5); mid.y = Math.max(a.y, b.y) + 1.1;
    const dots = new THREE.InstancedMesh(bead, new THREE.MeshBasicMaterial({ color: MINT }), DOTS);
    dots.frustumCulled = false;
    part(on, .5).add(dots);
    return { curve: new THREE.QuadraticBezierCurve3(a, mid, b), dots };
  };
  const routes = Object.values(spots).flatMap(s => [route(HOME, s, ['exploring']), route(PIN.renting, s, ['renting'])]);

  // Pin, pulse, car, clouds and ripples keep moving gently
  const pin = new THREE.Group(); town.add(pin);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.34, .85, 24), paint(INK)); cone.rotation.x = Math.PI; cone.position.y = .43; cone.castShadow = true;
  const head = new THREE.Mesh(ball, paint(INK)); head.scale.setScalar(.42); head.position.y = 1; head.castShadow = true;
  const eye = new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ color: MINT })); eye.scale.setScalar(.2); eye.position.set(.2, 1.17, .2);
  // White rim, so a dark pin still shows against the dark panel
  const rim = new THREE.Mesh(ball, new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.BackSide })); rim.scale.setScalar(.48); rim.position.y = 1;
  pin.add(cone, head, eye, rim);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 48), new THREE.MeshBasicMaterial({ color: '#1DBF7C', transparent: true, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; town.add(ring);
  const car = new THREE.Group(); town.add(car);
  box(car, 4.6, 4.72, .8, .4, 6, '#F2B84B', 2); box(car, 4.75, 4.76, .45, .32, 5, LIT, 8);
  const white = new THREE.MeshLambertMaterial({ color: '#CFC5D8', transparent: true, opacity: .92 });
  const clouds = [[.8, 3.6, 130, 1], [7.6, 1.6, 120, .8], [4.4, 5.4, 160, .7]].map(([x, y, z, s]) => {
    const g = new THREE.Group(); g.position.set(x - 5, z * H, y - 5); g.scale.setScalar(s); g.rotation.y = Math.PI / 4; town.add(g);
    for (const [cx, cy, r] of [[-.5, 0, .36], [0, .16, .5], [.52, 0, .38]]) { const b = new THREE.Mesh(ball, white); b.position.set(cx, cy, 0); b.scale.setScalar(r); g.add(b); }
    return { g, x: g.position.x };
  });
  const ripples = [[1, 6.8], [2.4, 7.5], [1.2, 8.6], [3, 6.5], [2.8, 8.8]].map(([x, y]) => tile(x, y, .5, .06, '#CDEBFA', .9));

  let purpose = null, since = 0, clock = 0, last = 0, frame = 0, seen = true, turn = 0, spin = 0, held = null, width = 0;
  const at = new THREE.Vector3(...[HOME[0] - 5, 0, HOME[1] - 5]), goal = at.clone(), v = new THREE.Vector3(), o = new THREE.Object3D();

  function draw(dt) {
    clock += dt;
    const ease = still ? 1 : 1 - Math.exp(-dt * 7), age = still ? 99 : clock - since;
    for (const p of parts) {
      const want = p.on.includes(purpose) && age >= p.delay ? 1 : 0;
      p.s += (want - p.s) * ease;
      p.o.visible = p.s > .02;
      p.o.scale.setScalar(Math.max(p.s, .001));
      // Shrink towards the plot, not towards the middle of the town
      const f = 1 - p.s;
      p.o.position.set(2.5 * f, f * 1.2, 2.5 * f);
    }
    const [x, y, z] = PIN[purpose] || HOME;
    goal.set(x - 5, z * H + .08, y - 5);
    at.lerp(goal, still ? 1 : 1 - Math.exp(-dt * 4));
    pin.position.copy(at);
    pin.position.y += still ? 0 : Math.abs(Math.sin(clock * 1.6)) * .12;
    pin.visible = purpose !== 'verifying';
    flats.color.lerp(purpose === 'renting' ? lit : dark, ease);
    const pulse = still ? .6 : (clock / 2.6) % 1;
    ring.position.set(at.x, at.y - .04, at.z); ring.scale.setScalar(.3 + pulse * 1.2); ring.material.opacity = .9 * (1 - pulse); ring.visible = pin.visible;
    for (const r of routes) {
      if (!r.dots.parent.visible) continue;
      for (let i = 0; i < DOTS; i++) { r.curve.getPoint((i / DOTS + clock * .06) % 1, o.position); o.updateMatrix(); r.dots.setMatrixAt(i, o.matrix); }
      r.dots.instanceMatrix.needsUpdate = true;
    }
    if (!still) {
      const c = (clock / 9) % 1;
      car.position.x = -4.6 + c * 9.2; car.scale.setScalar(Math.max(.001, Math.min(1, c * 14, (1 - c) * 14)));
      clouds.forEach((k, i) => { k.g.position.x = k.x + Math.sin(clock * .25 + i * 2) * .7; });
      ripples.forEach((r, i) => { r.scale.x = .5 + Math.sin(clock * 1.4 + i) * .16; });
    }
    if (!held) { spin *= Math.exp(-dt * 3); turn += spin * dt; turn *= Math.exp(-dt * .5); } // drifts back to the usual view
    town.rotation.y = turn;
    renderer.render(scene, camera);
    for (const [k, el] of Object.entries(labels)) {
      if (!el) continue;
      const on = purpose === 'exploring' || purpose === 'renting';
      el.style.opacity = on && age > .5 ? 1 : 0;
      v.set(spots[k][0] - 5, spots[k][2] * H + .25, spots[k][1] - 5).applyMatrix4(town.matrixWorld).project(camera);
      el.style.left = `${(v.x + 1) * 50}%`; el.style.top = `${(1 - v.y) * 50}%`;
    }
  }
  function loop(now) {
    frame = requestAnimationFrame(loop);
    draw(Math.min((now - last) / 1000, .05));
    last = now;
  }
  const run = () => {
    cancelAnimationFrame(frame);
    if (still) draw(0); else if (seen) { last = performance.now(); frame = requestAnimationFrame(loop); }
  };

  const fit = new ResizeObserver(() => {
    const w = canvas.clientWidth;
    if (!w || w === width) return;
    width = w;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, canvas.clientHeight, false);
    draw(0);
  });
  fit.observe(canvas);
  const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }); // nothing is drawn while scrolled away
  watch.observe(canvas);

  // Drag sideways to look around. Up and down still scrolls the page.
  const down = e => { held = { x: e.clientX, turn, t: e.timeStamp }; spin = 0; canvas.setPointerCapture(e.pointerId); };
  const move = e => {
    if (!held) return;
    const before = turn;
    turn = held.turn + (e.clientX - held.x) / canvas.clientWidth * Math.PI;
    spin = THREE.MathUtils.clamp((turn - before) / Math.max((e.timeStamp - held.t) / 1000, .008), -3, 3); held.t = e.timeStamp;
    if (still) draw(0);
  };
  const up = () => { held = null; };
  const on = still ? [] : [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]];
  on.forEach(([k, f]) => canvas.addEventListener(k, f));

  return {
    show(p) { purpose = p; since = clock; if (still) draw(0); },
    dispose() {
      cancelAnimationFrame(frame); fit.disconnect(); watch.disconnect();
      on.forEach(([k, f]) => canvas.removeEventListener(k, f));
      scene.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); if (m.isInstancedMesh) m.dispose(); });
      sun.dispose(); renderer.dispose();
    }
  };
}
