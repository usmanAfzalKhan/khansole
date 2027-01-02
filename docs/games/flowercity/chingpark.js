// Chinguacousy Park as it stands (satellite 2026, Street View May 2026): the blue Terry Fox track, the red and teal playground,
// the splash pad, the red barn of the petting zoo, the skate park, the skating trail and the paddle boats
import * as THREE from '../../vendor/three/three.module.min.js';
const { sin, cos, PI, hypot, atan2 } = Math;
export const TRAIL = [[8423, -4190], [8431, -4181], [8439, -4165], [8444, -4152], [8444, -4148], [8442, -4144], [8439, -4142], [8432, -4143], [8426, -4146], [8423, -4153], [8423, -4169], [8421, -4175], [8412, -4178], [8407, -4186], [8392, -4188], [8388, -4197], [8386, -4199], [8379, -4199], [8371, -4194], [8365, -4194], [8360, -4201], [8359, -4215], [8365, -4220], [8384, -4216], [8401, -4208]];
export function chinguacousy(key, F, bits, piece, K, col) {
  if (key !== '8,-5' && key !== '7,-5') return;
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (r, h, m = 8, q = r) => new THREE.CylinderGeometry(r, q, h, m), at = (g, x, y, z, c) => bits.push(piece(g.translate(x, y, z), c, .11));
  if (key === '7,-5') { // paddle boats tied up at the pavilion
    ['#2f6fb5', '#d9a12a', '#c23a34', '#2f8f7a', '#e8e6df'].forEach((c, i) => { const x = 8099 + i * 2.6, z = -4246 - i * 1.6; at(box(1.5, .5, 2.9), x, .25, z, c); at(box(1.2, .5, .5), x, .7, z + .5, '#e9e7e0'); at(box(1.5, .3, .5), x, .55, z - 1.2, c); }); return;
  }
  const disc = (x, z, r, c, m = 20) => F.low.poly(Array.from({ length: m }, (_, i) => [x + cos(i / m * 2 * PI) * r, z + sin(i / m * 2 * PI) * r]), col(c, 6));
  // ---- track and field
  { const X = 8437, Z = -4359, BLUE = col('#3a5c8c', 6), S = 42.2, R = 40.9, p = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * PI; p.push([X + cos(a) * R, Z + S + sin(a) * R]); } for (let i = 0; i <= 18; i++) { const a = PI + i / 18 * PI; p.push([X + cos(a) * R, Z - S + sin(a) * R]); } p.push(p[0]);
    F.low.poly([[X - 31, Z - 68], [X + 31, Z - 68], [X + 31, Z + 68], [X - 31, Z + 68]], col('#7f8a55', 6)); for (const s of [-1, 1]) F.low.poly([[X - 29.7, Z + s * 59.5 - 5], [X + 29.7, Z + s * 59.5 - 5], [X + 29.7, Z + s * 59.5 + 5], [X - 29.7, Z + s * 59.5 + 5]], BLUE);
    F.low.line(p, 9.4, BLUE); for (let i = 0; i <= 8; i++) { const r = R - 4.5 + i * 1.125, q = []; for (const [s, a0] of [[1, 0], [-1, PI]]) for (let j = 0; j <= 14; j++) { const a = a0 + j / 14 * PI; q.push([X + cos(a) * r, Z + s * S + sin(a) * r]); } q.push(q[0]); F.mark.line(q, .12, K.WHITE, false); } F.low.poly([[X - 45.5, Z + 42], [X - 36, Z + 42], [X - 20, Z + 82], [X - 12, Z + 88], [X - 12, Z + 95], [X - 45.5, Z + 95]], BLUE);
    for (let i = 0; i < 11; i++) F.mark.line([[X - 29.7, Z - 50.3 + i * 10.06], [X + 29.7, Z - 50.3 + i * 10.06]], .3, K.WHITE, false); for (const s of [-1, 1]) F.mark.line([[X + s * 29.7, Z - 64], [X + s * 29.7, Z + 64]], .3, K.WHITE, false);
    for (const s of [-1, 1]) { const z = Z + s * 50.3, Y = '#d9b32e'; at(cyl(.12, 3), X, 1.5, z + s * 1.2, Y); at(box(5.7, .16, .16), X, 3.05, z, Y); at(box(.16, .16, 1.2), X, 3, z + s * .6, Y); for (const u of [-1, 1]) at(cyl(.07, 6.2, 6), X + u * 2.82, 6.1, z, Y); }
    for (const x of [-52, 52]) for (const z of [-38, 38]) { at(cyl(.16, 21, 6, .3), X + x, 10.5, Z + z, '#8d9296'); at(box(.5, 1.6, 3.6), X + x * .99, 20.6, Z + z, '#c9ced2'); }
    for (const z of [-18, 0, 18]) for (let r = 0; r < 5; r++) { at(box(.7, .08, 14), X - 50 - r * .75, .45 + r * .38, Z + z, '#b4babd'); if (r % 2) at(box(.08, .45 + r * .38, 14), X - 50.3 - r * .75, (.45 + r * .38) / 2, Z + z, '#7d8488'); }
    // hammer cage on the far side
    for (let i = 0; i < 7; i++) { const a = -1.9 + i * .64; at(cyl(.06, 4.6, 5), 8497 + cos(a) * 3.4, 2.3, -4330 + sin(a) * 3.4, '#8d9296'); } disc(8497, -4330, 2.4, '#a9a69e', 14); }
  F.low.poly(TRAIL, col('#c9c4b8', 6));
  // ---- playground: red frames, teal tubes, a yellow slide, grey roofs
  { const X = 8234, Z = -4327, RED = '#b5282c', TEAL = '#1fa3ae'; disc(X, Z, 13.5, '#8a7f76', 24); disc(X - 5, Z + 6, 5, '#3f7fb0'); disc(X + 5, Z - 5, 4.6, '#7a5a96'); disc(X + 4, Z + 7, 3.4, '#5f9a4c'); disc(X - 6, Z - 5, 3.6, '#c98a35');
    const tower = (x, z, h, roof) => { for (const a of [-1, 1]) for (const b of [-1, 1]) at(cyl(.09, h + 2.6, 6), X + x + a * 1.1, (h + 2.6) / 2, Z + z + b * 1.1, RED); at(box(2.4, .14, 2.4), X + x, h, Z + z, '#4d5256'); for (const a of [-1, 1]) { at(box(.07, .9, 2.2), X + x + a * 1.1, h + .55, Z + z, a > 0 ? RED : TEAL); } if (roof) for (const a of [-1, 1]) bits.push(piece(box(1.75, .1, 2.9).rotateZ(-a * .5).translate(X + x + a * .75, h + 2.75, Z + z), '#6f777b', .11)); };
    tower(-4.6, -3.4, 2.6, 1); tower(0, -3.4, 3.4, 1); tower(4.6, -1.4, 2.2, 1); tower(1.4, 3, 1.8, 0);
    const br = (x0, z0, y0, x1, z1, y1) => { const l = hypot(x1 - x0, z1 - z0), g = box(l, .1, 1.1).rotateZ(atan2(y1 - y0, l)).rotateY(-atan2(z1 - z0, x1 - x0)); at(g, X + (x0 + x1) / 2, (y0 + y1) / 2, Z + (z0 + z1) / 2, '#565c60'); }; br(-3.5, -3.4, 2.6, -1.1, -3.4, 3.4); br(1.1, -3, 3.4, 3.6, -1.8, 2.2); br(3.9, -.3, 2.2, 2, 2, 1.8);
    const tube = (P, r, c) => bits.push(piece(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(q => new THREE.Vector3(X + q[0], q[1], Z + q[2]))), 18, r, 8, false), c, .11));
    tube([[0, 4, -4.5], [0, 3.9, -6.2], [2.2, 3.2, -7.8], [4.2, 2.3, -6.6], [3.4, 1.4, -4.9], [1.6, .7, -5.8], [.6, .5, -7.6]], .52, TEAL); tube([[-5.7, 3.2, -3.4], [-7.4, 3, -3.6], [-8.6, 2, -1.8], [-8, 1, .4], [-6.6, .55, 1.4]], .5, TEAL);
    { const g = box(1, .1, 5).rotateX(.46); at(g, X + 4.6, 1.15, Z + 2, '#e8a91e'); for (const s of [-1, 1]) at(box(.1, .35, 5).rotateX(.46), X + 4.6 + s * .5, 1.3, Z + 2, '#e8a91e'); }
    for (let i = 0; i < 5; i++) bits.push(piece(new THREE.TorusGeometry(1.05, .06, 5, 12, PI).rotateY(PI / 2).translate(X - 3 + i * .9, 1.2, Z + 3.4), RED, .11)); for (const s of [-1, 1]) at(box(4, .06, .06), X - 1.2, 1.2, Z + 3.4 + s * 1.05, RED);
    for (const u of [-1, 1]) { at(cyl(.08, 3, 6), X + 8.2, 1.5, Z + 6 + u * 3, RED); } at(box(.1, .1, 6), X + 8.2, 2.95, Z + 6, RED); for (const u of [-1.7, 0, 1.7]) { at(box(.5, .06, .3), X + 8.2, .6, Z + 6 + u, '#26292c'); for (const s of [-1, 1]) at(box(.03, 2.3, .03), X + 8.2 + s * .22, 1.77, Z + 6 + u, '#9aa0a4'); } }
  // ---- splash pad: painted ground, hoops and tipping buckets
  { const X = 8229, Z = -4355; disc(X, Z, 8.6, '#b9c6c9', 24); disc(X - 3, Z, 3.4, '#3f8fc0'); disc(X + 3.4, Z + 2, 2.6, '#e0b13a'); disc(X + 2, Z - 4, 2.2, '#5aa0a0'); [['#d2443c', -4.5, 0], ['#e0a52c', -2.6, 0], ['#2f8f4f', -.7, 0], ['#2f6fb5', 1.2, 0]].forEach(([c, x]) => bits.push(piece(new THREE.TorusGeometry(1.7, .09, 6, 16, PI).rotateY(PI / 2).translate(X + x, .6, Z), c, .11)));
    for (const [x, z, c] of [[4.6, -3, '#d2443c'], [5.4, 2.6, '#7a4a9a'], [-1, 5.4, '#e07a2c']]) { at(cyl(.1, 3.6, 6), X + x, 1.8, Z + z, c); at(cyl(.75, .7, 10, .4), X + x, 3.7, Z + z, c); } }
  // ---- the red barn
  { const X = 8337, Z = -4167.4, ry = .833, g2 = (g, x, y, z, c) => bits.push(piece(g.translate(x, y, z).rotateY(ry).translate(X, 0, Z), c, .11)), RED = '#a3262a', W = 7.6; g2(box(31, 4.6, 14.9), 0, 2.3, 0, RED);
    const sh = new THREE.Shape([[-W, 4.5], [W, 4.5], [W * .68, 8.4], [0, 10.6], [-W * .68, 8.4]].map(p => new THREE.Vector2(...p))); g2(new THREE.ExtrudeGeometry(sh, { depth: 31, bevelEnabled: false }).rotateY(PI / 2), -15.5, 0, 0, RED);
    for (const s of [-1, 1]) { const a = [[W + .5, 4.2], [W * .68 + .1, 8.6]], b = [[W * .68 + .1, 8.55], [0, 10.85]]; for (const [p, q] of [a, b]) { const l = hypot(p[0] - q[0], p[1] - q[1]); g2(box(32.2, .16, l + .1).rotateX(s * atan2(q[1] - p[1], p[0] - q[0])), 0, (p[1] + q[1]) / 2, s * (p[0] + q[0]) / 2, '#5a3634'); }
      const x = s * 15.62; g2(box(.12, 3.4, 3.6), x, 1.7, 0, '#efece4'); g2(box(.16, 3, 3.2), x, 1.6, 0, RED); g2(box(.2, .2, 4.2).rotateX(.75), x, 1.6, 0, '#efece4'); g2(box(.2, .2, 4.2).rotateX(-.75), x, 1.6, 0, '#efece4'); g2(box(.16, 1.5, 1.5), x, 6.8, 0, '#efece4'); for (let i = -2; i < 3; i++) g2(box(1.2, 1.1, .12), i * 5.4, 2.5, s * 7.5, '#efece4'); }
    for (let i = 0; i < 8; i++) { const x = 8300 + i * 2.6, z = -4150 - i * .4; at(box(.12, 1.2, .12), x, .6, z, '#e4e0d6'); if (i < 7) for (const y of [.45, .95]) at(box(2.6, .1, .06).rotateY(.15), x + 1.3, y, z - .2, '#e4e0d6'); } }
  // ---- skate park
  { const X = 8222, Z = -4573, g3 = (g, x, y, z, c) => at(g, X + x, y, Z + z, c); F.low.poly([[X - 18, Z - 11], [X + 16, Z - 14], [X + 19, Z + 10], [X - 15, Z + 13]], col('#b3b0a8', 6)); const wedge = (x, z, w, d, h, r) => { const s = new THREE.Shape([[0, 0], [d, 0], [d, h]].map(p => new THREE.Vector2(...p))), g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }).translate(-d / 2, 0, -w / 2).rotateY(r); g3(g, x, 0, z, '#a5a29a'); };
    wedge(-13, 0, 8, 3.4, 1.5, PI); wedge(12, 1, 9, 3.4, 1.5, 0); wedge(-1.8, -1, 4, 2.6, .9, 0); g3(box(2, .9, 4), .5, .45, -1, '#9c9991'); wedge(2.8, -1, 4, 2.6, .9, PI); g3(box(7, .45, 1), 0, .22, 7, '#8f8c85'); g3(box(6, .07, .07), 1, .62, -8, '#c23a34'); for (const u of [-1, 1]) g3(box(.07, .6, .07), 1 + u * 2.6, .3, -8, '#c23a34'); }
}
// farm barns and drive sheds: steel or board walls, a pitched roof with its ridge down the long side, sliding doors at both ends
export function barn(b, bits, piece) {
  const o = b.b, long = o.hu >= o.hv, hl = long ? o.hu : o.hv, hw = long ? o.hv : o.hu, ry = -atan2(o.z, o.x) + (long ? 0 : PI / 2), q = b.sd * 97 % 1, old = q < .5, H = hw > 9 ? 4.9 : 4.1, rise = Math.min(hw * (old ? .72 : .4), 6);
  const wall = old ? ['#8c2f2a', '#8a8378', '#e6e2d8', '#7c6a58'][Math.floor(q * 8)] : ['#d9d6cc', '#8d999f', '#4d6354', '#c9bda4'][Math.floor((q - .5) * 8)], roof = old ? '#6d6a66' : ['#5b6468', '#3f5246', '#8f979a', '#6b3a33'][Math.floor((q - .5) * 8)], trim = wall === '#e6e2d8' || wall === '#d9d6cc' ? '#8d8a80' : '#e6e3da';
  const put = (g, x, y, z, c) => bits.push(piece(g.translate(x, y, z).rotateY(ry).translate(o.cx, 0, o.cz), c, .11)), box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  put(box(hl * 2, H, hw * 2), 0, H / 2, 0, wall);
  { const s = new THREE.Shape([[-hw, H - .02], [hw, H - .02], [0, H + rise]].map(p => new THREE.Vector2(...p))); put(new THREE.ExtrudeGeometry(s, { depth: hl * 2, bevelEnabled: false }).rotateY(PI / 2), -hl, 0, 0, wall); }
  const l = hypot(hw + .5, rise * (hw + .5) / hw), a = atan2(rise, hw); for (const s of [-1, 1]) { put(box(hl * 2 + .9, .14, l).rotateX(s * a), 0, H + rise - rise * (hw + .5) / hw / 2 + .1, s * (hw + .5) / 2, roof); const w = Math.min(hw * .9, 4.4); put(box(.12, H * .84, w), s * (hl + .06), H * .42, 0, trim); put(box(.16, H * .8, w - .3), s * (hl + .06), H * .41, 0, old ? wall : '#a9aca8'); }
  if (old) for (const s of [-1, 1]) put(box(.14, 1.3, 1.3), s * (hl + .06), H + rise * .4, 0, trim); else for (let x = -hl + 4; x < hl - 3; x += 8) for (const s of [-1, 1]) put(box(1.3, .8, .1), x, H * .72, s * (hw + .04), '#5d7078');
  b.top = H + rise;
}
