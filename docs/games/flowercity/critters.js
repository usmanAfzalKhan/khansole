// The night crowd: skunks, raccoons and possums that wander the lawns once it is dark.
// Each kind is one small body mesh and one leg mesh, drawn many at once, so a whole family costs almost nothing.
import * as THREE from 'three';
const { PI, sin, cos, min, max, abs, hypot, atan2, random, floor, exp } = Math, wrap = a => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
const C = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
// a soft tube through rings [z, y, half width, half height], coloured by fn(ring, angle: 0 is the top, PI the belly)
function loft(R, col, n = 14) {
  const p = [], c = [], ix = []; R.forEach(([z, y, w, h], i) => { for (let k = 0; k < n; k++) { const a = k / n * 2 * PI; p.push(sin(a) * w, y + cos(a) * h, z); const s = 1 + (((i * 7 + k * 13) % 5) - 2) * .035; c.push(...C(col(i, a > PI ? 2 * PI - a : a)).map(v => v * s)); } });
  for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n; ix.push(a, b, a + n, b, b + n, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const paint = (g, h) => { g = g.index ? g : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, c = new Float32Array(n * 3), q = C(h); for (let i = 0; i < n; i++) c.set(q, i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
const ball = (r, x, y, z, h, a = 1, b = 1, d = 1) => paint(new THREE.SphereGeometry(r, 7, 5).scale(a, b, d).translate(x, y, z), h), ear = (r, l, x, y, z, h, lean) => paint(new THREE.ConeGeometry(r, l, 6).scale(1, 1, .45).rotateZ(-lean).translate(x, y, z), h);
function merge(L) { let n = 0, m = 0; for (const g of L) { n += g.attributes.position.count; m += g.index.count; } const P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n * 3), I = new Uint16Array(m); let o = 0, q = 0; for (const g of L) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); K.set(g.attributes.color.array, o * 3); for (let i = 0; i < g.index.count; i++) I[q++] = g.index.array[i] + o; o += g.attributes.position.count; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g; }
const K = {
  // jet black, a white cap that splits into two stripes, a thin blaze down the nose, a plume of a tail held up
  skunk: () => { const B = '#121214', W = '#e9e7e0'; return { leg: .1, r: .026, lc: B, feet: [[.052, .1], [-.055, -.13]], eye: [.031, .15, .272], len: .34, g: merge([
    loft([[.335, .118, .01, .009], [.31, .124, .021, .02], [.265, .142, .035, .034], [.215, .155, .046, .045], [.165, .155, .05, .052], [.08, .155, .068, .066], [-.04, .16, .086, .08], [-.14, .162, .085, .084], [-.21, .155, .05, .055], [-.235, .155, .02, .02]], (i, a) => i < 1 ? '#2a1c1c' : i < 3 ? a < .35 ? W : B : i < 5 ? a < .5 ? W : B : i < 10 ? a > .4 && a < .95 ? W : B : B),
    loft([[-.2, .165, .022, .022], [-.25, .22, .04, .045], [-.3, .3, .062, .06], [-.33, .38, .074, .06], [-.36, .45, .07, .05], [-.41, .49, .045, .035], [-.45, .48, .01, .01]], (i, a) => a < .5 || i > 4 && a < 1.2 ? W : B), ear(.014, .02, .032, .195, .19, B, .5), ear(.014, .02, -.032, .195, .19, B, -.5)]) }; },
  // hunched grey-brown back, black mask with white above and below it, black hands, a ringed tail
  raccoon: () => { const G = '#6d675d', D = '#3f3a34', L = '#a49c8c', W = '#e4dfd2', B = '#17161a'; return { leg: .15, r: .03, lc: '#1f1c1b', feet: [[.075, .13], [-.08, -.17]], eye: [.05, .252, .362], len: .5, g: merge([
    loft([[.425, .2, .012, .012], [.4, .206, .026, .024], [.36, .222, .046, .04], [.325, .236, .066, .056], [.28, .245, .078, .068], [.22, .24, .07, .07], [.13, .245, .09, .092], [0, .27, .118, .12], [-.12, .285, .13, .132], [-.22, .255, .108, .115], [-.29, .22, .05, .06], [-.31, .21, .02, .02]], (i, a) => i < 1 ? B : i === 1 ? W : i === 2 ? a < .5 ? B : a < 1.8 ? '#cfc8b8' : W : i === 3 ? a < .45 ? '#8a8272' : a < 2 ? B : W : i === 4 ? a < .5 ? G : a < 1.5 ? W : a < 2.3 ? B : W : a > 2.1 ? L : a < .6 ? D : G),
    loft([[-.27, .21, .03, .03], [-.32, .17, .042, .042], [-.37, .135, .048, .046], [-.42, .11, .048, .046], [-.47, .095, .046, .043], [-.52, .085, .042, .038], [-.57, .08, .034, .03], [-.615, .078, .01, .01]], (i) => i % 2 ? B : '#a39a86'), ball(.034, .042, .246, .338, B, 1, .72, .8), ball(.034, -.042, .246, .338, B, 1, .72, .8), ball(.02, 0, .214, .418, B, 1, .8, .8), ball(.032, .046, .276, .318, W, 1.05, .42, .8), ball(.032, -.046, .276, .318, W, 1.05, .42, .8), ball(.036, 0, .212, .385, W, .9, .75, 1), ear(.027, .05, .058, .315, .275, W, .45), ear(.027, .05, -.058, .315, .275, W, -.45), ear(.017, .034, .058, .312, .285, B, .45), ear(.017, .034, -.058, .312, .285, B, -.45)]) }; },
  // shaggy pale grey, a long white pointed face with a pink nose, bare black ears, and a bare tail like a rope
  possum: () => { const G = '#8f8d86', D = '#55534f', W = '#ece8dd', P = '#d79a92'; return { leg: .11, r: .021, lc: '#2b2624', feet: [[.058, .11], [-.06, -.14]], eye: [.026, .182, .312], len: .4, g: merge([
    loft([[.405, .148, .009, .009], [.385, .15, .017, .016], [.335, .163, .03, .029], [.285, .175, .045, .043], [.235, .18, .052, .05], [.17, .178, .055, .057], [.08, .185, .078, .08], [-.04, .197, .097, .098], [-.15, .192, .092, .094], [-.22, .17, .05, .056], [-.24, .165, .02, .02]], (i, a) => i < 1 ? P : i < 5 ? i === 3 && a > .7 && a < 1.3 ? '#4a4643' : W : (i + floor(a * 3)) % 3 ? a > 2.2 ? '#c9c5ba' : G : D),
    loft([[-.21, .16, .02, .021], [-.27, .13, .016, .016], [-.33, .09, .013, .013], [-.4, .055, .011, .011], [-.47, .035, .009, .009], [-.53, .03, .007, .007], [-.58, .035, .003, .003]], i => i < 2 ? D : P, 7), ball(.022, .045, .225, .245, '#1c1a1b', 1, 1, .4), ball(.022, -.045, .225, .245, '#1c1a1b', 1, 1, .4)]) }; },
  // a Canada goose: brown body, black neck, white chin strap, and a temper
  goose: () => { const B = '#6f5c4b', D = '#171513', W = '#eee9dc'; return { leg: .2, r: .016, lc: '#26221f', feet: [[.07, .02], [-.07, .02]], eye: [.03, .82, .36], len: .42, g: merge([
    loft([[.3, .36, .03, .04], [.26, .36, .1, .11], [.16, .35, .15, .16], [0, .35, .17, .18], [-.16, .36, .15, .15], [-.3, .39, .09, .08], [-.4, .42, .05, .03], [-.46, .43, .01, .01]], (i, a) => i > 5 ? D : i > 4 ? a > 2 ? W : D : a > 2.3 ? W : i < 2 ? '#b9a78f' : B),
    loft([[.2, .38, .06, .06], [.27, .47, .05, .05], [.3, .58, .038, .038], [.3, .7, .034, .034], [.31, .78, .04, .042], [.35, .81, .042, .044], [.4, .805, .03, .03], [.42, .8, .01, .01]], () => D, 9), ball(.044, 0, .785, .335, W, 1.02, .5, .55), paint(new THREE.ConeGeometry(.02, .085, 6).scale(1, 1, .7).rotateX(PI / 2).translate(0, .8, .455), '#0d0c0b'),
    ball(.15, .1, .37, -.05, '#5d4c3e', .55, .8, 1.7), ball(.15, -.1, .37, -.05, '#5d4c3e', .55, .8, 1.7)]) }; },
  // a Holstein cow: white with black patches, a pink nose, and no hurry at all
  cow: () => { const W = '#efece4', D = '#1b1a1b', P = '#d9a59a', pat = (i, a) => (sin(i * 2.3 + 1) * cos(a * 1.7 + i * .6) > .12 ? D : W); return { leg: .68, r: .075, lc: '#e2ded4', feet: [[.2, .5], [-.21, -.6]], eye: [.1, 1.36, 1.12], len: 1.7, g: merge([
    loft([[.78, 1.08, .06, .1], [.7, 1.05, .2, .27], [.5, 1.02, .29, .36], [.2, .98, .34, .39], [-.15, .97, .36, .4], [-.45, 1, .33, .38], [-.7, 1.05, .27, .31], [-.82, 1.08, .12, .16], [-.85, 1.08, .02, .02]], pat, 16),
    loft([[.6, 1.14, .15, .22], [.8, 1.26, .12, .17], [.95, 1.36, .115, .13], [1.08, 1.35, .115, .125], [1.22, 1.27, .088, .09], [1.33, 1.21, .085, .078], [1.38, 1.2, .05, .05], [1.39, 1.2, .01, .01]], (i, a) => i > 4 ? P : i > 1 ? a < .5 ? W : D : pat(i, a), 12),
    ball(.09, .17, 1.42, .97, D, 1.3, .5, .55), ball(.09, -.17, 1.42, .97, D, 1.3, .5, .55), ball(.022, .085, 1.4, 1.13, '#0c0b0b'), ball(.022, -.085, 1.4, 1.13, '#0c0b0b'), ball(.14, 0, .66, -.42, P, 1.1, .7, 1.1), paint(new THREE.CylinderGeometry(.012, .02, .62, 5).rotateX(.12).translate(0, .82, -.87), W), ball(.045, 0, .5, -.9, D, .8, 1.5, .8), ball(.055, 0, 1.04, .84, '#d6a72a', .9, 1, .8)]) }; },
};
const NAMES = Object.keys(K);
export function makeCritters(X) {
  const { G, me, car, scene, audio } = X, all = [], mat = new THREE.MeshLambertMaterial({ vertexColors: true }), M = {}, o = new THREE.Object3D(), q = new THREE.Object3D(), CAP = 6; o.add(q);
  for (const n of NAMES) { const d = K[n](), b = new THREE.InstancedMesh(d.g, mat, CAP), lg = merge([paint(new THREE.CylinderGeometry(d.r, d.r * .62, d.leg * .95, 6).translate(0, -d.leg * .48, 0), d.lc), ball(d.r * .95, 0, -d.leg + .008, d.r * .7, d.lc, 1, .45, 1.6)]), l = new THREE.InstancedMesh(lg, mat, CAP * 4); for (const m of [b, l]) { m.frustumCulled = false; m.count = 0; scene.add(m); } b.castShadow = true; M[n] = { d, b, l }; }
  const eyes = new THREE.InstancedMesh(new THREE.SphereGeometry(.0085, 5, 4), new THREE.MeshBasicMaterial({ color: '#dfffb0' }), CAP * 6); eyes.frustumCulled = false; eyes.count = 0; scene.add(eyes);
  const dark = () => G.hour > 20.4 || G.hour < 5.8; let T = 2, sprayed = 0;
  function add(k, x, z) { const c = { crit: k, x, z, yaw: random() * 6.28, v: 0, ph: random() * 6, hp: 12, t: 0, wait: random() * 2, tx: x, tz: z, hh: k === 'raccoon' ? .5 : .36, roll: 0, up: 0, fade: 0 }; all.push(c); return c; }
  function kill(c, how) { if (c.dead) return; c.dead = 1; c.t = 0; c.side = random() < .5 ? 1 : -1; audio.at(how === 'car' ? 'thud' : 'squeak', .5, c, 4, 40); X.puff(c.x, .25, c.z, 8, [.45, .05, .04], 1.6, .5, 8); if (c.crit === 'skunk') stink(c, how === 'car'); }
  function stink(c, soft) { X.puff(c.x - sin(c.yaw) * .4, .35, c.z - cos(c.yaw) * .4, 34, [.55, .68, .15], 2.4, 1.6, -.6); if (hypot(c.x - me.x, c.z - me.z) < 5 && G.t > sprayed) { sprayed = G.t + 20; X.toast(soft ? 'You hit a skunk. The car is going to stink for a week' : 'You got sprayed by a skunk. Nobody is sitting next to you today', 4); } }
  function step(dt) {
    if (dark() && (T -= dt) < 0) { T = 3 + random() * 4; if (all.length < CAP) { const a = random() * 6.28, d = 26 + random() * 40, p = X.free(me.x + sin(a) * d, me.z + cos(a) * d), D = hypot(p.x - me.x, p.z - me.z); if (D > 20 && D < 80) { const k = NAMES[floor(random() * 3)]; add(k, p.x, p.z); if (k === 'raccoon' && random() < .5) add(k, p.x + .8, p.z + .5); } } }
    for (let i = all.length - 1; i >= 0; i--) {
      const c = all[i], d = hypot(c.x - me.x, c.z - me.z); c.t += dt; if (!c.hold && (d > 95 || !dark() && d > 30 && !c.dead)) { all.splice(i, 1); continue; }
      if (c.dead) { c.roll += (1.5 * c.side - c.roll) * min(1, dt * 9); if (c.t > 7) { c.fade = min(1, (c.t - 7) / 2.5); if (c.fade >= 1) all.splice(i, 1); } continue; }
      if (c.mind) { c.mind(c, dt); bump(c); continue; }
      if (me.car && car.on) { const s = sin(car.yaw), z = cos(car.yaw), dx = c.x - car.x, dz = c.z - car.z, f = dx * s + dz * z, l = dx * z - dz * s, v = hypot(car.vx, car.vz); if (v > 2.5 && abs(f) < 2.4 && abs(l) < 1) { kill(c, 'car'); c.x += car.vx * .05; c.z += car.vz * .05; X.bump(); continue; } }
      if (c.play > 0) { c.play -= dt; c.v = 0; c.roll += (1.45 * c.side - c.roll) * min(1, dt * 6); if (c.play <= 0 && d < 7) c.play = 1; continue; } c.roll *= exp(-dt * 6);
      const near = me.car ? 13 : me.crouch ? 3.2 : 6.5; let want = 0; if (d < near && !(c.brave > G.t)) { if (c.crit === 'possum' && !me.car && random() < .5 && !c.did) { c.did = 1; c.play = 5 + random() * 3; c.side = random() < .5 ? 1 : -1; audio.at('squeak', .4, c, 3, 30); continue; } if (c.crit === 'skunk' && !me.car && d < 3) { if (!c.did) { c.did = 1; c.yaw = atan2(c.x - me.x, c.z - me.z); stink(c); audio.at('hiss', .5, c, 3, 30); } } if (!c.run) { c.run = 1; if (random() < .5) audio.at(c.crit === 'raccoon' ? 'chitter' : 'squeak', .4, c, 3, 30); } const a = atan2(c.x - me.x, c.z - me.z) + sin(c.ph) * .3; c.tx = c.x + sin(a) * 9; c.tz = c.z + cos(a) * 9; want = c.crit === 'raccoon' ? 4.6 : 3; } else c.run = 0;
      if (!want) { if (c.wait > 0) { c.wait -= dt; c.up += ((c.crit === 'raccoon' && c.sit ? 1 : 0) - c.up) * min(1, dt * 4); } else { want = c.crit === 'raccoon' ? .9 : .6; c.up *= exp(-dt * 6); if (hypot(c.tx - c.x, c.tz - c.z) < .5 || (c.stuck = (c.stuck || 0) + dt) > 14) { c.stuck = 0; c.wait = 1 + random() * 5; c.sit = random() < .5; const a = random() * 6.28, r = 3 + random() * 9; c.tx = c.x + sin(a) * r; c.tz = c.z + cos(a) * r; } } } else { c.up *= exp(-dt * 9); c.wait = 0; }
      if (c.turn > 0) { c.turn -= dt; const a = c.way; c.tx = c.x + sin(a) * 6; c.tz = c.z + cos(a) * 6; }
      c.v += (want - c.v) * min(1, dt * 6); if (c.v > .05) { c.yaw += wrap(atan2(c.tx - c.x, c.tz - c.z) - c.yaw) * min(1, dt * (c.run ? 9 : 4)); c.x += sin(c.yaw) * c.v * dt; c.z += cos(c.yaw) * c.v * dt; c.ph += c.v * dt * (c.crit === 'raccoon' ? 13 : 17); }
      if (bump(c) > .012 && c.v > .05 && !(c.turn > 0)) { c.turn = .7 + random() * .6; c.way = atan2(c.nx, c.nz) + (sin(c.yaw - atan2(c.nx, c.nz)) > 0 ? 1.2 : -1.2); } // something is in the way: go along it
    }
  }
  // nose, middle and rump all stop at walls, fences, trees, cars and people
  function bump(c) {
    let hit = 0; const L = M[c.crit].d.len, W = X.world(), s = sin(c.yaw), q = cos(c.yaw), r = L * .42;
    for (const o of [L * .75, 0, -L * .55]) { P.x = c.x + s * o; P.z = c.z + q * o; const x = P.x, z = P.z; W.push(P, r, 0); X.solid(P, r); for (const p of [me, ...X.peds]) { if (p === me && me.car || p.dead) continue; const dx = P.x - p.x, dz = P.z - p.z, d = hypot(dx, dz), R = r + .24; if (d < R && d > .001) { P.x += dx / d * (R - d); P.z += dz / d * (R - d); } } const mx = P.x - x, mz = P.z - z, m = hypot(mx, mz); if (m > .001) { c.x += mx; c.z += mz; if (m > hit) { hit = m; c.nx = mx / m; c.nz = mz / m; } } }
    return hit;
  }
  const P = { x: 0, z: 0 };
  function draw() {
    for (const n of NAMES) M[n].b.count = M[n].l.count = 0; let e = 0; for (const c of all) {
      const m = M[c.crit], d = m.d, s = max(.001, 1 - c.fade), i = m.b.count; if (i >= CAP) continue; m.b.count++; const amp = min(1, c.v * .9) * (c.run ? .85 : .5), wob = abs(sin(c.ph)) * .012 * min(1, c.v); o.position.set(c.x, abs(c.roll) * .055 - c.fade * .12, c.z); o.rotation.set(0, c.yaw, 0); o.scale.setScalar(s); q.position.set(0, wob, 0); q.rotation.set(-c.up * .75, 0, c.roll); o.updateMatrixWorld(); m.b.setMatrixAt(i, q.matrixWorld);
      const f = d.feet, leg = (x, z, sw, k) => { const L = legO; L.position.set(x, d.leg + .02, z); L.rotation.set(sw + (c.up * .75) * (k ? 0 : .3) + (c.dead || c.play > 0 ? .3 : 0), 0, 0); L.updateMatrixWorld(); m.l.setMatrixAt(m.l.count++, L.matrixWorld); }, w = c.run ? .5 : 0; leg(f[0][0], f[0][1], sin(c.ph) * amp, 0); leg(-f[0][0], f[0][1], sin(c.ph + PI - w) * amp, 0); leg(f[1][0], f[1][1], sin(c.ph + PI) * amp, 1); leg(-f[1][0], f[1][1], sin(c.ph + w) * amp, 1);
      if (!c.dead && !(c.play > 0) && dark()) for (const g of [-1, 1]) { eyeO.position.set(d.eye[0] * g, d.eye[1], d.eye[2]); eyeO.updateMatrixWorld(); eyes.setMatrixAt(e++, eyeO.matrixWorld); }
    }
    for (const n of NAMES) for (const m of [M[n].b, M[n].l]) { m.visible = m.count > 0; if (m.count) m.instanceMatrix.needsUpdate = true; } eyes.count = e; eyes.visible = e > 0; if (e) eyes.instanceMatrix.needsUpdate = true;
  }
  const legO = new THREE.Object3D(), eyeO = new THREE.Object3D(); q.add(legO, eyeO);
  return { all, add, step, draw, kill, tris: () => NAMES.map(n => M[n].d.g.index.count / 3) };
}
