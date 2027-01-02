import * as THREE from '../../vendor/three/three.module.min.js';
// Where a street crosses a creek. Brampton's own way: a concrete wall with a post at each end and a blue steel rail on top (Maitland Street,
// Mountainash Road and Queen Street West, May-June 2026); a grey steel guard rail over a small pipe (Ingleborough Drive, August 2022).
// g: [1 wall with blue rail | 2 guard rail | 3 wall with grey rail, width of the paved strip beside the road (dm), line], the road is on the left.
export function creekWalls(list, dec, F, bits, piece, CONC, hit) {
  const box = (w, h, d, a, x, y, z, c) => bits.push(piece(new THREE.BoxGeometry(w, h, d).rotateY(a).translate(x, y, z), c));
  for (const [k, w, e] of list) {
    const p = dec(e), n = p.length; if (n < 2) continue;
    if (w && k !== 2) { const o = w / 20 + .1; F.curb.line(p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] + (b[1] - a[1]) / l * o, q[1] - (b[0] - a[0]) / l * o]; }), w / 10, CONC, false); }
    for (let i = 1; i < n; i++) {
      const [x0, z0] = p[i - 1], [x1, z1] = p[i], l = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0), x = (x0 + x1) / 2, z = (z0 + z1) / 2;
      if (k === 2) { box(.07, .34, l + .04, a, x, .58, z, '#a4a9ac'); if (i % 2) box(.13, .8, .13, a, x0, .38, z0, '#7d7a72'); }
      else { const c = k === 1 ? '#2c62ad' : '#9da3a7'; box(.34, .95, l + .06, a, x, .4, z, '#c2bcae'); box(.15, .15, l + .04, a, x, 1.12, z, c); box(.1, .24, .12, a, x0, .97, z0, c); }
      hit([x0, z0], [x1, z1], k === 2 ? .8 : 1.15);
    }
    if (k === 2) box(.13, .8, .13, 0, ...[p[n - 1][0], .38, p[n - 1][1]], '#7d7a72');
    else for (const [q, r] of [[p[0], p[1]], [p[n - 1], p[n - 2]]]) { const a = Math.atan2(r[0] - q[0], r[1] - q[1]); box(.6, 1.35, .8, a, q[0], .55, q[1], '#b9b2a2'); box(.74, .13, .94, a, q[0], 1.28, q[1], '#cbc5b7'); }
  }
}
