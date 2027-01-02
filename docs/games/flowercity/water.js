// Water: slow crossing waves, the sky and the far bank reflected in it, a soft path of sunlight. One calculation per dot, no extra pictures, and it goes calm with distance so it never sparkles.
import * as THREE from '../../vendor/three/three.module.min.js';
// The waves are worked out once: sixty waves of different lengths mostly going the way of the wind, added up into a picture that repeats.
// Red and green are the slope, blue the height, alpha the net of foam. The card smooths it with distance by itself, so it never sparkles
let WAVE = null; export function waves() { if (WAVE) return WAVE; const N = 256, H = new Float32Array(N * N), X = new Float32Array(N * N), Y = new Float32Array(N * N); let sd = 5; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, T = 6.2831853, sn = new Float32Array(N), cs = new Float32Array(N); for (let i = 0; i < N; i++) { sn[i] = Math.sin(i / N * T); cs[i] = Math.cos(i / N * T); }
  for (let k = 0; k < 60; k++) { const a = .6 + (R() + R() + R() - 1.5) * 1.5, f = 2 + 24 * R() ** 1.7, kx = Math.round(Math.cos(a) * f), ky = Math.round(Math.sin(a) * f), L = Math.hypot(kx, ky); if (!L) continue; const A = L ** -1.25, p = R() * N | 0; for (let y = 0; y < N; y++) for (let x = 0, q = (ky * y + p) % N; x < N; x++) { let n = (kx * x + q) % N; if (n < 0) n += N; const o = y * N + x; H[o] += A * sn[n]; X[o] += A * kx * cs[n]; Y[o] += A * ky * cs[n]; } }
  let m = 0, h = 0; for (let i = 0; i < N * N; i++) { m = Math.max(m, Math.abs(X[i]), Math.abs(Y[i])); h = Math.max(h, Math.abs(H[i])); } const C = 13, P = Array.from({ length: C * C }, () => [R(), R()]), D = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = y * N + x, u = x / N * C + H[o] / h * .35, v = y / N * C - H[o] / h * .3, cx = Math.floor(u), cy = Math.floor(v); let a = 9, b = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = P[(cy + j + C) % C * C + (cx + i + C) % C], d = Math.hypot(cx + i + q[0] - u, cy + j + q[1] - v); if (d < a) { b = a; a = d; } else if (d < b) b = d; } D[o * 4] = 127.5 + X[o] / m * 127; D[o * 4 + 1] = 127.5 + Y[o] / m * 127; D[o * 4 + 2] = 127.5 + H[o] / h * 127; D[o * 4 + 3] = 255 * Math.max(0, 1 - (b - a) * 4.2) ** 1.6; }
  WAVE = new THREE.DataTexture(D, N, N); WAVE.wrapS = WAVE.wrapT = THREE.RepeatWrapping; WAVE.generateMipmaps = true; WAVE.minFilter = THREE.LinearMipmapLinearFilter; WAVE.magFilter = THREE.LinearFilter; WAVE.anisotropy = 4; WAVE.needsUpdate = true; return WAVE; }
