// What keeps you playing between missions: tricks that chain together, a street level that goes up, and three small goals every day.
const { min, max, abs, hypot, sin, cos, floor, ceil, random } = Math;
const need = l => 120 + 70 * l, GIFT = { 3: 'gulf', 6: 'jeap', 9: 'must', 12: 'k300', 16: 'bim', 20: 'owdi', 25: 'gwag' };
const RANK = ['New in town', 'Plaza regular', 'Known at the lights', 'Parking lot famous', 'Uncles nod at you', 'Everybody\'s cousin', 'Main Street name', 'Flower City legend'];
const GOALS = [['miss', 8, 'Near misses in traffic'], ['drift', 25, 'Seconds of drifting'], ['air', 3, 'Jumps in a car'], ['km', 10, 'Kilometres on wheels'], ['walk', 800, 'Metres on foot'], ['swim', 60, 'Metres of swimming'], ['bins', 5, 'Bins knocked flying'], ['job', 1, 'Mission finished'], ['cash', 400, 'Dollars earned'], ['chain', 3, 'Trick chains banked'], ['hero', 1, 'Street thief caught'], ['fly', 60, 'Seconds in the air']];
export function makeScore(X) {
  const { G, me, car, SV, cars, toast, audio } = X; let chain = null, cd = 0, near = new Map(), hp0 = 100, air = 0, lx = 0, lz = 0, shown = '', sT = 0;
  const css = document.createElement('style'); css.textContent = '#chain{position:fixed;right:calc(28px + env(safe-area-inset-right));top:31%;z-index:3;text-align:right;color:#fff;font:700 22px/1.1 "Saira Condensed",sans-serif;text-shadow:0 1px 3px #000c;opacity:0;transition:opacity .25s;pointer-events:none}#chain.on{opacity:1}#chain b{display:block;font-size:40px;font-weight:800;color:#ffd24a}#chain.lost b{color:#ff8f7d}@media(max-height:480px){#chain{top:27%;right:calc(20px + env(safe-area-inset-right));font-size:15px}#chain b{font-size:25px}}.mobile #chain{left:0;right:0;top:max(8px,env(safe-area-inset-top));text-align:center}body.bat #chain{display:none}'; document.head.append(css);
  const el = document.createElement('div'); el.id = 'chain'; el.innerHTML = '<b></b><span></span>'; document.body.append(el); const [big, lab] = el.children;
  const put = (a, b, lost) => { const k = a + b + lost; if (k === shown) return; shown = k; big.textContent = a; lab.textContent = b; el.classList.toggle('lost', !!lost); };
  const S = () => { const s = SV.score ??= { xp: 0, lv: 1, best: 0 }, d = new Date(), day = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(), n = floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - 0) / 864e5); if (s.day !== day) { s.run = s.all && s.n === n - 1 ? s.run || 0 : 0; s.n = n; s.day = day; s.all = 0; let r = day * 7919 % 99991; const p = GOALS.map((_, i) => i); s.g = [0, 1, 2].map(() => { r = (r * 48271 + 11) % 99991; return [p.splice(r % p.length, 1)[0], 0]; }); } return s; };
  function count(k, n = 1) { const s = S(); for (const g of s.g) { const [id, want, name] = GOALS[g[0]]; if (id !== k || g[1] >= want) continue; g[1] = min(want, g[1] + n); if (g[1] >= want) { X.pay(150, ''); gain(60); toast(`Today's goal done: ${name.toLowerCase()}. $150`, 4.5); if (s.g.every(q => q[1] >= GOALS[q[0]][1]) && !s.all) { s.all = 1; s.run = (s.run || 0) + 1; const b = 300 + 100 * min(7, s.run); X.pay(b, ''); gain(120); setTimeout(() => X.banner('All of today\'s goals', s.run > 1 ? `$${b}. ${s.run} days in a row` : `$${b}. New ones tomorrow`), 2500); } } } }
  function gain(n) { const s = S(); s.xp += n; if (s.xp < need(s.lv)) return; s.xp -= need(s.lv); s.lv++; const c = 50 + 25 * s.lv, g = GIFT[s.lv]; X.pay(c, ''); let sub = `${rank()}. $${c}`; if (g && X.CARS[g]) { if (SV.cars.includes(g)) X.pay(500, ''); else { SV.cars.push(g); sub = `${X.CARS[g].name} is in your garage`; } } X.save(); setTimeout(() => X.banner(`Street level ${s.lv}`, sub), 900); }
  const rank = () => RANK[min(RANK.length - 1, floor(S().lv / 4))];
  function trick(name, pts) { if (G.room) return; chain ||= { p: 0, k: new Set(), t: 0 }; chain.p += pts; chain.k.add(name); chain.t = 3.6; chain.n = name; }
  const mult = () => min(6, chain.k.size);
  function bank() { const p = chain.p * mult(), $ = ceil(p / 12), s = S(); chain = null; if (p < 60) { el.classList.remove('on'); return; } X.pay($, ''); gain(min(70, ceil(p / 22))); count('chain'); const rec = p > s.best; if (rec) s.best = ceil(p); put(`+$${$}`, rec && p > 400 ? 'Your best chain yet' : 'Chain banked'); sT = 1.8; }
  function lose() { const p = chain.p * mult(); chain = null; if (p > 90) { put('Crashed', 'Chain lost', 1); sT = 1.6; } else el.classList.remove('on'); }
  return {
    count, gain, trick, get chain() { return chain; }, S, goals: () => S().g.map(([i, n]) => [GOALS[i][2], floor(n), GOALS[i][1]]), info() { const s = S(); return { lv: s.lv, xp: floor(s.xp), need: need(s.lv), rank: rank(), run: s.run || 0 }; },
    earned(n) { if (n > 0) { count('cash', n); gain(min(40, n / 12)); } },
    step(dt) {
      const d = hypot(me.x - lx, me.z - lz); lx = me.x; lz = me.z; if (d < 4) { if (me.fly) count('fly', dt); else if (me.car) count('km', d / 1000); else if (me.swim) count('swim', d); else if (!G.room) count('walk', d); }
      const on = me.car && !G.fly && !X.talking(), v = hypot(car.vx, car.vz);
      if (chain && G.carHp < hp0 - 3) lose(); hp0 = G.carHp;
      if (on && v > 11) { const s = sin(car.yaw), c = cos(car.yaw); for (const o of cars) { const dx = o.x - car.x, dz = o.z - car.z; if (abs(dx) > 9 || abs(dz) > 9) continue; const f = dx * s + dz * c, l = abs(dx * c - dz * s); if (abs(f) < 2.2 && l > 1.9 && l < 2.9 && !(near.get(o) > G.t) && hypot(car.vx - sin(o.yaw) * o.v, car.vz - cos(o.yaw) * o.v) > 9) { near.set(o, G.t + 5); trick('Near miss', 45 + v); count('miss'); audio.play('tick', .8); if (near.size > 60) near.clear(); } }
        const side = abs(car.vx * c - car.vz * s); if (side > 3.6 && !X.CARS[car.k]?.bike && !(car.by > .4)) { trick('Drift', dt * 46); count('drift', dt); } if (v > 36) trick('Top speed', dt * 14); }
      if (on && (car.by || 0) > .7) air += dt; else if (air) { if (air > .45) { trick('Air time', 60 + air * 70); count('air'); } air = 0; }
      if (sT > 0) { if ((sT -= dt) <= 0) el.classList.remove('on'); else el.classList.add('on'); }
      if (chain) { if ((chain.t -= dt) <= 0) bank(); else { if ((cd -= dt) < 0) { cd = .12; put(`${floor(chain.p)}${mult() > 1 ? ' x' + mult() : ''}`, chain.n); } const vis = chain.p > 25 && !X.talking(); el.classList.toggle('on', vis); sT = 0; } } else if (!(sT > 0)) el.classList.remove('on');
    },
    hide() { el.classList.remove('on'); }
  };
}
