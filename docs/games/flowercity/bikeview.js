// Looking over the handlebars: bars, gloved hands, mirrors and a small speed screen. One mesh for the bars, one for the arms, one for the screen.
import * as THREE from '../../vendor/three/three.module.min.js';
const { PI, round, abs } = Math;
export function makeBikeView(scene, cam) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), UPV = V(0, 1, 0);
  const paint = (g, hex) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const tube = (a, b, r0, r1, c, n = 12) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r0, d.length(), n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UPV, d.normalize())); return paint(g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), c); };
  const ball = (r, p, c, x = 1, y = 1, z = 1) => paint(new THREE.SphereGeometry(r, 14, 10).scale(x, y, z).translate(p.x, p.y, p.z), c), box = (w, h, d, p, c, rx = 0) => paint(new THREE.BoxGeometry(w, h, d).rotateX(rx).translate(p.x, p.y, p.z), c);
  const join = L => { const n = L.reduce((s, g) => s + g.attributes.position.count, 0), o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const a = new Float32Array(n * 3); let i = 0; for (const g of L) { a.set(g.attributes[k].array, i); i += g.attributes[k].array.length; } o.setAttribute(k, new THREE.BufferAttribute(a, 3)); } return o; };
  const BLK = '#121316', CH = '#aeb5ba', B = [], A = [], S = [];
  // the bars turn around the stem, which is the middle of this group
  B.push(tube(V(-.09, 0, 0), V(.09, 0, 0), .017, .017, CH), box(.09, .05, .07, V(0, -.012, 0), BLK), tube(V(0, -.02, 0), V(0, -.24, -.06), .024, .03, BLK));
  for (const s of [-1, 1]) {
    B.push(tube(V(s * .08, 0, 0), V(s * .2, .055, .02), .016, .016, CH), tube(V(s * .2, .055, .02), V(s * .3, .06, .07), .016, .016, CH), tube(V(s * .29, .06, .066), V(s * .43, .052, .13), .021, .021, BLK), tube(V(s * .43, .052, .13), V(s * .445, .051, .137), .025, .025, CH), box(.05, .036, .04, V(s * .285, .066, .055), BLK), tube(V(s * .285, .062, .035), V(s * .41, .045, .075), .007, .005, CH));
    B.push(tube(V(s * .27, .07, .05), V(s * .34, .2, .02), .006, .006, BLK), ball(.058, V(s * .35, .225, .02), BLK, 1.25, .85, .3), ball(.05, V(s * .35, .225, .031), '#9fb2c0', 1.25, .85, .16), tube(V(s * .27, .05, .04), V(s * .05, -.09, -.07), .005, .005, BLK, 6));
    // a glove around the grip, then the sleeve coming back to your shoulder
    const h = V(s * .36, .062, .1); A.push(ball(.043, V(h.x, h.y + .012, h.z + .012), BLK, 1.15, .82, 1.2)); for (let i = 0; i < 4; i++) A.push(tube(V(h.x - .034 + i * .023, h.y + .03, h.z - .016 + s * (i - 1.5) * .01), V(h.x - .034 + i * .023, h.y - .006, h.z - .05 + s * (i - 1.5) * .01), .0125, .011, BLK, 7)); A.push(tube(V(h.x - s * .045, h.y + .012, h.z + .005), V(h.x - s * .075, h.y - .012, h.z - .025), .012, .011, BLK, 7), tube(V(h.x, h.y + .008, h.z + .04), V(h.x + s * .012, h.y + .002, h.z + .1), .034, .04, '#2a2c31'));
    S.push(tube(V(h.x + s * .01, h.y + .004, h.z + .085), V(s * .43, -.03, .42), .042, .07, '#ffffff', 16));
  }
  B.push(box(.12, .072, .018, V(0, .062, .0), BLK, -.5));
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: .015 }), sleeve = new THREE.MeshLambertMaterial({ color: '#1a1b20' }), cv = document.createElement('canvas'); cv.width = 128; cv.height = 72; const x = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const root = new THREE.Group(), stem = new THREE.Group(), scr = new THREE.Mesh(new THREE.PlaneGeometry(.108, .06), new THREE.MeshBasicMaterial({ map: tex })); scr.position.set(0, .067, .0105); scr.rotation.x = -.5; stem.add(new THREE.Mesh(join(B), mat), new THREE.Mesh(join(A), mat), new THREE.Mesh(join(S), sleeve), scr); stem.position.set(0, -.37, -.56); root.add(stem); root.traverse(o => { o.frustumCulled = false; }); cam.add(root); if (!cam.parent) scene.add(cam); root.visible = false;
  let shown = -1; const q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ');
  const face = k => { if (k === shown) return; shown = k; x.fillStyle = '#0a0f12'; x.fillRect(0, 0, 128, 72); x.fillStyle = '#eaf6ff'; x.textAlign = 'center'; x.font = "800 50px 'Saira Condensed',sans-serif"; x.fillText(k, 64, 47); x.fillStyle = '#8fb3c4'; x.font = "600 17px 'Saira Condensed',sans-serif"; x.fillText('km/h', 64, 65); tex.needsUpdate = true; };
  return { root, wear: c => sleeve.color.setRGB(c[0], c[1], c[2]),
    // on: seen or not. o: { yaw, steer, dive, roll, kmh }
    step(on, o) { root.visible = on; if (!on) return; e.set(-o.dive, o.yaw + PI, o.roll); q.setFromEuler(e); root.quaternion.copy(cam.quaternion).invert().multiply(q); stem.rotation.y = -o.steer * .32; const k = round(o.kmh); if (abs(k - shown) > 0) face(k); } };
}
