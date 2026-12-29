// Port Vesper: a harbour city on an island, built from code. Four districts, each with its own power switch.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const { PI, sin, cos, abs, min, max, floor, round, hypot } = Math;
export const P = 76, RW = 9, WALK = 3.5, N = 3, EDGE = N * P + 24; // block pitch, half a road, pavement, blocks each way, sea wall
let seed = 7; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, rr = (a, b) => a + R() * (b - a), rp = a => a[floor(R() * a.length)];
export const districtAt = (x, z) => (x < 0 ? 0 : 1) + (z < 0 ? 0 : 2);
export const DNAMES = ['Copper Quay', 'Lantern Row', 'Old Foundry', 'Saltmarket'];
export const YARDS = [{ x: -114, z: -114 }, { x: 114, z: -114 }, { x: -114, z: 114 }, { x: 190, z: 114 }].map((p, i) => ({ ...p, d: i })), TOWER = { x: 38, z: 38, h: 118 };

export const U = { t: { value: 0 }, pow: { value: new THREE.Vector4(0, 0, 0, 0) }, flash: { value: 0 }, carP: { value: new THREE.Vector4(0, 0, 0, 0) }, carD: { value: new THREE.Vector2(0, 1) }, beam: { value: new THREE.Vector2(1, 0) }, beamOn: { value: 0 } };
const COMMON = `
uniform float t,flash;uniform vec4 pow4;uniform vec4 carP;uniform vec2 carD;
const float P=${P}.;const vec3 MOON=normalize(vec3(-.45,.62,-.64));
float h1(vec2 p){p=fract(p*vec2(.1031,.1130)+.071);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*97.31);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float pw(vec2 p){return p.x<0.?(p.y<0.?pow4.x:pow4.z):(p.y<0.?pow4.y:pow4.w);}
vec3 fogC(vec3 d){float up=clamp(d.y*1.6+.12,0.,1.);float lit=dot(pow4,vec4(.25));return mix(mix(vec3(.045,.066,.082),vec3(.12,.085,.075),lit*.75),vec3(.016,.025,.04),up)+flash*vec3(.16,.2,.26);}
vec3 fog(vec3 c,vec3 w){vec3 d=w-cameraPosition;float L=length(d);float f=1.-exp(-L*(.0034+.003*exp(-max(0.,w.y)*.03)));return mix(c,fogC(d/L),f);}
vec3 heads(vec3 w,vec3 n){if(carP.w<.01)return vec3(0.);vec3 d=w-vec3(carP.x,carP.y+.7,carP.z);float L=length(d);vec2 f=vec2(dot(d.xz,carD),dot(d.xz,vec2(carD.y,-carD.x)));float cone=smoothstep(.5,.12,abs(f.y)/max(f.x,.1))*step(0.,f.x);return vec3(1.,.8,.5)*carP.w*cone*(16./(12.+L*L*.16))*(.25+.75*max(0.,dot(n,-d/L)));}
vec3 lamps(vec3 w,vec3 n){float k=pw(w.xz);vec3 s=vec3(0.);vec2 c=w.xz-P*floor(w.xz/P+.5);vec2 a=(fract(w.xz/19.)-.5)*19.;
for(int i=0;i<2;i++){float o=i==0?-7.4:7.4;vec3 d=vec3(o-c.x,6.4-w.y,-a.y);float L=dot(d,d);s+=max(0.,dot(n,d)/sqrt(L))/(3.+L*.55+L*L*.006);d=vec3(-a.x,6.4-w.y,o-c.y);L=dot(d,d);s+=max(0.,dot(n,d)/sqrt(L))/(3.+L*.55+L*L*.006);}
return s*(k*vec3(17.,10.2,4.6)+(1.-k)*vec3(.35,.06,.04));}
vec3 win(vec2 c,float sd,float k){float r=h1(c+sd*91.),g=h1(floor(c/vec2(5.,1.))+sd*37.);float on=step(r,mix(.015,.2+.42*step(.6,g),k));float q=h1(c*1.7+sd);vec3 col=q<.62?vec3(1.,.62,.27):q<.85?vec3(1.,.83,.58):q<.95?vec3(.42,.85,.82):vec3(.95,.35,.45);return col*on*(.45+.75*h1(c+3.1));}
`;
const mat = (vs, fs, o = {}) => new THREE.ShaderMaterial({ uniforms: { t: U.t, flash: U.flash, pow4: U.pow, carP: U.carP, carD: U.carD, beam: U.beam, beamOn: U.beamOn, ...o.uniforms }, vertexShader: vs, fragmentShader: COMMON + fs, ...(o.p || {}) });

