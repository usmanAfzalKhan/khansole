import * as THREE from '../../vendor/three/three.module.min.js';
// The new blocks at Wanless Drive and Veterans Drive, from May and June 2026 street pictures: [x, z, floors].
// Four floors: stacked homes with red or dark brick, tan panels, a flat roof and dark balconies on posts. Three floors: rows with a square brick bay on every home.
export const STACKS = [
  [-2390, -283, 4], [-2431, -277, 4], [-2357, -323, 4], [-2361, -367, 4], [-2394, -389, 4], [-2428, -395, 4], [-2484, -317, 4], [-2301, -401, 4], [-2251, -357, 4],
  [-2348, -412, 3], [-2379, -437, 3], [-2417, -468, 3]
];
export const stackOf = (x, z) => { if (x < -2520 || x > -2200 || z < -520 || z > -220) return 0; for (const s of STACKS) if (Math.hypot(s[0] - x, s[1] - z) < 7) return s[2]; return 0; };
const inside = (x, z, P) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) r = !r; } return r; };
const lid = (W, P, y, c, S) => { for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(P.map(p => new THREE.Vector2(p[0], p[1])), [])) W.face([P[a], P[b], P[d]].map(p => [p[0], y, p[1]]), c, S); };
// a box standing out from a wall: from u to v along it, d deep
function box(W, a, ux, uz, u, v, d, y0, y1, S, top) {
  const nx = uz, nz = -ux, at = (s, o) => [a[0] + ux * s + nx * o, a[1] + uz * s + nz * o], A = at(u, 0), B = at(v, 0), C = at(v, d), D = at(u, d);
  W.wall(D, C, y0, y1, 6, S); W.wall(A, D, y0, y1, 6, S); W.wall(C, B, y0, y1, 6, S); if (top) W.face([A, B, C, D].map(p => [p[0], y1, p[1]]), 10, S);
}
export function stackWalls(W, b) {
  const P = b.p, H = b.h, k0 = Math.floor(b.sd * 64), four = b.stk === 4; let run = 0, nth = 0;
  P.forEach((a, i) => {
    const q = P[(i + 1) % P.length], L = Math.hypot(q[0] - a[0], q[1] - a[1]); if (L < .05) return; const ux = (q[0] - a[0]) / L, uz = (q[1] - a[1]) / L, pal = (Math.floor(run / 12) + k0) % 3; run += L;
    if (four) {
      const par = i % 2, m = Math.max(Math.floor(L / 4), 1), w = L / m; W.wall(a, q, 0, H, 6, [b.sd, H, 1 + pal * 2 + par, 7]);
      W.ex = true; for (let j = 0; j < m; j++) { if ((j + par) % 2 || w < 2.7) continue; const u = (j + .5) * w; if (inside(a[0] + ux * u + uz * 2.2, a[1] + uz * u - ux * 2.2, P)) continue; const s = [b.sd, H, 1, 10], e = Math.min(w * .46, 1.9); box(W, a, ux, uz, u - e, u + e, 1.3, 3.02, 4.15, s); for (const o of [u - e, u + e - .36]) box(W, a, ux, uz, o, o + .36, 1.3, 0, 3.02, s); } W.ex = false;
    } else if (b.ln?.has(i)) W.wall(a, q, 0, H, 1.2, [b.sd % 2, H, b.ln.get(i), 0]);
    else { const n = b.rl?.get(i)?.[0] === 1.3 ? b.rl.get(i)[1] : !b.rl && i === b.fr ? b.un : 0; if (!n) { W.wall(a, q, 0, H, 6, [b.sd, H, 1 + pal * 2, 11]); return; }
      const ul = L / n; if (ul < 4.6) { /* the front already steps in and out here: brick bay, then a door, and so on */ W.wall(a, q, 0, H, 6, nth++ % 2 ? [b.sd, H, n, 8] : [b.sd, H, 1 + pal * 2, 9]); return; } W.wall(a, q, 0, H, 6, [b.sd, H, n, 8]); for (let j = 0; j < n; j++) box(W, a, ux, uz, (j + .03) * ul, (j + .5) * ul, .85, 0, H + .3, [b.sd, H + .3, 1 + (Math.floor(run / 6 + j) + k0) % 3 * 2, 9], true); }
  });
  lid(W, P, H - .45, 9, [b.sd, H, 1, 0]); b.top = H;
}
