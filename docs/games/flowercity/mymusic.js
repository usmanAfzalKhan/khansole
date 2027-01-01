// "My music": songs the player picks from their own phone or computer. They stay in this browser and are never uploaded.
const MAX = 200, el = new Audio(); el.preload = 'auto'; el.setAttribute('playsinline', ''); let was = null, L = [], i = 0, url = null, db = null;
const open = () => new Promise((ok, no) => { const r = indexedDB.open('flowercity-music', 1); r.onupgradeneeded = () => r.result.createObjectStore('songs', { autoIncrement: true }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
function load() { if (!L.length) return; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(L[i % L.length].f); el.src = url; card(); even(); }
// songs from different places are not equally loud. Each one is measured once, and the loud ones are turned down to match the rest
let lev = .8, now = .8, job = Promise.resolve(); const level = s => s && (s.lev ??= job = job.then(async () => { try { if (s.f.size > 3e7) return .8; const C = window.OfflineAudioContext || window.webkitOfflineAudioContext, b = await new C(1, 1, 8000).decodeAudioData(await s.f.arrayBuffer()), a = b.getChannelData(0), E = []; for (let j = 0; j + 800 < a.length; j += 2400) { let e = 0; for (let k = 0; k < 800; k += 2) e += a[j + k] ** 2; E.push(e / 400); } const m = E.reduce((x, y) => x + y, 0) / E.length, h = E.filter(e => e > m * .1), L2 = 10 * Math.log10(h.reduce((x, y) => x + y, 0) / h.length); return Math.max(.3, Math.min(1.4, 10 ** ((-14 - L2) / 20))); } catch { return .8; } }));
function even() { const s = L[i % L.length]; lev = .8; level(s)?.then(v => { if (L[i % L.length] === s) lev = v; }); setTimeout(() => level(L[(i + 1) % L.length]), 4000); }
function next() { go(i + 1); }
function go(n) { if (!L.length) return; i = (n % L.length + L.length) % L.length; load(); el.play().catch(() => { }); }
const nice = f => f.name.replace(/(\.\w{2,5})+$/, '').replace(/_/g, ' ');
// the name shows on a phone's lock screen, and the buttons on real headphones skip songs
function card() { try { const m = navigator.mediaSession; if (!m || !L.length) return; m.metadata = new MediaMetadata({ title: nice(L[i % L.length].f), artist: 'My music', album: 'Flower City' }); m.setActionHandler('nexttrack', next); m.setActionHandler('previoustrack', () => mine.prev()); } catch { } }
// the real test of a song: does this browser play it?
const plays = f => new Promise(ok => { const a = document.createElement('audio'), u = URL.createObjectURL(f); let t = 0; const end = v => { clearTimeout(t); a.onloadedmetadata = a.onerror = null; a.removeAttribute('src'); URL.revokeObjectURL(u); ok(v); }; a.preload = 'metadata'; a.muted = true; a.onloadedmetadata = () => end(a.duration > 0); a.onerror = () => end(false); t = setTimeout(() => end(false), 9000); a.src = u; });
// AIFF, the Mac recording format, is the same plain sound as WAV with the bytes the other way round
function aiff(b) {
  const d = new DataView(b), id = o => String.fromCharCode(d.getUint8(o), d.getUint8(o + 1), d.getUint8(o + 2), d.getUint8(o + 3)); if (b.byteLength < 54 || id(0) !== 'FORM' || !/AIF[FC]/.test(id(8))) return null; let o = 12, ch = 0, bits = 0, rate = 0, at = 0, len = 0, swap = true;
  while (o + 8 <= b.byteLength) { const k = id(o), n = d.getUint32(o + 4), p = o + 8; if (k === 'COMM') { ch = d.getUint16(p); bits = d.getUint16(p + 6); rate = Math.round(d.getUint32(p + 10) * 2 ** ((d.getUint16(p + 8) & 32767) - 16383 - 31)); if (id(8) === 'AIFC' && n >= 22) { const c = id(p + 18); if (c === 'sowt') swap = false; else if (c !== 'NONE') return null; } } else if (k === 'SSND') { at = p + 8 + d.getUint32(p); len = Math.min(n - 8, b.byteLength - at); } o = p + n + (n & 1); }
  const w = bits / 8; if (!ch || !len || ![2, 3, 4].includes(w)) return null; len -= len % (w * ch); const out = new Uint8Array(44 + len), v = new DataView(out.buffer), s = new Uint8Array(b, at, len), put = (q, t) => [...t].forEach((c, j) => { out[q + j] = c.charCodeAt(0); }); put(0, 'RIFF'); v.setUint32(4, 36 + len, true); put(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true); v.setUint32(24, rate, true); v.setUint32(28, rate * ch * w, true); v.setUint16(32, ch * w, true); v.setUint16(34, bits, true); put(36, 'data'); v.setUint32(40, len, true);
  if (!swap) out.set(s, 44); else for (let q = 0; q < len; q += w) for (let j = 0; j < w; j++) out[44 + q + j] = s[q + w - 1 - j]; return out;
}
el.onended = next; let bad = 0, hold = 0; el.onplaying = () => { bad = 0; card(); }; el.onerror = () => { if (L.length && el.src && ++bad < L.length) next(); };
// a phone only lets sound start after a touch: the first touch wakes the player up
const wake = () => { if (!L.length) return; removeEventListener('pointerup', wake, true); removeEventListener('keydown', wake, true); if (!el.paused) return; el.muted = true; el.play().then(() => { if (!want) el.pause(); el.muted = false; }).catch(() => { el.muted = false; }); }; let want = false; addEventListener('pointerup', wake, true); addEventListener('keydown', wake, true);
export const mine = {
  max: MAX, el, get n() { return L.length; }, get title() { return L.length ? nice(L[i % L.length].f) : ''; }, next, go, prev() { go(el.currentTime > 5 ? i : i - 1); }, get at() { return i % (L.length || 1); }, get list() { return L.map(s => nice(s.f)); },
  async init() { try { db = await open(); await new Promise(ok => { const r = db.transaction('songs').objectStore('songs').getAll(); r.onsuccess = () => { L = r.result; ok(); }; r.onerror = ok; }); const same = new Set(); L = L.filter(s => { const k = s.f.name + s.f.size; return !same.has(k) && same.add(k); }); i = Math.random() * L.length | 0; load(); } catch { } return L.length; },
  // any file is tried. What the browser can play is kept, whatever it is called. What it can't play is named, so you know which one
  async add(files, tell) {
    const A = [...files].filter(f => f.size > 0 && !L.some(q => q.f.name === f.name && (q.f.size === f.size || q.z === f.size))), out = { n: 0, kept: true, over: 0, bad: [] }; try { await navigator.storage?.persist?.(); } catch { } let k = 0;
    for (const f of A) {
      tell?.(++k, A.length); if (L.length >= MAX) { out.over++; continue; } let g = null; try { const b = await f.arrayBuffer(); /* a real copy: a phone may take the first one away */ const ext = (f.name.match(/\.(\w+)$/) || [])[1]?.toLowerCase() || '', T = { mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg', flac: 'audio/flac', mp4: 'video/mp4', webm: 'video/webm', '3gp': 'video/3gpp' }; for (const t of new Set([f.type, T[ext] || '', ''])) { const c = new File([b], f.name, { type: t }); if (await plays(c)) { g = c; break; } } if (!g) { const w = aiff(b); if (w) { const c = new File([w], f.name, { type: 'audio/wav' }); if (await plays(c)) g = c; } } } catch { }
      if (!g) { out.bad.push(nice(f)); continue; } const s = { f: g, z: f.size }; L.push(s); out.n++; try { await new Promise((ok, no) => { const t = db.transaction('songs', 'readwrite'); t.objectStore('songs').add(s); t.oncomplete = ok; t.onerror = t.onabort = no; }); } catch { out.kept = false; }
    } if (out.n && !was) { i = L.length - out.n; load(); } return out;
  },
  clear() { L = []; el.pause(); el.removeAttribute('src'); try { db.transaction('songs', 'readwrite').objectStore('songs').clear(); } catch { } },
  get live() { return !el.paused && el.volume > .01; },
  // the title screen plays your own Ginseng Strip if you have it, then goes back to the song you were on
  theme() { const k = L.findIndex(s => /ginseng/i.test(s.f.name)); if (k < 0) return false; if (was === null) { was = i; go(k); } return true; }, back() { if (was !== null) { const w = was; was = null; el.pause(); i = w % (L.length || 1); load(); } },
  tick(v) { want = v > .01 && L.length > 0; if (want) { now += (lev - now) * .04; el.volume = Math.min(1, v * now); if (el.paused && !(hold > performance.now())) { hold = performance.now() + 400; el.play().catch(() => { }); } } else if (!el.paused) el.pause(); },
};
