// Big stores built wall by wall from photos of the real one, in place of the made-up front.
// A wall: from, to (in the order of the building outline, so seen from outside it runs right to left), height, colour, how far it stands out, and what is on it.
import * as THREE from 'three';
const { hypot, atan2, sin, cos, PI, max, round } = Math;
const NAVY = '#152c84', BLUE = '#2a74d8', GREY = '#b9bab8', GOLD = '#f0a53a', PICK = '#e2582c', TAN = '#b59d74';
const spark = (c, x, y, r) => { c.save(); c.translate(x, y); c.fillStyle = '#ffc220'; for (let i = 0; i < 6; i++) { c.rotate(PI / 3); c.beginPath(); c.moveTo(-r * .05, -r * .34); c.lineTo(-r * .15, -r * .9); c.quadraticCurveTo(0, -r * 1.12, r * .15, -r * .9); c.lineTo(r * .05, -r * .34); c.fill(); } c.restore(); };
const write = (t, px, col, st = '700') => c => { c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${st} ${px}px 'Helvetica Neue',Arial,sans-serif`; c.fillText(t, 256, 42); };
const D = {
  walmart: c => { c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = "700 76px 'Helvetica Neue',Arial,sans-serif"; const w = c.measureText('Walmart').width, x = 256 - (w + 82) / 2; c.fillText('Walmart', x, 43); spark(c, x + w + 46, 40, 36); },
  supercentre: write('Supercentre', 62, '#f7b03c', '500'), save: write('save money', 64, '#e9edf5'), live: write('Live better', 56, '#f7b03c'), pharmacy: write('Pharmacy', 60, '#e9edf5'),
  arches: c => { c.fillStyle = '#c8202c'; c.fillRect(200, 0, 112, 80); c.strokeStyle = '#ffc72c'; c.lineWidth = 11; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(256 + s * 17, 66, 16, 48, 0, PI, 0); c.stroke(); } },
  george: c => { c.fillStyle = '#1d1d1f'; c.fillRect(120, 0, 272, 80); c.fillStyle = '#f2f0ea'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "400 58px Georgia,serif"; c.fillText('George.', 256, 40); }, pharmblue: c => { c.fillStyle = '#1f5fc4'; c.fillRect(90, 0, 332, 80); write('Pharmacy', 56, '#fff')(c); },
  ups: c => { c.fillStyle = '#4aa7e0'; c.fillRect(160, 0, 192, 80); write('THE UPS STORE', 22, '#fff')(c); }, pickup: c => { spark(c, 130, 40, 34); c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = "700 62px 'Helvetica Neue',Arial,sans-serif"; c.fillText('Pickup', 185, 43); },
};
// [sign, metres along the wall from its middle (to the right as you look at it), height, width of the sign cell]
const ENTRANCE = { h: 9.8, c: BLUE, out: .5, door: 8.4, signs: [['walmart', 0, 7.2, 15], ['supercentre', 0, 5.3, 10.5]] };
export const STORES = [
  // Walmart, Bovaird and Main (Street View May 2022): two light blue entrances in a dark blue wall, grey ends, orange Pickup
  { name: /^Walmart/, at: [3345, -2145], walls: [
    { a: [3278.4, -2119], b: [3303.8, -2148.8], h: 7.8, c: GREY, box: [[15, 8.5, 8.6, PICK]], signs: [['pickup', 15, 6.4, 9, .6]], glass: [[3, 5]] },
    { a: [3303.8, -2148.8], b: [3295.6, -2154.8], h: 8.1, c: NAVY }, { a: [3295.6, -2154.8], b: [3303.6, -2163.5], h: 8.1, c: NAVY, signs: [['pharmacy', -2.5, 6.9, 6], ['arches', -2.5, 5.7, 9]] },
    { ...ENTRANCE, a: [3301.7, -2164.8], b: [3312.6, -2177.5], shop: 1 }, { a: [3313.9, -2176.4], b: [3335.5, -2202.5], h: 7.9, c: NAVY, signs: [['save', -1.5, 6.5, 13], ['live', -2.7, 5, 8]], glass: [[10.5, 12]] },
    { ...ENTRANCE, a: [3333.7, -2204.1], b: [3343, -2216.5], shop: 1 }, { a: [3344.8, -2215.1], b: [3350.9, -2223.4], h: 8.1, c: NAVY, signs: [['ups', 1, 5.6, 7]] }, { a: [3350.9, -2223.4], b: [3358.1, -2217.4], h: 8.1, c: NAVY }, { a: [3358.1, -2217.4], b: [3369.8, -2232.3], h: 7.8, c: GREY },
  ] },
  // Walmart, Mississauga Rd (Street View Sep 2023 and May 2026): tall middle with benches under a white frame, a lower light blue entrance on each side, orange Pickup at the left, white end at the right
  { name: /^Walmart/, at: [1033, 3104], walls: [{ a: [1050.8, 3200.6], b: [955.7, 3102.2], h: 7.8, c: NAVY,
    box: [[-61, 15.5, 9.2, PICK, 1.2], [60, 17, 9.2, '#e9e9e4', 1], [0, 33, 11, BLUE, 1], [-26, 18, 5.6, BLUE, 2.4], [29, 24, 6, BLUE, 2.4], [24, 14, 9.4, NAVY, .4], [46, 9, 4.6, NAVY, 1.4], [-41, 10, 4.6, NAVY, 1.4]],
    doors: [[-24, 9, 2.5], [28, 12, 2.5]], awn: [[-65, 4, 1.25], [-61, 4, 1.25], [-57, 4, 1.25], [-43, 2.6, 1.5], [-39, 2.6, 1.5], [44, 2.8, 1.5], [48, 2.8, 1.5], [55, 4, 1.05], [60, 4, 1.05], [65, 4, 1.05]], frame: [4, 21],
    signs: [['walmart', 1, 8.7, 22, 1], ['supercentre', 2.5, 6.6, 15, 1], ['pickup', -61, 7.8, 17, 1.2], ['pharmacy', -50.5, 7, 6], ['save', -43, 7, 13], ['live', -44, 5.7, 8], ['arches', 47, 6.6, 9]], stand: [[-24, 2.4], [28, 2.4]] }] },
  // Walmart, Georgetown Market Place (Street View Sep 2023 and Aug 2017): tan brick, one long blue sign box over the doors, black George sign at the left, garden shelves
  { name: /^Walmart/, at: [-5734, 4120], walls: [
    { a: [-5770.1, 4094.8], b: [-5733.8, 4097.4], h: 6, c: TAN, band: [[0, 36.4, 3.4, 7.5, '#1c57c0', 2.2]], signs: [['walmart', -.6, 5.9, 15, 2.2], ['supercentre', -.3, 4.5, 10, 2.2]], doors: [[-14.9, 6.2, .25], [-4.3, 3.4, .25]], stand: [[-14.9, .5], [-4.3, .5]] },
    { a: [-5733.8, 4099.9], b: [-5675.1, 4104.3], h: 6, c: TAN, signs: [['george', 26.3, 4.6, 7]], shelf: [[20, 8.5]] },
    { a: [-5788.7, 4095.8], b: [-5770.2, 4096.8], h: 6, c: TAN, signs: [['pharmblue', -7, 4.5, 5.2]] } ] },
];
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return hypot(a[0] + dx * t - x, a[1] + dz * t - z); };
// the paved walk along the front, where no tree stands
export const paves = () => STORES.flatMap(s => s.walls.filter(w => hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) > 9).map(w => [w.a, w.b]));
const near = (x, z) => STORES.some(s => hypot(x - s.at[0], z - s.at[1]) < 130 && s.walls.some(w => segD(x, z, w.a, w.b) < 15));
export const apron = near;
// true when a photo wall covers this side, so the plain wall goes behind it
export const covered = (a, b) => STORES.some(s => hypot(a[0] - s.at[0], a[1] - s.at[1]) < 130 && s.walls.some(w => hypot(a[0] - w.a[0], a[1] - w.a[1]) < .5 && hypot(b[0] - w.b[0], b[1] - w.b[1]) < .5));
export function storeFront(s, b, bits, piece) {
  const S = STORES.find(q => q.name.test(s[0]) && (hypot(q.at[0] - b.c[0], q.at[1] - b.c[1]) < 45 || hypot(q.at[0] - s[2], q.at[1] - s[3]) < 30)); if (!S) return null; const out = [], signs = [];
  for (const w of S.walls) {
    const L = hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), ux = (w.b[0] - w.a[0]) / L, uz = (w.b[1] - w.a[1]) / L, nx = uz, nz = -ux, a = atan2(nx, nz), o0 = w.out || .2, mx = (w.a[0] + w.b[0]) / 2, mz = (w.a[1] + w.b[1]) / 2, rx = -ux, rz = -uz;
    const bx = (r, y, o, wd, h, d, c, e = .11) => bits.push(piece(new THREE.BoxGeometry(wd, h, d).rotateY(a).translate(mx + rx * r + nx * o, y, mz + rz * r + nz * o), c, e));
    const pane = (r, wd, h, o) => { bx(r, h / 2, o, wd, h, .08, '#27333c', .14); const n = round(wd / 1.5); for (let i = 0; i <= n; i++) bx(r - wd / 2 + wd * i / n, h / 2, o + .06, .07, h, .06, '#c9ced2'); bx(r, h, o + .06, wd, .1, .08, '#c9ced2'); };
    if (w.door) { // the wall is open in the middle, with the doors set back under a gold band
      const side = (L - w.door) / 2, dh = 3.35; for (const e of [-1, 1]) bx(e * (w.door / 2 + side / 2), w.h / 2, o0 / 2, side + .02, w.h, o0, w.c); bx(0, (w.h + dh) / 2, o0 / 2, w.door, w.h - dh, o0, w.c); bx(0, dh + .28, o0 + .08, w.door + 1.6, .56, .2, GOLD, .2); pane(0, w.door, dh, .06); for (const e of [-1, 1]) { bx(e * 1.9, 1.15, .16, 2.3, 2.3, .06, '#dfe9ee', .3); bx(e * 1.9, 1.15, .2, .08, 2.3, .06, '#8b9297'); }
      for (const e of [-1, 1]) for (let i = 0; i < 3; i++) bx(e * (2.6 + i * 1.7), .5, 3.2, .2, 1, .2, '#e8b52a'); // yellow posts
    } else bx(0, w.h / 2, o0 / 2, L + .1, w.h, o0, w.c);
    bx(0, w.h + .08, o0 / 2, L + .25, .16, o0 + .3, '#c4c7c8'); for (const [r, wd, h, c, d = .6] of w.box || []) { bx(r, h / 2, d / 2, wd, h, d, c); if (h > 5) bx(r, h + .06, d / 2, wd + .2, .14, d + .3, '#c4c7c8'); } for (const [r, wd, o] of w.doors || []) { pane(r, wd, 3.1, o); for (const e of [-1, 1]) bx(r + e * wd * .23, 1.15, o + .1, wd * .28, 2.3, .06, '#dfe9ee', .3); bx(r, 3.35, o + .1, wd + 1, .45, .2, GOLD, .2); for (let i = 0; i < 6; i++) bx(r + (i - 2.5) * wd / 4, .5, o + 3, .2, 1, .2, '#e8b52a'); }
    for (const [r, wd, y0, y1, c, d] of w.band || []) { bx(r, (y0 + y1) / 2, d / 2, wd, y1 - y0, d, c); bx(r, y1 + .06, d / 2, wd + .15, .12, d + .2, '#dfe3e6'); }
    for (const [r, wd] of w.shelf || []) for (let i = 0; i < 3; i++) { bx(r, .35 + i * .75, 1 - i * .22, wd, .07, .5, '#4a4d50'); for (let k = 0; k < 14; k++) bx(r - wd / 2 + (k + .5) * wd / 14, .55 + i * .75, 1 - i * .22, .42, .34, .4, i === 2 ? '#b0467e' : ['#d9b23a', '#4d7a3a', '#c4553a'][k % 3]); }
    for (const [r, wd, o] of w.awn || []) { bits.push(piece(new THREE.BoxGeometry(wd, 1.5, .1).rotateX(-.75).rotateY(a).translate(mx + rx * r + nx * (o + .5), 3.1, mz + rz * r + nz * (o + .5)), '#1f5fc4', .11)); bx(r, 1.35, o, wd * .8, 1.9, .06, '#27333c', .14); }
    if (w.frame) { const [r, wd] = w.frame; bx(r, .55, 1.05, 33, 1.1, .1, '#cfd0cc'); for (let i = 0; i < 5; i++) { const q = r + (i - 2) * wd / 5; bx(q, 1.3, 4, .9, 2.6, .9, '#d6d6d2'); bx(q, 3.6, 4, .3, 2, .3, '#eceae4'); bx(q, 4.6, 3, .2, .25, 3.4, '#eceae4'); } for (let i = 0; i < 6; i++) bx(r, 4.8, 1.6 + i * .6, wd, .1, .12, '#eceae4'); for (let i = 0; i < 3; i++) { const q = r - 2 * wd / 5 + (i + .5) * wd / 5; bx(q, .48, 2.6, 2, .08, .5, '#24272a'); bx(q, .8, 2.35, 2, .5, .06, '#24272a'); for (const e of [-1, 1]) bx(q + e * .8, .23, 2.6, .08, .46, .5, '#24272a'); } } for (const [r, wd] of w.glass || []) pane(r, wd, 2.7, o0 + .05);
    for (const [k, r, y, wd, d] of w.signs || []) { const o = (d || o0) + .06; signs.push({ draw: D[k], x: mx + rx * r + nx * o, y, z: mz + rz * r + nz * o, a, w: wd }); }
    for (const [r, o] of w.stand || []) { const X = mx + rx * r + nx * o, Z = mz + rz * r + nz * o, q = [s[0], s[1], X, Z, a, 8, 5, 0, [X, Z]]; q.bare = 1; out.push(q); }
    if (w.shop) { const q = [s[0], s[1], mx, mz, a, 8, 5, 0, [mx + nx * .5, mz + nz * .5]]; q.bare = 1; out.push(q); }
  }
  return { out, signs };
}
