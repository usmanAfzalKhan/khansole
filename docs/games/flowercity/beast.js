// The tall one: fur, long arms, a heavy brow. An animal nobody has a name for, never a person in a costume.
import * as THREE from '../../vendor/three/three.module.min.js';
import { UC, H } from './hill.js'; import { piece, plainG } from './world.js';
const { sin, cos, sqrt, PI, max } = Math, FUR = ['#3b2716', '#4a3320', '#2f1f12', '#58402a', '#43301f'], SKIN = '#5d4b3e';
let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, UP = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), D = new THREE.Vector3(), E = new THREE.Vector3();
// a solid shape with locks of hair hanging off it
function furry(c, r, n, len, bald) {
  const L = [piece(new THREE.SphereGeometry(1, 12, 9).scale(...r).translate(...c), '#35230f')];
  for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 2, q = sqrt(1 - y * y), a = i * 2.39996 + rnd() * .5, N = [cos(a) * q, y, sin(a) * q]; if (bald?.(N)) continue; D.set(N[0] * .55, N[1] * .3 - .8, N[2] * .55).normalize(); const l = len * (.7 + rnd() * .6), g = new THREE.ConeGeometry(l * .24, l, 4, 1, true).translate(0, l * .3, 0); g.applyQuaternion(Q.setFromUnitVectors(UP, D)); E.set(c[0] + N[0] * r[0], c[1] + N[1] * r[1], c[2] + N[2] * r[2]); g.translate(E.x, E.y, E.z); L.push(piece(g, FUR[i % 5])); }
  return L;
}
let G0 = null; function shapes() {
  if (G0) return G0; const sp = (x, y, z, a, b, c, h) => piece(new THREE.SphereGeometry(1, 10, 8).scale(a, b, c).translate(x, y, z), h);
  const head = [...furry([0, 2.29, .17], [.19, .25, .21], 90, .15, n => n[2] > .45 && n[1] < .62), sp(0, 2.25, .3, .135, .17, .1, SKIN), sp(0, 2.34, .385, .14, .032, .04, '#3a2a1e'), sp(0, 2.15, .38, .085, .06, .05, '#6b5748'), sp(0, 2.235, .415, .038, .035, .03, '#2b211a'), piece(new THREE.BoxGeometry(.1, .012, .02).translate(0, 2.135, .425), '#1d1410'), ...[-1, 1].flatMap(s => [sp(s * .06, 2.3, .385, .024, .019, .018, '#120c08'), sp(s * .057, 2.303, .4, .008, .008, .006, '#e0a040')])];
  const body = [...furry([0, 1.55, 0], [.41, .58, .31], 190, .24), ...furry([0, 1.93, .05], [.53, .28, .33], 120, .24), ...head];
  const arm = s => [...furry([0, -.34, 0], [.145, .42, .15], 62, .22), ...furry([s * .02, -.95, .05], [.12, .38, .125], 62, .24), sp(s * .01, -1.33, .08, .08, .12, .06, SKIN), ...[-1, 0, 1].map(k => sp(k * .045, -1.44, .09, .02, .075, .022, '#4a3b30'))];
  const leg = () => [...furry([0, -.3, 0], [.2, .42, .21], 74, .22), ...furry([0, -.78, -.01], [.14, .36, .15], 62, .22), sp(0, -1.1, .09, .11, .055, .23, SKIN)];
  return G0 = { body: plainG(body), arms: [plainG(arm(-1)), plainG(arm(1))], legs: [plainG(leg()), plainG(leg())] };
}
export function makeBeasts(scene) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), pool = []; let n = 0;
  const rig = () => { const S = shapes(), g = new THREE.Group(), t = new THREE.Group(), m = (q, x, y, p) => { const k = new THREE.Mesh(q, mat); k.position.set(x, y, 0); k.castShadow = true; p.add(k); return k; }; g.add(t); t.position.y = 1.15; const o = { g, t, body: m(S.body, 0, -1.15, t), arms: [m(S.arms[0], -.5, .9, t), m(S.arms[1], .5, .9, t)], legs: [m(S.legs[0], -.19, 1.14, g), m(S.legs[1], .19, 1.14, g)] }; g.rotation.order = 'YXZ'; scene.add(g); return o; };
  return { begin() { n = 0; }, put(o, time) {
    const r = pool[n] ??= rig(), s = (o.look?.tall || 1.38) / 1.38, w = (o.am || 0) * .62, a = sin(o.ph || 0) * w, br = sin(time * 1.7 + n) * .012, down = o.pose === 12 ? Math.min(1, (o.pt || 0) * 1.4) : 0, low = o.crouch ? 1 : 0; n++; r.g.visible = true;
    r.g.scale.set(s, s * (1 - low * .3), s); r.g.position.set(o.x, H(o.x, o.z) - UC.value + down * .28 * s + Math.abs(cos(o.ph || 0)) * .05 * w, o.z); r.g.rotation.set(-down * PI / 2, o.yaw || 0, 0); r.t.rotation.set(.16 + w * .16 + low * .35 + br, a * .12, 0);
    r.legs[0].rotation.x = -a; r.legs[1].rotation.x = a; r.arms[0].rotation.set(a * .9 - .12, 0, -.1); r.arms[1].rotation.set(-a * .9 - .12, 0, .1); if (o.pose === 8) r.arms[1].rotation.set(-2.5 + sin(time * 5) * .18, 0, .35);
  }, end() { for (let i = n; i < pool.length; i++) pool[i].g.visible = false; } };
}
