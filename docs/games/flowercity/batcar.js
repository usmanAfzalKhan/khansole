// The black car a man really drives around Brampton: very long, a round jet mouth between two fat front wings, a low glass bubble set far back, and scalloped fins.
import * as THREE from '../../vendor/three/three.module.min.js';
const { sin, cos, PI, max, min } = Math;
export function batCar(tag, merge, lite) {
  const n = lite ? .6 : 1, K = '#0c0d10', K2 = '#15171b', G = [], t = (g, c, e = 0) => G.push(tag(g.index ? g.toNonIndexed() : g, c, e)), s = (v) => max(6, Math.round(v * n));
  const loft = (Z, seg) => { const v = [], ix = []; for (const [z, w, y1, y0, p = .55] of Z) for (let i = 0; i <= seg; i++) { const a = i / seg * PI, c = cos(a), q = sin(a); v.push(Math.sign(c) * Math.abs(c) ** p * w, y0 + (y1 - y0) * q ** p, z); } for (let j = 0; j + 1 < Z.length; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + 1, c = a + seg + 1, d = c + 1; ix.push(a, c, b, b, c, d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const egg = (x, y, z, a, b, c) => new THREE.SphereGeometry(1, s(18), s(12)).scale(a, b, c).translate(x, y, z), tube = (r0, r1, z0, z1, x, y, m = 20, open = false) => new THREE.CylinderGeometry(r1, r0, z1 - z0, s(m), 1, open).rotateX(PI / 2).translate(x, y, (z0 + z1) / 2);
  // floor and hull. z runs from the tail (-3) to the nose (+3)
  t(loft([[2.72, .72, .46, .2], [2.45, .95, .56, .17], [1.7, 1.0, .62, .16], [.7, .98, .7, .16], [-.3, 1.02, .78, .16], [-1.4, 1.1, .84, .17], [-2.4, 1.08, .8, .2], [-2.86, .84, .66, .3]], s(20)), K);
  // the jet down the middle, with its round mouth
  t(loft([[2.78, .36, .9, .3, .5], [2.2, .42, .97, .3, .5], [1.1, .46, 1.0, .3, .5], [.2, .52, 1.0, .3, .5], [-.3, .5, .98, .3, .5]], s(16)), K); t(new THREE.TorusGeometry(.325, .045, s(8), s(24)).translate(0, .6, 2.78), '#2a2d33'); t(new THREE.CircleGeometry(.32, s(24)).translate(0, .6, 2.775), '#050506'); t(new THREE.ConeGeometry(.13, .3, s(14)).rotateX(PI / 2).translate(0, .6, 2.88), '#8b9197'); if (!lite) for (let i = 0; i < 14; i++) t(new THREE.BoxGeometry(.03, .2, .02).translate(0, .2, 0).rotateZ(i / 14 * 2 * PI).translate(0, .6, 2.79), '#3a3e45');
  for (const x of [-1, 1]) {
    t(egg(x * .84, .56, 1.72, .33, .36, 1.18), K); t(egg(x * .92, .62, -1.72, .34, .47, 1.28), K); // wings over the wheels
    t(egg(x * .8, .47, 2.66, .15, .1, .2), '#08090a'); t(egg(x * .84, .52, 2.76, .1, .05, .09), '#ffd27a', 2); // the mouths under the lamps
    t(tube(.17, .2, -.25, .35, x * .62, .88, 16), K2); t(new THREE.CircleGeometry(.15, s(16)).translate(x * .62, .88, .356), '#040405'); t(egg(x * .6, .86, -.5, .24, .24, .72), K); // intakes beside the glass
    t(new THREE.BoxGeometry(.1, .12, 2.1).translate(x * 1.02, .28, 0), K2); for (let i = 0; i < (lite ? 2 : 5); i++) t(new THREE.BoxGeometry(.02, .2, .05).rotateX(.3).translate(x * 1.02, .52, .55 - i * .14), '#040405');
    // the fin: rises out of the back wing, sweeps back, and is cut in scallops behind
    const q = new THREE.Shape(); q.moveTo(-.55, .86); q.bezierCurveTo(-1.3, 1.16, -1.9, 1.34, -2.98, 1.62); q.quadraticCurveTo(-2.62, 1.36, -2.74, 1.16); q.quadraticCurveTo(-2.48, 1.06, -2.66, .84); q.quadraticCurveTo(-2.4, .8, -2.5, .6); q.lineTo(-.9, .6); q.closePath(); const f = new THREE.ExtrudeGeometry(q, { depth: .05, bevelEnabled: !lite, bevelSize: .012, bevelThickness: .012, bevelSegments: 1, curveSegments: lite ? 3 : 8 }); f.rotateY(-PI / 2).translate(.025, 0, 0).rotateZ(-x * .1).translate(x * .86, .02, 0); t(f, K);
    for (const [u, y] of [[.74, .56], [.74, .36]]) { t(tube(.085, .085, -2.94, -2.8, x * u, y, 14), '#1c1e22'); t(new THREE.CircleGeometry(.072, s(14)).rotateY(PI).translate(x * u, y, -2.945), '#e01b10', 3); }
  }
  // the bubble, the spine behind it, and the burner
  t(egg(0, .93, -.72, .46, .4, .98), '#0a1016'); t(new THREE.TorusGeometry(.45, .02, 5, s(20)).scale(1, .88, 1).translate(0, .93, -.72), K2); t(egg(0, .84, -1.75, .42, .36, 1.1), K); t(tube(.27, .31, -3.08, -2.6, 0, .6, 22), '#1c1e22'); t(new THREE.CircleGeometry(.24, s(20)).rotateY(PI).translate(0, .6, -3.085), '#2a0d05'); t(new THREE.TorusGeometry(.25, .03, s(6), s(22)).translate(0, .6, -3.08), '#6d7278');
  return merge(G);
}
