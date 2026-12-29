// Phones and tablets, shared by the games: thumb buttons that change with what you are doing, sideways full screen, and pairing a controller.
const { hypot, min, max } = Math;
const P = (d, x = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/>${x}</svg>`;
export const ICON = {
  fist: P('M7 11V7.2a1.6 1.6 0 0 1 3.2 0V6a1.6 1.6 0 0 1 3.2 0v.8a1.6 1.6 0 0 1 3.2 0v1.4a1.5 1.5 0 0 1 3 0V14c0 3.6-2.4 6-6 6h-2C8 20 5.6 17.6 5 15l-.7-2.6A1.5 1.5 0 0 1 7 11zm0 0h5.500a1.7 1.7 0 0 1 0 3.400H10'),
  jump: P('M12 20V6M5.5 12 12 5.500l6.5 6.5'), duck: P('M12 4v11M6 9.500l6 6 6-6M5 20h14'),
  gun: P('M3 8h17v4h-8l-1 3H8.500L7 20H3.500L5 12H3z'), reload: P('M19.5 12a7.5 7.5 0 1 1-2.4-5.500M19.5 3v4.500H15'),
  aim: P('M12 2v5M12 17v5M2 12h5M17 12h5', '<circle cx="12" cy="12" r="6.5"/>'), fire: P('M9 21V9c0-3 1.5-5 3-6 1.5 1 3 3 3 6v12zM9 16h6'),
  nade: P('M10 7h5l3-2M12.5 7V4', '<circle cx="12" cy="14.5" r="6"/>'), go: P('M12 20V5M6 10.5 12 4.500l6 6M6 17l6-6 6 6'), stop: P('M7 7h10v10H7z'),
  drift: P('M4 20c1-6 4-8 8-8s7-2 8-8M9 21c.700-3.6 2.6-5 5.5-5s5.5-1.5 6.5-5'), boost: P('M12 3c1 4 5 5.5 5 10.500A5 5 0 0 1 7 13.500c0-2 1-3.2 2-4.2.200 1.7 1 2.4 1.8 2.700C11 9 10.5 6 12 3z'),
  horn: P('M4 10v4h3l6 4V6l-6 4zM16.5 9.500a4 4 0 0 1 0 5M19 7a8 8 0 0 1 0 10'), out: P('M10 4H5v16h5M10 12h10M16 8l4 4-4 4'), radio: P('M9 18V6l10-2v12', '<circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'),
  view: P('M3 7h4l2-2.500h6L17 7h4v12H3z', '<circle cx="12" cy="13" r="3.5"/>'), phone: P('M7 2.500h10v19H7zM11 18.500h2'), pause: P('M8 5v14M16 5v14'),
  car: P('M4 16v-4l2.5-5h11L20 12v4zM4 12h16M6.5 16v2.500M17.5 16v2.5'), chute: P('M3 11a9 8 0 0 1 18 0zM3 11l9 10 9-10M9 11l3 10 3-10'), ball: P('M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16', '<circle cx="12" cy="12" r="8.5"/>'), use: P('M8 12.500V5.500a1.7 1.7 0 0 1 3.4 0V11l5.6 1.200a2 2 0 0 1 1.6 2.300L18 20H10l-4.5-5.500a1.5 1.5 0 0 1 2.5-2z'), skip: P('M5 5l8 7-8 7zM17 5v14'), x: P('M6 6l12 12M18 6 6 18'), scope: P('M15.5 15.5 21 21M10.5 7.500v6M7.5 10.500h6', '<circle cx="10.5" cy="10.5" r="7"/>'),
  counter: P('M5 19 19 5M14 5h5v5M5 9V5h4M5 5l5 5'), flash: P('M13 2 5 14h6l-1 8 8-12h-6z'), hook: P('M12 3v10a4 4 0 1 1-4-4M9 5l3-3 3 3'), wings: P('M2 8c4-1 7 1 10 5 3-4 6-6 10-5-1 5-4 8-8 8l-2 3-2-3c-4 0-7-3-8-8z'), dive: P('M5 5l14 14M19 9v10H9'), dart: P('M4 20 20 4M20 4h-6M20 4v6M4 20l1-6M4 20l6-1'), swap: P('M4 8h14l-4-4M20 16H6l4 4'), eye: P('M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7z', '<circle cx="12" cy="12" r="3"/>'),
};
export const MOBILE = matchMedia('(hover: none) and (pointer: coarse)').matches || /[?&]phone/.test(location.search);
const CSS = `#touch{position:fixed;inset:0;touch-action:none;pointer-events:auto;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
#touch button{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:0;margin:0;min-height:0;border:0;border-radius:50%;background:#0b0f128c;color:#fff;font:700 12px/1 'Saira Condensed',sans-serif;touch-action:none}#touch button[hidden]{display:none!important}#touch button svg{width:44%;height:44%;flex:none;pointer-events:none}#touch button span{margin-top:1px;pointer-events:none}
#touch button.main{background:#ffc62ed9;color:#0b0f12;font-size:15px}#touch button.red{background:#d63a2ed9;font-size:15px}#touch button.on{background:#f2f5f6;color:#0b0f12}#touch button.set{background:#ffc62e;color:#0b0f12}#touch button.top{width:46px;height:46px}#touch button.top svg{width:24px;height:24px}#touch button.top span{display:none}
#touch button.ask{border-radius:30px;height:48px;padding:0 22px;background:#f2f5f6;color:#0b0f12;font-size:19px;font-weight:800;white-space:nowrap}#touch button.ask:active{background:#ffc62e}
#stick{position:absolute;display:block;bottom:auto;left:calc(max(12px,var(--sl)) + 86px);top:calc(100% - max(8px,var(--sb)) - 84px);width:128px;height:128px;margin:-64px 0 0 -64px;border:0;border-radius:50%;background:#0b0f1259;pointer-events:none;opacity:.7}#stick.on{opacity:1}#nub{position:absolute;left:36px;top:36px;width:56px;height:56px;border-radius:50%;background:#f2f5f6d0}#stick.run #nub{background:#ffc62e}
#pairing{position:fixed;inset:0;z-index:20;background:#0b0f12;color:#f2f5f6;font:500 18px/1.4 'Saira Condensed',sans-serif}
#pairing button{background:#ffc62e;color:#0b0f12;font:800 22px 'Saira Condensed',sans-serif;border:0;min-height:54px;padding:0 28px}
#pairing{overflow:auto;touch-action:pan-y;padding:max(20px,var(--st)) max(24px,var(--sr)) 28px max(24px,var(--sl))}#pairing[hidden]{display:none}#pairing header{display:flex;justify-content:space-between;align-items:center;gap:20px}#pairing h2{font:800 40px/1 'Saira Condensed',sans-serif;margin:0}#pairing h3{color:#ffc62e;font-size:24px;margin:0 0 6px}#pairing p{max-width:60ch;margin:12px 0 0;font-size:18px}#pairing ol{margin:0;padding-left:1.2em;display:grid;gap:7px}#pairing ol+h3{margin-top:18px}#pairing .st{font-size:23px;font-weight:800;color:#ffc62e;margin:10px 0 16px}#pairing .st.ok{color:#8fe07f}#pairing .cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:24px 50px}`;
const BLUE = `<header><h2>Connect a controller</h2><button>Back</button></header><p class="st" role="status"></p><div class="cols"><div><h3>Xbox controller</h3><ol><li>Press the Xbox button in the middle to turn it on.</li><li>On the top edge, hold the small round button for 3 seconds until the Xbox light blinks fast.</li><li>On your phone open Settings, then Bluetooth, and tap Xbox Wireless Controller.</li><li>Come back here and press any button on the controller.</li></ol><p>Look at the plastic around the Xbox button. If it is the same piece as the front of the controller, it has Bluetooth. If it is a separate shiny piece joined to the top buttons, it is the older kind with no Bluetooth. On most Android phones that one still works with a USB cable.</p></div><div><h3>PlayStation controller</h3><ol><li>Start with it switched off.</li><li>Hold the PS button and the small button left of the touchpad (Share or Create) until the light flashes.</li><li>On your phone open Settings, then Bluetooth, and tap the controller.</li><li>Come back here and press any button on it.</li></ol><h3>Full screen on iPhone</h3><p>In Safari tap Share, then Add to Home Screen. Open the game from that new icon.</p></div></div>`;

// live: are you playing right now. Call step() every frame
export function phoneKit({ live }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const kit = { step() { } }; if (!MOBILE) return kit; document.body.classList.add('mobile');
  const page = document.createElement('section'); page.id = 'pairing'; page.hidden = true; page.setAttribute('aria-label', 'Connect a controller'); page.innerHTML = BLUE; document.body.append(page); const line = page.querySelector('.st'); page.querySelector('button').onclick = () => { page.hidden = true; };
  const found = () => { try { return [...navigator.getGamepads?.() || []].find(Boolean); } catch { return null; } }, say = () => { const p = found(); line.textContent = p ? 'Controller connected. Tap Back and play' : 'Waiting for a controller. Pair it, then press any button on it'; line.classList.toggle('ok', !!p); };
  addEventListener('gamepadconnected', () => { say(); if (!page.hidden) setTimeout(() => { page.hidden = true; }, 1600); }); addEventListener('gamepaddisconnected', say);
  for (const b of document.querySelectorAll('.helpb')) { const n = document.createElement('button'); n.textContent = 'Connect a controller'; n.className = 'padb'; n.onclick = () => { say(); page.hidden = false; page.scrollTop = 0; }; b.after(n); }
  let awake = null, was = false; const stay = async () => { if (awake || document.hidden) return; awake = 1; try { awake = await navigator.wakeLock?.request('screen') || 1; awake.addEventListener?.('release', () => { awake = null; }); } catch { awake = 1; } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && awake === null && live()) stay(); }); for (const k of ['gesturestart', 'dblclick']) document.addEventListener(k, e => e.preventDefault(), { passive: false });
  // pressing Play, Resume or Play again on the screen is the moment a phone lets a page go full screen
  document.addEventListener('click', e => { if (e.target.closest?.('.go') && !e.target.closest('#help')) window.Sideways?.full?.(); });
  kit.step = () => { const l = live(); if (l && !was) stay(); was = l; };
  return kit;
}

