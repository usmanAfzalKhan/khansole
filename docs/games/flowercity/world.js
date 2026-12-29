// Flower City's streets, houses, plazas and parks, built from real map data (© OpenStreetMap contributors, ODbL).
import * as THREE from 'three';

const { PI, sin, cos, abs, min, max, hypot, floor, round, ceil, atan2, sqrt } = Math;
export const U = { night: { value: 0 }, time: { value: 0 }, sky: { value: new THREE.Color('#9cc4e6') } };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const hash = n => { const s = sin(n * 127.1 + 11.7) * 43758.5453; return s - floor(s); };
export function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const dec = e => { const o = []; let x = 0, z = 0; for (let i = 0; i < e.length; i += 2) { x += e[i]; z += e[i + 1]; o.push([x / 10, z / 10]); } return o; };
export function pip(x, z, g) { let c = false; for (let i = 0, j = g.length - 1; i < g.length; j = i++) if ((g[i][1] > z) !== (g[j][1] > z) && x < (g[j][0] - g[i][0]) * (z - g[i][1]) / (g[j][1] - g[i][1]) + g[i][0]) c = !c; return c; }
const area = g => { let s = 0; for (let i = 0; i < g.length; i++) { const a = g[i], b = g[(i + 1) % g.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
const mid = g => { let x = 0, z = 0; for (const p of g) { x += p[0]; z += p[1]; } return [x / g.length, z / g.length]; };

// A simple square grid for "what is near here?"
export class Grid {
  constructor(s) { this.s = s; this.m = new Map(); }
  k(i, j) { return (i + 2000) * 5000 + j + 2000; }
  add(x0, z0, x1, z1, o) { const s = this.s; for (let i = floor(min(x0, x1) / s); i <= floor(max(x0, x1) / s); i++) for (let j = floor(min(z0, z1) / s); j <= floor(max(z0, z1) / s); j++) { const k = this.k(i, j); let l = this.m.get(k); if (!l) this.m.set(k, l = []); l.push(o); } }
  near(x, z, r, f) { const s = this.s; for (let i = floor((x - r) / s); i <= floor((x + r) / s); i++) for (let j = floor((z - r) / s); j <= floor((z + r) / s); j++) { const l = this.m.get(this.k(i, j)); if (l) for (const o of l) f(o); } }
}
export function segDist(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz, t = l ? clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l, 0, 1) : 0, px = a[0] + dx * t, pz = a[1] + dz * t; return [hypot(x - px, z - pz), px, pz, t]; }

/* ---------- flat ground: painted in layers, back to front ---------- */
class Flat {
  constructor() { this.p = []; this.c = []; }
  tri(a, b, c, r, g, bl, k) { const s = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]); if (s < 0) { const t = b; b = c; c = t; } for (const q of [a, b, c]) { this.p.push(q[0], 0, q[1]); this.c.push(r, g, bl, k); } }
  quad(a, b, c, d, C) { this.tri(a, b, c, ...C); this.tri(a, c, d, ...C); }
  disc(x, z, r, C, n = 10) { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI; this.tri([x, z], [x + cos(a) * r, z + sin(a) * r], [x + cos(b) * r, z + sin(b) * r], ...C); } }
  line(P, w, C, caps = true) { const h = w / 2; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < .01) continue; const nx = (b[1] - a[1]) / l * h, nz = -(b[0] - a[0]) / l * h; this.quad([a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz], C); if (caps || i) this.disc(a[0], a[1], h, C, w > 5 ? 12 : 6); } if (caps) { const e = P[P.length - 1]; this.disc(e[0], e[1], h, C, w > 5 ? 12 : 6); } }
  poly(g, C) { for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(g.map(p => new THREE.Vector2(p[0], p[1])), [])) this.tri(g[a], g[b], g[c], ...C); }
  // cut into tiles so only the ground in view is drawn; very big pieces share one mesh
  tiles(mat, order, reach, T = 380) { const B = new Map(), p = this.p, c = this.c, out = []; for (let i = 0; i < p.length; i += 9) { const x0 = min(p[i], p[i + 3], p[i + 6]), x1 = max(p[i], p[i + 3], p[i + 6]), z0 = min(p[i + 2], p[i + 5], p[i + 8]), z1 = max(p[i + 2], p[i + 5], p[i + 8]), k = x1 - x0 > T || z1 - z0 > T ? 'big' : floor((x0 + x1) / 2 / T) + ',' + floor((z0 + z1) / 2 / T); let b = B.get(k); if (!b) B.set(k, b = { p: [], c: [] }); for (let j = 0; j < 9; j++) b.p.push(p[i + j]); const q = i / 3 * 4; for (let j = 0; j < 12; j++) b.c.push(c[q + j]); }
    for (const [k, b] of B) { const g = new THREE.BufferGeometry(), n = b.p.length / 3, N = new Int8Array(n * 3); for (let i = 1; i < N.length; i += 3) N[i] = 127; g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3, true)); g.setAttribute('aC', new THREE.Float32BufferAttribute(b.c, 4)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.renderOrder = order - (k === 'big' ? .5 : 0); m.receiveShadow = true; m.userData.reach = k === 'big' ? 1e9 : reach; out.push(m); } this.p = this.c = null; return out; }
}
const col = (h, k = 0) => { const c = new THREE.Color(h); return [c.r, c.g, c.b, k]; };
const GR = col('#5d6b41', 1), LAWN = col('#637546', 1), ASPH = col('#55565a', 2), ROAD = col('#4c4e52', 2), CONC = col('#b9b3a6', 3), CURB = col('#c4bfb3', 3), WHITE = col('#e8e6dd', 4), YEL = col('#d9a72c', 4), WATER = col('#3f6f86', 5), DRIVE = col('#66666a', 2);
const NOISE = `
float hh(float n){return fract(sin(n*12.9898)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
function groundMat() {
  const m = new THREE.MeshLambertMaterial({ depthWrite: false, depthTest: false });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uN: U.night, uT: U.time, uS: U.sky });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aC;varying vec4 vC;varying vec2 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=aC;vG=position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vC;varying vec2 vG;uniform float uN,uT;uniform vec3 uS;' + NOISE).replace('#include <color_fragment>', `
      vec3 k=vC.rgb;float px=fwidth(vG.x)+fwidth(vG.y),nr=clamp(1.-px*1.6,0.,1.);
      if(vC.a<1.5){float a=ns(vG*.045),b=ns(vG*.6),c=ns(vG*vec2(7.,6.));k*=.78+.34*a+.16*b*max(nr,.3);k=mix(k,k*vec3(1.25,1.12,.7),smoothstep(.55,.95,a)*.5);k*=1.+(c-.5)*.5*nr;}
      else if(vC.a<2.5){float a=ns(vG*.22),c=ns(vG*9.);k*=.9+.18*a+(c-.5)*.22*nr;float cr=abs(ns(vG*.7+ns(vG*.3)*3.)-.5);k*=1.-.22*(1.-smoothstep(0.,.02+px*.05,cr))*step(.62,ns(vG*.05))*nr;}
      else if(vC.a<3.5){k*=.9+.14*ns(vG*.8)+.06*(ns(vG*11.)-.5)*nr;}
      else if(vC.a<4.5){k*=.8+.3*ns(vG*2.3);}
      else if(vC.a<5.5){float w=ns(vG*.35+uT*.25)+ns(vG*.9-uT*.3)*.5;k=mix(k,uS,.25+.28*w);}
      else if(vC.a<6.5){float w=ns(vG*3.);k*=.85+.3*w*nr+.1*ns(vG*.2);}
      diffuseColor.rgb=k;`);
  };
  return m;
}

/* ---------- walls and roofs: one material draws brick, windows, garages and shopfronts ---------- */
function wallMat() {
  const m = new THREE.MeshLambertMaterial();
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uN: U.night, uS: U.sky });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aW,aS;varying vec4 vW,vS;varying vec2 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=aW;vS=aS;vR=position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vW,vS;varying vec2 vR;uniform float uN;uniform vec3 uS;${NOISE}
vec3 K,EM,TR;float PX;
void win(vec2 p,vec2 c,vec2 h,float id){vec2 d=abs(p-c)-h;float m=max(d.x,d.y),f=1.-smoothstep(-PX,PX,m-.1),g=1.-smoothstep(-PX,PX,m);K=mix(K,TR,f);float up=clamp((p.y-c.y)/h.y*.5+.5,0.,1.);vec3 q=mix(vec3(.035,.045,.055),uS*.5,.25+.45*up*hh(id+3.));float bl=step(hh(id+7.),.45)*step(.55,up);q=mix(q,vec3(.62,.58,.5),bl*.7);float mu=1.-smoothstep(.02,.025+PX,abs(p.x-c.x));q=mix(q,TR,mu*step(.55,h.x));K=mix(K,q,g);EM+=g*(1.-mu*.8)*step(hh(id),.5)*uN*mix(vec3(1.,.62,.27),vec3(1.,.8,.52),hh(id+1.))*(.5+.35*up);}
void brick(vec3 a,float sc){vec2 b=vW.xy/vec2(.23,.078)/sc;float r=floor(b.y);b.x+=mod(r,2.)*.5;float nr=clamp(1.5-PX*22./sc,0.,1.);vec2 f=fract(b);float mo=max(step(f.y,.13),step(f.x,.05));K=a*(1.+(h2(floor(b))-.5)*.34*nr)*(.93+.12*ns(vW.xy*.6+vS.x*9.));K=mix(K,a*.55+vec3(.24,.23,.21),mo*nr*.5);K=mix(K,mix(K,a*.55+vec3(.24,.23,.21),.13),1.-nr);}
vec3 bc(float s){float i=floor(s*7.);return i<1.?vec3(.30,.13,.09):i<2.?vec3(.36,.17,.11):i<3.?vec3(.25,.15,.115):i<4.?vec3(.44,.30,.20):i<5.?vec3(.33,.21,.155):i<6.?vec3(.40,.22,.145):vec3(.36,.30,.25);}`).replace('#include <color_fragment>', `
  vec2 p=vW.xy;float L=vW.z,cd=vW.w,sd=vS.x,H=vS.y,n=max(vS.z,1.);PX=(fwidth(p.x)+fwidth(p.y))*.6+.001;K=vec3(.6);EM=vec3(0.);TR=hh(sd*31.)<.75?vec3(.8,.79,.75):vec3(.2,.18,.17);
  if(cd<2.5){ // house walls: 0 side, 1 main front, 2 back
    vec3 b=bc(fract(sd*5.3));brick(b,1.);float st=floor(H/2.7+.1);
    float ul=L/n,ui=floor(p.x/ul),x=p.x-ui*ul,id=sd*97.+ui*7.;if(fract(sd*13.7+ui*.5)>.5)x=ul-x;vec2 q=vec2(x,p.y);
    if(cd>.5&&cd<1.5&&ul>4.6){
      float gw=ul>8.2?4.7:2.6,gc=.75+gw*.5,dc=gw+.75+(ul-gw-.75)*.5;
      if(hh(sd*3.)<.45&&p.y<2.95){float s2=ns(p*vec2(2.6,5.));K=mix(vec3(.42,.39,.34),vec3(.56,.52,.45),s2)*(.85+.3*h2(floor(p*vec2(2.2,4.5))));}
      vec2 d=abs(q-vec2(gc,1.12))-vec2(gw*.5,1.12);float g=max(d.x,d.y);K=mix(K,TR,1.-smoothstep(-PX,PX,g-.12));
      if(g<0.){vec3 gd=hh(sd*17.)<.6?vec3(.78,.77,.73):hh(sd*19.)<.5?vec3(.28,.2,.15):vec3(.42,.38,.33);vec2 c=vec2(fract((x-gc)/1.17+.5),fract(p.y/.56));float e=max(abs(c.x-.5)-.42,abs(c.y-.5)-.36);K=gd*(e>0.?.8:1.);if(p.y>1.74&&e<-.03)K=mix(vec3(.06,.07,.08),uS*.4,.35);}
      vec2 e=abs(q-vec2(dc,1.18))-vec2(.5,1.08);float o=max(e.x,e.y);K=mix(K,TR,1.-smoothstep(-PX,PX,o-.16));if(o<0.){K=hh(sd*23.)<.35?vec3(.32,.05,.05):hh(sd*29.)<.5?vec3(.06,.1,.16):vec3(.13,.09,.07);if(p.y>1.55&&abs(q.x-dc)<.3)K=mix(vec3(.1),uS*.5,.5);}
      float lp=length((q-vec2(dc+.85,1.9))*vec2(1.,.8));EM+=vec3(1.,.66,.3)*uN*(.9*step(lp,.11)+.35*exp(-lp*lp*1.6));
      for(float f=1.;f<st;f++){float y=f*2.75+1.5;win(q,vec2(gc,y),vec2(min(gw*.36,1.15),.72),id+f*3.);if(ul-gw>2.6)win(q,vec2(dc,y),vec2(.62,.72),id+f*5.);}
    }else if(cd>1.5){
      float m=max(floor(ul/3.1),1.),w=ul/m,i=floor(x/w);vec2 r=vec2(x-i*w,p.y);
      for(float f=0.;f<st;f++)win(r,vec2(w*.5,f*2.75+(f<.5&&i<.5?1.1:1.5)),f<.5&&i<.5?vec2(.95,1.05):vec2(.6,.66),id+i*11.+f*3.);
    }else if(L>4.){float m=max(floor(L/5.),1.),w=L/m,i=floor(p.x/w);vec2 r=vec2(p.x-i*w,p.y);for(float f=0.;f<st;f++)if(hh(id+i*3.+f*9.)<.55)win(r,vec2(w*.5,f*2.75+1.6),vec2(.42,.55),id+i*11.+f*3.);}
    K=mix(K,TR*.92,step(H-.22,p.y));K=mix(vec3(.42,.41,.39),K,smoothstep(.2,.2+PX,p.y));
  }else if(cd<3.5){ // shingles
    float r=floor(p.y/.16),nr=clamp(1.3-PX*4.,0.,1.);vec3 a=hh(sd*7.)<.5?vec3(.17,.155,.145):hh(sd*11.)<.5?vec3(.23,.19,.16):vec3(.2,.2,.21);
    K=a*(1.+(h2(vec2(floor(p.x/.32+mod(r,2.)*.5),r))-.5)*.5*nr)*(.9+.2*ns(vR*.4));K*=1.-.3*step(fract(p.y/.16),.12)*nr;
  }else if(cd<4.5){ // shopfront
    vec3 a=vS.w>0.?vec3(.62,.58,.5):mix(vec3(.5,.45,.38),vec3(.38,.24,.18),step(.5,hh(sd*3.)));brick(a,1.6);
    if(p.y<3.1){float w=1.55,i=floor(p.x/w),x=p.x-i*w;vec2 d=abs(vec2(x-w*.5,p.y-1.62))-vec2(w*.5-.05,1.4);float g=max(d.x,d.y);float pil=step(fract(p.x/7.75),.075);if(pil<.5){K=mix(vec3(.12,.12,.13),vec3(.5),step(.5,hh(sd*5.))*.5);if(g<0.){float in_=ns(vec2(p.x*1.4,p.y*2.2)+sd*50.);vec3 q=mix(vec3(.07,.075,.08),vec3(.3,.25,.19),in_*step(p.y,1.9)*.8);K=mix(q,uS*.6,.28+.12*sin(p.x*.6+p.y));EM+=vec3(1.,.83,.58)*(.12+uN*.62)*(.55+.6*in_);}if(mod(i,4.)<.5&&abs(x-w*.5)>w*.5-.1&&p.y<2.3)K=vec3(.6);}}
    else if(p.y<3.35)K=vec3(.16);else if(p.y<4.75){K=mix(vec3(.66,.63,.57),vec3(.3,.29,.28),step(.5,hh(sd*9.)))*(.94+.08*ns(p*2.));EM+=vec3(1.,.8,.5)*uN*.1;}
    K=mix(K,vec3(.24),step(H-.18,p.y));
  }else if(cd<5.5){ // school
    brick(mix(vec3(.45,.29,.2),vec3(.52,.42,.31),step(.5,hh(sd*3.))),1.2);float fl=3.7,st=max(floor(H/fl),1.);float m=max(floor(L/4.),1.),w=L/m,i=floor(p.x/w);if(L>5.&&p.y<st*fl){float f=floor(p.y/fl);win(vec2(p.x-i*w,p.y-f*fl),vec2(w*.5,2.),vec2(w*.36,.85),sd*50.+i+f*31.);}K=mix(K,vec3(.6,.57,.5),step(abs(p.y-st*fl+.1),.14)+step(H-.25,p.y));
  }else if(cd<6.5){ // apartments
    float fl=3.05,f=floor(p.y/fl),m=max(floor(L/3.8),1.),w=L/m,i=floor(p.x/w);vec2 r=vec2(p.x-i*w,p.y-f*fl);brick(mix(vec3(.5,.42,.34),vec3(.4,.25,.18),step(fract(i*.5+sd),.49)),1.2);if(L>5.&&p.y<H-1.){win(r,vec2(w*.5,1.55),vec2(w*.32,.95),sd*50.+i+f*31.);if(mod(i,2.)<.5&&f>.5&&r.y<1.05)K=mix(vec3(.7),uS*.6,.5)*(step(r.y,.12)*.4+.6);}
  }else if(cd<7.5){ // plain walls with a few doors
    brick(vec3(.52,.48,.41),2.6);float w=9.,x=mod(p.x+3.,w);if(L>8.&&abs(x-4.5)<.55&&p.y<2.2)K=vec3(.3,.31,.33);K=mix(K,vec3(.36,.33,.3),step(p.y,1.)*.5);K=mix(K,vec3(.24),step(H-.18,p.y));
  }else if(cd<8.5){ // wooden fence
    float i=floor(p.x/.145);K=mix(vec3(.36,.27,.19),vec3(.45,.36,.27),hh(i+sd*90.))*(.8+.35*ns(vec2(p.x*22.,p.y*1.3)));K*=1.-.45*step(fract(p.x/.145),.09)*clamp(1.5-PX*9.,0.,1.);K*=.75+.25*smoothstep(0.,.5,p.y);
  }else if(cd<9.5){K=vec3(.46,.46,.45)*(.85+.25*ns(vR*.5))*(.95+.1*ns(vR*4.)); // flat roof
  }else if(cd<10.5){K=vec3(.8,.8,.78);EM+=vec3(1.,.96,.85)*uN*step(9.5,cd)*vS.w; // canopy
  }else{vec3 b=bc(fract(sd*5.3));K=hh(sd*41.)<.5?vec3(.6,.57,.5)*(1.-.12*step(fract(p.y/.14),.14)):b;} // gables
  diffuseColor.rgb=K;`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=EM;');
  };
  return m;
}
class Walls {
  constructor() { this.p = []; this.n = []; this.w = []; this.s = []; }
  v(x, y, z, nx, ny, nz, u, v, L, c, S) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.w.push(u, v, L, c); this.s.push(...S); }
  // a wall from a to b (outline runs so that outside is on the (dz,-dx) side)
  wall(a, b, y0, y1, c, S, both) { const dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz); if (l < .05) return; const f = (nx, nz, o) => { for (const [q, y, u] of o) this.v(q[0], y, q[1], nx, 0, nz, u, y - (c === 11 ? 0 : 0), l, c, S); }; const A = [a, y0, 0], B = [b, y0, l], D = [b, y1, l], E = [a, y1, 0]; f(dz / l, -dx / l, [B, A, E, B, E, D]); if (both) f(-dz / l, dx / l, [A, B, D, A, D, E]); }
  // any flat face given in 3d, with its own running texture
  face(P, c, S, down) { const [a, b, d] = P, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const flip = down ? ny > 0 : c === 3 || c === 9 || c === 10 ? ny < 0 : false; if (flip) { nx = -nx; ny = -ny; nz = -nz; } const ul = hypot(ux, uz) || 1, tx = ux / ul, tz = uz / ul, sl = max(hypot(nx, nz), .35); for (let i = 1; i + 1 < P.length; i++) for (const q of flip ? [P[0], P[i + 1], P[i]] : [P[0], P[i], P[i + 1]]) this.v(q[0], q[1], q[2], nx, ny, nz, (q[0] - a[0]) * tx + (q[2] - a[2]) * tz + 50, c === 3 ? q[1] / sl : q[1], ul, c, S); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(this.w, 4)); g.setAttribute('aS', new THREE.Float32BufferAttribute(this.s, 4)); return g; }
}
// smallest box around an outline: centre, long axis, half sizes
function obb(g) { let best; for (let i = 0; i < g.length; i++) { const a = g[i], b = g[(i + 1) % g.length], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < .8) continue; const x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const p of g) { const u = p[0] * x + p[1] * z, v = -p[0] * z + p[1] * x; u0 = min(u0, u); u1 = max(u1, u); v0 = min(v0, v); v1 = max(v1, v); } const A = (u1 - u0) * (v1 - v0); if (!best || A < best.A) { const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2; best = { A, x, z, cx: cu * x - cv * z, cz: cu * z + cv * x, hu: (u1 - u0) / 2, hv: (v1 - v0) / 2 }; } } if (best && best.hv > best.hu) { const t = best.hu; best.hu = best.hv; best.hv = t; const x = best.x; best.x = -best.z; best.z = x; } return best; }