/* ---------- buildings and street furniture share one material ---------- */
// aS: seed, kind (0 wall, 1 roof, 2 plain), glow, style
const cityMat = () => mat(`attribute vec4 aS;attribute vec3 color;varying vec4 vS;varying vec3 vC,vW,vN;varying vec2 vU;
void main(){vS=aS;vC=color;vU=uv;vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
p=modelMatrix*p;vW=p.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*p;}`, `
varying vec4 vS;varying vec3 vC,vW,vN;varying vec2 vU;
void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW),c=vC,e=vec3(0.);float k=pw(vW.xz),gl=.12,D=length(cameraPosition-vW);
if(vS.y<.5){ // a wall with windows
 float sty=vS.w,fh=3.6,ww=sty<1.?2.6:sty<2.?3.4:2.1;vec2 c2=vec2(vU.x/ww,vU.y/fh);vec2 id=floor(c2),f=fract(c2);
 float gf=step(vU.y,4.6);vec2 m=sty<1.?vec2(.24,.2):sty<2.?vec2(.08,.26):vec2(.3,.1);float aa=clamp(D*.0035,.012,.3);
 float wn=smoothstep(m.x,m.x+aa,f.x)*smoothstep(m.x,m.x+aa,1.-f.x)*smoothstep(m.y,m.y+aa,f.y)*smoothstep(m.y*.6,m.y*.6+aa,1.-f.y);
 float bar=D<70.?smoothstep(.03,.045,abs(f.x-.5))*smoothstep(.02,.035,abs(f.y-.62)):1.;
 float dirt=vn(vU*vec2(.5,.12)+vS.x*40.);float br=D<45.?h1(floor(vec2(vU.x*2.2+step(1.,mod(vU.y*4.,2.))*.5,vU.y*4.))+vS.x):.5;
 c*=(.62+.55*dirt)*(.85+.3*br);float pil=sty>=1.?smoothstep(.06,.04,min(f.x,1.-f.x)):0.;c*=1.+pil*.5;c*=.75+.25*smoothstep(0.,.05,f.y);
 vec3 L=win(id,vS.x,k);if(gf>.5){L=vec3(1.,.7,.4)*k*step(.45,h1(vec2(id.x,vS.x*77.)))*.8;}
 float depth=.65+.5*smoothstep(1.,.2,f.y);vec3 rf=reflect(-v,n);vec3 sk=fogC(rf)*1.6+vec3(.3,.4,.5)*pow(max(0.,dot(rf,MOON)),24.);float fr=.12+.7*pow(1.-max(0.,dot(n,v)),4.);
 c=mix(c,vec3(.012,.018,.024),wn);e=(L*depth*bar*1.35+sk*fr)*wn;gl=mix(.1,0.,wn);
}else if(vS.y<1.5){c*=.6+.6*vn(vU*.6)+.15*vn(vU*5.);float pd=smoothstep(.55,.7,vn(vU*.17+vS.x*9.));vec3 rf=reflect(-v,n);e=fogC(rf)*pd*(.25+.8*pow(1.-max(0.,dot(n,v)),3.));gl=.3+pd*.5;}
else{e=vC*vS.z*(vS.w>.5?mix(.03,1.,k):1.);gl=.35;}
vec3 amb=mix(vec3(.035,.06,.075),vec3(.07,.075,.08),k)*(.6+.5*n.y)+vec3(.5,.24,.1)*k*exp(-vW.y*.07)*.2;
float ml=max(0.,dot(n,MOON));vec3 h=normalize(v+MOON);vec3 lm=vW.y<26.?lamps(vW,n):vec3(0.);
vec3 o=c*(amb*2.+ml*vec3(.19,.23,.27)+lm+heads(vW,n)+flash*vec3(.9,1.1,1.3)*(.35+ml))+e;o+=gl*pow(max(0.,dot(n,h)),30.)*vec3(.35,.5,.6);
gl_FragColor=vec4(fog(o,vW),1.);}`);

