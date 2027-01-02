// Plays the radio songs. music/ holds the ones made for this game. mysongs/ is a private folder that only exists on the player's own computer.
// Two players take turns, so one song melts into the next. Each station keeps its own clock, so it carries on while you listen to something else.
const OUT = 1.2, R = Math.random, wrapN = (a, n) => (a % n + n) % n, clock = () => performance.now() / 1000;
const decks = typeof Audio === 'undefined' ? [] : [0, 1].map(() => ({ el: new Audio(), g: 0, to: 0, rate: 1, id: 0 }));
const ST = {}; let key = null, want = 0, seen = -9, cur = null, master = 0, seq = 0, soon = null, tick0 = clock(), track = null, since = 0;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const file = s => s.blob ??= fetch(s.dir + s.f + '.mp3').then(r => { if (!r.ok) throw Error(r.status); return r.blob(); }).catch(e => { s.blob = null; s.bad = true; throw e; });
// where a station is right now
function spot(q) { const len = q.l.reduce((s, x) => s + x.d - OUT, 0); let t = wrapN(clock() - q.t0, len); for (let i = 0; i < q.l.length; i++) { const d = q.l[i].d - OUT; if (t < d) return [i, t]; t -= d; } return [0, 0]; }
function free(d) { d.id = 0; d.s = null; d.el.pause(); if (d.url) { URL.revokeObjectURL(d.url); d.url = null; d.el.removeAttribute('src'); d.el.load(); } }
async function play(q, i, pos, fade, out) {
  const s = q.l[i], same = pos > 0 && decks.find(d => d.url && d.s && d.s.dir + d.s.f === s.dir + s.f && !d.el.ended && d.g > .02); // this very song is still sounding (the menu song is also on 102.2, or you got back in the car): carry on with it. A second copy would play over the first
  if (same) { soon = null; seq++; for (const d of decks) if (d !== same) { d.to = 0; d.rate = 1 / .2; } cur = same; same.to = 1; same.rate = 1 / fade; same.i = i; track = s; q.t0 = clock() - q.l.slice(0, i).reduce((a, x) => a + x.d - OUT, 0) - same.el.currentTime; return; }
  const id = ++seq; soon = id; let b; try { b = await file(s); } catch { if (soon === id) { soon = null; q.fail = (q.fail || 0) + 1; if (q.fail < q.l.length) play(q, (i + 1) % q.l.length, 0, fade, out); } return; }
  for (const x of q.l) if (x !== s && x !== q.l[(i + 1) % q.l.length]) x.blob = null; // keep only two songs in memory
  if (soon !== id) return; const d = decks.find(x => x !== cur) || decks[0]; free(d); d.id = id; d.g = 0; d.to = 0; d.s = s; d.url = URL.createObjectURL(b); d.el.src = d.url; d.el.volume = 0;
  await new Promise(ok => { d.el.onloadedmetadata = d.el.onerror = ok; setTimeout(ok, 4000); }); if (soon !== id) { if (d.id === id) free(d); return; }
  if (pos > .5) d.el.currentTime = Math.min(pos, d.el.duration - 8 || pos); q.fail = 0; soon = null; if (cur) { cur.to = 0; cur.rate = 1 / out; } cur = d; d.to = 1; d.rate = 1 / fade; d.i = i; track = s; since = clock(); d.next = false;
}
function drop(out = .6) { soon = null; if (cur) { cur.to = 0; cur.rate = 1 / out; cur = null; } track = null; }
function step() {
  const t = clock(), dt = Math.min(1.5, t - tick0); tick0 = t; const goal = t - seen > 1.3 ? 0 : want; master += Math.max(-dt * 1.6, Math.min(dt * 1.6, goal - master));
  for (const d of decks) { d.g += Math.max(-dt * d.rate, Math.min(dt * d.rate, d.to - d.g)); if (d.g <= .001 && d.to === 0) { if (d.url && d !== cur && d.id !== soon) free(d); continue; } if (!d.url) continue; d.el.volume = Math.max(0, Math.min(1, Math.sin(d.g * Math.PI / 2) * master)); if (master <= .002 && goal === 0) { if (!d.el.paused) d.el.pause(); } else if (d.el.paused && !d.el.ended && !d.ask) { d.ask = true; d.el.play().catch(() => { }).finally(() => setTimeout(() => { d.ask = false; }, 250)); } }
  const q = ST[key]; if (!q || !cur || soon || cur.el.paused && !cur.el.ended) return; const left = (cur.el.duration || 1e9) - cur.el.currentTime, n = (cur.i + 1) % q.l.length; if (left < 25) file(q.l[n]).catch(() => { }); if (n === cur.i ? cur.el.ended || left < .06 : left < OUT + .1 || cur.el.ended) { q.t0 = clock() - q.l.slice(0, n).reduce((s, x) => s + x.d - OUT, 0); play(q, n, 0, n === cur.i ? .05 : .5, n === cur.i ? .05 : Math.max(.3, Math.min(OUT, left - .1))); }
}
if (decks.length) setInterval(step, 50);
export const songs = {
  has: k => !!ST[k], get track() { return track; }, get age() { return track ? clock() - since : 99; }, get key() { return key; }, get master() { return master; }, decks,
  async init() { const get = async dir => { try { const r = await fetch(dir + 'list.json'); if (!r.ok) return {}; const L = await r.json(); for (const k in L) for (const s of L[k]) s.dir = dir; return L; } catch { return {}; } }; try { const L = await get('./music/'); if (/^(localhost|127\.0\.0\.1)$/.test(globalThis.location?.hostname || '')) { const P = await get('./mysongs/'); for (const k in P) L[k] = k === 'theme' ? P[k] : [...P[k], ...(L[k] || [])]; } for (const k in L) if (L[k].length) { const l = shuffle(L[k]); ST[k] = { l, t0: clock() - R() * l.reduce((s, x) => s + x.d, 0) }; } if (ST.theme) ST.lean = { l: ST.theme.l.map(x => ({ ...x })), t0: clock() - R() * 60 }; return true; } catch { return false; } },
  // called every frame: which station, how loud. The theme always starts from its beginning.
  tick(k, v) { seen = clock(); want = k && ST[k] ? v : 0; if (!k || !ST[k]) { if (key) { key = null; drop(1); } return; } if (k === key) return; const old = key; key = k; const q = ST[k]; if (k === 'theme') q.t0 = clock(); const [i, p] = spot(q); play(q, i, p, k === 'theme' ? 2.5 : .5, old === 'theme' ? 2 : .5); },
  skip() { const q = ST[key]; if (!q || soon) return ''; const n = ((cur?.i ?? spot(q)[0]) + 1) % q.l.length; q.t0 = clock() - q.l.slice(0, n).reduce((s, x) => s + x.d - OUT, 0); play(q, n, 0, .3, .3); return q.l[n].t; },
  names: { rap: '98.7 Brampton Rap', desirap: '91.5 Desi Rap', desi: '105.1 Desi Hits', lean: '102.2 Slow Fade' },
};
