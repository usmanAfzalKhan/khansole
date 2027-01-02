// The church at Fairhill and Creditview, shaped after Street View: a stone front with a steeple towards the corner,
// tall windows and a timber entrance on the Fairhill side, and a lower wing at the back.
import * as THREE from '../../vendor/three/three.module.min.js';
const { hypot, max, min, floor } = Math;
export const CHURCH = 72;
// each part: middle of its front end, direction, length, half width, eaves, ridge
const PARTS = [
  { o: [-144.2, 420.65], d: [.794, .608], L: 4.2, w: 5.7, e: 8.2, r: 12.4 },
  { o: [-140.9, 423.2], d: [.794, .608], L: 24, w: 11.3, e: 4.2, r: 12.36 },
  { o: [-100.7, 421.9], d: [-.925, .38], L: 22.5, w: 8.3, e: 4.15, r: 7.8 },
  { o: [-133.1, 465.2], d: [.154, -.988], L: 26, w: 8.3, e: 4.15, r: 7.7 },
];
const at = (p, t, s) => [p.o[0] + p.d[0] * t - p.d[1] * s, p.o[1] + p.d[1] * t + p.d[0] * s];
// roof faces, drawn with the same shingles as the houses
export function churchRoof(face) {
  PARTS.forEach((p, i) => { const g = .6, k = (p.r - p.e) / p.w, q = (t, s, y) => { const c = at(p, t, s); return [c[0], y, c[1]]; }, a = i === 1 ? .1 : -g, b = p.L + (i ? g : .2); for (const s of [-1, 1]) face([q(a, s * (p.w + g), p.e - g * k), q(b, s * (p.w + g), p.e - g * k), q(b, 0, p.r), q(a, 0, p.r)]); });
}
export function churchParts(b, piece, rnd) {
  const out = [], CREAM = '#cfc3a6', STONE = ['#8f8676', '#7d7466', '#a09682', '#6f675b', '#958a74', '#87796a'], WOOD = '#6e4a2d', GLASS = '#2c3a44', WHITE = '#e9e7df';
  const tri = (P, hex) => { const g = new THREE.BufferGeometry(), v = []; for (let i = 1; i + 1 < P.length; i++) v.push(...P[0], ...P[i], ...P[i + 1]); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); g.computeVertexNormals(); out.push(piece(g, hex)); };
  // a flat wall drawn on: a and b on the ground, n points outside, shapes are lists of [along, height]
  const wall = (a, c) => { const l = hypot(c[0] - a[0], c[1] - a[1]), ux = (c[0] - a[0]) / l, uz = (c[1] - a[1]) / l, nx = uz, nz = -ux; const put = (S, hex, o = 0) => { const P = S.map(([u, y]) => [a[0] + ux * u + nx * o, y, a[1] + uz * u + nz * o]); let A = 0; S.forEach(([x, y], i) => { const [X, Y] = S[(i + 1) % S.length]; A += x * Y - X * y; }); tri(A < 0 ? P : P.reverse(), hex); }; return { l, put, box: (u0, u1, y0, y1, hex, o) => put([[u0, y0], [u1, y0], [u1, y1], [u0, y1]], hex, o) }; };
  const stones = (W, u0, u1, y0, top, o) => { for (let y = y0, r = 0; ; y += .42, r++) { let any = false; for (let u = u0 - (r % 2) * .4; u < u1; u += .85) { const m = max(u, u0), n = min(u + .85, u1); if (n - m < .05) continue; const h = min(top(m), top(n)); if (h <= y) continue; any = true; W.box(m, n, y, min(y + .42, h), STONE[floor(rnd(u * 7.1 + r * 3.7 + u0) * STONE.length)], o); } if (!any || y > 14) break; } };
  const P = b.p, n = P.length;
  // cream walls with a stone foot all the way round
  P.forEach((a, i) => { const W = wall(a, P[(i + 1) % n]); if (W.l < .05) return; W.box(0, W.l, 0, 3.8, CREAM); stones(W, 0, W.l, 0, () => .95, .04); });
  // gable ends
  PARTS.forEach((p, i) => { const l = at(p, 0, p.w), r = at(p, 0, -p.w), W = wall(r, l), top = u => p.r - Math.abs(u - p.w) * (p.r - p.e) / p.w - .05; const out1 = (l[1] - r[1]) * -p.d[0] + -(l[0] - r[0]) * -p.d[1] > 0, F = out1 ? W : wall(l, r), base = i ? 3.9 : 0; F.put([[0, base], [2 * p.w, base], [2 * p.w, p.e], [p.w, p.r - .05], [0, p.e]], CREAM, 0); if (!i) { for (const s of [0, 1]) { const A = at(p, 0, s ? p.w : -p.w), B = at(p, p.L, s ? p.w : -p.w), S1 = wall(s ? A : B, s ? B : A); S1.box(0, S1.l, 0, p.e, CREAM); const S2 = wall(s ? B : A, s ? A : B); S2.box(0, S2.l, 0, p.e, CREAM); } stones(F, 0, 2 * p.w, 0, top, .05); F.box(p.w - .34, p.w + .34, 2, 9.6, '#3f3a34', .09); F.box(p.w - 1.9, p.w + 1.9, 7, 7.6, '#3f3a34', .09); F.box(p.w - .16, p.w + .16, 2.1, 9.5, WHITE, .13); F.box(p.w - 1.75, p.w + 1.75, 7.16, 7.46, WHITE, .13); }
    const e2 = at(p, p.L, p.w), e3 = at(p, p.L, -p.w), E = out1 ? wall(e2, e3) : wall(e3, e2); if (i) E.put([[0, 3.9], [2 * p.w, 3.9], [2 * p.w, p.e], [p.w, p.r - .05], [0, p.e]], CREAM); });
  // tall windows of the hall, facing Fairhill
  const near = (x, z) => P.reduce((q, a, i) => { const d = hypot(a[0] - x, a[1] - z); return d < q[0] ? [d, i] : q; }, [1e9, 0])[1];
  { const i = near(-133.1, 415.1), W = wall(P[i], P[(i + 1) % n]), s = W.l / 3; for (let k = 0; k < 3; k++) { const u = s * (k + .5); W.box(u - 1.25, u + 1.25, .9, 3.95, WHITE, .06); for (const v of [-1, 1]) W.box(u + v * .58 - .5, u + v * .58 + .5, 1, 3.85, GLASS, .09); W.box(u - 1.2, u + 1.2, 3, 3.08, WHITE, .11); } }
  // glass doors under a timber gable
  { const i = n - 1, a = P[i], c = P[0], W = wall(a, c), m = W.l / 2; W.box(m - 3.6, m + 3.6, 0, 3.3, WHITE, .06); for (let k = 0; k < 6; k++) for (const [y0, y1] of [[.1, 2.25], [2.35, 3.2]]) W.box(m - 3.5 + k * 1.17, m - 3.5 + k * 1.17 + 1.08, y0, y1, GLASS, .09); W.put([[m - 4.4, 3.4], [m + 4.4, 3.4], [m, 5.9]], CREAM, .5); for (const s of [-1, 1]) { W.put([[m + s * 4.7, 3.3], [m, 6], [m, 5.55], [m + s * 4, 3.3]], WOOD, .56); W.box(m + s * 4.1 - .18, m + s * 4.1 + .18, 0, 3.5, WOOD, .5); W.put([[m, 4.2], [m + s * .25, 4.2], [m + s * 1.9, 4.75], [m + s * 1.7, 4.95]], WOOD, .56); } W.box(m - 4.4, m + 4.4, 3.3, 3.62, WOOD, .57); W.box(m - .14, m + .14, 3.5, 5.7, WOOD, .57); }
  // steeple
  { const p = PARTS[0], c = at(p, 2.6, 0), yaw = Math.atan2(p.d[0], p.d[1]), add = (g, y, hex) => out.push(piece(g.rotateY(yaw).translate(c[0], y, c[1]), hex)); add(new THREE.BoxGeometry(2.3, 2.2, 2.3), 12.5, WHITE); add(new THREE.BoxGeometry(2.7, .22, 2.7), 13.7, WHITE); add(new THREE.CylinderGeometry(.75, .95, 1.1, 8), 14.3, WHITE); add(new THREE.ConeGeometry(.82, 7.2, 8), 18.4, '#dfe2e2'); add(new THREE.BoxGeometry(.07, 1.1, .07), 22.4, WHITE); add(new THREE.BoxGeometry(.6, .07, .07), 22.6, WHITE); }
  return out;
}
