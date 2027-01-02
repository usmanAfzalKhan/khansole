// The big hydro towers and their lines, each one where it really stands (open map data). The steel is painted on see-through panels with soft edges,
// so it melts away in the distance instead of flickering, and only what is near you is drawn.
import * as THREE from '../../vendor/three/three.module.min.js';
import { hillify, H } from './hill.js';
import { wireMesh } from './wires.js';
const { hypot, atan2, sin, cos, ceil, min, max } = Math;
const KIND = { 500: { h: 46, w: [10, 2.9, 1.7], y: 28, arms: [[29.5, 9.5], [36.5, 11.5], [43, 8.5]] }, 230: { h: 38, w: [7.6, 2.2, 1.3], y: 23, arms: [[24, 5.6], [29.6, 6.6], [35, 5.2]] }, 0: { h: 27, arms: [[16.5, 3], [20.5, 3.4], [24.5, 3]] } };
const kindOf = (v, k) => k === 1 ? 0 : v >= 400 ? 500 : 230;
function steel() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#fff';
  const l = (w, a, b, d, e) => { x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke(); }; l(22, 8, 0, 8, 256); l(22, 248, 0, 248, 256); l(11, 0, 4, 256, 256); l(11, 256, 4, 0, 256); l(12, 0, 4, 256, 4); l(12, 0, 252, 256, 252);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
