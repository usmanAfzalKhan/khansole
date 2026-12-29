import { games } from './games.js';
import { readPad, NAMES } from './pad.js';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

// Games: the first one gets the big picture, the rest line up under it
const cards = games.map((g, i) => {
  const href = `games/${g.slug}/`, img = el('img', { loading: i ? 'lazy' : 'eager', decoding: 'async', alt: g.alt, width: 1920, height: 1080 });
  img.sizes = i ? '(max-width:820px) 100vw, 50vw' : '100vw';
  img.srcset = `media/${g.slug}-small.webp 960w, media/${g.slug}.webp 1920w`;
  img.src = `media/${g.slug}.webp`;
  const pic = el('a', { className: 'pic', href, tabIndex: -1 }, img);
  pic.setAttribute('aria-hidden', 'true');
  return el('article', { className: i ? 'game' : 'game first' }, pic, el('div', { className: 'words' },
    el('h2', { textContent: g.title }), el('p', { className: 'line', textContent: g.line }),
    el('div', { className: 'acts' }, el('a', { className: 'play', href, textContent: `Play ${g.title}` }),
      el('a', { className: 'how', href: `#controls-${g.slug}`, textContent: 'See the controls' }))));
});
$('#list').replaceChildren(...cards);

// Controls: one block per game, shown for the device you pick
const STICK = { ls: 'Left stick', rs: 'Right stick', l3: 'Click left stick', r3: 'Click right stick', dd: 'D-pad down' };
let device = matchMedia('(hover:none) and (pointer:coarse)').matches ? 'touch' : 'xbox';
function drawControls() {
  $$('.tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === device));
  const n = NAMES[device];
  $('#blocks').replaceChildren(...games.map(g => {
    const row = (codes, name, does) => { const li = el('li', {}, el('b', {}, ...name), el('span', { textContent: does })); li.dataset.on = codes; return li; };
    const block = el('div', { className: 'block', id: `controls-${g.slug}` }, el('h2', { textContent: `${g.title} controls` }));
    const c = g.controls;
    if (n) {
      const pad = $('#pad').content.cloneNode(true);
      pad.querySelectorAll('[data-t]').forEach(t => { t.textContent = n.sign?.[t.dataset.t] || n[t.dataset.t]; });
      block.append(el('div', { className: 'duo' }, pad, el('ul', { className: 'acts-list' }, ...c.pad.map(([b, does]) => row(b, [STICK[b] || (b === 'menu' ? n.menu.replace(' button', '') : n[b])], does)))));
    } else if (device === 'keys') block.append(el('ul', { className: 'acts-list wide' }, ...c.keys.map(([ks, does]) => row(ks.map(k => k[1]).join(' '), ks.map(k => el('kbd', { textContent: k[0] })), does))));
    else block.append(el('ul', { className: 'acts-list wide' }, ...c.touch.map(([name, does]) => row('', [name], does))));
    return block;
  }));
}
function setDevice(d) { if (d !== device) { device = d; drawControls(); } }
$$('.tabs button').forEach(b => { b.onclick = () => setDevice(b.dataset.d); });
drawControls();
if (location.hash.startsWith('#controls')) $('#' + CSS.escape(location.hash.slice(1)))?.scrollIntoView();

// Pressing a real key or button lights it up in the list
const light = (code, on) => $$('#blocks [data-on], #blocks [data-b]').forEach(n => {
  if ((n.dataset.on || n.dataset.b || '').split(' ').includes(code)) n.classList.toggle('on', on);
});
const key = on => e => { if (device === 'keys') light(e.code === 'ShiftRight' ? 'ShiftLeft' : e.code, on); };
addEventListener('keydown', key(true));
addEventListener('keyup', key(false));
addEventListener('blur', () => $$('#blocks .on').forEach(n => n.classList.remove('on')));

// Controller: D-pad left/right picks a game, A plays it, stick or up/down scrolls
const ORDER = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, menu: 9, l3: 10, r3: 11, dd: 13 }, state = $('#padstate'), idle = state.textContent;
let kind = '', prev = [], armed = false, pick = 0;
function choose(n, scroll) {
  pick = (n + cards.length) % cards.length;
  cards.forEach((c, i) => c.classList.toggle('picked', i === pick));
  if (scroll) cards[pick].scrollIntoView({ block: 'center' });
}
function poll() {
  requestAnimationFrame(poll);
  const p = readPad();
  if ((p ? p.kind : '') !== kind) {
    kind = p ? p.kind : ''; prev = []; armed = false;
    if (p) { setDevice(kind); choose(pick); } else cards.forEach(c => c.classList.remove('picked'));
    state.textContent = p ? `${p.names.label} connected. Press the buttons to try them.` : idle;
  }
  if (!p) return;
  const on = p.v.map(b => b > .35), hit = n => armed && on[n] && !prev[n];
  if (device === kind) {
    for (const [name, i] of Object.entries(ORDER)) if (on[i] !== prev[i]) light(name, on[i]);
    [['ls', 0], ['rs', 2]].forEach(([name, i]) => {
      light(name, Math.hypot(p.axes[i], p.axes[i + 1]) > .3);
      $$(`.pad [data-b~=${name}]`).forEach(s => { s.style.translate = `${p.axes[i] * 14}px ${p.axes[i + 1] * 14}px`; });
    });
  }
  const sy = Math.abs(p.axes[1]) > .3 ? p.axes[1] : (on[13] ? 1 : on[12] ? -1 : 0);
  if (sy) scrollBy({ top: sy * 16, behavior: 'instant' });
  if (hit(15)) choose(pick + 1, true);
  if (hit(14)) choose(pick - 1, true);
  // A starts the game only while the games are on screen, so you can try the button further down
  if (hit(0) && $('#games').getBoundingClientRect().bottom > innerHeight * .5) location.href = `games/${games[pick].slug}/`;
  if (!on.some(Boolean)) armed = true;
  prev = on;
}
poll();
