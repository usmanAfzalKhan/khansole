// The phone: texts, voice messages, calls, and how every mission starts.
import { voice } from './voice.js';
const $ = s => document.querySelector(s), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const HUE = { Zaid: '#c2512f', Hamza: '#5a55c9', Rehan: '#1c8f73', Harman: '#c98a12', Mama: '#b83a72', Keisha: '#2b78b8', Vic: '#3a3d42', 'The Boys': '#4d7a2c' };
export function makePhone(X) {
  const { SV, G, audio } = X, T = SV.texts ??= []; let open = false, who = null, sel = 0, note = 0, wait = []; const root = $('#phone'), pop = $('#pop');
  const wall = () => { const h = Math.floor(G.hour), m = Math.floor(G.hour % 1 * 60); return `${(h + 11) % 12 + 1}:${String(m).padStart(2, '0')}`; };
  const unread = () => T.filter(m => !m.me && !m.seen).length, latest = () => [...T].reverse().find(m => !m.seen && !m.me) || [...T].reverse().find(m => m.opts && m.pick === undefined) || T.at(-1);
  function add(m) { T.push(m); while (T.length > 70) T.shift(); X.save(); if (open) draw(); }
  // text(from, words, { voice, opts, id, sender }): opts are your replies, id is the mission they start
  function text(from, words, o = {}) { add({ from, words, at: wall(), voice: 0, opts: o.opts, id: o.id, sender: o.sender, vol: 0 }); audio.play('buzz'); X.rumble(.4, 220); note = 9; pop.innerHTML = ''; const a = el('b', '', o.sender ? `${o.sender} in ${from}` : from), b = el('span', '', voice.clean(words).slice(0, 74) + (words.length > 74 ? '...' : '')), c = el('i', '', `${X.key('up')}: open phone`); pop.append(a, b, c); pop.hidden = false; }
  function later(list) { wait.push(...list); } // [[seconds, from, words, options]]
  function play(m, b) { voice.hush(); const n = voice.secs(m.words, m.sender || m.from); b?.style.setProperty('--n', n + 's'); b?.classList.add('on'); m.heard = 1; audio.opt.duck = .2; voice.speak(m.sender || m.from, m.words, { over: true, end: () => { audio.opt.duck = 1; b?.classList.remove('on'); } }); setTimeout(() => { audio.opt.duck = 1; b?.classList.remove('on'); }, n * 1300 + 600); }
  const face = n => { const f = el('span', 'face', n === 'The Boys' ? 'TB' : n[0]); f.style.background = HUE[n] || '#667'; return f; };
  function draw() {
    root.innerHTML = ''; const top = el('div', 'ptop'); top.append(el('span', '', wall()), el('span', '', `$${SV.money}`)); root.append(top); const body = el('div', 'pbody'); let first = null;
    if (!who) { root.append(el('h3', '', 'Messages')); const seen = []; for (const m of [...T].reverse()) if (!seen.includes(m.from)) { seen.push(m.from); const b = el('button', 'chat'), n = T.filter(q => q.from === m.from && !q.me && !q.seen).length, d = el('div'); d.append(el('b', '', m.from), el('span', '', m.voice ? 'Voice message' : voice.clean(m.words))); b.append(face(m.from), d); if (n) b.append(el('em', '', String(n))); b.onclick = () => { who = m.from; sel = 0; draw(); }; body.append(b); } if (!seen.length) body.append(el('p', '', 'No messages yet.')); const bag = Object.entries(X.SV.goods || {}).filter(q => q[1] > 0).map(q => X.goods[q[0]] + (q[1] > 1 ? ` x${q[1]}` : '')); if (bag.length) body.append(el('p', 'cap', `To trade: ${bag.join(', ')}`)); }
    else {
      const h = el('div', 'phead'); const bk = el('button', 'pb', 'Back'); bk.onclick = () => { who = null; sel = 0; draw(); }; h.append(bk, face(who), el('b', '', who)); root.append(h); const L = T.filter(m => m.from === who); for (const m of L) {
        const q = el('div', 'msg' + (m.me ? ' me' : '')); if (m.sender) q.append(el('small', '', m.sender)); if (m.voice) { const b = el('button', 'vm'); b.append(el('i', 'tri'), el('span', 'wave'), el('small', '', `0:${String(Math.round(voice.secs(m.words, m.sender || m.from))).padStart(2, '0')}`)); b.setAttribute('aria-label', `Play voice message from ${m.sender || m.from}`); b.onclick = () => play(m, b); q.append(b, el('p', 'cap', voice.clean(m.words))); if (!m.seen) first ??= [m, b]; } else q.append(el('p', '', voice.clean(m.words))); body.append(q); if (!m.me) m.seen = 1; }
      const last = L.filter(m => m.opts).at(-1); if (last && last.pick === undefined) { const r = el('div', 'reply'); last.opts.forEach((s, i) => { const b = el('button', 'rp', s); b.onclick = () => reply(last, i); r.append(b); }); root.append(body, r); } X.save();
    }
    if (!body.parentNode) root.append(body); const B = buttons(); sel = Math.max(0, who ? B.findIndex(b => b.classList.contains('rp')) : Math.min(sel, B.length - 1)); mark(); body.scrollTop = who ? 1e6 : 0; if (first) play(...first);
  }
  const buttons = () => [...root.querySelectorAll('button')]; function mark() { buttons().forEach((b, i) => b.toggleAttribute('data-on', i === sel)); buttons()[sel]?.scrollIntoView({ block: 'nearest' }); }
  function reply(m, i) { m.pick = i; add({ from: m.from, me: 1, words: m.opts[i], at: wall() }); audio.play('sent'); if (m.id) { const ok = X.answer(m.id, i, m); if (ok) setTimeout(shut, 500); } }
  // somebody is ringing you
  let rg = null; const card = el('div', 'ring'); card.id = 'ring'; card.hidden = true; card.setAttribute('role', 'alertdialog'); document.body.append(card);
  function ring(name, yes, no) { if (rg) return; rg = { name, yes, no, t: 17, b: 0 }; pop.hidden = true; card.innerHTML = ''; const t = el('div', 'rt'), w = el('div'); w.append(el('b', '', name), el('span', '', 'Main mission')); t.append(face(name), w); const r = el('div', 'rr'), a = el('button', 'ra', `Answer  ${X.key('up')}`), d = el('button', 'rd', `Decline  ${X.key('down')}`); a.onclick = () => pick(1); d.onclick = () => pick(0); r.append(a, d); card.append(t, r); card.setAttribute('aria-label', `${name} is calling`); card.hidden = false; }
  function pick(y) { const q = rg; if (!q) return; rg = null; card.hidden = true; audio.play(y ? 'sent' : 'ui'); y ? q.yes() : q.no(); }
  function show(f) { if (G.bat || X.D.on) return; open = G.phone = true; note = 0; pop.hidden = true; const m = latest(); who = f || (m && (!m.seen || m.opts && m.pick === undefined) ? m.from : null); sel = 0; root.hidden = false; X.loose(); draw(); audio.play('ui'); }
  function shut() { if (!open) return; open = G.phone = false; root.hidden = true; audio.opt.duck = 1; X.lock(); }
  function act(k) { if (k === 'menu' || k === 'phone') return shut(); if (k === 'b') { if (who) { who = null; sel = 0; draw(); } else shut(); return; } const B = buttons(); if (k === 'up' || k === 'down') { sel = (sel + (k === 'up' ? B.length - 1 : 1)) % (B.length || 1); mark(); audio.play('ui'); } else if (k === 'a' || k === 'x') B[sel]?.click(); }
  function step(dt) { if (rg) { card.hidden = X.D.on; if (!X.D.on) { if ((rg.b -= dt) < 0) { rg.b = 2.6; audio.play('ringtone'); X.rumble(.5, 500); } if ((rg.t -= dt) < 0) pick(0); } } if (note > 0 && (note -= dt) <= 0) pop.hidden = true; if (wait.length && !X.D.on && (wait[0][0] -= dt) < 0) { const [, f, w, o] = wait.shift(); text(f, w, o); } }
  function drop(id) { for (let i = T.length - 1; i >= 0; i--) if (T[i].id === id && T[i].pick === undefined) T.splice(i, 1); }
  return { ring, pick, get ringing() { return !!rg; }, stopRing() { rg = null; card.hidden = true; }, text, later, step, act, show, shut, drop, unread, get open() { return open; }, clear() { wait = []; }, pending: () => T.some(m => m.opts && m.pick === undefined && m.id), hide() { pop.hidden = true; shut(); } };
}
