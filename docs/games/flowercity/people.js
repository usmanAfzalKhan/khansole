// Everyone and everything that moves in Flower City, built from code: people, cars, a bus, the train and a dog.
import * as THREE from 'three';
import { merge, piece, propMat, U } from './world.js';
const { PI, sin, cos, abs, min, max, hypot } = Math;

/* ---------- people: one shape with every hairstyle and outfit in it; each person shows the parts they wear ---------- */
export const PART = { hair: 1, long: 2, turban: 3, hijab: 4, beard: 5, cap: 6, kameez: 7, hood: 8, glasses: 9, pack: 10, bat: 11, bun: 12, cup: 13, phone: 14, apron: 15, vest: 16, box: 17 };
export const mask = (...n) => n.reduce((s, k) => s + 2 ** PART[k], 0);
const SK = 0, TOP = 1, BOT = 2, HR = 3, SHOE = 4, EYE = 5, DARK = 6, WOOD = 7, ACC = 8, LIP = 9;
function bodyGeo() {
  const P = [], N = [], I = [];
  const add = (g, bone, slot, part = 0, sm) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); I.push(bone, part, slot, 0); } };
  // rounded shape through rings [y, half width, half depth, z]
  const loft = (R, seg = 12, x = 0) => { const v = [], ix = []; R.forEach(([y, a, b, z = 0]) => { for (let i = 0; i <= seg; i++) { const t = i / seg * 2 * PI, c = cos(t), s = sin(t), e = .82; v.push(x + Math.sign(c) * abs(c) ** e * a, y, z + Math.sign(s) * abs(s) ** e * b); } }); for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + 1, c = a + seg + 1, d = c + 1; R[1][0] > R[0][0] ? ix.push(a, c, b, b, c, d) : ix.push(a, b, c, b, d, c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); const n = g.attributes.normal; for (let j = 0; j < R.length; j++) { const a = j * (seg + 1), b = a + seg, q = [0, 1, 2].map(k => n.array[a * 3 + k] + n.array[b * 3 + k]), l = hypot(...q) || 1; for (const o of [a, b]) n.setXYZ(o, q[0] / l, q[1] / l, q[2] / l); } return g; };
  const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, d = 10) => new THREE.SphereGeometry(r, d, max(6, d * .7 | 0)).scale(sx, sy, sz).translate(x, y, z);
  const box = (w, h, d, x, y, z, rx = 0) => new THREE.BoxGeometry(w, h, d).rotateX(rx).translate(x, y, z);
  // torso
  add(loft([[.85, .001, .001], [.855, .176, .125], [.98, .176, .121], [1.1, .16, .106], [1.27, .185, .112], [1.37, .192, .1], [1.42, .155, .082], [1.45, .1, .066], [1.47, .06, .05], [1.475, .001, .001]], 14), 0, TOP);
  add(loft([[.8, .001, .001], [.81, .15, .105], [.95, .168, .116], [.99, .16, .11], [1, .001, .001]], 12), 0, BOT);
  add(loft([[1.42, .058, .056], [1.56, .055, .056]], 10), 0, SK);
  // head, ears, nose, eyes, brows, mouth
  add(loft([[1.5, .001, .001, .02], [1.505, .045, .05, .03], [1.545, .072, .085, .015], [1.6, .085, .1, .005], [1.67, .09, .108, 0], [1.73, .082, .1, -.005], [1.775, .05, .062, -.01], [1.79, .001, .001, -.01]], 14), 1, SK);
  for (const s of [-1, 1]) { add(ball(.021, s * .09, 1.635, -.005, .5, 1.25, 1, 7), 1, SK); add(ball(.0165, s * .034, 1.652, .094, 1.15, .72, .5, 8), 1, EYE); add(ball(.0095, s * .034, 1.652, .1025, 1, 1, .5, 6), 1, DARK); add(new THREE.BoxGeometry(.034, .007, .01).rotateZ(-s * .16).translate(s * .035, 1.684, .101), 1, HR); }
  add(ball(.015, 0, 1.622, .108, .95, 1.5, 1.1, 7), 1, SK); add(box(.03, .008, .008, 0, 1.576, .1), 1, LIP); for (const s of [-1, 1]) add(new THREE.BoxGeometry(.018, .007, .008).rotateZ(s * .6).translate(s * .02, 1.58, .097), 1, LIP);
  // arms and legs
  for (const s of [-1, 1]) {
    const A = s < 0 ? 2 : 4, G = s < 0 ? 6 : 8;
    add(ball(.059, s * .2, 1.368, 0, 1, 1, .95, 9), A, TOP); add(loft([[1.39, .056, .058], [1.24, .05, .052], [1.11, .043, .045]], 9, s * .215), A, TOP);
    add(ball(.044, s * .215, 1.11, 0, 1, 1, 1, 7), A + 1, TOP); add(loft([[1.12, .043, .045], [1, .038, .04], [.885, .033, .034]], 9, s * .215), A + 1, TOP);
    add(loft([[.89, .024, .028], [.86, .025, .04, .004], [.8, .022, .042, .008], [.765, .014, .024, .01], [.76, .001, .001, .01]], 8, s * .215), A + 1, SK); add(ball(.015, s * .197, .84, .035, 1, 2, 1, 6), A + 1, SK);
    add(ball(.085, s * .085, .87, 0, 1, 1, 1.05, 8), G, BOT); add(loft([[.9, .083, .092], [.72, .073, .082], [.5, .055, .06]], 10, s * .087), G, BOT);
    add(ball(.056, s * .087, .49, 0, 1, 1, 1, 7), G + 1, BOT); add(loft([[.5, .055, .06], [.36, .054, .06, -.006], [.12, .047, .052, -.004], [.075, .05, .055, 0]], 10, s * .087), G + 1, BOT);
    add(loft([[0, .05, .125, .045], [.035, .053, .128, .045], [.07, .046, .1, .03], [.115, .038, .05, -.005], [.12, .001, .001, 0]], 10, s * .087), G + 1, SHOE);
  }
  // hair and headwear
  add(loft([[1.6, .001, .001, -.04], [1.605, .092, .075, -.045], [1.68, .1, .102, -.025], [1.715, .1, .116, -.008], [1.775, .073, .092, -.008], [1.812, .032, .042, -.01], [1.816, .001, .001, -.01]], 12), 1, HR, 1);
  add(loft([[1.36, .001, .001, -.075], [1.365, .09, .035, -.085], [1.55, .104, .06, -.06], [1.68, .106, .1, -.03], [1.74, .098, .116, -.01], [1.795, .06, .075, -.012], [1.82, .001, .001, -.012]], 12), 1, HR, 2);
  add(loft([[1.665, .09, .1, 0], [1.68, .112, .127, 0], [1.74, .128, .142, -.006], [1.8, .118, .128, -.014], [1.85, .07, .078, -.02], [1.865, .001, .001, -.02]], 14), 1, HR, 3); for (const s of [-1, 1]) add(box(.13, .016, .02, s * .046, 1.735, .128).rotateZ(0), 1, HR, 3);
  add(loft([[1.4, .13, .09, 0], [1.47, .1, .085, 0], [1.54, .085, .08, -.02], [1.6, .099, .085, -.028], [1.69, .105, .102, -.02], [1.735, .099, .115, -.004], [1.795, .058, .072, -.01], [1.815, .001, .001, -.01]], 14), 1, HR, 4); add(loft([[1.47, .09, .085, .012], [1.51, .085, .085, .02], [1.535, .06, .07, .03]], 12), 1, HR, 4);
  add(loft([[1.485, .001, .001, .05], [1.49, .035, .035, .06], [1.53, .068, .07, .036], [1.575, .087, .092, .012], [1.6, .088, .06, -.01]], 12), 1, HR, 5);
  add(loft([[1.69, .098, .113, -.004], [1.73, .1, .113, -.006], [1.79, .075, .085, -.01], [1.815, .001, .001, -.01]], 12), 1, ACC, 6); add(box(.13, .012, .11, 0, 1.702, .15, .12), 1, ACC, 6);
  add(loft([[.5, .2, .15], [.62, .19, .145], [.85, .18, .13], [1.02, .17, .118], [1.12, .162, .106]], 14), 0, TOP, 7);
  add(loft([[1.4, .13, .06, -.05], [1.47, .115, .06, -.08], [1.52, .06, .035, -.09]], 10), 0, TOP, 8); add(box(.17, .1, .02, 0, 1.04, .108), 0, TOP, 8);
  for (const s of [-1, 1]) { add(new THREE.TorusGeometry(.024, .0035, 4, 10).translate(s * .034, 1.65, .112), 1, DARK, 9); add(box(.004, .004, .1, s * .076, 1.655, .06), 1, DARK, 9); } add(box(.02, .004, .004, 0, 1.655, .114), 1, DARK, 9);
  add(loft([[1, .12, .06, -.17], [1.02, .135, .075, -.17], [1.3, .13, .075, -.165], [1.4, .1, .05, -.15], [1.41, .001, .001, -.15]], 10), 0, ACC, 10); for (const s of [-1, 1]) add(box(.03, .32, .015, s * .1, 1.27, .112, -.05), 0, ACC, 10);
  add(box(.034, .3, .034, .215, .68, .05), 5, DARK, 11); add(box(.1, .55, .045, .215, .27, .05), 5, WOOD, 11);
  add(ball(.05, 0, 1.79, -.09, 1, 1, 1, 8), 1, HR, 12);
  add(new THREE.CylinderGeometry(.036, .028, .11, 9).translate(.215, .83, .075), 5, EYE, 13); add(new THREE.CylinderGeometry(.038, .038, .014, 9).translate(.215, .892, .075), 5, LIP, 13);
  add(box(.012, .13, .065, .19, .82, .05), 5, DARK, 14); add(box(.25, .42, .012, 0, 1.02, .118), 0, EYE, 15);
  add(loft([[.93, .176, .122], [1.1, .165, .112], [1.3, .195, .122], [1.385, .185, .1]], 14), 0, ACC, 16); add(loft([[1.12, .168, .115], [1.16, .172, .117]], 14), 0, EYE, 16);
  add(box(.36, .26, .3, 0, 1.08, .34), 0, WOOD, 17);
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aI', new THREE.Float32BufferAttribute(I, 4)); return g;
}
const POSE = `
attribute vec4 aI,iP,iA,iC;attribute vec3 iS;
vec3 un(float c){return pow(vec3(floor(c/65536.),floor(mod(c,65536.)/256.),mod(c,256.))/255.,vec3(2.2));}
void rx(inout vec3 p,inout vec3 n,vec3 o,float a){float c=cos(a),s=sin(a);p-=o;p.yz=vec2(p.y*c+p.z*s,-p.y*s+p.z*c);p+=o;n.yz=vec2(n.y*c+n.z*s,-n.y*s+n.z*c);}
void rz(inout vec3 p,inout vec3 n,vec3 o,float a){float c=cos(a),s=sin(a);p-=o;p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);p+=o;n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);}
void ry(inout vec3 p,inout vec3 n,vec3 o,float a){float c=cos(a),s=sin(a);p-=o;p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c);p+=o;n.xz=vec2(n.x*c+n.z*s,-n.x*s+n.z*c);}
// iP: place and heading. iA: step phase, stride, pose, pose time
void person(inout vec3 p,inout vec3 n){
  float b=aI.x,part=aI.y,ph=iA.x,A=iA.y,ps=iA.z,t=iA.w;
  if(part>.5&&mod(floor(iS.x/exp2(part)+.001),2.)<.5){p=vec3(0.,-9.,0.);return;}
  float wide=iS.y;p.xz*=mix(1.,wide,step(p.y,1.48)*step(b,.5)+.55*step(1.5,b));
  float s=sin(ph),c=cos(ph),run=smoothstep(.7,1.25,A);
  float tl=s*.52*A,tr=-s*.52*A,kl=-(.12+1.25*max(0.,c))*A*(.75+.35*run),kr=-(.12+1.25*max(0.,-c))*A*(.75+.35*run);
  float al=-s*.5*A,ar=s*.5*A,fl=.18+.25*A+run*1.05,fr=fl,ol=.07,or_=.07,lean=-.05*A-run*.12,yw=0.,dy=abs(c)*.035*A-.02*A,hx=0.,hy=sin(t*.6)*.12*(1.-min(A,1.));
  float br=sin(t*1.7)*.012*(1.-min(A,1.));al+=br;ar-=br;
  if(ps>.5&&ps<1.5){ar=.45+sin(t*2.3)*.22;fr=1.25+sin(t*3.1)*.45;or_=.16;al=.12+sin(t*1.7+1.)*.12;fl=.5+sin(t*2.7)*.3;hx=sin(t*2.6)*.06;}
  else if(ps<2.5&&ps>1.5){tl=1.5;tr=1.5;kl=-1.45;kr=-1.45;dy=-.42;al=.45;ar=.45;fl=.5;fr=.5;}
  else if(ps<3.5&&ps>2.5){al=2.7+sin(t*9.)*.25;ar=2.7-sin(t*9.)*.25;fl=.35;fr=.35;ol=.25;or_=.25;dy=abs(sin(t*7.))*.09;}
  else if(ps<4.5&&ps>3.5){float k=smoothstep(0.,.13,t)*(1.-smoothstep(.5,.9,t));yw=mix(1.15,-.35,k);ar=mix(.3,1.9,k);al=mix(.62,2.1,k);fr=mix(.25,.3,k);fl=mix(.7,.45,k);or_=mix(.12,-.12,k);ol=-.45;tl=.22;tr=-.12;kl=-.35;kr=-.2;hy=-yw*.75;lean=-.18;dy=-.03;}
  else if(ps<5.5&&ps>4.5){ar=.62;fr=1.6;hx=-.32;or_=-.05;}
  else if(ps<6.5&&ps>5.5){al=1.3;ar=1.1;fl=.8;fr=1.;ol=.5;or_=.5;tl=.7;tr=-.3;kl=-1.2;kr=-.6;}
  else if(ps<7.5&&ps>6.5){float k=smoothstep(0.,.5,t);ar=mix(-1.2,3.3,k);fr=.1;tl=.5*(1.-k);tr=-.4+k*.7;al=1.2*(1.-k);lean=-.25*k;}
  else if(ps<8.5&&ps>7.5){ar=2.75;fr=.35+sin(t*8.)*.35;or_=.25;}
  else if(ps<9.5&&ps>8.5){al=.75;ar=.75;fl=1.;fr=1.;ol=-.1;or_=-.1;}
  if(b>8.5){rx(p,n,vec3(.087,.49,0.),kr);rx(p,n,vec3(.085,.88,0.),tr);}else if(b>7.5)rx(p,n,vec3(.085,.88,0.),tr);
  else if(b>6.5){rx(p,n,vec3(-.087,.49,0.),kl);rx(p,n,vec3(-.085,.88,0.),tl);}else if(b>5.5)rx(p,n,vec3(-.085,.88,0.),tl);
  else{
    if(b>3.5){if(b>4.5)rx(p,n,vec3(.215,1.11,0.),fr);rz(p,n,vec3(.2,1.375,0.),or_);rx(p,n,vec3(.2,1.375,0.),ar);}
    else if(b>1.5){if(b>2.5)rx(p,n,vec3(-.215,1.11,0.),fl);rz(p,n,vec3(-.2,1.375,0.),-ol);rx(p,n,vec3(-.2,1.375,0.),al);}
    else if(b>.5){rx(p,n,vec3(0.,1.5,0.),-hx);ry(p,n,vec3(0.),hy);}
    else if(part>6.5&&part<7.5){float d=smoothstep(.95,.5,p.y);p.z+=d*(p.x>0.?tr:tl)*.32;p.z*=1.+d*A*.35;}
    rx(p,n,vec3(0.,.95,0.),-lean);ry(p,n,vec3(0.),yw-s*.09*A);
  }
  p.y+=dy;p*=iS.z;
  float C=cos(iP.w),S=sin(iP.w);p=vec3(p.x*C+p.z*S,p.y,-p.x*S+p.z*C)+iP.xyz;n=vec3(n.x*C+n.z*S,n.y,-n.x*S+n.z*C);
}`;
export class Crowd {
  constructor(scene, cap = 80) {
    const g = this.g = bodyGeo(); this.cap = cap; this.a = { iP: 4, iA: 4, iC: 4, iS: 3 }; for (const k in this.a) { const at = new THREE.InstancedBufferAttribute(new Float32Array(cap * this.a[k]), this.a[k]); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at); }
    const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), hook = (s, dep) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + POSE + (dep ? '' : '\nvarying vec3 vK;')).replace('#include <begin_vertex>', dep ? 'vec3 transformed=position;vec3 dn=normal;person(transformed,dn);' : 'vec3 transformed=pp;').replace('#include <beginnormal_vertex>', `vec3 pp=position,objectNormal=normal;person(pp,objectNormal);float sl=aI.z;vK=sl<.5?un(iC.x):sl<1.5?un(iC.y):sl<2.5?un(iC.z):sl<3.5?un(iC.w):sl<4.5?un(iC.z)*.35+vec3(.02):sl<5.5?vec3(.82,.82,.8):sl<6.5?vec3(.025,.02,.02):sl<7.5?vec3(.55,.36,.18):sl<8.5?un(iC.w)*.6+un(iC.y)*.25+vec3(.03):un(iC.x)*vec3(.62,.36,.34);if(abs(sl-3.)<.5&&(aI.y<.5||abs(aI.y-5.)<.5)&&(mod(floor(iS.x/8.+.001),2.)>.5||mod(floor(iS.x/16.+.001),2.)>.5))vK=vec3(.022,.017,.014);`); if (!dep) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK;').replace('#include <color_fragment>', 'diffuseColor.rgb=vK;'); };
    m.onBeforeCompile = s => hook(s, false); const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); d.onBeforeCompile = s => hook(s, true);
    const o = this.mesh = new THREE.Mesh(g, m); o.customDepthMaterial = d; o.frustumCulled = false; o.castShadow = true; scene.add(o); this.n = 0; g.instanceCount = 0;
  }
  begin() { this.n = 0; }
  put(p) { const i = this.n; if (i >= this.cap) return; this.n++; const g = this.g.attributes, l = p.look; g.iP.setXYZW(i, p.x, p.y || 0, p.z, p.yaw); g.iA.setXYZW(i, p.ph || 0, p.am || 0, p.pose || 0, p.pt || 0); g.iC.setXYZW(i, l.skin, l.top, l.bot, l.hair); g.iS.setXYZ(i, l.mask + (p.hold || 0), l.wide || 1, l.tall || 1); }
  end() { this.g.instanceCount = this.n; for (const k in this.a) { const a = this.g.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, this.n * this.a[k]); a.needsUpdate = true; } }
}
export const hex = s => parseInt(s.slice(1), 16);
export const SKIN = ['#f0c9a8', '#dca67e', '#c48a5f', '#a46a43', '#7d4c30', '#54321f'].map(hex);
const HAIR = ['#17120f', '#241812', '#3c2417', '#6b4526', '#8b8580', '#191512'].map(hex), TOPS = ['#2d4a6b', '#8c2f2a', '#e0dcd0', '#28302c', '#c98a2b', '#5a7a5c', '#6b4a7d', '#3b3b42', '#b85c3a', '#7fa3b5', '#d9b9a0', '#1f5c57'].map(hex), BOTS = ['#26303f', '#1f1f24', '#4a4238', '#6b6555', '#39465a', '#2c2a28'].map(hex), WRAP = ['#c43d2e', '#e08a1e', '#1f4a7a', '#17171b', '#7a2348', '#2c6b4f', '#e6ddc8', '#4b3a78'].map(hex);
export function randomLook(r) {
  const pk = a => a[r() * a.length | 0], q = r(), L = { skin: pk(SKIN), top: pk(TOPS), bot: pk(BOTS), hair: pk(HAIR), wide: .92 + r() * .22, tall: .92 + r() * .14, fem: r() < .5 }; let m = [];
  if (L.fem) { m = q < .5 ? ['long'] : q < .72 ? ['hijab'] : ['hair', 'bun']; if (r() < .42) m.push('kameez'); L.tall -= .05; } else { m = q < .4 ? ['hair'] : q < .62 ? ['turban', 'beard'] : q < .8 ? ['cap', 'hair'] : ['hair', 'beard']; if (r() < .16) m.push('kameez'); }
  if (m.includes('turban') || m.includes('hijab')) { if (m.includes('hijab')) L.hair = pk(WRAP); else L.hair = r() < .3 ? hex('#17171b') : pk(WRAP); }
  if (r() < .25) m.push('hood'); if (r() < .16) m.push('glasses'); if (r() < .16) m.push('pack'); L.mask = mask(...m); return L;
}

