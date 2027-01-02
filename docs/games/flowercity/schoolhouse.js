// Peel schools as Street View shows them: a dark band along the roof, a tall gym with blank walls, plant on the roof, and a glazed entrance with the name over it.
// Older ones (Mayfield, Chinguacousy, Brampton Centennial) are brown brick; newer ones (Harold M. Brathwaite, Castlebrooke) are striped block with red brick corners.
import * as THREE from '../../vendor/three/three.module.min.js';
import { pen, edges, mass } from './civic.js';
import { segDist } from './world.js';
const { sin, cos, PI, hypot, min, max, floor, atan2, round } = Math;
const pip = (x, z, p) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
const NEW = /brathwaite|castlebrooke|sandalwood|arbour|lincoln|augustine|roch|ambrozic|suzuki|augustine|d'youville|campion|augustine|jean/i;
export function school(b, bits, piece, roads, home) {
  const p = b.p, H = b.h, E = edges(p), o = b.b, neu = NEW.test(b.name) || !b.name && b.sd * 31 % 1 > .5, high = b.A > 3500, band = neu ? '#5b5f62' : '#4a3d33', stone = neu ? '#c9b698' : '#8f8472', brick = neu ? '#94553f' : '#7a5642', P = pen(bits, piece), put = (g, x, y, z, c, e = .11) => { g.deleteAttribute('uv'); bits.push(piece(g.translate(x, y, z), c, e)); };
  const D = (x, z) => { let m = 1e9; for (const e of E) m = min(m, segDist(x, z, e.a, e.b)[0]); return m; }, at = (u, v) => [o.cx + o.x * u - o.z * v, o.cz + o.z * u + o.x * v], r1 = -atan2(o.z, o.x);
  mass(bits, piece, p, H - .05, H + .4, band);
  for (const e of E) { P.quad(e.a, e.b, H - .75, H + .4, e.nx, e.nz, .09, band); if (e.l > 3) P.quad(e.a, e.b, 0, .45, e.nx, e.nz, .05, '#8b867c'); if (high && neu && e.l > 14) for (const u of [1.1, e.l - 1.1]) P.quad(e.at(u - 1.1), e.at(u + 1.1), .45, H - .75, e.nx, e.nz, .07, brick); if (high && !neu && e.l > 10) for (let u = 5; u < e.l - 2; u += 9.6) P.quad(e.at(u - .45), e.at(u + .45), .45, H - .75, e.nx, e.nz, .16, stone); }
  // the gym goes where the building is widest
  let best = [0]; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const q = at(o.hu * i / 10, o.hv * j / 10); if (pip(q[0], q[1], p)) { const d = D(...q); if (d > best[0]) best = [d, q]; } }
  if (b.A > 900 && best[0] > 6.5) { const s = min(best[0] * 1.36, high ? 28 : 17), h = high ? 4 : 2.8, [x, z] = best[1], B = (w, hh, d, y, c) => put(new THREE.BoxGeometry(w, hh, d).rotateY(r1), x, y, z, c); B(s, h, s, H + h / 2, brick); B(s + .16, .7, s + .16, H + h - .2, band); for (const k of [-.3, 0, .3]) { B(.7, h - .7, s + .1, H + h / 2 - .3, brick); break; } }
  for (let i = 0, n = min(7, round(b.A / 900)), t = 0; i < n && t < 40; t++) { const f = q => (b.sd * (91.7 + t * 13.3) * q) % 1, q = at((f(1) * 2 - 1) * o.hu * .85, (f(3.7) * 2 - 1) * o.hv * .85); if (!pip(q[0], q[1], p) || D(...q) < 3 || best[1] && hypot(q[0] - best[1][0], q[1] - best[1][1]) < best[0] * 1.05 + 2) continue; put(new THREE.BoxGeometry(2.6, 1.3, 1.8).rotateY(r1), q[0], H + 1.05, q[1], '#a9adae'); i++; }
  if (home || !b.name) { P.end(); return; }
  let road = [o.cx, o.cz + 99], bd = 1e9; for (const { r, p: q } of roads) if (r.c < 7) for (let i = 1; i < q.length; i++) { const e = segDist(b.c[0], b.c[1], q[i - 1], q[i]); if (e[0] < bd) { bd = e[0]; road = [e[1], e[2]]; } }
  const dx = (road[0] - b.c[0]) / (bd || 1), dz = (road[1] - b.c[1]) / (bd || 1), F = E.reduce((a, e) => { const m = e.at(e.l / 2), s = (e.nx * dx + e.nz * dz) * 22 + min(e.l, 24) + ((m[0] - b.c[0]) * dx + (m[1] - b.c[1]) * dz) * .35 - (e.l < 9 ? 40 : 0) - (pip(m[0] + e.nx * 9, m[1] + e.nz * 9, p) ? 50 : 0); return s > a[0] ? [s, e] : a; }, [-1e9, E[0]])[1];
  const ry = atan2(F.nx, F.nz), M = F.at(F.l / 2), w = min(F.l * .7, high ? 13 : 9), top = H + (high ? 1.6 : 1), Q = (W, hh, d, s, y, k, c, e) => put(new THREE.BoxGeometry(W, hh, d).rotateY(ry), M[0] + F.nx * k + F.ux * s, y, M[1] + F.nz * k + F.uz * s, c, e);
  Q(w + 1.6, top, 1.6, 0, top / 2, .3, brick); Q(w, top - 1.9, .1, 0, (top - 1.9) / 2, 1.14, '#54707f', .12); for (let i = 0; i <= 6; i++) Q(.1, top - 1.9, .08, (i / 6 - .5) * w, (top - 1.9) / 2, 1.22, '#d3d5d3'); for (const y of [2.5, min(4.6, top - 2)]) Q(w, .1, .08, 0, y, 1.22, '#d3d5d3'); Q(w + 1.8, .3, 1.9, 0, top + .1, .35, band); Q(w * .7, .22, 3, 0, 2.85, 2.6, '#7d2430'); for (const s of [-1, 1]) Q(.16, 2.8, .16, s * w * .33, 1.4, 3.9, '#8b8f90'); Q(w * .7, .06, 3.4, 0, .04, 2.7, '#a5a096');
  const sw = min(w + 1.2, 13); b.sign = { x: M[0] + F.nx * 1.16, y: top - .92, z: M[1] + F.nz * 1.16, a: ry, w: sw, bg: neu ? '#24364f' : '#33403a', fg: '#f4f1e6' }; b.front = 1;
  const fx = M[0] + F.nx * 13 + F.ux * (w * .5 + 4), fz = M[1] + F.nz * 13 + F.uz * (w * .5 + 4); if (!pip(fx, fz, p)) { put(new THREE.CylinderGeometry(.06, .09, 9, 6), fx, 4.5, fz, '#c9cccd'); for (const [x, ww, c] of [[.3, .48, '#c8102e'], [1.02, .96, '#f2f1ec'], [1.74, .48, '#c8102e']]) put(new THREE.BoxGeometry(ww, .95, .04).translate(x, 0, 0).rotateY(ry), fx, 8.3, fz, c); put(new THREE.BoxGeometry(.4, .44, .07).translate(1.02, 0, 0).rotateY(ry), fx, 8.3, fz, '#c8102e'); }
  P.end();
}
