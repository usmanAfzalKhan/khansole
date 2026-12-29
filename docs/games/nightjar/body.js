// Every body, feather and vehicle in Nightjar is built here from code.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const { PI, sin, cos, abs, sign, pow, min, max, hypot, random } = Math;
const C = h => new THREE.Color(h);

/* ---------- shapes ---------- */
const sup = (t, e) => { const c = cos(t), s = sin(t), k = 2 / e; return [sign(c) * pow(abs(c), k), sign(s) * pow(abs(s), k)]; };
function grid(nu, nv, fn, wrapU) {
  const pos = [], idx = [], w = wrapU ? nu : nu + 1;
  for (let j = 0; j <= nv; j++) for (let i = 0; i < w; i++) pos.push(...fn(i / nu, j));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * w + i, b = j * w + (i + 1) % w, c = a + w, d = b + w;
    idx.push(a, c, b, b, c, d);
  }
  return { pos, idx };
}
const toGeo = (pos, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g; };
const crease = (g, a = .6) => toCreasedNormals(g, a);
// A closed body through rings [y, rx, rz, x, z, squareness]
export function loft(rings, seg = 20, ang = .75) {
  seg = Math.max(8, Math.round(seg * .66));
  const g = grid(seg, rings.length - 1, (u, j) => {
    const [y, rx, rz, ox = 0, oz = 0, e = 2.4] = rings[j], [c, s] = sup(u * PI * 2, e);
    return [ox + c * rx, y, oz + s * rz];
  }, true);
  const n = rings.length, cap = (j, flip) => {
    const [y, , , ox = 0, oz = 0] = rings[j], k = g.pos.length / 3; g.pos.push(ox, y, oz);
    for (let i = 0; i < seg; i++) { const a = j * seg + i, b = j * seg + (i + 1) % seg; flip ? g.idx.push(k, a, b) : g.idx.push(k, b, a); }
  };
  const up = rings[n - 1][0] > rings[0][0];
  cap(0, up); cap(n - 1, !up);
  if (!up) for (let i = 0; i < g.idx.length; i += 3) { if (i < (n - 1) * seg * 6) { const t = g.idx[i]; g.idx[i] = g.idx[i + 1]; g.idx[i + 1] = t; } }
  return crease(toGeo(g.pos, g.idx), ang);
}
// A curved plate with thickness that wraps part of a ring. a = middle angle (PI/2 is the front), w = half width
export function shell(rings, a, w, th = .025, seg = 12, ang = .55) {
  seg = Math.max(6, Math.round(seg * .66));
  const n = rings.length, R = [], b = th * .55;
  rings.forEach((r, i) => R.push(r));
  const pt = (r, t, d) => { const [y, rx, rz, ox = 0, oz = 0, e = 2.4, k = 1] = r, [c, s] = sup(a + (t - .5) * 2 * w * k, e); return [ox + c * (rx + d), y, oz + s * (rz + d)]; };
  const up = rings[n - 1][0] > rings[0][0] ? 1 : -1;
  const ed = i => (i === 0 || i === n - 1);
  const out = grid(seg, n + 1, (u, j) => {
    const i = Math.min(n - 1, Math.max(0, j - 1)), first = j === 0, last = j === n + 1;
    const uu = u < .001 ? 0 : u > .999 ? 1 : u, side = (uu === 0 || uu === 1) ? -b : 0;
    const p = pt(R[i], uu === 0 ? .0 : uu === 1 ? 1 : .04 + (uu * .92), th + side - (first || last ? b : 0));
    if (first) p[1] -= up * b * .8; if (last) p[1] += up * b * .8;
    return p;
  });
  const inn = grid(seg, n + 1, (u, j) => { const i = Math.min(n - 1, Math.max(0, j - 1)), p = pt(R[i], u, 0); if (j === 0) p[1] -= up * b * .8; if (j === n + 1) p[1] += up * b * .8; return p; });
  const pos = [...out.pos, ...inn.pos], o = out.pos.length / 3, w2 = seg + 1, idx = [];
  const tri = (x, y, z) => up > 0 ? idx.push(x, y, z) : idx.push(x, z, y);
  for (let i = 0; i < out.idx.length; i += 3) { tri(out.idx[i], out.idx[i + 1], out.idx[i + 2]); tri(o + inn.idx[i], o + inn.idx[i + 2], o + inn.idx[i + 1]); }
  const q = (p1, p2, p3, p4) => { tri(p1, p2, p3); tri(p3, p2, p4); };
  for (let i = 0; i < seg; i++) { q(i, i + 1, o + i, o + i + 1); const t = (n + 1) * w2; q(t + i, o + t + i, t + i + 1, o + t + i + 1); }
  for (let j = 0; j <= n; j++) { const l = j * w2, r = l + seg; q(l, o + l, l + w2, o + l + w2); q(r, r + w2, o + r, o + r + w2); }
  return crease(toGeo(pos, idx), ang);
}
// A flat outline given as [z, y] points, made w wide with bevelled edges. Best for guns, seen from the side.
export function prof(pts, w, bev = .006, x = 0) {
  const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]));
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, w - bev * 2), bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 1, curveSegments: 4 });
  g.translate(0, 0, -(w - bev * 2) / 2); g.rotateY(-PI / 2); g.translate(x, 0, 0); g.deleteAttribute('uv');
  return crease(g, .5);
}
export const box = (w, h, d, r = .01) => { const g = new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.1, h / 2.1, d / 2.1)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
export const cyl = (r1, r2, h, s = 18, bev = .15) => { const b = Math.min(r1, r2) * bev; return loft([[-h / 2, r2 - b, r2 - b, 0, 0, 2], [-h / 2 + b, r2, r2, 0, 0, 2], [h / 2 - b, r1, r1, 0, 0, 2], [h / 2, r1 - b, r1 - b, 0, 0, 2]], s, .9); };
export const tube = (r, len, s = 16, bev = .15) => cyl(r, r, len, s, bev).rotateX(PI / 2);
export const ball = (r, sx = 1, sy = 1, sz = 1, d = 2) => { const g = new THREE.SphereGeometry(r, 6 + d * 3, 4 + d * 3).toNonIndexed(); g.deleteAttribute('uv'); g.scale(sx, sy, sz); g.computeVertexNormals(); return smoothBall(g, r, sx, sy, sz); };
function smoothBall(g, r, sx, sy, sz) { const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.set(p.getX(i) / sx / sx, p.getY(i) / sy / sy, p.getZ(i) / sz / sz).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g; }
const cable = (pts, r, s = 6) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 14, r, s).toNonIndexed(); g.deleteAttribute('uv'); return g; };
const mirror = g => { g = g.clone(); const p = g.attributes.position, n = g.attributes.normal; for (const a of [p, n]) for (let i = 0; i < a.count; i++) a.setX(i, -a.getX(i)); for (const a of [p, n]) for (let i = 0; i < a.count; i += 3) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); a.setXYZ(i, a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)); a.setXYZ(i + 1, x, y, z); } return g; };