const paint = (g, r, gg, b, e = 0) => { const n = g.attributes.position.count, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([r, gg, b, e], i * 4); g.setAttribute('aC', new THREE.BufferAttribute(a, 4)); return g; };
export function merge(list) { let n = 0; list = list.map(g => g.index ? g.toNonIndexed() : g); for (const g of list) n += g.attributes.position.count; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 4); let o = 0; for (const g of list) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.set(g.attributes.aC.array, o * 4); o += g.attributes.position.count; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aC', new THREE.BufferAttribute(C, 4)); return g; }
export const piece = (g, hex, e = 0) => { const c = new THREE.Color(hex); return paint(g, c.r, c.g, c.b, e); };
// plain coloured things: rgb + glow at night (alpha), with leaf wobble when asked
export function propMat(leaf) { const m = new THREE.MeshLambertMaterial(); m.customProgramCacheKey = () => leaf ? 'leaf' : 'prop'; m.onBeforeCompile = s => { Object.assign(s.uniforms, { uN: U.night, uT: U.time }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aC;varying vec4 vC;varying vec3 vP;uniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvC=aC;vP=position;${leaf ? '\n#ifdef USE_INSTANCING\nvec3 ip=instanceMatrix[3].xyz;float hs=fract(sin(ip.x*1.7+ip.z*2.3)*431.);if(aC.a>.5){vC.rgb*=mix(vec3(.72,.86,.6),vec3(1.25,1.08,.9),hs);transformed.xz+=sin(uT*1.3+ip.x+position.y*.8)*.05*max(position.y-1.5,0.);}\n#endif' : ''}`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vC;varying vec3 vP;uniform float uN;' + NOISE).replace('#include <color_fragment>', `diffuseColor.rgb=vC.rgb${leaf ? '*(vC.a>.5?.62+.62*ns(vP.xz*3.1+vP.y*2.7)*(.6+.09*vP.y):1.)' : ''};`).replace('#include <emissivemap_fragment>', leaf ? '' : 'totalEmissiveRadiance+=vC.rgb*vC.a*uN;'); }; return m; }

export const ROADW = [0, 0, 0, 0, 0, 0, 0, 0, 0];
const roadW = (c, l, o) => c <= 2 ? (l || (o ? 2 : c === 2 ? 2 : 4)) * 3.45 + (c === 2 ? 2 : 1.2) : c === 3 ? max(8.2, (l || 2) * 3.4) : c === 4 ? 5.5 : c === 5 ? 6.6 : c === 6 ? 6.2 : c === 7 ? 5 : 3.6;

export function buildWorld(d, step) {
  const scene = new THREE.Scene(), R = rng(7), H = 2.75;
  const segs = new Grid(20), posts = new Grid(20), roadG = new Grid(40), bG = new Grid(40);
  const gmat = groundMat(), wmat = wallMat(), pmat = propMat(false), lmat = propMat(true);

  /* roads and their graph */
  const edges = [], nodes = [], nk = new Map(), use = new Map();
  const roads = d.roads.map(([c, l, o, n, e]) => ({ c, l, o, n, name: n < 0 ? '' : d.names[n], p: dec(e), w: roadW(c, l, o) }));
  const key = p => round(p[0] * 10) * 100000 + round(p[1] * 10);
  for (const r of roads) if (r.c < 8) r.p.forEach((p, i) => { const k = key(p); use.set(k, (use.get(k) || 0) + (i && i < r.p.length - 1 ? 2 : 1)); });
  const node = p => { const k = key(p); let n = nk.get(k); if (!n) { nk.set(k, n = { i: nodes.length, x: p[0], z: p[1], out: [], sig: null }); nodes.push(n); } return n; };
  for (const r of roads) {
    for (let i = 0; i + 1 < r.p.length; i++) { const a = r.p[i], b = r.p[i + 1]; roadG.add(min(a[0], b[0]) - 6, min(a[1], b[1]) - 6, max(a[0], b[0]) + 6, max(a[1], b[1]) + 6, { a, b, r }); }
    if (r.c >= 8) continue;
    let s = 0; for (let i = 1; i < r.p.length; i++) if (i === r.p.length - 1 || use.get(key(r.p[i])) > 2) { const p = r.p.slice(s, i + 1), cum = [0]; for (let j = 1; j < p.length; j++) cum.push(cum[j - 1] + hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1])); s = i; if (cum[cum.length - 1] < .2) continue; const e = { i: edges.length, r, p, cum, len: cum[cum.length - 1], a: node(p[0]), b: node(p[p.length - 1]) }; edges.push(e); e.a.out.push({ e, d: 1 }); if (!r.o) e.b.out.push({ e, d: -1 }); }
  }
  const nearRoad = (x, z, R0 = 60, f) => { let b = null, bd = R0; roadG.near(x, z, R0, o => { if (f && !f(o.r)) return; const q = segDist(x, z, o.a, o.b); if (q[0] < bd) { bd = q[0]; b = { d: q[0], x: q[1], z: q[2], r: o.r, a: o.a, b: o.b }; } }); return b; };
  const offRoad = (x, z, m = 1) => { let ok = true; roadG.near(x, z, 14, o => { if (ok && segDist(x, z, o.a, o.b)[0] < o.r.w / 2 + m) ok = false; }); return ok; };

  /* areas */
  const areas = d.areas.map(([k, n, s, e]) => { const p = dec(e); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of p) { x0 = min(x0, q[0]); x1 = max(x1, q[0]); z0 = min(z0, q[1]); z1 = max(z1, q[1]); } return { k, name: n < 0 ? '' : d.names[n], sport: s, p, x0, x1, z0, z1, A: abs(area(p)), c: mid(p) }; });
  const inArea = (x, z, f) => { for (const a of areas) if (f(a) && x > a.x0 && x < a.x1 && z > a.z0 && z < a.z1 && pip(x, z, a.p)) return a; return null; };
  const F = { base: new Flat(), low: new Flat(), curb: new Flat(), road: new Flat(), mark: new Flat() };
  F.base.quad([-4200, -4200], [4200, -4200], [4200, 4200], [-4200, 4200], GR);
  const AC = { 1: LAWN, 2: col('#5b7a44', 1), 3: col('#b08d57', 6), 4: WATER, 5: col('#4a5636', 1), 6: ASPH, 7: col('#687a48', 1), 8: col('#8b8c74', 1), 9: col('#a3935a', 1), 10: col('#8d7a5c', 6), 11: col('#a5563f', 6), 12: col('#3f7a5c', 6) };
  for (const a of areas) { if (a.k === 8) continue; if (a.k === 4) F.base.line([...a.p, a.p[0]], 3.2, col('#6d6a45', 1)); F.base.poly(a.p, AC[a.k] || LAWN); }
  const rails = [];
  for (const [k, e] of d.lines) { const p = dec(e); if (k) { rails.push(p); F.base.line(p, 4.2, col('#7a736a', 6)); } else { F.base.line(p, 6, col('#566c33', 1)); F.base.line(p, 2.6, WATER); } }
  // markings for sport
  const goals = [];
  for (const a of areas) if (a.k === 2 || a.k === 12) { const b = obb(a.p); if (!b) continue; const Q = (u, v) => [b.cx + b.x * u - b.z * v, b.cz + b.z * u + b.x * v]; a.box = b; a.Q = Q; const u = b.hu * .92, v = b.hv * .9, sp = a.sport; if (/baseball|softball/.test(sp)) continue; if (/cricket/.test(sp)) { F.mark.line([Q(-10.5, 0), Q(10.5, 0)], 3, col('#b79a63', 6), false); continue; } if (b.hu < 8) continue; F.mark.line([Q(-u, -v), Q(u, -v), Q(u, v), Q(-u, v), Q(-u, -v)], .14, WHITE, false); F.mark.line([Q(0, -v), Q(0, v)], .14, WHITE, false); if (/soccer/.test(sp) || !sp) { const o = []; for (let i = 0; i <= 24; i++) o.push(Q(cos(i / 12 * PI) * b.hv * .25, sin(i / 12 * PI) * b.hv * .25)); F.mark.line(o, .14, WHITE, false); if (b.hu > 18) goals.push([...Q(-u, 0), atan2(b.x, b.z)], [...Q(u, 0), atan2(-b.x, -b.z)]); } }
  // paths, kerbs, roads
  const walks = d.walks.map(([k, e]) => ({ k, p: dec(e) })), walkG = new Grid(30);
  for (const w of walks) { F.low.line(w.p, w.k === 1 ? 1.6 : w.k === 2 ? 1.4 : 2.6, w.k === 2 ? col('#9b8a68', 6) : CONC); w.cum = [0]; for (let j = 1; j < w.p.length; j++) { w.cum.push(w.cum[j - 1] + hypot(w.p[j][0] - w.p[j - 1][0], w.p[j][1] - w.p[j - 1][1])); walkG.add(...w.p[j - 1], ...w.p[j], { w, j }); } w.len = w.cum[w.p.length - 1]; }
  for (const r of roads) if (r.c < 8) F.curb.line(r.p, r.w + (r.c < 4 ? .7 : .4), CURB); else F.low.line(r.p, r.w, DRIVE);
  for (const r of [...roads].sort((a, b) => b.c - a.c)) if (r.c < 8) F.road.line(r.p, r.w, r.c < 5 ? ROAD : ASPH);
  const dash = (P, off, on, gap, C, w, trim) => { let t = 0; const tot = P.reduce((s, p, i) => i ? s + hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0); for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < .1) continue; const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; let s = 0; while (s < l) { const ph = (t + s) % (on + gap), e = min(l, s + (ph < on ? on - ph : on + gap - ph) + .001); if (ph < on) { const s0 = max(s, trim - t), s1 = min(e, tot - trim - t); if (s1 > s0) F.mark.line([[a[0] + ux * s0 - uz * off, a[1] + uz * s0 + ux * off], [a[0] + ux * s1 - uz * off, a[1] + uz * s1 + ux * off]], w, C, false); } s = e; } t += l; } };
  for (const e of edges) { const r = e.r; if (r.c > 2) continue; const big = n => n.out.some(o => o.e.r.c <= 3 && o.e.r.n !== r.n) ? 9 : 0, tr = max(big(e.a), big(e.b)), n = r.l || (r.o ? 2 : 2); if (r.o) { for (let i = 1; i < n; i++) dash(e.p, (i - n / 2) * 3.45, 3, 6, WHITE, .13, tr); dash(e.p, -r.w / 2 + .35, 1e6, 0, YEL, .13, tr); } else { dash(e.p, .14, 1e6, 0, YEL, .11, tr); dash(e.p, -.14, 1e6, 0, YEL, .11, tr); if (n >= 4) { dash(e.p, 3.6, 3, 6, WHITE, .13, tr); dash(e.p, -3.6, 3, 6, WHITE, .13, tr); } } }
  for (const e of d.cross) { const p = dec(e); for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < 3) continue; const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, on = nearRoad((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 12, r => r.c < 3); if (on && on.d < on.r.w / 2) for (let s = .5; s < l - .5; s += 1.15) { const q = [a[0] + ux * s, a[1] + uz * s]; if (offRoad(q[0], q[1], -.4)) continue; F.mark.quad([q[0] - uz * 1.4, q[1] + ux * 1.4], [q[0] + ux * .5 - uz * 1.4, q[1] + uz * .5 + ux * 1.4], [q[0] + ux * .5 + uz * 1.4, q[1] + uz * .5 - ux * 1.4], [q[0] + uz * 1.4, q[1] - ux * 1.4], WHITE); } else F.low.line([a, b], 1.7, CONC); } }
  for (const p of rails) for (const o of [-.72, .72]) dash(p, o, 1e6, 0, col('#5a4c44', 4), .1, 0);
  step?.(.25);

  /* buildings: work out each one's front, driveway, garden fence */
  const parked = [], trees = [], glow = [];
  const shopsAt = new Grid(40); d.shops.forEach(s => shopsAt.add(s[2] - 1, s[3] - 1, s[2] + 1, s[3] + 1, s));
  const blds = d.b.map(([k, lv, n, e], i) => { const p = dec(e), c = mid(p), A = abs(area(p)), o = { i, k, lv, name: n < 0 ? '' : d.names[n], p, c, A, sd: hash(i * 3.7 + 1), b: obb(p), fr: -1 }; o.r = max(...p.map(q => hypot(q[0] - c[0], q[1] - c[1]))); return o; }).filter(b => b.b);
  for (const b of blds) { const x = b.p.map(q => q[0]), z = b.p.map(q => q[1]); bG.add(min(...x), min(...z), max(...x), max(...z), b); }
  const inBld = (x, z, not) => { let r = null; bG.near(x, z, .1, b => { if (b !== not && !r && pip(x, z, b.p)) r = b; }); return r; };
  const fences = [];
  for (const b of blds) {
    const k = b.k; b.h = k === 0 || k === 1 ? H * 2 + .1 : k === 2 ? H * (b.lv || 3) + .1 : k === 4 ? (b.A > 6000 ? 8.5 : b.lv > 1 ? b.lv * 3.6 + .8 : 5.6) : k === 5 ? (b.A < 200 ? 3.7 : b.A < 400 ? 4.2 : 8.2) : k === 6 ? max(b.lv || 5, 4) * 3.05 + 1 : k === 7 ? 7.5 : k === 8 ? 4.8 : 2.4;
    if (k !== 8) for (let i = 0; i < b.p.length; i++) { const a = b.p[i], q = b.p[(i + 1) % b.p.length]; segs.add(...a, ...q, { a, b: q, h: b.h }); }
    if (k > 2) continue;
    const nr = nearRoad(...b.c, 70, r => r.c === 3 || r.c === 2) || nearRoad(...b.c, 70, r => r.c < 8); if (!nr) continue;
    let bl = 0; b.p.forEach((a, i) => { const q = b.p[(i + 1) % b.p.length], l = hypot(q[0] - a[0], q[1] - a[1]), nx = (q[1] - a[1]) / l, nz = -(q[0] - a[0]) / l, m = [(a[0] + q[0]) / 2, (a[1] + q[1]) / 2], dd = hypot(nr.x - m[0], nr.z - m[1]), dt = ((nr.x - m[0]) * nx + (nr.z - m[1]) * nz) / dd; if (dt > .6 && l * dt > bl) { bl = l * dt; b.fr = i; b.nx = nx; b.nz = nz; b.fl = l; } });
    if (b.fr < 0) continue;
    const a = b.p[b.fr], q = b.p[(b.fr + 1) % b.p.length], ux = (q[0] - a[0]) / b.fl, uz = (q[1] - a[1]) / b.fl; b.un = k === 0 ? (b.fl > 17 ? round(b.fl / 11) : 1) : max(1, round(b.fl / (k === 1 && b.fl < 17 ? 8 : 6.4)));
    const ul = b.fl / b.un;
    if (ul > 4.6) for (let i = 0; i < b.un; i++) {
      const gw = ul > 8.2 ? 4.7 : 2.6; let gu = .75 + gw / 2; if ((b.sd * 13.7 + i * .5) % 1 > .5) gu = ul - gu; const u = i * ul + gu, x = a[0] + ux * u, z = a[1] + uz * u, h = nearRoad(x + b.nx * 4, z + b.nz * 4, 30, r => r.c < 5); if (!h) continue; let D = 0; for (let s = 1; s < 24; s += .5) if (!offRoad(x + b.nx * s, z + b.nz * s, .2)) { D = s; break; } if (!D) continue;
      const w = gw / 2 + .15; F.low.quad([x - ux * w, z - uz * w], [x + ux * w, z + uz * w], [x + ux * w + b.nx * D, z + uz * w + b.nz * D], [x - ux * w + b.nx * D, z - uz * w + b.nz * D], b.sd < .2 ? CONC : DRIVE);
      if (D > 5.6 && R() < .42) { const o = gw > 4 ? (R() < .5 ? -1.2 : 1.2) : 0; parked.push({ x: x + b.nx * 3 + ux * o, z: z + b.nz * 3 + uz * o, yaw: atan2(b.nx, b.nz) + (R() < .8 ? 0 : PI), s: R(), home: 1 }); }
      if (R() < .3) { const o = gu > ul / 2 ? -1 : 1, s = min(D - 2, 5), tx = x + ux * o * (gw / 2 + 2) + b.nx * s, tz = z + uz * o * (gw / 2 + 2) + b.nz * s; if (D > 4 && offRoad(tx, tz, 1) && !inBld(tx, tz)) trees.push([tx, tz, R() < .22 ? 1 : 0, .55 + R() * .5]); }
    }
    // back garden: a wooden fence half way to whatever is behind
    if (k < 2 && b.b.hu < 14) {
      let u0 = 1e9, u1 = -1e9, v0 = 1e9; for (const p of b.p) { const du = (p[0] - b.c[0]) * ux + (p[1] - b.c[1]) * uz, dv = (p[0] - b.c[0]) * b.nx + (p[1] - b.c[1]) * b.nz; u0 = min(u0, du); u1 = max(u1, du); v0 = min(v0, dv); }
      let D = 9; for (let s = 1.5; s < 19; s += 1) { const x = b.c[0] + b.nx * (v0 - s), z = b.c[1] + b.nz * (v0 - s); if (inBld(x, z, b)) { D = min(D, s / 2); break; } if (!offRoad(x, z, 2.2)) { D = min(D, s - 1); break; } }
      if (D > 2) { const P = (u, v) => [b.c[0] + ux * u + b.nx * v, b.c[1] + uz * u + b.nz * v], g = .55, l = [P(u0 - g, v0 + 2), P(u0 - g, v0 - D), P(u1 + g, v0 - D), P(u1 + g, v0 + 2)]; b.fence = []; for (let i = 0; i < 3; i++) { const m = [(l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2]; if (inBld(...m, b) || !offRoad(...m, .5) || !offRoad(...l[i], .5) || !offRoad(...l[i + 1], .5)) continue; b.fence.push([l[i], l[i + 1]]); segs.add(...l[i], ...l[i + 1], { a: l[i], b: l[i + 1], h: 1.7 }); } if (R() < .22 && D > 4) trees.push([...P((u0 + u1) / 2 + (R() - .5) * 5, v0 - D * .7), R() < .3 ? 1 : 0, .6 + R() * .6]); }
    }
  }
  step?.(.5);

  /* parking bays along the aisles, with cars in some of them */
  const parks = areas.filter(a => a.k === 6);
  for (const r of roads) if (r.c === 6 || r.c === 5) for (let i = 0; i + 1 < r.p.length; i++) { const a = r.p[i], b = r.p[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]); if (l < 9) continue; const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; for (const s of [-1, 1]) for (let t = 4; t < l - 5; t += 2.75) { const nx = -uz * s, nz = ux * s, x = a[0] + ux * t, z = a[1] + uz * t, m = [x + ux * 1.37 + nx * 5.8, z + uz * 1.37 + nz * 5.8]; if (!parks.some(p => m[0] > p.x0 && m[0] < p.x1 && m[1] > p.z0 && m[1] < p.z1 && pip(...m, p.p)) || inBld(...m) || !offRoad(...m, .9) || !offRoad(m[0] + nx * 2, m[1] + nz * 2, -.2)) continue; F.mark.line([[x + nx * 3.3, z + nz * 3.3], [x + nx * 8.2, z + nz * 8.2]], .11, WHITE, false); F.mark.line([[x + ux * 2.75 + nx * 3.3, z + uz * 2.75 + nz * 3.3], [x + ux * 2.75 + nx * 8.2, z + uz * 2.75 + nz * 8.2]], .11, WHITE, false); if (R() < .3) parked.push({ x: m[0], z: m[1], yaw: atan2(nx, nz) + (R() < .8 ? 0 : PI), s: R() }); } }
  // keep one car per spot
  { const g = new Grid(8), keep = []; for (const p of parked) { let ok = true; g.near(p.x, p.z, 4, o => { if (hypot(o.x - p.x, o.z - p.z) < 2.4) ok = false; }); if (ok && !inBld(p.x, p.z)) { g.add(p.x, p.z, p.x, p.z, p); keep.push(p); } } parked.length = 0; parked.push(...keep); }
  const parkG = new Grid(40); for (const p of parked) parkG.add(p.x, p.z, p.x, p.z, p);

  /* trees in parks and woods */
  for (const a of areas) { const dn = a.k === 5 ? 1 / 60 : a.k === 1 ? 1 / 420 : a.k === 7 ? 1 / 900 : 0; if (!dn) continue; for (let i = 0, n = min(a.A * dn, 900); i < n; i++) { const x = a.x0 + R() * (a.x1 - a.x0), z = a.z0 + R() * (a.z1 - a.z0); if (!pip(x, z, a.p) || !offRoad(x, z, 2) || inBld(x, z) || inArea(x, z, q => q.k === 2 || q.k === 4 || q.k === 6 || q.k === 12 || q.k === 3)) continue; let ok = true; walkG.near(x, z, 3, o => { if (segDist(x, z, o.w.p[o.j - 1], o.w.p[o.j])[0] < 2) ok = false; }); if (ok) trees.push([x, z, R() < .25 ? 1 : 0, .8 + R() * .7]); } }
  // trees along the boulevards, and a paved walk around every plaza
  for (const e of edges) if ((e.r.c === 3 || e.r.c === 2) && e.len > 20) for (let s = 9; s < e.len - 7; s += 13.5) for (const sd of [-1, 1]) { if (hash(e.i * 3.1 + s * 1.7 + sd) > .5) continue; const q = along(e, s), o = e.r.w / 2 + 2.5, x = q[0] - q[3] * o * sd, z = q[1] + q[2] * o * sd; if (!offRoad(x, z, 1.1) || inBld(x, z) || hypot(x + 30, z - 34) < 26) continue; let ok = true; roadG.near(x, z, 8, r => { if (r.r.c === 8 && segDist(x, z, r.a, r.b)[0] < 2.4) ok = false; }); walkG.near(x, z, 3, w => { if (segDist(x, z, w.w.p[w.j - 1], w.w.p[w.j])[0] < 1.3) ok = false; }); if (ok) trees.push([x, z, hash(x) < .12 ? 1 : 0, .62 + hash(z) * .4]); }
  for (const b of blds) if (b.k === 4) F.low.line([...b.p, b.p[0]], 7, CONC);
  const treeG = new Grid(60); for (const t of trees) { treeG.add(t[0], t[1], t[0], t[1], t); posts.add(t[0], t[1], t[0], t[1], { x: t[0], z: t[1], r: .28 * t[3] }); }

  /* street lamps and street name signs */
  const lamps = [], lampG = new Grid(60);
  for (const e of edges) { if (e.r.c > 3 || e.len < 24) continue; const gap = e.r.c < 3 ? 42 : 48; for (let s = gap / 2, i = e.i; s < e.len; s += gap, i++) { const q = along(e, s), sd = i % 2 ? 1 : -1, o = e.r.w / 2 + 1.1, x = q[0] - q[3] * o * sd, z = q[1] + q[2] * o * sd; if (!offRoad(x, z, .5) || inBld(x, z)) continue; const l = [x, z, atan2(q[3] * sd, -q[2] * sd), e.r.c < 3 ? 1.25 : 1]; lamps.push(l); lampG.add(x, z, x, z, l); posts.add(x, z, x, z, { x, z, r: .14 }); } }
  const blades = [];
  for (const n of nodes) { const nm = new Map(); for (const o of n.out) if (o.e.r.name && o.e.r.c <= 3 && !nm.has(o.e.r.name)) { const q = o.d > 0 ? o.e.p[1] : o.e.p[o.e.p.length - 2]; nm.set(o.e.r.name, [atan2(q[0] - n.x, q[1] - n.z), o.e.r.w]); } if (nm.size < 2) continue; const v = [...nm.entries()]; if (blades.some(b => hypot(b.x - n.x, b.z - n.z) < 22)) continue; const a = v[0][1], b = v[1][1]; let x, z; for (const [s, t] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { x = n.x + sin(a[0]) * (b[1] / 2 + 1.6) * s + sin(b[0]) * (a[1] / 2 + 1.6) * t; z = n.z + cos(a[0]) * (b[1] / 2 + 1.6) * s + cos(b[0]) * (a[1] / 2 + 1.6) * t; if (offRoad(x, z, .6) && !inBld(x, z)) break; x = null; } if (x === null) continue; blades.push({ x, z, v: v.slice(0, 2) }); posts.add(x, z, x, z, { x, z, r: .08 }); }
  step?.(.7);

  /* traffic lights */
  const signals = []; for (const [x, z] of d.sig) { const X = x / 10, Z = z / 10; let s = signals.find(s => hypot(s.x - X, s.z - Z) < 38); if (!s) signals.push(s = { x: X, z: Z, n: 0, sx: 0, sz: 0, heads: [], off: hash(X) * 40 }); s.n++; s.sx += X; s.sz += Z; }
  for (const s of signals) { s.x = s.sx / s.n; s.z = s.sz / s.n; }
  for (const n of nodes) { if (!n.out.some(o => o.e.r.c < 5)) continue; const s = signals.find(s => hypot(s.x - n.x, s.z - n.z) < 27); if (s) n.sig = s; }
  for (const e of edges) for (const dd of e.r.o ? [1] : [1, -1]) { if (e.r.c > 5) continue; const to = dd > 0 ? e.b : e.a, fr = dd > 0 ? e.a : e.b; if (!to.sig || fr.sig === to.sig) continue; const s = to.sig, q = along(e, dd > 0 ? e.len - .5 : .5), dx = q[2] * dd, dz = q[3] * dd; if (s.ax === undefined && e.r.c < 3) { s.ax = dx; s.az = dz; } s.heads.push({ e, d: dd, dx, dz, x: to.x, z: to.z, w: e.r.w, o: e.r.o }); }
  for (const s of signals) { s.ax ??= 1; s.az ??= 0; for (const h of s.heads) { h.g = abs(h.dx * s.ax + h.dz * s.az) > .7 ? 0 : 1; const o = h.o ? h.w / 2 + 1.2 : h.w / 2 + 1.2; h.px = h.x - h.dz * o + h.dx * 9; h.pz = h.z + h.dx * o + h.dz * 9; for (let i = 0; i < 40 && !offRoad(h.px, h.pz, .5); i++) { const q = i % 2 ? i * .8 : 0, t = 7 + i * .4; h.px = h.x - h.dz * (o + q) + h.dx * t; h.pz = h.z + h.dx * (o + q) + h.dz * t; } if (offRoad(h.px, h.pz, .2)) posts.add(h.px, h.pz, h.px, h.pz, { x: h.px, z: h.pz, r: .16 }); } }
  const heads = signals.flatMap(s => s.heads.map(h => (h.s = s, h)));
  // 0 green, 1 yellow, 2 red
  const lightFor = (s, g, t) => { let u = (t + s.off) % 44; if (g) u = (u + 22) % 44; return u < 17 ? 0 : u < 20.5 ? 1 : 2; };

  /* meshes: ground */
  const order = ['base', 'low', 'curb', 'road', 'mark']; const tiles = order.flatMap((k, i) => F[k].tiles(gmat, i - 20, [950, 480, 560, 950, 420][i])); scene.add(...tiles);
  /* instanced things that follow the camera */
  const inst = (g, mat, n, sh = true) => { const m = new THREE.InstancedMesh(g, mat, n); m.frustumCulled = false; m.castShadow = sh; m.count = 0; scene.add(m); return m; };
  const blob = (r, x, y, z, hex, s = 1, det = 1) => { const g = new THREE.IcosahedronGeometry(r, det).toNonIndexed(); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .84 + .3 * hash(round(p.getX(i) * 50) + round(p.getY(i) * 50) * 3.1 + round(p.getZ(i) * 50) * 7.7); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * s, p.getZ(i) * k); } g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const l = hypot(p.getX(i), p.getY(i), p.getZ(i)) || 1; let a = n.getX(i) * .35 + p.getX(i) / l, b = n.getY(i) * .35 + p.getY(i) / l, c = n.getZ(i) * .35 + p.getZ(i) / l; const q = hypot(a, b, c); n.setXYZ(i, a / q, b / q, c / q); } g.translate(x, y, z); return piece(g, hex, 1); };
  const cone = (r, h, y, hex, n = 9) => { const g = new THREE.ConeGeometry(r, h, n, 1, true).toNonIndexed(); g.computeVertexNormals(); g.translate(0, y, 0); return piece(g, hex, 1); };
  const trunk = (r, h) => piece(new THREE.CylinderGeometry(r * .7, r, h, 6).translate(0, h / 2, 0), '#5b4636');
  const maple = merge([trunk(.2, 3), blob(1.75, 0, 4.7, 0, '#5a8034', .9, 2), blob(1.25, 1.15, 3.9, .3, '#4f752e', .85), blob(1.2, -1, 4, -.55, '#628a3a', .85), blob(1.05, .1, 3.8, 1.15, '#587d33', .8), blob(1, -.3, 5.8, .1, '#6b9440', .85)]);
  const spruce = merge([trunk(.17, 1.2), ...[0, 1, 2, 3, 4].map(i => cone(1.7 - i * .3, 2.1, 1.7 + i * 1.12, i % 2 ? '#40633f' : '#4b7049', 10))]);
  const farT = merge([trunk(.2, 3), blob(2.1, 0, 4.5, 0, '#587e34', .92, 1)]), farS = merge([cone(1.7, 6.6, 4, '#456a44', 6)]);
  const T = { near: [inst(maple, lmat, 700), inst(spruce, lmat, 300)], far: [inst(farT, lmat, 3400, false), inst(farS, lmat, 1300, false)] };
  const lampGeo = merge([piece(new THREE.CylinderGeometry(.07, .11, 7, 6).translate(0, 3.5, 0), '#7c7f80'), piece(new THREE.BoxGeometry(.07, .07, 2.1).rotateX(-.12).translate(0, 7.05, .95), '#7c7f80'), piece(new THREE.BoxGeometry(.24, .1, .6).translate(0, 7.12, 2), '#8c8f90'), piece(new THREE.BoxGeometry(.2, .03, .5).translate(0, 7.05, 2), '#ffd9a0', 2)]);
  const lampM = inst(lampGeo, pmat, 420);
  const poolMat = new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, color: '#ffb868' });
  poolMat.onBeforeCompile = s => { s.uniforms.uN = U.night; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;varying float vD;').replace('#include <project_vertex>', '#include <project_vertex>\nvQ=uv*2.-1.;vD=-mvPosition.z;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;varying float vD;uniform float uN;').replace('#include <color_fragment>', 'float q=max(0.,1.-dot(vQ,vQ));diffuseColor.a=q*q*uN*.42*(1.-smoothstep(180.,420.,vD));'); };
  const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), poolMat, 420); pools.frustumCulled = false; pools.renderOrder = -9; scene.add(pools); poolMat.transparent = false; poolMat.blending = THREE.CustomBlending; poolMat.blendSrc = THREE.SrcAlphaFactor; poolMat.blendDst = THREE.OneFactor;
  // signals
  const poleG = merge([piece(new THREE.CylinderGeometry(.09, .13, 5.6, 7).translate(0, 2.8, 0), '#8a8d8e'), piece(new THREE.CylinderGeometry(.06, .06, 3.4, 6).rotateZ(PI / 2).translate(1.7, 5.4, 0), '#8a8d8e'), piece(new THREE.BoxGeometry(.42, 1.25, .3).translate(3.2, 5.3, 0), '#d6a21a')]);
  const poleM = inst(poleG, pmat, heads.length), bulbM = new THREE.InstancedMesh(new THREE.CircleGeometry(.15, 10), new THREE.MeshBasicMaterial(), heads.length * 3); bulbM.frustumCulled = false; scene.add(bulbM);
  const m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), v3 = new THREE.Vector3(), sc = new THREE.Vector3(), set = (m, i, x, y, z, yaw, s = 1, sy = s) => m.setMatrixAt(i, m4.compose(v3.set(x, y, z), qt.setFromAxisAngle(UP, yaw), sc.set(s, sy, s)));
  // each head faces the cars that come towards it; the arm reaches over the road
  heads.forEach((h, i) => { const yaw = atan2(-h.dx, -h.dz); set(poleM, i, h.px, 0, h.pz, yaw); const ax = cos(yaw), az = -sin(yaw); for (let j = 0; j < 3; j++) set(bulbM, i * 3 + j, h.px + ax * 3.2 - h.dx * .17, 5.7 - j * .39, h.pz + az * 3.2 - h.dz * .17, yaw); }); poleM.count = heads.length;
  const LC = [new THREE.Color('#24ff8c'), new THREE.Color('#ffc21c'), new THREE.Color('#ff3a2a'), new THREE.Color('#1c1712')]; let sigT = 0;

  /* signs: shops, plazas, street names, schools and parks */
  const pages = [];
  function text(cw, ch, W = 2048, Hh = 2048) { const c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const P = [], N = [], T2 = []; let i = 0; const cols = floor(W / cw), pg = { x, cell(draw) { const cx = i % cols * cw, cy = floor(i / cols) * ch; i++; x.save(); x.beginPath(); x.rect(cx, cy, cw, ch); x.clip(); x.translate(cx, cy); draw(x); x.restore(); return [cx / W, 1 - (cy + ch) / Hh, (cx + cw) / W, 1 - cy / Hh]; }, quad(px, py, pz, yaw, w, h, [u0, v0, u1, v1]) { const ax = cos(yaw) * w / 2, az = -sin(yaw) * w / 2, nx = sin(yaw), nz = cos(yaw); for (const [s, t, u, v] of [[-1, -1, u0, v0], [1, -1, u1, v0], [1, 1, u1, v1], [-1, -1, u0, v0], [1, 1, u1, v1], [-1, 1, u0, v1]]) { P.push(px + ax * s, py + h / 2 * t, pz + az * s); N.push(nx, 0, nz); T2.push(u, v); } }, done(e) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T2, 2)); const m = new THREE.MeshLambertMaterial({ map: t, emissiveMap: t, emissive: '#fff', emissiveIntensity: e }); m.userData.e = e; const o = new THREE.Mesh(g, m); o.frustumCulled = false; scene.add(o); pages.push(o); t.needsUpdate = true; } }; return pg; }
  const fit = (x, s, W, size, y, wt = 800) => { let f = size; do { x.font = `${wt} ${f}px 'Saira Condensed',sans-serif`; f -= 2; } while (x.measureText(s).width > W && f > 14); x.fillText(s, 0, y); };
  const SC = { cafe: ['#7a2f1d', '#fff3df'], fast_food: ['#c22f24', '#fff'], restaurant: ['#20302b', '#ffd98a'], bank: ['#17407a', '#fff'], pharmacy: ['#0f6b52', '#fff'], hairdresser: ['#1d1d22', '#fff'], beauty: ['#6d2b57', '#ffe6f2'], convenience: ['#1c5c39', '#fff27a'], supermarket: ['#2f6b2a', '#fff'], dentist: ['#e9eef0', '#1c5a7a'], doctors: ['#e9eef0', '#1c5a7a'], clinic: ['#e9eef0', '#1c5a7a'], optician: ['#22365c', '#fff'], butcher: ['#7c1c22', '#fff'], bakery: ['#e8c48a', '#4a2412'], clothes: ['#26262c', '#ffcf6b'] };
  const sg = text(512, 80, 2048, 4096);
  for (const [n, ty, x, z, a, w] of d.shops) { const [bg, fg] = SC[ty] || [['#2b3440', '#f3efe6'], ['#e8e2d2', '#26221c'], ['#7c3a1d', '#fff']][floor(hash(x) * 3)], uv = sg.cell(c => { c.fillStyle = bg; c.fillRect(0, 0, 512, 80); c.fillStyle = fg; c.textAlign = 'center'; c.translate(256, 0); fit(c, n, 480, 62, 60); }); sg.quad(x + sin(a) * .16, 4.05, z + cos(a) * .16, a, w, min(1.15, w * .156 + .25), uv); }
  const NB = [], label = (n, x, z, w = 5, hex = '#0f5a44') => NB.push([n, x, z, w, hex]);
  for (const b of blds) if (b.name && (b.k > 3) && !d.shops.some(s => s[0] === b.name && hypot(s[2] - b.c[0], s[3] - b.c[1]) < b.r + 5)) { let best = -1, bs = 1e9; b.p.forEach((a, i) => { const q = b.p[(i + 1) % b.p.length], l = hypot(q[0] - a[0], q[1] - a[1]); if (l < 6) return; const m = [(a[0] + q[0]) / 2, (a[1] + q[1]) / 2], nr = nearRoad(...m, 70); const s = (nr ? nr.d : 90) - min(l, 20); if (s < bs) { bs = s; best = i; } }); if (best >= 0) { const a = b.p[best], q = b.p[(best + 1) % b.p.length], l = hypot(q[0] - a[0], q[1] - a[1]), nx = (q[1] - a[1]) / l, nz = -(q[0] - a[0]) / l, w = min(l * .9, 13), uv = sg.cell(c => { c.fillStyle = '#26323a'; c.fillRect(0, 0, 512, 80); c.fillStyle = '#fff'; c.textAlign = 'center'; c.translate(256, 0); fit(c, b.name, 490, 60, 60); }); b.sign = 1; sg.quad((a[0] + q[0]) / 2 + nx * .14, min(b.h - .9, 5), (a[1] + q[1]) / 2 + nz * .14, atan2(nx, nz), w, w * .156, uv); } }
  // ground signs at schools, parks and other landmarks
  const post = [];
  for (const [n, ty, x, z] of [...d.places, ...areas.filter(a => a.k === 1 && a.name).map(a => [a.name, 'park', ...a.c])]) { if (ty === 'car_wash' || post.some(p => p.n === n && hypot(p.x - x, p.z - z) < 260)) continue; const r = nearRoad(x, z, 420, r => r.c < 4); if (!r) continue; const dx = (x - r.x) / (r.d || 1), dz = (z - r.z) / (r.d || 1); let X, Z, ok = false; for (const [al, ex] of [[0, 0], [9, 0], [-9, 0], [18, 0], [-18, 0], [0, 4], [30, 0], [-30, 0], [30, 5], [-30, 5], [0, 12]]) { const o = r.r.w / 2 + 3.4 + ex; X = r.x + dx * o - dz * al; Z = r.z + dz * o + dx * al; if (ok = offRoad(X, Z, 1) && !inBld(X, Z)) break; } if (!ok) continue; const yaw = atan2(-dx, -dz), w = 3.6, uv = sg.cell(c => { c.fillStyle = ty === 'park' ? '#2f6236' : ty === 'school' ? '#1f3f6d' : ty === 'fuel' ? '#a62a22' : '#4a3a2c'; c.fillRect(0, 0, 512, 80); c.fillStyle = '#fff'; c.textAlign = 'center'; c.translate(256, 0); fit(c, n, 485, 54, 58); }); post.push({ n, ty, x: X, z: Z, yaw }); sg.quad(X, 1.35, Z, yaw, w, .72, uv); sg.quad(X, 1.35, Z, yaw + PI, w, .72, uv); posts.add(X, Z, X, Z, { x: X, z: Z, r: .5 }); }
  sg.done(.25);
  const st = text(256, 36, 2048, 2048), names = new Map(), stick = [];
  for (const b of blades) { stick.push(piece(new THREE.CylinderGeometry(.035, .04, 3, 5).translate(b.x, 1.5, b.z), '#8b8e8f')); b.v.forEach(([n, [a]], i) => { let uv = names.get(n); if (!uv && names.size < 440) names.set(n, uv = st.cell(c => { c.fillStyle = '#0d6b41'; c.fillRect(0, 0, 256, 36); c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(2, 2, 252, 32); c.fillStyle = '#fff'; c.textAlign = 'center'; c.translate(128, 0); fit(c, n, 240, 28, 27, 700); })); if (uv) { const yaw = a + PI / 2, y = 2.85 - i * .27; st.quad(b.x + sin(yaw) * .012, y, b.z + cos(yaw) * .012, yaw, 1.65, .235, uv); st.quad(b.x - sin(yaw) * .012, y, b.z - cos(yaw) * .012, yaw + PI, 1.65, .235, uv); } }); }
  st.done(.12); { const m = new THREE.Mesh(merge(stick), pmat); m.frustumCulled = false; scene.add(m); }

  /* bits and pieces: goals, playgrounds, station, village square */
  const bits = [], bx = (w, h, dd, x, y, z, hex, yaw = 0, e = 0) => { const g = new THREE.BoxGeometry(w, h, dd); if (yaw) g.rotateY(yaw); bits.push(piece(g.translate(x, y, z), hex, e)); };
  const L = (o, a, x, y, z) => [o[0] + cos(a) * x + sin(a) * z, y, o[1] - sin(a) * x + cos(a) * z];
  for (const [x, z, a] of goals) { for (const s of [-3.6, 3.6]) { bx(.1, 2.4, .1, ...L([x, z], a, s, 1.2, 0), '#eceae2'); bx(.06, .06, 1.6, ...L([x, z], a, s, .05, -.8), '#eceae2', a); } bx(7.3, .1, .1, ...L([x, z], a, 0, 2.4, 0), '#eceae2', a); }
  for (const a of areas) if (a.k === 3) { const [x, z] = a.c, y = hash(x) * 3; for (const [u, v, h] of [[-1, -1, 3], [1, -1, 3], [1, 1, 3], [-1, 1, 3]]) bx(.14, h, .14, ...L([x, z], y, u, h / 2, v), '#2b6ea3'); bx(2.2, .1, 2.2, ...L([x, z], y, 0, 1.5, 0), '#c7a03a', y); bits.push(piece(new THREE.ConeGeometry(1.9, 1, 4).rotateY(PI / 4 + y).translate(x, 3.5, z), '#c23b2c')); { const g = new THREE.BoxGeometry(.8, .08, 3.4).rotateX(.46); g.translate(0, .8, 2.6); g.rotateY(y); g.translate(x, 0, z); bits.push(piece(g, '#d9b02e')); } for (const s of [-1, 1]) bits.push(piece(new THREE.TorusGeometry(1.7, .07, 5, 14, PI).rotateY(y).translate(...L([x, z], y, 5, 0, s * 1.1)), '#d8d8d4')); for (const s of [-.6, .6]) { bx(.45, .06, .25, ...L([x, z], y, 5 + s, .55, 0), '#222', y); } }
  const sq = areas.find(a => a.name === 'Mount Pleasant Square'), pond = sq && areas.filter(a => a.k === 4).sort((a, b) => hypot(a.c[0] - sq.c[0], a.c[1] - sq.c[1]) - hypot(b.c[0] - sq.c[0], b.c[1] - sq.c[1]))[0];
  const square = pond && hypot(pond.c[0] - sq.c[0], pond.c[1] - sq.c[1]) < 90 ? pond.c : sq ? sq.c : [100, 1085];
  if (pond) { const b = obb(pond.p), o = [b.cx, b.cz], a = atan2(-b.z, b.x), y = b.hv + 4; for (const s of [-6, -2, 2, 6]) { const q = L(o, a, s, 1.5, y); if (inBld(q[0], q[2])) continue; bx(.5, 3, .5, ...q, '#8c4a33', a); posts.add(q[0], q[2], q[0], q[2], { x: q[0], z: q[2], r: .4 }); } bx(15, .3, .3, ...L(o, a, 0, 3.1, y - .9), '#3a3f42', a); bx(15, .3, .3, ...L(o, a, 0, 3.1, y + .9), '#3a3f42', a); for (let i = -9; i <= 9; i++) bx(.12, .2, 3.6, ...L(o, a, i * .8, 3.34, y), '#7d6a55', a); for (const s of [-9, -3, 3, 9]) for (const t of [1]) { bx(2, .1, .5, ...L(o, a, s, .48, y + 2.6), '#6b4d37', a); bx(.1, .45, .4, ...L(o, a, s - .8, .22, y + 2.6), '#333', a); bx(.1, .45, .4, ...L(o, a, s + .8, .22, y + 2.6), '#333', a); } }
  // the railway: one long line through the neighbourhood, a platform and shelters
  const railP = (() => { const all = rails.flat().sort((a, b) => b[0] - a[0]), o = [all[0]]; const L0 = [...rails].sort((a, b) => hypot(b[0][0] - b.at(-1)[0], b[0][1] - b.at(-1)[1]) - hypot(a[0][0] - a.at(-1)[0], a[0][1] - a.at(-1)[1]))[0]; let P = L0[0][0] > L0.at(-1)[0] ? [...L0] : [...L0].reverse(); for (let g = 0; g < 12; g++) { const e = P.at(-1), nx = rails.map(r => r[0][0] > r.at(-1)[0] ? r : [...r].reverse()).filter(r => r !== L0 && hypot(r[0][0] - e[0], r[0][1] - e[1]) < 6 && r.at(-1)[0] < e[0] - 1).sort((a, b) => a.at(-1)[0] - b.at(-1)[0])[0]; if (!nx) break; P.push(...nx.slice(1)); } const a = P[0], b = P[1], l = hypot(a[0] - b[0], a[1] - b[1]), c = P.at(-1), e = P.at(-2), k = hypot(c[0] - e[0], c[1] - e[1]); P = [[a[0] + (a[0] - b[0]) / l * 1200, a[1] + (a[1] - b[1]) / l * 1200], ...P, [c[0] + (c[0] - e[0]) / k * 1200, c[1] + (c[1] - e[1]) / k * 1200]]; const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { p: P, cum, len: cum.at(-1) }; })();
  let stopS = 0; { let bd = 1e9; for (let s = 0; s < railP.len; s += 4) { const q = along(railP, s), dd = hypot(q[0] - 285, q[1] - 1178); if (dd < bd) { bd = dd; stopS = s; } } const q = along(railP, stopS), a = atan2(-q[3], q[2]), o = [q[0], q[1]]; const sd = 1; bx(170, .5, 5, ...L(o, a, 0, .25, 5.2 * sd), '#a9a498', a); bx(170, .52, .5, ...L(o, a, 0, .26, 3 * sd), '#d8b33a', a); for (let i = -3; i <= 3; i++) { bx(.2, 3.2, .2, ...L(o, a, i * 22, 2, 6.4), '#2f5b46', a); bx(9, .16, 3, ...L(o, a, i * 22, 3.6, 5.8), '#3b7a5c', a); bx(6, 1.8, .06, ...L(o, a, i * 22, 1.6, 7), '#9fb7bd', a); bx(.12, 6, .12, ...L(o, a, i * 22 + 11, 3, 7.2), '#777', a); bx(.5, .1, .5, ...L(o, a, i * 22 + 11, 6, 7), '#ffe2b0', a, 2); } }
  // canopies over fuel pumps
  for (const [n, ty, x, z] of d.places) if (ty === 'fuel') { const r = nearRoad(x, z, 60), a = r ? atan2(-(r.b[1] - r.a[1]), r.b[0] - r.a[0]) : 0; for (const s of [-4.5, 4.5]) { bx(1, 1.7, .7, ...L([x, z], a, s, .85, 0), '#c9302c', a); bx(2.2, .15, 1.5, ...L([x, z], a, s, .08, 0), '#b8b4a8', a); posts.add(x, z, x, z, { x: L([x, z], a, s, 0, 0)[0], z: L([x, z], a, s, 0, 0)[2], r: .9 }); if (!inBld(x, z)) { bx(.35, 4.6, .35, ...L([x, z], a, s, 2.3, 0), '#ddd', a); } } if (!inBld(x, z)) { bx(16, .7, 9, x, 4.9, z, '#e9e7e0', a); bx(14, .05, 7, x, 4.52, z, '#fff4dc', a, .9); } }
  { const m = new THREE.Mesh(merge(bits), pmat); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
  step?.(.9);

  /* house meshes, made a block at a time around the player */
  const CS = 220, chunks = new Map(); for (const b of blds) { const k = floor(b.c[0] / CS) + ',' + floor(b.c[1] / CS); if (!chunks.has(k)) chunks.set(k, { x: (floor(b.c[0] / CS) + .5) * CS, z: (floor(b.c[1] / CS) + .5) * CS, l: [], m: null }); chunks.get(k).l.push(b); }
  function house(W, b) {
    const S = [b.sd, b.h, b.un || 1, 0], P = b.p, n = P.length, k = b.k;
    const retail = k === 4 || k === 7, shops = []; if (k === 4) shopsAt.near(...b.c, b.r + 3, s => shops.push(s));
    P.forEach((a, i) => { const q = P[(i + 1) % n], l = hypot(q[0] - a[0], q[1] - a[1]); let c = 0; if (k <= 2) { const nx = (q[1] - a[1]) / l, nz = -(q[0] - a[0]) / l, dt = b.fr < 0 ? 0 : nx * b.nx + nz * b.nz; c = i === b.fr ? 1 : dt < -.7 ? 2 : 0; } else if (k === 4) { const s = shops.some(s => segDist(s[2], s[3], a, q)[0] < .6); let f = s; if (!f && l > 7) { const nx = (q[1] - a[1]) / l, nz = -(q[0] - a[0]) / l, x = (a[0] + q[0]) / 2 + nx * 9, z = (a[1] + q[1]) / 2 + nz * 9; f = !shops.length && !!inArea(x, z, e => e.k === 6); } c = f ? 4 : 7; } else if (k === 5) c = 5; else if (k === 6) c = 6; else if (k === 7) c = 5; else if (k === 8) return; else c = 8; W.wall(a, q, 0, b.h, c, c === 1 ? S : [b.sd + (c === 0 ? i * .013 : 0), b.h, c === 2 ? b.un || 1 : 1, 0]); });
    const y = b.h, o = b.b, fill = b.A / (o.hu * o.hv * 4);
    if (k <= 2 || k === 7 || k === 9) {
      const Q = (u, v, yy) => [o.cx + o.x * u - o.z * v, yy, o.cz + o.z * u + o.x * v], ov = .45, eaves = (L, e) => { L.forEach((p, i) => { const q = L[(i + 1) % L.length]; W.wall([p[0], p[2]], [q[0], q[2]], e - .17, e + .03, 10, S, true); }); if (L.length === 4) W.face(L.map(p => [p[0], e - .1, p[2]]), 10, S, true); };
      if (fill > .66 || k === 2) { const hu = o.hu + ov, hv = o.hv + ov, rh = min(hv * (k === 7 ? .8 : .56), 4.6), r = max(hu - hv, .02), e = y - .3, t = y + rh; eaves([Q(-hu, -hv, e), Q(hu, -hv, e), Q(hu, hv, e), Q(-hu, hv, e)], e); W.face([Q(-hu, -hv, e), Q(hu, -hv, e), Q(r, 0, t), Q(-r, 0, t)], 3, S); W.face([Q(hu, hv, e), Q(-hu, hv, e), Q(-r, 0, t), Q(r, 0, t)], 3, S); W.face([Q(hu, -hv, e), Q(hu, hv, e), Q(r, 0, t)], 3, S); W.face([Q(-hu, hv, e), Q(-hu, -hv, e), Q(-r, 0, t)], 3, S); b.top = t; }
      else { const c = b.c, rh = min(o.hv * .5, 2.6), s = .3, ex = 1 + ov / b.r * 1.2; const f = (p, m, yy) => [c[0] + (p[0] - c[0]) * m, yy, c[1] + (p[1] - c[1]) * m]; eaves(n === 4 ? [...P, P[0]].map(p => f(p, ex, 0)) : P.map(p => f(p, ex, 0)), y - .3); P.forEach((a, i) => { const q = P[(i + 1) % n]; W.face([f(a, ex, y - .4), f(q, ex, y - .4), f(q, .98, y - .4), f(a, .98, y - .4)], 10, S, true); W.face([f(a, ex, y - .3), f(q, ex, y - .3), f(q, s, y + rh), f(a, s, y + rh)], 3, S); W.face([f(a, s, y + rh), f(q, s, y + rh), [c[0], y + rh + .1, c[1]]], 3, S); }); }
      if (b.fr >= 0 && k < 3 && b.fl / b.un > 4.6) { const a = P[b.fr], q = P[(b.fr + 1) % n], ux = (q[0] - a[0]) / b.fl, uz = (q[1] - a[1]) / b.fl, ul = b.fl / b.un; for (let i = 0; i < b.un; i++) { const gw = ul > 8.2 ? 4.7 : 2.6; let gu = .75 + gw / 2; if ((b.sd * 13.7 + i * .5) % 1 > .5) gu = ul - gu; const cu = i * ul + gu, w = gw / 2 + .7, rh = w * .75, f = (u, v, yy) => [a[0] + ux * (cu + u) + b.nx * v, yy, a[1] + uz * (cu + u) + b.nz * v], dep = -3.4, fo = .28; W.face([f(w, .08, y - .3), f(-w, .08, y - .3), f(0, .08, y + rh)], 11, S); W.face([f(-w - .3, fo, y - .2), f(0, fo, y + rh + .05), f(0, dep, y + rh + .05), f(-w - .3, dep, y - .2)], 3, S); W.face([f(0, fo, y + rh + .05), f(w + .3, fo, y - .2), f(w + .3, dep, y - .2), f(0, dep, y + rh + .05)], 3, S);
        // a small porch roof over the door
        const du = (ul > 8.2 ? 4.7 : 2.6) + .75, dc = du + (ul - du) / 2; let pu = dc; if ((b.sd * 13.7 + i * .5) % 1 > .5) pu = ul - dc; pu += i * ul; const g = (u, v, yy) => [a[0] + ux * (pu + u) + b.nx * v, yy, a[1] + uz * (pu + u) + b.nz * v], pw = min(1.25, (ul - du) / 2); if (pw > .8) { W.face([g(-pw, 1.3, 2.62), g(pw, 1.3, 2.62), g(pw, 0, 3.15), g(-pw, 0, 3.15)], 3, S); for (const s of [-1, 1]) { const c = g(s * (pw - .12), 1.15, 0), h = .1, A = [c[0] - ux * h - b.nx * h, c[2] - uz * h - b.nz * h], B = [c[0] + ux * h - b.nx * h, c[2] + uz * h - b.nz * h], C = [c[0] + ux * h + b.nx * h, c[2] + uz * h + b.nz * h], D = [c[0] - ux * h + b.nx * h, c[2] - uz * h + b.nz * h]; W.wall(B, A, 0, 2.66, 10, S); W.wall(C, B, 0, 2.66, 10, S); W.wall(D, C, 0, 2.66, 10, S); W.wall(A, D, 0, 2.66, 10, S); } } } }
    } else { const V = P.map(p => new THREE.Vector2(p[0], p[1])); const yy = k === 8 ? y : y - .45; for (const [a, bb, c] of THREE.ShapeUtils.triangulateShape(V, [])) W.face([[...P[a]], [...P[bb]], [...P[c]]].map(p => [p[0], yy, p[1]]), k === 8 ? 10 : 9, S); if (k === 8) P.forEach((a, i) => { const q = P[(i + 1) % n]; W.wall(a, q, y - .5, y + .15, 10, S); if (i % max(1, floor(n / 4)) === 0) { const x = a[0] + (b.c[0] - a[0]) * .1, z = a[1] + (b.c[1] - a[1]) * .1; W.wall([x - .15, z], [x + .15, z], 0, y, 10, S, true); W.wall([x, z - .15], [x, z + .15], 0, y, 10, S, true); } }); else if (k === 4 && b.A > 300) for (let i = 0; i < 4; i++) { const x = o.cx + o.x * o.hu * (hash(b.i + i) - .5) * 1.2, z = o.cz + o.z * o.hu * (hash(b.i + i) - .5) * 1.2, h = 1.1; if (!pip(x, z, P)) continue; const q = [[x - h, z - h], [x + h, z - h], [x + h, z + h], [x - h, z + h]]; q.forEach((a, j) => W.wall(a, q[(j + 1) % 4], y - .5, y + .9, 10, S)); W.face(q.map(p => [p[0], y + .9, p[1]]), 9, S); } }
    if (b.fence) for (const [a, q] of b.fence) W.wall(a, q, 0, 1.7, 8, [b.sd, 1.7, 1, 0], true);
  }
  function build(c) { const W = new Walls(); for (const b of c.l) house(W, b); const m = new THREE.Mesh(W.geo(), wmat); m.geometry.computeBoundingSphere(); m.castShadow = m.receiveShadow = true; scene.add(m); c.m = m; }
  let far = 700, last = null;
  function near(x, z, all) { // houses first, nearest first; a little work each frame
    const L2 = [...chunks.values()].map(c => [hypot(c.x - x, c.z - z), c]).sort((a, b) => a[0] - b[0]); let t = performance.now(); for (const [dd, c] of L2) { if (dd < far + CS * .7) { if (!c.m && (all || performance.now() - t < 5)) build(c); } else if (c.m && dd > far + CS * 2) { scene.remove(c.m); c.m.geometry.dispose(); c.m = null; } }
    if (last && !all && hypot(x - last[0], z - last[1]) < 22) return; last = [x, z];
    const cnt = { near: [0, 0], far: [0, 0] }; treeG.near(x, z, 560, t => { const dd = hypot(t[0] - x, t[1] - z); if (dd > 560) return; const w = dd < 105 ? 'near' : 'far', m = T[w][t[2]], i = cnt[w][t[2]]; if (i >= m.instanceMatrix.count) return; set(m, i, t[0], 0, t[1], t[0] * 7 % 6.28, t[3]); cnt[w][t[2]]++; }); for (const w of ['near', 'far']) for (const i of [0, 1]) { T[w][i].count = cnt[w][i]; T[w][i].instanceMatrix.needsUpdate = true; }
    let n = 0; lampG.near(x, z, 330, l => { if (n >= 420 || hypot(l[0] - x, l[1] - z) > 330) return; set(lampM, n, l[0], 0, l[1], l[2], l[3]); set(pools, n, l[0] + sin(l[2]) * 2.4, .02, l[1] + cos(l[2]) * 2.4, 0, 24 * l[3], 1); n++; }); lampM.count = pools.count = n; lampM.instanceMatrix.needsUpdate = pools.instanceMatrix.needsUpdate = true;
  }
  function update(dt, t, x, z) { U.time.value = t; for (const m of tiles) { const s = m.geometry.boundingSphere; m.visible = hypot(s.center.x - x, s.center.z - z) - s.radius < m.userData.reach; } near(x, z); sigT -= dt; if (sigT < 0) { sigT = .2; heads.forEach((h, i) => { const l = lightFor(h.s, h.g, t); for (let j = 0; j < 3; j++) bulbM.setColorAt(i * 3 + j, j === (l === 2 ? 0 : l === 1 ? 1 : 2) ? LC[l] : LC[3]); }); bulbM.instanceColor.needsUpdate = true; } for (const p of pages) p.material.emissiveIntensity = p.material.userData.e + U.night.value * .6; }
  // move a circle out of walls; returns how hard it was pushed
  function push(p, r, y = 0) { let hit = 0; for (let k = 0; k < 3; k++) { let any = false; segs.near(p.x, p.z, r, s => { if (y > s.h) return; const q = segDist(p.x, p.z, s.a, s.b), dd = q[0]; if (dd < r) { const nx = dd > .001 ? (p.x - q[1]) / dd : 1, nz = dd > .001 ? (p.z - q[2]) / dd : 0; p.x += nx * (r - dd); p.z += nz * (r - dd); hit = max(hit, r - dd); p.nx = nx; p.nz = nz; any = true; } }); posts.near(p.x, p.z, r + 1, s => { const dd = hypot(p.x - s.x, p.z - s.z), R2 = r + s.r; if (dd < R2 && dd > .001) { p.nx = (p.x - s.x) / dd; p.nz = (p.z - s.z) / dd; p.x += p.nx * (R2 - dd); p.z += p.nz * (R2 - dd); hit = max(hit, R2 - dd); any = true; } }); if (!any) break; } return hit; }
  function ray(x, z, dx, dz, L2, y = 1) { let b = L2; const X = x + dx * L2, Z = z + dz * L2; segs.near((x + X) / 2, (z + Z) / 2, L2 / 2 + 1, s => { if (y > s.h) return; const ex = s.b[0] - s.a[0], ez = s.b[1] - s.a[1], det = dx * ez - dz * ex; if (abs(det) < 1e-6) return; const t = ((s.a[0] - x) * ez - (s.a[1] - z) * ex) / det, u = ((s.a[0] - x) * dz - (s.a[1] - z) * dx) / det; if (t > 0 && t < b && u >= 0 && u <= 1) b = t; }); return b; }
  return { scene, near, update, push, ray, roads, edges, nodes, nearRoad, offRoad, inBld, inArea, areas, walks, walkG, parked, parkG, signals, heads, lightFor, shops: d.shops.map(([name, type, x, z, a, w]) => ({ name, type, x: x + sin(a) * 1.6, z: z + cos(a) * 1.6, a })), places: post, square, railP, stopS, blds, quad: d.quad, trees, lamps, set: v => { far = v; }, count: () => ({ houses: blds.length, trees: trees.length, lamps: lamps.length, parked: parked.length, blades: blades.length, names: names.size, posts: post.length }) };
}
// point and direction at distance s along a line
export function along(e, s) { const c = e.cum, p = e.p; let i = 1; if (c.length > 12) { let a = 1, b = c.length - 1; while (a < b) { const m = a + b >> 1; c[m] < s ? a = m + 1 : b = m; } i = a; } else while (i < c.length - 1 && c[i] < s) i++; const a = p[i - 1], b = p[i], l = c[i] - c[i - 1] || 1, t = (s - c[i - 1]) / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