/* ---------- streets: wet, and they mirror the lamps and the windows ---------- */
const groundMat = () => mat('varying vec3 vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}', `varying vec3 vW;
void main(){vec2 p=vW.xz;vec3 V=normalize(vW-cameraPosition);float D=length(vW-cameraPosition),k=pw(p);vec2 c=p-P*floor(p/P+.5),a=abs(c);
if(max(abs(p.x),abs(p.y))>${EDGE}.){ // the sea
 vec2 q=p*.09;float h=vn(q+t*.35)+.5*vn(q*2.3-t*.5),hx=vn(q+vec2(.12,0.)+t*.35)+.5*vn((q+vec2(.12,0.))*2.3-t*.5),hz=vn(q+vec2(0.,.12)+t*.35)+.5*vn((q+vec2(0.,.12))*2.3-t*.5);float fl=exp(-D*.006);vec3 n=normalize(vec3((h-hx)*1.6*fl,1.,(h-hz)*1.6*fl));vec3 r=reflect(V,n);r.y=abs(r.y);
 float fr=.04+.96*pow(1.-max(0.,dot(-V,n)),5.);vec3 o=vec3(.004,.014,.018)+fogC(r)*fr*1.3+vec3(.7,.85,.9)*pow(max(0.,dot(r,MOON)),90.);gl_FragColor=vec4(fog(o,vW),1.);return;}
float rx=step(a.x,${RW}.),rz=step(a.y,${RW}.),road=max(rx,rz),x=rx*rz;float n1=vn(p*.35),n2=vn(p*3.1),n3=D<35.?vn(p*22.):.5;
vec3 col=road>.5?vec3(.045,.05,.055)*(.7+.5*n1+.3*n3):vec3(.13,.13,.125)*(.65+.4*n1+.2*n3);
if(road<.5){vec2 g=abs(fract(p/1.6)-.5);col*=.72+.28*smoothstep(.5,.47,max(g.x,g.y));}
float kerb=(1.-road)*smoothstep(${RW}.45,${RW}.25,min(a.x,a.y));col=mix(col,vec3(.2),kerb*.6);
if(road>.5&&x<.5){float ac=rx>.5?c.x:c.y,al=rx>.5?p.y:p.x,ed=rx>.5?a.y:a.x;float ln=smoothstep(.16,.1,abs(ac))*step(.45,fract(al/5.));float zb=step(ed,13.6)*step(10.4,ed)*step(.5,fract(ac/1.25));float sl=smoothstep(.12,.08,abs(abs(ac)-8.4));col=mix(col,vec3(.42,.38,.27),max(ln,max(zb*.8,sl*.5))*(.55+.45*n2));}
float pud=smoothstep(.42,.68,n1*.7+vn(p*.09+5.)*.5),wet=.35+.65*pud;
vec3 n=vec3(0.,1.,0.);if(D<60.){vec2 g=vec2(vn(p*2.1+t*.6),vn(p*2.1+9.-t*.6))-.5;n.xz+=g*.05*(1.-pud*.5)+(vec2(n3,n2)-.5)*.1*(1.-pud);
 if(D<26.){for(int i=0;i<2;i++){vec2 q=p*(1.5+float(i)*.7)+float(i)*7.3,id=floor(q);float ph=fract(t*1.5+h1(id));vec2 f=fract(q)-.5-(vec2(h1(id+1.7),h1(id+2.9))-.5)*.5;float r=length(f);n.xz+=normalize(f+1e-4)*sin(clamp((r-ph*.42)*46.,-3.14,3.14))*.16*(1.-ph)*step(r,.45);}}}n=normalize(n);
vec3 r=reflect(V,n);r.y=max(.015,abs(r.y));float fr=mix(.05,1.,pow(1.-max(0.,dot(-V,n)),4.));
vec3 rf=fogC(r);vec2 sg=sign(r.xz);vec2 tt=(sg*12.5-c)/(r.xz+1e-5);if(a.x>12.5)tt.x=1e4;if(a.y>12.5)tt.y=1e4;float th=a.x<12.5&&a.y<12.5?max(tt.x,tt.y):min(tt.x,tt.y);
if(th>0.&&th<400.){vec3 H=vec3(p.x,0.,p.y)+r*th;bool xs=abs(th-tt.x)<.01;float u=xs?H.z:H.x;float sd=h1(vec2(floor(u/19.),xs?floor(H.x/P*2.):floor(H.z/P*2.)+40.));if(H.y<14.+sd*60.){vec2 w=vec2(u/2.6,H.y/3.6);vec2 f=fract(w);rf=vec3(.012,.018,.022)+win(floor(w),sd,k)*smoothstep(.1,.3,f.x)*smoothstep(.1,.3,1.-f.x)*smoothstep(.1,.35,f.y)*.8*exp(-th*.008);}}
{float tl=6.4/r.y;vec2 q=p+r.xz*tl,cc=q-P*floor(q/P+.5),aa=(fract(q/19.)-.5)*19.;vec2 dv=normalize(V.xz);float s=0.;for(int i=0;i<2;i++){float o=i==0?-7.4:7.4;vec2 d=vec2(cc.x-o,aa.y);float ac=dot(d,vec2(dv.y,-dv.x)),al=dot(d,dv);s+=exp(-ac*ac*2.2-al*al*.02);d=vec2(aa.x,cc.y-o);ac=dot(d,vec2(dv.y,-dv.x));al=dot(d,dv);s+=exp(-ac*ac*2.2-al*al*.02);}rf+=s*pw(q)*vec3(3.4,2.,.85)*exp(-tl*.012);}
vec3 lm=lamps(vW,vec3(0.,1.,0.));vec3 o=col*(1.-wet*.35)*(mix(vec3(.08,.13,.16),vec3(.12,.13,.14),k)+MOON.y*vec3(.14,.175,.21)+lm+heads(vW,vec3(0.,1.,0.))*1.6+flash*vec3(1.,1.2,1.4))+rf*fr*wet;
gl_FragColor=vec4(fog(o,vW),1.);}`);

const skyMat = () => mat('varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', `varying vec3 vD;uniform vec2 beam;uniform float beamOn;
void main(){vec3 d=normalize(vD);vec3 c=fogC(d);if(d.y>0.){vec2 q=d.xz/(d.y+.16);float m=vn(q*1.5+t*.012)*.55+vn(q*3.4-t*.02)*.3+vn(q*8.)*.15;float cl=smoothstep(.3,.75,m);float md=max(0.,dot(d,MOON));
 float dk=smoothstep(.9994,.9996,md);c+=dk*vec3(.95,.98,.9)*(.75+.25*vn(d.xy*90.))*(1.-cl*.55);c+=pow(md,180.)*vec3(.4,.5,.5)*.6+pow(md,14.)*vec3(.09,.14,.16);c+=cl*smoothstep(0.,.35,d.y)*(vec3(.035,.05,.06)+pow(md,5.)*vec3(.12,.17,.19)+flash*vec3(.5,.6,.75)*m);c+=step(.9975,h1(floor(d.xz/d.y*120.)))*(1.-cl)*.35*smoothstep(.1,.4,d.y);}
 float an=atan(d.z,d.x)*38.;float hh=.012+.045*h1(vec2(floor(an),3.))*step(.25,h1(vec2(floor(an),9.)));if(d.y<hh&&d.y>-.01){c=fogC(vec3(d.x,0.,d.z))*.55;vec2 w=vec2(an*5.,d.y*330.);c+=step(.8,h1(floor(w)))*vec3(.5,.33,.16)*.5*step(.2,fract(w.y))*step(.25,fract(w.x));}
 gl_FragColor=vec4(c,1.);}`, { p: { side: THREE.BackSide, depthWrite: false } });