function lattice(K) {
  const P = [], T = [], N = [], I = []; const quad = (a, b, c, d) => { const i = P.length / 3; P.push(...a, ...b, ...c, ...d); T.push(0, 0, 1, 0, 1, 1, 0, 1); for (let k = 0; k < 4; k++) N.push(.3, .8, .5); I.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  const wide = y => y < K.y ? K.w[0] + (K.w[1] - K.w[0]) * y / K.y : K.w[1] + (K.w[2] - K.w[1]) * (y - K.y) / (K.h - K.y); let y = 0; while (y < K.h - .5) { let q = min(K.h, y + max(wide(y) * 1.15, 3)); if (K.h - q < 2) q = K.h; const a = wide(y) / 2, b = wide(q) / 2; for (const s of [-1, 1]) { quad([-a, y, s * a], [a, y, s * a], [b, q, s * b], [-b, q, s * b]); quad([s * a, y, -a], [s * a, y, a], [s * b, q, b], [s * b, q, -b]); } y = q; }
  for (const [Y, l] of K.arms) { const r = wide(Y) / 2, m = (l + r) / 2; for (const s of [-1, 1]) for (const e of [-1, 1]) { quad([s * r, Y, e * r], [s * m, Y + .25, e * r * .55], [s * m, Y + 1.15, e * r * .55], [s * r, Y + 1.9, e * r]); quad([s * m, Y + .25, e * r * .55], [s * l, Y + .5, 0], [s * l, Y + .75, 0], [s * m, Y + 1.15, e * r * .55]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
function mono(K) { const L = [new THREE.CylinderGeometry(.3, .62, K.h, 9).translate(0, K.h / 2, 0)]; for (const [y, l] of K.arms) for (const s of [-1, 1]) L.push(new THREE.CylinderGeometry(.09, .17, l, 6).rotateZ(s * (Math.PI / 2 - .12) * -1).translate(s * l / 2, y + .1, 0)); const P = [], N = [], I = []; for (const g of L) { const o = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (const i of g.index.array) I.push(i + o); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; }
export function makePower(scene, data, posts) {
  const at = new Map(), spans = [];
  for (const [v, n, e] of data) { const p = []; for (let i = 0; i < e.length; i += 3) p.push([e[i], e[i + 1], e[i + 2]]);
    p.forEach((q, i) => { const a = p[max(0, i - 1)], b = p[min(p.length - 1, i + 1)], u = [q, a, b], id = q[0] + ',' + q[1], la = hypot(q[0] - a[0], q[1] - a[1]) || 1, lb = hypot(b[0] - q[0], b[1] - q[1]) || 1, d = [(q[0] - a[0]) / la + (b[0] - q[0]) / lb, (q[1] - a[1]) / la + (b[1] - q[1]) / lb], y = atan2(d[0], d[1]); q.yaw = y; q.K = KIND[kindOf(v, q[2])]; q.low = q[2] ? 1 : .42; if (q[2] && !at.has(id)) at.set(id, { x: q[0], z: q[1], y, k: kindOf(v, q[2]) }); });
    for (let i = 0; i + 1 < p.length; i++) spans.push([p[i], p[i + 1], n]); }
  const T = [...at.values()]; for (const t of T) { const K = KIND[t.k]; if (!t.k) { posts.add(t.x, t.z, t.x, t.z, { x: t.x, z: t.z, r: .62 }); continue; } const o = K.w[0] * .47, c = cos(t.y), s = sin(t.y); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = t.x + c * a * o + s * b * o, z = t.z - s * a * o + c * b * o; posts.add(x, z, x, z, { x, z, r: .4 }); } }
  const am = new THREE.MeshLambertMaterial({ color: '#8b9298', alphaMap: steel(), transparent: true, depthWrite: false, side: THREE.DoubleSide }); am.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <alphamap_fragment>', '#include <alphamap_fragment>\ndiffuseColor.a=min(1.,diffuseColor.a*1.7);').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); };
  const pm = new THREE.MeshLambertMaterial({ color: '#857c70' }), M = {}, m4 = new THREE.Matrix4(), CAP = 90;
  for (const k of [500, 230, 0]) { const m = M[k] = new THREE.InstancedMesh(k ? lattice(KIND[k]) : mono(KIND[k]), hillify(k ? am : pm), CAP); m.count = 0; m.frustumCulled = false; m.renderOrder = k ? 3 : 0; scene.add(m); }
  let wx = 1e9, wz = 1e9, W = null;
  return { n: T.length, step(x, z) {
    if (hypot(x - wx, z - wz) < 60) return; wx = x; wz = z; const c = { 500: 0, 230: 0, 0: 0 }; for (const t of T) { if (Math.abs(t.x - x) > 1000 || Math.abs(t.z - z) > 1000 || c[t.k] >= CAP) continue; m4.makeRotationY(t.y).setPosition(t.x, -.3, t.z); M[t.k].setMatrixAt(c[t.k]++, m4); } for (const k in M) { M[k].count = c[k]; M[k].visible = c[k] > 0; M[k].instanceMatrix.needsUpdate = true; }
    const L = []; for (const [a, b, n] of spans) { const l = hypot(b[0] - a[0], b[1] - a[1]), t = max(0, min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (l * l || 1))); if (l < 3 || hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - z) > 470) continue; const m = max(2, min(14, ceil(l / 28))), sag = min(11, (l / 300) ** 2 * 9);
      const end = (q, i, s) => { const [y, r] = q.K.arms[i], o = s * (r - .3); return [q[0] + cos(q.yaw) * o, H(q[0], q[1]) + (y - 2.2) * q.low, q[1] - sin(q.yaw) * o]; };
      for (const [i, s] of n < 6 ? [[0, -1], [0, 1], [2, 1]] : [[0, -1], [0, 1], [1, -1], [1, 1], [2, -1], [2, 1]]) { const A = end(a, i, s), B = end(b, i, s); let o = null; for (let k = 0; k <= m; k++) { const u = k / m, X = A[0] + (B[0] - A[0]) * u, Z = A[2] + (B[2] - A[2]) * u, Y = max(A[1] + (B[1] - A[1]) * u - sag * 4 * u * (1 - u) - H(X, Z), 5); if (o) L.push([...o, X, Y, Z, .06]); o = [X, Y, Z]; } } }
    if (W) { scene.remove(W); W.geometry.dispose(); W = null; } if (L.length) { W = wireMesh(L); W.frustumCulled = false; scene.add(W); } } };
}