export const LAKE = `uniform sampler2D tWv;
float wh(vec2 p){p=fract(p*vec2(.1031,.1131));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
vec3 lake(vec2 p,vec3 V,float px,float t,vec3 sky,vec3 sun,float night,out vec3 body){
 float gust=.45+.9*wn(p*.021+t*.02);
 vec4 a=texture2D(tWv,p*.031+t*vec2(-.010,-.007)),b=texture2D(tWv,mat2(.8,.6,-.6,.8)*p*.083+t*vec2(-.021,-.012)),c=texture2D(tWv,mat2(.28,.96,-.96,.28)*p*.21+t*vec2(-.03,.028)),e=texture2D(tWv,mat2(.9,-.44,.44,.9)*p*.57+t*vec2(-.07,-.05));
 vec2 g=(a.xy-.5)*.34+mat2(.8,-.6,.6,.8)*(b.xy-.5)*.40+mat2(.28,-.96,.96,.28)*(c.xy-.5)*.34+(e.xy-.5)*.26;g*=gust;float h=(a.z+b.z)*.5;
 float lo=1.-clamp(V.y*2.2,0.,1.);g*=1.-.55*lo;vec3 N=normalize(vec3(-g.x,1.,-g.y)),R=reflect(-V,N);R.y=abs(R.y)+.01;
 float F=.022+.978*pow(1.-clamp(dot(N,V),0.,1.),5.);F*=1.-.25*lo;
 vec3 r=mix(sky*1.12+.03,sky*vec3(.42,.58,.86),smoothstep(.02,.7,R.y));float cl=wn(R.xz/(R.y+.22)*1.1+vec2(t*.01,3.))*.65+wn(R.xz/(R.y+.22)*2.7+9.)*.35;r=mix(r,mix(sky,vec3(1.),.55)*(1.-night*.8),smoothstep(.5,.72,cl)*.6);
 float az=R.x/(abs(R.z)+.2)*2.6+sign(R.z)*7.,tr=.05+.10*wn(vec2(az*2.3,p.x*.004))+.05*wn(vec2(az*9.,2.));r=mix(r,vec3(.055,.085,.045)*(.7+.6*wn(vec2(az*6.,R.y*30.)))*(1.-night*.85),(1.-smoothstep(tr*.75,tr*1.15,R.y))*.8);
 float s=max(dot(R,sun),0.);vec3 gl=vec3(1.,.88,.68)*(pow(s,60.)*.16+pow(s,420.)*2.4/(1.+px*3.))*(1.-night*.9);
 float up=max(0.,dot(normalize(vec2(sun.x,sun.z)+1e-4),-g))*2.;body=mix(vec3(.010,.040,.044),vec3(.022,.085,.078),smoothstep(.35,.7,h))*(.75+.5*wn(p*.013+5.));body+=vec3(.02,.11,.085)*up*smoothstep(.45,.75,h)*(1.-lo*.6);body*=1.-night*.6;
 float fo=e.a*smoothstep(.60,.74,h*.6+c.z*.4)*smoothstep(.85,1.25,gust);body+=vec3(.34,.40,.40)*fo*.55/(1.+px*9.)*(1.-night*.8);
 return r*F+gl;}
`;
// the sheet laid over ponds and rivers outside the first map
export function lakeMat(U) {
  const m = new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { uT: U.time, uS: U.sky, uSun: U.sun, uN: U.night, tWv: { value: waves() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vL;varying vec3 vP0;').replace('#include <project_vertex>', '#include <project_vertex>\nvL=position.xz;vP0=-mvPosition.xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vL;varying vec3 vP0;uniform float uT,uN;uniform vec3 uS,uSun;' + LAKE).replace('#include <color_fragment>', '#include <color_fragment>\n{vec3 V=normalize((vec4(vP0,0.)*viewMatrix).xyz),b;float px=max(length(dFdx(vL)),length(dFdy(vL)));vec3 r=lake(vL,V,px,uT,uS,uSun,uN,b);diffuseColor=vec4(b*(1.1-uN*.85)+r,.97);}'); };
  return m;
}
// Spray: water that is thrown up. Each dot on screen is a picture of a whole burst of drops, stretched the way it is flying, so a few hundred of them look like thousands.
let SPLAT = null; function splat() { if (SPLAT) return SPLAT; const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); let sd = 11; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (let k = 0; k < 4; k++) { const ox = (k % 2) * 256 + 128, oy = (k >> 1) * 256 + 128; const f = g.createRadialGradient(ox, oy, 0, ox, oy, 100); f.addColorStop(0, `rgba(255,255,255,${[.34, .24, .16, .3][k]})`); f.addColorStop(.55, 'rgba(255,255,255,.1)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(ox - 128, oy - 128, 256, 256);
    for (let i = 0; i < 260; i++) { const a = R() * 6.283, q = R() ** .62 * 108, r = (.9 + R() ** 5 * 8) * (1 - q / 190), x = ox + Math.cos(a) * q, y = oy + Math.sin(a) * q; g.fillStyle = `rgba(255,255,255,${(.35 + R() * .65) * (1 - q / 135)})`; g.beginPath(); g.ellipse(x, y, r, r * (1 + R() * 1.6), 0, 0, 7); g.fill(); } }
  SPLAT = new THREE.CanvasTexture(c); SPLAT.generateMipmaps = true; SPLAT.minFilter = THREE.LinearMipmapLinearFilter; return SPLAT; }
const LACE = `float wh(vec2 p){p=fract(p*vec2(.1031,.1131));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
float lace(vec2 p){p+=vec2(wn(p*1.3),wn(p*1.3+9.))*.9;float a=1.-abs(2.*wn(p*2.1)-1.),b=1.-abs(2.*wn(p*4.7+3.)-1.);return pow(a,5.)*.75+pow(b,7.)*.6;}`;
// one jet: o.h how high it goes, o.w how wide it falls, o.n how many bursts
export function makeJet(U, o) {
  const n = o.n, A = new Float32Array(n * 4); for (let i = 0; i < n; i++) { A[i * 4] = (i * .61803) % 1; A[i * 4 + 1] = (i * .75488) % 1; A[i * 4 + 2] = (i * .56984) % 1; A[i * 4 + 3] = i % 11 === 0 ? 2 : i % 5 < 3 ? 0 : 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aD', new THREE.BufferAttribute(A, 4)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, o.h * .5, 0), o.h + o.w);
  const u = { uT: U.time, uS: U.sky, uN: U.night, uP: { value: 600 }, uA: { value: 1.6 }, uK: { value: 1 }, uHW: { value: new THREE.Vector3(o.h, o.w, o.s || 1) }, tS: { value: splat() } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u,
    vertexShader: `attribute vec4 aD;uniform float uT,uP,uA,uK;uniform vec3 uHW;varying float vA,vW,vL;varying vec2 vD;
vec3 at(float t,float v,float r,float a){float y=v*t-4.9*t*t;return vec3(cos(a)*r*t,max(y,.02),sin(a)*r*t);}
void main(){float H=uHW.x*uK,core=aD.w<.5?1.:0.,mist=step(1.5,aD.w),hh=H*(core>.5?.78+.26*aD.z:.35+.75*aD.z),v=sqrt(19.6*max(hh,.05)),T=v/4.9*.985,c=uT/T+aD.x,t=fract(c)*T,id=floor(c),a=aD.y*6.283+id*2.4;
float r=uHW.y*(core>.5?.05+.2*fract(aD.y*7.+id*.37):.18+.55*fract(aD.y*5.+id*.61));vec3 p=at(t,v,r,a),q=at(t+.03,v,r,a);if(mist>.5){p.y=H*(.15+.7*fract(aD.x*3.+uT*.07));p.xz*=1.5;p.x+=sin(uT*.6+aD.y*9.)*.3;q=p+vec3(0,.01,0);}
vec4 e=modelViewMatrix*vec4(p,1.),b=projectionMatrix*modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*e;vec2 d=(b.xy/b.w-gl_Position.xy/gl_Position.w)*vec2(uA,1.);float sp=abs(v-9.8*t);vD=length(d)>1e-5?normalize(d):vec2(0.,1.);vL=mist>.5?1.:1.+min(1.6,sp*.2);
float k=t/T,s=uHW.z*(mist>.5?1.5:core>.5?.2+.62*k:.16+.5*k)*(.75+.5*aD.z)*vL;gl_PointSize=clamp(s*uP/-e.z,1.,210.);
vA=(mist>.5?.13:core>.5?mix(.95,.5,k):.62)*smoothstep(0.,.05,k)*smoothstep(0.,.1,1.-k)*smoothstep(.5,1.6,-e.z)*clamp(150./-e.z-.5,0.,1.);if(mist>.5)vA=.13*smoothstep(.8,3.,-e.z);vW=floor(fract(aD.y*13.+id*.41)*4.);}`,
    fragmentShader: `uniform sampler2D tS;uniform vec3 uS;uniform float uN;varying float vA,vW,vL;varying vec2 vD;void main(){vec2 p=gl_PointCoord-.5;p.y=-p.y;p=vec2(p.x*vD.y-p.y*vD.x,dot(p,vD));p.x*=vL;if(max(abs(p.x),abs(p.y))>.49)discard;vec2 c=vec2(mod(vW,2.),floor(vW*.5));float a=texture2D(tS,(c+p*.96+.5)*.5).a*vA;if(a<.012)discard;vec3 k=mix(uS*vec3(.8,.92,1.),vec3(1.),.45+.5*a)*(1.-uN*.6);gl_FragColor=vec4(k,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const P = new THREE.Points(g, m); P.renderOrder = 7; P.onBeforeRender = (r, s, c) => { const v = r.getRenderTarget(), e = c.projectionMatrix.elements; u.uP.value = (v ? v.height : r.domElement.height) * e[5] * .5; u.uA.value = e[5] / e[0]; }; P.u = u; return P;
}
// what is on the ground under it: clear water running outwards, rings, and the thin white net that foam makes
export function makeSplash(U, size, deep) {
  const u = { uT: U.time, uS: U.sky, uN: U.night, uG: { value: 1 }, uD: { value: deep ? 1 : 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(size * 2, size * 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: u,
    vertexShader: 'varying vec2 vU;varying vec3 vE;void main(){vU=position.xz;vec4 e=modelViewMatrix*vec4(position,1.);vE=(vec4(e.xyz,0.)*viewMatrix).xyz;gl_Position=projectionMatrix*e;}',
    fragmentShader: `varying vec2 vU;varying vec3 vE;uniform float uT,uN,uG,uD;uniform vec3 uS;${LACE}
void main(){float r=length(vU),R=${size.toFixed(2)}*uG*(.72+.28*wn(vU*.7+4.)),edge=1.-smoothstep(R*.8,R,r);if(edge<.01)discard;vec2 d=vU/max(r,.01);float e=.05,w1=wn(vU*3.-d*uT*3.2),w2=wn((vU+vec2(e,0.))*3.-d*uT*3.2),w3=wn((vU+vec2(0.,e))*3.-d*uT*3.2);float ring=sin(r*9.-uT*11.)*.12*exp(-r*.7);vec3 N=normalize(vec3((w1-w2)*2.+d.x*ring,1.,(w1-w3)*2.+d.y*ring)),V=normalize(-vE);float F=.05+.8*pow(1.-max(dot(N,V),0.),3.);
float f=lace(vU*1.1-d*uT*.55)*smoothstep(R*1.05,R*.25,r);f+=smoothstep(.9,.1,r)*.7*wn(vU*9.-d*uT*5.);f=clamp(f,0.,1.);vec3 c=mix(vec3(.05,.07,.075),uS,F);c=mix(c,mix(uS,vec3(1.),.75),f);float a=edge*mix(mix(.42,.9,F),.85,f);if(uD>.5)a=edge*(f*.8+F*.25);gl_FragColor=vec4(c*(1.-uN*.6),a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); m.renderOrder = 6; return m;
}
export function makeFountain(scene, U, jets) { const G = new THREE.Group(); for (const [x, z, h] of jets) { const j = makeJet(U, { n: 260, h: h * 1.25, w: 1.1, s: .62 }), f = makeSplash(U, 1.5, 1); j.position.set(x, .03, z); f.position.set(x, .05, z); G.add(j, f); } scene.add(G); return G; }
export const JETS = [[163.6, 1095.2, 1.5], [160.6, 1094.6, 1.25], [165.6, 1092.4, 1.7]];
