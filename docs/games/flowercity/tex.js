// Every surface picture in the game is drawn here when it loads: grass, asphalt, concrete, cracks, leaves and bark.
import * as THREE from '../../vendor/three/three.module.min.js';
const { sin, cos, PI, floor, min, max, abs, hypot } = Math;
let sd = 7; const R = () => { sd = sd * 1664525 + 1013904223 >>> 0; return sd / 4294967296; };
const cv = n => { const c = document.createElement('canvas'); c.width = c.height = n; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const wrapT = (d, n, srgb) => { const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
// noise that repeats without a seam
function tile(n, cell, oct) { const o = new Float32Array(n * n); let a = 1, s = 0; for (let k = 0; k < oct; k++) { const m = floor(n / cell), g = new Float32Array(m * m).map(R); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * m, v = y / n * m, i = floor(u), j = floor(v); let f = u - i, h = v - j; f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h); const p = (q, w) => g[(w % m) * m + q % m]; o[y * n + x] += a * ((p(i, j) * (1 - f) + p(i + 1, j) * f) * (1 - h) + (p(i, j + 1) * (1 - f) + p(i + 1, j + 1) * f) * h); } s += a; a *= .55; cell = max(1, cell / 2); if (cell < 1) break; } return o.map(v => v / s); }
// draw something nine times so it wraps round the edges
const around = (c, n, x, y, r, f) => { for (const i of [-n, 0, n]) for (const j of [-n, 0, n]) if (x + i > -r && x + i < n + r && y + j > -r && y + j < n + r) { c.save(); c.translate(x + i, y + j); f(c); c.restore(); } };

