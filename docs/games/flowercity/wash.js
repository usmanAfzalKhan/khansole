// Drive-through car washes beside the gas stations. Drive in one end slowly, come out clean with the dents gone.
import * as THREE from '../../vendor/three/three.module.min.js';
import { merge, piece, propMat } from './world.js';
import { hillify } from './hill.js';
const { sin, cos, hypot, abs, min, max, random, PI } = Math;
const L = 7, HW = 2.15, CAP = 3, COST = 12, LINES = ['Fresh. Now don\'t drive down Bovaird or it\'s over.', 'Clean car. Zero dollars for gas.', 'Whoever parks beside you is about to feel poor.'];
export function makeWash({ scene, car, me, G, W, puff, audio, pay, toast, money }) {
  let list = null, near = [], T = 0, spin = 0, on = null, far = 0, dir = 0, n = 0, hiss = 0;
  fetch('./wash.json?v=1').then(r => r.json()).then(d => { list = d.map(([name, x, z, a]) => ({ name, x, z, a, s: sin(a), c: cos(a) })); }).catch(() => { list = []; });
  const box = (w, h, d, x, y, z, c, e = 0) => piece(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c, e), P = [];
  P.push(box(HW * 2 - .1, .06, L * 2 + 3, 0, .04, 0, '#a7a9a6'), box(.12, .1, L * 2, -1.05, .08, 0, '#e0b934'), box(HW * 2 + .5, .3, L * 2 + .4, 0, 3.35, 0, '#e8ebec'), box(HW * 2 + .6, .6, .3, 0, 3.5, L + .1, '#1f5fae'), box(HW * 2 + .6, .6, .3, 0, 3.5, -L - .1, '#1f5fae'));
  for (const s of [-1, 1]) { P.push(box(.2, 1.1, L * 2, s * HW, .55, 0, '#d5d9da'), box(.2, .5, L * 2, s * HW, 2.95, 0, '#d5d9da')); for (let i = 0; i <= 4; i++) P.push(box(.26, 3.2, .3, s * HW, 1.6, -L + .15 + i * (L * 2 - .3) / 4, '#1f5fae')); P.push(box(.05, .06, L * 2 - 1, s * (HW - .5), 3.17, 0, '#ffffff', .9)); }
  const mat = hillify(propMat(false)), gl = hillify(new THREE.MeshLambertMaterial({ color: '#9cc3d8', transparent: true, opacity: .35, depthWrite: false, side: THREE.DoubleSide })), body = new THREE.InstancedMesh(merge(P), mat, CAP), glass = new THREE.InstancedMesh(merge([-1, 1].map(s => box(.04, 1.6, L * 2 - .3, s * HW, 1.9, 0, '#ffffff'))), gl, CAP);
  const B = []; for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; B.push(piece(new THREE.BoxGeometry(.42, 2.5, .05).translate(.24, 1.5, 0).rotateY(a), i % 2 ? '#2f7fd6' : '#e23b4a')); } B.push(piece(new THREE.CylinderGeometry(.06, .06, 3.1, 6).translate(0, 1.6, 0), '#8c9498')); const brush = new THREE.InstancedMesh(merge(B), mat, 4);
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#1f5fae'; x.fillRect(0, 0, 512, 64); x.fillStyle = '#fff'; x.font = "800 54px 'Saira Condensed',sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CAR WASH', 256, 35); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const sg = new THREE.BufferGeometry(), sq = [new THREE.PlaneGeometry(4, .5).translate(0, 3.5, L + .27), new THREE.PlaneGeometry(4, .5).rotateY(PI).translate(0, 3.5, -L - .27)].map(g => g.toNonIndexed()); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) sg.setAttribute(k, new THREE.Float32BufferAttribute(sq.flatMap(g => [...g.attributes[k].array]), n)); const sign = new THREE.InstancedMesh(sg, hillify(new THREE.MeshBasicMaterial({ map: tx })), CAP);
  for (const m of [body, glass, brush, sign]) { m.count = 0; m.frustumCulled = false; scene.add(m); } body.castShadow = true;
  const M = new THREE.Matrix4(), solid = new WeakSet();
  function place() {
    near = list.filter(w => abs(w.x - me.x) < 260 && abs(w.z - me.z) < 260).sort((a, b) => hypot(a.x - me.x, a.z - me.z) - hypot(b.x - me.x, b.z - me.z)).slice(0, CAP);
    near.forEach((w, i) => { M.makeRotationY(w.a).setPosition(w.x, 0, w.z); for (const m of [body, glass, sign]) m.setMatrixAt(i, M); if (!solid.has(w)) { solid.add(w); for (const s of [-1, 1]) for (let k = -L; k <= L; k += .7) { const px = w.x + w.s * k + w.c * s * HW, pz = w.z + w.c * k - w.s * s * HW; W().posts.add(px, pz, px, pz, { x: px, z: pz, r: .16 }); } } });
    // nobody parks in the wash or in front of its doors
    for (const w of near) W().parkG?.near(w.x, w.z, L + 9, p => { if (p.gone) return; const dx = p.x - w.x, dz = p.z - w.z; if (abs(dx * w.s + dz * w.c) < L + 7 && abs(dx * w.c - dz * w.s) < HW + 2) p.gone = true; });
    for (const m of [body, glass, sign]) { m.count = near.length; m.instanceMatrix.needsUpdate = true; }
  }
  function step(dt) {
    if (!list) return; if ((T -= dt) < 0) { T = .6; place(); } const w = near[0]; if (!w) { brush.count = 0; on = null; return; }
    const o = me.car ? car : me, dx = o.x - w.x, dz = o.z - w.z, u = dx * w.s + dz * w.c, v = dx * w.c - dz * w.s, inn = me.car && abs(u) < L && abs(v) < HW; spin += dt * (inn ? 7 : .5);
    if (hypot(dx, dz) < 90) { [[-3, -1], [-3, 1], [2.5, -1], [2.5, 1]].forEach(([k, s], i) => { const e = HW - (inn && abs(u - k) < 3 ? .62 : .5); M.makeRotationY(spin * s + i).setPosition(w.x + w.s * k + w.c * s * e, 0, w.z + w.c * k - w.s * s * e); brush.setMatrixAt(i, M); }); brush.count = 4; brush.instanceMatrix.needsUpdate = true; } else brush.count = 0;
    if (!inn) { if (on === w && far > L * 1.5) { if (money() >= COST) { pay(-COST, 'Car wash'); car.dmg = 0; car.shine = G.t; toast(LINES[n++ % LINES.length], 4); } else toast('The machine ate your last coins. Free wash', 4); } on = null; return; }
    if (on !== w) { on = w; dir = u > 0 ? -1 : 1; far = 0; toast(`${w.name} car wash. Go through slowly, $${COST}`, 3); } far = max(far, (u * dir) + L);
    const sp = hypot(car.vx, car.vz); if (sp > 4.5) { const k = max(4.5 / sp, 1 - dt * 5); car.vx *= k; car.vz *= k; }
    if ((hiss -= dt) < 0) { hiss = .9; audio.play('hiss', .35); }
    if (random() < dt * 40) { const s = random() < .5 ? -1 : 1, k = u + (random() - .5) * 4; puff(w.x + w.s * k + w.c * s * 1.5, .6 + random() * 1.8, w.z + w.c * k - w.s * s * 1.5, 2, far < L ? [.95, .97, 1] : [.6, .8, .95], 1.1, .6, far < L ? 1.5 : 6); }
  }
  return { step, get near() { return near; }, get list() { return list; }, get on() { return on; } };
}
