import { games } from './games.js';
const $ = (s, r = document) => r.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

// Newest game fills the top of the page
const top = games[0], url = g => `games/${g.slug}/`;
$('#still').src = top.cover;
$('#heroline').textContent = `No login and no download. Newest game: ${top.title}. ${top.line}`;
$('#heroplay').textContent = `Play ${top.title}`;
$('#heroplay').href = url(top);
if (top.clip && !calm && !navigator.connection?.saveData) {
  const v = el('video', { src: top.clip, poster: top.cover, muted: true, loop: true, autoplay: true, playsInline: true });
  v.setAttribute('aria-hidden', 'true');
  v.addEventListener('playing', () => $('#still').remove(), { once: true });
  $('#still').after(v);
  v.play().catch(() => {});
  new IntersectionObserver(([e]) => e.isIntersecting ? v.play().catch(() => {}) : v.pause()).observe(v);
}

// The catalogue. An odd number of games gives the newest one the full width.
$('#list').replaceChildren(...games.map((g, i) => {
  const wide = i === 0 && games.length % 2 === 1;
  const pic = el('a', { className: 'pic in', href: url(g), tabIndex: -1 }, el('img', { src: g.shot || g.cover, alt: g.alt, loading: 'lazy', width: 1600, height: 900 }));
  pic.setAttribute('aria-hidden', 'true');
  const text = el('div', { className: 'in' },
    el('h3', {}, el('a', { href: url(g), textContent: g.title })),
    el('p', { textContent: g.about }),
    el('ul', {}, ...g.facts.map(f => el('li', { textContent: f }))),
    el('a', { className: 'play', href: url(g), textContent: `Play ${g.title}` }));
  text.style.setProperty('--i', 1);
  const card = el('article', { className: wide ? 'game wide' : 'game' }, pic, text);
  if (wide && g.strip) card.append(el('div', { className: 'strip' }, ...g.strip.map((src, n) => {
    const im = el('img', { src, alt: '', loading: 'lazy', width: 960, height: 540, className: 'in' });
    im.style.setProperty('--i', n);
    return im;
  })));
  return card;
}));

// Entrances
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.in').forEach(n => seen.observe(n));

// Controller: lights up the drawing, scrolls the page, and A presses the game's Play button
let had = false, prev = [], armed = false;
const keys = [...document.querySelectorAll('.k')], ls = $('#ls'), rs = $('#rs'), state = $('#padstate');
function poll() {
  requestAnimationFrame(poll);
  let p = null;
  try { p = [...navigator.getGamepads()].find(g => g && g.connected && g.mapping === 'standard') || null; } catch {}
  if (!!p !== had) {
    had = !!p; prev = []; armed = false;
    state.textContent = had ? 'Controller connected. Press A to play.' : 'No controller found yet.';
    if (!had) { keys.forEach(k => k.classList.remove('on')); ls.style.translate = rs.style.translate = ''; }
  }
  if (!p) return;
  const on = p.buttons.map(b => b.value > .35);
  keys.forEach(k => k.classList.toggle('on', !!on[k.dataset.b]));
  ls.style.translate = `${p.axes[0] * 14}px ${p.axes[1] * 14}px`;
  rs.style.translate = `${p.axes[2] * 14}px ${p.axes[3] * 14}px`;
  const sy = Math.abs(p.axes[1]) > .3 ? p.axes[1] : (on[13] ? 1 : on[12] ? -1 : 0);
  if (sy) scrollBy({ top: sy * 16, behavior: 'instant' });
  if (armed && on[0] && !prev[0]) location.href = $('#heroplay').href;
  if (!on[0]) armed = true; // the press that wakes the controller should not start a game
  prev = on;
}
poll();
