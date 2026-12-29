// Stunt ramps all over the map. Hit one fast: the world slows down, the song does not, and everybody who sees it loses their mind.
import * as THREE from 'three';
import { H as ground, UC } from './hill.js';
const { sin, cos, abs, min, max, hypot, PI, atan2, random } = Math;
// where the take-off is and which way it points. Each spot was checked for a clear run-up and a clear landing
const AT = [[1438, -865, 2.62, 'Pond hopper'], [-962, -2197, 5.76, 'Wet socks'], [-427, -1636, 2.62, 'Duck scare'], [-70, 2188, 5.76, 'Late for class'], [1114, -1137, 3.14, 'Recess'], [-545, -2744, 1.57, 'The big drop'], [441, -1215, .52, 'McKinney launch'], [999, 2705, .52, 'Hill bomber'], [1004, -678, 3.67, 'Honour roll'], [91, -2137, 1.05, 'Dog walkers beware'], [-2218, -879, .52, 'New build blues'], [-1768, -72, 2.09, 'Robert Post rocket'], [545, 14, 0, 'Worthington wings'], [815, -1454, 4.19, 'No brakes'], [-214, -1181, 1.57, 'Detention'],
  [-3197, 4334, 4.71, 'Credit River, Norval'], [-7331, 1549, 0, 'Credit River, Georgetown'], [-5412, -12758, 2.09, 'Boston Mills send'], [3704, -2639, .52, 'Bovaird bird'], [-2689, -4861, 4.19, 'Creditview creek'], [-5772, 3742, 2.09, 'Georgetown glide'], [2891, 5187, 5.76, 'South side sender']];
