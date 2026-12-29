// Sparks, smoke, light, bolts, marks on walls, energy shields and the final picture grade.
import * as THREE from 'three';
import { prof } from './kit.js';
const { PI, random, min, max } = Math, R = (a, b) => a + random() * (b - a), V3 = THREE.Vector3;
export function makeFx(scene, wear) {
  /* ----- every particle is one draw call ----- */
  const N = 1400, P = Array.from({ length: N }, () => ({ l: 0, p: new V3(), v: new V3(), c: new THREE.Color() })); let head = 0;
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const at = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  const aP = at('iP', 4), aV = at('iV', 4), aC = at('iC', 4), aK = at('iK', 2);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { w: { value: wear } },
    vertexShader: `attribute vec4 iP,iV,iC;attribute vec2 iK;varying vec2 u;varying vec4 c;varying vec2 k;varying float rr;
void main(){u=position.xy;c=iC;k=iK;rr=iV.w;vec4 mv=viewMatrix*vec4(iP.xyz,1.);vec2 q=position.xy;
if(iK.x>1.5&&iK.x<2.5){vec3 sv=(viewMatrix*vec4(iV.xyz,0.)).xyz;float L=length(sv.xy);vec2 d=L>1e-4?sv.xy/L:vec2(0.,1.);mv.xyz+=sv*q.y*.5;mv.xy+=vec2(-d.y,d.x)*q.x*iP.w;}
else{float a=iV.w,s=sin(a),o=cos(a);mv.xy+=mat2(o,s,-s,o)*q*iP.w;}gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `varying vec2 u;varying vec4 c;varying vec2 k;varying float rr;uniform sampler2D w;
void main(){float r=length(u),a;if(k.x<.5)a=pow(max(0.,1.-r),2.2);else if(k.x<1.5){float n=texture2D(w,u*.22+rr*.37).g*.6+texture2D(w,u*.5-rr*.21).g*.4;a=smoothstep(1.,.15,r+(.5-n)*1.1);a*=a;}
else if(k.x<2.5)a=(1.-abs(u.x))*(1.-u.y*u.y);else if(k.x<3.5)a=smoothstep(.72,.93,r)*smoothstep(1.,.95,r);else{float t=atan(u.y,u.x);a=pow(max(0.,1.-r/(.45+.55*abs(sin(t*2.5+rr*9.)*cos(t*1.5+rr*4.)))),1.4);}
a*=c.a;if(a<.003)discard;gl_FragColor=vec4(c.rgb*a,a*(1.-k.y));}` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5; scene.add(mesh);
  // kinds: 0 glow, 1 smoke, 2 streak, 3 ring, 4 flash. add=1 adds light, add=0 covers what is behind
  function emit(kind, p, v, o) { const q = P[head = (head + 1) % N]; q.k = kind; q.p.copy(p); q.v.copy(v); q.l = q.L = o.life; q.s = o.size; q.g = o.grow || 0; q.c.copy(o.c); q.a = o.a ?? 1; q.add = o.add ?? 1; q.grav = o.grav || 0; q.drag = o.drag || 0; q.r = random() * 6.3; q.w = o.spin || 0; q.st = o.stretch || .04; q.f = o.fade || 1; }
  function update(dt) {
    let n = 0; for (const q of P) { if (q.l <= 0) continue; q.l -= dt; if (q.l <= 0) continue; const k = q.l / q.L; q.v.y -= q.grav * dt; if (q.drag) q.v.multiplyScalar(Math.exp(-q.drag * dt)); q.p.addScaledVector(q.v, dt); q.r += q.w * dt; const s = q.s + q.g * (1 - k), f = q.a * Math.pow(k, q.f) * (q.k === 1 ? min(1, (1 - k) * 8) : 1);
      aP.setXYZW(n, q.p.x, q.p.y, q.p.z, s); aV.setXYZW(n, q.v.x * q.st, q.v.y * q.st, q.v.z * q.st, q.r); aC.setXYZW(n, q.c.r, q.c.g, q.c.b, f); aK.setXY(n, q.k, q.add); n++; }
    g.instanceCount = n; for (const a of [aP, aV, aC, aK]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; }
    for (const l of lights) if (l.t > 0) { l.t -= dt; l.L.intensity = l.i * max(0, l.t / l.T); }
  }
  /* ----- a few lights shared by all flashes ----- */
  const lights = [0, 1].map(() => { const L = new THREE.PointLight('#fff', 0, 14, 1.8); scene.add(L); return { L, t: 0, T: 1, i: 0 }; }); let li = 0;
  function light(p, c, i, T = .1, r = 12) { let l = lights.find(x => x.t <= 0) || lights[li = (li + 1) % 2]; l.L.position.copy(p); l.L.color.copy(c); l.L.distance = r; l.t = l.T = T; l.i = i; l.L.intensity = i; }
  /* ----- energy bolts ----- */
  const bg = new THREE.SphereGeometry(1, 10, 8), bolts = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ fog: false }), 160); bolts.frustumCulled = false; bolts.setColorAt(0, new THREE.Color()); scene.add(bolts);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new V3(), Z = new V3(0, 0, 1), D = new V3(), t1 = new V3(), t2 = new V3(), white = new THREE.Color('#fff');
  function drawBolts(list) { let n = 0; for (const b of list) { if (n >= 160 || !b.r) continue; D.copy(b.v).normalize(); Q.setFromUnitVectors(Z, D); bolts.setMatrixAt(n, M.compose(b.p, Q, S.set(b.r, b.r, b.r * (b.long || 4)))); bolts.setColorAt(n++, b.hot); } bolts.count = n; bolts.instanceMatrix.needsUpdate = true; bolts.instanceColor.needsUpdate = true; }
  /* ----- marks left on walls ----- */
  const DN = 140, dm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: 'attribute vec4 iD;varying vec2 u;varying vec4 k;void main(){u=uv*2.-1.;k=iD;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;varying vec4 k;uniform sampler2D w;void main(){float r=length(u),n=texture2D(w,u*.3+k.x).g;float a=smoothstep(1.,.2,r+(n-.5)*.9);float c=smoothstep(.3,.12,r)*k.y;gl_FragColor=vec4(mix(vec3(.02),vec3(.004),c)+k.w*vec3(1.6,.5,.12)*smoothstep(.5,.0,r),max(a*.72,c)*k.z);}`, uniforms: { w: { value: wear } } });
  const dg = new THREE.PlaneGeometry(1, 1), iD = new THREE.InstancedBufferAttribute(new Float32Array(DN * 4), 4); dg.setAttribute('iD', iD); const decals = new THREE.InstancedMesh(dg, dm, DN); decals.frustumCulled = false; decals.renderOrder = 2; let di = 0; const dl = new Float32Array(DN); S.setScalar(0); for (let i = 0; i < DN; i++) decals.setMatrixAt(i, M.compose(D, Q, S)); scene.add(decals);
  function decal(p, n, size, hole = 1, heat = 0) { di = (di + 1) % DN; Q.setFromUnitVectors(Z, n); const q2 = new THREE.Quaternion().setFromAxisAngle(Z, random() * 6); decals.setMatrixAt(di, M.compose(t1.copy(p).addScaledVector(n, .012), Q.multiply(q2), S.setScalar(size))); decals.instanceMatrix.needsUpdate = true; iD.setXYZW(di, random(), hole, 1, heat); dl[di] = heat; iD.needsUpdate = true; }
  function cool(dt) { let c = false; for (let i = 0; i < DN; i++) if (dl[i] > 0) { dl[i] = max(0, dl[i] - dt * .8); iD.setW(i, dl[i]); c = true; } if (c) iD.needsUpdate = true; }

  /* ----- ready-made effects ----- */
  const C = { fire: new THREE.Color(5, 2.1, .6), hot: new THREE.Color(9, 5.5, 2.4), smoke: new THREE.Color(.13, .115, .11), dust: new THREE.Color(.42, .31, .24), spark: new THREE.Color(7, 3.6, 1.2), teal: new THREE.Color(.5, 5, 3.6), shield: new THREE.Color(1.2, 3.2, 5), blood: new THREE.Color(.3, .85, .62) };
  const rv = s => t2.set(R(-1, 1), R(-1, 1), R(-1, 1)).multiplyScalar(s);
  const rounds = []; C.round = new THREE.Color(9, 5.2, 1.7); C.brass = new THREE.Color(1.7, 1.05, .35);
  const fx = {
    C, emit, light, decal, drawBolts(list) { drawBolts(rounds.length ? list.concat(rounds) : list); }, update(dt) { update(dt); cool(dt); for (const r of rounds) { r.l -= dt; r.p.addScaledVector(r.v, dt); r.d += dt * 95; r.r = (.018 + r.d * .0058) * r.b; r.long = min(3.6, .5 + r.d * .5) / r.r; } for (let i = rounds.length; i--;) if (rounds[i].l <= 0) rounds.splice(i, 1); }, rv,
    // a glowing round that really flies, with a thin line of heat left behind it
    tracer(a, b, c = C.spark, big = 1) { D.subVectors(b, a); const L = D.length(); if (L < .6) return; D.divideScalar(L); const sp = 95; rounds.push({ p: a.clone(), v: D.clone().multiplyScalar(sp), l: L / sp, r: .016 * big, b: big, d: 0, long: 22, hot: C.round }); if (rounds.length > 60) rounds.shift(); const T = min(L, 16); emit(2, t1.copy(a).addScaledVector(D, T * .5), D.multiplyScalar(.01), { life: .2, size: .034 * big, c, stretch: T / .01, a: .75, fade: 1.4 }); },
    shell(p, v, s = 1) { emit(2, p, v, { life: .55, size: .011 * s, c: C.brass, grav: 11, stretch: .012, add: .1, fade: .3 }); },
    blood(p, d, c, n = 14) { for (let i = 0; i < n; i++) emit(2, p, rv(2.6).addScaledVector(d, R(-1, 5)), { life: R(.25, .6), size: R(.016, .034), c, grav: 11, stretch: .035, add: .25 }); for (let i = 0; i < 3; i++) emit(1, p, rv(.6).addScaledVector(d, R(0, 1.6)), { life: R(.35, .6), size: .1, grow: .5, c, add: .1, a: .55, drag: 2 }); },
    muzzle(p, d, c, s = 1) { emit(4, p, t1.copy(d).multiplyScalar(.5), { life: .045, size: .12 * s, c, fade: .5 }); emit(0, p, t1, { life: .05, size: .2 * s, c, a: .25 }); light(p, c, 5 * s, .06, 9); },
    impact(p, n, kind, big = 1) { const metal = kind !== 'dirt' && kind !== 'rock'; for (let i = 0; i < (metal ? 12 : 7); i++) emit(2, p, rv(2.6).addScaledVector(n, R(2, 5)), { life: R(.12, .4), size: .014, c: C.spark, grav: 12, stretch: .035 }); for (let i = 0; i < 2; i++) emit(1, p, rv(.4).addScaledVector(n, R(.5, 1.6)), { life: R(.4, .9), size: .12 * big, grow: .75 * big, c: metal ? C.smoke : C.dust, add: 0, a: .5, drag: 2, spin: R(-1, 1) }); decal(p, n, R(.1, .16) * big, 1, metal ? .5 : 0); },
    burn(p, n, c) { for (let i = 0; i < 5; i++) emit(2, p, rv(2.5).addScaledVector(n, R(1, 4)), { life: R(.15, .4), size: .012, c, grav: 7, stretch: .04 }); emit(0, p, t1.set(0, 0, 0), { life: .16, size: .45, c, a: .7 }); emit(1, p, rv(.2).addScaledVector(n, .6), { life: .7, size: .06, grow: .4, c: C.smoke, add: 0, a: .4 }); decal(p, n, R(.22, .34), 0, 1); light(p, c, 4, .12, 6); },
    hitBody(p, d, c) { for (let i = 0; i < 7; i++) emit(2, p, rv(1.6).addScaledVector(d, R(-3, 2)), { life: R(.2, .45), size: .016, c, grav: 11, stretch: .03, add: .3 }); emit(1, p, rv(.3), { life: .4, size: .06, grow: .28, c, add: .1, a: .3 }); },
    hitShield(p, d, c = C.shield) { emit(0, p, t1.set(0, 0, 0), { life: .16, size: .6, c, a: .9 }); emit(3, p, t1, { life: .22, size: .1, grow: .7, c, a: .8 }); for (let i = 0; i < 10; i++) emit(2, p, rv(3).addScaledVector(d, -2), { life: R(.1, .3), size: .016, c, grav: 5, stretch: .04 }); },
    pop(p, c = C.shield) { emit(3, p, t1.set(0, 0, 0), { life: .32, size: .4, grow: 2.2, c, a: .8 }); emit(0, p, t1, { life: .22, size: 1.8, c, a: .8 }); for (let i = 0; i < 26; i++) emit(2, p, rv(7), { life: R(.2, .6), size: .014, c, grav: 5, drag: 2, stretch: .05 }); light(p, c, 24, .25, 12); },
    boom(p, s = 1, c = C.fire) {
      emit(0, p, t1.set(0, 0, 0), { life: .16, size: 4.6 * s, c: C.hot, a: .9 }); emit(3, p, t1, { life: .34, size: .6, grow: 6.5 * s, c, a: .3 }); light(p, c, 130 * s, .45, 26 * s);
      for (let i = 0; i < 16 * s; i++) emit(1, t1.copy(p).add(rv(.4 * s)), rv(5 * s), { life: R(.25, .6), size: .4 * s, grow: 1.3 * s, c, a: .85, add: .75, drag: 5, spin: R(-3, 3) });
      for (let i = 0; i < 15 * s; i++) emit(1, t1.copy(p).add(rv(.6 * s)), rv(2.6 * s).add(D.set(0, R(.6, 2.4), 0)), { life: R(1.1, 2.7), size: .5 * s, grow: 2.3 * s, c: C.smoke, a: .62, add: 0, drag: 1.7, spin: R(-.8, .8) });
      for (let i = 0; i < 34 * s; i++) emit(2, p, rv(13).add(D.set(0, 3, 0)), { life: R(.3, 1.1), size: .017, c: C.spark, grav: 13, drag: .8, stretch: .035 });
    },
    plasmaBoom(p, s = 1, c = C.teal) { emit(0, p, t1.set(0, 0, 0), { life: .22, size: 4.2 * s, c, a: .9 }); emit(3, p, t1, { life: .4, size: .5, grow: 5.6 * s, c, a: .5 }); light(p, c, 110 * s, .5, 24 * s); for (let i = 0; i < 18 * s; i++) emit(1, t1.copy(p).add(rv(.4)), rv(4.5 * s), { life: R(.3, .8), size: .3 * s, grow: 1.1 * s, c, a: .6, add: .85, drag: 4 }); for (let i = 0; i < 30 * s; i++) emit(2, p, rv(11), { life: R(.3, .9), size: .02, c, grav: 6, drag: 1.4, stretch: .05 }); for (let i = 0; i < 6; i++) emit(1, p, rv(1.4), { life: R(.9, 1.8), size: .5, grow: 1.7, c: C.smoke, a: .4, add: 0, drag: 1.5 }); },
    dust(p, s = 1, n = 10) { for (let i = 0; i < n; i++) { const a = random() * 6.3; emit(1, t1.copy(p).add(D.set(Math.cos(a) * .4 * s, .1, Math.sin(a) * .4 * s)), t2.set(Math.cos(a) * R(1, 5) * s, R(.3, 1.6), Math.sin(a) * R(1, 5) * s), { life: R(.6, 1.8), size: .3 * s, grow: 1.4 * s, c: C.dust, a: .5, add: 0, drag: 2.6, spin: R(-1, 1) }); } },
    puff(p, v, c, s, L, add = 0, a = .5) { emit(1, p, v, { life: L, size: s, grow: s * 3, c, a, add, drag: 1.4, spin: R(-1, 1) }); },
    glow(p, c, s, L = .06, a = .5) { emit(0, p, t1.set(0, 0, 0), { life: L, size: s, c, a, fade: .6 }); },
  };
  return fx;
}
// A shimmering skin of energy over a body. k is how brightly it is lit right now.
export function shieldMat(color) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, t: { value: 0 }, c: { value: new THREE.Color(color) }, grow: { value: .035 } },
    vertexShader: `#include <common>\n#include <skinning_pars_vertex>\nuniform float grow;varying vec3 vN,vV,vO;void main(){vO=position;
#include <beginnormal_vertex>\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <defaultnormal_vertex>
vec3 transformed=position+normal*grow;\n#include <skinning_vertex>\n#include <project_vertex>\nvN=normalize(transformedNormal);vV=normalize(-mvPosition.xyz);}`,
    fragmentShader: `varying vec3 vN,vV,vO;uniform float k,t;uniform vec3 c;void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.8);vec2 p=vec2(vO.x+vO.z,vO.y)*17.;p.x+=mod(floor(p.y),2.)*.5;vec2 q=abs(fract(p)-.5);float h=smoothstep(.36,.5,max(q.x,q.y));float w=.5+.5*sin(vO.y*22.-t*17.);gl_FragColor=vec4(c*k*(f*2.4+h*.55*w+.12),1.);}` });
}
// A character's shadow: its own shape pressed flat onto the floor, away from the sun
export function flatShadow(sun) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp, uniforms: { o: { value: new V3() }, n: { value: new V3(0, 1, 0) }, s: { value: sun }, k: { value: .6 } },
    vertexShader: `#include <common>\n#include <skinning_pars_vertex>\nuniform vec3 o,n,s;varying float hh;void main(){
#include <skinbase_vertex>\nvec3 transformed=position;\n#include <skinning_vertex>\nvec4 w=modelMatrix*vec4(transformed,1.);float d=max(0.,dot(w.xyz-o,n));hh=d;w.xyz-=s*d/dot(s,n);w.xyz+=n*.02;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: 'uniform float k;varying float hh;void main(){gl_FragColor=vec4(.035,.03,.05,k*(1.-smoothstep(1.2,3.6,hh)*.45));}' });
}
export function bladeMesh(color = '#38ffc8') {
  const mk = s => prof([[.03, .035 * s], [.14, .11 * s], [.42, .14 * s], [.78, .07 * s], [.98, .015 * s], [.72, .03 * s], [.42, .062 * s], [.18, .05 * s]].map(p => p), .012, .004);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: new THREE.Color(color) } }, vertexShader: 'varying vec3 o,n,v;void main(){o=position;n=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 o,n,v;uniform float t;uniform vec3 c;void main(){float w=.6+.4*sin(o.z*34.-t*24.+sin(o.y*60.)*1.5);float e=smoothstep(1.,.6,o.z);gl_FragColor=vec4((c*2.2+vec3(.5))*w*(.5+.6*e),1.);}' });
  const g = new THREE.Group(); g.add(new THREE.Mesh(mk(1), m)); const b = new THREE.Mesh(mk(1).scale(1, -1, 1), m); g.add(b); g.userData.m = m; return g;
}
// Last step of every frame: sun rays, tone, colour, edges, grain
export const GRADE = {
  uniforms: { tDiffuse: { value: null }, aa: { value: new THREE.Vector2(0, 0) }, hs: { value: 0 }, t: { value: 0 }, sun: { value: new THREE.Vector3(.5, .5, 0) }, hurt: { value: 0 }, low: { value: 0 }, pop: { value: 0 }, dead: { value: 0 }, asp: { value: 1.6 }, expo: { value: .92 } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform vec2 aa;uniform float hs,t,hurt,low,pop,dead,asp,expo;uniform vec3 sun;
float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 aces(vec3 x){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=a*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(b*x,0.,1.);}
float lm(vec3 c){float l=dot(max(c,0.),vec3(.3,.59,.11));return sqrt(l/(l+.6));}
vec3 tap(vec2 p){return texture2D(tDiffuse,p).rgb;}
vec3 soft(vec3 m){float M=lm(m),a=lm(tap(u+aa*vec2(-.5,-.5))),b=lm(tap(u+aa*vec2(.5,-.5))),d=lm(tap(u+aa*vec2(-.5,.5))),e=lm(tap(u+aa*vec2(.5,.5)));float lo=min(M,min(min(a,b),min(d,e))),hi=max(M,max(max(a,b),max(d,e)));if(hi-lo<max(.03,hi*.09))return m;
vec2 g=vec2(-((a+b)-(d+e)),(a+d)-(b+e));g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+d+e)*.03,.004)),-8.,8.)*aa;vec3 A=.5*(min(tap(u-g/6.),vec3(12.))+min(tap(u+g/6.),vec3(12.))),B=A*.5+.25*(min(tap(u-g*.5),vec3(12.))+min(tap(u+g*.5),vec3(12.)));float l=lm(B);return l<lo||l>hi?A:B;}
void main(){vec2 c=u-.5;float r2=dot(c,c);float ab=(.0012+hurt*.006+pop*.012)*r2*4.;vec3 k=texture2D(tDiffuse,u).rgb;if(aa.x>0.)k=soft(k);if(hurt+pop>.02)k=vec3(texture2D(tDiffuse,u-c*ab*2.).r,k.g,texture2D(tDiffuse,u+c*ab*2.).b);k=max(k,0.);
if(sun.z>0.){vec2 d=(sun.xy-u)/8.;vec2 p=u+d*hh(gl_FragCoord.xy+t)*.9;vec3 s=vec3(0.);float w=1.;for(int i=0;i<7;i++){s+=max(vec3(0.),min(texture2D(tDiffuse,clamp(p,.002,.998)).rgb,vec3(6.))-1.15)*w;w*=.82;p+=d;}k+=s*vec3(1.,.72,.45)*.07*sun.z;}
k*=expo;k=aces(k*1.55);float L=dot(k,vec3(.3,.59,.11));k=mix(vec3(L),k,1.1-dead*.85);k=mix(k,k*k*(3.-2.*k),.22);k+=vec3(-.004,.002,.012)*(1.-L);
vec2 v=c*vec2(1.,.86);float vg=smoothstep(.3,.86,length(v));k*=1.-vg*.42;k=mix(k,mix(vec3(.75,.04,.02),vec3(.25,.65,1.),hs),clamp(hurt*smoothstep(.22,.75,length(v)),0.,.75));k=mix(k,vec3(.75,.1,.03),low*(.5+.5*sin(t*7.))*smoothstep(.4,.8,length(v))*.42);k+=vec3(.25,.6,1.)*pop*smoothstep(.2,.8,length(v))*.4;
k=mix(k*12.92,1.055*pow(max(k,1e-4),vec3(1./2.4))-.055,step(.0031308,k));k+=(hh(gl_FragCoord.xy+fract(t)*91.)-.5)*.022;gl_FragColor=vec4(k,1.);}`,
};