function grass() {
  const n = 512, [c, g] = cv(n), a = tile(n, 64, 4); g.fillStyle = '#3b4226'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 26000; i++) { const x = R() * n, y = R() * n, k = a[floor(y) * n + floor(x)], l = 5 + R() * 11, t = R() * 6.28, d = R(), dry = R() < .13 + (k - .5) * .5, b = (.55 + .75 * i / 26000) * (.75 + k * .5), h = dry ? [150, 134, 84] : [88 + d * 30, 104 + d * 26, 50 + d * 18]; g.strokeStyle = `rgba(${h.map(v => floor(v * b)).join()},.85)`; g.lineWidth = .7 + R() * .9; const q = (R() - .5) * 5; around(g, n, x, y, 14, s => { s.beginPath(); s.moveTo(0, 0); s.quadraticCurveTo(cos(t) * l * .5 + q, sin(t) * l * .5 - q, cos(t) * l, sin(t) * l); s.stroke(); }); }
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(120,100,62,${.25 + R() * .4})`; around(g, n, R() * n, R() * n, 5, s => { s.rotate(R() * 6); s.fillRect(-2, -.7, 4, 1.4); }); }
  return wrapT(new Uint8Array(g.getImageData(0, 0, n, n).data), n, true);
}
// r asphalt, g concrete, b slow light and dark, a bumpy height
function hard() {
  const n = 512, d = new Uint8Array(n * n * 4), f = tile(n, 4, 2), m = tile(n, 64, 4), k = tile(n, 16, 3); const s = new Float32Array(n * n);
  for (let i = 0; i < 9000; i++) { const x = floor(R() * n), y = floor(R() * n), r = 1 + R() * 1.7, v = (R() < .5 ? -.45 : .4) * (.35 + R()); for (let j = -3; j <= 3; j++) for (let i2 = -3; i2 <= 3; i2++) if (hypot(i2, j) < r) s[((y + j + n) % n) * n + (x + i2 + n) % n] += v * (j + i2 < 0 ? 1.15 : .8); }
  for (let i = 0; i < n * n; i++) { const g = R(); d[i * 4] = 255 * min(1, max(0, .5 + s[i] * .42 + (f[i] - .5) * .4 + (g - .5) * .14)); d[i * 4 + 1] = 255 * min(1, max(0, .52 + (k[i] - .5) * .34 + (g - .5) * .13 + (s[i] < -.3 ? -.16 : 0))); d[i * 4 + 2] = 255 * m[i]; d[i * 4 + 3] = 255 * k[i]; }
  return wrapT(d, n);
}
// one 26 metre square of wear: r cracks and tar, g oil and tyre polish, b repair patches
// roads stay a clean grey: no cracks or dark patches, only very soft stains (the player asked)
function wear() {
  const n = 1024, [c, g] = cv(n); g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.globalCompositeOperation = 'lighter'; const line = (x, y, a, l, w, st, br) => { for (let i = 0; i < l; i++) { const nx = x + cos(a) * 7, ny = y + sin(a) * 7; around(g, n, x, y, 12, s => { s.strokeStyle = st; s.lineWidth = w * (.6 + R() * .8); s.beginPath(); s.moveTo(0, 0); s.lineTo(nx - x, ny - y); s.stroke(); }); x = (nx + n) % n; y = (ny + n) % n; a += (R() - .5) * .75; if (br && R() < .05) line(x, y, a + (R() < .5 ? 1 : -1) * (.6 + R() * .6), 5 + R() * 20, w * .7, st, 0); } };
  for (let i = 0; i < 0; i++) line(R() * n, R() * n, R() * 6.28, 30 + R() * 50, 1, 'rgba(190,0,0,1)', 1); for (let i = 0; i < 0; i++) line(R() * n, R() * n, floor(R() * 4) * PI / 2 + R() * .3, 40, 3.4, 'rgba(120,0,0,1)', 0);
  for (let i = 0; i < 60; i++) { const r = 5 + R() * 34, x = R() * n, y = R() * n, q = .04 + R() * .1; around(g, n, x, y, r, s => { const l = s.createRadialGradient(0, 0, 0, 0, 0, r); l.addColorStop(0, `rgba(0,255,0,${q})`); l.addColorStop(.6, `rgba(0,255,0,${q * .6})`); l.addColorStop(1, 'rgba(0,255,0,0)'); s.fillStyle = l; s.fillRect(-r, -r, 2 * r, 2 * r); }); }
  for (let i = 0; i < 0; i++) { const w = 60 + R() * 150, h = 40 + R() * 80; around(g, n, R() * n, R() * n, 220, s => { s.fillStyle = 'rgba(0,0,200,1)'; s.fillRect(0, 0, w, h); s.strokeStyle = 'rgba(120,0,0,1)'; s.lineWidth = 2.5; s.strokeRect(0, 0, w, h); }); }
  return wrapT(new Uint8Array(g.getImageData(0, 0, n, n).data), n);
}
// four pictures on one sheet: two leafy branches, a spruce branch, and bark. The edge colour is spread outwards so leaves have no white rim
function leaves() {
  const n = 1024, h = n / 2, [c, g] = cv(n);
  const leaf = (x, y, a, l, w, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .15, -w, l * .6, -w * .95, l, 0); g.bezierCurveTo(l * .6, w * .95, l * .15, w, 0, 0); g.fill(); g.strokeStyle = 'rgba(210,220,150,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .9, 0); g.stroke(); g.restore(); };
  for (const q of [0, 1]) { g.save(); g.beginPath(); g.rect(q * h, 0, h, h); g.clip(); const X = q * h + h / 2, Y = h / 2, tw = []; for (let i = 0; i < 15; i++) { const a = R() * 6.28, l = 80 + R() * 85; g.strokeStyle = '#4a3b29'; g.lineWidth = 3; g.beginPath(); g.moveTo(X, Y); const ex = X + cos(a) * l, ey = Y + sin(a) * l; g.quadraticCurveTo(X + cos(a + .4) * l * .5, Y + sin(a + .4) * l * .5, ex, ey); g.stroke(); tw.push([ex, ey, a, l]); }
    const N = q ? 330 : 420; for (let i = 0; i < N; i++) { const t = tw[floor(R() * tw.length)], k = .15 + R() * .95, x = X + (t[0] - X) * k + (R() - .5) * 74, y = Y + (t[1] - Y) * k + (R() - .5) * 74; if (hypot(x - X, y - Y) > h * .36) continue; const b = .42 + .62 * i / N + (R() - .5) * .2, w = R(), C = [92 + w * 42, 112 + w * 30, 42 + w * 16].map(v => floor(v * b)); leaf(x, y, t[2] + (R() - .5) * 2.6, 21 + R() * 15, 6.5 + R() * 4.5, `rgb(${C})`); } g.restore(); }
  { const X = 4, Y = h + h / 2; g.save(); g.beginPath(); g.rect(0, h, h, h); g.clip(); g.strokeStyle = '#3e3226'; g.lineWidth = 7; g.beginPath(); g.moveTo(X, Y); g.lineTo(h - 40, Y + 8); g.stroke(); for (let i = 0; i < 34; i++) { const k = i / 34, x = X + k * (h - 50), s = i % 2 ? 1 : -1, l = (1 - k * .82) * 190 + 16, a = s * (.75 + R() * .25); const ex = x + cos(a) * l, ey = Y + sin(a) * l; g.strokeStyle = '#3e3226'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, Y); g.lineTo(ex, ey); g.stroke(); for (let j = 0; j < l / 2.1; j++) { const t = j / (l / 2.1), b = .55 + R() * .6; g.strokeStyle = `rgb(${floor(58 * b)},${floor(82 * b)},${floor(56 * b)})`; g.lineWidth = 2; const px = x + (ex - x) * t, py = Y + (ey - Y) * t, na = a + (j % 2 ? .75 : -.75) + (R() - .5) * .4; g.beginPath(); g.moveTo(px, py); g.lineTo(px + cos(na) * 19, py + sin(na) * 19); g.stroke(); } } g.restore(); }
  { g.fillStyle = '#54473a'; g.fillRect(h, h, h, h); for (let i = 0; i < 1500; i++) { const x = h + R() * h, y = h + R() * h, b = R(); g.strokeStyle = b < .5 ? `rgba(28,22,17,${.2 + R() * .5})` : `rgba(142,126,106,${.1 + R() * .3})`; g.lineWidth = 1 + R() * 4; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + (R() - .5) * 14, y + 16, x + (R() - .5) * 14, y + 34, x + (R() - .5) * 10, min(n, y + 30 + R() * 50)); g.stroke(); } }
  const im = g.getImageData(0, 0, n, n), d = im.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 130) { const px = i / 4 % n, py = floor(i / 4 / n), sp = py > h; if (d[i + 3] < 8) { d[i] = sp ? 40 : 74; d[i + 1] = sp ? 58 : 90; d[i + 2] = sp ? 40 : 36; } }
  const t = new THREE.DataTexture(new Uint8Array(d), n, n); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
function blades() { const n = 256, [c, g] = cv(n); for (let i = 0; i < 95; i++) { const x = 14 + R() * (n - 28), l = 90 + R() * 150, b = .5 + R() * .6, dry = R() < .16, q = (R() - .5) * 90, w = 3 + R() * 3.5, C = dry ? [160, 144, 92] : [98, 116, 56]; g.fillStyle = `rgb(${C.map(v => floor(v * b))})`; g.beginPath(); g.moveTo(x - w, n); g.quadraticCurveTo(x - w * .6 + q * .3, n - l * .6, x + q, n - l); g.quadraticCurveTo(x + w * .8 + q * .3, n - l * .55, x + w, n); g.fill(); } const d = g.getImageData(0, 0, n, n).data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = 74; d[i + 1] = 88; d[i + 2] = 44; } const t = new THREE.DataTexture(new Uint8Array(d), n, n); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }
export const TX = {}; export function makeTextures() { if (!TX.grass) Object.assign(TX, { grass: grass(), hard: hard(), wear: wear(), leaf: leaves(), blade: blades() }); return TX; }

/* ---------- film look: one soft roll-off for bright light, cooler shadows, warmer highlights, haze that glows towards the sun ---------- */
const S = THREE.ShaderChunk;
S.tonemapping_pars_fragment = S.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 c ) {
  c *= toneMappingExposure; float l = dot( c, vec3( .2126, .7152, .0722 ) ); c = mix( vec3( l ), c, .86 );
  c = clamp( ( c * ( 2.51 * c + .03 ) ) / ( c * ( 2.43 * c + .59 ) + .14 ), 0., 1. ); l = dot( c, vec3( .2126, .7152, .0722 ) );
  c *= mix( vec3( .93, 1., 1.07 ), vec3( 1.045, 1., .93 ), smoothstep( .02, .55, l ) ); return c + vec3( .004, .005, .007 ) * ( 1. - l ); }`);