/* ---------- geometry helpers ---------- */
class Bag {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.s = []; }
  quad(a, b, c, d, n, uv, col, s) { for (const [v, w] of [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [d, 3]]) { this.p.push(...v); this.n.push(...n); this.u.push(...uv[w]); this.c.push(...col); this.s.push(...s); } }
  // kind 0 gets windows on its sides and a roof on top, kind 2 is one plain colour
  box(x0, x1, y0, y1, z0, z1, col, s, top = 1, base = 0) {
    const h0 = y0 - base, h1 = y1 - base, W = x1 - x0, D = z1 - z0, q = (l) => [[0, h0], [l, h0], [l, h1], [0, h1]];
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], q(W), col, s); this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], q(W), col, s);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], q(D), col, s); this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], q(D), col, s);
    if (top) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], s[1] === 0 ? [.09, .1, .105] : col, s[1] === 0 ? [s[0], 1, 0, 0] : s);
    if (y0 > .5 && s[1] === 2) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], q(W), col, s);
  }
  add(g, col, glow = 0, sw = 0) { g = g.index ? g.toNonIndexed() : g; const a = g.attributes, k = a.position.count; this.p.push(...a.position.array); this.n.push(...a.normal.array); for (let i = 0; i < k; i++) { this.u.push(0, 0); this.c.push(...col); this.s.push(0, 2, glow, sw); } }
  geo() { const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('uv', f(this.u, 2)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('aS', f(this.s, 4)); g.computeBoundingSphere(); return g; }
}
const cyl = (r1, r2, h, x, y, z, s = 8) => new THREE.CylinderGeometry(r1, r2, h, s).translate(x, y, z);

