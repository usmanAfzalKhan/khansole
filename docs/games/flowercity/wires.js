// Overhead wires that never shimmer. A real wire is thinner than one dot of the screen once it is far away, and then it breaks up and crawls.
// These always turn to face you, never get thinner than a dot, and grow fainter instead.
import * as THREE from '../../vendor/three/three.module.min.js';
import { hillify } from './hill.js';
const U = { H: { value: 700 } }; let M = null;
const mat = () => M ||= hillify(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: U,
  vertexShader: `attribute vec3 other;attribute vec2 k;uniform float H;varying float v,a;varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 o=modelMatrix*vec4(other,1.);o.y+=hillAt(o.xyz);
vec4 q=viewMatrix*p,r=viewMatrix*o;float d=max(-q.z,.5),px=2.*d/(projectionMatrix[1][1]*H),h=max(k.y*.5,px*.55)+px*.6;vec3 s=cross((r.xyz-q.xyz)*sign(k.x),q.xyz);q.xyz+=normalize(s+vec3(1e-6))*(abs(k.x)>1.5?-1.:1.)*h;
v=abs(k.x)>1.5?-1.:1.;a=min(1.,k.y*.5/(px*.55))*(1.-smoothstep(180.,420.,d));gl_Position=projectionMatrix*q;}`,
  fragmentShader: `varying float v,a;varying vec3 w;void main(){gl_FragColor=vec4(.028,.03,.033,a*(1.-smoothstep(.35,1.,abs(v)))*.95);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));
// list: [ax, ay, az, bx, by, bz, thickness]
export function wireMesh(L) { U.H.value = innerHeight; const n = L.length, P = new Float32Array(n * 12), O = new Float32Array(n * 12), K = new Float32Array(n * 8), I = []; L.forEach(([ax, ay, az, bx, by, bz, t], i) => { P.set([ax, ay, az, ax, ay, az, bx, by, bz, bx, by, bz], i * 12); O.set([bx, by, bz, bx, by, bz, ax, ay, az, ax, ay, az], i * 12); K.set([1, t, 2, t, -1, t, -2, t], i * 8); const q = i * 4; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('other', new THREE.BufferAttribute(O, 3)); g.setAttribute('k', new THREE.BufferAttribute(K, 2)); g.setIndex(I); g.computeBoundingSphere(); g.boundingSphere.radius += 90; const m = new THREE.Mesh(g, mat()); m.renderOrder = 3; return m; }