// nine shadow reads blended smoothly, so shadow edges have no steps
{ const s = S.shadowmap_pars_fragment, i = s.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), j = s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', i); if (i > 0 && j > i) S.shadowmap_pars_fragment = (s.slice(0, i) + `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
 vec2 tx = 1. / shadowMapSize, uq = shadowCoord.xy * shadowMapSize, fq = fract( uq ); uq = floor( uq ) + .5;
 vec2 wA = .75 - .5 * fq, wB = .25 + .5 * fq, pA = ( uq - 1. + .25 / wA ) * tx, pB = ( uq + .5 * fq / wB ) * tx; /* the graphics chip blends four of the nine reads in one go: the same picture from four reads */
 #define SR( P ) texture( shadowMap, vec3( P, shadowCoord.z ) )
 shadow = wA.y * ( wA.x * SR( pA ) + wB.x * SR( vec2( pB.x, pA.y ) ) ) + wB.y * ( wA.x * SR( vec2( pA.x, pB.y ) ) + wB.x * SR( pB ) );
 #undef SR
` + s.slice(j)).replace('uniform sampler2D directionalShadowMap', 'uniform highp sampler2DShadow directionalShadowMap').replace('float getShadow( sampler2D shadowMap', 'float getShadow( highp sampler2DShadow shadowMap'); }
S.fog_fragment = S.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', `
	#if defined( LAMBERT ) && NUM_DIR_LIGHTS > 0
	 vec3 fogC = fogColor + directionalLights[ 0 ].color * .1 * pow( max( dot( normalize( - vViewPosition ), directionalLights[ 0 ].direction ), 0. ), 7. );
	#else
	 vec3 fogC = fogColor;
	#endif
	fogFactor = max( fogFactor, .42 * ( 1. - exp( - vFogDepth * .0052 * min( 1., 800. / fogFar ) ) ) );
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogC, fogFactor );`);

/* ---------- one beam of light shared by everything: your headlights, or the torch in your hand ---------- */
// [place xyz, strength] [direction xyz, edge] [fall-off, warmth, 0, 0], as the camera sees it. A typed array is passed on by reference, so every material reads this one
export const BEAM = new Float32Array(12);
for (const k of ['lambert', 'standard', 'physical', 'phong']) THREE.ShaderLib[k].uniforms.uBm = { value: BEAM };
for (const k of ['lights_lambert_pars_fragment', 'lights_physical_pars_fragment']) S[k] = 'uniform vec4 uBm[ 3 ];\n' + S[k];
S.opaque_fragment = `
	#if defined( LAMBERT ) || defined( STANDARD )
	if ( uBm[ 0 ].w > 0. ) {
	 vec3 bV = - vViewPosition - uBm[ 0 ].xyz; float bD = length( bV ); bV /= max( bD, .01 );
	 float bC = dot( bV, uBm[ 1 ].xyz ), bE = uBm[ 1 ].w;
	 if ( bC > bE ) { float bS = smoothstep( bE, mix( bE, 1., .6 ), bC ); bS *= bS * uBm[ 0 ].w * smoothstep( .5, 1.7, bD ) / ( 1. + bD * bD * uBm[ 2 ].x );
	  outgoingLight += diffuseColor.rgb * mix( vec3( .92, .97, 1. ), vec3( 1., .88, .68 ), uBm[ 2 ].y ) * bS * ( .25 + .75 * abs( dot( normal, bV ) ) ); }
	}
	#endif
