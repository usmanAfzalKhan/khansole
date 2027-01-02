// Inside the Mount Pleasant clock tower: in through the door, up the stairs round the walls, then a ladder out to the top.
import * as THREE from '../../vendor/three/three.module.min.js';
const { PI, sin, cos, min, max, abs, atan2, hypot, floor } = Math;
export const TA = .2763, TOPY = 15.1;                     // which way the tower is turned, and how high the roof is
const S = 2.6, W = 1.05, E = S - W, UPF = 1.9, N = 6, HT = 15.4; // half the room, stair width, start of a flight, rise per flight, flights
// how far round the walls a spot is: 0 to 4, a corner at every whole number
const ring = (u, v) => { if (abs(v) >= abs(u)) return v < 0 ? (u + S) / (2 * S) : 2 + (S - u) / (2 * S); return u > 0 ? 1 + (v + S) / (2 * S) : 3 + (S - v) / (2 * S); };
const spotAt = (q, r) => { const i = ((floor(q) % 4) + 4) % 4, a = (q - floor(q)) * 2 * S - S; return i === 0 ? [a, -r] : i === 1 ? [r, a] : i === 2 ? [-a, r] : [-r, -a]; };
export const rise = q => { const i = floor(q), a = (q - i) * 2 * S - S; return (i + min(1, max(0, (a + E) / (2 * E)))) * UPF; };
export function clockTower(scene, deep) {
  const P = [], K = [], C = new THREE.Color(), g0 = new THREE.Group();
  const add = (g, c, glow = 0) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = g.attributes.normal; C.set(c); for (let i = 0; i < p.count; i++) { const s = glow || (n.getY(i) > .5 ? 1 : n.getY(i) < -.5 ? .5 : abs(n.getX(i)) > .5 ? .84 : .72); P.push(p.getX(i), p.getY(i), p.getZ(i)); K.push(C.r * s, C.g * s, C.b * s); } };
  const box = (w, h, d, x, y, z, c, glow = 0) => add(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c, glow);
  // brick up to the canopy, then the green glass with dark frames, as it looks from outside
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) box(.86, .06, .86, -2.17 + i * .866, -.03, -2.17 + j * .866, (i + j) % 2 ? '#8b8983' : '#7f7d77');
  for (const s of [-1, 1]) for (const f of [0, 1]) { const w = (a, y, b, h, t, c, g) => f ? box(t, h, b, s * (S + .05), y, a, c, g) : box(b, h, t, a, y, s * (S + .05), c, g);
    { const q = [s * (S + .11), 2.6]; f ? box(.04, 5.3, 5.4, q[0], q[1], 0, '#b9a89a') : box(5.4, 5.3, .04, 0, q[1], q[0], '#b9a89a'); }
    for (let r = 0; r < 14; r++) for (let k = 0; k < 7; k++) w(-S + .37 + k * .745 + (r % 2 ? .1 : -.02), .18 + r * .37, .72, .35, .1, ['#93503f', '#8a4a3a', '#9c5946'][(r * 3 + k * 5) % 3]);
    w(0, 5.25, 5.3, .22, .14, '#2b2e30'); for (let k = 0; k < 5; k++) for (let y = 0; y < 5; y++) w(-2.08 + k * 1.04, 6.35 + y * 1.95, 1, 1.86, .06, '#a9cbbf', 1.02 - y % 2 * .05); for (let k = 0; k < 6; k++) w(-S + k * 1.04, 10.3, .07, 10, .13, '#2b2e30'); for (let y = 0; y < 5; y++) w(0, 7.32 + y * 1.95, 5.3, .09, .13, '#2b2e30'); }
  for (const [w, d, x, z] of [[5.3, 4, 0, -.65], [5.3, .3, 0, 2.5], [2.95, 1, -1.175, 1.85], [1.45, 1, 1.925, 1.85]]) box(w, .16, d, x, HT + .08, z, '#4b4f52'); // the roof, with the hatch left open
  box(.9, .1, .95, .75, HT + .02, 1.86, '#cfe9ff', 1.35);
  // stairs
  for (let q = 0; q < N; q++) { for (let i = 0; i < 11; i++) { const a = -E + (i + .5) * 2 * E / 11, y = q * UPF + (i + 1) * UPF / 11, [x, z] = spotAt(q + (a + S) / (2 * S), S - W / 2), x2 = q % 2; box(x2 ? W : .3, .09, x2 ? .3 : W, x, y - .045, z, i % 2 ? '#9a9da0' : '#8d9093'); const [ex, ez] = spotAt(q + (a - .13 + S) / (2 * S), S - W / 2); box(x2 ? W : .04, .015, x2 ? .04 : W, ex, y + .006, ez, '#e0b934'); }
    const [lx, lz] = spotAt(q + .999, S - W / 2), cx = Math.sign(lx) * (S - W / 2), cz = Math.sign(lz) * (S - W / 2), y = (q + 1) * UPF; box(W, .1, W, cx, y - .05, cz, '#83868a');
    // hand rail on the open side
    for (let i = 0; i < 7; i++) { const a = -E + i * 2 * E / 6, [x, z] = spotAt(q + (a + S) / (2 * S), E + .02); box(.035, .95, .035, x, q * UPF + (i / 6) * UPF + .47, z, '#2b2e30'); } const L = hypot(2 * E, UPF), g = new THREE.BoxGeometry(L, .05, .05).rotateZ(atan2(UPF, 2 * E)).rotateY(-(q % 4) * PI / 2), [mx, mz] = spotAt(q + .5, E + .02); g.translate(mx, q * UPF + UPF / 2 + .95, mz); add(g, '#c9a43a'); }
  // the ladder at the last landing, and the clock's works behind the glass
  const top = N * UPF, LX = .75, LZ = S - .22; for (const s of [-1, 1]) box(.05, HT - top + .5, .05, LX - 0 + s * .24, top + (HT - top) / 2 + .2, LZ, '#d9b23a'); for (let y = top + .25; y < HT + .3; y += .3) box(.46, .035, .035, LX, y, LZ, '#d9b23a');
  box(1.6, .1, W, .75, top - .05, S - W / 2, '#83868a'); for (let i = 0; i < 4; i++) box(.035, .95, .035, i * .5, top + .47, E + .02, '#2b2e30'); box(1.6, .05, .05, .75, top + .95, E + .02, '#c9a43a'); box(.05, .95, W, -.02, top + .47, S - W / 2, '#2b2e30');
  const gear = (r, x, y, z, c) => { add(new THREE.CylinderGeometry(r, r, .08, 18).rotateX(PI / 2).translate(x, y, z), c); for (let i = 0; i < 12; i++) { const a = i * PI / 6; box(.1, .1, .08, x + cos(a) * r, y + sin(a) * r, z, c); } }; gear(.55, .1, 13.1, -.2, '#b08d3c'); gear(.3, .95, 13.1, -.25, '#8f949a'); gear(.4, -.6, 13.5, -.3, '#7b5f2a'); box(.12, 13.6, .12, .1, 6.8, -.35, '#3a3d40'); box(.3, .5, .3, .1, 4.2, -.35, '#5a5e62');
  for (const y of [2.7, 6.6, 10.6]) for (const s of [-1, 1]) box(.3, .12, .12, s * (S - .06), y, s * .4, '#fff1cf', 1.7);
  // the way out, on the side away from the stairs
  box(1.3, 2.3, .06, 0, 1.15, S - .02, '#2b2e30'); for (const s of [-1, 1]) box(.56, 2.1, .04, s * .3, 1.1, S - .06, '#a9cbe0', 1.2);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g0.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })));
  g0.rotation.y = TA; g0.visible = false; scene.add(g0);
  let q = -1, lad = null; const m = .32;
  return { g: g0, get q() { return q; }, get climbing() { return lad !== null; }, LX, LZ, top, HT,
    at(X, Z) { g0.position.set(X, deep, Z); this.X = X; this.Z = Z; },
    out(u, v) { return [this.X + cos(TA) * u + sin(TA) * v, this.Z - sin(TA) * u + cos(TA) * v]; }, loc(x, z) { const dx = x - this.X, dz = z - this.Z; return [cos(TA) * dx - sin(TA) * dz, sin(TA) * dx + cos(TA) * dz]; },
    enter(high) { q = high ? N : -1; lad = null; return high ? [LX, LZ - .5] : [0, S - .9]; },
    ladder(dir) { lad = dir > 0 ? 0 : 1; this.dir = dir; },
    // keep both feet on the floor, on the stairs or on the ladder. Gives back where you stand and how high
    step(u, v, dt) {
      if (lad !== null) { lad += this.dir * dt / 2.6; const k = max(0, min(1, lad)); if (lad > 1.02 || lad < -.02) { const d = lad > 1 ? 'top' : ''; lad = null; q = N; return { u: LX, v: LZ - .5, y: top, done: d || 'low' }; } return { u: LX, v: LZ - .3, y: top + k * (HT - top - .3), climb: 1, ph: k * 22 }; }
      const lim = S - m; u = max(-lim, min(lim, u)); v = max(-lim, min(lim, v));
      if (q < 0) { // the ground floor: the first flight starts in the corner at the back left
        const r = ring(u, v), band = max(abs(u), abs(v)) > E - .1; if (band && v < -(E - .1) && u > -E && u < -E + .5 && r < 1) { q = r; } else { if (v < -(E - .15) && u > -E) v = -(E - .15); if (u > E - .15 && v < E - .2) u = E - .15; return { u, v, y: 0 }; } }
      let r = ring(u, v), n = r + 4 * Math.round((q - r) / 4); if (n < (S - E) / (2 * S) - .02) { q = -1; return { u, v, y: 0 }; }
      const last = N + .46; if (n > last) n = last; const rad = max(E + .24, min(lim, max(abs(u), abs(v)))), k = rad / max(.01, max(abs(u), abs(v))); if (n === last) { [u, v] = spotAt(n, rad); } else { if (max(abs(u), abs(v)) < rad) { if (abs(u) > abs(v)) u = Math.sign(u) * rad; else v = Math.sign(v) * rad; } }
      q = n; return { u, v, y: n > N ? top : max(0, rise(n)) };
    },
    exit(u, v) { return q < 0 ? hypot(u, v - S) < 1.3 ? 'door' : '' : q > N - .1 && hypot(u - LX, v - LZ) < 1.3 ? 'ladder' : ''; },
  };
}
