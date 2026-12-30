// GO trains on the real Kitchener line, Malton to Georgetown, stopping at Bramalea, Brampton, Mount Pleasant and Georgetown.
// One follows another every 170 seconds; only the one nearest to you is drawn.
import { along } from './world.js';
const { hypot, min, max } = Math, V = 27, A = .8, STAY = 26, GAP = 170;
const EAST = [141800,-47380,136690,-41160,132012,-35218,123853,-25060,123676,-24840,122356,-23192,122084,-22875,121793,-22562,121489,-22269,121158,-21978,120821,-21712,120470,-21459,120123,-21235,119752,-21021,119206,-20746,118843,-20592,118248,-20376,117849,-20253,115030,-19466,113853,-19139,111429,-18465,111070,-18369,109787,-18051,109196,-17891,106410,-17118,104585,-16567,104213,-16460,98841,-14962,96058,-14193,95449,-14024,85524,-11268,74654,-8238,66769,-6040,66163,-5870,65788,-5768,59965,-4146,59030,-3882,58776,-3812,57433,-3438,54938,-2744,54523,-2627,53111,-2233,52808,-2149,51219,-1707,50910,-1621,50232,-1430,48699,-980,44415,214,44107,301,42913,636,42115,858,40812,1202,39361,1603,36143,2502,35691,2628,14402,8573];
const WEST = [-24300,19416,-57749,28806,-58928,29137,-61393,29830,-68587,31858,-68867,31939,-70152,32258,-71642,32665,-72299,32825,-72942,32997,-75498,33715,-76119,33898,-77303,34293,-78082,34525,-78325,34594,-81224,35409,-81503,35487,-82687,35775];
const two = L => L.reduce((o, v, i) => (i & 1 ? o.at(-1).push(v / 10) : o.push([v / 10]), o), []);
let L = null, legs, end;
function build(home) {
  const p = [...two(EAST), ...home.p.slice(1, -1).filter(q => q[0] < 1100 && q[0] > -1300), ...two(WEST)], cum = [0]; for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); L = { p, cum, len: cum.at(-1) };
  legs = []; let t = 0, s = 0; for (const [x, z] of [[10859, -1930], [5280, -219], [285, 1178], [-6140, 2979]]) { let bd = 1e9, at = 0; for (let k = 0; k < L.len; k += 4) { const q = along(L, k), d = hypot(q[0] - x, q[1] - z); if (d < bd) { bd = d; at = k; } } at += 62; const first = !legs.length, T = (at - s) / V + V / A * (first ? .5 : 1); legs.push({ s0: s, s1: at, t0: t, t1: t + T, go: first ? 0 : V / A }); t += T + STAY; s = at; }
  end = t + (L.len - s) / V + V / A * .5;
}
// where the front of a train is, t seconds after it came onto the map
function place(t) { for (const l of legs) { if (t < l.t0) return l.s0; if (t < l.t1) { const a = t - l.t0, b = l.t1 - t, up = min(a, l.go); if (b < V / A) return l.s1 - A * b * b / 2; return l.s0 + (l.go ? A * up * up / 2 : 0) + V * max(0, a - l.go); } } const l = legs.at(-1), a = t - l.t1 - STAY; return a < 0 ? l.s1 : a < V / A ? l.s1 + A * a * a / 2 : l.s1 + V * V / A / 2 + V * (a - V / A); }
// the nearest train: { line, s, d, horn, bell }
export function nearest(home, clock, dt, me) {
  if (!L) build(home); const t0 = legs[2].t1 - 34; let best = null; for (let t = (((clock + t0) % GAP) + GAP) % GAP; t < end; t += GAP) { const s = place(t), q = along(L, max(1, min(L.len - 1, s))), d = hypot(q[0] - me.x, q[1] - me.z); if (!best || d < best.d) best = { s, d, t }; }
  const hit = o => legs.some(l => best.t >= l.t1 + o && best.t - dt < l.t1 + o); return { line: L, s: best.s, d: best.d, horn: hit(-14), bell: hit(0) };
}