` + S.opaque_fragment;

/* ---------- trees made of leaf cards ---------- */
// calm leaves: how soft the leaf picture is, how full the crown, how even the colour. Rows of tiny bright holes sweeping past the car are what tires the eyes
export const LEAF = { value: new THREE.Vector4(1.5, 1, .5, 1) };
export function leafMat() {
  const m = new THREE.MeshLambertMaterial({ map: TX.leaf, alphaTest: .36, side: THREE.DoubleSide });
  m.onBeforeCompile = s => { s.uniforms.uT = m.userData.t; s.uniforms.uL = LEAF; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aC;varying vec4 vC;uniform float uT;uniform vec4 uL;').replace('#include <begin_vertex>', `#include <begin_vertex>
vC=aC;
#ifdef USE_INSTANCING
{vec3 ip=instanceMatrix[3].xyz;float hs=fract(sin(ip.x*1.7+ip.z*2.3)*431.);if(aC.a>.5){vC.rgb*=mix(vec3(.8,.9,.8),vec3(1.2,1.04,.8),hs);transformed.xz+=uT*0.*uL.w;}}
#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vC;uniform vec4 uL;').replace('#include <map_fragment>', 'float lf=step(.5,vC.a);vec4 tx=texture2D(map,vMapUv,uL.x*lf);tx.a*=1.+uL.y*lf;{vec2 q2=fract(vMapUv*2.);float ed=min(min(q2.x,1.-q2.x),min(q2.y,1.-q2.y));tx.a*=mix(1.,smoothstep(.015,.07,ed),lf);}tx.rgb=mix(tx.rgb,textureLod(map,vMapUv,6.).rgb,uL.z*lf);diffuseColor*=tx;').replace('#include <color_fragment>', 'diffuseColor.rgb*=vC.rgb;').replace('#include <alphatest_fragment>', 'diffuseColor.a*=1.+min(vFogDepth*.012,1.1);\n#include <alphatest_fragment>').replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{float th=pow(max(dot(normalize(-vViewPosition),directionalLights[0].direction),0.),3.);reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.15,1.05,.5)*directionalLights[0].color*(.05+.3*th)*step(.5,vC.a);}'); };
  return m;
}
const Q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
export function cards() { const P = [], N = [], T = [], C = []; const v = new THREE.Vector3(), e = new THREE.Euler();
  return { card(x, y, z, w, h, rx, ry, rz, box, nr, col, a = 1) { e.set(rx, ry, rz); for (const [i, j] of Q) { v.set(i * w, j * h, 0).applyEuler(e); P.push(x + v.x, y + v.y, z + v.z); const l = hypot(...nr) || 1; N.push(nr[0] / l, nr[1] / l, nr[2] / l); T.push(box[0] + (i + 1) / 2 * box[2], box[1] + (j + 1) / 2 * box[3]); C.push(...col, a); } },
    tube(p, q, r0, r1, n = 6) { const d = v.clone().set(q[0] - p[0], q[1] - p[1], q[2] - p[2]), l = d.length(); d.normalize(); const u = new THREE.Vector3(abs(d.y) > .9 ? 1 : 0, abs(d.y) > .9 ? 0 : 1, 0).cross(d).normalize(), w = d.clone().cross(u); const ring = (o, r, t) => { const c = cos(t), s = sin(t); return [[o[0] + (u.x * c + w.x * s) * r, o[1] + (u.y * c + w.y * s) * r, o[2] + (u.z * c + w.z * s) * r], [u.x * c + w.x * s, u.y * c + w.y * s, u.z * c + w.z * s]]; }; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, A = ring(p, r0, a), B = ring(p, r0, b), D = ring(q, r1, b), E = ring(q, r1, a), k = i / n, k2 = (i + 1) / n, vv = min(.94, l / 3.2); for (const [o, tu, tv] of [[A, k, 0], [B, k2, 0], [D, k2, vv], [A, k, 0], [D, k2, vv], [E, k, vv]]) { P.push(...o[0]); N.push(...o[1]); T.push(.51 + tu * .48, .51 + tv * .47); C.push(1, 1, 1, 0); } } },
    tri(L, box) { for (const [x, y, z, a, h, c] of L) { P.push(x, y, z); N.push(a, h, c); T.push(box[0], box[1]); const s = .5 + .3 * max(0, h + .4); C.push(s, s, s * .9, 1); } },
    geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 4)); return g; } }; }
