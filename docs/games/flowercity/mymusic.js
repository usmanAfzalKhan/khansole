// "My music": songs the player picks from their own computer. They stay in this browser and are never uploaded.
const MAX = 40, el = new Audio(); let was = null, L = [], i = 0, url = null, db = null;
const open = () => new Promise((ok, no) => { const r = indexedDB.open('flowercity-music', 1); r.onupgradeneeded = () => r.result.createObjectStore('songs', { autoIncrement: true }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
function load() { if (!L.length) return; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(L[i % L.length].f); el.src = url; }
function next() { go(i + 1); }
function go(n) { if (!L.length) return; i = (n % L.length + L.length) % L.length; load(); el.play().catch(() => { }); }
el.onended = next; let bad = 0; el.onplaying = () => { bad = 0; }; el.onerror = () => { if (L.length && ++bad < L.length) next(); };
export const mine = {
  max: MAX, get n() { return L.length; }, get title() { return L.length ? L[i % L.length].f.name.replace(/\.\w+$/, '') : ''; }, next, go, prev() { go(el.currentTime > 5 ? i : i - 1); }, get at() { return i % (L.length || 1); }, get list() { return L.map(s => s.f.name.replace(/(\.\w+)+$/, '')); },
  async init() { try { db = await open(); await new Promise(ok => { const r = db.transaction('songs').objectStore('songs').getAll(); r.onsuccess = () => { L = r.result; ok(); }; r.onerror = ok; }); const same = new Set(); L = L.filter(s => { const k = s.f.name + s.f.size; return !same.has(k) && same.add(k); }); i = Math.random() * L.length | 0; load(); } catch { } return L.length; },
  async add(files) { const A = [...files].filter(f => /^audio\//.test(f.type) || /\.(mp3|m4a|aac|wav|ogg|opus|flac)$/i.test(f.name)).filter(f => !L.some(q => q.f.name === f.name && q.f.size === f.size)), F = A.slice(0, Math.max(0, MAX - L.length)), over = A.length - F.length; let kept = true; try { await navigator.storage?.persist?.(); } catch { } /* ask the browser not to clear them by itself */ for (const f of F) { L.push({ f }); try { await new Promise((ok, no) => { const t = db.transaction('songs', 'readwrite'); t.objectStore('songs').add({ f }); t.oncomplete = ok; t.onerror = t.onabort = no; }); } catch { kept = false; } } if (!el.src) load(); return { n: F.length, kept, over }; },
  clear() { L = []; el.pause(); el.removeAttribute('src'); try { db.transaction('songs', 'readwrite').objectStore('songs').clear(); } catch { } },
  get live() { return !el.paused && el.volume > .01; },
  // the title screen plays your own Ginseng Strip if you have it, then goes back to the song you were on
  theme() { const k = L.findIndex(s => /ginseng/i.test(s.f.name)); if (k < 0) return false; if (was === null) { was = i; go(k); } return true; }, back() { if (was !== null) { const w = was; was = null; el.pause(); i = w % (L.length || 1); load(); } },
  tick(v) { if (v > .01 && L.length) { el.volume = Math.min(1, v); if (el.paused) el.play().catch(() => { }); } else if (!el.paused) el.pause(); },
};
