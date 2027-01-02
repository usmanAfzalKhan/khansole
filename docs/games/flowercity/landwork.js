// Unpacks the land (2.9 million heights) on a second processor, so the page does not stand still while it loads.
if (typeof DecompressionStream !== 'function') importScripts('old.js');
const b = new ArrayBuffer(4), F = new Float32Array(b), U = new Uint32Array(b);
const half = v => { F[0] = v; const f = U[0], e = f >> 23 & 511, s = e >> 8, x = (e & 255) - 127; return x < -24 ? s << 15 : x < -14 ? 1024 >> -x - 14 | s << 15 | (f & 8388607) >> -x - 1 : x <= 15 ? x + 15 << 10 | s << 15 | (f & 8388607) >> 13 : 31744 | s << 15; };
onmessage = async ({ data: { url, NX, NZ } }) => {
  try {
    const r = await fetch(url); if (!r.ok) throw Error('land ' + r.status);
    const a = new Int16Array(await (self.unzip ? self.unzip(r) : new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())), D = new Float32Array(a.length), h = new Uint16Array(a.length), { abs, max, min } = Math;
    for (let j = 0, k = 0; j < NZ; j++) for (let i = 0; i < NX; i++, k++) { a[k] += i ? a[k - 1] : j ? a[k - NX] : 0; h[k] = half(D[k] = a[k] / 50); }
    const g = h.slice(); for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i, c = D[k], l = D[k - 1], q = D[k + 1], u = D[k - NX], d = D[k + NX], tw = max(abs(c + D[k + NX + 1] - q - d), abs(c + D[k - NX - 1] - l - u)), m = max(tw, 2 * c - l - q, 2 * c - u - d); if (m > .2) g[k] = half(c - min(m * .22, 1.2)); }
    postMessage({ e: D, h, g }, [D.buffer, h.buffer, g.buffer]);
  } catch (e) { postMessage({ bad: String(e) }); }
  close();
};
