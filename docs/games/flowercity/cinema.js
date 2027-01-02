// SilverCity at Trinity Common, from pictures of it (Tripadvisor, Apple Maps, 2026 listings): navy walls with stars and light lines, a round black canopy like a strip of film on two red columns, and the big silver letters with a star over them.
import * as THREE from '../../vendor/three/three.module.min.js';
import { pen, edges, mass } from './civic.js';
import { letters, line, glass } from './sheridan.js';
const { hypot, sin, cos, PI, max, min, round, atan2 } = Math;
export const isCinema = b => b.k === 4 && b.A > 7000 && hypot(b.c[0] - 4607, b.c[1] + 5247) < 30;
export const cinemaH = 11.9;
const HV = "900 {}px 'Arial Black','Helvetica Neue',Arial,sans-serif";
export function cinema(b, bits, piece) {
  const H = cinemaH, NAVY = '#24376b', DEEP = '#1c2b56', LT = '#7f9bd0', P = pen(bits, piece), G = pen(bits, piece, .55), W = pen(bits, piece, .3), put = (g, c, e = .11) => bits.push(piece(g, c, e));
  mass(bits, piece, b.p, 0, H, NAVY); mass(bits, piece, b.p, H, H + .35, '#c3c8d2');
  const D = line([4620.6, -5206.2], [4643.7, -5225.7]), M = D.at(D.l / 2), fx = D.nx, fz = D.nz;
  // a star of thin strips flat on a wall
  const star = (e, u, y, r, c, fill, Q = W, off = .14) => { if (fill) { for (let j = -8; j < 8; j++) { const v = (j + .5) / 8, w = v > .3 ? (1 - v) * .32 : v > .05 ? (v > .18 ? 1 : .8) * .95 * (1 - (v - .05) * .4) * (v > .3 ? 0 : 1) : v > -.25 ? .42 : .5 - (v + .25) * -.25; if (v < -.45) { const s = min(.26, (v + 1) * .5); for (const k of [-1, 1]) Q.quad(e.at(u + k * (.32 - (v + .45) * .5) * r - s * r * .5), e.at(u + k * (.32 - (v + .45) * .5) * r + s * r * .5), y + v * r, y + (v + .13) * r, e.nx, e.nz, off, c); } else Q.quad(e.at(u - w * r), e.at(u + w * r), y + v * r, y + (v + .13) * r, e.nx, e.nz, off, c); } return; } };
  // slanting light lines, made of short steps
  const ray = (e, u0, y0, u1, y1) => { const n = max(6, round(hypot(u1 - u0, y1 - y0) / .5)); for (let i = 0; i < n; i++) { const t = i / n, a = u0 + (u1 - u0) * t, z = u0 + (u1 - u0) * (t + 1 / n), y = y0 + (y1 - y0) * t; P.quad(e.at(min(a, z)), e.at(max(a, z) + .12), y - .06, y + .06 + abs1(y1 - y0) / n, e.nx, e.nz, .1, LT); } }, abs1 = Math.abs;
  let k = 0; for (const e of edges(b.p)) { P.quad(e.a, e.b, 0, 1, e.nx, e.nz, .1, '#8d9099'); for (let u = 1.5; u < e.l; u += 1.5) P.quad(e.at(u), e.at(u + .05), 1, H, e.nx, e.nz, .06, DEEP); P.quad(e.a, e.b, H - .5, H + .35, e.nx, e.nz, .1, '#aab4c8');
    const front = e.nx * fx + e.nz * fz > .4, m = e.at(e.l / 2); if (!front || e.l < 7 || hypot(m[0] - M[0], m[1] - M[1]) < 6) continue; k++; const L = e.l; ray(e, .6, 2 + k % 3, L * .55, H - 1); ray(e, L * .2, H - 1, L - .8, 3); ray(e, L * .5, 1.6, L - 1, H - 2.4); for (let i = 0; i < L / 3.2; i++) star(e, 1.6 + (i * 5.3 + k * 2.1) % (L - 3.2), 3.2 + (i * 3.7 + k) % (H - 5.4), i % 3 ? .55 : 1.05, i % 3 ? '#c9d6f0' : '#eef3fc', 1); }
  // the doors: a wall of glass squares with a red frame round the doors
  glass(P, D, 1, D.l - 1, .2, 7.4, .12, '#1d2c4b', '#8f9bb4', 1.4, 1.2); G.quad(D.at(6), D.at(D.l - 6), 3.6, 5, D.nx, D.nz, .22, '#eef1f6'); letters(P, 'SCENE   ·   ULTRAAVX', HV, D, 9, 4, .62, .27, '#27313f'); for (const [u0, u1, y0, y1] of [[5, 25, 2.75, 3.4], [5, 5.6, 0, 3], [24.6, 25.2, 0, 3], [11.6, 12, 0, 3], [18.2, 18.6, 0, 3]]) P.quad(D.at(u0), D.at(u1), y0, y1, D.nx, D.nz, .34, '#c5202f'); for (let u = 6; u < 24.4; u += 1.05) W.quad(D.at(u), D.at(u + .92), .1, 2.6, D.nx, D.nz, .24, '#b9cbd6');
  // the canopy: a slice of a big circle, out over the drive
  const R = 21, back = 13.2, C = [M[0] - fx * back, M[1] - fz * back], A = 1.02, pt = (a, r) => [C[0] + (fx * cos(a) + D.ux * sin(a)) * r, C[1] + (fz * cos(a) + D.uz * sin(a)) * r], arc = (a0, a1, r, n = 20) => Array.from({ length: n + 1 }, (_, i) => pt(a0 + (a1 - a0) * i / n, r));
  const slab = (a0, a1, r, y0, y1, c, n) => mass(bits, piece, [...arc(a0, a1, r, n), pt(a1, 11), pt(a0, 11)], y0, y1, c); slab(-A * .72, A * .72, R, 7.4, 10, '#2c2c2f', 22); slab(-A * .7, A * .7, R + .35, 9.7, 10.2, '#6f7278', 22); slab(-A * .7, A * .7, R + .3, 7.3, 7.6, '#6f7278', 22);
  for (const s of [-1, 1]) { const a0 = s > 0 ? A * .5 : -A * .98, a1 = s > 0 ? A * .98 : -A * .5; slab(a0, a1, R - .6, 6.7, 9.1, '#19191b', 10); for (let i = 0; i < 16; i++) { const a = a0 + (a1 - a0) * (i + .5) / 16, d = .36 / R, p = pt(a - d, R - .5), q = pt(a + d, R - .5), n = [fx * cos(a) + D.ux * sin(a), fz * cos(a) + D.uz * sin(a)]; for (const y of [6.95, 8.45]) G.quad(p, q, y, y + .42, n[0], n[1], .06, '#f0dfa6'); }
    const q = pt(s * A * .62, R - 2.6); put(new THREE.CylinderGeometry(1.05, 1.05, 7.2, 18).translate(q[0], 3.6, q[1]), '#c3212e', .14); put(new THREE.CylinderGeometry(1.35, 1.35, .5, 18).translate(q[0], .25, q[1]), '#9a9b9e'); }
  const E = r => ({ l: 2 * A * r, nx: fx, nz: fz, at: u => pt((u - A * r) / r, r) }), e0 = E(R + .3), mid = A * (R + .3), words = (Q, t, y, h, c, off, want) => { const probe = { quad() {} }, w = letters(probe, t, HV, e0, 0, y, h, off, c); letters(Q, t, HV, e0, mid - w / 2, y, h, off, c); return w; };
  words(G, 'CINEPLEX', 8.1, 1, '#f4f4f1', .1); const w = words(G, 'SILVERCITY', 10.7, 2.9, '#dfe5ee', .3); { const e1 = E(R - .1); letters(P, 'SILVERCITY', HV, e1, A * (R - .1) - w / 2, 10.7, 2.9, 0, '#596273'); }
  // the frame that holds the letters, the lights along the top, and the big star
  for (let i = 0; i <= 12; i++) { const a = (i / 6 - 1) * w / 2 / R, p = pt(a, R - .7); put(new THREE.CylinderGeometry(.07, .07, 4.4, 6).translate(p[0], 12.2, p[1]), '#a9afb9'); const q = pt(a, R + .1); if (i % 2 === 0) put(new THREE.OctahedronGeometry(.42).translate(q[0], 14.3 + .9 * cos(a * 4), q[1]), '#eef3ff', .6); }
  const o = pt(0, R - .2), ry = atan2(fx, fz); for (let i = 0; i < 10; i++) { const f = j => { const a = j * PI / 5 + PI / 2, r = j % 2 ? 1.15 : 2.7; return [cos(a) * r, sin(a) * r]; }, p = f(i), q = f(i + 1), l = hypot(q[0] - p[0], q[1] - p[1]); put(new THREE.BoxGeometry(l, .2, .2).rotateZ(atan2(q[1] - p[1], q[0] - p[0])).translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0).rotateY(ry).translate(o[0], 15.2, o[1]), '#e6ecf8', .6); }
  P.end(); G.end(); W.end(); b.front = 1;
}
