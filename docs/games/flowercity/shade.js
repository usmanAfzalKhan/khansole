// Shadows that cost a fraction: everything that stands still (houses, trees, fences, parked things) is kept in a saved
// shadow picture, and each frame only the things that move are drawn on top of a copy of it.
import * as THREE from '../../vendor/three/three.module.min.js';
const make = (R, z) => { const d = new THREE.DepthTexture(z, z, THREE.UnsignedIntType), m = new THREE.WebGLRenderTarget(z, z, { format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; m.depthTexture = d; R.initRenderTarget(m); Object.defineProperty(m, 'texture', { get: () => d }); return m; }; // only depth is kept, and the graphics chip compares against it by itself
const { abs, min, round, hypot } = Math, WIDE = 78, SLACK = 9; // metres each way, and how far you go before the saved picture is made again
export function makeShade(R, sun, UC) {
  const sm = R.shadowMap, draw = sm.render.bind(sm), sh = sun.shadow, still = [], moving = [], root = L => ({ visible: true, layers: { test: () => false }, children: L }), A = root(still), B = root(moving), stat = { redo: 0, n: 0, still: 0, moving: 0, on: true }, NONE = [];
  let keep = null, from = null, last = 0, fr = 0; const at = { x: 1e9, y: 0, z: 0, tex: 0, sx: 0, sy: 0, sz: 0 };
  Object.assign(sh.camera, { left: -WIDE, right: WIDE, top: WIDE, bottom: -WIDE }); sh.camera.updateProjectionMatrix();
  // where the light looks: a fixed spot in the town until you are well away from it
  const aim = (x, z, s) => { const tex = WIDE * 2 / sh.mapSize.x, l = hypot(s.x, s.z) || 1, rx = s.z / l, rz = -s.x / l, ux = s.y * rz, uy = s.z * rx - s.x * rz, uz = -s.y * rx, y = UC.value;
    const dx = x - at.x, dy = y - at.y, dz = z - at.z; if (abs(dx * rx + dz * rz) > SLACK || abs(dx * ux + dy * uy + dz * uz) > SLACK || abs(dy) > 25 || at.tex !== tex || at.sx !== s.x || at.sy !== s.y || at.sz !== s.z) {
      const a = x * rx + z * rz, b = x * ux + y * uy + z * uz, da = round(a / tex) * tex - a, db = round(b / tex) * tex - b; at.x = x + rx * da + ux * db; at.y = y + uy * db; at.z = z + rz * da + uz * db; at.tex = tex; at.sx = s.x; at.sy = s.y; at.sz = s.z; from = null; }
    const Y = at.y - y; sun.target.position.set(at.x, Y, at.z); sun.position.set(at.x + s.x * 120, Y + s.y * 120, at.z + s.z * 120); };
  const sig = o => { const g = o.geometry, m = o.matrixWorld.elements; let s = g.id * 7.13 + min(g.drawRange.count, 1e7) * .31 + m[12] * 1.37 + m[13] * 2.11 + m[14] * 3.17 + m[0] * 5.3 + m[8] * 9.7 + m[5] * 13.1 + m[6] * 17.9 + m[1] * 23.3; if (o.isInstancedMesh) s += o.count * 101.3 + o.instanceMatrix.version * 211.7; else if (g.isInstancedBufferGeometry) s += (g.instanceCount === Infinity ? 0 : g.instanceCount) * 101.3; const T = g.attributes; for (const k in T) s += (T[k].isInterleavedBufferAttribute ? T[k].data.version : T[k].version) * 57.9; return s; };
  const alone = o => o.children.length ? o.__one ||= Object.create(o, { children: { value: NONE } }) : o;
  let total = 0; const F = sh._frustum || sh.getFrustum();
  const walk = (o, cam) => { if (!o.visible) return; if (o.isMesh && o.count !== 0 && o.geometry.instanceCount !== 0 && o.castShadow && o.layers.test(cam.layers) && (!o.frustumCulled || F.intersectsObject(o))) {
      const q = o.__sh ||= { s: NaN, n: 0, t: -1e9, id: ++last, till: -1 }, s = sig(o); if (s !== q.s) { q.n = fr - q.t < 4 ? q.n + 1 : 0; if (q.n > 3) q.till = fr + 90; q.s = s; q.t = fr; }
      if (q.till > fr || o.userData.move) moving.push(alone(o)); else { still.push(alone(o)); total += s + q.id * 1009.7; } }
    const c = o.children; for (let i = 0; i < c.length; i++) walk(c[i], cam); };
  const copy = (a, b) => { const gl = R.getContext(), P = R.properties, st = R.state, s = a.width; st.setScissorTest(false); st.bindFramebuffer(gl.READ_FRAMEBUFFER, P.get(a).__webglFramebuffer); st.bindFramebuffer(gl.DRAW_FRAMEBUFFER, P.get(b).__webglFramebuffer); gl.blitFramebuffer(0, 0, s, s, 0, 0, s, s, gl.DEPTH_BUFFER_BIT, gl.NEAREST); st.bindFramebuffer(gl.READ_FRAMEBUFFER, null); };
  let was = 0;
  sm.render = (lights, scene, cam) => { if (!sh.map) sh.map = make(R, sh.mapSize.x);
    if (!stat.on || !sm.needsUpdate || !lights.includes(sun)) return draw(lights, scene, cam); fr++; still.length = moving.length = 0; total = 0; sh.updateMatrices(sun); walk(scene, cam);
    stat.n++; stat.still = still.length; stat.moving = moving.length; const redo = !from || from !== sh.map || total !== was || !keep;
    if (redo) { stat.redo++; draw(lights, A, cam); const m = sh.map; if (!keep || keep.width !== m.width) { keep?.dispose(); keep = make(R, m.width); } copy(m, keep); from = m; was = total; }
    const clear = R.clear; R.clear = redo ? () => { } : () => copy(keep, sh.map); sm.needsUpdate = true; try { draw(lights, B, cam); } finally { R.clear = clear; } };
  return { aim, stat, again: () => from = null };
}
