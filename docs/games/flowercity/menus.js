// The menus: one list, one bright bar, and the same buttons everywhere. Built for a controller first; mouse, keys and thumbs drive the same thing.
const $ = s => document.querySelector(s);
export const TABS = [['map', 'Map'], ['pause', 'Game'], ['quests', 'Missions'], ['roses', 'Roses'], ['opts', 'Settings'], ['music', 'Music'], ['help', 'Controls']];
const KEYS = { a: 'Enter', b: 'Esc', x: 'X', y: 'C', lb: 'Q', rb: 'E', menu: 'Esc', lr: '\u2190 \u2192', rs: 'Drag', trig: 'Wheel', ls: 'Drag', pad: '\u2190 \u2192' };
const COL = { a: '#3fae49', b: '#e0453a', x: '#2f7fe0', y: '#e9b21c' }, PS = { a: '\u2715', b: '\u25cb', x: '\u25a1', y: '\u25b3', lb: 'L1', rb: 'R1', menu: 'OPTIONS' };
export function makeMenus(X) {
  const { pad, isTouch, act, audio, goTab } = X; let cur = null, tabs = false, sig = '', osk = null;
  const glyph = k => { if (isTouch()) return ''; if (!pad.on) return `<i class="gk">${KEYS[k] || k}</i>`; if (COL[k]) return `<i class="gp" style="background:${pad.ps ? '#23292e' : COL[k]}">${pad.ps ? PS[k] : k.toUpperCase()}</i>`; if (k === 'lr' || k === 'pad') return '<svg class="gd" viewBox="0 0 24 24"><path d="M8.5 1.5h7v7h7v7h-7v7h-7v-7h-7v-7h7z" fill="#23292e" stroke="#fff" stroke-width="1.6"/><path d="M2.5 9.5h6v5h-6zM15.5 9.5h6v5h-6z" fill="#ffc62e"/></svg>'; if (k === 'rs' || k === 'ls') return `<i class="gp" style="background:#23292e">${k === 'rs' ? 'R' : 'L'}</i>`; if (k === 'trig') return `<i class="gk">${pad.ps ? 'L2 R2' : 'LT RT'}</i>`; return `<i class="gk">${pad.ps && PS[k] || k.toUpperCase()}</i>`; };
  const root = () => osk ? $('#osk') : cur && $('#' + cur);
  const all = () => { const r = root(); return r ? [...r.querySelectorAll('button,input,.er')].filter(e => e.offsetParent && !e.disabled && e.tabIndex >= 0) : []; };
  const foot = () => {
    const f = $('#keys'), L = []; f.innerHTML = ''; if (!cur && !osk) { f.hidden = true; return; } f.hidden = false;
    if (osk) L.push(['a', 'Type'], ['x', 'Delete'], ['y', 'Space'], ['menu', 'Done'], ['b', 'Close']);
    else if (cur === 'map') { if (!isTouch() && !pad.on) L.push(['ls', 'Move'], ['trig', 'Zoom']); else if (pad.on) L.push(['ls', 'Move'], ['trig', 'Zoom'], ['pad', 'Pick a group: left is on or off, right jumps to it']); L.push(['a', 'Set GPS'], ['x', 'Fast travel here'], ['y', 'Pick a place'], ['b', 'Close']); }
    else { if (cur === 'opts' || cur === 'looks') L.push(['lr', 'Change']); if (cur === 'looks') L.push(['rs', 'Turn around']); if (cur !== 'help' && cur !== 'looks') L.push(['a', 'Select']); if (cur === 'music' && X.songs.has() && $('#songo').hidden) L.push(['x', 'Add to queue'], ['y', 'Rename, remove, play next']); if (cur !== 'menu') L.push(['b', cur === 'pause' ? 'Resume' : 'Back']); }
    for (const [k, t] of L) { if (isTouch() && /^(a|lr|rs|ls|trig|pad)$/.test(k) && !(cur === 'map' && k === 'a')) continue; const b = document.createElement('button'); b.tabIndex = -1; b.innerHTML = glyph(k); b.append(t); b.onclick = () => { if (k === 'a' && cur !== 'map') return; act(k); }; f.append(b); }
    const t = $('#tabs'); t.hidden = !tabs || !!osk; if (!t.hidden) { t.innerHTML = ''; const side = k => { const s = document.createElement('span'); s.innerHTML = glyph(k); return s; }; t.append(side('lb')); for (const [id, n] of TABS) { const b = document.createElement('button'); b.tabIndex = -1; b.textContent = n; b.setAttribute('aria-current', id === cur ? 'page' : 'false'); b.onclick = () => goTab(id); t.append(b); if (id === cur) requestAnimationFrame(() => b.scrollIntoView({ block: 'nearest', inline: 'center' })); } t.append(side('rb')); }
  };
  let lit = null; const light = e => { if (lit !== e) { lit?.classList.remove('sel'); lit = e; e?.classList.add('sel'); } };
  addEventListener('focusin', e => { if (e.target.closest?.('.screen,#osk')) light(e.target); });
  const focus = e => { if (!e) return; light(e); e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest' }); };
  function move(k) {
    const L = all(), c = document.activeElement, i = L.indexOf(c); if (i < 0) { focus(L[0]); return; }
    if (c.go && (k === 'left' || k === 'right')) { c.go(k === 'left' ? -1 : 1); return; }
    const a = c.getBoundingClientRect(), side = k === 'left' || k === 'right'; let b = null, bd = 1e9;
    for (const e of L) if (e !== c) { const r = e.getBoundingClientRect(), dx = r.x + r.width / 2 - a.x - a.width / 2, dy = r.y + r.height / 2 - a.y - a.height / 2, f = k === 'left' ? -dx : k === 'right' ? dx : k === 'up' ? -dy : dy; if (f < 5) continue;
      const gap = side ? Math.max(0, Math.max(a.top, r.top) - Math.min(a.bottom, r.bottom)) : Math.max(0, Math.max(a.left, r.left) - Math.min(a.right, r.right)); if (side && gap > 0) continue; const o = f + gap * 3 + (side ? 0 : Math.min(Math.abs(r.x - a.x), Math.abs(dx)) * .15); if (o < bd) { bd = o; b = e; } }
    if (!b && !side && L.length > 1) b = k === 'up' ? L[L.length - 1] : L[0]; // off the end: round to the other side
    if (b) { focus(b); audio.play('ui'); } }
  const press = () => { const c = document.activeElement; if (!all().includes(c)) { focus(all()[0]); return; } if (c.tagName === 'INPUT' && c.type !== 'file' && pad.on) { type(c); return; } audio.play('pick', .5); c.go ? c.go(1) : c.click(); };
  /* typing with a controller */
  function type(input) {
    const was = input; osk = { input, num: input.inputMode === 'numeric' }; const e = $('#osk'); e.hidden = false; $('#oskt').textContent = document.querySelector(`label[for=${input.id}]`)?.textContent || ''; const K = $('#oskk'); K.innerHTML = '';
    const rows = osk.num ? ['12345', '67890'] : ['1234567890', 'QWERTYUIOP', "ASDFGHJKL'", 'ZXCVBNM-.']; K.style.setProperty('--n', osk.num ? 5 : 10);
    for (const r of rows) for (const ch of r) { const b = document.createElement('button'); b.textContent = ch; b.onclick = () => put(ch); K.append(b); }
    osk.was = was; paint(); foot(); sig = ''; focus(K.children[osk.num ? 0 : 10]);
  }
  const put = ch => { const i = osk.input, m = +i.maxLength > 0 ? i.maxLength : 40; if (i.value.length >= m) { audio.play('empty'); return; } i.value += /[A-Z]/.test(ch) && i.value && !/[ '-]$/.test(i.value) ? ch.toLowerCase() : ch; audio.play('ui'); paint(); };
  const paint = () => { $('#oskv').textContent = osk.input.value; const s = $('#osks'); s.innerHTML = ''; for (const n of X.suggest(osk.input).slice(0, 4)) { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { osk.input.value = n; shut(true); }; s.append(b); } };
  const shut = next => { const i = osk.input; osk = null; $('#osk').hidden = true; foot(); const L = all(), n = L.indexOf(i); focus(L[next ? Math.min(L.length - 1, n + 1) : n]); audio.play('pick', .5); };
  function oskAct(k) { if (k === 'b') shut(false); else if (k === 'menu') shut(true); else if (k === 'x') { osk.input.value = osk.input.value.slice(0, -1); audio.play('ui'); paint(); } else if (k === 'y') { if (osk.input.value && !osk.num) { osk.input.value += ' '; paint(); } } else if (k === 'a') { const c = document.activeElement; $('#osk').contains(c) ? c.click() : focus(all()[0]); } else if (/left|right|up|down/.test(k)) move(k); }
  // the mouse moves the same bright bar
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !cur || !(e.movementX || e.movementY)) return; const b = e.target.closest?.('.screen button,.screen .er,#osk button'); if (b && !b.disabled && b.tabIndex >= 0 && document.activeElement !== b && !(document.activeElement?.tagName === 'INPUT' && cur === 'who')) { light(b); b.focus({ preventScroll: true }); } });
  return {
    get cur() { return cur; }, get typing() { return !!osk; }, get tabs() { return tabs; }, glyph,
    on(n, withTabs) { if (osk) { osk = null; $('#osk').hidden = true; } cur = n; tabs = !!withTabs; document.body.classList.toggle('tabbed', tabs); $('#tabs').hidden = !tabs; foot(); },
    first() { const r = root(); if (r) focus(r.querySelector('[data-first]:not(:disabled)') || all()[0]); },
    act(k) { if (osk) { oskAct(k); return true; } if ((k === 'lb' || k === 'rb') && tabs) { const i = TABS.findIndex(t => t[0] === cur), n = (i + (k === 'lb' ? TABS.length - 1 : 1)) % TABS.length; audio.play('pick', .5); goTab(TABS[n][0]); return true; } if (cur === 'map') return false; if (cur === 'music' && X.songs.act(k, document.activeElement)) return true; if (k === 'a') { press(); return true; } if (/^(left|right|up|down)$/.test(k)) { const L = all(); if (L.length) move(k); else if (k === 'up' || k === 'down') $('#' + cur).scrollBy({ top: k === 'up' ? -140 : 140, behavior: 'smooth' }); return true; } return false; },
    foot, pick: focus,
    scroll(v) { const r = root(); if (r && r.scrollHeight > r.clientHeight + 2) r.scrollTop += v; },
    step() { const s = `${pad.on}${pad.ps}${isTouch()}${cur}${!!osk}`; if (s !== sig) { sig = s; foot(); X.swapped?.(); } },
  };
}
