// The booster: soft hot flames out of the real exhaust pipes, a warm glow on the road. Nothing jumps from frame to frame, so nothing flickers
import * as THREE from '../../vendor/three/three.module.min.js';
const { sin, cos, exp, min, max } = Math;
// where the pipes end: [side, height, front or back]
const PIPES = { bike: [[.2, .56, -.78]], cruiser: [[.17, .34, -.92], [-.17, .34, -.92]], dirt: [[.16, .92, -.74]], scooter: [[.16, .36, -.8]], quad: [[.2, .44, -.72]], sport: [[.5, .33, 0], [-.5, .33, 0]], rick: [[.3, .36, -1.34]] };
const pic = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), D = x.createImageData(w, h); for (let i = 0; i < w * h; i++) { const q = f((i % w + .5) / w, (Math.floor(i / w) + .5) / h); for (let k = 0; k < 3; k++) D.data[i * 4 + k] = min(255, max(0, q[k]) * 255); D.data[i * 4 + 3] = 255; } x.putImageData(D, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const S = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function makeBoost(scene, hillScene, cam, CARS) {
  // u across, v from the pipe (0) to the tip (1): blue-white core with soft shock rings, orange body, dark red tip
  const flame = pic(64, 256, (u, v) => { const r = Math.abs(u * 2 - 1), w = .2 + .62 * S(0, .22, v) * (1 - v) ** .7, d = r / max(w, .02), body = exp(-d * d * 2.6) * S(0, .03, v) * (1 - S(.35, 1, v)), core = exp(-d * d * 14) * (1 - S(.1, .62, v)), ring = core * (.65 + .35 * cos(v * 62)) * (1 - S(.05, .5, v)); return [body * 1.0 + core * .35 + ring * .3, body * (.52 - .34 * v) + core * .45 + ring * .5, body * .1 + core * .55 + ring * .9]; });
  const halo = pic(64, 64, (u, v) => { const r = Math.hypot(u - .5, v - .5) * 2, a = (1 - S(0, 1, r)) ** 2.2; return [a, a * .5, a * .16]; });
  const mat = (map, o) => new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, ...o }), F = mat(flame), H = mat(halo), R = mat(halo);
  // three thin sheets around the middle look round from every side
  const sheet = new THREE.PlaneGeometry(1, 1, 1, 6).translate(0, -.5, 0).rotateX(Math.PI / 2), G = new THREE.Group(), jets = [], q = new THREE.Quaternion();
  for (let i = 0; i < 2; i++) { const j = new THREE.Group(); for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(sheet, F); m.rotation.z = k * Math.PI / 3; j.add(m); } j.dot = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), H); j.add(j.dot); jets.push(j); G.add(j); }
  const road = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 5.4, 4, 6).rotateX(-Math.PI / 2).translate(0, .04, -2), R); road.renderOrder = 3; G.add(road); G.visible = false; scene.add(G); G.traverse(o => { if (o.isMesh) { o.frustumCulled = false; hillScene(o); } });
  let k = 0; G.rotation.order = 'YXZ';
  return { get k() { return k; }, step(dt, t, car, on) {
    k += ((on ? 1 : 0) - k) * min(1, dt * (on ? 9 : 6)); G.visible = k > .02; if (!G.visible) return; const T = CARS[car.k], P = PIPES[car.k] || [[.45, .32, 0], [-.45, .32, 0]], s = sin(car.yaw), c = cos(car.yaw);
    G.position.set(car.x, car.by || 0, car.z); G.rotation.set(car.rx || 0, car.yaw, car.rz || 0); const wave = 1 + sin(t * 11) * .05 + sin(t * 7.3 + 1) * .04, w = T.bike ? .34 : .5, len = (T.bike ? 1.15 : 1.7) * (.35 + .65 * k) * wave;
    jets.forEach((j, i) => { const p = P[i]; j.visible = !!p; if (!p) return; j.position.set(p[0], p[1], p[2] || -(T.l / 2) + .04); for (let n = 0; n < 3; n++) j.children[n].scale.set(w, w, len); j.dot.scale.setScalar(w * 2.3); q.copy(G.quaternion).invert(); j.dot.quaternion.copy(q.multiply(cam.quaternion)); });
    F.opacity = k * .95; H.opacity = k * .8; R.opacity = k * .3 * (car.by > .4 ? 0 : 1); road.position.z = -(T.l / 2);
  } };
}
