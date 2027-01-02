// Gas stations: solid pavement under every canopy, pumps on concrete islands, and the brand's colour round the canopy's edge.
import * as THREE from '../../vendor/three/three.module.min.js';
const { abs, hypot, atan2, max, min, round, floor } = Math;
const Q = [[-158, 2278], [1746, -120], [-599, -2515], [-2503, -91]];
export const homeSquare = (x, z) => { let s = 0; for (let i = 0; i < 4; i++) { const a = Q[i], b = Q[(i + 1) % 4], c = (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]); if (s && c * s < 0) return false; s = c; } return true; };
// [canopy edge, stripe, pump]
const BR = [[/petro-?canada|petro-pass/i, '#c8242b', '#f2f0ea', '#c8242b'], [/shell/i, '#f3c316', '#cf2a27', '#e9e6df'], [/esso/i, '#eef0f2', '#1c4e9d', '#d22c31'], [/husky/i, '#1d3f7c', '#d9372f', '#e9e6df'], [/circle k/i, '#d0312d', '#f08a24', '#e9e6df'], [/mobil/i, '#eef0f2', '#22509c', '#d22c31'], [/pioneer/i, '#1f7a46', '#f2c230', '#e9e6df'], [/canadian tire/i, '#d22c31', '#f2f0ea', '#d22c31'], [/ultramar/i, '#1f4a94', '#f2c230', '#1f4a94'], [/7-eleven/i, '#f2f0ea', '#ea6b25', '#1b7a4a'], [/costco/i, '#d22c31', '#23569c', '#e9e6df']];
const look = n => BR.find(b => b[0].test(n)) || [0, '#e4e2dc', '#58636b', '#dcdad3'];
export function gasPad(F, o, C, e = 5) { const p = (u, v) => [o.cx + o.x * u - o.z * v, o.cz + o.z * u + o.x * v], a = o.hu + e, b = o.hv + e; F.road.quad(p(-a, -b), p(a, -b), p(a, b), p(-a, b), C); }
export function gasBand(name, p, y, bits, piece) {
  const L = look(name); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < .5) continue; const r = -atan2(b[1] - a[1], b[0] - a[0]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2;
    bits.push(piece(new THREE.BoxGeometry(l + .14, .5, .14).rotateY(r).translate(x, y - .12, z), L[1], .1)); bits.push(piece(new THREE.BoxGeometry(l + .17, .16, .17).rotateY(r).translate(x, y - .43, z), L[2], .1)); }
}
export function gasPumps(name, o, bits, piece, hit, free) {
  const L = look(name), r = -atan2(o.z, o.x), n = max(1, min(4, round(o.hu * 2 / 7.5))), rows = o.hv > 6.5 ? 2 : 1, s = o.hu * 2 / n;
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const u = (i + .5) * s - o.hu, v = rows > 1 ? (j ? 1 : -1) * o.hv * .45 : 0, x = o.cx + o.x * u - o.z * v, z = o.cz + o.z * u + o.x * v; if (!free(x, z)) continue; const put = (w, h, d, a, y, c, b = 0) => bits.push(piece(new THREE.BoxGeometry(w, h, d).translate(a, y, b).rotateY(r).translate(x, 0, z), c));
    put(3, .16, 1.15, 0, .08, '#b8b4a8'); put(.95, 1.5, .55, 0, .9, '#d9d7d0'); put(.99, .42, .59, 0, 1.76, L[3]); for (const k of [-1, 1]) { put(.5, .34, .03, 0, 1.3, '#1d2429', k * .29); put(.09, .3, .1, .36, 1.05, '#1b1c1e', k * .32); put(.16, .95, .16, k * 1.3, .55, '#e0b21c'); } hit(x, z); }
}
// a station the city map marks without drawing its canopy
export function gasRoof(name, o, bits, piece) {
  const p = (u, v) => [o.cx + o.x * u - o.z * v, o.cz + o.z * u + o.x * v], r = -atan2(o.z, o.x), P = [p(-o.hu, -o.hv), p(o.hu, -o.hv), p(o.hu, o.hv), p(-o.hu, o.hv)]; bits.push(piece(new THREE.BoxGeometry(o.hu * 2, .6, o.hv * 2).rotateY(r).translate(o.cx, 4.7, o.cz), '#e9e7e0')); gasBand(name, P, 4.8, bits, piece);
  for (const s of [-.55, .55]) { const q = p(o.hu * s, 0); bits.push(piece(new THREE.BoxGeometry(.34, 4.5, .34).rotateY(r).translate(q[0], 2.25, q[1]), '#d5d3cc')); }
}
