// Every model in the game is built here from code: armour, aliens and weapons.
// A character is one skinned mesh. Each part belongs to one bone, so it draws in a single call.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const { PI, sin, cos, abs, sign, pow } = Math;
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
// aM = metal, roughness, glow, how much of the team colour to take
export const detail = { value: null };
export function armourMaterial(tint = '#888888', opts = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...opts });
  m.userData.tint = { value: C(tint) }; m.userData.hurt = { value: 0 };
  m.onBeforeCompile = s => {
    s.uniforms.uTint = m.userData.tint; s.uniforms.uDet = detail; s.uniforms.uHurt = m.userData.hurt;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM;varying vec4 vM;varying vec3 vOP,vON;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;vOP=position;vON=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vM;varying vec3 vOP,vON;uniform vec3 uTint;uniform sampler2D uDet;uniform float uHurt;vec4 gD;
vec4 tri3(sampler2D t,vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;return texture2D(t,p.zy)*w.x+texture2D(t,p.xz)*w.y+texture2D(t,p.xy)*w.z;}`)
      .replace('#include <color_fragment>', `gD=tri3(uDet,vOP*2.3,normalize(vON));
vec3 bc=mix(vColor,vColor*uTint,vM.w);
float chip=smoothstep(.62,.74,gD.b)*step(.3,vM.w);bc=mix(bc,vec3(.42,.41,.4),chip*.75);
bc*=mix(1.,.55+.6*gD.g,.7);diffuseColor.rgb*=bc;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vM.y+(gD.r-.5)*.24-chip*.12,.06,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mix(vM.x,.95,chip*.8);')
      .replace('#include <normal_fragment_maps>', `{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hh=(gD.a-.5)*.0016*(1.-vM.z);float hx=dFdx(hh),hy=dFdy(hh);
vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1)*faceDirection;vec3 gr=sign(dt)*(hx*r1+hy*r2);normal=normalize(abs(dt)*normal-gr);}`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=bc*vM.z*2.4+vec3(1.,.25,.1)*uHurt;');
  };
  m.customProgramCacheKey = () => 'armour';
  return m;
}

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
const SUIT = { c: '#17191c', m: .1, r: .78 }, SUIT2 = { c: '#25282c', m: .15, r: .6 }, STEEL = { c: '#6d7277', m: .9, r: .36 }, DARK = { c: '#24272b', m: .75, r: .42 };
const PLATE = { c: '#ffffff', m: .45, r: .42, t: 1 }, PLATE2 = { c: '#8a8a8a', m: .5, r: .45, t: 1 };
const BONES = ['hips', 'spine', 'chest', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'];
const F = PI / 2, B = -PI / 2;

/* ---------- the trooper: you and your squad ---------- */
function trooper() {
  const p = new Parts(BONES), J = { hips: [0, 1.04, 0], spine: [0, 1.16, 0], chest: [0, 1.34, 0], head: [0, 1.7, .01], arm: [.265, 1.56, -.01], fore: [.265, 1.26, -.01], hand: [.265, .985, -.01], thigh: [.115, 1.0, 0], shin: [.115, .56, 0], foot: [.115, .13, 0] };
  // under-suit
  p.add(loft([[.93, .13, .1], [1.02, .175, .125], [1.1, .16, .115], [1.18, .145, .105]]), 'hips', SUIT);
  p.add(loft([[1.1, .148, .105], [1.2, .142, .1], [1.3, .15, .105], [1.38, .16, .11]]), 'spine', SUIT2);
  for (let i = 0; i < 4; i++) p.add(loft([[1.125 + i * .05, .152, .11], [1.135 + i * .05, .158, .118], [1.158 + i * .05, .158, .118], [1.168 + i * .05, .15, .11]], 20, .4), 'spine', SUIT);
  p.add(loft([[1.3, .16, .11], [1.42, .2, .13], [1.54, .215, .125, 0, -.01], [1.62, .15, .1, 0, -.01], [1.68, .075, .075]]), 'chest', SUIT);
  p.add(loft([[1.6, .072, .075, 0, 0, 2], [1.74, .068, .072, 0, 0, 2]]), 'chest', SUIT2);
  // belt, codpiece, hip plates
  p.add(shell([[1.0, .182, .132], [1.075, .185, .135]], 0, PI, .018, 26), 'hips', DARK);
  p.add(at(prof([[-.05, .06], [.05, .06], [.036, -.05], [0, -.09], [-.036, -.05]], .05, .012).rotateY(PI / 2), 0, 1.0, .135, .12), 'hips', PLATE);
  p.add(at(box(.07, .045, .03, .008), 0, 1.045, .158), 'hips', STEEL);
  for (const x of [-.115, .115]) p.add(at(box(.062, .075, .045, .01), x, 1.02, .142, 0, x * 2.6), 'hips', SUIT2);
  p.add(at(box(.2, .09, .06, .015), 0, 1.03, -.15), 'hips', SUIT2);
  p.pair(shell([[.9, .1, .13, .13, 0], [1.0, .1, .13, .12, 0], [1.05, .095, .125, .11, 0]], .1, .85, .02), 'hips', PLATE);
  // chest armour: two breast plates, sternum, collar, abdomen, back
  p.pair(shell([[1.335, .172, .13, .012, .004, 2.8, .8], [1.4, .205, .15, .012, .012, 2.9, 1], [1.5, .225, .16, .01, .012, 3, 1], [1.575, .2, .135, .01, 0, 2.8, .82]], F - .62, .56, .03, 14), 'chest', PLATE);
  p.add(prof([[.158, 1.35], [.196, 1.42], [.2, 1.52], [.15, 1.6], [.12, 1.6], [.12, 1.35]], .05, .01), 'chest', DARK);
  p.add(at(box(.016, .09, .012, .004), 0, 1.47, .203), 'chest', { c: '#7fd8ff', e: 1.1, m: 0, r: .3 });
  p.add(shell([[1.24, .15, .118, 0, .004, 3, .8], [1.3, .16, .126, 0, .006, 3, 1], [1.335, .166, .13, 0, .006, 3, 1]], F, .72, .022, 14), 'spine', PLATE2);
  p.add(shell([[1.165, .15, .115, 0, .004, 3, .7], [1.225, .152, .12, 0, .005, 3, .9]], F, .6, .02, 14), 'spine', PLATE2);
  p.add(shell([[1.575, .15, .115, 0, -.01, 2.4], [1.635, .115, .11, 0, -.01, 2.2]], F, PI * .98, .022, 26), 'chest', DARK);
  p.add(shell([[1.3, .165, .125, 0, 0, 3, .85], [1.42, .205, .15, 0, -.005, 3], [1.52, .215, .155, 0, -.01, 3], [1.6, .15, .12, 0, -.01, 2.8, .9]], B, 1.02, .03, 16), 'chest', PLATE);
  p.add(at(prof([[-.055, .15], [0, .17], [.03, .14], [.03, -.13], [-.02, -.16], [-.055, -.12]], .19, .014), 0, 1.45, -.2), 'chest', PLATE2);
  p.add(at(cyl(.032, .032, .16), .062, 1.45, -.262), 'chest', DARK); p.add(at(cyl(.032, .032, .16), -.062, 1.45, -.262), 'chest', DARK);
  p.add(at(box(.05, .018, .015, .004), 0, 1.56, -.262), 'chest', { c: '#ffb347', e: .9 });
  // helmet: crown, brow, jaw, visor
  const H = 'head';
  p.add(loft([[1.68, .075, .085, 0, .0, 2.4], [1.72, .102, .115, 0, .004, 2.6], [1.79, .118, .14, 0, .0, 2.6], [1.86, .118, .145, 0, -.004, 2.6], [1.92, .1, .125, 0, -.01, 2.5], [1.955, .062, .085, 0, -.014, 2.4], [1.966, .02, .03, 0, -.015, 2.2]], 28, .9), H, PLATE);
  p.add(loft([[1.755, .05, .05, 0, .082, 2.6], [1.775, .1, .082, 0, .078, 2.7], [1.82, .112, .088, 0, .077, 2.7], [1.862, .106, .08, 0, .074, 2.7], [1.88, .07, .06, 0, .07, 2.6]], 28, 1.2), H, { c: '#2f7fd6', m: 1, r: .08 });
  p.add(shell([[1.868, .118, .152, 0, .004, 2.8, .92], [1.895, .116, .158, 0, .004, 2.8, 1], [1.91, .106, .14, 0, 0, 2.7, 1]], F, 1.18, .016, 18), H, PLATE);
  p.add(prof([[.02, 1.985], [-.09, 1.978], [-.155, 1.9], [-.158, 1.83], [-.13, 1.84], [-.09, 1.935], [.0, 1.95]], .034, .008), H, PLATE2);
  p.add(shell([[1.685, .083, .112, 0, .012, 2.6, .8], [1.72, .106, .142, 0, .012, 2.7, 1], [1.757, .112, .15, 0, .01, 2.7, 1]], F, 1.05, .015, 16), H, PLATE);
  for (const x of [-.034, 0, .034]) p.add(at(box(.012, .034, .012, .003), x, 1.722, .166), H, DARK);
  p.pair(at(cyl(.036, .04, .026), .13, 1.8, -.008, 0, 0, PI / 2), 'head', DARK);
  p.pair(at(prof([[-.05, -.045], [.055, -.03], [.045, .035], [-.03, .05]], .018, .005), .133, 1.765, .03), 'head', PLATE2);
  p.add(at(cyl(.005, .006, .12, 8), -.135, 1.88, -.04, -.2), H, DARK);
  p.add(at(box(.022, .02, .05, .005), .125, 1.875, .05), H, DARK); p.add(at(box(.012, .01, .006, .002), .125, 1.875, .077), H, { c: '#d8f3ff', e: 1.4 });
  // arms
  p.pair(ball(.075, 1, 1, 1).translate(.262, 1.56, -.01), 'arm', SUIT);
  p.pair(loft([[1.24, .048, .05, .265, -.01], [1.36, .06, .062, .265, -.01], [1.5, .063, .068, .262, -.01], [1.58, .05, .055, .25, -.01]]), 'arm', SUIT2);
  p.pair(shell([[1.43, .083, .1, .285, -.01, 2.7, .8], [1.5, .1, .118, .28, -.01, 2.8, 1], [1.58, .1, .115, .268, -.01, 2.7, 1], [1.635, .07, .085, .25, -.01, 2.5, 1], [1.655, .03, .04, .24, -.01, 2.2, 1]], .05, 1.45, .022, 18), 'arm', PLATE);
  p.pair(shell([[1.4, .076, .09, .29, -.01, 2.8, .8], [1.46, .085, .1, .29, -.01, 2.8, 1]], .05, .95, .016, 12), 'arm', PLATE2);
  p.pair(shell([[1.3, .058, .062, .266, -.01, 2.8, .8], [1.4, .066, .07, .266, -.01, 2.8, 1]], .1, 1.0, .014, 12), 'arm', PLATE2);
  p.pair(ball(.052).translate(.265, 1.26, -.01), 'arm', SUIT);
  p.pair(shell([[1.215, .05, .055, .266, -.014, 2.5, .7], [1.26, .06, .064, .266, -.014, 2.5, 1], [1.305, .05, .055, .266, -.014, 2.5, .7]], B, .85, .016, 10), 'fore', PLATE2);
  p.pair(loft([[.99, .034, .036, .265, -.01], [1.1, .05, .05, .265, -.01], [1.2, .054, .054, .265, -.01], [1.26, .044, .046, .265, -.01]]), 'fore', SUIT2);
  p.pair(shell([[1.0, .044, .047, .265, -.01, 2.9, 1], [1.05, .053, .056, .265, -.01, 3, 1], [1.16, .064, .066, .266, -.01, 3, 1], [1.2, .06, .062, .266, -.01, 3, .85]], -.35, 1.9, .017, 18), 'fore', PLATE);
  p.pair(at(prof([[-.03, -.07], [.03, -.06], [.03, .06], [-.03, .07]], .022, .006), .342, 1.105, -.01), 'fore', PLATE2);
  p.pair(at(box(.008, .04, .02, .003), .356, 1.11, .0), 'fore', { c: '#7fd8ff', e: .9 });
  hand(p, .265, .985, -.01, .9);
  // legs
  p.pair(loft([[.55, .06, .066, .115, .0], [.7, .08, .088, .117, .002], [.86, .096, .105, .115, 0], [.98, .098, .105, .108, 0], [1.03, .07, .08, .1, 0]]), 'thigh', SUIT2);
  p.pair(shell([[.64, .084, .092, .118, .004, 2.8, .72], [.72, .095, .105, .12, .004, 2.9, .95], [.86, .11, .12, .12, .002, 2.9, 1], [.93, .108, .116, .12, 0, 2.8, .8]], F - .45, 1.25, .022, 18), 'thigh', PLATE);
  p.pair(at(prof([[-.045, -.07], [.045, -.055], [.05, .06], [-.04, .075]], .02, .006), .242, .8, .0), 'thigh', PLATE2);
  p.pair(ball(.068).translate(.115, .56, 0), 'thigh', SUIT);
  p.pair(shell([[.5, .06, .07, .115, .012, 2.6, .7], [.56, .074, .086, .115, .014, 2.7, 1], [.625, .062, .072, .115, .01, 2.6, .7]], F, 1.0, .02, 14), 'shin', PLATE);
  p.pair(loft([[.12, .044, .05, .115, -.005], [.25, .055, .062, .116, -.01], [.4, .07, .08, .116, -.014], [.52, .062, .068, .115, -.004]]), 'shin', SUIT2);
  p.pair(shell([[.13, .062, .074, .115, 0, 2.9, .9], [.22, .068, .08, .116, -.002, 3, 1], [.38, .082, .094, .117, -.006, 3, 1], [.475, .078, .088, .116, -.002, 2.9, .72]], F, 2.1, .02, 22), 'shin', PLATE);
  p.pair(prof([[.092, .17], [.118, .2], [.128, .4], [.1, .46], [.08, .44], [.08, .17]], .035, .008, .116), 'shin', PLATE2);
  p.pair(shell([[.17, .07, .082, .116, -.002, 3, .8], [.36, .085, .098, .117, -.006, 3, 1]], B, .7, .024, 10), 'shin', PLATE2);
  p.pair(prof([[-.105, 0], [.2, 0], [.215, .03], [.17, .075], [.08, .115], [.05, .15], [-.07, .15], [-.1, .1]], .108, .016, .115), 'foot', DARK);
  p.pair(prof([[.06, .062], [.2, .04], [.17, .09], [.08, .128], [.045, .14]], .116, .012, .115), 'foot', PLATE);
  p.pair(prof([[-.115, .02], [-.06, .02], [-.05, .13], [-.09, .13]], .112, .012, .115), 'foot', PLATE2);
  p.pair(prof([[-.11, -.012], [.205, -.012], [.21, .016], [-.112, .016]], .118, .005, .115), 'foot', SUIT);
  return { p, J, eye: 1.8, sole: 0, ankleBack: 0 };
}
// A gloved fist, closed round a grip that runs along the hand
function hand(p, x, y, z, s = 1, look = SUIT, plate = PLATE2) {
  const o = g => g.scale(s, s, s).translate(x, y, z);
  p.pair(o(loft([[-.1, .026, .042, 0, .006, 3], [-.05, .032, .05, 0, .004, 3.2], [0, .028, .036, 0, 0, 2.8], [.02, .034, .036, 0, 0, 2.4]], 14)), 'hand', look);
  p.pair(o(at(prof([[-.036, -.085], [.04, -.085], [.032, -.012], [-.03, -.012]], .014, .004), .036, 0, .004)), 'hand', plate);
  for (let i = 0; i < 4; i++) { const zz = .036 - i * .023; p.pair(o(at(box(.024, .05, .021, .008), -.006, -.118, zz, 0, 0, .35)), 'hand', look); p.pair(o(at(box(.046, .022, .021, .008), -.034, -.134, zz)), 'hand', look); }
  p.pair(o(at(box(.024, .06, .024, .009), -.024, -.05, .054, .45, 0, .4)), 'hand', look);
}

/* ---------- the Vesk: the aliens ---------- */
const SKIN = { c: '#3a2a2c', m: 0, r: .52 }, SKIN2 = { c: '#241a1e', m: 0, r: .6 }, HORN = { c: '#141114', m: .3, r: .3 };
const SHELLA = { c: '#ffffff', m: .7, r: .34, t: 1 }, SHELLB = { c: '#6f6a70', m: .8, r: .32, t: 1 };
// Warden: tall, legs that bend back, crested helmet with one glowing slit
function warden(glow = '#38ffc4') {
  const G = { c: glow, e: 1.4, m: 0, r: .3 }, p = new Parts(BONES);
  const J = { hips: [0, 1.2, 0], spine: [0, 1.36, 0], chest: [0, 1.6, .02], head: [0, 2.0, .14], arm: [.36, 1.88, .02], fore: [.36, 1.5, .02], hand: [.36, 1.13, .02], thigh: [.16, 1.17, 0], shin: [.16, .72, 0], foot: [.16, .3, 0] };
  p.add(loft([[1.04, .11, .1], [1.16, .185, .14], [1.26, .16, .125], [1.36, .13, .11]]), 'hips', SKIN);
  p.add(loft([[1.3, .13, .11], [1.42, .135, .115], [1.55, .17, .13, 0, .01]]), 'spine', SKIN2);
  for (let i = 0; i < 4; i++) p.add(shell([[1.3 + i * .058, .14 + i * .006, .12, 0, .004, 2.4, .8], [1.345 + i * .058, .148 + i * .006, .128, 0, .006, 2.4, 1]], F, 1.25, .012, 14), 'spine', SHELLB);
  p.add(loft([[1.5, .165, .13, 0, .01], [1.66, .25, .17, 0, .02], [1.82, .28, .17, 0, .0], [1.92, .19, .14, 0, .01], [1.98, .1, .11, 0, .05]]), 'chest', SKIN);
  p.add(loft([[1.86, .085, .09, 0, .03], [1.96, .075, .08, 0, .08], [2.06, .07, .075, 0, .12]]), 'chest', SKIN2);
  // cuirass, swept to a point in the middle
  p.pair(shell([[1.5, .15, .14, .01, .012, 2.3, .45], [1.6, .235, .185, .01, .02, 2.4, .85], [1.74, .285, .2, .01, .016, 2.5, 1], [1.86, .27, .175, .008, .004, 2.4, .9], [1.93, .2, .13, .006, .01, 2.3, .6]], F - .66, .62, .03, 16), 'chest', SHELLA);
  p.add(prof([[.17, 1.48], [.225, 1.6], [.24, 1.74], [.2, 1.88], [.15, 1.9], [.14, 1.5]], .045, .014), 'chest', SHELLB);
  p.pair(at(box(.018, .13, .014, .005), .085, 1.71, .222, -.05, .35, -.35), 'chest', G);
  p.add(shell([[1.46, .17, .14, 0, 0, 2.4, .6], [1.62, .25, .18, 0, .01, 2.5, 1], [1.8, .285, .19, 0, 0, 2.5, 1], [1.93, .18, .15, 0, 0, 2.4, .8]], B, 1.15, .032, 18), 'chest', SHELLA);
  for (let i = 0; i < 4; i++) p.add(prof([[-.19 - .012 * i, 1.55 + i * .1], [-.29 - .02 * i, 1.63 + i * .105], [-.2 - .008 * i, 1.66 + i * .1]], .04, .012), 'chest', HORN);
  // collar wings
  p.pair(at(prof([[-.12, 0], [.1, -.02], [.14, .04], [.02, .1], [-.14, .16]], .03, .01), .16, 1.92, .0, 0, -.5, -.5), 'chest', SHELLB);
  // helmet
  const H = 'head';
  p.add(loft([[1.93, .05, .06, 0, .2, 2.3], [1.97, .088, .11, 0, .19, 2.3], [2.05, .11, .16, 0, .14, 2.4], [2.13, .106, .175, 0, .1, 2.4], [2.19, .078, .15, 0, .06, 2.3], [2.225, .03, .09, 0, .01, 2.2]], 28, .9), H, SHELLA);
  p.add(prof([[.3, 2.09], [.2, 2.2], [.02, 2.285], [-.26, 2.33], [-.3, 2.3], [-.12, 2.2], [-.05, 2.1], [.1, 2.12]], .05, .018), H, SHELLB);
  p.pair(at(prof([[.12, -.03], [.0, .05], [-.24, .13], [-.27, .1], [-.1, -.02], [.0, -.07]], .022, .008), .1, 2.13, .02, 0, .14, -.35), 'head', SHELLB);
  p.pair(shell([[1.9, .05, .06, .03, .2, 2.4, .7], [1.96, .072, .125, .025, .19, 2.4, 1], [2.02, .085, .15, .02, .165, 2.4, .8]], F - .75, .72, .018, 12), 'head', SHELLB);
  p.add(at(box(.15, .02, .03, .008), 0, 2.082, .298, .1), H, G); p.pair(at(box(.075, .018, .02, .007), .098, 2.088, .243, 0, 1.02, .16), 'head', G);
  p.add(prof([[.3, 1.99], [.325, 2.06], [.29, 2.07], [.26, 1.97]], .032, .008), H, HORN);
  // arms
  p.pair(ball(.1).translate(.35, 1.87, .02), 'arm', SKIN);
  p.pair(loft([[1.48, .055, .06, .36, .02], [1.62, .078, .085, .36, .02], [1.78, .085, .095, .358, .02], [1.9, .06, .07, .34, .02]]), 'arm', SKIN);
  p.pair(shell([[1.62, .1, .11, .39, .02, 2.3, .4], [1.72, .13, .145, .385, .02, 2.4, .8], [1.86, .15, .165, .37, .015, 2.4, 1], [1.97, .12, .135, .34, .01, 2.3, 1], [2.02, .05, .07, .31, 0, 2.2, 1]], .0, 1.4, .026, 20), 'arm', SHELLA);
  p.pair(prof([[.1, 1.96], [-.02, 2.1], [-.17, 2.16], [-.1, 2.0], [-.09, 1.92]], .035, .012, .42), 'arm', SHELLB);
  p.pair(at(box(.012, .09, .02, .004), .545, 1.79, .04, 0, 0, -.1), 'arm', G);
  p.pair(ball(.06).translate(.36, 1.5, .02), 'arm', SKIN2);
  p.pair(loft([[1.14, .04, .042, .36, .02], [1.28, .056, .06, .36, .02], [1.42, .068, .072, .36, .02], [1.52, .05, .052, .36, .02]]), 'fore', SKIN);
  p.pair(shell([[1.15, .052, .056, .36, .02, 2.5, .8], [1.25, .07, .075, .362, .02, 2.5, 1], [1.42, .09, .095, .364, .015, 2.5, 1], [1.5, .07, .08, .366, 0, 2.4, .6]], -.2, 1.7, .02, 18), 'fore', SHELLA);
  p.pair(prof([[-.07, 1.4], [-.17, 1.6], [-.1, 1.5], [-.05, 1.47]], .028, .009, .38), 'fore', HORN);
  hand(p, .36, 1.13, .02, 1.15, SKIN2, SHELLB);
  legsBack(p, .16, 1.17, .72, .3, 1, { SHELLA, SHELLB, G });
  p.pair(shell([[1.0, .1, .14, .17, 0, 2.4, .5], [1.12, .12, .16, .15, 0, 2.4, 1], [1.24, .09, .14, .13, 0, 2.3, .8]], .05, 1.15, .024, 14), 'hips', SHELLA);
  p.add(prof([[.12, 1.24], [.165, 1.2], [.15, 1.06], [.1, .92], [.09, 1.1]], .1, .02), 'hips', SHELLB);
  p.add(prof([[-.12, 1.24], [-.17, 1.18], [-.2, 1.0], [-.13, 1.08]], .12, .02), 'hips', SHELLB);
  return { p, J, eye: 2.08, sole: 0, ankleBack: .15 };
}
function legsBack(p, x, hip, knee, ank, s, { SHELLA, SHELLB, G }) {
  p.pair(loft([[knee - .02, .062 * s, .07 * s, x, 0], [knee + .14, .095 * s, .11 * s, x, 0], [hip - .12, .115 * s, .135 * s, x, 0], [hip + .04, .09 * s, .1 * s, x * .9, 0]]), 'thigh', SKIN);
  p.pair(shell([[knee + .08, .095 * s, .11 * s, x, .004, 2.4, .5], [knee + .18, .115 * s, .13 * s, x + .004, .004, 2.5, .95], [hip - .1, .135 * s, .15 * s, x + .005, 0, 2.5, 1], [hip, .125 * s, .135 * s, x + .004, 0, 2.4, .6]], F - .5, 1.25, .024, 18), 'thigh', SHELLA);
  p.pair(ball(.072 * s).translate(x, knee, 0), 'thigh', SKIN2);
  p.pair(shell([[knee - .08, .06 * s, .075 * s, x, .015, 2.4, .5], [knee, .078 * s, .095 * s, x, .018, 2.5, 1], [knee + .1, .05 * s, .07 * s, x, .03, 2.4, .5]], F, 1, .022, 12), 'shin', SHELLB);
  p.pair(loft([[ank, .04 * s, .045 * s, x, 0], [ank + .14, .055 * s, .065 * s, x, -.01], [knee - .1, .078 * s, .088 * s, x, -.012], [knee + .02, .062 * s, .066 * s, x, 0]]), 'shin', SKIN);
  p.pair(shell([[ank + .02, .055 * s, .06 * s, x, .002, 2.5, .6], [ank + .12, .07 * s, .08 * s, x, 0, 2.5, 1], [knee - .12, .092 * s, .102 * s, x, -.004, 2.5, 1], [knee - .05, .08 * s, .09 * s, x, 0, 2.4, .5]], F, 1.7, .02, 20), 'shin', SHELLA);
  if (G) p.pair(at(box(.012, .13, .016, .004), x, ank + .24, .122 * s, -.08), 'shin', G);
  // long foot, then two toes: ankle sits high and behind
  p.pair(ball(.05 * s).translate(x, ank, 0), 'foot', SKIN2);
  p.pair(at(loft([[0, .046 * s, .05 * s], [.14, .05 * s, .044 * s], [.3, .055 * s, .04 * s]], 16), x, ank + .01, 0, PI - .52), 'foot', SKIN);
  p.pair(at(shell([[.03, .056 * s, .058 * s, 0, 0, 2.6, .8], [.25, .064 * s, .052 * s, 0, 0, 2.6, 1]], B, 1.2, .016, 12), x, ank + .01, 0, PI - .52), 'foot', SHELLB);
  for (const d of [-.042, .042]) p.pair(prof([[.1, .0], [.3, 0], [.31, .02], [.24, .062], [.14, .095], [.09, .07]], .062 * s, .014, x + d * s), 'foot', HORN);
  p.pair(prof([[.06, 0], [.13, 0], [.12, .06], [.08, .06]], .05 * s, .01, x), 'foot', HORN);
}
// Skitter: small, hunched, big lamp eyes and a tank on its back
function skitter(glow = '#ff9a3c') {
  const G = { c: glow, e: 1.3, m: 0, r: .3 }, p = new Parts(BONES);
  const J = { hips: [0, .62, 0], spine: [0, .72, .0], chest: [0, .86, .05], head: [0, 1.1, .2], arm: [.25, 1.02, .08], fore: [.25, .8, .08], hand: [.25, .56, .08], thigh: [.13, .6, 0], shin: [.13, .36, 0], foot: [.13, .15, 0] };
  p.add(loft([[.5, .12, .12], [.6, .19, .17], [.72, .2, .18], [.8, .18, .16]]), 'hips', SKIN);
  p.add(loft([[.7, .19, .17], [.86, .25, .2, 0, .03], [1.02, .25, .19, 0, .06], [1.13, .14, .13, 0, .1]]), 'chest', SKIN);
  p.add(shell([[.7, .2, .19, 0, .0, 2.4, .6], [.85, .265, .23, 0, .03, 2.5, 1], [1.0, .265, .215, 0, .06, 2.5, 1], [1.1, .18, .16, 0, .09, 2.3, .8]], F, 1.05, .028, 18), 'chest', SHELLA);
  p.add(prof([[.21, .74], [.285, .86], [.29, .98], [.24, 1.05], [.2, .9]], .06, .016), 'chest', SHELLB);
  p.add(at(cyl(.05, .05, .03, 18), 0, .9, .3, PI / 2), 'chest', G);
  // tank
  p.add(at(loft([[-.24, .06, .06, 0, 0, 2], [-.2, .13, .12, 0, 0, 2.2], [.16, .15, .13, 0, 0, 2.2], [.27, .06, .06, 0, 0, 2]], 20), 0, .98, -.21, -.32), 'chest', SHELLA);
  for (const y of [-.1, .04]) p.add(at(shell([[y, .145, .128, 0, 0, 2.2], [y + .03, .147, .13, 0, 0, 2.2]], 0, PI, .012, 24), 0, .98, -.21, -.32), 'chest', G);
  p.pair(at(prof([[-.03, 0], [.03, 0], [-.05, .26], [-.09, .27]], .03, .01), .1, 1.14, -.27, 0, 0, -.35), 'chest', HORN);
  p.pair(cable([[.1, 1.12, -.2], [.19, 1.2, -.04], [.12, 1.1, .2], [.06, 1.05, .32]], .017), 'chest', DARK);
  const H = 'head';
  p.add(loft([[.99, .06, .07, 0, .28, 2.3], [1.04, .105, .12, 0, .25, 2.4], [1.12, .135, .155, 0, .22, 2.4], [1.2, .13, .15, 0, .19, 2.4], [1.27, .08, .1, 0, .16, 2.2], [1.29, .03, .04, 0, .15, 2]], 26, .9), H, SHELLA);
  p.pair(at(cyl(.042, .05, .05, 18), .064, 1.145, .36, PI / 2, .24), 'head', DARK); p.pair(at(ball(.036, 1, 1, .6), .069, 1.145, .383), 'head', G);
  p.add(at(cyl(.045, .058, .07, 16), 0, 1.045, .375, PI / 2 + .25), H, DARK);
  p.add(prof([[.32, 1.2], [.2, 1.3], [.0, 1.36], [.06, 1.24]], .04, .012), H, SHELLB);
  p.pair(ball(.07).translate(.25, 1.02, .08), 'arm', SKIN);
  p.pair(loft([[.78, .045, .048, .25, .08], [.92, .06, .065, .25, .08], [1.05, .05, .055, .24, .08]]), 'arm', SKIN);
  p.pair(shell([[.92, .072, .08, .26, .08, 2.4, .7], [1.0, .09, .1, .258, .08, 2.4, 1], [1.08, .07, .08, .24, .08, 2.2, 1]], .05, 1.35, .018, 14), 'arm', SHELLA);
  p.pair(loft([[.57, .04, .042, .25, .08], [.7, .06, .062, .25, .08], [.8, .048, .05, .25, .08]]), 'fore', SKIN);
  p.pair(shell([[.59, .05, .054, .25, .08, 2.4, 1], [.74, .075, .078, .252, .08, 2.4, 1]], -.2, 1.8, .016, 16), 'fore', SHELLB);
  hand(p, .25, .56, .08, .95, SKIN2, SHELLB);
  legsBack(p, .13, .6, .36, .15, .85, { SHELLA, SHELLB });
  return { p, J, eye: 1.15, sole: 0, ankleBack: .05 };
}
// Bulwark: lean and fast, hides behind an energy shield on its arm
function bulwark(glow = '#ffd84a') {
  const w = warden(glow), G = { c: glow, e: 1.4 };
  w.p.add(at(prof([[.0, -.12], [.06, -.08], [.06, .08], [.0, .12]], .09, .02), .44, 1.3, .05), 'foreL', SHELLB);
  w.p.add(at(cyl(.06, .07, .04, 18), .47, 1.3, .1, PI / 2), 'foreL', G);
  return w;
}
// Colossus: the boss. The same skeleton, much wider, with a cannon for an arm
function colossus() {
  const w = warden('#ff4b2b'), p = w.p, G = { c: '#ff4b2b', e: 1.7 };
  p.pair(shell([[1.6, .19, .2, .44, .02, 2.8, .6], [1.78, .24, .26, .43, .02, 2.8, 1], [1.98, .22, .25, .4, .01, 2.7, 1], [2.1, .12, .16, .36, 0, 2.4, 1]], .0, 1.6, .05, 20), 'arm', SHELLA);
  p.pair(prof([[.16, 2.0], [.02, 2.2], [-.26, 2.34], [-.2, 2.1], [-.16, 1.95]], .07, .02, .5), 'arm', SHELLB);
  p.pair(shell([[1.12, .1, .11, .37, .02, 2.8, 1], [1.3, .13, .14, .38, .02, 2.8, 1], [1.46, .14, .15, .38, .01, 2.8, .8]], 0, 1.9, .035, 18), 'fore', SHELLA);
  p.add(shell([[1.42, .2, .2, 0, .02, 3, .7], [1.6, .3, .255, 0, .03, 3, 1], [1.82, .34, .26, 0, .02, 3, 1], [1.95, .26, .2, 0, .02, 2.8, .8]], F, 1.1, .045, 22), 'chest', SHELLA);
  p.add(at(cyl(.075, .085, .05, 24), 0, 1.7, .325, PI / 2), 'chest', DARK); p.add(at(cyl(.052, .052, .06, 24), 0, 1.7, .335, PI / 2), 'chest', G);
  p.add(at(loft([[-.25, .16, .12], [0, .2, .15], [.25, .12, .1]], 18), 0, 1.72, -.27), 'chest', G); // the weak spot on its back
  for (const y of [1.55, 1.72, 1.89]) p.add(at(shell([[-.03, .21, .16], [.03, .21, .16]], B, 1.7, .03, 18), 0, y, -.27), 'chest', SHELLB);
  p.pair(shell([[.4, .1, .12, .16, 0, 2.8, .7], [.62, .13, .15, .16, 0, 2.8, 1], [.72, .1, .12, .16, .02, 2.6, .6]], F, 1.7, .035, 18), 'shin', SHELLA);
  p.pair(shell([[.86, .15, .17, .17, 0, 2.8, .7], [1.08, .18, .19, .17, 0, 2.8, 1]], .5, 1.5, .035, 18), 'thigh', SHELLA);
  return w;
}

const cache = {};
const MAKE = { trooper, warden, skitter, bulwark, colossus };
export function characterGeo(type) { if (!cache[type]) { const m = MAKE[type](); cache[type] = { geo: m.p.geo(), J: m.J, eye: m.eye, ankleBack: m.ankleBack }; } return cache[type]; }

/* ---------- the skeleton and how it moves ---------- */
const V = () => new THREE.Vector3(), Qn = () => new THREE.Quaternion();
const _x = V(), _y = V(), _z = V(), _d = V(), _m = new THREE.Matrix4(), _q = Qn(), _a = V(), _b = V(), _c = V();
const PARENT = { spine: 'hips', chest: 'spine', head: 'chest', armL: 'chest', armR: 'chest', foreL: 'armL', foreR: 'armR', handL: 'foreL', handR: 'foreR', thighL: 'hips', thighR: 'hips', shinL: 'thighL', shinR: 'thighR', footL: 'shinL', footR: 'shinR' };
export class Rig {
  constructor(type, tint, scale = 1) {
    const g = characterGeo(type); this.g = g; this.J = g.J; this.scale = scale;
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
const E = new THREE.Euler(), q1 = Qn(), q2 = Qn(), t1 = V(), t2 = V(), pole = V(), qg = Qn();
const eq = (x, y, z, o = q1) => o.setFromEuler(E.set(x, y, z, 'YXZ'));
// s: {dt, vx, vz (speed sideways/forward in body space), air, crouch, twist, pitch, gun, twoHand}
export function pose(R, s) {
  const { dt } = s, J = R.rest, sc = 1 / R.scale; R.t += dt;
  const sp = Math.hypot(s.vx, s.vz) * sc, k = 1 - Math.exp(-dt * 10);
  R.stride += (Math.min(1, sp / 3.2) - R.stride) * k; R.crouch += ((s.crouch ? 1 : 0) - R.crouch) * k; R.airK = (R.airK || 0) + ((s.air ? 1 : 0) - (R.airK || 0)) * k;
  const legL = R.lenL[0] + R.lenL[1]; R.phase += dt * (sp / (legL * 1.28)) * PI * .92;
  R.kick *= Math.exp(-dt * 14); R.flinch *= Math.exp(-dt * 7); R.throwT = Math.max(0, R.throwT - dt * 1.9); R.meleeT = Math.max(0, R.meleeT - dt * 2.4);
  const st = R.stride, ph = R.phase, dirx = sp > .1 ? s.vx * sc / sp : 0, dirz = sp > .1 ? s.vz * sc / sp : 1, idle = sin(R.t * 1.6) * .006 * (1 - st);
  const bob = (abs(sin(ph)) - .6) * .05 * st, drop = R.crouch * legL * .38 + .035 + st * .03;
  const lean = st * .16 * dirz + R.crouch * .22;
  R.b.hips.position.copy(J.hips); R.b.hips.position.y += bob - drop + idle; R.b.hips.position.x += sin(ph) * .018 * st;
  R.put('hips', eq(lean * .5, sin(ph) * .1 * st + s.twist * .18, -dirx * .06 * st + sin(ph) * .03 * st));
  R.put('spine', eq(lean * .75 - s.pitch * .2 - R.flinch * .28, s.twist * .5 + R.flinch * (R.fs || 0) * .18, -dirx * .04 * st + R.flinch * (R.fs || 0) * .16));
  const throwing = R.throwT > 0 ? sin((1 - R.throwT) * PI) : 0, mel = R.meleeT > 0 ? sin((1 - R.meleeT) * PI) : 0;
  R.put('chest', eq(lean * .6 - s.pitch * .55 - R.flinch * .42 + mel * .25, s.twist + R.flinch * (R.fs || 0) * .4 + sin(ph) * .05 * st + mel * .6 - throwing * .3, 0));
  R.put('head', eq(-s.pitch * .9 - R.flinch * .6, s.twist + R.flinch * (R.fs || 0) * .3, R.flinch * (R.fs || 0) * .3));
  // weapon sits against the shoulder, both hands reach for it
  qg.copy(eq(-s.pitch - R.kick * .1, s.twist, 0)); const gun = s.gun;
  if (gun) {
    const h = gun.hold || [-.13, .05, .3], ch = R.mp.chest;
    t1.set(h[0] * (s.gs || 1), h[1] + (J.armL.y - J.chest.y) * .55 + sin(ph * 2) * .008 * st, h[2] - R.kick * .05 + mel * .35).applyQuaternion(qg).add(ch);
    s.mesh.position.copy(t1); s.mesh.quaternion.copy(qg); s.mesh.scale.setScalar(s.gunScale || 1);
    const gsz = s.gunScale || 1;
    t2.set(...gun.gripR).multiplyScalar(gsz).applyQuaternion(qg).add(t1); pole.set(-.75, -.75, -.35).applyQuaternion(q2.setFromEuler(E.set(0, s.twist, 0))); const back = t2.clone();
    R.limb('armR', 'foreR', handTo(R, t2, qg, -1), pole, R.lenA); R.put('handR', q2.copy(qg).multiply(eq(-PI / 2 + .25, 0, 0)));
    pole.set(.8, -.75, -.1).applyQuaternion(q2.setFromEuler(E.set(0, s.twist, 0)));
    if (s.shieldArm) { t2.set(.2, .1, .52).applyQuaternion(qg).add(ch); R.limb('armL', 'foreL', t2, pole, R.lenA); R.put('handL', R.mq.foreL); }
    else if (throwing > 0) { t2.set(.38 - .3 * (1 - R.throwT), .35 + throwing * .3, -.3 + 1.0 * (1 - R.throwT)).applyQuaternion(qg).add(ch); R.limb('armL', 'foreL', t2, pole, R.lenA); R.put('handL', R.mq.foreL); }
    else if (gun.gripL) { t2.set(...gun.gripL).multiplyScalar(gsz).applyQuaternion(qg).add(t1); R.limb('armL', 'foreL', handTo(R, t2, qg, 1), pole, R.lenA); R.put('handL', q2.copy(qg).multiply(eq(-PI / 2 - .1, 0, -.9))); }
    else { t2.set(J.armL.x + .1, .82 * (J.handL.y + (J.chest.y - J.handL.y) * .1) - J.chest.y * 0, .12 + sin(ph) * .2 * st); t2.y = J.handL.y + .12 - drop; R.limb('armL', 'foreL', t2, pole, R.lenA); R.put('handL', R.mq.foreL); }
  }
  // legs: each foot swings forward in the air, then pushes back along the ground
  for (const [n, o, sx] of [['L', 0, 1], ['R', PI, -1]]) {
    const a = ph + o, len = legL * .5 * st, f = cos(a), lift = Math.max(0, -sin(a)) * legL * .22 * st;
    const toeUp = Math.max(0, sin(a + .6)) * .55 * st * dirz;
    t1.set(J['thigh' + n].x * (1 + R.crouch * .5) + dirx * f * len, J['foot' + n].y + lift + toeUp * .1, -R.g.ankleBack + dirz * f * len + R.crouch * sx * .14 + (1 - st) * sx * .07);
    if (R.airK > .02) t1.lerp(t2.set(J['thigh' + n].x, J['foot' + n].y + .22 + (sx > 0 ? .1 : 0), -R.g.ankleBack - .1 + (sx > 0 ? .22 : -.1)), R.airK);
    pole.set(sx * .12, 0, 1); R.limb('thigh' + n, 'shin' + n, t1, pole, R.lenL);
    R.put('foot' + n, eq(toeUp + R.airK * .5, sx * .1, 0));
  }
}
function handTo(R, p, q) { // the wrist sits behind the grip
  return p.add(_c.set(0, -.005, -.085).applyQuaternion(q));
}

/* ---------- weapons: the muzzle points along +z ---------- */
const GUN = { c: '#2a2d31', m: .7, r: .42 }, GUN2 = { c: '#3d4247', m: .6, r: .5 }, POLY = { c: '#1a1c1f', m: .05, r: .66 }, TEAM = { c: '#cfcfcf', m: .4, r: .45, t: 1 };
const V1 = { c: '#4d2f5e', m: .85, r: .2 }, V2 = { c: '#2a1c33', m: .85, r: .28 };
const W = {};
W.rifle = () => {
  const p = new Parts(['body', 'mag']), b = 'body';
  p.add(prof([[-.3, .035], [-.3, -.07], [-.24, -.085], [-.1, -.06], [-.03, -.045], [.12, -.04], [.3, -.035], [.33, -.01], [.33, .035], [.1, .05], [-.12, .055]], .058, .01), b, GUN);
  p.add(prof([[-.31, .04], [-.31, -.095], [-.27, -.1], [-.26, .04]], .05, .008), b, POLY);
  p.add(prof([[-.22, .05], [-.2, .072], [.16, .072], [.2, .045]], .046, .008), b, TEAM);
  p.add(prof([[.08, -.05], [.1, .03], [.36, .028], [.38, 0], [.34, -.045]], .066, .012), b, TEAM);
  for (let i = 0; i < 5; i++) p.add(at(box(.07, .012, .022, .004), 0, .008, .15 + i * .04), b, POLY);
  p.add(tube(.011, .24).translate(0, .012, .47), b, STEEL); p.add(tube(.018, .075).translate(0, .012, .57), b, GUN);
  for (const z of [.55, .572, .594]) p.add(at(box(.038, .006, .009, .002), 0, .012, z), b, POLY);
  p.add(at(prof([[-.018, 0], [.026, 0], [.008, -.105], [-.04, -.105]], .036, .009), 0, -.045, .02), b, POLY);
  p.add(prof([[.035, -.045], [.1, -.045], [.1, -.052], [.085, -.075], [.045, -.075], [.04, -.068], [.05, -.066], [.08, -.066], [.088, -.053], [.035, -.053]], .012, .002), b, GUN);
  p.add(at(prof([[-.03, 0], [.035, 0], [.05, -.13], [-.01, -.135]], .034, .007), 0, -.06, -.155), 'mag', POLY);
  p.add(at(box(.036, .012, .06, .003), 0, -.196, -.132), 'mag', GUN);
  // scope
  p.add(at(box(.026, .02, .14, .005), 0, .08, -.0), b, GUN); p.add(tube(.022, .17).translate(0, .112, 0), b, GUN); p.add(tube(.028, .045).translate(0, .112, .085), b, GUN); p.add(tube(.026, .03).translate(0, .112, -.08), b, POLY);
  p.add(tube(.022, .004).translate(0, .112, .108), b, { c: '#3fa6ff', m: 1, r: .06, e: .06 }); p.add(tube(.02, .004).translate(0, .112, -.096), b, { c: '#1b4d80', m: 1, r: .08, e: .1 });
  p.add(at(cyl(.01, .01, .03, 12), 0, .14, 0), b, POLY); p.add(at(box(.002, .018, .05, .001), .03, .012, -.02), b, { c: '#7fd8ff', e: 1 });
  p.add(at(box(.004, .02, .06, .002), -.03, .02, -.13), b, STEEL);
  return { p, muzzle: [0, .012, .62], gripR: [0, -.09, .015], gripL: [0, -.05, .24], hold: [-.12, .05, .26], view: [.13, -.155, .34] };
};
W.smg = () => {
  const p = new Parts(['body', 'mag']), b = 'body';
  p.add(prof([[-.12, .03], [-.12, -.03], [-.02, -.04], [.16, -.035], [.18, -.015], [.18, .035], [.0, .042]], .05, .01), b, GUN);
  p.add(prof([[-.1, .04], [-.07, .058], [.1, .058], [.13, .035]], .04, .007), b, TEAM);
  p.add(tube(.015, .1).translate(0, .005, .22), b, GUN2); p.add(tube(.022, .05).translate(0, .005, .24), b, POLY);
  p.add(at(prof([[-.02, 0], [.024, 0], [.008, -.1], [-.036, -.1]], .034, .009), 0, -.03, -.0), b, POLY);
  p.add(prof([[.02, -.035], [.075, -.035], [.075, -.045], [.06, -.066], [.03, -.066], [.055, -.058], [.063, -.045], [.02, -.043]], .011, .002), b, GUN);
  p.add(at(prof([[-.016, 0], [.02, 0], [.03, -.17], [-.002, -.172]], .026, .005), 0, -.03, .1), 'mag', POLY);
  p.add(prof([[-.12, .02], [-.24, .012], [-.25, -.06], [-.235, -.06], [-.225, -.002], [-.12, .004]], .02, .004), b, STEEL);
  p.add(at(box(.012, .018, .018, .003), 0, .066, .1), b, POLY); p.add(at(box(.026, .018, .014, .003), 0, .066, -.07), b, POLY);
  p.add(at(box(.002, .012, .05, .001), .026, .012, .02), b, { c: '#ffb347', e: .9 });
  return { p, muzzle: [0, .005, .28], gripR: [0, -.07, -.008], gripL: [0, -.045, .14], hold: [-.12, .06, .34], view: [.13, -.14, .38], dual: true };
};
W.shotgun = () => {
  const p = new Parts(['body', 'mag']), b = 'body';
  p.add(prof([[-.12, .04], [-.12, -.03], [.02, -.045], [.16, -.04], [.18, .04], [.0, .052]], .06, .012), b, GUN);
  p.add(prof([[-.11, .025], [-.36, -.03], [-.37, -.13], [-.33, -.135], [-.24, -.075], [-.1, -.035]], .044, .012), b, POLY);
  p.add(tube(.018, .42).translate(0, .024, .38), b, GUN2); p.add(tube(.016, .38).translate(0, -.018, .36), b, STEEL);
  p.add(at(box(.05, .06, .02, .005), 0, .003, .52), b, GUN); p.add(at(box(.044, .016, .3, .004), 0, .05, .33), b, TEAM);
  p.add(at(loft([[-.075, .032, .03, 0, 0, 3], [-.065, .036, .034, 0, 0, 3], [.065, .036, .034, 0, 0, 3], [.075, .032, .03, 0, 0, 3]], 16).rotateX(PI / 2), 0, -.022, .3), 'mag', POLY);
  for (let i = 0; i < 5; i++) p.add(at(box(.077, .05, .008, .003), 0, -.022, .25 + i * .025), 'mag', GUN);
  p.add(at(prof([[-.02, 0], [.024, 0], [.0, -.09], [-.044, -.09]], .036, .01), 0, -.035, -.05), b, POLY);
  p.add(prof([[-.03, -.04], [.04, -.04], [.03, -.068], [-.02, -.068], [-.02, -.06], [.022, -.06], [.028, -.048], [-.03, -.048]], .012, .002), b, GUN);
  for (let i = 0; i < 4; i++) p.add(at(cyl(.011, .011, .055, 10), .042, .006, -.06 + i * .03), b, { c: '#c2371f', m: .1, r: .5 });
  return { p, muzzle: [0, .024, .6], gripR: [0, -.075, -.06], gripL: [0, -.05, .3], hold: [-.12, .03, .28], view: [.13, -.14, .3] };
};
W.plasma = () => {
  const p = new Parts(['body', 'mag']), b = 'body', G = { c: '#38ffc4', e: 1.5 };
  p.add(prof([[-.16, .02], [-.12, .07], [.04, .085], [.24, .05], [.33, .02], [.2, .02], [.05, .012], [-.05, .0]], .062, .018), b, V1);
  p.add(prof([[-.12, -.01], [-.06, -.09], [.02, -.115], [.2, -.085], [.33, -.03], [.2, -.035], [.04, -.05], [-.03, -.035]], .058, .018), b, V1);
  p.add(prof([[-.17, .0], [-.15, .055], [-.03, .03], [-.04, -.045], [-.1, -.06]], .054, .014), b, V2);
  p.add(at(loft([[-.12, .012, .012, 0, 0, 2], [-.08, .022, .022, 0, 0, 2], [.07, .02, .02, 0, 0, 2], [.13, .01, .01, 0, 0, 2]], 14).rotateX(PI / 2), 0, -.008, .1), 'mag', G);
  p.pair(at(prof([[-.05, -.006], [.12, -.004], [.1, .006], [-.04, .008]], .004, .001), .031, .05, .04), 'body', G);
  p.add(at(prof([[-.016, 0], [.018, 0], [.0, -.09], [-.032, -.09]], .032, .01), 0, -.02, -.075), b, POLY);
  return { p, muzzle: [0, -.006, .33], gripR: [0, -.05, -.085], gripL: [0, -.1, .1], hold: [-.12, .05, .34], view: [.14, -.13, .4], dual: true };
};
W.rocket = () => {
  const p = new Parts(['body', 'mag']), b = 'body';
  p.add(tube(.062, .8, 20, .1).translate(0, .06, .1), b, TEAM); p.add(tube(.074, .08, 20).translate(0, .06, .5), b, GUN); p.add(tube(.074, .09, 20).translate(0, .06, -.3), b, GUN);
  p.add(tube(.05, .02, 20).translate(0, .06, .535), b, { c: '#050505', m: 0, r: 1 }); p.add(at(box(.09, .035, .5, .01), 0, -.005, .12), b, GUN);
  p.add(tube(.066, .12, 20).translate(0, .06, -.12), 'mag', GUN2); p.add(tube(.068, .02, 20).translate(0, .06, -.07), 'mag', { c: '#ffb020', m: .2, r: .5 });
  p.add(at(prof([[-.02, 0], [.024, 0], [.004, -.1], [-.04, -.1]], .036, .01), 0, -.01, .06), b, POLY); p.add(at(prof([[-.02, 0], [.02, 0], [.014, -.09], [-.014, -.09]], .032, .01), 0, -.015, .28), b, POLY);
  p.add(at(box(.05, .075, .13, .01), .085, .09, .16), b, GUN); p.add(at(box(.036, .05, .004, .002), .085, .095, .092), b, { c: '#3fa6ff', e: .5 });
  p.add(at(box(.004, .03, .12, .002), -.064, .06, .25), b, { c: '#ffb020', m: 0, r: .5 });
  return { p, muzzle: [0, .06, .56], gripR: [0, -.05, .05], gripL: [0, -.055, .28], hold: [-.17, .12, .14], view: [.17, -.15, .3] };
};
W.blade = () => {
  const p = new Parts(['body', 'mag']), b = 'body', G = { c: '#46ffd0', e: 1.6 };
  p.add(at(loft([[-.07, .018, .02, 0, 0, 2.6], [-.05, .024, .026, 0, 0, 2.6], [.05, .024, .026, 0, 0, 2.6], [.07, .018, .02, 0, 0, 2.6]], 14), 0, 0, 0), b, V2);
  p.add(prof([[-.03, .06], [.06, .05], [.1, .1], [.05, .13], [-.03, .1]], .04, .012), b, V1); p.add(prof([[-.03, -.06], [.06, -.05], [.1, -.1], [.05, -.13], [-.03, -.1]], .04, .012), b, V1);
  p.add(at(ball(.02), 0, .09, .06), b, G); p.add(at(ball(.02), 0, -.09, .06), b, G);
  return { p, muzzle: [0, 0, .5], gripR: [0, 0, 0], hold: [-.16, .02, .36], view: [.2, -.16, .42], blade: true };
};
W.pistol = () => { // what Skitters and Bulwarks carry
  const p = new Parts(['body', 'mag']), b = 'body', G = { c: '#7dff5a', e: 1.5 };
  p.add(prof([[-.06, .03], [.0, .055], [.14, .035], [.2, .0], [.1, -.01], [.0, -.012], [-.05, -.005]], .046, .014), b, V1);
  p.add(prof([[.0, -.02], [.05, -.07], [.15, -.055], [.2, -.01], [.1, -.03]], .04, .012), b, V1);
  p.add(at(ball(.018), 0, -.012, .14), 'mag', G); p.add(at(prof([[-.016, 0], [.018, 0], [0, -.09], [-.032, -.09]], .032, .01), 0, .0, -.03), b, V2);
  return { p, muzzle: [0, -.01, .2], gripR: [0, -.045, -.035], hold: [-.14, .06, .4], view: [.14, -.13, .4] };
};
W.cannon = () => {
  const p = new Parts(['body', 'mag']), b = 'body', G = { c: '#ff4b2b', e: 1.8 };
  p.add(at(loft([[-.3, .07, .07, 0, 0, 2.6], [-.2, .11, .12, 0, 0, 2.8], [.25, .1, .11, 0, 0, 2.8], [.4, .075, .08, 0, 0, 2.4]], 20).rotateX(PI / 2), 0, 0, .1), b, V2);
  for (const a of [0, 2.09, 4.19]) p.add(at(prof([[.1, .09], [.45, .06], [.62, .05], [.55, .1], [.2, .15]], .05, .015), 0, 0, 0, 0, 0, a), b, V1);
  p.add(tube(.05, .3).translate(0, 0, .42), 'mag', G); return { p, muzzle: [0, 0, .6], gripR: [0, 0, -.1], gripL: [0, -.1, .25], hold: [-.2, -.06, .3], view: [.2, -.2, .4] };
};
const wc = {};
export function weaponDef(n) { if (!wc[n]) { const d = W[n](); wc[n] = { ...d, geo: d.p.geo() }; const f = new Parts(d.p.bones); f.list = d.p.list.filter(g => g.attributes.skinIndex.getX(0) === 0); wc[n].body = f.geo(); f.list = d.p.list.filter(g => g.attributes.skinIndex.getX(0) === 1); wc[n].mag = f.list.length ? f.geo() : null; } return wc[n]; }
// First-person arms: forearm and glove, hanging from the wrist
export function armGeo(side) {
  const g = characterGeo('trooper').geo, src = trooper().p, keep = new Parts(BONES), S = side > 0 ? 'L' : 'R', ok = [BONES.indexOf('fore' + S), BONES.indexOf('hand' + S)];
  const fore = new Parts(BONES), hnd = new Parts(BONES), sx = side * .265;
  for (const o of src.list) { const i = o.attributes.skinIndex.getX(0); if (i === ok[0]) fore.list.push(o); if (i === ok[1]) hnd.list.push(o); }
  return { fore: fore.geo().translate(-sx, -.985, .01), hand: hnd.geo().translate(-sx, -.985, .01) };
}