// btns: name -> [picture, word, class]. deck: what you are doing -> [name, px from the right, px from the bottom, size]. top: small buttons, [name, px from the left, px from the top]
export function thumbs({ btns, deck, top = [], ctx, down, up, look, move, asks, extra, laid, lookOn = [] }) {
  const T = document.querySelector('#touch'), S = document.querySelector('#stick'), N = document.querySelector('#nub'), ids = {}, el = {}, R = 52; let cur = '', sig = '', pills = [];
  for (const n in btns) { const [i, w, c = ''] = btns[n], b = document.createElement('button'); b.dataset.b = n; b.className = c; b.innerHTML = `${ICON[i]}<span>${w}</span>`; b.setAttribute('aria-label', w); T.append(b); el[n] = b; }
  for (const [n, x, y] of top) { el[n].classList.add('top'); el[n].style.cssText = `left:calc(max(8px,var(--sl)) + ${x}px);top:calc(max(6px,var(--st)) + ${y}px)`; }
  const letGo = id => { const q = ids[id]; if (!q) return; delete ids[id]; if (q.s) { move(0, 0, false); S.classList.remove('on', 'run'); S.style.left = S.style.top = N.style.transform = ''; } if (q.b && !Object.values(ids).some(o => o.b === q.b)) { el[q.b].classList.remove('on'); up?.(q.b); } }, drop = () => { for (const k in ids) letGo(k); };
  T.addEventListener('contextmenu', e => e.preventDefault());
  T.addEventListener('pointerdown', e => {
    e.preventDefault(); try { T.setPointerCapture(e.pointerId); } catch { } const b = e.target.closest('button'), id = e.pointerId; if (b?.dataset.p) { pills[+b.dataset.p]?.[1](); return; }
    if (b?.dataset.b) { const n = b.dataset.b; ids[id] = { b: n, l: lookOn.includes(n), x: e.clientX, y: e.clientY }; b.classList.add('on'); try { navigator.vibrate?.(9); } catch { } down(n); return; }
    if (!Object.values(ids).some(q => q.s) && e.clientX < innerWidth * .42) { ids[id] = { s: 1, x: e.clientX, y: e.clientY }; S.classList.add('on'); S.style.left = e.clientX + 'px'; S.style.top = e.clientY + 'px'; } else ids[id] = { l: 1, x: e.clientX, y: e.clientY };
  });
  T.addEventListener('pointermove', e => {
    const q = ids[e.pointerId]; if (!q) return; const dx = e.clientX - q.x, dy = e.clientY - q.y;
    if (q.s) { const l = hypot(dx, dy) / R; if (l > 1.9) { q.x += dx * (1 - 1.9 / l); q.y += dy * (1 - 1.9 / l); S.style.left = q.x + 'px'; S.style.top = q.y + 'px'; } const m = min(1, l), a = l || 1, x = dx / R / a, y = dy / R / a, k = max(0, (m - .12) / .88), run = l > 1.35; S.classList.toggle('run', run); N.style.transform = `translate(${x * m * 40}px,${y * m * 40}px)`; move(x * k, -y * k, run); }
    else if (q.l) { look?.(dx, dy); q.x = e.clientX; q.y = e.clientY; }
  });
  const end = e => letGo(e.pointerId); T.addEventListener('pointerup', end); T.addEventListener('pointercancel', end); addEventListener('blur', drop);
  const lay = () => {
    const k = max(.86, min(1.3, min(innerWidth / 812, innerHeight / 375))), L = [...deck[cur] || [], ...extra?.(cur) || []];
    for (const n in el) { const t = top.some(q => q[0] === n), q = L.find(o => o[0] === n); el[n].hidden = !q && !t; if (q) { const s = el[n].style; s.right = `calc(max(8px,var(--sr)) + ${q[1] * k}px)`; s.bottom = `calc(max(6px,var(--sb)) + ${q[2] * k}px)`; s.width = s.height = q[3] * k + 'px'; } } laid?.(el, k);
  };
  return {
    el, drop, word(n, w) { const s = el[n].lastChild; if (s.textContent !== w) s.textContent = w; },
    step() {
      if (T.hidden) { if (cur) { drop(); cur = sig = ''; } return; } const c = ctx(), s = c + innerWidth + 'x' + innerHeight + (extra?.(c) || []).map(q => q[0]); if (c !== cur) { for (const k in ids) if (ids[k].b) letGo(k); cur = c; } if (s !== sig) { sig = s; lay(); }
      if (asks) { const A = asks(), k = max(.86, min(1.3, min(innerWidth / 812, innerHeight / 375))), t = A.map(a => a[0]).join('|'); pills = A; if (T.dataset.asks !== t) { T.dataset.asks = t; T.querySelectorAll('.ask').forEach(b => b.remove()); A.forEach((a, i) => { const b = document.createElement('button'); b.className = 'ask'; b.dataset.p = String(i); b.textContent = a[0]; b.style.cssText = `right:calc(max(8px,var(--sr)) + ${232 * k}px);bottom:${(100 + i * 56) * k}px`; T.append(b); }); } }
    },
  };
}
