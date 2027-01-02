// The transformer station at Chinguacousy and Williams, set out from the air (satellite 2026) and from the street (June 2026, August 2022, October 2020):
// steel switchyards on gravel, four big transformers, brick and steel control houses, two tall lattice masts, a grey wall and a row of trees
import * as THREE from '../../vendor/three/three.module.min.js';
const { hypot, atan2, max, round, ceil } = Math;
// the picture from the air: half a metre to a point
const at = (x, y) => [1894 + (x - 402) * .51, 601.6 + (y - 204) * .51];
export const YARD = [[170, 155], [262, 62], [345, 42], [402, 100], [456, 106], [512, 170], [592, 266], [560, 320], [470, 392], [395, 390], [355, 322]].map(p => at(...p));
const pip = (x, z, g) => { let c = false; for (let i = 0, j = g.length - 1; i < g.length; j = i++) if (g[i][1] > z !== g[j][1] > z && x < (g[j][0] - g[i][0]) * (z - g[i][1]) / (g[j][1] - g[i][1]) + g[i][0]) c = !c; return c; };
export const inYard = (x, z) => x > 1770 && x < 1995 && z > 515 && z < 702 && pip(x, z, YARD);
export function hydro(key, F, bits, piece, col, TR, SH, WR, wall) {
  if (key !== '1,0') return;
  const S = '#8b9195', S2 = '#a2a8ab', DK = '#5e6467', put = (w, h, l, x, y, z, yaw, c) => bits.push(piece(new THREE.BoxGeometry(w, h, l).rotateY(yaw).translate(x, y, z), c, .11));
  const beam = (a, b, y, t, c) => put(t, t, hypot(b[0] - a[0], b[1] - a[1]), (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, atan2(b[0] - a[0], b[1] - a[1]), c);
  F.low.poly(YARD, col('#a9a298', 5)); F.low.line([at(262, 62), at(205, 20)], 7, col('#b7afa2', 5));
  // the wall: solid grey panels, with a gate on the Williams side
  for (let i = 0; i < YARD.length; i++) { const a = YARD[i], b = YARD[(i + 1) % YARD.length], l = hypot(b[0] - a[0], b[1] - a[1]), n = ceil(l / 14), y = atan2(b[0] - a[0], b[1] - a[1]); for (let k = 0; k < n; k++) { if (i === 0 && k === n - 1) continue; const t = (k + .5) / n; put(.2, 2.7, l / n, a[0] + (b[0] - a[0]) * t, 1.35, a[1] + (b[1] - a[1]) * t, y, '#9b9c98'); put(.36, 2.95, .36, a[0] + (b[0] - a[0]) * k / n, 1.47, a[1] + (b[1] - a[1]) * k / n, y, '#84857f'); } wall(a, b); }
  // a switchyard: rows of steel frames, each with pipes and porcelain between
  const field = (P, nu, nv, h) => { const g = P.map(p => at(...p)), q = (u, v) => [0, 1].map(k => (g[0][k] * (1 - u) + g[1][k] * u) * (1 - v) + (g[3][k] * (1 - u) + g[2][k] * u) * v);
    for (let i = 0; i <= nu; i++) { const u = i / nu, H = i % 3 === 1 ? h + 2.6 : h; for (let j = 0; j <= nv; j++) { const p = q(u, j / nv); put(.34, H, .34, p[0], H / 2, p[1], atan2(g[1][0] - g[0][0], g[1][1] - g[0][1]), j % 2 ? S : S2); } beam(q(u, 0), q(u, 1), H, .42, S); if (i % 3 === 1) beam(q(u, 0), q(u, 1), H - 1.3, .2, S2); }
    for (let j = 0; j < nv; j++) for (const o of [.25, .5, .75]) { const v = (j + o) / nv; beam(q(0, v), q(1, v), h - 1.9, .16, '#b9bcbb'); if (o === .5) for (let i = 0; i < nu; i++) { const p = q((i + .5) / nu, v); put(1, 1.5, 1, p[0], .75, p[1], 0, DK); put(.34, 1.9, .34, p[0], 2.4, p[1], 0, '#8a5b46'); } } };
  field([[252, 98], [412, 226], [342, 292], [176, 160]], 9, 6, 8.2);
  field([[330, 48], [384, 92], [326, 134], [284, 92]], 3, 3, 7);
  field([[430, 268], [472, 314], [424, 360], [374, 322]], 3, 4, 7.4);
  field([[452, 162], [512, 220], [498, 234], [440, 178]], 5, 1, 6.2);
  field([[398, 118], [434, 140], [414, 166], [380, 146]], 2, 2, 6.2);
  // the four transformers: a tan tank between two fire walls, radiators, a drum on top, three bushings
  const yaw = atan2(.746, .666); for (const [px, py] of [[356, 171], [383, 190], [412, 214], [437, 240]]) { const [x, z] = at(px, py), c = Math.cos(yaw), s = Math.sin(yaw), L = (a, b) => [x + s * a + c * b, z + c * a - s * b], b2 = (w, h, l, a, b, y, k) => { const p = L(a, b); put(w, h, l, p[0], y, p[1], yaw, k); };
    b2(3.4, 3.6, 6.4, 0, 0, 2.3, '#a99e80'); for (const k of [-1, 1]) for (let i = -2; i <= 2; i++) b2(1.1, 2.7, .5, i * 1.15, k * 2.5, 2.2, '#998e72'); b2(1.1, 1.1, 4.2, 0, 1, 5, '#b3a88b'); for (let i = -1; i <= 1; i++) { b2(.36, 2.3, .36, i * 1.8, -.9, 5.2, '#7c4a38'); } for (const k of [-1, 1]) b2(9, 6, .4, k * 5.6, 0, 3, '#b5b1a7'); }
  // control houses
  const hut = (px, py, w, l, h, c, r) => { const [x, z] = at(px, py); put(w, h, l, x, h / 2, z, yaw, c); put(w + .5, .35, l + .5, x, h + .15, z, yaw, r); const s = Math.sin(yaw), q = Math.cos(yaw); put(.12, 2.2, 1.2, x + q * (w / 2 + .02), 1.1, z - s * (w / 2 + .02), yaw, '#4c5a60'); put(.12, 2.2, 1.2, x - q * (w / 2 + .02), 1.1, z + s * (w / 2 + .02), yaw, '#4c5a60'); };
  hut(351, 143, 9, 14, 4.6, '#b0987a', '#d6d2c8'); hut(318, 166, 8.5, 9, 4, '#a58f74', '#6f6d68'); hut(466, 262, 7, 14, 4.4, '#c9c0ac', '#e3dfd4'); hut(516, 243, 9, 10, 4.2, '#a88f73', '#54524e'); hut(254, 101, 7, 8, 3.6, '#a58f74', '#5f5c57'); hut(490, 272, 9, 9, 3.4, '#8f9396', '#7b7f82'); hut(548, 264, 13, 12, 3, '#94979a', '#7b7f82');
  // two lattice masts with lightning rods
  for (const [px, py] of [[300, 118], [418, 262], [470, 172]]) { const [x, z] = at(px, py); for (let k = 0; k < 6; k++) { const y0 = k * 5, r = 1.5 - k * .24, r1 = r - .24; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const g = new THREE.BoxGeometry(.2, 5.02, .2); bits.push(piece(g.translate(x + a * (r + r1) / 2, y0 + 2.5, z + b * (r + r1) / 2), S, .11)); } for (const a of [-1, 1]) { put(r * 2, .16, .16, x, y0 + 4.9, z + a * r1, 0, S); put(.16, .16, r * 2, x + a * r1, y0 + 4.9, z, 0, S); } } put(.16, 6, .16, x, 33, z, 0, S2); }
  // tall steel hydro poles on both sides of Chinguacousy and along Williams
  let old = null; const pole = (x, z, y, first) => { bits.push(piece(new THREE.CylinderGeometry(.22, .46, 25, 7).translate(x, 12.5, z), '#7d7468', .11)); for (const h of [16, 18.6, 21.2, 23.6]) put(3.4, .18, .18, x, h, z, y, '#6f675c'); if (!first && old) { for (const h of [18.6, 23.6]) for (const o of [-1.5, 1.5]) WR.push([old[0] + Math.cos(y) * o, h, old[1] - Math.sin(y) * o, x + Math.cos(y) * o, h, z - Math.sin(y) * o, .07]); } old = [x, z]; };
  [[1835, 481], [1883, 519], [1931, 557], [1978, 598]].forEach((p, i) => pole(...p, atan2(1, .82), !i)); old = null;
  [[1887, 441], [1937, 483], [1988, 526], [2035, 570]].forEach((p, i) => pole(...p, atan2(1, .85), !i)); old = null;
  [[1838, 419], [1795, 460], [1747, 507]].forEach((p, i) => pole(...p, atan2(-1, 1.02), !i));
  // evergreens and maples between the wall and Williams; shrubs and red sumac toward Chinguacousy
  for (let i = 0; i < 15; i++) { const t = i / 14, a = [1760, 583], b = [1836, 508]; if (i > 8 && i < 11) continue; TR.push([a[0] + (b[0] - a[0]) * t - 5 - (i % 3) * 2, a[1] + (b[1] - a[1]) * t - 6 - (i % 2) * 2.5, i % 3 ? 1 : 0, .85 + (i * 7 % 5) * .09]); }
  for (let i = 0; i < 16; i++) { const t = i / 15; SH.push([1862 + 120 * t + (i * 5 % 4), 508 + 96 * t + (i * 3 % 5), 0, 1.4 + (i * 7 % 3) * .3]); }
}
