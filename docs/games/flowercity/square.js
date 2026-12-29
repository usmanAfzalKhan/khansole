// Mount Pleasant Village Square, laid out from Street View and the air photo: brick paving, the shallow pool with its fountains,
// the round lawn, the old railway station joined to the glass library, the rusty train screens and the apartments across the road.
import * as THREE from 'three';
const { sin, cos, atan2, hypot, PI, abs, floor } = Math;
export const GONE = 9299, LIB = 37, APTS = [163, 1453];
export const PLAZA = [[79.5, 1034], [92, 1031], [104, 1049], [116, 1046], [152, 1036], [173.5, 1036], [189.1, 1093.2], [207.6, 1161.2], [135.1, 1181.4], [124, 1182], [119, 1176.3], [115.3, 1164.5]];
const inside = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
export const inPlaza = (x, z) => x > 79 && x < 208 && z > 1030 && z < 1183 && inside(x, z, PLAZA);
const A = .2734, E = [.9628, -.27], N = [.27, .9628], ST = [116.1, 1060.1]; // the square runs a little off north
const st = (u, v) => [ST[0] + E[0] * u - N[0] * v, ST[1] + E[1] * u - N[1] * v];
// the walls of the old station stand back under its wide roof
export function setIn(blds) { for (const b of blds) { if (b.i === LIB) { b.p[13] = st(36, 1.8); b.p[14] = st(1.8, 1.8); } if (APTS.includes(b.i)) b.lv = 4; } }
export const TREES = [[180.3, 1070, 0, .8], [182, 1076.5, 0, .85], [183.6, 1083, 0, .8], [181.3, 1106, 0, .8], [184.4, 1117, 0, .85], [187.6, 1129, 0, .8], [190.8, 1141, 0, .85], [193.6, 1151, 0, .8], [172, 1048, 0, .75], [175.5, 1058, 0, .8],
  [103.5, 1100, 0, .8], [106.4, 1111, 0, .8], [109.4, 1122, 0, .85], [112.4, 1133, 0, .8], [115.4, 1144, 0, .8], [118.3, 1155, 0, .85], [108.2, 1072.5, 1, .8], [111, 1078.5, 1, .95], [108.6, 1084, 1, .8], [128.5, 1141.5, 1, .8], [125.5, 1146, 0, .8],
  [130.6, 1108, 0, .55], [129.6, 1117, 0, .55], [133, 1127, 0, .55], [140.5, 1133.5, 0, .55], [150, 1136.5, 0, .55], [161, 1134.5, 0, .55], [169, 1127.5, 0, .55], [172.3, 1118, 0, .55], [168.5, 1109.5, 0, .55], [140, 1160, 0, .85], [152, 1161, 0, .8], [166, 1156, 0, .85], [139.5, 1151, 1, 1.15], [146, 1154.5, 1, 1.3], [134.5, 1156, 0, .85], [178, 1152, 0, .8]];