const LA = [.004, .004, .492, .492], LB = [.504, .004, .492, .492], SP = [.004, .504, .492, .492];
// a full leaf spot in the picture, for the solid inside of a crown: no bright holes of sky sweeping past
let spot = null; const solid = () => { if (spot) return spot; const { data: d, width: n } = TX.leaf.image; let b = [-1, .25, .25]; for (let y = 24; y < n / 2 - 24; y += 6) for (let x = 24; x < n / 2 - 24; x += 6) { let m = 255; for (const [i, j] of [[0, 0], [-7, 0], [7, 0], [0, -7], [0, 7], [-5, -5], [5, 5]]) m = min(m, d[((y + j) * n + x + i) * 4 + 3]); if (m > b[0]) b = [m, x / n, y / n]; } return spot = [b[1], b[2], .0005, .0005]; };
export function core(b, cy, rx, ry, m = 7, k = 5) { const at = (i, j) => { const t = i / m * 2 * PI, u = -PI / 2 + j / k * PI; return [cos(u) * cos(t), sin(u), cos(u) * sin(t)]; }; for (let j = 0; j < k; j++) for (let i = 0; i < m; i++) b.tri([[i, j], [i, j + 1], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i + 1, j]].map(([p, q]) => { const d = at(p, q), l = 1 + .12 * sin(p % m * 2.4 + q * 1.7); return [d[0] * rx * l, cy + d[1] * ry * l, d[2] * rx * l, ...d]; }), solid()); }
export function maple(far) { sd = 41; const b = cards(), tips = []; b.tube([0, 0, 0], [.05, 2.3, .03], .19, .13, far ? 4 : 8); if (!far) b.tube([0, 0, 0], [0, .25, 0], .3, .19, 8); b.tube([.05, 2.3, .03], [-.05, 4.4, 0], .13, .06, far ? 3 : 6);
  const nb = far ? 4 : 9; for (let i = 0; i < nb; i++) { const a = i * 2.4 + R() * .5, y = 1.9 + i / nb * 2.2, l = 1.5 + R() * .6 - i / nb * .5, p = [0, y, 0], q = [cos(a) * l, y + .7 + R() * .8, sin(a) * l]; b.tube(p, q, .07, .025, far ? 3 : 4); tips.push(q); }
  core(b, 4.3, far ? 1.35 : 1.6, far ? 1.05 : 1.3, far ? 5 : 8, far ? 3 : 5); const n = far ? 17 : 92; for (let i = 0; i < n; i++) { const u = 1 - 2 * (i + .5) / n, t = i * 2.39996, r = Math.sqrt(1 - u * u), k = far ? .62 : i % 4 === 0 ? .45 : .72 + R() * .34, lump = 1 + .16 * sin(t * 1.7 + u * 5), x = cos(t) * r * 1.95 * k * lump, y = 4.35 + u * 1.75 * k * lump, z = sin(t) * r * 1.95 * k * lump, s = (far ? 1.35 : .66) * (.8 + R() * .45), sh = .62 + .45 * max(0, (y - 2.8) / 3.2) + (k < .5 ? -.2 : 0), w = .92 + R() * .2; b.card(x, y, z, s, s, (R() - .5) * 1.4, R() * 6.28, R() * 6.28, i % 2 ? LA : LB, [x, (y - 3.9) * 1.1 + .4, z], [sh * w, sh, sh * .9]); } return b.geo(); }