const SIGNS = ['LANTERN NOODLES', 'HOTEL MERIDIAN', 'MOTH CLUB', 'PIKE & WREN', 'TIDE BAR', 'RADIO VESPER', 'OPEN LATE', 'HARBOUR CINEMA', 'SALT & SMOKE', 'ARCADE', 'DOCK 9 BOXING', 'FERRY COFFEE', 'NIGHT PHARMACY', 'BRASS BAKERY', 'PAWN', 'KITE REPAIRS'], SC = ['#ff9a3d', '#3fe0d0', '#ff4f6d', '#ffe08a', '#8fd0ff', '#ff7ac8'];
function signTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024); x.textAlign = 'center'; x.textBaseline = 'middle';
  SIGNS.forEach((s, i) => { const y = i * 64, col = SC[i % 6]; x.save(); x.beginPath(); x.rect(0, y, 1024, 64); x.clip(); x.fillStyle = '#0b1013'; x.fillRect(0, y, 1024, 64); x.strokeStyle = col; x.lineWidth = 3; x.strokeRect(6, y + 5, 1012, 54); x.font = "800 46px 'Saira Condensed',sans-serif"; const w = x.measureText(s).width; x.translate(512, y + 34); x.scale(min(2.6, 960 / w), 1); x.fillStyle = col; x.fillText(s, 0, 0); x.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function buildCity() {
  const scene = new THREE.Scene(), boxes = [], roofs = [], M = cityMat(), bags = [0, 1, 2, 3].map(() => new Bag()), signs = { p: [], u: [], d: [] };
  const solid = (x0, x1, y0, y1, z0, z1, o = {}) => { const b = { x0, x1, y0, y1, z0, z1, ...o }; boxes.push(b); return b; };
  const WALLS = [[.16, .085, .065], [.13, .13, .125], [.085, .11, .115], [.19, .15, .11], [.1, .075, .075], [.075, .1, .1]];
  const sign = (i, x, y, z, w, h, nx, nz) => { const rx = nz, rz = -nx, o = .12, v = (sx, sy) => [x + rx * sx * w / 2 + nx * o, y + sy * h / 2, z + rz * sx * w / 2 + nz * o], v0 = 1 - (i + 1) / 16, v1 = 1 - i / 16, A = v(-1, -1), B = v(1, -1), C = v(1, 1), D = v(-1, 1), dd = districtAt(x, z); for (const [p, u] of [[A, [0, v0]], [B, [1, v0]], [C, [1, v1]], [A, [0, v0]], [C, [1, v1]], [D, [0, v1]]]) { signs.p.push(...p); signs.u.push(...u); signs.d.push(dd); } };
  function tower(x0, x1, z0, z1, h) {
    const d = districtAt((x0 + x1) / 2, (z0 + z1) / 2), B = bags[d], sd = R(), sty = floor(R() * 3), col = rp(WALLS).map(c => c * rr(.75, 1.2)), trim = col.map(c => c * 1.7 + .02), s = [sd, 0, 0, sty], T = [0, 2, 0, 0]; let y = 0, tiers = h > 48 && R() < .75 ? (h > 70 && R() < .6 ? 3 : 2) : 1, x = [x0, x1], z = [z0, z1];
    for (let i = 0; i < tiers; i++) {
      const y1 = i === tiers - 1 ? h : h * (tiers === 2 ? .66 : [.5, .78][i]); B.box(x[0], x[1], y, y1, z[0], z[1], col, s); B.box(x[0] - .35, x[1] + .35, y1 - 1, y1 - .02, z[0] - .35, z[1] + .35, trim, T, 0); if (!i) B.box(x[0] - .2, x[1] + .2, 4.6, 5.1, z[0] - .2, z[1] + .2, trim, T);
      const b = solid(x[0], x[1], y, y1, z[0], z[1], { d }); b.top = i === tiers - 1; roofs.push(b); y = y1; if (i < tiers - 1) { const k = rr(2.6, min(6, (x[1] - x[0]) * .18)); x = [x[0] + k, x[1] - k]; z = [z[0] + k, z[1] - k]; }
    }
    // things on the roof
    const W = x[1] - x[0], D = z[1] - z[0], px = () => rr(x[0] + 2.5, x[1] - 2.5), pz = () => rr(z[0] + 2.5, z[1] - 2.5), G = [.12, .13, .135];
    if (W > 11 && D > 11) {
      const hx = px(), hz = pz(); B.box(hx - 1.7, hx + 1.7, h, h + 2.7, hz - 1.4, hz + 1.4, col, T); solid(hx - 1.7, hx + 1.7, h, h + 2.7, hz - 1.4, hz + 1.4, { prop: 1, d }); B.box(hx - .5, hx + .5, h, h + 2.1, hz + 1.4, hz + 1.46, [.9, .45, .15], [0, 2, .8, 1], 0);
      for (let i = 0; i < 3; i++) { const ax = px(), az = pz(); if (hypot(ax - hx, az - hz) < 4) continue; B.box(ax - .8, ax + .8, h, h + 1.1, az - .6, az + .6, G, T); solid(ax - .8, ax + .8, h, h + 1.1, az - .6, az + .6, { prop: 1, d }); B.add(cyl(.42, .42, .12, ax, h + 1.16, az, 10), [.05, .05, .055]); }
      if (R() < .5) { const ax = px(), az = pz(); if (hypot(ax - hx, az - hz) > 4.5) { for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(ax + i - .08, ax + i + .08, h, h + 2.2, az + j - .08, az + j + .08, G, T, 0); B.add(cyl(1.5, 1.5, 2.6, ax, h + 3.5, az, 12), [.17, .1, .06]); B.add(cyl(.1, 1.65, .9, ax, h + 5.2, az, 12), [.09, .1, .11]); solid(ax - 1.4, ax + 1.4, h + 2.2, h + 4.8, az - 1.4, az + 1.4, { prop: 1, d }); } }
      if (R() < .6) { const ax = px(), az = pz(), k = rr(4, 11); B.add(cyl(.04, .1, k, ax, h + k / 2, az, 5), G); B.add(new THREE.SphereGeometry(.14, 6, 5).translate(ax, h + k, az), [1, .1, .06], 3); }
    }
    // signs over the shops, and a big one on some walls
    const face = [[0, 1, (x0 + x1) / 2, z1, x1 - x0], [0, -1, (x0 + x1) / 2, z0, x1 - x0], [1, 0, x1, (z0 + z1) / 2, z1 - z0], [-1, 0, x0, (z0 + z1) / 2, z1 - z0]];
    for (const [nx, nz, X, Z, L] of face) { const lx = abs(nx ? X : Z) % P, edge = min(lx, P - lx); if (edge > RW + WALK + 1.5) continue; const n = floor(L / 9); for (let i = 0; i < n; i++) if (R() < .42) { const o = (i + .5) * L / n - L / 2; sign(floor(R() * 16), X + (nz ? o : 0) + nx * .25, 4.05, Z + (nx ? o : 0) + nz * .25, min(7.6, L / n - 1), .95, nx, nz); } if (h > 24 && R() < .2) sign(floor(R() * 16), X + nx * .4, rr(11, min(h - 5, 26)), Z + nz * .4, min(15, L * .8), 2.4, nx, nz); }
  }
  const yardKey = new Set(YARDS.map(y => floor(y.x / P) + ',' + floor(y.z / P))), arenas = [];
  for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) {
    const x0 = i * P + RW + WALK, x1 = (i + 1) * P - RW - WALK, z0 = j * P + RW + WALK, z1 = (j + 1) * P - RW - WALK, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, d = districtAt(cx, cz), B = bags[d], T = [0, 2, 0, 0];
    if (yardKey.has(i + ',' + j)) { // a power station yard: open ground, transformers round the edge
      const C = [.14, .16, .16], cu = [.3, .14, .06]; arenas.push({ x: cx, z: cz, d });
      for (const [bx, bz, w, l, h] of [[x0 + 5, z0 + 8, 8, 14, 11], [x1 - 6, z1 - 9, 10, 16, 15], [x1 - 7, z0 + 5, 12, 8, 8]]) { B.box(bx - w / 2, bx + w / 2, 0, h, bz - l / 2, bz + l / 2, [.13, .085, .07], [R(), 0, 0, 1]); roofs.push(solid(bx - w / 2, bx + w / 2, 0, h, bz - l / 2, bz + l / 2, { d, top: true })); B.box(bx - w / 2 - .3, bx + w / 2 + .3, h - .8, h - .02, bz - l / 2 - .3, bz + l / 2 + .3, [.24, .19, .15], T, 0); }
      for (let k = 0; k < 4; k++) { const bx = x0 + 5 + k * 6.4, bz = z1 - 4; B.box(bx - 1.6, bx + 1.6, 0, 2.6, bz - 1.4, bz + 1.4, C, T); solid(bx - 1.6, bx + 1.6, 0, 2.6, bz - 1.4, bz + 1.4, { d, prop: 1 }); for (const o of [-1, 0, 1]) { for (let q = 0; q < 3; q++) B.add(cyl(.26, .26, .1, bx + o, 2.8 + q * .3, bz, 8), cu); B.add(cyl(.09, .09, 1.1, bx + o, 3.1, bz, 6), [.5, .42, .3]); } B.box(bx - 1.2, bx + 1.2, 1.6, 1.75, bz - 1.45, bz - 1.4, [.25, 1, .85], [0, 2, 1.5, 1], 0); }
      for (const [bx, bz] of [[x0 + 14, z0 + 3], [cx + 4, z0 + 3]]) { for (const s of [-1, 1]) B.box(bx + s * 1.1 - .12, bx + s * 1.1 + .12, 0, 12, bz - .12, bz + .12, C, T, 0); for (const y of [5, 9, 11.8]) B.box(bx - 3, bx + 3, y, y + .2, bz - .1, bz + .1, C, T); }
      continue;
    }
    if (i === 0 && j === 0) { // Beacon Tower: the old lighthouse at the heart of the city
      B.box(cx - 15, cx + 15, 0, 9, cz - 15, cz + 15, [.17, .16, .145], [.31, 0, 0, 1]); roofs.push(solid(cx - 15, cx + 15, 0, 9, cz - 15, cz + 15, { d })); let r = 9.5, y = 9; for (const [k, hh] of [[1, 38], [.84, 34], [.7, 26]]) { const q = r * k; B.box(cx - q, cx + q, y, y + hh, cz - q, cz + q, [.2, .185, .16], [.5 + k / 9, 0, 0, 2]); solid(cx - q, cx + q, y, y + hh, cz - q, cz + q, { d }); y += hh; B.box(cx - q - .6, cx + q + .6, y - 1.4, y - .02, cz - q - .6, cz + q + .6, [.34, .2, .1], T, 0); }
      B.box(cx - 12, cx + 12, y, y + 1.6, cz - 12, cz + 12, [.2, .185, .16], T); roofs.push(solid(cx - 12, cx + 12, y, y + 1.6, cz - 12, cz + 12, { d, top: true })); TOWER.y = y + 1.6; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { B.box(cx + a * 10.8 - .5, cx + a * 10.8 + .5, y + 1.6, y + 9, cz + b * 10.8 - .5, cz + b * 10.8 + .5, [.34, .2, .1], T); solid(cx + a * 10.8 - .5, cx + a * 10.8 + .5, y + 1.6, y + 9, cz + b * 10.8 - .5, cz + b * 10.8 + .5, { d, prop: 1 }); }
      B.box(cx - 11.6, cx + 11.6, y + 9, y + 9.8, cz - 11.6, cz + 11.6, [.34, .2, .1], T); solid(cx - 11.6, cx + 11.6, y + 9, y + 9.8, cz - 11.6, cz + 11.6, { d }); B.add(cyl(2.6, 3.2, 5, cx, y + 12.3, cz, 12), [1, .85, .55], 1.2, 1); B.add(cyl(.2, 3.6, 5, cx, y + 17, cz, 12), [.3, .18, .09]); TOWER.lamp = y + 12.5; continue;
    }
    const f = 1 - min(1, hypot(cx, cz) / 260), H = () => rr(17, 34) + f * f * rr(20, 92), g = R() < .5 ? 0 : 4.4, k = R(); // tall in the middle, low by the sea
    if (k < .2) { const m = rr(0, 3); tower(x0 + m, x1 - m, z0 + m, z1 - m, H() * .9 + 6); }
    else if (k < .55) { const m = cx + rr(-6, 6); if (R() < .5) { tower(x0, m - g / 2, z0, z1, H()); tower(m + g / 2, x1, z0, z1, H()); } else { const q = cz + rr(-6, 6); tower(x0, x1, z0, q - g / 2, H()); tower(x0, x1, q + g / 2, z1, H()); } }
    else { const m = cx + rr(-6, 6), q = cz + rr(-6, 6); for (const [a, b] of [[x0, m - g / 2], [m + g / 2, x1]]) for (const [c, e] of [[z0, q - g / 2], [q + g / 2, z1]]) tower(a, b, c, e, H()); }
    for (let n = 0; n < 5; n++) { const s = floor(R() * 4), o = rr(-22, 22), e = RW + 1.3, X = s < 2 ? cx + o : (s === 2 ? i * P + e : (i + 1) * P - e), Z = s < 2 ? (s ? j * P + e : (j + 1) * P - e) : cz + o; if (R() < .5) { B.add(cyl(.32, .27, .95, X, .48, Z, 8), [.07, .1, .1]); } else B.box(X - .3, X + .3, 0, 1.25, Z - .3, Z + .3, rp([[.3, .07, .05], [.05, .2, .2], [.3, .2, .05]]), T); }
  }
  bags.forEach((b, i) => { const m = new THREE.Mesh(b.geo(), M); m.matrixAutoUpdate = false; scene.add(m); });
  { const B = new Bag(), e = EDGE, T = [0, 2, 0, 0], c = [.12, .13, .125]; for (const s of [-1, 1]) { B.box(s * e - .5, s * e + .5, -4, 1.1, -e, e, c, T); B.box(-e, e, -4, 1.1, s * e - .5, s * e + .5, c, T); solid(s * e - .5, s * e + .5, -4, 1.1, -e, e, { low: 1 }); solid(-e, e, -4, 1.1, s * e - .5, s * e + .5, { low: 1 }); } scene.add(new THREE.Mesh(B.geo(), M)); }
  // signs
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(signs.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(signs.u, 2)); g.setAttribute('d', new THREE.Float32BufferAttribute(signs.d, 1)); scene.add(new THREE.Mesh(g, mat('attribute float d;varying vec2 u;varying float vd;varying vec3 vW;void main(){u=uv;vd=d;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', 'varying vec2 u;varying float vd;varying vec3 vW;uniform sampler2D m;void main(){vec3 c=texture2D(m,u).rgb;float k=pw(vW.xz);float f=1.-.75*step(.985,h1(vec2(floor(t*9.),floor(vW.y*3.)+vd)));gl_FragColor=vec4(fog(c*mix(.08,1.9*f,k)+.012,vW),1.);}', { uniforms: { m: { value: signTex() } }, p: { side: THREE.DoubleSide } }))); }
  // ground, sky
  const gm = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400, 24, 24).rotateX(-PI / 2), groundMat()); scene.add(gm); const sky = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), skyMat()); sky.frustumCulled = false; sky.renderOrder = 5; scene.add(sky);
  // street lamps
  const lb = new Bag(); lb.add(cyl(.07, .11, 6.2, 0, 3.1, 0, 6), [.07, .1, .1]); lb.add(cyl(.18, .22, .6, 0, .3, 0, 8), [.07, .1, .1]); lb.box(-.05, .05, 6.1, 6.25, -.05, 1.5, [.07, .1, .1], [0, 2, 0, 0]); lb.box(-.17, .17, 6.3, 6.5, .9, 1.7, [.07, .1, .1], [0, 2, 0, 0]); lb.box(-.13, .13, 6.22, 6.32, .95, 1.65, [1, .66, .3], [0, 2, 3, 1]);
  const lamps = [], dm = new THREE.Object3D(); for (let k = -N; k <= N; k++) for (let s = -N * 4; s < N * 4; s++) for (const o of [-1, 1]) { const al = (s + .5) * 19, ac = k * P + o * 9.8; if (s % 4 === 0 || (s + 1) % 4 === 0) continue; lamps.push({ x: ac, z: al, a: -o * PI / 2 }, { x: al, z: ac, a: o > 0 ? PI : 0 }); }
  // the lamp shader lights every 19 m, so the crossings get theirs from wires overhead
  const lm = new THREE.InstancedMesh(lb.geo(), M, lamps.length); lm.frustumCulled = false; const setLamp = (i, fall = 0, dir = 0) => { const l = lamps[i]; dm.position.set(l.x, 0, l.z); dm.rotation.set(0, l.a, 0); dm.updateMatrix(); if (fall) { const m = new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(cos(dir), 0, -sin(dir)), fall); m.setPosition(l.x, 0, l.z); dm.matrix.premultiply(new THREE.Matrix4().makeTranslation(-l.x, 0, -l.z)).premultiply(m); } lm.setMatrixAt(i, dm.matrix); lm.instanceMatrix.needsUpdate = true; }; lamps.forEach((l, i) => { l.i = i; setLamp(i); }); scene.add(lm);
  { const p = [], g = new THREE.BufferGeometry(); for (let k = -N; k <= N; k++) for (let s = -N * 4; s < N * 4; s++) for (const o of [-7.4, 7.4]) { p.push(k * P + o, 6.3, (s + .5) * 19, (s + .5) * 19, 6.3, k * P + o); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const pt = new THREE.Points(g, mat('uniform vec4 pow4;varying float k;uniform float px;void main(){vec4 p=viewMatrix*vec4(position,1.);vec2 q=position.xz;k=(q.x<0.?(q.y<0.?pow4.x:pow4.z):(q.y<0.?pow4.y:pow4.w))*exp(p.z*.0035)*smoothstep(1.5,7.,-p.z);gl_Position=projectionMatrix*p;gl_PointSize=min(260.,px*4.6/-p.z);}', 'varying float k;void main(){vec2 u=gl_PointCoord*2.-1.;float r=dot(u,u);if(r>1.)discard;float a=pow(1.-r,3.);gl_FragColor=vec4(vec3(1.,.6,.26)*(a*.22+pow(a,9.)*1.6)*k,1.);}', { uniforms: { px: { value: 600 } }, p: { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } })); pt.frustumCulled = false; scene.add(pt); scene.userData.halo = pt; }
  // the lighthouse beam
  const bg = new THREE.CylinderGeometry(26, 2, 420, 20, 1, true).translate(0, 210, 0).rotateZ(-PI / 2), beam = new THREE.Mesh(bg, mat('varying float l;varying vec3 vN2,vV;void main(){l=position.x/420.;vec4 p=modelViewMatrix*vec4(position,1.);vN2=normalMatrix*normal;vV=-p.xyz;gl_Position=projectionMatrix*p;}', 'varying float l;varying vec3 vN2,vV;uniform float beamOn;void main(){float f=pow(abs(dot(normalize(vN2),normalize(vV))),2.5);gl_FragColor=vec4(vec3(1.,.82,.5)*f*.16*pow(1.-l,1.6)*beamOn,1.);}', { p: { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending } })); beam.position.set(TOWER.x, TOWER.lamp, TOWER.z); scene.add(beam);
  // rain that always falls round the camera
  const RN = 3600, rgeo = new THREE.BufferGeometry(), ra = new Float32Array(RN * 6), rb = new Float32Array(RN * 2); for (let i = 0; i < RN; i++) { const a = [R(), R(), R()]; ra.set([...a, ...a], i * 6); rb[i * 2 + 1] = 1; } rgeo.setAttribute('position', new THREE.BufferAttribute(ra, 3)); rgeo.setAttribute('e', new THREE.BufferAttribute(rb, 1));
  const rain = new THREE.LineSegments(rgeo, mat('attribute float e;uniform float t;uniform vec3 cp,cv;varying float a;void main(){vec3 s=vec3(34.,26.,34.);vec3 w=position*s;w.y-=t*(24.+position.x*7.);w.x+=t*2.5;w=mod(w-cp,s)-s*.5+cp;vec3 d=vec3(-.1,1.,0.)*.55+cv*.02;w+=d*e;float L=length(w-cp);a=(1.-e)*.8*smoothstep(17.,7.,L)*smoothstep(.6,2.,L)+.02;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', 'varying float a;void main(){gl_FragColor=vec4(vec3(.5,.62,.68)*a*(.3+flash*2.),1.);}', { uniforms: { cp: { value: new THREE.Vector3() }, cv: { value: new THREE.Vector3() } }, p: { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } })); rain.frustumCulled = false; scene.add(rain);

  /* ---------- what the game asks the city ---------- */
  function ray(o, d, m, skip) { // first wall along a line
    let best = m, hit = null, nx = 0, ny = 0, nz = 0; const ix = 1 / (d.x || 1e-9), iy = 1 / (d.y || 1e-9), iz = 1 / (d.z || 1e-9);
    for (const b of boxes) { if (skip && b[skip]) continue; let a = (b.x0 - o.x) * ix, c = (b.x1 - o.x) * ix, n = 0, t0 = min(a, c), t1 = max(a, c); a = (b.y0 - o.y) * iy; c = (b.y1 - o.y) * iy; let q = min(a, c); if (q > t0) { t0 = q; n = 1; } t1 = min(t1, max(a, c)); a = (b.z0 - o.z) * iz; c = (b.z1 - o.z) * iz; q = min(a, c); if (q > t0) { t0 = q; n = 2; } t1 = min(t1, max(a, c)); if (t0 > 0 && t0 <= t1 && t0 < best) { best = t0; hit = b; nx = n === 0 ? -Math.sign(d.x) : 0; ny = n === 1 ? -Math.sign(d.y) : 0; nz = n === 2 ? -Math.sign(d.z) : 0; } }
    if (d.y < 0) { const t = -o.y / d.y; if (t > 0 && t < best) { best = t; hit = { ground: 1 }; nx = nz = 0; ny = 1; } } return hit ? { t: best, b: hit, nx, ny, nz } : null;
  }
  function floorAt(x, z, y, r = .25) { let h = 0; for (const b of boxes) if (x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r && b.y1 <= y && b.y1 > h) h = b.y1; return h; }
  function push(p, r, y0, y1) { // move a circle out of every wall it touches between two heights
    let hit = null; for (const b of boxes) { if (y1 < b.y0 || y0 > b.y1 || p.x < b.x0 - r || p.x > b.x1 + r || p.z < b.z0 - r || p.z > b.z1 + r) continue; const a = p.x - b.x0 + r, c = b.x1 + r - p.x, d = p.z - b.z0 + r, e = b.z1 + r - p.z, m = min(a, c, d, e); hit = { b, x: 0, z: 0 }; if (m === a) { p.x -= a; hit.x = -1; } else if (m === c) { p.x += c; hit.x = 1; } else if (m === d) { p.z -= d; hit.z = -1; } else { p.z += e; hit.z = 1; } } return hit;
  }
  const last = new THREE.Vector3(), power = [0, 0, 0, 0], want = [0, 0, 0, 0]; let fl = 0, nextFl = 9; const C = {
    scene, boxes, roofs, lamps, setLamp, ray, floorAt, push, power, want, arenas, onThunder: null,
    light(i, on, now) { want[i] = on ? 1 : 0; if (now) power[i] = want[i]; },
    update(dt, t, cam, px) {
      U.t.value = t % 3600; for (let i = 0; i < 4; i++) { power[i] += max(-dt, min(dt, want[i] - power[i])) * .8; const f = power[i], flick = f > .02 && f < .98 ? (sin(t * 40) * sin(t * 23) > .1 ? 1 : .35) : 1; U.pow.value.setComponent(i, .2 + .8 * f * flick); }
      nextFl -= dt; if (nextFl < 0) { nextFl = 14 + Math.random() * 26; fl = 1; C.onThunder?.(); } fl = max(0, fl - dt * 1.5); U.flash.value = fl > 0 ? fl * fl * (sin(t * 55) > -.2 ? 1 : .2) * .75 : 0; const all = min(...power); U.beamOn.value = .25 + all * .9; beam.rotation.y = t * .35; scene.userData.halo.material.uniforms.px.value = px; rain.material.uniforms.cp.value.copy(cam.position); if (dt > 0) rain.material.uniforms.cv.value.lerp(last.subVectors(last, cam.position).divideScalar(-dt).clampLength(0, 70), .2); last.copy(cam.position);
    },
  }; return C;
}