// roofs drawn with the house shingles
export function libraryWalls(W, b, S) {
  const P = b.p; P.forEach((a, i) => { if (i === 12 || i === 13 || i === 14 || i === 17 || i === 18) return; W.wall(a, P[(i + 1) % P.length], 0, b.h, 5, [b.sd + i * .013, b.h, 1, 0]); }); W.wall(P[12], P[15], 0, b.h, 5, [b.sd, b.h, 1, 0]);
  const F = P.filter((_, i) => i !== 13 && i !== 14); for (const t of THREE.ShapeUtils.triangulateShape(F.map(p => new THREE.Vector2(...p)), [])) W.face(t.map(i => [F[i][0], b.h - .45, F[i][1]]), 9, S);
  const q = (u, v, y) => { const p = st(u, v); return [p[0], y, p[1]]; }, s = [.03, 4, 1, 0], roof = (u0, u1, r0, r1, t) => { const v0 = -.5, v1 = 12.3, m = 5.9, e = 3.55; W.face([q(u0, v0, e), q(u1, v0, e), q(r1, m, t), q(r0, m, t)], 3, s); W.face([q(u1, v1, e), q(u0, v1, e), q(r0, m, t), q(r1, m, t)], 3, s); W.face([q(u0, v1, e), q(u0, v0, e), q(r0, m, t)], 3, s); W.face([q(u1, v0, e), q(u1, v1, e), q(r1, m, t)], 3, s); };
  roof(-.5, 38.3, 6, 32, 7.3); roof(-.5, 12.3, 5.89, 5.91, 8.7);
}
export function aptRoof(W, b) {
  const o = b.b, q = (u, v, y) => [o.cx + o.x * u - o.z * v, y, o.cz + o.z * u + o.x * v], S = [.29, b.h, 1, 0], hu = o.hu + .8, hv = o.hv + .8, e = b.h - .3, t = e + 4.4, r = hu - hv;
  W.face([q(-hu, -hv, e), q(hu, -hv, e), q(r, 0, t), q(-r, 0, t)], 3, S); W.face([q(hu, hv, e), q(-hu, hv, e), q(-r, 0, t), q(r, 0, t)], 3, S); W.face([q(hu, -hv, e), q(hu, hv, e), q(r, 0, t)], 3, S); W.face([q(-hu, hv, e), q(-hu, -hv, e), q(-r, 0, t)], 3, S);
  for (const s of [-1, 1]) for (const u of [-19, 0, 19]) { const w = 4.6, g = 3.3, V = s * (hv + .35), I = s * hv * (1 - g / 4.4); for (const k of [-1, 1]) W.face([q(u + k * (w + .3), V, e - .1), q(u, V, e + g), q(u, I, e + g)], 3, S); }
}
export function squareParts({ bx: box, bits, L, piece, posts, segs, blds, rnd }) {
  const bx = (w, h, d, x, y, z, hex, yaw = 0, e = 0) => box(w, h, d, x, y, z, hex, yaw, e || .101); // .101 keeps rust off painted things
  const solid = (a, b, h) => segs.add(...a, ...b, { a, b, h }), post = (x, z, r) => posts.add(x, z, x, z, { x, z, r }), DARK = '#22262a', RUST = '#5f2f20', STONE = '#b3ab9b';
  /* the old station */
  const s = (w, h, d, u, y, v, hex, e = 0, t = 0) => { const p = st(u, v); bx(w, h, d, p[0], y, p[1], hex, A + t, e); }, BR = '#8d4430', WD = '#3f2a1f';
  s(34.6, 1.25, 10.4, 18.9, .62, 6.9, '#9b8563'); s(34.2, 2.7, 10, 18.9, 2.55, 6.9, BR); s(38.6, .14, 12.6, 18.9, 3.5, 5.9, WD);
  for (let u = 4; u < 36; u += 3.2) { const door = floor(u / 3.2) % 4 === 3; s(1.75, door ? 2.7 : 2.05, .12, u, door ? 1.45 : 2.3, 1.86, '#a8642c'); s(1.45, door ? 2.4 : 1.75, .14, u, door ? 1.45 : 2.3, 1.84, '#4a4740', .25); for (const k of [-.36, 0, .36]) s(.07, door ? 2.4 : 1.75, .16, u + k, door ? 1.45 : 2.3, 1.84, '#a8642c'); s(1.5, .08, .16, u, 2.5, 1.84, '#a8642c'); s(1.9, .16, .2, u, 3.4, 1.84, '#c2b295'); }
  for (let u = 2.2; u < 37; u += 3.2) for (const [d, y] of [[.35, 2.6], [.95, 3], [1.6, 3.3]]) s(.14, .5, .7, u, y, 1.8 - d, WD);
  for (let v = 3.5; v < 12; v += 3) { const p = st(1.74, v); bx(1.6, 1.9, .12, p[0], 2.35, p[1], '#a8642c', A + PI / 2); bx(1.3, 1.6, .16, p[0], 2.35, p[1], '#4a4740', A + PI / 2, .25); }
  // the raised terrace in front, with a glass railing and steps
  for (const [u0, u1] of [[-3, 11], [15, 25], [29, 38]]) { s(u1 - u0, .85, .35, (u0 + u1) / 2, .42, -4, '#c4bdae'); s(u1 - u0, .8, .05, (u0 + u1) / 2, 1.3, -4, '#a9c3c4'); s(u1 - u0, .07, .09, (u0 + u1) / 2, 1.72, -4, '#8f9698'); solid(st(u0, -4), st(u1, -4), 1.7); } for (const u of [13, 27]) for (let i = 0; i < 3; i++) s(4, .1 + i * .02, .4, u, .05 + i * .01, -3.7 + i * .45, '#c4bdae');
  /* the library: two floors of glass under a big flat roof */
  const lib = blds.find(b => b.i === LIB); if (lib) { for (const i of [17, 18]) { const a = lib.p[i], c = lib.p[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], l = hypot(dx, dz), y = atan2(-dz, dx), nx = dz / l, nz = -dx / l, f = (w, h, d, u, Y, o, hex, e = 0) => bx(w, h, d, a[0] + dx / l * u + nx * o, Y, a[1] + dz / l * u + nz * o, hex, y, e), n = Math.max(2, Math.round(l / 1.9));
      for (let k = 0; k < n; k++) for (const Y of [2, 6.2]) f(l / n, 3.6, .1, (k + .5) * l / n, Y, 0, rnd(k * 3.1 + Y + i) < .5 ? '#4d6872' : '#5b7983', rnd(k * 7.7 + Y) < .6 ? .5 : .12); for (let k = 0; k <= n; k++) f(.1, 8.2, .14, k * l / n, 4.1, .05, '#c5cac9'); for (const Y of [.15, 1.4, 5.3, 6.9]) f(l, Y < 1 ? .4 : .09, .14, l / 2, Y, .05, Y < 1 ? '#77756f' : '#c5cac9'); f(l + .4, .7, .5, l / 2, 4.1, .2, '#dfe1de'); }
    bx(20.5, .5, 25, 107.6, 8.8, 1038.4, '#a9acaa', A); bx(19.5, .3, 24, 107.6, 8.42, 1038.4, '#d5d6d2', A); }
  /* the pool: stone edge, a low curved wall, three fountains, benches all round */
  const POOL = [[168.8, 1087.6], [169.3, 1094.3], [167.3, 1100.6], [161.9, 1098.8], [154.7, 1098.5], [148.5, 1100.5], [143.6, 1104], [126.8, 1086.7], [133, 1077.7], [141, 1069.8], [150.6, 1063], [160.6, 1058.6]];
  POOL.forEach((a, i) => { const c = POOL[(i + 1) % POOL.length], l = hypot(c[0] - a[0], c[1] - a[1]), h = i > 0 && i < 6 ? .5 : .16; bx(l + .3, h, .5, (a[0] + c[0]) / 2, h / 2, (a[1] + c[1]) / 2, STONE, atan2(a[1] - c[1], c[0] - a[0])); });
  for (const [x, z, h] of [[163.6, 1095.2, 1.5], [160.6, 1094.6, 1.25], [165.6, 1092.4, 1.7]]) for (let i = 0; i < 7; i++) { const g = new THREE.ConeGeometry(.2 + .05 * (i % 3), h * (.7 + .3 * rnd(i + x)), 6); g.translate(x + sin(i * 2.4) * .22, h * .42, z + cos(i * 2.4) * .22); bits.push(piece(g, '#eef3f5', .06)); }
  const bench = (x, z, y) => { const o = [x, z]; bx(2.3, .09, .55, x, .47, z, '#1d1f21', y); for (const k of [-.85, .85]) bx(.1, .44, .45, ...L(o, y, k, .22, 0), '#2a2d30', y); posts.add(x, z, x, z, { x, z, r: .55 }); };
  for (const t of [3, 6.2, 9.4, 12.6, 19, 22.2, 25.4]) bench(171.6 + (161.5 - 171.6) * t / 32, 1088 - t * .9, A + PI / 2); // along Sidford Road
  const ARC = [[157, 1057.4], [147.5, 1061.6], [139.5, 1067.2], [131.6, 1075], [125.6, 1084], [121.8, 1094], [119.9, 1103]];
  for (let i = 0; i < 5; i++) { const a = ARC[i], c = ARC[i + 1], y = atan2(a[1] - c[1], c[0] - a[0]), l = hypot(c[0] - a[0], c[1] - a[1]), nx = (c[1] - a[1]) / l, nz = -(c[0] - a[0]) / l; for (const t of [.25, .75]) bench(a[0] + (c[0] - a[0]) * t + nx * -1.6, a[1] + (c[1] - a[1]) * t + nz * -1.6, y); }
  // the long curved canopy behind the pool
  for (let i = 2; i < ARC.length - 1; i++) { const a = ARC[i], c = ARC[i + 1], l = hypot(c[0] - a[0], c[1] - a[1]), y = atan2(a[1] - c[1], c[0] - a[0]), m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; for (const k of [-1.1, 1.1]) bx(l + .3, .28, .14, ...L(m, y, 0, 3.35, k), DARK, y); for (let u = -l / 2; u < l / 2; u += .5) bx(.09, .14, 2.9, ...L(m, y, u, 3.55, 0), '#4b5054', y); bx(.5, 3.3, .5, a[0], 1.65, a[1], RUST, y); post(...a, .4); if (i === ARC.length - 2) { bx(.5, 3.3, .5, c[0], 1.65, c[1], RUST, y); post(...c, .4); } }
  /* the lawn: four granite blocks */
  for (const [x, z, y] of [[139.8, 1123.6, .3], [145, 1121.8, 1.1], [152.6, 1124, .5], [155.5, 1128, .9]]) { bx(1.7, .55, 1.2, x, .27, z, '#a7a59f', y); post(x, z, .9); }
  /* "Ghost Train": rusted steel screens cut like an old engine */
  for (const [x, z, w, k] of [[117.6, 1110.5, 5, 1], [119.6, 1120.5, 4.2, -1]]) { const o = [x, z], y = A + PI / 2, b = (W, h, u, v, t = 0, d = .16) => { const g = new THREE.BoxGeometry(W, h, d).rotateZ(t).rotateY(y); g.translate(...L(o, y, u, v, 0)); bits.push(piece(g, RUST)); }; for (const u of [-w / 2, w / 2]) b(.3, 3.9, u, 1.95, 0, .3); b(w, .28, 0, 3.8); b(w, .5, 0, .3); for (let i = 0; i < 11; i++) b(.07, 3.2, -w / 2 + (i + .5) * w / 11, 2, (rnd(i * 5.3 + x) - .5) * .45); b(w * 1.02, .22, 0, 2.7, .28 * k); b(w * .95, .14, 0, 1.5, -.12 * k); for (const [u, r] of [[-1.2, .62], [1, .85]]) { const g = new THREE.TorusGeometry(r, .08, 5, 16).rotateY(y); g.translate(...L(o, y, u, 1.3, 0)); bits.push(piece(g, RUST)); } solid([x + sin(y) * 0 + cos(y) * -w / 2, z - sin(y) * -w / 2], [x + cos(y) * w / 2, z - sin(y) * w / 2], 3.9); }
  /* the old signal bridge by the library door */
  { const o = [99.6, 1063], y = A + PI / 2 - .2; bx(.3, 6, .3, 99.6, 3, 1063, DARK, y); post(99.6, 1063, .35); for (const Y of [4.9, 5.7]) bx(4.2, .14, .5, ...L(o, y, .7, Y, 0), DARK, y); for (let i = 0; i < 6; i++) bx(.1, .8, .45, ...L(o, y, -1.3 + i * .8, 5.3, 0), DARK, y); bx(2.2, .42, .12, ...L(o, y, 1.6, 4.45, 0), '#2d3134', y); }
  /* hedge along Commuter Drive, stone tree beds, bins, bollards and tall lights */
  for (let i = 0; i < 12; i++) { const t = i / 11, x = 95.6 + 7 * t, z = 1070 + 25 * t; bx(2.4, 1.5 + rnd(i) * .5, 2.6, x, .8, z, i % 2 ? '#3a5a26' : '#446a2b', A + rnd(i * 3) * .3); } solid([95.6, 1069], [102.8, 1096], 1.6); for (let i = 0; i < 9; i++) { const t = i / 8; bx(2.5, .9 + rnd(i) * .3, 1.7, 131 + 20 * t, .45, 1149.5 + 11 * t - 3 * sin(t * PI) + 3, i % 2 ? '#3f6128' : '#4b702e', -.45); }
  for (const [x, z, w, d] of [[181, 1076.5, 3, 19], [186, 1123.5, 3, 28]]) { const o = [x, z], y = A; bx(w, .12, d, x, .1, z, '#5d4632', y); for (const k of [-1, 1]) { bx(.3, .4, d + .3, ...L(o, y, k * w / 2, .2, 0), STONE, y); bx(w, .4, .3, ...L(o, y, 0, .2, k * d / 2), STONE, y); } for (let i = 0; i < d / 2.2; i++) bx(.9, .5, .9, ...L(o, y, (rnd(i + x) - .5) * 1.4, .35, -d / 2 + 1.2 + i * 2.2), i % 3 ? '#4d6b2e' : '#6f7d38', i); }
  for (const [x, z] of [[178.4, 1088.8], [174.6, 1062], [129.5, 1068.5], [118, 1135]]) { const g = new THREE.CylinderGeometry(.32, .3, .95, 10); g.translate(x, .48, z); bits.push(piece(g, '#25324d')); post(x, z, .35); }
  for (let i = 0; i < 6; i++) { const x = 92.6 + i * 1.7, z = 1058.5 + i * .4; bx(.18, 1, .18, x, .5, z, DARK, 0); post(x, z, .12); }
  for (const [x, z] of [[177.4, 1092], [173.5, 1067], [127, 1066], [178, 1131], [122, 1127]]) { bx(.2, 9, .2, x, 4.5, z, DARK); for (const k of [-.45, .45]) bx(.6, .35, .4, x + k, 9.1, z, '#30353a', A, .0); bx(.3, .45, .3, x, 4.4, z, '#ffe9c4', 0, .7); post(x, z, .2); }
  /* the little play corner on red rubber */
  for (const [x, z, y] of [[116.5, 1088, .4], [116.8, 1094.5, -.5], [119.5, 1086.5, 1.2]]) { for (const k of [-.45, .45]) { const g = new THREE.TorusGeometry(1.25, .06, 5, 14, PI).rotateY(y); g.translate(x + sin(y) * k, 0, z + cos(y) * k); bits.push(piece(g, '#c9ccc9')); } for (let i = 1; i < 7; i++) { const t = i * PI / 7; bx(.05, .05, .9, x + cos(y) * cos(t) * 1.25, sin(t) * 1.25, z - sin(y) * cos(t) * 1.25, '#c9ccc9', y); } }
  /* white gable ends on the apartments across the road */
  for (const b of blds) if (APTS.includes(b.i)) { const o = b.b, y = atan2(-o.z, o.x); for (const s of [-1, 1]) for (const u of [-19, 0, 19]) { const V = s * (o.hv + .98), sh = new THREE.Shape([new THREE.Vector2(-4.3, 0), new THREE.Vector2(4.3, 0), new THREE.Vector2(0, 3.05)]), g = new THREE.ShapeGeometry(sh); if (s < 0) g.rotateY(PI); g.rotateY(y); g.translate(...L([o.cx, o.cz], y, u, b.h - .35, V)); bits.push(piece(g, '#cfc6b2')); bx(8.9, .3, .3, ...L([o.cx, o.cz], y, u, b.h - .4, V), '#e8e6df', y); for (let f = 1; f < 4; f++) { bx(8.6, .24, 2.6, ...L([o.cx, o.cz], y, u, f * 3.05, V - s * 1.3), '#e8e6df', y); bx(8.5, .95, .06, ...L([o.cx, o.cz], y, u, f * 3.05 + .6, V), '#33393d', y); } for (const k of [-4.1, 4.1]) bx(.4, b.h - .4, .4, ...L([o.cx, o.cz], y, u + k, (b.h - .4) / 2, V - s * .2), '#e8e6df', y); } }
}