export function spruce(far) { sd = 97; const b = cards(); b.tube([0, 0, 0], [0, 6.6, 0], .16, .02, far ? 3 : 6); const rows = far ? 7 : 15; for (let i = 0; i < rows; i++) { const k = i / rows, y = .75 + k * 5.7, l = 1.75 * (1 - k) ** .85 + .22, n = far ? 4 : max(4, floor(8 - k * 4)); for (let j = 0; j < n; j++) { const a = (j + i * .37) / n * 2 * PI + R() * .3, sh = .68 + k * .45 + R() * .15, d = [cos(a), 0, sin(a)], w = l / 2 * (.9 + R() * .25); b.card(d[0] * w, y - w * .28, d[2] * w, w, w * .62, 0, -a, -.3, SP, [d[0], .75, d[2]], [sh, sh, sh]); if (!far) b.card(d[0] * w * .9, y - w * .3, d[2] * w * .9, w * .9, w * .5, 1.35, 0, 0, SP, [d[0], .8, d[2]], [sh, sh, sh].map(v => v * .9), 1); } } b.card(0, 6.6, 0, .4, .16, 0, 0, PI / 2, SP, [0, 1, 0], [1, 1, 1]); return b.geo(); }
export function shrub(k) { sd = 12 + k * 31; const b = cards(); if (k === 0) { for (let i = 0; i < 26; i++) { const y = .15 + i / 26 * 1.7, r = .34 * (1 - (y / 2) ** 2), a = i * 2.4; b.card(cos(a) * r * .55, y, sin(a) * r * .55, .34, .2, 0, -a, PI / 2 - .25, SP, [cos(a), .5, sin(a)], [.95, 1, .85]); } return b.geo(); }
  for (let i = 0; i < 20; i++) { const u = (i + .5) / 20, t = i * 2.4, r = Math.sqrt(1 - u * u) * .4, x = cos(t) * r, z = sin(t) * r, y = .12 + u * .46, s = .62 + u * .45; b.card(x, y, z, .27, .25, (R() - .5) * 1.2, R() * 6, R() * 6, i % 2 ? LA : LB, [x, .35 + u * .4, z], [s * .82, s * .9, s * .8]); } if (k === 2) for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .15 + R() * .28, c = [[2.6, .55, .8], [2.6, 1.7, .5], [2.3, 2, 2.4]][i % 3]; b.card(cos(a) * r, .5 + R() * .18, sin(a) * r, .06, .06, 0, R() * 6, 0, [.2, .2, .03, .03], [cos(a), 1.4, sin(a)], c); } return b.geo(); }

