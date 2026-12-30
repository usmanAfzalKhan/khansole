// The shape of the land. Everything in the game thinks in "metres above the ground here"; this file knows how high the ground is.
// Heights come from the City of Brampton's half metre contour lines, stored every 8 m as centimetres.
import * as THREE from 'three';
const { floor, min, max, hypot, abs, sin, cos, PI } = Math;
const X0 = -2840, Z0 = -2800, C = 8, NX = 632, NZ = 664; let D = new Float32Array(NX * NZ);
// the wider land around it, 16 m apart and in steps of 2 cm: Georgetown to Bovaird, and up to Boston Mills
export const FX = -8440, FZ = -18960, FC = 16, FNX = 1568, FNZ = 1833, RECT = [FX, FZ, FX + (FNX - 1) * FC, FZ + (FNZ - 1) * FC]; let E = null; const RIM = 48, XE = X0 + (NX - 1) * C, ZE = Z0 + (NZ - 1) * C;
export const UC = { value: 0 }, tex = { value: null }, texLow = { value: null }, tFar = { value: null }, tFarLow = { value: null };
export async function loadLand(url) { const r = await fetch(url); if (!r.ok) throw Error('land ' + r.status); const a = new Int16Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), e = new Float32Array(a.length), h = new Uint16Array(a.length); /* stored as steps from the neighbour on the left, so it packs small */ for (let j = 0, k = 0; j < FNZ; j++) for (let i = 0; i < FNX; i++, k++) { a[k] += i ? a[k - 1] : j ? a[k - FNX] : 0; h[k] = THREE.DataUtils.toHalfFloat(e[k] = a[k] / 50); } E = e; const mk = d => { const t = new THREE.DataTexture(d, FNX, FNZ, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }; tFar.value = mk(h); tFarLow.value = mk(low(e, h, FNX, FNZ)); }
function low(D, h, NX, NZ) { const g = h.slice(); for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i, tw = max(abs(D[k] + D[k + NX + 1] - D[k + 1] - D[k + NX]), abs(D[k] + D[k - NX - 1] - D[k - 1] - D[k - NX])), b = max(tw, 2 * D[k] - D[k - 1] - D[k + 1], 2 * D[k] - D[k - NX] - D[k + NX]); if (b > .2) g[k] = THREE.DataUtils.toHalfFloat(D[k] - min(b * .22, 1.2)); } return g; }
export async function loadHill(url) { const a = new Int16Array(await (await fetch(url)).arrayBuffer()); for (let i = 0; i < D.length; i++) D[i] = a[i] / 100; const h = new Uint16Array(D.length); for (let i = 0; i < D.length; i++) h[i] = THREE.DataUtils.toHalfFloat(D[i]); const t = new THREE.DataTexture(h, NX, NZ, THREE.RedFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; tex.value = t;
  // the same heights for the hidden depth layer, pulled down only as far as the ground bends, so it never pokes through and never lets land behind a hill show in front of it
  const g = low(D, h, NX, NZ);
  const u = new THREE.DataTexture(g, NX, NZ, THREE.RedFormat, THREE.HalfFloatType); u.minFilter = u.magFilter = THREE.LinearFilter; u.needsUpdate = true; texLow.value = u; }
// bare ground
function H1(x, z) { const u = min(max((x - X0) / C, 0), NX - 1.001), v = min(max((z - Z0) / C, 0), NZ - 1.001), i = floor(u), j = floor(v), a = u - i, b = v - j, k = j * NX + i; return (D[k] * (1 - a) + D[k + 1] * a) * (1 - b) + (D[k + NX] * (1 - a) + D[k + NX + 1] * a) * b; }
function H2(x, z) { const u = min(max((x - FX) / FC, 0), FNX - 1.001), v = min(max((z - FZ) / FC, 0), FNZ - 1.001), i = floor(u), j = floor(v), a = u - i, b = v - j, k = j * FNX + i; return (E[k] * (1 - a) + E[k + 1] * a) * (1 - b) + (E[k + FNX] * (1 - a) + E[k + FNX + 1] * a) * b; }
export function H(x, z) { const e = min(x - X0, XE - x, z - Z0, ZE - z) / RIM; if (!E || e >= 1) return H1(x, z); if (e <= 0) return H2(x, z); return H1(x, z) * e + H2(x, z) * (1 - e); }
export const decks = [], bumps = [];
export function setDecks(br, bu) {
  decks.length = bumps.length = 0; for (const [k, ax, az, bx, bz, w, ya, yb] of br) { const l = hypot(bx - ax, bz - az); decks.push({ k, ax, az, bx, bz, w, ya, yb, l, ux: (bx - ax) / l, uz: (bz - az) / l, x: (ax + bx) / 2, z: (az + bz) / 2, r: hypot(l, w) / 2 + 2 }); }
  for (const d of decks) if (d.k === 1 || d.k === 2 || d.k === 4) { d.ya = H(d.ax, d.az); d.yb = H(d.bx, d.bz); }
  for (const [t, x, z, a, l] of bu) bumps.push({ t, x, z, a, s: sin(a), c: cos(a), h: t ? .1 : .085, l: t ? 2.6 : .75 });
}
const lv = (d, f) => { const t = min(max(f / d.l, 0), 1); return d.ya + (d.yb - d.ya) * t + (d.k === 2 ? .16 + sin(t * PI) * .22 * min(1, d.l / 14) : 0); };
export const deckY = (d, x, z) => lv(d, (x - d.ax) * d.ux + (z - d.az) * d.uz);
// what you stand on: the ground, or a bridge if you came onto it from its end. o remembers which.
let lids = null, cells = null; export const setTrack = c => { cells = c; };
// grass verges on top of the walls beside the dipped road
export function setLids(L) { if (!L || !L[0]?.length) return; const d = decks.find(d => d.k === 1), a = L[0][0], b = L[0].at(-1), l = hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; lids = { x: d.x, z: d.z, ux, uz, l, L: L.map(q => ({ q, o: (q[0][0] - d.x) * -uz + (q[0][1] - d.z) * ux, s: (q[0][0] - d.x) * ux + (q[0][1] - d.z) * uz })) }; }
function lid(x, z) { const dx = x - lids.x, dz = z - lids.z; if (abs(dx) > 125 || abs(dz) > 125) return -1e9; const s = dx * lids.ux + dz * lids.uz, o = dx * -lids.uz + dz * lids.ux; for (const k of lids.L) { const e = (o - k.o) * (k.o < 0 ? -1 : 1), t = (s - k.s) / 5; if (e < .05 || e > 14 || t < 0 || t >= k.q.length - 1) continue; const i = floor(t), y = k.q[i][3] + (k.q[i + 1][3] - k.q[i][3]) * (t - i); return y; } return -1e9; }
export function S(x, z, o) {
  let g = H(x, z); if (lids) g = max(g, lid(x, z)); if (cells?.has(floor(x / 1.5) * 9001 + floor(z / 1.5))) g += .28; if (o) { if (o.gx !== undefined && abs(o.gx - x) + abs(o.gz - z) > 14) { o.gy = undefined; o.low = false; } o.gx = x; o.gz = z; }
  for (const d of decks) { if (d.k === 3 || abs(x - d.x) > d.r || abs(z - d.z) > d.r) continue; const f = (x - d.ax) * d.ux + (z - d.az) * d.uz, s = (x - d.ax) * -d.uz + (z - d.az) * d.ux; if (f < 0 || f > d.l || abs(s) > d.w / 2) continue; const y = lv(d, f) + (d.k === 1 || d.k === 4 ? .28 : 0); if (y - g < .3) { if (o) { o.low = false; o.gy = max(y, g); } return max(y, g); } const from = o ? o.gy ?? (d.k === 1 || d.k === 4 ? g : y) : d.k === 1 || d.k === 4 ? g : y; if (o?.low || y - from > 2.2) { if (o) { o.low = true; o.gy = g; } return g; } if (o) o.gy = y; return y; }
  if (o) { o.low = false; o.gy = g; } return g;
}
export function bump(x, z) { for (const b of bumps) { const dx = x - b.x, dz = z - b.z; if (abs(dx) > 9 || abs(dz) > 9) continue; const f = abs(dx * b.s + dz * b.c), q = abs(dx * b.c - dz * b.s); if (q > 4.4 || f > b.l) continue; return b.t ? b.h * min(1, (b.l - f) / 1.1) : b.h * (1 - (f / b.l) ** 2); } return 0; }
export const rel = (x, z, o) => S(x, z, o) - UC.value;
export const onRail = (x, z) => decks.some(d => { if (d.k !== 4 || abs(x - d.x) > d.r || abs(z - d.z) > d.r) return false; const f = (x - d.ax) * d.ux + (z - d.az) * d.uz; return f > 0 && f < d.l && abs((x - d.ax) * -d.uz + (z - d.az) * d.ux) < d.w / 2; });
// how high the rails are; the track crosses a dipped road on its own bridge
export function railY(x, z) {  for (const d of decks) if ((d.k === 1 || d.k === 4) && abs(x - d.x) < d.r && abs(z - d.z) < d.r) { const f = (x - d.ax) * d.ux + (z - d.az) * d.uz; if (f > 0 && f < d.l) return lv(d, f); } return H(x, z); }

const GL = `uniform sampler2D tHill,tFar;uniform float uHill;float hillAt(vec3 p){if(p.y<-20.)return 0.;vec2 d=min(p.xz-vec2(${X0.toFixed(1)},${Z0.toFixed(1)}),vec2(${XE.toFixed(1)},${ZE.toFixed(1)})-p.xz);float e=clamp(min(d.x,d.y)/${RIM.toFixed(1)},0.,1.),h=0.;if(e>0.)h=texture2D(tHill,(p.xz-vec2(${(X0 - C / 2).toFixed(1)},${(Z0 - C / 2).toFixed(1)}))/vec2(${(NX * C).toFixed(1)},${(NZ * C).toFixed(1)})).r*e;if(e<1.)h+=texture2D(tFar,(p.xz-vec2(${(FX - FC / 2).toFixed(1)},${(FZ - FC / 2).toFixed(1)}))/vec2(${(FNX * FC).toFixed(1)},${(FNZ * FC).toFixed(1)})).r*(1.-e);return h-uHill;}\n`;
const done = new WeakSet();
// mode 'land' adds the ground height at every corner; 'abs' is for things whose own height already counts from sea level
export function hillify(m, mode = 'land') {
  if (!m || done.has(m)) return m; done.add(m); const old = m.onBeforeCompile, key = m.customProgramCacheKey.call(m), add = mode === 'abs' ? 'if(W.y>-20.||W.y<-90.)W.y-=uHill;' : m.userData.slope ? 'W.y+=hY;' : 'hY=hillAt(W.xyz);W.y+=hY;', again = mode === 'abs' ? add : 'W.y+=hY;'; /* the height is looked up once for every corner and used again */
  m.onBeforeCompile = (s, r) => {
    old?.call(m, s, r); s.uniforms.tHill = m.userData.low ? texLow : tex; s.uniforms.tFar = m.userData.low ? tFarLow : tFar; s.uniforms.uHill = UC; let v = s.vertexShader;
    if (m.isShaderMaterial) v = GL + v.replace('w=p.xyz;', 'p.y+=hillAt(p.xyz);w=p.xyz;');
    else {
      v = v.replace('#include <common>', '#include <common>\n' + GL + '\nfloat hY;').replace('#include <project_vertex>', `vec4 mvPosition=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nmvPosition=instanceMatrix*mvPosition;\n#endif\n{vec4 W=modelMatrix*mvPosition;${add}mvPosition=viewMatrix*W;}gl_Position=projectionMatrix*mvPosition;`)
        .replace('#include <worldpos_vertex>', `#if defined(USE_ENVMAP)||defined(DISTANCE)||defined(USE_SHADOWMAP)||defined(USE_TRANSMISSION)||NUM_SPOT_LIGHT_COORDS>0\nvec4 worldPosition=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nworldPosition=instanceMatrix*worldPosition;\n#endif\n{vec4 W=modelMatrix*worldPosition;${again}worldPosition=W;}\n#endif`);
      if (m.userData.slope) v = v.replace('#include <defaultnormal_vertex>', '{vec3 hp=(modelMatrix*vec4(position,1.)).xyz;hY=hillAt(hp);objectNormal=normalize(vec3(hY-hillAt(hp+vec3(8.,0.,0.)),8.,hY-hillAt(hp+vec3(0.,0.,8.))));}\n#include <defaultnormal_vertex>');
    } s.vertexShader = v;
  };
  m.customProgramCacheKey = () => key + '|' + mode + (m.userData.low ? 'l' : ''); m.needsUpdate = true; return m;
}
export const landDepth = hillify(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })), absDepth = hillify(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'abs');
export function hillScene(scene, skip = []) { scene.traverse(o => { if (!o.material || skip.includes(o)) return; const abs1 = o.userData.abs; for (const m of [].concat(o.material)) hillify(m, abs1 ? 'abs' : 'land'); if (o.customDepthMaterial) hillify(o.customDepthMaterial, abs1 ? 'abs' : 'land'); else if (o.castShadow) o.customDepthMaterial = abs1 ? absDepth : landDepth; }); }
// Working out where a thing is costs time, and nearly everything here never moves: only do it again when its place, turn or size really changed
{ const P = THREE.Object3D.prototype, was = P.updateMatrix; P.updateMatrix = function () { const p = this.position, q = this.quaternion, s = this.scale, c = this.__at, e = this.matrix.elements; if (c && c[0] === p.x && c[1] === p.y && c[2] === p.z && c[3] === q.x && c[4] === q.y && c[5] === q.z && c[6] === q.w && c[7] === s.x && c[8] === s.y && c[9] === s.z && c[10] === e[0] && c[11] === e[5] && c[12] === e[10] && c[13] === e[12] && c[14] === e[14]) return; was.call(this); const C = this.__at ||= new Float64Array(15); C[0] = p.x; C[1] = p.y; C[2] = p.z; C[3] = q.x; C[4] = q.y; C[5] = q.z; C[6] = q.w; C[7] = s.x; C[8] = s.y; C[9] = s.z; C[10] = e[0]; C[11] = e[5]; C[12] = e[10]; C[13] = e[12]; C[14] = e[14]; }; }
// The engine re-checks a material from scratch every time it goes from single things to many copies of a thing and back. Giving each kind its own twin saves most of the time spent on a frame.
export function splitMats(scene) {
  const first = new Map(), twin = new Map(), kind = o => o.isInstancedMesh ? o.instanceColor ? 2 : 1 : 0, pick = (m, k) => { if (!m || m.isShaderMaterial) return m; if (!first.has(m)) first.set(m, 0); if (k === 0) return m; const id = m.uuid + k; let c = twin.get(id); if (!c) { c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.userData = m.userData; done.add(c); twin.set(id, c); } return c; };
  const plain = new Set(), many = []; scene.traverse(o => { if (!o.isMesh || Array.isArray(o.material)) return; if (kind(o)) many.push(o); else { plain.add(o.material); if (o.customDepthMaterial) plain.add(o.customDepthMaterial); } });
  const seen = new Map(); for (const o of many) { const k = kind(o); for (const p of ['material', 'customDepthMaterial']) { const m = o[p]; if (!m) continue; const alone = !plain.has(m) && (!seen.has(m) || seen.get(m) === k) && m !== landDepth && m !== absDepth; if (alone) seen.set(m, k); else o[p] = pick(m, k); } }
}
// an invisible copy of the land that hides whatever is behind a hill
export function landMask(scene, gm, c) {
  const n = 150, g = new THREE.PlaneGeometry(n * C, n * C, n / 2, n / 2).rotateX(-PI / 2), off = { polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 }, m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#5d6a45', ...off }) /* the colour of far fields: where land is not laid yet you see a hazy field, never a black hole */), k = g.attributes.position.count, a = new Float32Array(k * 4); for (let i = 0; i < k; i++) a.set(c, i * 4); g.setAttribute('aC', new THREE.BufferAttribute(a, 4));
  Object.assign(gm, off, { polygonOffsetFactor: 1, polygonOffsetUnits: 0 }); const f = new THREE.Mesh(g, gm); f.renderOrder = -15.5; f.visible = false; m.renderOrder = -40; for (const o of [m, f]) { o.material.userData.low = true; o.position.y = -.34; o.frustumCulled = false; scene.add(o); }
  const mv = (x, z) => { m.position.x = f.position.x = X0 + Math.round((x - X0) / C) * C + (n % 2 ? C / 2 : 0); m.position.z = f.position.z = Z0 + Math.round((z - Z0) / C) * C + (n % 2 ? C / 2 : 0); }; mv.fill = f; return mv;
}
// cut big ground pieces until they follow the land; neighbours always agree on where a shared edge is cut
export function drape(p, c) { const g = drapeG(p, c); for (;;) { const r = g.next(); if (r.done) return r.value; } }
export function* drapeG(p, c) {
  // a painted line knows how far each corner is from its middle: g0, gA and gB carry that over to every new corner
  let g0 = 0, gA = 0, gB = 0; const P = [], K = []; const bad = (ax, az, bx, bz) => { const l = hypot(ax - bx, az - bz); if (l < 2.4) return 0; const mx = (ax + bx) / 2, mz = (az + bz) / 2; if (l > 70 && mx > RECT[0] - 80 && mx < RECT[2] + 80 && mz > RECT[1] - 80 && mz < RECT[3] + 80) return l; let e = abs(H(mx, mz) - (H(ax, az) + H(bx, bz)) / 2); if (l > 9) { e = max(e, abs(H(ax * .75 + bx * .25, az * .75 + bz * .25) - (H(ax, az) * .75 + H(bx, bz) * .25)), abs(H(ax * .25 + bx * .75, az * .25 + bz * .75) - (H(ax, az) * .25 + H(bx, bz) * .75))); } return e > (l < 6 ? .22 : .13) ? l : 0; };
  const cut = (ax, az, bx, bz, cx, cz, q, n) => { const u = n > 34 ? 0 : bad(ax, az, bx, bz), v = n > 34 ? 0 : bad(bx, bz, cx, cz), w = n > 34 ? 0 : bad(cx, cz, ax, az), m0 = max(u, v, w), gx = (ax + bx + cx) / 3, gz = (az + bz + cz) / 3, far = !m0 && n < 32 && abs(H(gx, gz) - (H(ax, az) + H(bx, bz) + H(cx, cz)) / 3) > .26, m = far ? max(hypot(ax - bx, az - bz), hypot(bx - cx, bz - cz), hypot(cx - ax, cz - az)) : m0; if (!m) { P.push(ax, 0, az, bx, 0, bz, cx, 0, cz); for (let i = 0; i < 12; i++) K.push(c[q + i]); if (c[q + 3] === 7) { const n = K.length; K[n - 11] = g0 + gA * ax + gB * az; K[n - 7] = g0 + gA * bx + gB * bz; K[n - 3] = g0 + gA * cx + gB * cz; } return; } if (m === (far ? hypot(ax - bx, az - bz) : u)) { const x = (ax + bx) / 2, z = (az + bz) / 2; cut(ax, az, x, z, cx, cz, q, n + 1); cut(x, z, bx, bz, cx, cz, q, n + 1); } else if (m === (far ? hypot(bx - cx, bz - cz) : v)) { const x = (bx + cx) / 2, z = (bz + cz) / 2; cut(ax, az, bx, bz, x, z, q, n + 1); cut(ax, az, x, z, cx, cz, q, n + 1); } else { const x = (cx + ax) / 2, z = (cz + az) / 2; cut(ax, az, bx, bz, x, z, q, n + 1); cut(x, z, bx, bz, cx, cz, q, n + 1); } };
  for (let i = 0; i < p.length; i += 9) { if (i % 2700 === 2691) yield; { const q = i / 3 * 4; if (c[q + 3] === 7) { const x1 = p[i + 3] - p[i], z1 = p[i + 5] - p[i + 2], x2 = p[i + 6] - p[i], z2 = p[i + 8] - p[i + 2], d = x1 * z2 - x2 * z1 || 1, u = c[q + 5] - c[q + 1], v = c[q + 9] - c[q + 1]; gA = (u * z2 - v * z1) / d; gB = (v * x1 - u * x2) / d; g0 = c[q + 1] - gA * p[i] - gB * p[i + 2]; } } cut(p[i], p[i + 2], p[i + 3], p[i + 5], p[i + 6], p[i + 8], i / 3 * 4, 0); } return [P, K];
}
