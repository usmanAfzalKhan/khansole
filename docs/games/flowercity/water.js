// Water: slow crossing waves, the sky and the far bank reflected in it, a soft path of sunlight. One calculation per dot, no extra pictures, and it goes calm with distance so it never sparkles.
import * as THREE from 'three';
export const LAKE = `
float wh(vec2 p){p=fract(p*vec2(.1031,.1131));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
vec3 lake(vec2 p,vec3 V,float px,float t,vec3 sky,vec3 sun,float night,out vec3 body){
 vec2 w=p+vec2(wn(p*.09+t*.05),wn(p*.11-t*.04+7.))*6.,g=vec2(0);
 for(int i=0;i<5;i++){float n=float(i),f=.95*pow(1.75,n),a=2.1*n+.6;vec2 d=vec2(cos(a),sin(a));g+=d*cos(dot(w,d)*f+t*(.9+.45*n))*(.15-.018*n)/(1.+px*px*f*f*.5);}
 g*=.45+1.1*wn(p*.045+t*.03);
 vec3 N=normalize(vec3(-g.x,1.,-g.y)),R=reflect(-V,N);R.y=abs(R.y)+.015;
 float F=.035+.9*pow(1.-clamp(dot(N,V),0.,1.),4.2);
 vec3 c=mix(sky*1.04,sky*vec3(.5,.62,.8),smoothstep(.03,.75,R.y));
 c*=.86+.28*wn(R.xz/(R.y+.3)*1.3+3.);
 c=mix(c,vec3(.05,.075,.045)*(1.-night*.8),(1.-smoothstep(.03,.17,R.y))*.5);
 float s=max(dot(R,sun),0.);c+=vec3(1.,.9,.7)*(pow(s,26.)*.10+pow(s,170.)*.75/(1.+px*2.))*(1.-night*.85)/max(F,.25);
 body=mix(vec3(.010,.045,.050),vec3(.030,.075,.058),wn(p*.06+9.))*(1.+6.*max(0.,dot(g,g)));
 body*=clamp(1.+5.5*(g.x*.6+g.y*.8),.45,2.4);body+=vec3(.10,.17,.17)*smoothstep(.62,.8,wn(w*1.5+g*3.+t*.25))*smoothstep(.45,.7,wn(w*2.3-t*.3))/(1.+px*14.)*(1.-night*.8);
 return c*F;}
`;
// the sheet laid over ponds and rivers outside the first map
export function lakeMat(U) {
  const m = new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { uT: U.time, uS: U.sky, uSun: U.sun, uN: U.night });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vL;varying vec3 vP0;').replace('#include <project_vertex>', '#include <project_vertex>\nvL=position.xz;vP0=-mvPosition.xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vL;varying vec3 vP0;uniform float uT,uN;uniform vec3 uS,uSun;' + LAKE).replace('#include <color_fragment>', '#include <color_fragment>\n{vec3 V=normalize((vec4(vP0,0.)*viewMatrix).xyz),b;float px=max(length(dFdx(vL)),length(dFdy(vL)));vec3 r=lake(vL,V,px,uT,uS,uSun,uN,b);diffuseColor=vec4(b*(1.1-uN*.85)+r,.97);}'); };
  return m;
}
// fountains: drops thrown up that fall back, and rings where they land. One draw for all of them
export function makeFountain(scene, U, jets) {
  const N = 90, P = [], A = [], ring = []; jets.forEach(([x, z, h], j) => { for (let i = 0; i < N; i++) { P.push(x, .03, z); A.push((i * .618) % 1, (i * .387 + j * .21) % 1 * 6.283, h * (.82 + .36 * ((i * .271) % 1)), i % 3); } for (const k of [0, .33, .66]) ring.push([x, z, k]); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(A, 4)); g.computeBoundingSphere(); g.boundingSphere.radius += 4;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.time, uS: U.sky, uN: U.night, uH: { value: 600 } },
    vertexShader: 'attribute vec4 aD;uniform float uT,uH;varying float vA;void main(){float T=sqrt(aD.z*.2039)*2.,t=mod(uT+aD.x*T,T),v=4.905*T;vec3 p=position;float o=.05+t*(.13+.2*fract(aD.y*3.7));p.xz+=vec2(cos(aD.y),sin(aD.y))*o;p.y+=v*t-4.905*t*t;vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp((.16+.1*aD.w*.5+.12*t)*uH/-q.z,1.,46.);vA=(.34+.2*aD.w*.5)*smoothstep(0.,.08,t)*smoothstep(0.,.15,T-t)*clamp(90./-q.z-.6,0.,1.);}',
    fragmentShader: 'uniform vec3 uS;uniform float uN;varying float vA;void main(){vec2 p=gl_PointCoord-.5;p.x*=1.7;float d=1.-smoothstep(.12,.5,length(p));gl_FragColor=vec4(mix(uS,vec3(1.),.72)*(1.-uN*.55),d*vA);#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'.replace(';#include', ';\n#include') });
  const G = new THREE.Group(), o = new THREE.Points(g, m); scene.add(G); o.renderOrder = 7; o.onBeforeRender = (r, s, c) => { const v = r.getRenderTarget(); m.uniforms.uH.value = (v ? v.height : r.domElement.height) * c.projectionMatrix.elements[5] * .5; }; G.add(o);
  const rg = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.time, uS: U.sky, uN: U.night }, vertexShader: 'varying vec2 vU;varying float vK;uniform float uT;void main(){vU=uv-.5;vK=fract(uT*.42+float(gl_InstanceID)*.333);vec3 p=position*(.7+3.1*vK);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}', fragmentShader: 'varying vec2 vU;varying float vK;uniform vec3 uS;uniform float uN;void main(){float r=length(vU)*2.;float a=smoothstep(.72,.86,r)*(1.-smoothstep(.86,1.,r))*.32*(1.-vK)+(1.-smoothstep(.0,.55,r))*.16*(1.-vK);gl_FragColor=vec4(mix(uS,vec3(1.),.6)*(1.-uN*.6),a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }), ring.length);
  const M = new THREE.Matrix4(); ring.forEach(([x, z], i) => rg.setMatrixAt(i, M.makeTranslation(x, .05, z))); rg.renderOrder = 6; rg.computeBoundingSphere(); G.add(rg); return G;
}
export const JETS = [[163.6, 1095.2, 1.5], [160.6, 1094.6, 1.25], [165.6, 1092.4, 1.7]];
