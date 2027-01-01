// Bodies that really fall: a few linked points for each body, pulled by gravity, the floor and whatever hit them.
// For a moment the legs still try to hold the weight and a hand goes to the wound, then everything lets go.
const { sin, cos, hypot, min, max, random, atan2, asin, acos, exp } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const SLOTS = 8, RAG = { value: new Float32Array(SLOTS * 20) };
// left and right hip, shoulders, head, elbows, hands, knees, feet: [side, height, forward, half thickness]
const P0 = [[-.087, .88, 0, .11], [.087, .88, 0, .11], [-.2, 1.375, 0, .1], [.2, 1.375, 0, .1], [0, 1.68, .02, .11], [-.215, 1.11, 0, .05], [.215, 1.11, 0, .05], [-.215, .85, .02, .045], [.215, .85, .02, .045], [-.087, .5, 0, .065], [.087, .5, 0, .065], [-.087, .1, 0, .07], [.087, .1, 0, .07]], N = P0.length;
const len = (a, b) => hypot(P0[a][0] - P0[b][0], P0[a][1] - P0[b][1], P0[a][2] - P0[b][2]);
const ROD = [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2], [4, 2], [4, 3], [2, 5], [3, 6], [5, 7], [6, 8], [0, 9], [1, 10], [9, 11], [10, 12]].map(([a, b]) => [a, b, len(a, b)]);
// never closer than this: what stops a body folding through itself
const GAP = [[4, 0, .62], [4, 1, .62], [0, 11, .42], [1, 12, .42], [2, 7, .24], [3, 8, .24], [9, 10, .13], [11, 12, .13], [9, 2, .5], [10, 3, .5], [5, 1, .24], [6, 0, .24], [7, 0, .17], [8, 1, .17], [7, 1, .2], [8, 0, .2]];
export function makeRag(X) {
  const L = Array(SLOTS).fill(null); let n = 0;
  const free = i => { const r = L[i]; if (!r) return; L[i] = null; if (r.o.rag === i) r.o.rag = undefined; };
  function frame(p) { let rx = p[3] - p[0] + p[9] - p[6], ry = p[4] - p[1] + p[10] - p[7], rz = p[5] - p[2] + p[11] - p[8], l = hypot(rx, ry, rz) || 1; rx /= l; ry /= l; rz /= l; let ux = p[6] + p[9] - p[0] - p[3], uy = p[7] + p[10] - p[1] - p[4], uz = p[8] + p[11] - p[2] - p[5]; const d = ux * rx + uy * ry + uz * rz; ux -= d * rx; uy -= d * ry; uz -= d * rz; l = hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l; return [rx, ry, rz, ux, uy, uz, ry * uz - rz * uy, rz * ux - rx * uz, rx * uy - ry * ux]; }
  function write(r, i) {
    const p = r.p, F = frame(p), A = RAG.value, k = i * 20, loc = (a, b) => { const x = p[b * 3] - p[a * 3], y = p[b * 3 + 1] - p[a * 3 + 1], z = p[b * 3 + 2] - p[a * 3 + 2], l = hypot(x, y, z) || 1; return [(x * F[0] + y * F[1] + z * F[2]) / l, (x * F[3] + y * F[4] + z * F[5]) / l, (x * F[6] + y * F[7] + z * F[8]) / l]; };
    const limb = (a, b, c, s, j) => { const u = loc(a, b), v = loc(b, c), o = asin(clamp(u[0] * s, -1, 1)); let t = atan2(u[2], -u[1]); const q = r.a[j]; if (q !== undefined) { t = q + atan2(sin(t - q), cos(t - q)); if (Math.abs(o) > 1.25) t = q; } r.a[j] = t; return [t, o, acos(clamp(u[0] * v[0] + u[1] * v[1] + u[2] * v[2], -1, 1))]; };
    const al = limb(2, 5, 7, -1, 0), ar = limb(3, 6, 8, 1, 1), tl = limb(0, 9, 11, -1, 2), tr = limb(1, 10, 12, 1, 3);
    // three directions into one turn
    const [a, b, c, d, e, f, g, h, m] = F, T = a + e + m; let x, y, z, w; if (T > 0) { const s = Math.sqrt(T + 1) * 2; w = s / 4; x = (f - h) / s; y = (g - c) / s; z = (b - d) / s; } else if (a > e && a > m) { const s = Math.sqrt(1 + a - e - m) * 2; w = (f - h) / s; x = s / 4; y = (d + b) / s; z = (g + c) / s; } else if (e > m) { const s = Math.sqrt(1 + e - a - m) * 2; w = (g - c) / s; x = (d + b) / s; y = s / 4; z = (h + f) / s; } else { const s = Math.sqrt(1 + m - a - e) * 2; w = (b - d) / s; x = (g + c) / s; y = (h + f) / s; z = s / 4; }
    const px = (p[0] + p[3]) / 2, py = (p[1] + p[4]) / 2, pz = (p[2] + p[5]) / 2, H = [p[12] - (p[6] + p[9]) / 2, p[13] - (p[7] + p[10]) / 2, p[14] - (p[8] + p[11]) / 2], hy = H[0] * F[3] + H[1] * F[4] + H[2] * F[5], hz = H[0] * F[6] + H[1] * F[7] + H[2] * F[8];
    A.set([x, y, z, w, px - r.o.x, py, pz - r.o.z, clamp(atan2(hz - .02, max(hy, .05)), -.7, .7), al[0], ar[0], al[1], ar[1], tl[0], tr[0], -tl[2], -tr[2], al[2], ar[2], tl[1], tr[1]], k);
  }
  function sim(r, h) {
    const { p, q } = r, m = r.hold > 0 ? max(0, 1 - r.t / r.hold) : 0, G = 11.5 * h * h;
    for (let i = 0; i < N; i++) { const k = i * 3, low = p[k + 1] <= P0[i][3] * r.s + .006, fr = low ? exp(-h * 9) : .9985; for (let j = 0; j < 3; j++) { const v = (p[k + j] - q[k + j]) * (j === 1 ? .999 : fr); q[k + j] = p[k + j]; p[k + j] += v; } p[k + 1] -= G * (i < 5 ? 1 - m * .93 : 1); }
    if (m > 0) { // still fighting it: knees under the hips, a hand on the wound
      const a = m * .05, cx = (p[0] + p[3]) / 2, cz = (p[2] + p[5]) / 2; for (const k of [33, 36]) { p[k] += (cx + (k > 33 ? r.c : -r.c) * .1 - p[k]) * a * .6; p[k + 2] += (cz - p[k + 2]) * a * .6; }
      const H = r.side ? 24 : 21, F = frame(p), tx = (p[6] + p[9] + p[0] + p[3]) / 4 + F[6] * .16, ty = (p[7] + p[10] + p[1] + p[4]) / 4, tz = (p[8] + p[11] + p[2] + p[5]) / 4 + F[8] * .16; p[H] += (tx - p[H]) * a * 2; p[H + 1] += (ty - p[H + 1]) * a * 2; p[H + 2] += (tz - p[H + 2]) * a * 2;
    }
    for (let it = 0; it < 7; it++) {
      for (const [a, b, l0] of ROD) { const A = a * 3, B = b * 3, x = p[B] - p[A], y = p[B + 1] - p[A + 1], z = p[B + 2] - p[A + 2], d = hypot(x, y, z) || 1e-4, k = (d - l0 * r.s) / d * .5; p[A] += x * k; p[A + 1] += y * k; p[A + 2] += z * k; p[B] -= x * k; p[B + 1] -= y * k; p[B + 2] -= z * k; }
      for (const [a, b, l0] of GAP) { const A = a * 3, B = b * 3, x = p[B] - p[A], y = p[B + 1] - p[A + 1], z = p[B + 2] - p[A + 2], d = hypot(x, y, z) || 1e-4; if (d >= l0 * r.s) continue; const k = (d - l0 * r.s) / d * .5; p[A] += x * k; p[A + 1] += y * k; p[A + 2] += z * k; p[B] -= x * k; p[B + 1] -= y * k; p[B + 2] -= z * k; }
      // knees only bend back and elbows only bend forward
      const F = frame(p); for (const [a, b, c, s] of [[0, 9, 11, 1], [1, 10, 12, 1], [2, 5, 7, -1], [3, 6, 8, -1]]) { const A = a * 3, B = b * 3, C = c * 3, e = s * ((p[B] - (p[A] + p[C]) / 2) * F[6] + (p[B + 1] - (p[A + 1] + p[C + 1]) / 2) * F[7] + (p[B + 2] - (p[A + 2] + p[C + 2]) / 2) * F[8]); if (e < 0) for (let j = 0; j < 3; j++) { const u = -e * s * F[6 + j] * .5; p[B + j] += u; p[C + j] -= u; } }
      for (let i = 0; i < N; i++) { const k = i * 3 + 1, g = P0[i][3] * r.s; if (p[k] < g) p[k] = g; }
    }
  }
  return {
    // o falls over. vx, vz: how hard it was hit; how: 'head', 'body', 'legs' or 'car'
    start(o, vx, vz, how = 'body') {
      let i = L.indexOf(null); if (i < 0) { i = L.reduce((b, r, j) => r.t > L[b].t ? j : b, 0); const q = L[i].o; free(i); if (q.dead || q.down) { q.pose = 12; q.pt = max(q.pt, 9); } }
      const s = o.look?.tall || 1, p = new Float64Array(N * 3), q = new Float64Array(N * 3), C = cos(o.yaw), S = sin(o.yaw), y0 = o.y > 0 ? o.y : 0, amp = { head: [3, 4, 2], body: [2, 3], legs: [9, 10, 11, 12], car: [0, 1, 9, 10, 11, 12] }[how], v = hypot(vx, vz) || 1e-3, H = 1 / 120, run = (o.am || 0) * 1.5;
      P0.forEach(([a, b, c], k) => { const swing = k > 4 ? sin((o.ph || 0) + (k % 2 ? 0 : 3.14) + (k > 8 ? 3.14 : 0)) * .18 * min(1, o.am || 0) * (k > 10 || k === 7 || k === 8 ? 1.6 : 1) : 0, x = a * s, z = (c + swing) * s, hit = amp.includes(k) ? how === 'car' ? 1.15 : 1 : how === 'car' ? .55 : .28, j = k * 3; p[j] = o.x + x * C + z * S; p[j + 1] = b * s + y0; p[j + 2] = o.z - x * S + z * C; const up = how === 'car' ? min(5.5, 1 + v * .22) * (k < 5 ? .8 : 1.15) : how === 'head' ? .5 : .2; q[j] = p[j] - (vx * hit + S * run + (random() - .5) * .8) * H; q[j + 1] = p[j + 1] - up * H; q[j + 2] = p[j + 2] - (vz * hit + C * run + (random() - .5) * .8) * H; });
      const r = L[i] = { o, p, q, s, t: 0, still: 0, a: [], c: C, side: random() < .6, hold: how === 'car' ? 0 : how === 'head' ? .08 : how === 'legs' ? .25 : .35 + random() * .85, rest: 0 }; o.y = 0; o.rag = i; o.pose = 40 + i; o.am = 0; write(r, i); return true;
    },
    step(dt) {
      n = 0; for (let i = 0; i < SLOTS; i++) { const r = L[i]; if (!r) continue; const o = r.o; if (o.gone || o.rag !== i || o.pose !== 40 + i || X.gone?.(o)) { free(i); continue; } n++; if (r.rest > .5) continue;
        r.t += dt; r.acc = min(.05, (r.acc || 0) + dt); while (r.acc >= 1 / 120) { r.acc -= 1 / 120; sim(r, 1 / 120); }
        const p = r.p, q = r.q; let x = (p[0] + p[3] + p[6] + p[9]) / 4, z = (p[2] + p[5] + p[8] + p[11]) / 4; const c = { x, z }; X.W().push(c, .3); const mx = c.x - x, mz = c.z - z; if (mx || mz) { for (let k = 0; k < N; k++) { p[k * 3] += mx; p[k * 3 + 2] += mz; q[k * 3] += mx * .8; q[k * 3 + 2] += mz * .8; } }
        o.x = x + mx; o.z = z + mz; o.yaw = atan2(p[12] - o.x, p[14] - o.z); let mv = 0; for (let k = 0; k < N * 3; k++) mv = max(mv, Math.abs(p[k] - q[k])); r.rest = mv < .00035 && r.t > 1.5 || r.t > 6 ? r.rest + dt : 0; if (!r.fell && p[7] < .35) { r.fell = 1; X.thud?.(o, hypot(p[6] - q[6], p[7] - q[7]) * 120); } write(r, i); }
    },
    get n() { return n; }, L };
}
