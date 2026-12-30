// Kids at the playgrounds and parents with strollers on the park paths. They are scenery on purpose:
// nothing in the game can hurt them, and they head home as soon as there is any trouble.
import * as THREE from 'three';
import { merge, piece, pack } from './world.js'; import { withHull, hullShadow } from './cars.js';
import { randomLook, mask, hex } from './people.js';
const { sin, cos, atan2, hypot, PI, random, min, max, abs } = Math;
const TOPS = ['#d8453a', '#f0b429', '#3b82c4', '#4fa35a', '#e87fa8', '#7a5bb0', '#f07a35', '#e8e4da'].map(hex);
const KID = ['Catch me if you can!', 'My turn on the slide!', 'Mom, watch this!', 'You\'re it!', 'No fair, you cheated!', 'Five more minutes, please!', 'Look how high I can jump!', 'Last one there\'s a rotten samosa!'];
const MUM = ['He finally fell asleep. Please, no honking.', 'Beautiful day for a walk, eh?', 'This stroller cost more than my first car.', 'She likes looking at the ducks.', 'Two naps today. I\'m a new person.'];
const wrap = a => atan2(sin(a), cos(a));
export function makeKids({ G, me, car, scene, voice, along, W }) {
  const kids = [], fam = [], ph = { t: 0, say: 6 };
  const P = [], add = (g, c) => P.push(piece(g, c)), BLK = '#1b1c1f', MET = '#a9adb2', CLO = '#2c4668', CLD = '#1d3049', SK = '#a46a43';
  const tube = (a, b, r, c) => { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), l = D.length(); add(new THREE.CylinderGeometry(r, r, l, 8).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize())).translate(A.x + D.x * l / 2, A.y + D.y * l / 2, A.z + D.z * l / 2), c); };
  const ball = (r, x, y, z, c, a = 1, b = 1, d = 1) => add(new THREE.SphereGeometry(r, 14, 10).scale(a, b, d).translate(x, y, z), c);
  // soft cushion: a box with its corners pulled in
  const pad = (w, h, d, x, y, z, a, c) => { const g = new THREE.BoxGeometry(w, h, d, 5, 3, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w * 2, t = p.getZ(i) / d * 2, k = 1 - .3 * (u ** 4 + t ** 4) / 2; p.setY(i, p.getY(i) * k); p.setX(i, p.getX(i) * (1 - .06 * t ** 4)); p.setZ(i, p.getZ(i) * (1 - .06 * u ** 4)); } g.computeVertexNormals(); add(g.rotateX(a).translate(x, y, z), c); };
  for (const s of [-1, 1]) {
    for (const [z, r, x] of [[-.27, .135, .25], [.4, .1, .19]]) { add(new THREE.TorusGeometry(r, .021, 8, 22).rotateY(PI / 2).translate(s * x, r + .02, z), BLK); add(new THREE.TorusGeometry(r - .024, .007, 6, 20).rotateY(PI / 2).translate(s * x, r + .02, z), MET); add(new THREE.CylinderGeometry(.02, .02, .05, 10).rotateZ(PI / 2).translate(s * x, r + .02, z), '#5a5e63'); for (let k = 0; k < 6; k++) { const t = k * PI / 3; tube([s * x, r + .02, z], [s * x, r + .02 + cos(t) * (r - .02), z + sin(t) * (r - .02)], .0045, MET); } }
    tube([s * .23, 1.16, -.5], [s * .23, .93, -.42], .013, BLK); tube([s * .23, .93, -.42], [s * .19, .2, .38], .0125, MET); tube([s * .23, .155, -.27], [s * .215, .62, -.12], .0125, MET); tube([s * .215, .62, -.12], [s * .2, .5, .3], .011, MET); ball(.024, s * .225, .63, -.13, BLK); tube([s * .2, .5, .3], [s * .19, .34, .22], .01, MET);
    add(new THREE.BoxGeometry(.03, .16, .4).rotateX(.08).translate(s * .185, .58, .06), CLO); tube([s * .19, .71, .0], [s * .17, .72, .24], .014, BLK);
  }
  tube([-.23, 1.16, -.5], [.23, 1.16, -.5], .019, BLK); tube([-.25, .155, -.27], [.25, .155, -.27], .009, MET); tube([-.17, .72, .24], [.17, .72, .24], .016, BLK); tube([-.19, .3, .44], [.19, .3, .44], .012, BLK);
  pad(.35, .08, .4, 0, .5, .08, -.06, CLO); pad(.35, .09, .5, 0, .72, -.2, PI / 2 - .42, CLO); pad(.27, .05, .4, 0, .75, -.165, PI / 2 - .42, CLD); pad(.3, .04, .2, 0, .37, .33, .75, CLO); // seat, back, lining, foot rest
  { const hp = (t, x) => [x, .74 + (.31 + .012 * sin(t * 9)) * sin(t), -.17 - .31 * cos(t)], V = [], n = 12, t0 = .25, t1 = 1.95; for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const u = k => t0 + (t1 - t0) * k / n, X = k => -.215 + .43 * k / 6, a = hp(u(i), X(j)), b = hp(u(i), X(j + 1)), c = hp(u(i + 1), X(j + 1)), d = hp(u(i + 1), X(j)); V.push(...a, ...b, ...c, ...a, ...c, ...d); }
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) V.push(s * .215, .74, -.17, ...hp(t0 + (t1 - t0) * i / n, s * .215), ...hp(t0 + (t1 - t0) * (i + 1) / n, s * .215)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.computeVertexNormals(); add(g, CLO); for (const t of [t0, 1.1, t1]) tube(hp(t, -.22), hp(t, .22), .009, t === t1 ? BLK : CLD); }
  pad(.36, .14, .34, 0, .27, -.02, 0, '#34373c'); pad(.24, .16, .1, 0, .84, -.54, 0, '#7b6a55'); tube([-.08, .91, -.54], [-.08, 1.16, -.5], .005, '#4b3f32'); tube([.08, .91, -.54], [.08, 1.16, -.5], .005, '#4b3f32'); // basket and the bag on the handle
  add(new THREE.CylinderGeometry(.033, .027, .11, 12).translate(.275, .88, -.42), '#efe9dc'); add(new THREE.CylinderGeometry(.035, .035, .012, 12).translate(.275, .94, -.42), '#5a3520');
  // the baby, tucked in
  ball(.082, 0, .765, -.06, SK, 1, 1.02, .98); ball(.087, 0, .785, -.075, '#e9c46a', 1, .9, .97); ball(.022, 0, .87, -.09, '#f4ead2'); for (const s of [-1, 1]) { ball(.0095, s * .029, .765, .017, '#17120f'); ball(.017, s * .045, .742, .005, '#b5714c', 1, .8, .6); ball(.021, s * .079, .757, -.055, SK, .5, 1, .8); ball(.03, s * .1, .655, .1, SK); tube([s * .085, .67, -.03], [s * .1, .655, .09], .03, '#f4ead2'); } ball(.011, 0, .749, .023, '#96593a'); ball(.013, 0, .727, .018, '#c65a4c', 1.5, .5, .5); ball(.1, 0, .635, -.03, '#f4ead2', 1, 1, .8);
  pad(.32, .1, .36, 0, .575, .14, .1, '#e8d9b4'); for (let k = 0; k < 3; k++) pad(.325, .102, .035, 0, .578 - k * .011, .04 + k * .1, .1, '#c9736a');
  let geo = merge(P); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.aC.array), 4)); geo.deleteAttribute('aC'); { const c = geo.attributes.color; for (let i = 0; i < c.count; i++) c.setW(i, 1); } geo = withHull(geo, [[[[-.42, .42], [.3, .42], [.3, .72], [-.1, .95], [-.42, .8]], .2]]); { const c = geo.attributes.color; for (let i = geo.userData.cut; i < c.count; i++) c.setW(i, 1); } pack(geo, true);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); const pram = new THREE.InstancedMesh(geo, mat, 8); pram.frustumCulled = false; pram.castShadow = true; hullShadow(pram); pram.count = 0; scene.add(pram);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0);
  const kidLook = () => { const g = random() < .5; return { ...randomLook(random), top: TOPS[random() * TOPS.length | 0], fem: g, tall: .62 + random() * .14, wide: .9, mask: g ? mask('long') : random() < .4 ? mask('hair', 'cap') : mask('hair') }; };
  let spot = null, look = 0;
  const trouble = () => G.heat || G.tense || G.mt && me.hp <= 0, day = () => G.hour > 8 && G.hour < 20.5;
  function find() { let b = null, bd = 95; for (const a of W().areas) if (a.k === 3) { const d = hypot(a.c[0] - me.x, a.c[1] - me.z); if (d < bd) { bd = d; b = a; } } return b; }
  function step(dt) {
    const w = W(); ph.t += dt;
    if ((look -= dt) < 0) {
      look = 1.2; const a = day() && !trouble() ? find() : null; if (a !== spot) { spot = a; kids.length = 0; if (a) { const r = max(3, min(7, min(a.x1 - a.x0, a.z1 - a.z0) / 2)), n = 3 + random() * 4 | 0; for (let i = 0; i < n; i++) { const t = random() * 7, p = { x: a.c[0] + sin(t) * r, z: a.c[1] + cos(t) * r, r, c: a.c, yaw: random() * 6, look: kidLook(), ph: 0, am: 0, pt: random() * 9, pose: 0, run: 0, wait: random() * 3 }; if (!w.inBld(p.x, p.z) && w.offRoad(p.x, p.z, 2)) kids.push(p); } } }
      for (let i = fam.length - 1; i >= 0; i--) if (hypot(fam[i].x - me.x, fam[i].z - me.z) > 130 || trouble() && hypot(fam[i].x - me.x, fam[i].z - me.z) > 25 || !day()) fam.splice(i, 1);
      if (fam.length < 4 && day() && !trouble()) { const t = random() * 7, d = 35 + random() * 60; let b = null; w.walkG.near(me.x + sin(t) * d, me.z + cos(t) * d, 20, o => { if (!b && o.w.k === 0 && o.w.len > 25) b = o.w; }); if (b) { const s = random() * b.len, p = along(b, s); if (w.offRoad(p[0], p[1], 2) && hypot(p[0] - me.x, p[1] - me.z) > 22) { const L = randomLook(random), kid = random() < .5; fam.push({ w: b, s, d: random() < .5 ? 1 : -1, x: p[0], z: p[1], yaw: 0, look: L, ph: 0, am: .6, pt: random() * 9, pose: 9, kid: kid ? { look: kidLook(), ph: 0, am: .9, pt: 0, pose: 0, yaw: 0, x: 0, z: 0 } : null }); } } }
    }
    for (const k of kids) {
      k.pt += dt; const cd = me.car ? hypot(car.x - k.x, car.z - k.z) : 99;
      if (cd < 12) { k.yaw = atan2(k.x - car.x, k.z - car.z); k.run = 1; k.wait = 0; k.v = 5.5; } else if (k.run <= 0 && (k.wait -= dt) < 0) { const t = random() * 7, r = random() * k.r; k.tx = k.c[0] + sin(t) * r; k.tz = k.c[1] + cos(t) * r; k.run = 1; k.v = 1.6 + random() * 2.2; k.pose = 0; }
      if (k.run > 0) { if (cd >= 12) { const d = hypot((k.tx ??= k.c[0]) - k.x, (k.tz ??= k.c[1]) - k.z); if (d < .4) { k.run = 0; k.wait = 1 + random() * 3; k.pose = random() < .3 ? 3 : random() < .4 ? 8 : 0; k.am = 0; continue; } k.yaw += wrap(atan2(k.tx - k.x, k.tz - k.z) - k.yaw) * min(1, dt * 7); } const o = { x: k.x + sin(k.yaw) * k.v * dt, z: k.z + cos(k.yaw) * k.v * dt }; w.push(o, .3); if (hypot(o.x - k.x, o.z - k.z) < k.v * dt * .3) k.run = 0; k.x = o.x; k.z = o.z; k.am = min(1.25, k.v / 2.6); k.ph += dt * (4 + k.v * 2.4); if (cd >= 12 && random() < dt * .02) k.run = 0; } else k.am = 0;
    }
    for (const f of fam) {
      f.pt += dt; const near = hypot(f.x - me.x, f.z - me.z), stop = near < 2.4 && !me.car, sp = stop ? 0 : 1.05; f.s += f.d * sp * dt; if (f.s < 1 || f.s > f.w.len - 1) { f.d *= -1; f.s = max(1, min(f.w.len - 1, f.s)); } const p = along(f.w, f.s), away = me.car && near < 14 ? min(3, 14 - near) : 0; f.off = (f.off || 0) + ((away ? 2.6 : .5) - (f.off || 0)) * min(1, dt * 4); const yw = atan2(p[2] * f.d, p[3] * f.d); f.yaw += wrap(yw - f.yaw) * min(1, dt * 5); f.x = p[0] + cos(yw) * f.off; f.z = p[1] - sin(yw) * f.off; f.am = sp ? .6 : 0; f.ph += dt * sp * 5.4;
      if (f.kid) { const k = f.kid; k.x = f.x - cos(f.yaw) * .75; k.z = f.z + sin(f.yaw) * .75; k.yaw = f.yaw + sin(f.pt * .7) * .3; k.am = sp ? .75 : 0; k.ph += dt * sp * 7.6; k.pt += dt; }
    }
    if ((ph.say -= dt) < 0) { ph.say = 9 + random() * 14; const L = [...kids.map(k => [k, KID, 1.7]), ...fam.map(f => [f, MUM, 1.05])].filter(([o]) => hypot(o.x - me.x, o.z - me.z) < 20); if (L.length && !me.car && !G.room && G.turn(4)) { const [o, S, pitch] = L[random() * L.length | 0], s = S[random() * S.length | 0]; o.word = { s, t: 3.5 }; voice.speak(S === KID ? 'Mina' : 'Fatima', s, { vol: max(.15, .8 - hypot(o.x - me.x, o.z - me.z) / 26), pitch }); } }
    for (const o of [...kids, ...fam]) if (o.word && (o.word.t -= dt) < 0) o.word = null;
  }
  function put(crowd) { if (G.room) { pram.count = 0; return; } for (const k of kids) crowd.put(k); let n = 0; for (const f of fam) { crowd.put(f); if (f.kid) crowd.put(f.kid); if (n < 8) pram.setMatrixAt(n++, m.compose(v.set(f.x + sin(f.yaw) * 1.1, 0, f.z + cos(f.yaw) * 1.1), q.setFromAxisAngle(UP, f.yaw), one)); } pram.count = n; pram.instanceMatrix.needsUpdate = true; }
  return { step, put, kids, fam };
}