/* ---------- vehicles ---------- */
// each part: rgb plus alpha: 1 = painted body colour, 2 = head lamp, 3 = tail lamp
const tag = (g, h, a = 0) => piece(g, h, a);
function side(pts, w, bev = .06) { const s = new THREE.Shape(); pts.forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y)); const g = new THREE.ExtrudeGeometry(s, { depth: w - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -(w - bev * 2) / 2); g.rotateY(-PI / 2); g.deleteAttribute('uv'); return g; }
const bx = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
// sx: narrow the roof
const taper = (g, y0, y1, k) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.max(0, (p.getY(i) - y0) / (y1 - y0))); p.setX(i, p.getX(i) * (1 - t * k)); } g.computeVertexNormals(); return g; };
// l length, h heights: s sill, b belt, r roof; z positions of bonnet, screen base, roof front, roof back, boot
function car({ l = 4.5, w = 1.8, b = .86, r = 1.42, hood = .72, a = 1.05, c = .35, d = -1.1, e = -1.75, tail = .9, bed, boxy = 0, wing, van }) {
  const f = l / 2, G = [], belt = b + .02, wz = l * .3;
  const arch = (z, R = .37) => { const o = []; for (let i = 0; i <= 6; i++) { const t = PI - i / 6 * PI; o.push([z - cos(t) * -R, .3 + sin(t) * R]); } return o; };
  const low = [[-f + .06, .3], ...arch(-wz).map(p => p), ...arch(wz), [f - .1, .28], [f - .02, .45], [f - .05, hood - .1], [f - .28, hood], [a, belt], [e, belt], [-f + .04, tail], [-f - .0, .6]];
  G.push(tag(side(low, w), '#ffffff', 1));
  if (bed) { G.push(tag(bx(w * .82, .03, 1.5, 0, .74, e - .82 + .05), '#1b1c1e')); }
  G.push(tag(taper(side([[a, belt - .03], [c, r - .05], [d, r - .03], [e, belt - .03]], w * .94, .05), belt, r, .2), '#0c1116'));
  G.push(tag(taper(side([[c + .12, r - .07], [c, r], [d, r], [d - .12, r - .07]], w * .9, .04), belt, r, .17), '#ffffff', 1));
  const pil = (z0, z1, t = .07) => { for (const s of [-1, 1]) { const g = side([[z0 - t, belt - .02], [z0 + t, belt - .02], [z1 + t, r - .03], [z1 - t, r - .03]], .05, .012); g.translate(s * w * .465, 0, 0); G.push(tag(taper(g, belt, r, .2), '#ffffff', 1)); } };
  pil(a - .06, c + .02, .045); pil((c + d) / 2 - .08, (c + d) / 2 - .02, .05); pil(e + .1, d + .02, .09); if (van) pil(d + .5, d + .5, .05);
  for (const s of [-1, 1]) { G.push(tag(bx(.44, .15, .16, s * w * .355, hood - .17, f - .1), '#fff6dc', 2)); G.push(tag(bx(.3, .14, .07, s * w * .36, tail - .14, -f + .0), '#c8160e', 3)); G.push(tag(bx(.16, .11, .1, s * (w / 2 + .05), belt + .06, a - .22), '#ffffff', 1)); G.push(tag(bx(.02, .025, l * .5, s * (w / 2 + .003), .5, 0), '#22252a')); for (const z of [.18, -.75]) G.push(tag(bx(.03, .03, .16, s * (w / 2 + .008), belt - .13, z), '#9ba0a4')); }
  G.push(tag(bx(w * .5, .2, .07, 0, hood - .2, f - .045), '#101215'), tag(bx(w * .86, .15, .08, 0, .37, f - .04), '#1c1e21'), tag(bx(.5, .11, .03, 0, .4, f + .01), '#e8ebee'), tag(bx(.5, .12, .03, 0, .55, -f - .02), '#e8ebee'), tag(bx(w * .85, .16, .06, 0, .38, -f + .02), '#202225'), tag(bx(w * .9, .12, l * .9, 0, .26, 0), '#131416'));
  if (wing) { G.push(tag(bx(w * .9, .04, .3, 0, tail + .3, -f + .22), '#15171a')); for (const s of [-1, 1]) G.push(tag(bx(.05, .26, .16, s * w * .32, tail + .15, -f + .22), '#15171a')); }
  return merge(G);
}
export const CARS = {
  hatch: { g: car({ l: 4.1, w: 1.76, b: .88, r: 1.47, a: 1.12, c: .42, d: -1.4, e: -1.92, tail: .95 }), l: 4.1, wz: 1.23, name: 'Hatchback', top: 34, acc: 7.2, grip: 7, cost: 0 },
  sedan: { g: car({ l: 4.75, w: 1.83 }), l: 4.75, wz: 1.42, name: 'Sedan', top: 40, acc: 8.4, grip: 7, cost: 400 },
  suv: { g: car({ l: 4.75, w: 1.92, b: 1.05, r: 1.76, hood: .98, a: 1.1, c: .55, d: -1.75, e: -2.2, tail: 1.1 }), l: 4.75, wz: 1.42, name: 'SUV', top: 36, acc: 7.6, grip: 6, cost: 700 },
  van: { g: car({ l: 5.05, w: 1.98, b: 1, r: 1.78, hood: .92, a: 1.55, c: .75, d: -1.95, e: -2.4, tail: 1.05, van: 1 }), l: 5.05, wz: 1.52, name: 'Minivan', top: 34, acc: 6.4, grip: 6, cost: 500 },
  truck: { g: car({ l: 5.7, w: 2, b: 1.12, r: 1.85, hood: 1.05, a: 1.25, c: .7, d: -.55, e: -.85, tail: 1.1, bed: 1 }), l: 5.7, wz: 1.71, name: 'Pickup', top: 36, acc: 8, grip: 5.6, cost: 1000 },
  sport: { g: car({ l: 4.5, w: 1.9, b: .8, r: 1.24, hood: .68, a: .85, c: 0, d: -.95, e: -1.85, tail: .86, wing: 1 }), l: 4.5, wz: 1.35, name: 'Sports car', top: 54, acc: 13, grip: 8.5, cost: 2000 },
};
const busG = (() => { const G = [tag(side([[-5.9, .4], [5.8, .4], [5.95, 1.2], [5.75, 3.05], [-5.9, 3.05]], 2.5, .08), '#e9ecec')]; for (const s of [-1, 1]) { G.push(tag(bx(.03, 1.05, 9.6, s * 1.262, 2.05, -.4), '#101518')); for (let i = 0; i < 7; i++) G.push(tag(bx(.05, 1.05, .09, s * 1.265, 2.05, -5 + i * 1.5), '#e9ecec')); G.push(tag(bx(.035, .5, 11.4, s * 1.262, .95, 0), '#b9252b'), tag(bx(.2, .16, .1, s * .9, .85, 5.93), '#fff6dc', 2), tag(bx(.2, .3, .06, s * 1.05, 1, -5.96), '#c8160e', 3)); } G.push(tag(bx(2.25, 1.35, .05, 0, 1.9, 5.93), '#0f1418'), tag(bx(1.7, .28, .06, 0, 2.82, 5.86), '#ffb52a', .9)); return merge(G); })();
export const BUS = { g: busG, l: 12, wz: 3.4 };
const wheelG = (() => { const t = new THREE.CylinderGeometry(.33, .33, .22, 14).rotateZ(PI / 2), G = [tag(t, '#17181a')]; for (const s of [-1, 1]) { G.push(tag(new THREE.CylinderGeometry(.2, .22, .012, 12).rotateZ(PI / 2).translate(s * .112, 0, 0), '#8f9498')); for (let i = 0; i < 5; i++) G.push(tag(new THREE.BoxGeometry(.014, .19, .045).translate(0, .1, 0).rotateX(i / 5 * 2 * PI).translate(s * .12, 0, 0), '#5c6063')); } return merge(G); })();
function carMat() { const m = new THREE.MeshLambertMaterial(); m.onBeforeCompile = s => { Object.assign(s.uniforms, { uN: U.night, uS: U.sky }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aC;attribute vec4 iK;varying vec4 vC,vK;varying vec3 vN,vV;').replace('#include <project_vertex>', '#include <project_vertex>\nvC=aC;vK=iK;vec4 wp=vec4(transformed,1.);vec3 wn=normal;\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;wn=mat3(instanceMatrix)*wn;\n#endif\nvN=wn;vV=wp.xyz-cameraPosition;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vC,vK;varying vec3 vN,vV;uniform float uN;uniform vec3 uS;').replace('#include <color_fragment>', `vec3 k=vC.a>.95&&vC.a<1.5?vK.rgb:vC.rgb;diffuseColor.rgb=k;`).replace('#include <emissivemap_fragment>', `{vec3 n=normalize(vN),v=normalize(vV),r=reflect(v,n);float f=pow(1.-clamp(dot(-v,n),0.,1.),4.);float gl=vC.a>.95&&vC.a<1.5?.1+.55*f:dot(vC.rgb,vec3(1.))<.12?.22+.6*f:.0;vec3 e=mix(vec3(.12,.12,.11),uS,smoothstep(-.15,.35,r.y));totalEmissiveRadiance+=e*gl*.75*step(vC.a,1.5);if(vC.a>1.5&&vC.a<2.5)totalEmissiveRadiance+=vec3(1.,.93,.75)*(.15+uN*1.5)*step(-.5,vK.a);if(vC.a>2.5)totalEmissiveRadiance+=vec3(1.,.05,.03)*(uN*.5*step(-.5,vK.a)+max(vK.a,0.)*1.3);}`); }; return m; }
export const PAINT = ['#b7bcc0', '#1c1f24', '#e6e6e2', '#5c6167', '#7a1d1f', '#1d3a63', '#2a4a3c', '#8a8472', '#33566e', '#c4c8ca', '#0f1114', '#a5482a'];
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), v3 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), o4 = new THREE.Matrix4(), cc = new THREE.Color();
const wheelLow = merge([tag(new THREE.CylinderGeometry(.33, .33, .22, 10).rotateZ(PI / 2), '#17181a'), tag(new THREE.CylinderGeometry(.21, .21, .235, 8).rotateZ(PI / 2), '#7d8286')]);
export class Fleet {
  constructor(scene, cap, low) { const mat = carMat(); this.m = {}; const mk = (g, n) => { const m = new THREE.InstancedMesh(g.clone(), mat, n); m.geometry.setAttribute('iK', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); m.frustumCulled = false; m.castShadow = true; m.count = 0; scene.add(m); return m; }; for (const k in CARS) this.m[k] = mk(CARS[k].g, cap); this.m.bus = mk(BUS.g, 4); this.w = mk(low ? wheelLow : wheelG, cap * 14); }
  begin() { for (const k in this.m) this.m[k].count = 0; this.w.count = 0; }
  put(k, x, z, yaw, paint, lamp = -1, o = {}) { const m = this.m[k], i = m.count; if (i >= m.instanceMatrix.count) return; m.count++; m4.compose(v3.set(x, o.y || 0, z), q4.setFromEuler(E.set(o.rx || 0, yaw, o.rz || 0)), one); m.setMatrixAt(i, m4); cc.set(paint); m.geometry.attributes.iK.setXYZW(i, cc.r, cc.g, cc.b, lamp); const c = CARS[k] || BUS, s = k === 'bus' ? 1.4 : k === 'suv' || k === 'truck' ? 1.12 : 1, wx = k === 'bus' ? 1.1 : .8; for (const a of [-1, 1]) for (const b of [-1, 1]) { const j = this.w.count; if (j >= this.w.instanceMatrix.count) return; this.w.count++; o4.compose(v3.set(a * wx, .33 * s, b * c.wz), q4.setFromEuler(E.set(o.spin || 0, b > 0 ? o.steer || 0 : 0, 0)), one.set(1, s, s)); one.set(1, 1, 1); this.w.setMatrixAt(j, o4.premultiply(m4)); } }
  end() { for (const m of [...Object.values(this.m), this.w]) { m.instanceMatrix.needsUpdate = true; if (m !== this.w) m.geometry.attributes.iK.needsUpdate = true; } }
}
/* ---------- the commuter train, a dog, a ball ---------- */
export function makeTrain(scene) {
  const mat = propMat(false), coach = () => { const G = [piece(side([[-12.4, .7], [12.4, .7], [12.4, 4.2], [11.6, 4.75], [-11.6, 4.75], [-12.4, 4.2]], 3, .12), '#e8ebe6')]; for (const s of [-1, 1]) { G.push(piece(bx(.04, .62, 22.6, s * 1.51, 1.85, 0), '#1c2428'), piece(bx(.04, .62, 18, s * 1.51, 3.65, 0), '#1c2428'), piece(bx(.045, .5, 24.6, s * 1.51, 2.75, 0), '#3f7d3a')); for (const z of [-7, 7]) G.push(piece(bx(.06, 2, 1.7, s * 1.52, 1.75, z), '#cfd4cd')); for (let i = -5; i <= 5; i++) G.push(piece(bx(.03, .5, 1.5, s * 1.53, 1.85, i * 2 + .5), '#ffdf9e', .8)); } for (const z of [-9, 9]) G.push(piece(bx(2.4, .7, 2.6, 0, .5, z), '#222')); return merge(G); };
  const loco = merge([piece(side([[-9.5, .7], [9.7, .7], [9.8, 2.2], [8.6, 3.2], [7.6, 4.4], [-9.5, 4.4]], 3, .1), '#e8ebe6'), piece(bx(3.04, .7, 18.6, 0, 1.7, -.2), '#3f7d3a'), piece(bx(2.3, .75, .1, 0, 3.55, 8.35).rotateX(0), '#161c20'), piece(bx(2.4, .7, 3, 0, .5, 6), '#222'), piece(bx(2.4, .7, 3, 0, .5, -6), '#222'), piece(bx(.5, .3, .1, -.8, 1.9, 9.85), '#fff3d0', 2), piece(bx(.5, .3, .1, .8, 1.9, 9.85), '#fff3d0', 2)]);
  const g = coach(), cars = [new THREE.Mesh(loco, mat), ...[1, 2, 3, 4, 5].map(() => new THREE.Mesh(g, mat))]; cars.forEach(c => { c.castShadow = true; scene.add(c); }); return cars;
}
export function makeDog(scene) { const G = (x, c) => piece(x, c), s = (r, x, y, z, a = 1, b = 1, d = 1) => new THREE.SphereGeometry(r, 12, 9).scale(a, b, d).translate(x, y, z), C = '#c98f4e', L = '#efe0c4', mat = propMat(false); const body = new THREE.Group(), B = new THREE.Mesh(merge([G(s(.16, 0, .42, 0, .9, .95, 1.75), C), G(s(.12, 0, .38, .16, .8, .95, 1), L), G(s(.115, 0, .63, .3, .95, 1, 1.05), C), G(s(.06, 0, .6, .42, .8, .75, 1.2), L), G(s(.022, 0, .615, .49), '#1a1512'), ...[-1, 1].flatMap(k => [G(s(.016, k * .055, .665, .39), '#1a1512'), G(new THREE.ConeGeometry(.045, .13, 5).rotateZ(-k * .35).translate(k * .075, .75, .27), '#a06c35')]), G(new THREE.CylinderGeometry(.105, .105, .03, 12).rotateX(.6).translate(0, .54, .21), '#c22f24')]), mat), tail = new THREE.Mesh(piece(new THREE.CapsuleGeometry(.03, .24, 3, 6).translate(0, .14, 0), C), mat); tail.position.set(0, .5, -.26); tail.rotation.x = -.7; const legs = [[-.08, .17], [.08, .17], [-.08, -.18], [.08, -.18]].map(([x, z]) => { const m = new THREE.Mesh(piece(new THREE.CapsuleGeometry(.036, .27, 3, 6).translate(0, -.17, 0), C), mat); m.position.set(x, .36, z); return m; }); body.add(B, tail, ...legs); body.traverse(o => o.castShadow = true); body.visible = false; scene.add(body); return { g: body, tail, legs }; }
