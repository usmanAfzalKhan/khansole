// The corner of Main and Queen, from Street View May 2026: the City Hall clock tower, Scotiabank's tall concrete columns, and TD's tan brick with narrow windows.
import * as THREE from '../../vendor/three/three.module.min.js';
const { sin, cos, PI, atan2, hypot, round } = Math, box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export function mainStreet(k, bits, piece) {
  const put = (g, c, e = .11) => { g.deleteAttribute('uv'); bits.push(piece(g, c, e)); };
  // a new face for a wall from a to b, above the shop sign. out: which way the street is
  const face = (a, b, top, fn) => { const l = hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, nx = -uz, nz = ux, yaw = atan2(nx, nz); fn(l, (w, h, d, u, y, off, c, e) => put(box(w, h, d).rotateY(yaw).translate(a[0] + ux * u + nx * off, y, a[1] + uz * u + nz * off), c, e)); };
  if (k === '5,0') {
    const X = 5326.4, Z = 77.3, R = -PI / 4, at = (g, y, c, e) => put(g.rotateY(R).translate(X, y, Z), c, e), W = 5.2, BR = '#8f4634', ST = '#d8cdb8';
    at(box(W, 33, W), 16.5, BR); at(box(W + .5, .5, W + .5), 26.2, ST); at(box(W + .7, .6, W + .7), 33.1, ST); at(new THREE.ConeGeometry(W * .8, 7.2, 4).rotateY(PI / 4), 37, '#3f4f50'); at(new THREE.CylinderGeometry(.05, .08, 1.8, 5), 41.2, '#3f4f50');
    for (let i = 0; i < 4; i++) { const r = g => g.rotateY(i * PI / 2); at(r(new THREE.CylinderGeometry(1.55, 1.55, .14, 24).rotateX(PI / 2).translate(0, 0, W / 2 + .05)), 29.7, '#3a3d40'); at(r(new THREE.CylinderGeometry(1.35, 1.35, .14, 24).rotateX(PI / 2).translate(0, 0, W / 2 + .1)), 29.7, '#f6f2e6', .5);
      at(r(box(.13, 1.05, .05).translate(0, .45, W / 2 + .2)), 29.7, '#1b1d20'); at(r(box(.15, .75, .05).translate(0, .32, 0).rotateZ(-1.9).translate(0, 0, W / 2 + .2)), 29.7, '#1b1d20');
      for (const y of [8, 15, 22]) at(r(box(1.5, 4.4, .12).translate(0, 0, W / 2 + .02)), y, '#26384e', .2); }
    for (const [a, b] of [[[5282.6, 29.5], [5267.7, 14.6]], [[5262.7, 15.1], [5256.5, 24.1]]]) face(a, b, 8.2, (l, q) => { const n = round(l / 3); q(l, 3.1, .3, l / 2, 6.1, .2, '#4a5157'); q(l + .5, 1.3, 1, l / 2, 7.9, .4, '#b9b0a1'); for (let i = 0; i <= n; i++) { const u = i * l / n; q(.95, 2.7, .9, u, 6.1, .35, '#b9b0a1'); q(.7, 3, .5, u, 1.5, .2, '#b9b0a1'); } });
  }
  if (k === '5,-1') for (const [a, b] of [[[5277.6, -3.6], [5294.6, 13.6]], [[5287.5, -15.8], [5277.6, -3.6]]]) face(a, b, 8, (l, q) => { const n = round(l / 3.4); q(l, 2.9, .3, l / 2, 6, .2, '#bfa67d'); q(l + .4, 1, .7, l / 2, 7.9, .3, '#333e46'); for (let i = 0; i < n; i++) q(1.15, 2.9, .12, (i + .5) * l / n, 6, .36, '#232a30'); });
}