/* ---------- one material for everything built here ---------- */
// aM = metal, roughness, glow, how much of the tint to take
export function armourMaterial(tint = '#888888', opts = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...opts }); m.userData.tint = { value: C(tint) }; m.userData.hurt = { value: 0 }; m.userData.stat = STAT;
  m.onBeforeCompile = s => {
    s.uniforms.uTint = m.userData.tint; s.uniforms.uHurt = m.userData.hurt; s.uniforms.uT = STAT;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM;varying vec4 vM;varying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;vOP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vM;varying vec3 vOP;uniform vec3 uTint;uniform float uHurt,uT;float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}`)
      .replace('#include <color_fragment>', 'vec3 bc=mix(vColor,vColor*uTint,vM.w);float gr=h31(floor(vOP*170.));bc*=.88+.22*gr;diffuseColor.rgb*=bc;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vM.y+(gr-.5)*.12,.06,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vM.x;')
      .replace('#include <emissivemap_fragment>', `float st=vM.z>2.?(.35+1.1*h31(vec3(floor(vOP.xy*95.),floor(uT*18.)))):1.;totalEmissiveRadiance+=bc*vM.z*st*(vM.z>2.?.8:2.2)+vec3(.9,.95,1.)*uHurt;
{vec3 vd=normalize(vViewPosition);float rim=pow(1.-max(0.,dot(normalize(normal),vd)),3.);totalEmissiveRadiance+=rim*vec3(.1,.19,.23)*(.5+.5*normal.y);}`);
  }; m.customProgramCacheKey = () => 'nj'; return m;
}
export const STAT = { value: 0 };

/* ---------- parts → one mesh ---------- */
class Parts {
  constructor(bones) { this.list = []; this.bones = bones || ['root']; }
  add(g, bone, look) {
    if (g.index) g = g.toNonIndexed();
    const n = g.attributes.position.count, c = C(look.c), i = Math.max(0, this.bones.indexOf(bone));
    const col = new Float32Array(n * 3), am = new Float32Array(n * 4), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let k = 0; k < n; k++) { col.set([c.r, c.g, c.b], k * 3); am.set([look.m ?? .2, look.r ?? .5, look.e ?? 0, look.t ?? 0], k * 4); si[k * 4] = i; sw[k * 4] = 1; }
    const o = new THREE.BufferGeometry();
    o.setAttribute('position', g.attributes.position.clone()); o.setAttribute('normal', g.attributes.normal.clone());
    o.setAttribute('color', new THREE.BufferAttribute(col, 3)); o.setAttribute('aM', new THREE.BufferAttribute(am, 4));
    o.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); o.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    this.list.push(o); return this;
  }
  pair(g, bone, look) { this.add(g, bone + 'L', look); return this.add(mirror(g), bone + 'R', look); } // +x is the character's left
  geo() { const g = mergeGeometries(this.list); g.computeBoundingSphere(); return g; }
}
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { if (rz) g.rotateZ(rz); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); return g.translate(x, y, z); };


/* ---------- looks ---------- */
const BONES = ['hips', 'spine', 'chest', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'], F = PI / 2, B = -PI / 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z), Qn = () => new THREE.Quaternion(), _x = V(), _y = V(), _z = V(), _a = V(), _b = V(), _c = V(), _d = V(), _q = Qn(), _m = new THREE.Matrix4();
const JN = { hips: [0, 1.04, 0], spine: [0, 1.16, 0], chest: [0, 1.34, 0], head: [0, 1.7, .01], arm: [.25, 1.55, -.01], fore: [.25, 1.26, -.01], hand: [.25, .985, -.01], thigh: [.11, 1.0, 0], shin: [.11, .56, 0], foot: [.11, .13, 0] };
function hand(p, x, y, z, look, s = .92) { const o = g => g.scale(s, s, s).translate(x, y, z); p.pair(o(loft([[-.1, .03, .042, 0, .006, 3], [-.05, .034, .05, 0, .004, 3.2], [.02, .036, .038, 0, 0, 2.4]], 14)), 'hand', look); p.pair(o(at(box(.05, .062, .088, .02), -.012, -.122, .004)), 'hand', look); p.pair(o(at(box(.026, .06, .026, .009), -.024, -.06, .054, .45, 0, .4)), 'hand', look); }
// The hero: a night bird. Round hood, huge amber eyes, layered breast feathers in copper and cream
function jar() {
  const p = new Parts(BONES), S = { c: '#16262b', m: .1, r: .62 }, S2 = { c: '#21393f', m: .15, r: .5 }, D = { c: '#0c1417', m: .3, r: .5 }, CU = { c: '#a8602f', m: .75, r: .36 }, CR = { c: '#d8c6a0', m: .1, r: .55 }, BR = { c: '#5b3b26', m: .15, r: .6 }, EY = { c: '#ffab2e', e: 1.5, m: 0, r: .2 };
  p.add(loft([[.92, .12, .1], [1.02, .168, .122], [1.1, .152, .112], [1.18, .138, .1]]), 'hips', S); p.add(loft([[1.1, .142, .102], [1.2, .134, .097], [1.3, .15, .108], [1.38, .168, .118]]), 'spine', S2);
  p.add(loft([[1.3, .162, .112], [1.42, .21, .14], [1.53, .22, .13, 0, -.01], [1.61, .15, .1, 0, -.01], [1.68, .07, .072]]), 'chest', S); p.add(loft([[1.6, .068, .07, 0, 0, 2], [1.74, .062, .066, 0, 0, 2]]), 'chest', D);
  // breast: rows of feathers, copper at the collar fading down to cream and brown
  const row = (y, n, w, look, bone, r, len = .085) => { for (let i = 0; i < n; i++) { const a = F + (i - (n - 1) / 2) * w; p.add(shell([[y - len, r[0] * .97, r[1] * .97, 0, .004, 2.6, .25], [y - len * .55, r[0], r[1], 0, .006, 2.6, .85], [y, r[0] * 1.0, r[1] * 1.0, 0, .004, 2.6, 1]], a, w * .54, .012, 5), bone, look); } };
  row(1.27, 4, .42, BR, 'spine', [.142, .104]); row(1.33, 5, .4, CR, 'spine', [.156, .114]); row(1.4, 6, .38, BR, 'chest', [.196, .137]); row(1.46, 7, .36, CU, 'chest', [.215, .146]); row(1.52, 6, .38, CR, 'chest', [.22, .142]); row(1.585, 7, .36, CU, 'chest', [.19, .124]);
  p.add(shell([[1.3, .16, .115, 0, 0, 3, .8], [1.45, .21, .145, 0, 0, 3], [1.6, .15, .115, 0, -.01, 2.8, .9]], B, 1.0, .022, 14), 'chest', D);
  p.add(shell([[1.0, .172, .126], [1.07, .176, .13]], 0, PI, .016, 22), 'hips', CU); p.add(at(prof([[-.05, .05], [.05, .05], [0, -.06]], .03, .008).rotateY(F), 0, 1.03, .14), 'hips', CR); for (const x of [-.13, .13]) p.add(at(box(.07, .08, .045, .012), x, 1.0, .1, 0, x * 5), 'hips', BR);
  // head: round hood, wide eyes, short beak guard, swept feathers behind
  const H = 'head'; p.add(loft([[1.67, .07, .08, 0, 0, 2.2], [1.72, .1, .112, 0, .004, 2.2], [1.8, .122, .14, 0, 0, 2.2], [1.88, .116, .138, 0, -.008, 2.2], [1.94, .08, .1, 0, -.018, 2.1], [1.965, .025, .035, 0, -.022, 2]], 28, 1.2), H, S2);
  p.pair(at(loft([[-.012, .036, .036, 0, 0, 2], [.01, .05, .05, 0, 0, 2], [.018, .044, .044, 0, 0, 2]], 18, .6).rotateX(F), .05, 1.815, .121, 0, .38), 'head', CU); { const e = at(ball(.037, 1, 1, .5), .052, 1.815, .136, 0, .38); p.add(e, H, EY); p.add(mirror(at(ball(.037, 1, 1, .5), .052, 1.815, .136, 0, .38)), H, EY); }
  p.add(prof([[.125, 1.8], [.152, 1.79], [.178, 1.755], [.15, 1.745], [.11, 1.745]], .034, .008), H, CR); p.add(shell([[1.69, .08, .1, 0, .01, 2.3, .8], [1.725, .1, .124, 0, .01, 2.3, 1], [1.75, .107, .134, 0, .008, 2.3, .95]], F, .95, .012, 12), H, CR); p.add(shell([[1.865, .117, .142, 0, .003, 2.3, .8], [1.89, .113, .14, 0, 0, 2.3, 1], [1.92, .095, .12, 0, -.006, 2.2, .8]], F, .9, .012, 12), H, CU);
  for (const [x, y, l, c] of [[0, 1.93, .17, CU], [.045, 1.91, .14, BR], [-.045, 1.91, .14, BR], [.08, 1.87, .11, CR], [-.08, 1.87, .11, CR]]) p.add(at(prof([[.03, 0], [-l * .6, .035], [-l, .02], [-l * .6, -.012]], .03, .006), x, y, -.07, 0, x * 3), H, c);
  // limbs
  p.pair(ball(.072).translate(.25, 1.55, -.01), 'arm', S); p.pair(loft([[1.23, .046, .048, .25, -.01], [1.36, .06, .062, .25, -.01], [1.5, .066, .07, .248, -.01], [1.59, .05, .055, .235, -.01]]), 'arm', S2);
  for (const [y, c, k] of [[1.44, BR, .9], [1.5, CR, 1], [1.565, CU, 1.02]]) p.pair(shell([[y - .06, .07 * k, .076 * k, .26, -.01, 2.4, .5], [y, .08 * k, .09 * k, .256, -.01, 2.4, 1], [y + .055, .064 * k, .076 * k, .245, -.01, 2.4, .9]], .05, 1.35, .013, 10), 'arm', c);
  p.pair(ball(.05).translate(.25, 1.26, -.01), 'arm', S); p.pair(loft([[.99, .034, .036, .25, -.01], [1.1, .048, .05, .25, -.01], [1.2, .053, .054, .25, -.01], [1.26, .044, .046, .25, -.01]]), 'fore', S);
  p.pair(shell([[1.0, .044, .047, .25, -.01, 2.6, 1], [1.08, .054, .057, .25, -.01, 2.6, 1], [1.19, .06, .062, .25, -.01, 2.6, .9]], -.2, 2.1, .014, 14), 'fore', CU); for (const y of [1.03, 1.09, 1.15]) p.pair(at(prof([[-.015, -.02], [-.05, .035], [.0, .02]], .012, .003), .31, y, -.03), 'fore', CR); hand(p, .25, .985, -.01, D);
  p.pair(loft([[.55, .058, .064, .11, 0], [.7, .078, .086, .112, .002], [.86, .094, .102, .11, 0], [.98, .096, .102, .103, 0], [1.03, .07, .08, .095, 0]]), 'thigh', S); p.pair(shell([[.66, .08, .088, .113, .004, 2.6, .5], [.76, .09, .1, .115, .004, 2.6, .9], [.9, .1, .11, .114, .002, 2.6, 1]], F - .5, 1.0, .014, 12), 'thigh', S2);
  p.pair(ball(.064).translate(.11, .56, 0), 'thigh', S); p.pair(shell([[.5, .06, .068, .11, .01, 2.4, .7], [.565, .07, .082, .11, .012, 2.4, 1], [.625, .058, .07, .11, .01, 2.4, .6]], F, 1.0, .015, 12), 'shin', CU);
  p.pair(loft([[.12, .044, .05, .11, -.005], [.25, .054, .06, .111, -.01], [.4, .068, .078, .111, -.014], [.52, .06, .066, .11, -.004]]), 'shin', D); p.pair(shell([[.14, .056, .066, .11, 0, 2.6, .9], [.3, .068, .08, .111, -.004, 2.6, 1], [.46, .068, .078, .111, -.002, 2.6, .6]], F, 1.3, .015, 14), 'shin', BR);
  p.pair(prof([[-.1, 0], [.18, 0], [.2, .025], [.15, .07], [.07, .11], [.04, .16], [-.07, .16], [-.1, .1]], .1, .016, .11), 'foot', D); p.pair(prof([[.08, .05], [.19, .03], [.14, .08], [.06, .12]], .06, .01, .11), 'foot', CU); return { p, J: JN };
}
// The Static: a gang behind square screens that only ever show snow
function goon(o = {}) {
  const b = o.b || 1, p = new Parts(BONES), J = { ...JN, arm: [.25 * b, 1.55, -.01], fore: [.25 * b, 1.26, -.01], hand: [.25 * b, .985, -.01] }, JK = { c: '#ffffff', m: 0, r: .8, t: 1 }, JK2 = { c: '#8a8a8a', m: 0, r: .8, t: 1 }, TR = { c: '#22242a', m: 0, r: .85 }, BT = { c: '#121212', m: .1, r: .6 }, GL = { c: '#1b1b1d', m: .1, r: .6 }, SK = { c: '#0e0f11', m: .1, r: .7 }, ME = { c: '#59605f', m: .85, r: .4 }, SC = { c: o.screen || '#cfe6ee', e: 2.4, m: 0, r: .3 }, ax = .25 * b;
  p.add(loft([[.9, .13 * b, .11 * b], [1.02, .17 * b, .13 * b], [1.12, .16 * b, .125 * b]]), 'hips', TR); p.add(loft([[1.0, .182 * b, .142 * b], [1.1, .172 * b, .135 * b], [1.25, .172 * b, .13 * b], [1.38, .19 * b, .135 * b]]), 'spine', JK); p.add(loft([[1.3, .182 * b, .13 * b], [1.44, .225 * b, .15 * b], [1.55, .23 * b, .14 * b, 0, -.01], [1.63, .14, .1, 0, -.01], [1.68, .09, .09]]), 'chest', JK);
  p.add(shell([[1.56, .13, .12, 0, -.005, 2.2], [1.68, .115, .115, 0, -.005, 2.2]], B, 2.4, .025, 18), 'chest', JK2); p.add(at(box(.02, .32, .02, .004), 0, 1.42, .148 * b), 'chest', ME); p.add(at(box(.09 * b, .1, .03, .01), .11 * b, 1.4, .142 * b), 'chest', JK2); p.add(shell([[1.0, .184 * b, .146 * b], [1.05, .184 * b, .146 * b]], 0, PI, .012, 20), 'hips', BT); p.add(at(box(.05, .05, .02, .006), 0, 1.025, .162 * b), 'hips', ME);
  const H = 'head'; p.add(loft([[1.62, .065, .068], [1.72, .085, .095], [1.8, .1, .115], [1.9, .098, .115], [1.95, .06, .075]]), H, SK); p.add(at(box(.235, .2, .13, .022), 0, 1.81, .075), H, { c: '#26292b', m: .4, r: .5 }); p.add(at(box(.19, .145, .02, .008), 0, 1.815, .138), H, SC); p.add(at(box(.235, .03, .05, .008), 0, 1.915, .11), H, JK2); p.add(at(cyl(.004, .006, .17, 6), .08, 1.98, .02, 0, 0, -.3), H, ME); p.add(at(cyl(.004, .006, .13, 6), -.08, 1.97, .02, 0, 0, .3), H, ME);
  p.pair(ball(.078 * b).translate(ax, 1.55, -.01), 'arm', JK); p.pair(loft([[1.22, .056 * b, .06 * b, ax, -.01], [1.36, .066 * b, .07 * b, ax, -.01], [1.5, .074 * b, .08 * b, ax, -.01], [1.59, .055, .06, ax - .015, -.01]]), 'arm', JK); p.pair(ball(.056 * b).translate(ax, 1.26, -.01), 'arm', JK); p.pair(loft([[1.03, .048 * b, .05 * b, ax, -.01], [1.12, .054 * b, .056 * b, ax, -.01], [1.27, .054 * b, .056 * b, ax, -.01]]), 'fore', JK); p.pair(loft([[.97, .036, .038, ax, -.01], [1.05, .044, .045, ax, -.01]]), 'fore', GL); hand(p, ax, .985, -.01, GL, .95 * b);
  p.pair(loft([[.54, .066, .072, .11, 0], [.75, .09, .098, .115, 0], [.98, .105 * b, .115 * b, .105, 0], [1.03, .08, .09, .095, 0]]), 'thigh', TR); p.pair(ball(.07).translate(.11, .56, 0), 'thigh', TR); p.pair(loft([[.24, .058, .064, .11, -.01], [.42, .07, .08, .11, -.012], [.55, .064, .07, .11, -.002]]), 'shin', TR); p.pair(loft([[.1, .054, .06, .11, -.005], [.26, .062, .07, .11, -.01], [.3, .068, .076, .11, -.01]]), 'shin', BT); p.pair(prof([[-.11, 0], [.2, 0], [.215, .04], [.15, .1], [.05, .14], [-.08, .15], [-.11, .1]], .11, .018, .11), 'foot', BT);
  if (o.heavy) { p.add(shell([[1.2, .19 * b, .14 * b, 0, 0, 3, .9], [1.4, .23 * b, .165 * b, 0, 0, 3], [1.55, .23 * b, .155 * b, 0, 0, 3, .9]], F, 1.0, .04, 14), 'chest', { c: '#8d6a2a', m: .5, r: .5 }); p.pair(shell([[1.45, .1 * b, .11 * b, ax, -.01, 2.6, .9], [1.55, .11 * b, .12 * b, ax, -.01, 2.6], [1.64, .07 * b, .09 * b, ax - .02, -.01, 2.4]], .05, 1.5, .03, 14), 'arm', { c: '#8d6a2a', m: .5, r: .5 }); }
  if (o.boss) { p.add(at(box(.5, .5, .22, .04), 0, 1.45, -.27), 'chest', { c: '#2b2f31', m: .7, r: .4 }); for (const x of [-.15, .15]) { for (let i = 0; i < 6; i++) p.add(at(cyl(.075, .075, .035, 12), x, 1.55 + i * .06, -.27), 'chest', { c: '#b0602c', m: .9, r: .3 }); p.add(at(ball(.08), x, 1.96, -.27), 'chest', { c: '#ff5fa2', e: 1.6 }); } p.pair(shell([[.98, .07 * b, .07 * b, ax, -.01, 3, 1], [1.1, .085 * b, .085 * b, ax, -.01, 3, 1], [1.22, .08 * b, .08 * b, ax, -.01, 3, 1]], 0, PI, .02, 18), 'fore', { c: '#b0602c', m: .9, r: .3 }); for (const y of [1.03, 1.12, 1.2]) p.pair(shell([[y - .012, .095 * b, .095 * b, ax, -.01], [y + .012, .095 * b, .095 * b, ax, -.01]], 0, PI, .012, 18), 'fore', { c: '#ff5fa2', e: 1.5 }); }
  return { p, J };
}
const MAKE = { jar, thug: () => goon({ screen: '#d9ecf2' }), prod: () => goon({ screen: '#39e6ff' }), guard: () => goon({ screen: '#ffab2e' }), gun: () => goon({ screen: '#7dff8e' }), brute: () => goon({ b: 1.42, heavy: 1, screen: '#ff4a3a' }), boss: () => goon({ b: 1.3, boss: 1, screen: '#ff5fa2' }) }, cache = {};
export function bodyGeo(type) { if (!cache[type]) { const m = MAKE[type](); cache[type] = { geo: m.p.geo(), J: m.J }; } return cache[type]; }

const PARENT = { spine: 'hips', chest: 'spine', head: 'chest', armL: 'chest', armR: 'chest', foreL: 'armL', foreR: 'armR', handL: 'foreL', handR: 'foreR', thighL: 'hips', thighR: 'hips', shinL: 'thighL', shinR: 'thighR', footL: 'shinL', footR: 'shinR' };
export class Rig {
  constructor(type, tint, scale = 1) {
    const g = bodyGeo(type); this.g = g; this.J = g.J; this.scale = scale;
    this.root = new THREE.Group(); this.root.scale.setScalar(scale); this.b = {}; this.rest = {}; this.mq = {}; this.mp = {};
    const list = BONES.map(n => {
      const b = new THREE.Bone(), k = n.replace(/[LR]$/, ''), v = new THREE.Vector3(...(g.J[n] || g.J[k])); if (/R$/.test(n)) v.x *= -1;
      this.rest[n] = v; this.b[n] = b; this.mq[n] = Qn(); this.mp[n] = v.clone(); return b;
    });
    BONES.forEach((n, i) => { const par = PARENT[n]; if (par) { list[BONES.indexOf(par)].add(list[i]); list[i].position.copy(this.rest[n]).sub(this.rest[par]); } else list[i].position.copy(this.rest[n]); });
    this.mat = armourMaterial(tint);
    this.mesh = new THREE.SkinnedMesh(g.geo, this.mat); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    this.mesh.add(list[0]); this.root.add(this.mesh); this.mesh.updateMatrixWorld(true);
    this.sk = new THREE.Skeleton(list, BONES.map(n => new THREE.Matrix4().makeTranslation(-this.rest[n].x, -this.rest[n].y, -this.rest[n].z)));
    this.mesh.bind(this.sk, new THREE.Matrix4());
    this.lenA = [this.rest.armL.distanceTo(this.rest.foreL), this.rest.foreL.distanceTo(this.rest.handL)];
    this.lenL = [this.rest.thighL.distanceTo(this.rest.shinL), this.rest.shinL.distanceTo(this.rest.footL)];
    this.phase = Math.random() * 6; this.stride = 0; this.crouch = 0; this.dead = 0; this.limp = Math.random(); this.kick = 0; this.throwT = 0; this.meleeT = 0; this.flinch = 0; this.t = Math.random() * 9;
  }
  // set a bone's rotation in body space and work out where it sits
  put(n, q) {
    const par = PARENT[n]; this.mq[n].copy(q);
    if (par) { this.mp[n].copy(this.b[n].position).applyQuaternion(this.mq[par]).add(this.mp[par]); this.b[n].quaternion.copy(this.mq[par]).invert().multiply(q); }
    else { this.mp[n].copy(this.b[n].position); this.b[n].quaternion.copy(q); }
  }
  // point a limb bone (which hangs down) along dir, with its front turned towards pole
  aim(n, dir, pole) {
    _y.copy(dir).negate().normalize(); _x.crossVectors(_y, pole).normalize(); _z.crossVectors(_x, _y);
    this.put(n, _q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)));
  }
  limb(up, low, target, pole, l) {
    this.mp[up].copy(this.b[up].position).applyQuaternion(this.mq[PARENT[up]]).add(this.mp[PARENT[up]]);
    const S = this.mp[up]; _d.subVectors(target, S); const D = Math.min(_d.length(), (l[0] + l[1]) * .998), dd = Math.max(D, abs(l[0] - l[1]) + .02); _d.normalize();
    const ca = (l[0] * l[0] + dd * dd - l[1] * l[1]) / (2 * l[0] * dd), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
    _a.copy(pole).addScaledVector(_d, -pole.dot(_d)).normalize();
    _b.copy(_d).multiplyScalar(ca * l[0]).addScaledVector(_a, sa * l[0]); // to the elbow or knee
    _c.copy(_d).multiplyScalar(dd).sub(_b);
    const p2 = _a.clone(), c2 = _c.clone(); if (up[0] === 'a') p2.negate(); this.aim(up, _b, p2); this.aim(low, c2, p2);
  }
}

/* ---------- poses ---------- */
// A pose is 25 numbers: hips place and turn, chest turn, head turn, hands (from the chest), feet (from the ground), wings open
const E = new THREE.Euler(), eq = (x, y, z, o) => o.setFromEuler(E.set(x, y, z, 'YXZ')), q1 = Qn(), q2 = Qn(), t1 = V(), t2 = V(), pole = V();
const p0 = { h: [0, -.04, 0], hr: [0, 0, 0], c: [.04, 0, 0], hd: [0, 0, 0], L: [.3, -.32, .1], R: [-.3, -.32, .1], l: [.13, .13, .04], r: [-.13, .13, -.04], w: 0 };
export const P = (o = {}) => { const a = { ...p0, ...o }; return [...a.h, ...a.hr, ...a.c, ...a.hd, ...a.L, ...a.R, ...a.l, ...a.r, a.w]; };
const G = { h: [0, -.13, 0], hr: [.06, .35, 0], c: [.16, .3, 0], hd: [0, 0, 0], L: [.12, .12, .4], R: [-.17, .1, .28], l: [.1, .13, .26], r: [-.2, .13, -.26] }, GP = o => P({ ...G, ...o });
export const POSE = {
  stand: P(), guard: GP(), fold: P({ L: [.12, .02, .24], R: [-.12, -.02, .25], c: [-.03, 0, 0] }), perch: P({ h: [0, -.52, -.05], hr: [.35, 0, 0], c: [.5, 0, 0], hd: [.05, 0, 0], L: [.17, -.42, .32], R: [-.3, -.1, .2], l: [.2, .13, .16], r: [-.2, .13, -.1] }),
  glide: P({ h: [0, 0, 0], hr: [0, 0, 0], c: [-.12, 0, 0], hd: [-1.05, 0, 0], L: [.8, .24, -.02], R: [-.8, .24, -.02], l: [.1, .16, -.12], r: [-.1, .16, -.12], w: 1 }), dive: P({ h: [0, 0, 0], c: [-.05, 0, 0], hd: [-.7, 0, 0], L: [.42, -.24, -.16], R: [-.42, -.24, -.16], l: [.07, .14, -.05], r: [-.07, .14, -.05], w: .32 }),
  fall: P({ h: [0, 0, 0], c: [.2, 0, 0], L: [.55, .3, .1], R: [-.55, .3, .1], l: [.16, .32, .18], r: [-.16, .2, -.16], w: .35 }), rise: P({ h: [0, 0, 0], c: [-.08, 0, 0], hd: [-.35, 0, 0], L: [.12, .78, .12], R: [-.35, -.3, -.1], l: [.1, .42, .12], r: [-.1, .16, -.14], w: .12 }), zip: P({ c: [-.05, .2, 0], hd: [-.5, 0, 0], L: [.05, .74, .22], R: [-.4, -.24, -.2], l: [.1, .2, -.1], r: [-.1, .42, .14], w: .15 }),
  crash: P({ h: [0, -.56, 0], hr: [.5, 0, 0], c: [.75, 0, 0], hd: [.3, 0, 0], L: [.24, -.4, .36], R: [-.6, .1, -.24], l: [.24, .13, .24], r: [-.2, .13, -.36], w: .6 }), down: P({ h: [0, 0, 0], c: [0, .1, .05], hd: [-.2, .4, 0], L: [.62, .1, 0], R: [-.52, -.24, .04], l: [.26, .12, .02], r: [-.14, .36, .2] }), sit: P({ h: [0, -.55, 0], hr: [-.35, 0, 0], c: [-.2, 0, 0], L: [.2, .0, .42], R: [-.2, .0, .42], l: [.12, .42, .62], r: [-.12, .42, .62] }),
  aim: P({ h: [0, -.08, 0], hr: [0, -.5, 0], c: [.05, -.55, 0], L: [.05, .17, .5], R: [-.12, .13, .22], l: [.12, .13, .2], r: [-.16, .13, -.2] }), dizzy: P({ h: [0, -.1, -.04], c: [.42, .2, .16], hd: [.6, .3, .2], L: [.2, .3, .24], R: [-.34, -.3, .16], l: [.18, .13, .12], r: [-.2, .13, -.12] }), wide: P({ h: [0, -.16, 0], c: [.22, 0, 0], L: [.5, -.1, .24], R: [-.5, -.1, .24], l: [.24, .13, .08], r: [-.24, .13, -.08] }),
};
const K = (...a) => a; // [seconds, pose]
const A = (dur, hit, reach, ...k) => ({ dur, hit, reach, k });
export const ANIM = {
  // hero strikes
  cross: A(.42, .13, 1.0, K(.05, GP({ c: [.1, -.5, 0], R: [-.3, .1, .02], w: .1 })), K(.13, GP({ h: [0, -.16, .16], hr: [.1, .7, 0], c: [.24, 1.0, 0], L: [.2, .12, .2], R: [.06, .24, .62], l: [.12, .13, .36], r: [-.2, .2, -.3], w: .25 })), K(.22, GP({ h: [0, -.15, .16], c: [.24, .95, 0], R: [.08, .22, .55] })), K(.42, GP())),
  hook: A(.44, .15, .95, K(.06, GP({ c: [.1, .8, 0], L: [.46, .1, .05] })), K(.15, GP({ h: [0, -.17, .14], hr: [.1, -.4, 0], c: [.2, -.75, -.1], L: [-.1, .26, .52], R: [-.2, .12, .2], l: [.16, .13, .1], r: [-.16, .13, .16], w: .3 })), K(.24, GP({ c: [.2, -.9, -.1], L: [-.22, .2, .4] })), K(.44, GP())),
  upper: A(.5, .16, .9, K(.07, GP({ h: [0, -.34, .02], c: [.45, -.5, 0], R: [-.28, -.3, .14] })), K(.16, GP({ h: [0, .02, .16], c: [-.12, .8, 0], hd: [-.2, 0, 0], R: [-.02, .62, .42], l: [.1, .13, .24], r: [-.16, .26, -.2], w: .4 })), K(.28, GP({ h: [0, 0, .14], c: [-.15, .8, 0], R: [-.04, .66, .3] })), K(.5, GP())),
  round: A(.56, .19, 1.25, K(.08, GP({ hr: [0, -.5, 0], c: [.1, -.8, 0], r: [-.3, .5, -.1] })), K(.19, GP({ h: [0, -.02, .04], hr: [-.1, 1.1, .35], c: [-.1, .3, .45], L: [.45, .1, .1], R: [-.45, -.1, -.1], l: [.1, .13, .06], r: [.1, 1.3, .92], w: .6 })), K(.28, GP({ hr: [0, 1.6, .2], c: [0, .9, .3], r: [.4, 1.0, .6], w: .5 })), K(.56, GP())),
  front: A(.52, .17, 1.3, K(.08, GP({ c: [.1, 0, 0], r: [-.1, .75, .3] })), K(.17, GP({ h: [0, -.04, .1], hr: [-.35, .2, 0], c: [-.4, 0, 0], L: [.4, 0, .1], R: [-.4, 0, .1], l: [.1, .13, -.05], r: [-.02, 1.15, 1.0], w: .5 })), K(.26, GP({ hr: [-.3, .2, 0], c: [-.3, 0, 0], r: [-.04, 1.05, .9] })), K(.52, GP())),
  spin: A(.6, .24, 1.15, K(.08, GP({ hr: [0, -1.2, 0], c: [.1, -1.6, 0] })), K(.24, GP({ hr: [0, -4.4, 0], c: [.15, -4.6, 0], hd: [0, -6.28, 0], L: [.3, .2, .3], R: [-.2, .25, .66], w: .9 })), K(.36, GP({ hr: [0, -6.1, 0], c: [.15, -6.2, 0], hd: [0, -6.28, 0], w: .5 })), K(.6, GP({ hr: [.06, .35 - 6.283, 0], c: [.16, .3 - 6.283, 0], hd: [0, -6.283, 0] }))),
  knee: A(.5, .16, .8, K(.07, GP({ L: [.2, .35, .5], R: [-.2, .35, .5] })), K(.16, GP({ h: [0, .04, .2], hr: [-.2, .2, 0], c: [.2, 0, 0], L: [.12, -.05, .4], R: [-.12, -.05, .4], l: [.1, .13, 0], r: [-.08, .72, .32], w: .35 })), K(.26, GP({ h: [0, .02, .2], r: [-.08, .66, .3], L: [.12, -.05, .38], R: [-.12, -.05, .38] })), K(.5, GP())),
  slam: A(.95, .5, .9, K(.16, GP({ h: [0, -.42, .1], c: [.7, 0, 0], L: [.2, -.4, .45], R: [-.2, -.4, .45] })), K(.36, GP({ h: [0, .1, 0], c: [-.3, 0, 0], L: [.2, .75, .2], R: [-.2, .75, .2], w: .8 })), K(.5, GP({ h: [0, -.46, .16], c: [.85, 0, 0], hd: [.4, 0, 0], L: [.15, -.4, .55], R: [-.15, -.4, .55], w: 1 })), K(.7, GP({ h: [0, -.42, .14], c: [.75, 0, 0], L: [.18, -.4, .5], R: [-.18, -.4, .5], w: .5 })), K(.95, GP())),
  stomp: A(.7, .3, .5, K(.16, GP({ h: [0, .06, 0], r: [-.1, .75, .3], c: [-.1, 0, 0], w: .4 })), K(.3, GP({ h: [0, -.28, .1], c: [.45, 0, 0], r: [-.06, .2, .4], L: [.4, .1, 0], R: [-.4, .1, 0], w: .5 })), K(.42, GP({ h: [0, -.26, .1], c: [.4, 0, 0], r: [-.06, .2, .4] })), K(.7, GP())),
  counterA: A(.66, .3, .95, K(.08, GP({ L: [.05, .3, .45], R: [-.3, 0, .1], c: [0, .4, 0] })), K(.18, GP({ hr: [0, -.6, 0], c: [.15, -1.1, 0], L: [-.15, .15, .4], R: [-.45, .1, -.1] })), K(.3, GP({ h: [0, -.15, .16], hr: [.1, .8, 0], c: [.25, 1.2, 0], L: [.2, 0, .1], R: [.08, .28, .6], w: .6 })), K(.42, GP({ c: [.25, 1.2, 0], R: [.1, .24, .52], w: .3 })), K(.66, GP())),
  counterB: A(.8, .42, .9, K(.1, GP({ h: [0, -.3, .1], c: [.3, -.3, 0], L: [.1, .1, .5], R: [-.1, .1, .5] })), K(.26, GP({ h: [0, -.2, .05], c: [.1, 1.2, -.2], L: [.3, .5, .3], R: [-.1, .5, .4], w: .5 })), K(.42, GP({ h: [0, -.42, 0], c: [.7, 2.2, 0], hd: [.2, 1.6, 0], L: [.1, -.3, .5], R: [-.1, -.3, .5], w: .8 })), K(.56, GP({ h: [0, -.36, 0], c: [.5, 2, 0], hd: [.1, 1.4, 0], L: [.2, -.2, .4], R: [-.2, -.2, .4] })), K(.8, GP())),
  flash: A(.5, .16, 2.4, K(.07, GP({ c: [.2, -1.0, 0], L: [-.2, .1, .3], R: [-.3, .1, .1], w: .1 })), K(.16, GP({ c: [.1, .5, 0], L: [.72, .24, .3], R: [-.6, .2, .1], w: 1 })), K(.28, GP({ c: [.05, .7, 0], L: [.78, .2, .1], R: [-.6, .15, 0], w: .8 })), K(.5, GP())),
  dart: A(.36, .12, 9, K(.05, GP({ c: [.05, -.8, 0], R: [-.4, .35, -.2] })), K(.13, GP({ c: [.15, .5, 0], R: [-.1, .25, .62] })), K(.36, GP())),
  roll: A(.5, 9, 0, K(.12, P({ h: [0, -.5, 0], hr: [1.6, 0, 0], c: [2.1, 0, 0], hd: [2.4, 0, 0], L: [.2, -.35, .5], R: [-.2, -.35, .5], l: [.12, .3, -.1], r: [-.12, .3, -.2], w: .3 })), K(.25, P({ h: [0, -.55, 0], hr: [3.6, 0, 0], c: [4.2, 0, 0], hd: [4.5, 0, 0], L: [.2, -.1, .3], R: [-.2, -.1, .3], l: [.12, .8, .3], r: [-.12, .8, .3] })), K(.38, P({ h: [0, -.45, 0], hr: [5.6, 0, 0], c: [6.4, 0, 0], hd: [6.3, 0, 0], l: [.14, .13, .25], r: [-.14, .16, .0] })), K(.5, P({ h: [0, -.1, 0], hr: [6.283, 0, 0], c: [6.4, 0, 0], hd: [6.283, 0, 0] }))),
  kickin: A(.5, .1, 1.2, K(.1, P({ h: [0, 0, 0], hr: [-.6, 0, 0], c: [-.35, 0, 0], L: [.6, .2, -.1], R: [-.6, .2, -.1], l: [.08, .75, .85], r: [-.08, .72, .88], w: .9 })), K(.24, P({ h: [0, -.1, 0], hr: [-.4, 0, 0], c: [-.2, 0, 0], L: [.6, .2, -.1], R: [-.6, .2, -.1], l: [.08, .6, .7], r: [-.08, .55, .7], w: .8 })), K(.5, GP())),
  // gang
  tJab: A(.7, .14, 1, K(.14, GP({ h: [0, -.15, .2], c: [.25, .9, 0], R: [.05, .25, .6], l: [.1, .13, .4], r: [-.2, .13, -.2] })), K(.3, GP({ h: [0, -.15, .18], c: [.25, .8, 0], R: [.05, .2, .5] })), K(.7, GP())), tSwing: A(.75, .16, 1.1, K(.16, GP({ h: [0, -.18, .2], c: [.35, .7, .1], R: [.3, .05, .5] })), K(.32, GP({ h: [0, -.2, .18], c: [.45, .8, .1], R: [.4, -.25, .3] })), K(.75, GP())),
  tSlam: A(1.0, .22, 1.3, K(.22, GP({ h: [0, -.36, .2], c: [.85, 0, 0], L: [.15, -.35, .55], R: [-.15, -.35, .55] })), K(.5, GP({ h: [0, -.36, .2], c: [.8, 0, 0], L: [.15, -.38, .5], R: [-.15, -.38, .5] })), K(1.0, GP())), windA: A(9, 9, 0, K(.3, GP({ h: [0, -.12, -.06], c: [.05, -.9, 0], R: [-.42, .34, -.12], L: [.1, .15, .4] })), K(9, GP({ h: [0, -.12, -.08], c: [.05, -1.0, 0], R: [-.44, .36, -.16], L: [.1, .15, .4] }))), windS: A(9, 9, 0, K(.45, GP({ h: [0, .0, -.06], c: [-.25, 0, 0], L: [.2, .72, .06], R: [-.2, .72, .06] })), K(9, GP({ h: [0, .0, -.08], c: [-.3, 0, 0], L: [.2, .72, .0], R: [-.2, .72, .0] }))),
  hitA: A(.5, 9, 0, K(.06, GP({ h: [0, -.1, -.1], c: [-.35, -.6, .1], hd: [-.4, -.9, 0], L: [.4, .1, .1], R: [-.45, .1, .1] })), K(.2, GP({ h: [0, -.18, -.1], c: [-.1, -.4, 0], hd: [-.1, -.5, 0] })), K(.5, GP())), hitB: A(.5, 9, 0, K(.06, GP({ h: [0, -.1, -.1], c: [-.25, .7, -.1], hd: [-.3, 1, 0], L: [.4, .1, .1], R: [-.45, .1, .1] })), K(.2, GP({ h: [0, -.18, -.1], c: [-.1, .5, 0], hd: [-.1, .5, 0] })), K(.5, GP())), hitC: A(.55, 9, 0, K(.07, GP({ h: [0, -.2, -.16], hr: [.3, 0, 0], c: [.8, 0, 0], hd: [.6, 0, 0], L: [.2, -.25, .25], R: [-.2, -.25, .25] })), K(.24, GP({ h: [0, -.22, -.14], c: [.7, 0, 0], hd: [.5, 0, 0], L: [.12, -.25, .2], R: [-.12, -.25, .2] })), K(.55, GP())), block: A(.4, 9, 0, K(.05, GP({ c: [.1, .3, 0], L: [.05, .25, .3], R: [-.1, .25, .3], h: [0, -.22, -.1] })), K(.4, GP())),
};
const smooth = x => x * x * (3 - 2 * x);
export class Body {
  constructor(type, tint, scale = 1) { this.rig = new Rig(type, tint, scale); this.root = this.rig.root; this.v = P(); this.from = P(); this.to = P(); this.k = 1; this.bt = .1; this.a = null; this.at = 0; this.ph = random() * 6; this.gait = 0; this.shake = 0; this.out = P(); this.lx = 0; this.lz = 0; }
  play(name, rate = 1, blend = .07) { const a = ANIM[name]; this.a = a; this.name = name; this.at = 0; this.rate = rate; this.from = this.out.slice(); for (const i of [3, 4, 5, 6, 7, 8, 9, 10, 11]) this.from[i] = wrapA(this.from[i]); this.k = 0; this.bt = blend; }
  stop(blend = .15) { if (!this.a) return; this.a = null; this.name = ''; this.from = this.out.slice(); for (const i of [3, 4, 5, 6, 7, 8, 9, 10, 11]) this.from[i] = wrapA(this.from[i]); this.k = 0; this.bt = blend; }
  // base: a still pose. vx, vz: speed in body space, which adds steps on top
  step(dt, base, vx = 0, vz = 0, rate = 9) {
    this.t = (this.t || 0) + dt; const sp = hypot(vx, vz) / this.rig.scale, g = min(1, sp / 2.2), run = min(1, max(0, (sp - 3) / 4)); this.gait += (g - this.gait) * min(1, dt * 12); const v = this.v, kk = 1 - Math.exp(-dt * rate); for (let i = 0; i < 25; i++) v[i] += (base[i] - v[i]) * kk;
    let tgt = v; const st = this.gait;
    if (this.a) { this.at += dt * this.rate; const k = this.a.k; let i = 0; while (i < k.length - 1 && k[i][0] < this.at) i++; if (i === 0) tgt = k[0][1]; else { const u = smooth(min(1, max(0, (this.at - k[i - 1][0]) / (k[i][0] - k[i - 1][0])))); tgt = this.to; for (let j = 0; j < 25; j++) tgt[j] = k[i - 1][1][j] + (k[i][1][j] - k[i - 1][1][j]) * u; } if (this.at >= this.a.dur) { this.stop(.12); } }
    const o = this.out; if (this.k < 1) { this.k = min(1, this.k + dt / this.bt); const u = smooth(this.k); for (let i = 0; i < 25; i++) o[i] = this.from[i] + (tgt[i] - this.from[i]) * u; } else for (let i = 0; i < 25; i++) o[i] = tgt[i];
    if (st > .02 && !this.a) { // steps: each foot swings through the air, then pushes back along the ground
      this.ph += dt * (2.6 + sp * .92) * (sp > .2 ? 1 : 0); const f = this.ph, dx = sp > .1 ? vx / sp / this.rig.scale : 0, dz = sp > .1 ? vz / sp / this.rig.scale : 1, L = (.24 + run * .26) * st; const leg = (i, a) => { const c = cos(a), up = max(0, -sin(a)); o[i] += (i === 18 ? .1 - o[i] : -.1 - o[i]) * st * .7 + dx * c * L; o[i + 1] += up * (.1 + run * .3) * st; o[i + 2] += (0 - o[i + 2]) * st + dz * c * L - up * run * .12; }; leg(18, f); leg(21, f + PI);
      const w = st * (.5 + run * .5); o[1] += (abs(sin(f)) - .7) * .06 * st - run * .03; o[3] += .12 * run * dz; o[4] += cos(f) * .12 * w; o[6] += (.08 + .22 * run) * st * dz; o[7] -= cos(f) * .22 * w; o[9] += .02 * st; const sw = run * st; o[14] += -cos(f) * .28 * sw + .1 * sw; o[13] += .16 * sw; o[17] += cos(f) * .28 * sw + .1 * sw; o[16] += .16 * sw; o[24] += .07 * run * st;
    } else if (!this.a) { const b = sin(this.t * 1.7) * .012; o[1] += b * .5; o[13] += b; o[16] += b; o[6] += b; }
    this.pose(o);
  }
  pose(o) {
    const R = this.rig, J = R.rest; R.b.hips.position.set(J.hips.x + o[0], J.hips.y + o[1], J.hips.z + o[2]); eq(o[3], o[4], o[5], q1); R.put('hips', q1); eq((o[3] + o[6]) / 2, (o[4] + o[7]) / 2, (o[5] + o[8]) / 2, q2); R.put('spine', q2); eq(o[6], o[7], o[8], q1); R.put('chest', q1); eq(o[9], o[10], o[11], q1); R.put('head', q1);
    const ch = R.mp.chest; for (const [S, i, s] of [['L', 12, 1], ['R', 15, -1]]) { t1.set(o[i], o[i + 1], o[i + 2]).add(ch); const hi = o[i + 1] > .4 ? .4 : 0; pole.set(s * .8, -.6 + hi, -.55); if (abs(o[7]) > .1) pole.applyAxisAngle(UP, o[7] * .7); R.limb('arm' + S, 'fore' + S, t1, pole, R.lenA); R.put('hand' + S, R.mq['fore' + S]); }
    for (const [S, i, s] of [['L', 18, 1], ['R', 21, -1]]) { t1.set(o[i], o[i + 1], o[i + 2]); pole.set(s * .16, 0, 1).applyAxisAngle(UP, o[4]); if (abs(o[3]) > .8) pole.applyAxisAngle(XX, o[3]); R.limb('thigh' + S, 'shin' + S, t1, pole, R.lenL); const lift = min(1, max(0, (o[i + 1] - .15) * 1.6)); eq(lift * .7 + (abs(o[3]) > .8 ? o[3] : 0), o[4] * .5 + s * .12, 0, q1); R.put('foot' + S, q1); }
  }
}
const UP = V(0, 1, 0), XX = V(1, 0, 0), wrapA = a => { a = (a + PI) % (2 * PI); return (a < 0 ? a + 2 * PI : a) - PI; };

/* ---------- the wings: every feather is its own blade ---------- */
export class Wings {
  constructor(body) {
    this.b = body; const F = []; for (const s of [1, -1]) { for (let i = 0; i < 10; i++) F.push({ s, u: i / 9, k: 0 }); for (let i = 0; i < 8; i++) F.push({ s, u: i / 7, k: 1 }); } for (let i = 0; i < 5; i++) F.push({ s: (i - 2) / 2, u: i / 4, k: 2 }); this.F = F; const n = F.length, S = this.S = 9, g = new THREE.BufferGeometry(); this.pos = new Float32Array(n * S * 9); this.nor = new Float32Array(n * S * 9); const col = [], idx = [], c = new THREE.Color();
    F.forEach((f, i) => { const o = i * S * 3; for (let j = 0; j < S; j++) { const t = j / (S - 1); if (f.k === 1) c.set(j % 3 === 2 ? '#d8c6a0' : '#a8602f'); else if (j === S - 2 && f.u > .4) c.set('#e8dcc0'); else c.set(j % 2 ? '#7d5a3a' : '#2c2018'); for (const m of [.75, .5, .75]) col.push(c.r * (m === .5 ? .55 : 1), c.g * (m === .5 ? .55 : 1), c.b * (m === .5 ? .55 : 1)); if (j < S - 1) { const a = o + j * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); } } });
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); this.g = g; this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .55, metalness: .1, emissive: '#1a1008', emissiveIntensity: .5 })); this.mesh.frustumCulled = false; body.root.add(this.mesh); this.sw = V(0, 0, 0); this.t = 0;
  }
  // drag: air moving past, in body space. open 0 folded, 1 spread
  step(dt, drag, open) {
    this.t += dt; this.sw.lerp(drag, 1 - Math.exp(-dt * 7)); const R = this.b.rig, mp = R.mp, w = min(1, max(0, open)), W = w * w * (3 - 2 * w), sw = this.sw, S = this.S, p = this.pos, nn = this.nor, back = _x.set(0, 0, -1).applyQuaternion(R.mq.chest).clone(), up = _x.set(0, 1, 0).applyQuaternion(R.mq.chest).clone(), rt = _x.set(1, 0, 0).applyQuaternion(R.mq.chest).clone(), base = V(), dir = V(), side = V(), nor = V(), q = V(), b2 = V(), d2 = V();
    this.F.forEach((f, i) => {
      const s = f.s, u = f.u, L = s > 0 ? 'L' : 'R'; let len, wid;
      if (f.k === 2) { base.copy(mp.hips).addScaledVector(back, .13); dir.copy(up).multiplyScalar(-1).addScaledVector(rt, s * .42 * W).addScaledVector(back, .12 + .2 * (1 - W)).normalize(); len = (.62 - abs(s) * .1) * (.25 + .75 * W); wid = .085 * W + .02; if (W < .05) len = .02; }
      else {
        // where it grows from: folded on the back, or along the arm
        b2.copy(mp.chest).addScaledVector(up, .2 - f.k * -.05).addScaledVector(rt, s * (.03 + u * .17)).addScaledVector(back, .15 - u * .05 + f.k * .03); const e = mp['fore' + L], h = mp['hand' + L], a = mp['arm' + L]; if (u < .5) base.lerpVectors(a, e, u * 2); else base.lerpVectors(e, h, (u - .5) * 2.1); if (u === 0) base.lerp(mp.chest, .3); base.addScaledVector(back, .05 + f.k * .02); base.lerp(b2, 1 - W);
        const an = Math.pow(u, 1.25) * 1.28; dir.copy(up).multiplyScalar(-cos(an)).addScaledVector(rt, s * sin(an)).addScaledVector(back, .1); d2.set(0, -1, 0).addScaledVector(rt, s * (.05 + u * .13)).addScaledVector(back, .1); dir.lerp(d2, 1 - W).normalize(); len = f.k ? (.3 + .12 * u) * (.75 + .25 * W) : (.98 + W * (.12 + .28 * sin(u * 2.6))) * (1 - .1 * (1 - W) * u); wid = (f.k ? .085 : .1) * (.62 + .5 * W);
      }
      side.crossVectors(dir, back).normalize(); nor.crossVectors(side, dir).normalize(); const fl = sin(this.t * (9 + u * 5) + u * 7) * .018;
      for (let j = 0; j < S; j++) { const t = j / (S - 1), o = (i * S + j) * 9, soft = t * t * (1 - W * .82), k = wid * (t < .2 ? .55 + t * 2.2 : t > .8 ? max(.08, 1 - (t - .8) * 4.4) : 1); q.copy(base).addScaledVector(dir, len * t).addScaledVector(sw, soft * .05).addScaledVector(nor, -(t * t) * .12 * W + fl * t * (1 + hypot(sw.x, sw.z) * .16)); for (let m = 0; m < 3; m++) { const x = (m - 1) * k; p[o + m * 3] = q.x + side.x * x - nor.x * abs(x) * .22; p[o + m * 3 + 1] = q.y + side.y * x - nor.y * abs(x) * .22; p[o + m * 3 + 2] = q.z + side.z * x - nor.z * abs(x) * .22; nn[o + m * 3] = nor.x + side.x * (m - 1) * .4; nn[o + m * 3 + 1] = nor.y + side.y * (m - 1) * .4; nn[o + m * 3 + 2] = nor.z + side.z * (m - 1) * .4; } }
    }); this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}

/* ---------- things people hold ---------- */
export function prop(kind) {
  const p = new Parts(['root']), D = { c: '#1b1d20', m: .5, r: .45 };
  if (kind === 'prod') { p.add(tube(.022, .62, 10).translate(0, 0, .22), 'root', D); for (let i = 0; i < 4; i++) p.add(tube(.032, .03, 10).translate(0, 0, .34 + i * .055), 'root', { c: '#39e6ff', e: 1.7 }); }
  if (kind === 'pipe') { p.add(tube(.024, .78, 8).translate(0, 0, .26), 'root', { c: '#6a5a4c', m: .8, r: .5 }); p.add(tube(.038, .07, 8).translate(0, 0, .6), 'root', { c: '#6a5a4c', m: .8, r: .5 }); }
  if (kind === 'shield') { p.add(shell([[-.62, .42, .3, 0, 0, 2.2], [0, .44, .32, 0, 0, 2.2], [.55, .42, .3, 0, 0, 2.2]], F, .95, .025, 14).translate(0, 0, -.12), 'root', { c: '#8f7a3a', m: .6, r: .45 }); for (const y of [-.4, 0, .36]) p.add(shell([[y, .45, .33, 0, 0, 2.2], [y + .1, .45, .33, 0, 0, 2.2]], F, .9, .02, 14).translate(0, 0, -.12), 'root', { c: '#17181a', m: .4, r: .5 }); p.add(at(box(.3, .09, .02, .005), 0, .22, .235), 'root', { c: '#ffab2e', e: .9 }); }
  if (kind === 'gun') { p.add(prof([[-.28, .04], [.25, .05], [.25, -.02], [.02, -.03], [-.02, -.14], [-.08, -.14], [-.08, -.03], [-.28, -.08]], .05, .008), 'root', D); p.add(tube(.013, .42, 8).translate(0, .02, .44), 'root', { c: '#3b4044', m: .9, r: .3 }); p.add(tube(.024, .2, 10).translate(0, .085, .05), 'root', D); p.add(at(ball(.018), 0, .085, .155), 'root', { c: '#7dff8e', e: 1.8 }); }
  return new THREE.Mesh(p.geo(), armourMaterial());
}

/* ---------- vehicles: front is +z ---------- */
const wheel = (r, w) => { const p = new Parts(['root']); p.add(loft([[-w / 2, r * .86, r * .86, 0, 0, 2], [-w * .36, r, r, 0, 0, 2], [w * .36, r, r, 0, 0, 2], [w / 2, r * .86, r * .86, 0, 0, 2]], 30, .5).rotateZ(F), 'root', { c: '#0d0e10', m: 0, r: .75 }); p.add(loft([[-w * .53, r * .6, r * .6, 0, 0, 2], [w * .53, r * .6, r * .6, 0, 0, 2]], 24, .5).rotateZ(F), 'root', { c: '#a8602f', m: .85, r: .3 }); for (let i = 0; i < 5; i++) p.add(box(w * 1.12, r * .92, r * .13, .01).rotateX(i * PI / 5), 'root', { c: '#22282a', m: .8, r: .4 }); return p.geo(); };
// The Swift: a long open-wheeled street racer with a rocket for a tail
export function makeCar() {
  const p = new Parts(['root']), TE = { c: '#12474f', m: .55, r: .24 }, TD = { c: '#0b1b1f', m: .5, r: .35 }, CU = { c: '#b5692f', m: .85, r: .26 }, CR = { c: '#d8c6a0', m: .2, r: .4 }, GL = { c: '#05090b', m: .9, r: .08 }, AM = { c: '#ffb04a', e: 2, m: 0, r: .3 }, r = 'root';
  p.add(prof([[2.75, .38], [2.7, .5], [1.5, .74], [.7, .84], [-.9, .92], [-1.9, .86], [-2.2, .7], [-2.2, .32], [2.4, .27]], .92, .07), r, TE); p.add(prof([[2.45, .3], [2.3, .36], [-2.0, .42], [-2.1, .2], [2.2, .2]], 1.5, .05), r, TD);
  p.add(loft([[.78, .4, 1.15, 0, -.25, 2.6], [.98, .38, .95, 0, -.32, 2.6], [1.14, .3, .66, 0, -.42, 2.6], [1.21, .16, .4, 0, -.48, 2.4]], 26, 1), r, GL); p.add(prof([[.55, .86], [-.2, 1.2], [-1.0, 1.26], [-2.05, 1.02], [-2.05, .92], [-1.0, 1.14], [-.2, 1.1], [.5, .82]], .1, .02), r, CU);
  for (const s of [1, -1]) { const m = g => s > 0 ? g : mirror(g); p.add(m(prof([[1.05, .32], [.9, .62], [-.1, .74], [-1.2, .72], [-1.3, .3], [.7, .26]], .42, .05, .66)), r, TE); p.add(m(prof([[1.0, .44], [.2, .6], [-1.1, .62], [-1.1, .54], [.2, .52]], .45, .02, .67)), r, CU); p.add(m(at(box(.3, .24, .06, .03), .68, .5, 1.02)), r, TD);
    p.add(m(prof([[2.3, .84], [2.0, .97], [1.45, .95], [1.15, .72], [1.3, .74], [1.6, .88], [2.0, .9]], .34, .02, 1.02)), r, TE); p.add(m(prof([[-1.0, .72], [-1.25, .98], [-1.8, 1.02], [-2.3, .82], [-2.2, .78], [-1.75, .94], [-1.3, .9]], .46, .02, 1.04)), r, TE); for (const [z, x] of [[1.72, .62], [-1.68, .6]]) for (const y of [.36, .5]) p.add(m(at(tube(.025, .62, 6).rotateY(F), x, y, z)), r, { c: '#7d8486', m: .9, r: .3 });
    p.add(m(prof([[-1.35, .95], [-1.9, 1.05], [-2.75, 1.52], [-2.85, 1.48], [-2.5, 1.1], [-2.3, .82]], .05, .015, .8)), r, TE); p.add(m(prof([[-2.45, 1.28], [-2.75, 1.52], [-2.85, 1.48], [-2.65, 1.27]], .06, .01, .8)), r, CR); p.add(m(at(box(.34, .05, .05, .01), .24, .52, 2.62, 0, .32)), r, AM); p.add(m(at(box(.3, .05, .05, .01), .38, .74, -2.24)), r, { c: '#ff3a1e', e: 1.7 }); p.add(m(prof([[2.75, .34], [2.35, .42], [2.2, .3], [2.7, .28]], .62, .012, .55)), r, CU); }
  p.add(tube(.3, .7, 22).translate(0, .62, -2.35), r, { c: '#3b3f40', m: .95, r: .3 }); p.add(tube(.34, .12, 22).translate(0, .62, -2.68), r, CU); p.add(tube(.22, .06, 18).translate(0, .62, -2.7), r, { c: '#ff9a3d', e: 1.4 }); for (let i = 0; i < 3; i++) p.add(at(box(.3, .02, .12, .006), 0, .84 - i * .035, 1.0 + i * .28, .1), r, TD);
  const g = new THREE.Group(), m = armourMaterial(), body = new THREE.Group(); body.add(new THREE.Mesh(p.geo(), m)); g.add(body); const wg = wheel(.42, .34), wr = wheel(.5, .44), wheels = [[1.02, .42, 1.72, wg], [-1.02, .42, 1.72, wg], [1.06, .5, -1.68, wr], [-1.06, .5, -1.68, wr]].map(([x, y, z, q]) => { const h = new THREE.Group(), w = new THREE.Mesh(q, m); h.position.set(x, y, z); h.add(w); g.add(h); return { h, w, r: y }; });
  // turret that folds up on the back
  const tp = new Parts(['root']); tp.add(cyl(.2, .26, .16, 14), r, TD); tp.add(prof([[-.3, .02], [.2, .02], [.26, .1], [.1, .22], [-.26, .2]], .3, .03), r, TE); for (const x of [-.08, .08]) { tp.add(tube(.04, .7, 10).translate(x, .12, .48), r, { c: '#4a5052', m: .9, r: .3 }); tp.add(tube(.05, .06, 10).translate(x, .12, .8), r, { c: '#39e6ff', e: 1.4 }); } const tur = new THREE.Mesh(tp.geo(), m); tur.position.set(0, 1.2, -.95); body.add(tur); return { g, body, wheels, tur, mat: m };
}
export function makeVan() {
  const p = new Parts(['root']), T = { c: '#ffffff', m: .3, r: .5, t: 1 }, D = { c: '#141618', m: .5, r: .5 }, r = 'root'; p.add(prof([[2.7, .4], [2.72, 1.0], [2.3, 1.25], [1.75, 2.2], [1.5, 2.45], [-2.7, 2.5], [-2.75, .4]], 2.1, .06), r, T); p.add(prof([[2.28, 1.3], [1.8, 2.12], [1.62, 2.1], [1.9, 1.3]], 2.0, .02).translate(0, 0, .05), r, { c: '#05080a', m: .9, r: .1 }); p.add(at(box(2.3, .3, .3, .05), 0, .45, 2.75), r, D); p.add(at(box(2.3, .25, .2, .04), 0, .45, -2.78), r, D);
  for (const s of [-1, 1]) { p.add(at(box(.05, .9, 3.4, .01), s * 1.08, 1.4, -.6), r, D); for (let i = 0; i < 4; i++) p.add(at(box(.06, .75, .06, .01), s * 1.1, 1.4, -1.9 + i * .87), r, { c: '#6a7072', m: .8, r: .4 }); p.add(at(box(.36, .16, .06, .02), s * .72, .9, 2.74), r, { c: '#fff2d0', e: 1.7 }); p.add(at(box(.2, .3, .05, .02), s * .9, 1.0, -2.8), r, { c: '#ff2a1a', e: 1.6 }); }
  p.add(at(box(1.1, .5, .04, .01), 0, 1.7, -2.78), r, { c: '#cfe6ee', e: 2.4 }); for (const x of [-.6, .6]) p.add(at(cyl(.02, .04, 1.3, 6), x, 3.1, -2), r, D); p.add(at(cyl(.36, .5, .5, 14), 0, 2.72, -.6), r, { c: '#b0602c', m: .9, r: .3 }); p.add(at(ball(.2), 0, 3.05, -.6), r, { c: '#39e6ff', e: 1.6 });
  const g = new THREE.Group(), m = armourMaterial('#3b4246'), body = new THREE.Group(); body.add(new THREE.Mesh(p.geo(), m)); g.add(body); const q = wheel(.44, .32); g.userData = { body, mat: m, wheels: [[1.0, 1.75], [-1.0, 1.75], [1.0, -1.75], [-1.0, -1.75]].map(([x, z]) => { const w = new THREE.Mesh(q, m); w.position.set(x, .44, z); g.add(w); return w; }) }; return g;
}
let civ; export function makeCivil(tint) {
  if (!civ) { const p = new Parts(['root']), T = { c: '#ffffff', m: .45, r: .3, t: 1 }, D = { c: '#0c0e10', m: .3, r: .5 }, r = 'root'; p.add(prof([[2.15, .35], [2.15, .7], [1.0, .86], [-1.5, .9], [-2.1, .82], [-2.15, .35]], 1.72, .08), r, T); p.add(prof([[.95, .84], [.3, 1.35], [-1.0, 1.38], [-1.7, .88]], 1.45, .05), r, { c: '#07090b', m: .9, r: .1 }); p.add(at(box(1.4, .04, 1.25, .02), 0, 1.42, -.35), r, T); for (const s of [-1, 1]) { p.add(at(box(.36, .14, .05, .02), s * .6, .66, 2.2), r, { c: '#ffedc4', e: 1.8 }); p.add(at(box(.34, .12, .05, .02), s * .6, .72, -2.18), r, { c: '#ff2a1a', e: 1.4 }); for (const z of [1.35, -1.35]) p.add(loft([[-.12, .33, .33, 0, 0, 2], [.12, .33, .33, 0, 0, 2]], 18, .5).rotateZ(F).translate(s * .8, .33, z), r, D); } civ = p.geo(); }
  return new THREE.Mesh(civ, armourMaterial(tint));
}
// The jammer: a crooked mast the gang bolts onto things
export function makeJammer(big) { const p = new Parts(['root']), D = { c: '#24282a', m: .6, r: .5 }, CU = { c: '#b0602c', m: .9, r: .3 }, r = 'root', k = big ? 1.5 : 1; p.add(at(box(1.1, .5, 1.1, .05), 0, .25, 0), r, D); p.add(cyl(.09, .16, 2.4, 10).translate(0, 1.7, 0), r, D); for (let i = 0; i < 7; i++) p.add(cyl(.3 - i * .02, .3 - i * .02, .09, 16).translate(0, 1.2 + i * .19, 0), r, CU); for (const a of [0, 2.1, 4.2]) p.add(at(box(.05, .9, .4, .02), sin(a) * .55, 2.9, cos(a) * .55, .5, a), r, D); p.add(at(ball(.27), 0, 3.05, 0), r, { c: '#ff5fa2', e: 1.8 }); const m = new THREE.Mesh(p.geo(), armourMaterial()); m.scale.setScalar(k); return m; }
