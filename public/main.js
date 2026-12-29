import { games } from './games.js';
import { readPad } from './pad.js';
const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

// The catalogue: one small picture per game, loaded only when you scroll near it
document.body.classList.toggle('solo', games.length === 1);
const cards = games.map((g, i) => {
  const href = `games/${g.slug}/`;
  const pic = el('a', { className: 'pic', href, tabIndex: -1 }, el('img', { loading: i < 3 ? 'eager' : 'lazy', decoding: 'async', src: g.cover, alt: g.alt, width: 960, height: 540 }));
  pic.setAttribute('aria-hidden', 'true');
  return el('article', { className: 'game' }, pic,
    el('h3', { textContent: g.title }),
    el('p', { textContent: g.line }),
    el('p', { className: 'facts', textContent: g.facts }),
    el('a', { className: 'play', href, textContent: `Play ${g.title}` }));
});
$('#list').replaceChildren(...cards);

// Controller: lights up the drawing. D-pad left/right picks a game, A plays it, stick or up/down scrolls.
let had = false, prev = [], armed = false, pick = 0;
const keys = [...document.querySelectorAll('.k')], ls = $('#ls'), rs = $('#rs'), state = $('#padstate');
function choose(n, scroll) {
  pick = (n + cards.length) % cards.length;
  cards.forEach((c, i) => c.classList.toggle('picked', i === pick));
  state.textContent = `${names.label} connected. Press ${names.a} to play ${games[pick].title}.`;
  if (scroll) cards[pick].scrollIntoView({ block: 'center' });
}
let kind = '', names = { label: 'Controller', a: 'A' };
function label(p) { // show the right button names on the drawing
  kind = p.kind; names = p.names;
  document.querySelectorAll('[data-t]').forEach(t => { t.textContent = names.sign?.[t.dataset.t] || names[t.dataset.t]; });
}
function poll() {
  requestAnimationFrame(poll);
  const p = readPad();
  if (p && p.kind !== kind) label(p);
  if (!!p !== had) {
    had = !!p; prev = []; armed = false;
    if (had) choose(pick);
    else {
      state.textContent = 'No controller found yet.';
      [...keys, ...cards].forEach(k => k.classList.remove('on', 'picked'));
      ls.style.translate = rs.style.translate = '';
    }
  }
  if (!p) return;
  const on = p.v.map(b => b > .35), hit = n => armed && on[n] && !prev[n];
  keys.forEach(k => k.classList.toggle('on', !!on[k.dataset.b]));
  ls.style.translate = `${p.axes[0] * 14}px ${p.axes[1] * 14}px`;
  rs.style.translate = `${p.axes[2] * 14}px ${p.axes[3] * 14}px`;
  const sy = Math.abs(p.axes[1]) > .3 ? p.axes[1] : (on[13] ? 1 : on[12] ? -1 : 0);
  if (sy) scrollBy({ top: sy * 16, behavior: 'instant' });
  if (hit(15)) choose(pick + 1, true);
  if (hit(14)) choose(pick - 1, true);
  if (hit(0)) location.href = `games/${games[pick].slug}/`;
  if (!on.some(Boolean)) armed = true; // the press that wakes the controller should not start a game
  prev = on;
}
poll();