/* ---------- blades of grass round your feet. A small top-down picture of the ground says where grass may grow ---------- */
export function makeGrass(scene, tiles, U) {
  const SZ = 60, N = 5200, rt = new THREE.WebGLRenderTarget(256, 256, { stencilBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), oc = new THREE.OrthographicCamera(-SZ / 2, SZ / 2, SZ / 2, -SZ / 2, .1, 50); oc.up.set(0, 0, -1); oc.layers.set(3); for (const t of tiles) t.layers.enable(3);
  const mm = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp, vertexShader: 'attribute vec4 aC;varying float k;void main(){k=aC.a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float k;void main(){gl_FragColor=vec4(k<1.5?1.:0.,0.,0.,1.);}' });
  const uP = { value: new THREE.Vector2() }, uC = { value: new THREE.Vector2() }, P = [], NN = [], T = [], O = []; sd = 5; for (let i = 0; i < N; i++) { const ox = R() * SZ, oz = R() * SZ, a = R() * PI, w = .16 + R() * .12, h = .1 + R() * .13; for (const [u, v] of Q) { P.push(cos(a) * u * w, (v + 1) / 2 * h, sin(a) * u * w); NN.push(0, 1, 0); T.push((u + 1) / 2, .99 - (v + 1) / 2 * .98); O.push(ox, oz, h); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('aO', new THREE.Float32BufferAttribute(O, 3));
  const m = new THREE.MeshLambertMaterial({ map: TX.blade, alphaTest: .4, side: THREE.DoubleSide }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { uP, uC, uT: U.time, uNi: U.night, uM: { value: rt.texture } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aO;uniform vec2 uP,uC;uniform float uT,uNi;uniform sampler2D uM;varying float vH;').replace('#include <begin_vertex>', `vec2 gp=mod(aO.xy-uP,${SZ}.)+uP-${SZ / 2}.;vec2 mu=(gp-uC)/${SZ}.+.5;float ok=texture2D(uM,vec2(mu.x,1.-mu.y)).r*step(abs(mu.x-.5),.49)*step(abs(mu.y-.5),.49);float dd=distance(gp,uP);ok*=(1.-smoothstep(15.,27.,dd))*(1.-smoothstep(.25,.7,uNi));vec3 transformed=position*(.75+.25*ok)*ok;vH=position.y/aO.z;transformed.xz+=vec2(sin(uT*1.7+gp.x*.6+gp.y*.4),cos(uT*1.3+gp.y*.7))*.03*vH*ok;transformed.xz+=gp;`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <color_fragment>', 'diffuseColor.rgb*=.86+.26*vH;').replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); };
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; scene.add(mesh); let done = false, idle = 0;
  return { mesh, step(r, x, z) { uP.value.set(x, z); if (done && ++idle < 60 && hypot(uC.value.x - x, uC.value.y - z) < 3) return; done = true; idle = 0; /* looked at again every second: the ground here may only just have been laid */ uC.value.set(x, z); oc.position.set(x, 20, z); oc.lookAt(x, 0, z); oc.updateMatrixWorld(); const o = scene.overrideMaterial, f = scene.fog, sh = r.shadowMap.autoUpdate; scene.overrideMaterial = mm; scene.fog = null; r.shadowMap.autoUpdate = false; r.setRenderTarget(rt); r.setClearColor(0, 1); r.clear(); r.render(scene, oc); r.setRenderTarget(null); scene.overrideMaterial = o; scene.fog = f; r.shadowMap.autoUpdate = sh; } };
}
