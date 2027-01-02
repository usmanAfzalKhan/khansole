// Thumb controls for phones. The buttons change with what you are doing: walking, holding a gun, driving, flying, swimming or playing a sport.
const { hypot, min, max, abs, sign } = Math;
const P = (d, x = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/>${x}</svg>`;
const ICON = {
  fist: P('M7 11V7.2a1.6 1.6 0 0 1 3.2 0V6a1.6 1.6 0 0 1 3.2 0v.8a1.6 1.6 0 0 1 3.2 0v1.4a1.5 1.5 0 0 1 3 0V14c0 3.6-2.4 6-6 6h-2C8 20 5.6 17.6 5 15l-.7-2.6A1.5 1.5 0 0 1 7 11zm0 0h5.500a1.7 1.7 0 0 1 0 3.400H10'),
  jump: P('M12 20V6M5.5 12 12 5.500l6.5 6.5'), duck: P('M12 4v11M6 9.500l6 6 6-6M5 20h14'),
  gun: P('M3 8h17v4h-8l-1 3H8.500L7 20H3.500L5 12H3z'), reload: P('M19.5 12a7.5 7.5 0 1 1-2.4-5.500M19.5 3v4.500H15'),
  aim: P('M12 2v5M12 17v5M2 12h5M17 12h5', '<circle cx="12" cy="12" r="6.5"/>'), fire: P('M9 21V9c0-3 1.5-5 3-6 1.5 1 3 3 3 6v12zM9 16h6'),
  nade: P('M10 7h5l3-2M12.5 7V4', '<circle cx="12" cy="14.5" r="6"/>'), go: P('M12 20V5M6 10.5 12 4.500l6 6M6 17l6-6 6 6'), stop: P('M7 7h10v10H7z'),
  drift: P('M4 20c1-6 4-8 8-8s7-2 8-8M9 21c.700-3.6 2.6-5 5.5-5s5.5-1.5 6.5-5'), boost: P('M12 3c1 4 5 5.5 5 10.500A5 5 0 0 1 7 13.500c0-2 1-3.2 2-4.2.200 1.7 1 2.4 1.8 2.700C11 9 10.5 6 12 3z'),
  horn: P('M4 10v4h3l6 4V6l-6 4zM16.5 9.500a4 4 0 0 1 0 5M19 7a8 8 0 0 1 0 10'), out: P('M10 4H5v16h5M10 12h10M16 8l4 4-4 4'), radio: P('M9 18V6l10-2v12', '<circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'),
  view: P('M3 7h4l2-2.500h6L17 7h4v12H3z', '<circle cx="12" cy="13" r="3.5"/>'), phone: P('M7 2.500h10v19H7zM11 18.500h2'), pause: P('M8 5v14M16 5v14'),
  car: P('M4 16v-4l2.5-5h11L20 12v4zM4 12h16M6.5 16v2.500M17.5 16v2.5'), chute: P('M3 11a9 8 0 0 1 18 0zM3 11l9 10 9-10M9 11l3 10 3-10'), ball: P('M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16', '<circle cx="12" cy="12" r="8.5"/>'), use: P('M8 12.500V5.500a1.7 1.7 0 0 1 3.4 0V11l5.6 1.200a2 2 0 0 1 1.6 2.300L18 20H10l-4.5-5.500a1.5 1.5 0 0 1 2.5-2z'), skip: P('M5 5l8 7-8 7zM17 5v14'), x: P('M6 6l12 12M18 6 6 18'), scope: P('M15.5 15.5 21 21M10.5 7.500v6M7.5 10.500h6', '<circle cx="10.5" cy="10.5" r="7"/>'),
};
// name: picture, word, then what it does. Capital H holds a control down, W opens a wheel you slide around, anything else is a tap
const B = {
  main: ['fist', 'Hit', 'x'], fire: ['fire', 'Shoot', 'H', 'fire'], fire2: ['fire', '', 'H', 'fire'], jump: ['jump', 'Jump', 'a'], duck: ['duck', 'Duck', 'b'], guns: ['gun', 'Weapons', 'W', 'gun'], aim: ['aim', 'Aim', 'T'], reload: ['reload', 'Reload', 'reload'], nade: ['nade', 'Throw', 'throw'], zoom: ['scope', 'Zoom', 'Z'], call: ['car', 'My car', 'call'],
  gas: ['go', 'Go', 'H', 'gas'], brake: ['stop', 'Brake', 'H', 'brake'], drift: ['drift', 'Drift', 'H', 'hand'], boost: ['boost', 'Boost', 'H', 'boost'], horn: ['horn', 'Horn', 'horn'], out: ['out', 'Get out', 'car'], radio: ['radio', 'Radio', 'W', 'radio'], tunes: ['radio', 'Music', 'W', 'radio'], shoot: ['gun', 'Shoot', 'H', 'fire'],
  thr: ['go', 'Power', 'H', 'gas'], slow: ['stop', 'Slow', 'H', 'brake'], chute: ['chute', 'Open', 'a'], hit: ['ball', 'Go', 'x'], quit: ['x', 'Stop', 'b'], skip: ['skip', 'Skip', 'a'], work: ['fist', 'Tap!', 'a'],
  pause: ['pause', '', 'menu'], phone: ['phone', '', 'phone'], view: ['view', '', 'r3'],
};
// where each one sits, in px from the bottom right corner of the safe area, and how big: [name, right, bottom, size]
const DECK = {
  // On foot the thumb rests on one big button, with jump and duck at the edge. Nothing else is within its reach: the rest lives at the top or in the middle
  foot: [['main', 78, 58, 92], ['jump', 8, 84, 60], ['duck', 14, 10, 58], ['guns', 0, 8, 46]],
  gun: [['fire', 78, 58, 92], ['jump', 8, 84, 60], ['duck', 14, 10, 58], ['aim', 18, 164, 66], ['reload', 190, 18, 50], ['nade', 186, 126, 50], ['fire2', 0, 156, 58], ['guns', 0, 8, 46]],
  // one thumb: Go at rest, Brake straight above it, Drift to the side
  car: [['gas', 14, 14, 96], ['brake', 18, 126, 78], ['drift', 124, 14, 68], ['boost', 110, 98, 62], ['horn', 204, 10, 50]],
  plane: [['thr', 14, 14, 96], ['slow', 18, 126, 78]],
  fall: [['chute', 14, 14, 104]], swim: [], row: [], game: [['hit', 14, 14, 108], ['quit', 24, 138, 54]], skip: [['skip', 14, 14, 84]], work: [['work', 14, 14, 108]], off: [],
};
const TOP = ['pause', 'phone', 'view', 'tunes', 'call', 'radio', 'out'], SPOT = [0, 1, 2, 3, 4, 3, 4], R = 52;
// these do their job when the finger comes off without having moved, so a swipe that happens to start on one only turns the camera
const CALM = new Set(['reload', 'nade', 'call', 'pause', 'phone', 'view', 'horn', 'out', 'zoom']);

export function makeTouch(X) {
  const { G, me, TI, MO } = X, T = document.querySelector('#touch'), st = document.querySelector('#stick'), nub = document.querySelector('#nub'), ids = {}, el = {}; let ctx = '', sig = '', askT = 0, asked = '', askK = '', face = '', unread = -1, word = '', ammo = '', nn = -1, bk = '';
  const mk = (n, cls = '') => { const b = document.createElement('button'), [i, w] = B[n]; b.dataset.b = n; b.className = cls; b.innerHTML = `${ICON[i]}<span>${w}</span>`; b.setAttribute('aria-label', w || { pause: 'Pause', phone: 'Phone', view: 'Change the view', fire2: 'Shoot' }[n]); T.append(b); return el[n] = b; };
  for (const n in B) mk(n, TOP.includes(n) ? 'top' : ''); TOP.forEach((n, i) => el[n].style.left = `calc(max(12px, var(--sl)) + ${SPOT[i] * 52}px)`);
  const ask = document.createElement('button'); ask.id = 'ask'; ask.hidden = true; T.append(ask); const map = document.createElement('button'); map.id = 'tmap'; map.setAttribute('aria-label', 'Open the map'); T.append(map);
  const buzz = n => { try { navigator.vibrate?.(n); } catch { } };
  const where = () => {
    if (G.state !== 'play' || G.phone || me.hp <= 0) return 'off'; if (G.mine && !X.D.on) return G.how ? 'work' : 'skip'; if (X.D.on || G.lock || G.fly?.big && G.fly.ramp) return 'off';
    return me.fly ? 'plane' : me.fall ? 'fall' : G.bat ? 'game' : me.row ? 'row' : me.swim ? 'swim' : me.car ? 'car' : X.armed() ? 'gun' : 'foot';
  };
  let held = false; const stop = () => { if (!held) return; held = false; TI.mx = TI.my = TI.run = 0; st.classList.remove('run', 'lock'); nub.style.transform = ''; };
  const letGo = id => { const q = ids[id]; if (!q) return; delete ids[id]; q.el?.classList.remove('on'); if (q.s && q.lock && ctx !== 'car') { st.classList.remove('on'); TI.mx = 0; TI.my = TI.run = 1; held = true; st.style.left = st.style.top = ''; nub.style.transform = 'translate(0,-40px)'; } else if (q.s) { TI.mx = TI.my = TI.run = 0; st.classList.remove('on', 'run', 'lock'); st.style.left = st.style.top = ''; nub.style.transform = ''; } if (q.h && !Object.values(ids).some(o => o.h === q.h)) TI[q.h] = 0; if (q.w) q.w.up(); };
  const drop = () => { stop(); for (const k in ids) { if (ids[k].w) { ids[k].w.up(true); ids[k].w = null; } letGo(k); } };
  const tap = (n, id, e) => {
    const b = B[n], k = b[2], q = ids[id] = { el: el[n], x: e.clientX, y: e.clientY }; el[n].classList.add('on'); q.l = k !== 'W' && k !== 'H' ; if (CALM.has(n) || n === 'tunes' && false) { q.calm = n; q.x0 = q.x; q.y0 = q.y; return; } buzz(9);
    if (k === 'H') { q.h = b[3]; TI[q.h] = 1; q.l = n === 'fire' || n === 'fire2'; if (q.l && TI.run) stop(); if (n === 'drift') X.act('a'); }
    else if (k === 'W') { const w = b[3] === 'gun' ? X.guns() : X.radio(); if (w) { w.down(); q.w = w; } }
    else if (k === 'T') { stop(); TI.aim = TI.aim ? 0 : 1; if (!TI.aim) X.lower?.(); }
    else X.act(k);
  };
  const done = n => { buzz(9); n === 'zoom' ? X.act(G.scz === 7 ? 'down' : 'up') : X.act(B[n][2]); };
  T.addEventListener('pointerdown', e => {
    e.preventDefault(); try { T.setPointerCapture(e.pointerId); } catch { } const b = e.target.closest('button'), id = e.pointerId;
    if (G.phone) { for (let i = 0; i < 3 && G.phone; i++) X.act('b'); return; } if (ctx === 'off' || !ctx) return; if (b === ask) { buzz(12); X.act(askK); askT = 0; return; } if (b === map) { X.act('view'); return; } if (b?.dataset.b) { tap(b.dataset.b, id, e); return; }
    if (e.clientX < innerWidth * .42 && !Object.values(ids).some(q => q.s)) { stop(); ids[id] = { s: 1, x: e.clientX, y: e.clientY }; st.classList.add('on'); st.style.left = e.clientX + 'px'; st.style.top = e.clientY + 'px'; } else ids[id] = { l: 1, x: e.clientX, y: e.clientY };
  });
  T.addEventListener('pointermove', e => {
    const q = ids[e.pointerId]; if (!q) return; let dx = e.clientX - q.x, dy = e.clientY - q.y;
    if (q.s) {
      const l = hypot(dx, dy) / R, far = l > 1.9; if (far) { q.x += dx * (1 - 1.9 / l); q.y += dy * (1 - 1.9 / l); st.style.left = q.x + 'px'; st.style.top = q.y + 'px'; } const m = min(1, l), a = l || 1, ux = dx / R / a, uy = dy / R / a, dead = max(0, (m - .12) / .88);
      const drive = ctx === 'car'; TI.mx = drive ? sign(dx) * max(0, min(1, abs(dx) / R) - .08) ** 1.35 * 1.12 : ux * dead; TI.mx = max(-1, min(1, TI.mx)); TI.my = drive ? 0 : -uy * dead; TI.run = ctx !== 'car' && l > 1.2 && uy < .35 ? 1 : 0; q.lock = TI.run && l > 1.75 && uy < -.8; st.classList.toggle('run', !!TI.run); st.classList.toggle('lock', !!q.lock); nub.style.transform = `translate(${ux * m * 40}px,${drive ? 0 : uy * m * 40}px)`;
    } else if (q.w) { q.w.stick(dx / 46, dy / 46); } else if (q.l) { if (q.calm && hypot(e.clientX - q.x0, e.clientY - q.y0) > 14) { q.el?.classList.remove('on'); q.calm = null; } const t = e.timeStamp, sp = hypot(dx, dy) / max(4, min(40, t - (q.t || t - 16))), f = (1 + min(.9, max(0, sp - .35) * .75)) * (TI.aim ? .72 : 1) * (X.fric?.() ?? 1); q.t = t; MO.x += dx * 2.3 * f; MO.y += dy * 1.9 * f; q.x = e.clientX; q.y = e.clientY; }
  });
  const up = e => letGo(e.pointerId); T.addEventListener('pointerup', e => { const n = ids[e.pointerId]?.calm; up(e); if (n && !el[n].hidden) done(n); }); T.addEventListener('pointercancel', up); T.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('blur', drop);
  const lay = () => {
    const on = new Set(DECK[ctx].map(q => q[0])); if (ctx === 'car' && X.armed()) on.add('shoot'); if (ctx === 'gun' && X.scope() && TI.aim) on.add('zoom'); const k = max(.86, min(1.3, min(innerWidth / 812, innerHeight / 375)));
    const L = [...DECK[ctx]]; if (on.has('shoot')) L.push(['shoot', 188, 84, 56]); if (on.has('zoom')) L.push(['zoom', 100, 176, 52]);
    for (const n in el) { const q = L.find(o => o[0] === n), top = TOP.includes(n); el[n].hidden = top ? ctx === 'off' || ctx === 'skip' || (n === 'tunes' || n === 'call') && (ctx !== 'foot' || X.fight?.()) || n === 'radio' && ctx !== 'car' || n === 'out' && !(ctx === 'car' || ctx === 'plane' || ctx === 'row') : !q; if (n === 'guns' && q) { el[n].style.bottom = `calc(max(6px, var(--sb)) + ${q[2] * k}px)`; } else if (n === 'fire2' && q) { const s = el[n].style; s.left = 'max(14px, var(--sl))'; s.bottom = `calc(max(6px, var(--sb)) + ${q[2] * k}px)`; s.width = s.height = q[3] * k + 'px'; } else if (q) { const s = el[n].style; s.right = `calc(max(8px, var(--sr)) + ${q[1] * k}px)`; s.bottom = `calc(max(6px, var(--sb)) + ${q[2] * k}px)`; s.width = s.height = q[3] * k + 'px'; } }
    ask.style.right = `calc(max(8px, var(--sr)) + ${(ctx === 'car' ? 232 : ctx === 'swim' ? 30 : 176) * k}px)`; ask.style.bottom = `calc(max(6px, var(--sb)) + ${(ctx === 'foot' ? 176 : ctx === 'gun' ? 196 : 96) * k}px)`; map.hidden = ctx === 'off' || ctx === 'skip' || ctx === 'work' || ctx === 'game'; st.hidden = ctx === 'off' || ctx === 'skip';
  };
  return {
    // a question on the screen ("Get in", "Talk") becomes a button you can press
    ask(k, s) { askT = performance.now() + 220; if (s !== asked || k !== askK) { asked = s; askK = k; ask.textContent = s; } }, drop, get ctx() { return ctx; },
    step(on) {
      T.hidden = !on; if (!on) { if (ctx !== '') { drop(); ctx = sig = ''; TI.aim = 0; } return; } const c = where(), s = c + !!X.fight?.() + X.armed() + X.scope() + TI.aim + innerWidth + 'x' + innerHeight;
      if (c !== ctx) { if (c === 'off' || c === 'skip' || (c === 'car') !== (ctx === 'car') || c === 'plane' || ctx === 'plane') drop(); if (c !== 'gun') TI.aim = 0; ctx = c; } if (s !== sig) { sig = s; lay(); } el.aim.classList.toggle('set', !!TI.aim); el.duck.classList.toggle('set', !!me.crouch); el.nade.hidden = c !== 'gun' || !X.nades(); if (nn !== X.grenades()) { nn = X.grenades(); el.nade.lastChild.textContent = `Throw ${nn}`; } { const b = X.box?.(), k = b ? b.map(Math.round).join() : ''; if (k !== bk) { bk = k; if (b) Object.assign(map.style, { left: b[0] + 'px', top: b[1] + 'px', width: b[2] + 'px', height: b[3] + 'px', margin: 0 }); } } { const a = X.ammo(); if (a !== ammo) { ammo = a; el.guns.lastChild.textContent = a; } el.reload.classList.toggle('low', X.low()); } if (held && (me.hp <= 0 || me.crouch && !(me.dash > 0))) stop();
      ask.hidden = c === 'off' || c === 'skip' || c === 'work' || performance.now() > askT; const f = G.focus ? (!ask.hidden && asked.length < 10 ? asked : 'Use') : ''; if (f && f !== 'Use') ask.hidden = true; if (f !== face) { face = f; el.main.innerHTML = f ? `${ICON.use}<span>${f.replace(/[<&]/g, '')}</span>` : `${ICON.fist}<span>Hit</span>`; } if (c === 'game') { const w = { kick: 'Kick', hoop: 'Shoot' }[G.bat.kind] || 'Hit'; if (w !== word) { word = w; el.hit.lastChild.textContent = w; } } const u = X.unread(); if (u !== unread) { unread = u; u ? el.phone.dataset.n = u > 9 ? '9+' : u : delete el.phone.dataset.n; }
    },
  };
}
