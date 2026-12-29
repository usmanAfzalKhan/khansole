// Glow around lights, sun shafts, and light beams. Anything that costs too much for this computer is dropped on its own.
import * as THREE from 'three';
const { min, max, round, sin, cos, hypot } = Math;
export function makeFx(R, scene, U) {
  const HF = THREE.HalfFloatType, rt = new THREE.WebGLRenderTarget(4, 4, { type: HF, samples: 4 }), a = new THREE.WebGLRenderTarget(4, 4, { type: HF, depthBuffer: false }), b = a.clone(); let w = 0, h = 0, tick = 0;
  const cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const quad = new THREE.Mesh(tri); quad.frustumCulled = false; const sc = new THREE.Scene(); sc.add(quad);
  const vs = 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', mat = (u, f, o = {}) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: 'varying vec2 v;' + f, depthTest: false, depthWrite: false, ...o });
  const V2 = (x = 0, y = 0) => new THREE.Vector2(x, y);
  const bright = mat({ t: { value: rt.texture }, p: { value: V2() }, k: { value: 1 } }, 'uniform sampler2D t;uniform vec2 p;uniform float k;void main(){vec3 c=min(texture2D(t,v+p*vec2(-1.,-1.)).rgb,vec3(6.))+min(texture2D(t,v+p*vec2(1.,-1.)).rgb,vec3(6.))+min(texture2D(t,v+p).rgb,vec3(6.))+min(texture2D(t,v+p*vec2(-1.,1.)).rgb,vec3(6.));c*=.25;if(!(c.r+c.g+c.b<60.))c=vec3(0.);float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(k,k*2.2,l),smoothstep(k*.75,k*1.5,l));}', { toneMapped: false });
  const blur = mat({ t: { value: null }, p: { value: V2() } }, 'uniform sampler2D t;uniform vec2 p;void main(){vec4 c=max(texture2D(t,v),0.)*.227;c+=(texture2D(t,v+p*1.385)+texture2D(t,v-p*1.385))*.316;c+=(texture2D(t,v+p*3.231)+texture2D(t,v-p*3.231))*.0702;gl_FragColor=c;}', { toneMapped: false });
  const last = mat({ t: { value: rt.texture }, g: { value: a.texture }, s: { value: new THREE.Vector3() }, c: { value: new THREE.Color() }, gl: { value: 1 }, T: U.time, asp: { value: 1 }, p: { value: V2() } }, `uniform sampler2D t,g;uniform vec2 p;vec3 S(vec2 u){return min(texture2D(t,u).rgb,vec3(8.));}float Y(vec3 c){float l=dot(c,vec3(.3,.59,.11));return sqrt(l/(1.+l));}
// smooth stair-stepped edges: find the direction of the edge and blend along it
vec3 aa(vec2 u){vec3 M=S(u);float m=Y(M),a=Y(S(u+p*vec2(-.75,-.75))),b=Y(S(u+p*vec2(.75,-.75))),c=Y(S(u+p*vec2(-.75,.75))),d=Y(S(u+p*vec2(.75,.75))),lo=min(m,min(min(a,b),min(c,d))),hi=max(m,max(max(a,b),max(c,d)));if(hi-lo<max(.02,hi*.07))return M;vec2 D=vec2(-((a+b)-(c+d)),(a+c)-(b+d));D=clamp(D/(min(abs(D.x),abs(D.y))+max((a+b+c+d)*.03,.004)),-7.,7.)*p;vec3 A=.5*(S(u+D*(1./3.-.5))+S(u+D*(2./3.-.5))),B=A*.5+.25*(S(u-D*.5)+S(u+D*.5));float y=Y(B);return y<lo||y>hi?A:B;}
uniform vec3 s,c;uniform float gl,T,asp;float h(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){vec3 k=aa(v);vec4 q=texture2D(g,v);k+=q.rgb*gl;if(s.z>0.){vec2 d=(s.xy-v)/14.;vec2 u=v+d*h(gl_FragCoord.xy+T);float o=0.,w=1.;for(int i=0;i<14;i++){o+=texture2D(g,u).a*w;w*=.93;u+=d;}float r=length((v-s.xy)*vec2(asp,1.));k+=c*o/9.*s.z*(.35+.65*exp(-r*2.2));}
float e=length((v-.5)*vec2(1.05,.95));k*=1.-.32*smoothstep(.42,.86,e);gl_FragColor=vec4(k,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor.rgb+=(h(gl_FragCoord.xy+fract(T)*91.)-.5)*.007;}`);
  const pass = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(sc, cam2); };
  const p = new THREE.Vector3(), q = new THREE.Vector3();
  return { level: 2, scale: 1, get samples() { return rt.samples; }, set samples(n) { if (rt.samples !== n) { rt.samples = n; rt.dispose(); } },
    draw(cam, sun, night, rain) {
      const s = R.getDrawingBufferSize(V2()); last.uniforms.p.value.set(1 / (s.x * this.scale), 1 / (s.y * this.scale)); s.x = max(4, round(s.x * this.scale)); s.y = max(4, round(s.y * this.scale)); if (s.x !== w || s.y !== h) { w = s.x; h = s.y; rt.setSize(w, h); a.setSize(max(1, w >> 2), max(1, h >> 2)); b.setSize(max(1, w >> 2), max(1, h >> 2)); }
      if (this.level < 1) { R.setRenderTarget(rt); R.render(scene, cam); last.uniforms.gl.value = 0; last.uniforms.s.value.z = 0; pass(last, null); return; }
      R.setRenderTarget(rt); R.render(scene, cam); bright.uniforms.p.value.set(1 / w, 1 / h); bright.uniforms.k.value = 1.5 - night * .85; pass(bright, a); blur.uniforms.t.value = a.texture; blur.uniforms.p.value.set(4 / w, 0); pass(blur, b); blur.uniforms.t.value = b.texture; blur.uniforms.p.value.set(0, 4 / h); pass(blur, a); blur.uniforms.t.value = a.texture; blur.uniforms.p.value.set(9 / w, 0); pass(blur, b); blur.uniforms.t.value = b.texture; blur.uniforms.p.value.set(0, 9 / h); pass(blur, a);
      p.copy(cam.position).addScaledVector(sun.v, 500).project(cam); cam.getWorldDirection(q); const f = q.dot(sun.v); last.uniforms.s.value.set(p.x * .5 + .5, p.y * .5 + .5, f > .15 && night < .8 ? min(1, (f - .15) * 1.6) * .42 * (1 - night) : 0); last.uniforms.c.value.copy(sun.c); last.uniforms.gl.value = .5 - night * .15; last.uniforms.asp.value = w / h; pass(last, null);
    } };
}
// a soft cone of lit dust, brightest at the lamp
export function beamMat(U, k) { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { n: U.night, k: { value: k }, T: U.time }, vertexShader: 'varying float y,e;varying vec3 w;void main(){y=uv.y;vec4 p=instanceMatrix*vec4(position,1.);w=p.xyz;vec4 q=modelViewMatrix*p;vec3 N=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);e=abs(dot(N,normalize(-q.xyz)))*.98+.01;e*=1.-smoothstep(60.,140.,-q.z);gl_Position=projectionMatrix*q;}', fragmentShader: 'varying float y,e;varying vec3 w;uniform float n,k,T;void main(){float d=.8+.2*sin(w.x*3.+T*.6)*sin(w.y*4.-T*.4)*sin(w.z*3.);gl_FragColor=vec4(vec3(1.,.66,.3)*n*k*y*y*pow(max(e,1e-3),1.6)*d,1.);\n#include <colorspace_fragment>\n}' }); return m; }