const L = 9, WD = 2.5, TOP = 2.7;
export const RAMPS = AT.map(([x, z, yaw, n], i) => ({ i, x, z, yaw, n, s: sin(yaw), c: cos(yaw) }));
const at = (r, f, o) => [r.x + r.s * f + r.c * o, r.z + r.c * f - r.s * o];
const loc = (r, x, z) => { const dx = x - r.x, dz = z - r.z; return [dx * r.s + dz * r.c, dx * r.c - dz * r.s]; };
const rise = f => TOP * (f / L) ** 1.35;
let near = null; // the ramp you are close to, so nothing else is ever looked at
const under = (x, z) => { if (!near) return 0; const [f, o] = loc(near, x, z); return f >= 0 && f <= L && abs(o) < WD ? rise(f) : 0; };
export const stunts = {
  RAMPS, get near() { return near; }, h: under,
  slope(x, z) { if (!near) return 0; const [f, o] = loc(near, x, z); return f >= 0 && f <= L && abs(o) < WD ? TOP * 1.35 / L * (max(f, .3) / L) ** .35 : 0; },
  // on the run-up or the landing the ground is packed hard, so grass does not slow you
  track(x, z) { if (!near) return false; const [f, o] = loc(near, x, z); return f > -52 && f < 90 && abs(o) < 7; },
  // did the car just leave the top?
  off(x, z) { if (!near) return false; const [f, o] = loc(near, x, z); return f > L && f < L + 4 && abs(o) < WD + .8; },
  // the tall end and the sides are solid
  wall(c, up, fx, fz) { if (!near) return 0; const x = c.x + fx * 1.7, z = c.z + fz * 1.7, a = under(x, z); if (a > up + 1 && !under(c.x, c.z)) { const v = c.vx * fx + c.vz * fz; c.x -= fx * .25; c.z -= fz * .25; c.vx = -fx * v * .25; c.vz = -fz * v * .25; return abs(v); } return 0; },
  foot(p) { if (!near) return; const [f, o] = loc(near, p.x, p.z), r = .4; if (f < 2 || f > L + r || abs(o) > WD + r) return; const a = L + r - f, b = WD + r - abs(o); const [x, z] = a < b ? at(near, L + r, o) : at(near, f, (o < 0 ? -1 : 1) * (WD + r)); p.x = x; p.z = z; },
  step(me) { let b = null, d = 170; for (const r of RAMPS) { const q = hypot(r.x - me.x, r.z - me.z); if (q < d) { d = q; b = r; } } near = b; return b; },
  build(scene, W) {
    const P = [], C = [], I = [], col = h => new THREE.Color(h), quad = (a, b, c, d, k) => { const n = P.length / 3; for (const p of [a, b, c, d]) { P.push(...p); C.push(k.r, k.g, k.b); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
    const wood = ['#a87b4b', '#9b6f42', '#b28654'].map(col), side = col('#5f4228'), yel = col('#ffc21f'), blk = col('#15181b'), dirt = col('#77634a'), red = col('#e2452c'), wht = col('#f4f1e8');
    for (const r of RAMPS) { const far = r.i > 14, gy = (f, o) => { const [x, z] = at(r, f, o); return ground(x, z); }, p = (f, o, h) => { const [x, z] = at(r, f, o); return [x, gy(f, o) + h, z]; }, N = 14;
      for (let i = 0; i < N; i++) { const a = i / N * L, b = (i + 1) / N * L, k = wood[(i * 7 + r.i) % 3]; quad(p(a, -WD, rise(a) + .05), p(a, WD, rise(a) + .05), p(b, WD, rise(b) + .05), p(b, -WD, rise(b) + .05), k);
        for (const s of [-1, 1]) { quad(p(a, s * WD, 0), p(b, s * WD, 0), p(b, s * WD, rise(b) + .05), p(a, s * WD, rise(a) + .05), i % 2 ? side : wood[2]); quad(p(a, s * (WD - .28), rise(a) + .07), p(a, s * WD, rise(a) + .07), p(b, s * WD, rise(b) + .07), p(b, s * (WD - .28), rise(b) + .07), i % 2 ? yel : blk); } }
      for (const f0 of [2.2, 4.4, 6.6]) for (const s of [-1, 1]) quad(p(f0, s * 1.5, rise(f0) + .08), p(f0 + .7, s * 1.5, rise(f0 + .7) + .08), p(f0 + 1.7, 0, rise(f0 + 1.7) + .08), p(f0 + 1, 0, rise(f0 + 1) + .08), wht); // arrows: this way up
      for (let o = -WD; o < WD - .1; o += WD / 3) quad(p(L, o, 0), p(L, o + WD / 3, 0), p(L, o + WD / 3, TOP + .05), p(L, o, TOP + .05), side);
      for (const s of [-1, 1]) { const o = s * (WD + .7); for (const [d, e] of [[.05, 0], [0, .05]]) quad(p(L - .3 - d, o - e, 0), p(L - .3 + d, o + e, 0), p(L - .3 + d, o + e, 5), p(L - .3 - d, o - e, 5), wht); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) quad(p(L - .3 - i * .35, o, 4.2 + j * .38), p(L - .65 - i * .35, o, 4.2 + j * .38), p(L - .65 - i * .35, o, 4.58 + j * .38), p(L - .3 - i * .35, o, 4.58 + j * .38), (i + j) % 2 ? red : wht); }
      for (let f = -46; f < 0; f += 2) { const [x, z] = at(r, f + 1, 0); if (W.nearRoad(x, z, 8)) continue; const w = 2.1 + sin(f * 1.7 + r.i) * .25, w2 = 2.1 + sin((f + 2) * 1.7 + r.i) * .25; quad(p(f, -w, .05), p(f, w, .05), p(f + 2, w2, .05), p(f + 2, -w2, .05), dirt); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = true; m.userData.stunt = 1; scene.add(m); stunts.mesh = m;
    // only the grass mask sees this one: no tufts on the dirt or under the wood
    g.setAttribute('aC', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 4).fill(2), 4)); const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', g.attributes.position); g2.setAttribute('aC', g.attributes.aC); g2.setIndex([...I, ...I.slice().reverse()]); const k = new THREE.Mesh(g2, new THREE.MeshBasicMaterial()); k.layers.set(3); k.renderOrder = -1e5; k.frustumCulled = false; m.add(k); return m;
  },
  draw() { if (stunts.mesh) stunts.mesh.position.y = -UC.value; },
  // where the people stand: beside the take-off and beside the landing, well out of the way
  seats(r) { return [[3, 8], [6, -8.5], [9, 9.5], [26, 10], [29, -10.5], [33, 11.5]].map(([f, o]) => { const [x, z] = at(r, f + random() * 2, o + random()); return { x, z }; }); },
  // three ways to film it
  shot(F, car, W, cam) { const y = F.y - UC.value, v = hypot(F.vx, F.vz) || 1, ux = F.vx / v, uz = F.vz / v; let k = F.t < F.cut ? F.a : F.b; const pos = { side: () => [F.x + F.vx * .7 - uz * 14 * F.s, 3.6, F.z + F.vz * .7 + ux * 14 * F.s, 48], orbit: () => { const a = atan2(ux, uz) + F.s * (1 + F.t * .95); return [car.x + sin(a) * 6.6, null, car.z + cos(a) * 6.6, 50]; }, front: () => [F.x + F.vx * F.air * 1.02 + ux * 7 - uz * 4.6 * F.s, 2.3, F.z + F.vz * F.air * 1.02 + uz * 7 + ux * 4.6 * F.s, 44] };
    const clear = q => { const dx = q[0] - car.x, dz = q[2] - car.z, d = hypot(dx, dz) || 1; return W.ray(car.x, car.z, dx / d, dz / d, d, max(1.5, y - ground(car.x, car.z) + UC.value)) > d - .5; }; let q = pos[k](); if (!clear(q)) q = pos.orbit(); const g = ground(q[0], q[2]) - UC.value; cam.position.set(q[0], q[1] === null ? max(g + .6, y + .9) : g + q[1], q[2]); cam.lookAt(car.x, k === 'front' ? y * .86 : y + .7, car.z); if (cam.fov !== q[3]) { cam.fov = q[3]; cam.updateProjectionMatrix(); } },
};
