// Far away on the horizon: downtown Toronto with the CN Tower, and the towers around Square One, each in its true direction from Mount Pleasant.
// Drawn several times taller than real life so you can make them out on a small screen.
import { sheetOf, once } from './lean.js';
import * as THREE from '../../vendor/three/three.module.min.js';
const A0 = 84, A1 = 134, W = 4096, H = 1024, R = 1360, K = 3.3;
export function makeSkyline(U) {
  const c = sheetOf(W, H); const x = c.getContext('2d'); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const X = a => (a - A0) / (A1 - A0) * W, B = H - 40; // red: how solid, green: lit windows, blue: light and dark faces
  const tower = (px, w, h, v = .5) => { w *= 2.1; h *= K; const y = B - h; x.fillStyle = `rgb(255,0,${v * 255 | 0})`; x.fillRect(px - w / 2, y, w, h + 40); x.fillStyle = `rgb(255,0,${min(255, v * 255 + 60) | 0})`; x.fillRect(px - w / 2, y, w * .35, h + 40); for (let k = y + 3; k < B - 2; k += 4) for (let q = px - w / 2 + 2; q < px + w / 2 - 1; q += 3.5) if (rnd() < .3) { x.fillStyle = `rgb(255,${120 + rnd() * 135 | 0},${v * 255 | 0})`; x.fillRect(q, k, 1.6, 1.8); } };
  const min = Math.min;
  // a low line of trees and roofs so nothing stands on air
  for (let q = 0; q < W; q += 7) { const a = A0 + (A1 - A0) * q / W, e = Math.max(0, 1 - Math.abs(a - 97.5) / 12, 1 - Math.abs(a - 125) / 7), h = (6 + rnd() * 14) * e; x.fillStyle = `rgb(255,0,${60 + rnd() * 40 | 0})`; if (h > 1) x.fillRect(q, B - h, 8, h + 40); }
  // downtown: tallest around King and Bay, thinning out to both sides
  for (let i = 0; i < 95; i++) { const u = (rnd() + rnd() + rnd()) / 1.5 - 1, a = 97.2 + u * 10, h = (18 + rnd() * 34) * (1.15 - Math.abs(u) * .75) + 6; tower(X(a), 7 + rnd() * 11, h, .25 + rnd() * .5); }
  for (const [a, w, h] of [[95.6, 13, 84], [96.3, 14, 76], [94.9, 14, 70], [96.9, 11, 66], [94.3, 10, 62]]) tower(X(a), w, h, .4);
  { x.save(); x.translate(X(99), B); x.scale(2.3, K); x.translate(0, -B); const p = 0, t = 158, f = (w0, w1, y0, y1, v = 95) => { x.fillStyle = `rgb(255,0,${v})`; x.beginPath(); x.moveTo(p - w0 / 2, B - y0); x.lineTo(p + w0 / 2, B - y0); x.lineTo(p + w1 / 2, B - y1); x.lineTo(p - w1 / 2, B - y1); x.fill(); }; f(13, 5, -40, t * .62); f(5, 17, t * .6, t * .63); f(17, 17, t * .63, t * .665, 170); f(17, 7, t * .665, t * .69); f(4.4, 3.4, t * .69, t * .81); f(6.6, 6.6, t * .8, t * .82, 170); f(2.6, 1, t * .82, t); x.fillStyle = 'rgb(255,255,120)'; x.fillRect(p - 8, B - t * .648, 16, 2); x.fillRect(p - 1.4, B - t, 2.8, 3); x.fillStyle = 'rgb(255,0,130)'; x.beginPath(); x.ellipse(p - 34, B - 9, 24, 13, 0, 0, 7); x.fill(); x.restore(); }
  // Square One: a tight group of condos, with the two curvy ones
  for (let i = 0; i < 34; i++) { const u = (rnd() + rnd()) - 1, a = 124.8 + u * 5; tower(X(a), 11 + rnd() * 9, (26 + rnd() * 34) * (1.1 - Math.abs(u) * .6), .3 + rnd() * .45); }
  for (const [a, h, o] of [[127.2, 82 * K, 0], [128.1, 74 * K, 2]]) { const p = X(a); for (let y = 0; y < h + 40; y++) { const w = 32 + 9 * Math.sin(y * .017 + o); x.fillStyle = `rgb(255,${y % 5 === 0 && y > 40 ? 90 : 0},${y % 5 < 2 ? 190 : 110})`; x.fillRect(p - w / 2 + 3 * Math.sin(y * .017 + o), B - y + 40 - (0), w, 1); } }
  const t = once(new THREE.CanvasTexture(c)); t.anisotropy = 4; t.minFilter = THREE.LinearMipmapLinearFilter; const rad = Math.PI / 180, g = new THREE.BufferGeometry(), P = [], T = [], I = [], n = 40, tall = R * (A1 - A0) * rad / W * H, y0 = -tall * 40 / H - 3;
  for (let i = 0; i <= n; i++) { const a = (A0 + (A1 - A0) * i / n) * rad; for (const k of [0, 1]) { P.push(Math.sin(a) * R, y0 + tall * k, -Math.cos(a) * R); T.push(i / n, k); } if (i < n) I.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, fog: false, stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 1, stencilFuncMask: 1, uniforms: { t: { value: t }, c: { value: new THREE.Color() }, z: { value: new THREE.Color() }, n: U.night }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D t;uniform vec3 c,z;uniform float n;void main(){vec4 q=texture2D(t,v);vec3 k=mix(c,z,.2+.2*q.b)*(.86+.2*q.b);k=mix(z*.98,k,smoothstep(.03,.085,v.y));k+=vec3(1.,.72,.4)*q.g*n*.55;gl_FragColor=vec4(k,q.a*.9);}` });
  const o = new THREE.Mesh(g, m); o.renderOrder = 41; o.frustumCulled = false; return o;
}
