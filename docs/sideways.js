// A game on a phone is always landscape. When the phone itself will not turn the picture (rotation lock, iPhone, a browser inside another app),
// the page is turned a quarter turn here instead, and everything that asks about sizes and touches is given the turned numbers.
// Load this before anything else on the page, as a plain script.
(() => {
  const phone = matchMedia('(hover: none) and (pointer: coarse)').matches || /[?&]phone/.test(location.search), root = document.documentElement, S = window.Sideways = { on: false, phone, full() {} };
  const inset = (t, r, b, l) => `:root{--st:env(safe-area-inset-${t},0px);--sr:env(safe-area-inset-${r},0px);--sb:env(safe-area-inset-${b},0px);--sl:env(safe-area-inset-${l},0px)}`;
  const st = document.createElement('style'); st.textContent = inset('top', 'right', 'bottom', 'left'); document.head.append(st); if (!phone) return;
  const find = (o, k) => { for (; o; o = Object.getPrototypeOf(o)) { const d = Object.getOwnPropertyDescriptor(o, k); if (d) return d; } }, gw = find(window, 'innerWidth').get, gh = find(window, 'innerHeight').get, W = () => gw.call(window), H = () => gh.call(window);
  Object.defineProperty(window, 'innerWidth', { configurable: true, get: () => S.on ? H() : W() }); Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => S.on ? W() : H() });
  const M = MouseEvent.prototype, cx = find(M, 'clientX').get, cy = find(M, 'clientY').get;
  for (const k of ['clientX', 'x', 'pageX']) Object.defineProperty(M, k, { configurable: true, get() { return S.on ? cy.call(this) : cx.call(this); } }); for (const k of ['clientY', 'y', 'pageY']) Object.defineProperty(M, k, { configurable: true, get() { return S.on ? W() - cx.call(this) : cy.call(this); } });
  const box = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function () { const r = box.call(this); return S.on ? new DOMRect(r.top, W() - r.right, r.height, r.width) : r; };
  // style sheets: in a turned page a "vw" is really a "vh", and a rule for short screens has to look at the width
  const other = { 'max-width': 'max-height', 'max-height': 'max-width', 'min-width': 'min-height', 'min-height': 'min-width' }, edge = { top: 'right', right: 'bottom', bottom: 'left', left: 'top' };
  const units = s => s.replace(/(\d)v([wh])\b/g, (_, n, a) => n + 'v' + (a === 'w' ? 'h' : 'w')).replace(/safe-area-inset-(top|right|bottom|left)/g, (_, e) => 'safe-area-inset-' + edge[e]).replace(/pan-y/g, 'pan-x');
  const turn = r => r.media && r.cssRules ? `@media ${r.media.mediaText.replace(/(max|min)-(width|height)/g, q => other[q])}{${[...r.cssRules].map(turn).join('\n')}}` : units(r.cssText);
  const twins = new Map(), sheets = () => { for (const s of [...document.styleSheets]) { const n = s.ownerNode; if (!n || n === st || n.dataset.turned || twins.has(n)) continue; let t; try { t = [...s.cssRules].map(turn).join('\n'); if (t === [...s.cssRules].map(r => r.cssText).join('\n')) { twins.set(n, null); continue; } } catch { continue; } const e = document.createElement('style'); e.dataset.turned = 1; e.textContent = t; n.after(e); twins.set(n, e); } for (const [n, e] of twins) if (e) { if (n.sheet) n.sheet.disabled = S.on; e.sheet.disabled = !S.on; } };
  const frame = document.createElement('style'); let size = '', typing = false;
  function check() {
    const w = W(), h = H(), on = h > w && w < 620 && !typing, s = on + '|' + w + '|' + h; if (s === size) return; size = s; const flip = on !== S.on; S.on = on; st.textContent = on ? inset('right', 'bottom', 'left', 'top') : inset('top', 'right', 'bottom', 'left');
    frame.textContent = on ? `html{overflow:hidden!important}body{position:fixed!important;margin:0!important;left:${w}px!important;top:0!important;width:${h}px!important;height:${w}px!important;transform:rotate(90deg);transform-origin:0 0;overflow:hidden!important}` : ''; root.classList.toggle('turned', on); sheets(); if (flip || on) dispatchEvent(new Event('resize'));
  }
  document.head.append(frame); S.check = () => { size = ''; check(); };
  addEventListener('resize', e => { if (e.isTrusted) check(); }); screen.orientation?.addEventListener?.('change', () => setTimeout(check, 60)); addEventListener('orientationchange', () => setTimeout(check, 120)); setInterval(check, 700);
  document.addEventListener('DOMContentLoaded', S.check); addEventListener('load', S.check);
  // typing needs the keyboard the right way up
  const box2 = e => /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && !/range|checkbox|file|button/.test(e.target.type); document.addEventListener('focusin', e => { if (box2(e)) { typing = true; check(); } }); document.addEventListener('focusout', e => { if (box2(e)) { typing = false; setTimeout(check, 250); } });
  // Play and Resume are the moments a phone allows full screen; where it also allows turning, the phone does the turning itself
  S.full = async () => { try { if (!document.fullscreenElement) await root.requestFullscreen?.({ navigationUI: 'hide' }); } catch { } try { await screen.orientation?.lock?.('landscape'); } catch { } setTimeout(check, 200); };
})();
