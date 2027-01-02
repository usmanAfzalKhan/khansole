// Soccer goals and lines, and basketball hoops, on the fields and courts all over the city (the fields themselves are from the map)
import * as THREE from '../../vendor/three/three.module.min.js';
const { sin, cos, PI, hypot, atan2, min } = Math, box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export function fields(a, F, bits, piece, K, b) {
  if (!b) return; const Q = (u, v) => [b.cx + b.x * u - b.z * v, b.cz + b.z * u + b.x * v];
  const put = (o, r, x, y, z, w, h, d, c) => { const g = box(w, h, d).translate(x, y, z).rotateY(r).translate(o[0], 0, o[1]); g.deleteAttribute('uv'); bits.push(piece(g, c, .11)); };
  if (/basketball/.test(a.sport)) { if (b.hu > 20 || b.hu < 4) return; const e2 = b.hu > 7.5 ? [-1, 1] : [-1]; for (const e of e2) { const o = Q(e * (b.hu - 1.3), 0), r = atan2(b.x * -e, b.z * -e); put(o, r, 0, 1.65, -1.15, .16, 3.3, .16, '#59636b'); put(o, r, 0, 3.2, -.7, .12, .12, 1, '#59636b'); put(o, r, 0, 3.45, -.32, 1.8, 1.05, .05, '#f1f3f3'); put(o, r, 0, 3.4, -.29, .6, .45, .02, '#d0402f'); const g = new THREE.TorusGeometry(.23, .025, 4, 14).rotateX(PI / 2).translate(o[0], 3.05, o[1]); g.deleteAttribute('uv'); bits.push(piece(g, '#e0562a', .11)); }
    F.mark.line([Q(-b.hu + .4, -b.hv + .4), Q(b.hu - .4, -b.hv + .4), Q(b.hu - .4, b.hv - .4), Q(-b.hu + .4, b.hv - .4), Q(-b.hu + .4, -b.hv + .4)], .12, K.WHITE, false); return; }
  if (b.hu < 16 || b.hu > 70 || b.hv < 9) return; const u = b.hu * .92, v = b.hv * .9, w = min(3.66, b.hv * .17);
  F.mark.line([Q(-u, -v), Q(u, -v), Q(u, v), Q(-u, v), Q(-u, -v)], .14, K.WHITE, false); F.mark.line([Q(0, -v), Q(0, v)], .14, K.WHITE, false); const o = []; for (let i = 0; i <= 20; i++) o.push(Q(cos(i / 10 * PI) * v * .27, sin(i / 10 * PI) * v * .27)); F.mark.line(o, .14, K.WHITE, false);
  for (const e of [-1, 1]) { const q = Q(e * u, 0), r = atan2(b.x * -e, b.z * -e), h = w > 2.6 ? 2.44 : 2; for (const s of [-1, 1]) { put(q, r, s * w, h / 2, 0, .12, h, .12, '#f2f2ee'); put(q, r, s * w, .06, -.8, .08, .08, 1.6, '#e4e4e0'); } put(q, r, 0, h, 0, w * 2 + .12, .12, .12, '#f2f2ee'); }
}
