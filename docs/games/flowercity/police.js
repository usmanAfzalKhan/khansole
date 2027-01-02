// The police stations, built from May and June 2026 street pictures: 22 Division on Hurontario, 23 Division on Lagerfeld, Halton Hills on Guelph Street.
// Their cruisers in the lot, their name on the wall, and an officer outside who will talk to you.
import * as THREE from '../../vendor/three/three.module.min.js';
import { crest, haltonCrest } from './livery.js'; import { hillify } from './hill.js';
const { sin, cos, hypot, PI, atan2, random } = Math, pick = a => a[random() * a.length | 0];
export const STATIONS = [
  { key: '7,2', n: '22 Division', svc: 'peel', x: 7857, z: 2845, r: 105, max: 12, men: [[30, -61, PI], [34, -62, PI + .9]] },
  { key: '-1,1', n: '23 Division', svc: 'peel', x: -834, z: 1856, r: 30, max: 12, lot: [[57, -22, 57, 34], [57, 34, 40, 50]], bays: [[46, -18, PI / 2], [46, -12, PI / 2], [46, -6, PI / 2], [46, 0, PI / 2], [46, 12, PI / 2], [68, -15, -PI / 2], [68, -3, -PI / 2], [68, 9, -PI / 2]], men: [[4, 38.5, 0], [7.5, 39, -.8]] },
  { key: '-6,3', n: 'Halton Hills', svc: 'halton', x: -6018, z: 3915, r: 30, max: 6, lot: [[-26, 40, 26, 40]], bays: [[-18, 36, 0], [-14, 36, 0], [14, 36, 0], [18, 36, 0]], men: [[2.5, 31.5, 0], [6, 32, -.7]] },
  { key: '8,-4', n: '21 Division', svc: 'peel', x: 8365.6, z: -3766.7, r: 75, max: 9, men: [[-.4, -5.4, 2.47], [-3.6, -8.2, 2.9]] }
];
const PAINT = { peel: '#f3f4f3', halton: '#0d0f13' }, box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
// what the map data does not have: the shapes on top of and in front of each building. Runs while its piece of the city is built
export function station(key, F, P, bits, piece, K) {
  const s = STATIONS.find(q => q.key === key); if (!s) return; const at = (g, x, y, z, c) => bits.push(piece(g.translate(s.x + x, y, s.z + z), c, .11));
  const door = s.men[0], far = p => hypot(p.x - s.x - door[0], p.z - s.z - door[1]); if (!s.bays) for (const p of P.filter(p => far(p) < s.r).sort((a, b) => far(a) - far(b)).slice(0, s.max)) { p.k = s.svc; p.paint = PAINT[s.svc]; p.cop = 1; }
  for (const [a, b, c, d] of s.lot || []) F.low.line([[s.x + a, s.z + b], [s.x + c, s.z + d]], c - a > 30 ? 17 : 15, K.ASPH);
  for (const [x, z, yaw] of s.bays || []) P.unshift({ x: s.x + x, z: s.z + z, yaw, s: Math.abs(sin(x * 3 + z)), k: s.svc, paint: PAINT[s.svc], cop: 1 });
  if (key === '7,2') { // white panels stepping back floor by floor, and a slope of blue glass each side of the door
    const W = '#dfdfd8', G = '#5f86a8'; at(box(33, 4.2, 40), 31 - 1, 10.4, -34, W); at(new THREE.CylinderGeometry(15, 16, 1.6, 8).rotateY(PI / 8), 28, 13.2, -36, G); at(new THREE.CylinderGeometry(14.4, 15.4, 2, 8).rotateY(PI / 8), 28, 15, -36, W); at(box(12, .5, 12), 28, 16.2, -36, '#c9cac4');
    for (const x of [20.5, 40.5]) { at(box(7, .12, 3.4).rotateX(-.75), x, 3.1, -58.9, G); for (let i = 0; i < 4; i++) at(box(.1, .16, 3.5).rotateX(-.75), x - 3 + i * 2, 3.12, -58.95, '#eceff0'); } at(box(9, 3.4, .5), 30.5, 1.7, -58.3, '#6d8795'); for (let i = 0; i < 6; i++) at(box(.12, 3.4, .56), 26.1 + i * 1.77, 1.7, -58.32, '#e8eae6'); at(box(9, .12, .56), 30.5, 2.5, -58.32, '#e8eae6'); at(box(9.6, .5, 1.6), 30.5, 3.7, -58.6, W); at(box(26, .5, .5), 31, 8.6, -57.6, '#c9cac4');
  } else if (key === '-1,1') { // cream panels below, a long dark ribbed box on top with one band of windows
    const D = '#33363a'; at(box(55, 4.6, 57), -1.5, 7.9, 5, D); at(box(55.3, 1.5, 57.3), -1.5, 7.9, 5, '#6f8796'); for (let i = 0; i < 19; i++) { at(box(.5, 1.6, 57.5), -28 + i * 2.95, 7.9, 5, D); if (i < 18) at(box(55.5, 1.6, .5), -1.5, 7.9, -23 + i * 3.25, D); }
    at(box(15, 4.6, .3).rotateX(-.16), 3, 2.3, 35.2, '#7fa0b0'); for (let i = 0; i < 7; i++) at(box(.14, 4.7, .3).rotateX(-.16), -4 + i * 2.33, 2.3, 35.3, '#2a2d30'); at(box(16, .5, 3), 3, 4.8, 35.4, D);
    for (let i = 0; i < 3; i++) { at(new THREE.CylinderGeometry(.06, .09, 9, 6), 15 + i * 2.2, 4.5, 41, '#d5d8d9'); at(box(1.7, .9, .04), 15.9 + i * 2.2, 8.3, 41, ['#c8202c', '#1f4c94', '#0d5cab'][i]); }
  } else if (key === '8,-4') { // the roof over the door, three flags, and the brick sign on the lawn
    at(box(8, .35, 3).rotateY(2.467), -2, 4.6, -4.2, '#d9dcdc'); for (let i = 0; i < 3; i++) { const x = -2.6 - i * 3.6, z = -11.6 - i * 2.9; at(new THREE.CylinderGeometry(.06, .09, 11, 6), x, 5.5, z, '#d5d8d9'); at(box(2, 1.1, .04).rotateY(-.67), x - .8, 10.2, z - .65, ['#c8202c', '#f0eee8', '#1f4c94'][i]); if (i === 1) for (const q of [-.68, .68]) at(box(.64, 1.12, .06).rotateY(-.67), x - .8 + q * .78, 10.2, z - .65 + q * .62, '#c8202c'); }
    at(box(6.2, 2, .7).rotateY(2.467), -12.9, 1, -25.1, '#7b5546'); at(box(6.6, .2, .9).rotateY(2.467), -12.9, 2.1, -25.1, '#b9b4aa');
  } else { // low white siding with a brown band along the roof
    const B = '#8a7a66', S = '#e2e3e0'; const wall = (x0, z0, x1, z1) => { const L = hypot(x1 - x0, z1 - z0), a = atan2(-(z1 - z0), x1 - x0), m = [(x0 + x1) / 2, (z0 + z1) / 2]; at(box(L + .5, 1.7, .5).rotateY(a), m[0], 4.75, m[1], B); at(box(L + .2, 3.9, .24).rotateY(a), m[0], 1.95, m[1], S); for (let y = .5; y < 3.8; y += .55) at(box(L + .22, .05, .28).rotateY(a), m[0], y, m[1], '#bfc2c0'); };
    wall(-6, 27.2, 8, 29.2); wall(-13, 18.2, -6, 18.2); wall(8, 29, 9, 9); wall(-13, 18, -11, -5); wall(-6.1, 27, -6, 18); at(box(4.4, 1.5, .3).rotateY(-.14), -2.8, 2.3, 27.75, '#26333a'); at(box(1.7, 2.6, .3).rotateY(-.14), 4, 1.3, 28.75, '#2b3338');
    at(new THREE.CylinderGeometry(.06, .09, 9, 6), -17, 4.5, 30, '#d5d8d9'); at(box(1.8, .95, .04), -16.1, 8.3, 30, '#c8202c');
  }
}
export function makePolice(X) {
  const { G, me, scene, chat, actor } = X, signs = []; let cop = null, on = null, T = 0, men = [], li = random() * 9 | 0;
  const board = (s, w, h, x, y, z, yaw, draw, clear) => { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); draw(c.getContext('2d'), c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateY(yaw).translate(s.x + x, y, s.z + z), hillify(new THREE.MeshLambertMaterial({ map: t, ...(clear ? { alphaTest: .4 } : {}) }))); m.visible = false; m.s = s; scene.add(m); signs.push(m); if (!clear) { const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateY(yaw + PI).translate(s.x + x - sin(yaw) * .06, y, s.z + z - cos(yaw) * .06), m.material); b.visible = false; b.s = s; scene.add(b); signs.push(b); } };
  const word = (g, t, x, y, px, c, w = 900, max) => { g.fillStyle = c; g.font = `${w} ${px}px Arial,Helvetica,sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(t, x, y, max); };
  const ground = n => (g, h) => { g.fillStyle = '#17235e'; g.fillRect(0, 0, 1024, h); g.fillStyle = '#c8262d'; g.fillRect(0, h - 26, 1024, 26); crest(g, 150, h / 2 - 10, h * .72); word(g, 'Peel Regional Police', 290, h * .34, 74, '#fff', 800, 700); word(g, n, 290, h * .64, 92, '#fff', 900, 700); };
  board(STATIONS[0], 5.2, 1.9, 58, 1.6, -66, PI * .75, ground('22 Division')); board(STATIONS[1], 5.2, 1.9, -20, 1.6, 44, 0, ground('23 Division'));
  board(STATIONS[0], 13, 1.5, 30.5, 6.4, -58.0, PI, (g, h) => word(g, 'PEEL REGIONAL POLICE', 20, h / 2, 82, '#17235e', 800, 984), 1);
  board(STATIONS[1], 21, 3.4, 8, 7.9, 33.95, 0, (g, h) => { crest(g, 90, h / 2, h * .95); word(g, 'PEEL REGIONAL POLICE', 190, h / 2, 70, '#f2f3f2', 800, 820); }, 1);
  board(STATIONS[2], 8.4, 1.5, 1, 4.75, 28.62, -.142, (g, h) => { haltonCrest(g, 110, h / 2, h * .95); word(g, 'POLICE', 220, h / 2 + 4, 128, '#1b1d1f', 900, 720); }, 1);
  board(STATIONS[3], 5, 1.3, -12.9 + .24, 1.2, -25.1 - .3, 2.467, (g, h) => { g.fillStyle = '#eef0ef'; g.fillRect(0, 0, 1024, h); crest(g, 110, h / 2, h * .8); word(g, 'PEEL REGIONAL POLICE', 220, h * .34, 64, '#17235e', 800, 770); word(g, '21 DIVISION', 220, h * .7, 72, '#17235e', 900, 770); }, 1);
  board(STATIONS[3], 2.1, 2.4, -3.4 + .15, 7.4, -3.4 - .2, 2.467, (g, h) => crest(g, 512, h / 2, h * .92), 1);
  const S = chat.station;
  async function talk(MM, a) { await MM.say(a.name, pick(a.met ? S.again : S.hi)); a.met = 1; const A = chat.edge.ask; for (;;) { const c = await MM.say(a.name, pick(chat.edge.what), ['Let me ask you something', 'Nice cars', 'Nothing. Have a good one']); if (c === 0) { li = (li + 1) % A.length; await MM.talk(a.name, A[li].map(l => Array.isArray(l) ? ['You', l[0]] : l)); } else if (c === 1) await MM.say(a.name, pick(S.cars)); else { await MM.say(a.name, pick(chat.edge.bye)); return; } } }
  function step(dt) {
    if ((T -= dt) > 0) return; T = .6; let b = null; for (const s of STATIONS) if (hypot(s.x - me.x, s.z - me.z) < 330) b = s; for (const m of signs) m.visible = m.s === b; if (!X.ready()) return;
    if (!cop) { cop = actor('Officer', 0, 0, {}); cop.egg = { nob: 1, when: () => !!on, shout: [], look: {}, talk }; Object.assign(cop, { keep: true, pose: 0, base: 0, i: 0, hide: true }); X.eggs.push(cop); }
    if (b !== on && !cop.talking) { on = b; men = []; if (b) { const [p, q] = b.men, lk = i => { let l = X.look(b.x + i * 9, b.z); for (let q = 0; q < 30 && l.fem && !i; q++) l = X.look(b.x + q, b.z); return X.dress(l, 'cop'); }; Object.assign(cop, { x: b.x + p[0], z: b.z + p[1], yaw: p[2], met: 0, look: lk(0), hide: false }); men = [{ x: b.x + q[0], z: b.z + q[1], yaw: q[2], pose: 5, pt: random() * 9, ph: 0, am: 0, look: lk(1) }]; } } cop.hide = !on;
    if (on && !cop.talking) { const d = hypot(cop.x - me.x, cop.z - me.z); if (d < 9) cop.yaw = atan2(me.x - cop.x, me.z - cop.z); }
  }
  return { step, people(c) { for (const m of men) if (hypot(m.x - me.x, m.z - me.z) < 90) c.put(m); }, get cop() { return cop; } };
}
