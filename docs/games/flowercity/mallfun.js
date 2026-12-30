// What there is to do inside the malls: food, shopping, people who won't leave you alone, and a few jobs.
import * as THREE from 'three';
import { LINES, FOLK, CLAW } from './mallfolk.js';
import { makeRiot } from './riot.js';
const { sin, cos, PI, hypot, atan2, random, floor, min, max } = Math, pick = a => a[random() * a.length | 0];
// what each counter really sells
const MENU = [[/jimmy/i, [['Chicken souvlaki plate', 15], ['Greek salad', 9], ['Garlic potatoes', 6]]], [/osmow/i, [['Chicken on the rocks', 14], ['Shawarma wrap', 11], ['Extra garlic sauce', 2]]], [/new york fries|potato/i, [['Large poutine', 11], ['Regular fries', 7]]], [/kfc/i, [['Big Crunch', 9], ['Ten pieces', 27]]], [/popeyes/i, [['Chicken sandwich', 9], ['Tenders and a biscuit', 12]]], [/a&w/i, [['Teen Burger', 10], ['Root beer', 4]]], [/burger king/i, [['Whopper', 9], ['Onion rings', 5]]], [/mcdonald/i, [['Big Mac', 8], ['McFlurry (machine broken)', 5]]], [/taco bell/i, [['Crunchwrap', 8], ['Fries Supreme', 6]]], [/subway/i, [['Footlong', 13], ['Three cookies', 4]]], [/pita|burrito/i, [['Big wrap', 13], ['Bowl', 14]]], [/edo|sushi/i, [['Chicken teriyaki', 13], ['California roll', 9]]], [/shanghai|szechuan|thai|bourbon/i, [['Two-item combo', 14], ['Spring roll', 3]]], [/charley/i, [['Philly steak sub', 13], ['Lemonade', 5]]], [/rajdhani/i, [['Chole bhature', 12], ['Samosa', 2], ['Mango lassi', 5]]], [/poulet/i, [['Quarter chicken', 13], ['Rice', 4]]], [/dairy|yogen|baskin/i, [['Blizzard-size cup', 8], ['One scoop', 5]]], [/bubble|coco|kin-kin/i, [['Brown sugar bubble tea', 8], ['Mango slush', 7]]], [/puffs/i, [['Hot puffs with honey', 9]]], [/cinnabon/i, [['Cinnamon roll', 7]]], [/tim h/i, [['Double double', 2], ['Ten Timbits', 4], ['Farmer\'s wrap', 6]]], [/second cup/i, [['Latte', 6], ['Hot chocolate', 5]]], [/booster|freshly|juice/i, [['Fresh juice', 8]]], [/kernels/i, [['Bag of popcorn', 6]]], [/laura|purdys/i, [['Box of chocolates', 18]]], [/craig|cake/i, [['Giant cookie', 5]]], [/cotton/i, [['Cotton candy', 6]]], [/pickle/i, [['Smoked meat sandwich', 19], ['Matzo ball soup', 11]]], [/jollibee/i, [['Chickenjoy', 12], ['Jolly Spaghetti', 8]]], [/metro/i, [['Dhania', 1], ['Rotisserie chicken', 13], ['Chips', 4]]], [/shoppers/i, [['Water', 2], ['Painkillers', 9]]], [/dollarama/i, [['Party hat', 1], ['Candy', 2], ['Suspicious batteries', 3]]]];
const FOOD = [/laura|purdys|craig|cinnabon|dairy|yogen|baskin|puffs|cotton/i];
export function makeFun(X) {
  const { G, me, SV, say, pay, toast, audio, mall, api } = X, uv = () => api.loc(me.x, me.z);
  // a yellow light on the floor where you have to go
  const mark = new THREE.Group(), my = new THREE.MeshBasicMaterial({ color: '#ffc93c', fog: false, transparent: true, opacity: .8, depthWrite: false }); mark.add(new THREE.Mesh(new THREE.TorusGeometry(.8, .07, 6, 28).rotateX(PI / 2), my), new THREE.Mesh(new THREE.ConeGeometry(.28, .5, 4).rotateX(PI), my)); mark.children[1].position.y = 2.6; mark.visible = false; mark.userData.indoor = 1; X.scene.add(mark);
  const people = FOLK[X.id].map((p, i) => ({ ...p, i, name: p.who, lk: X.dress(p.look), k: random() * p.talk.length | 0 })); let placed = false, job = null, thief = null, thiefWas = null; const walk = [];
  const place = () => { if (placed) return; placed = true; const M = mall(); for (const p of people) { const [u, v] = M.spot(p.f, ...M.at(...p.at)); const q = api.out(u, v); Object.assign(p, { u, v, x: q[0], z: q[1], yaw: 0 }); } for (let i = 0; i < 12; i++) { const f = i % M.lv.length, [u, v] = M.spot(f, ...M.at(...M.rnd(f))); walk.push({ f, u, v, path: [], look: X.look(), sp: 1 + random() * .4, ph: random() * 6, am: 1, yaw: 0 }); } };
  const go = (w, dt, sp) => { const p = w.path[0]; if (!p) return false; const du = p[0] - w.u, dv = p[1] - w.v, d = hypot(du, dv), s = sp * dt; if (d <= s + .05) { w.path.shift(); return w.path.length > 0; } w.u += du / d * s; w.v += dv / d * s; const a = atan2(du, dv) + api.YAW; w.yaw += Math.atan2(sin(a - w.yaw), cos(a - w.yaw)) * min(1, dt * 8); w.ph += dt * sp * 2.4; return true; };
  const stop = why => { if (!job) return; const j = job; job = null; thief = null; mark.visible = false; G.note = ''; if (why) toast(why, 4); j.rej?.(new Error('off')); };
  // walk to a spot in the mall; the light shows the escalator first when it is on the other floor
  const riot = makeRiot(X, uv);
  const reach = (f, u, v, text, r = 2.4) => new Promise((res, rej) => { Object.assign(job, { f, u, v, text, r, res, rej }); });
  const front = s => [s.w.u - s.w.nu * 1.1, s.w.v - s.w.nv * 1.1], store = re => { const L = mall().lv.flatMap(l => l.stores.filter(s => s.w && re.test(s.name)).map(s => ({ s, f: l.f }))); return pick(L); };
  async function run(p) {
    if (job) { await say(p.who, 'One thing at a time. Finish what you started.'); return; }
    if (await say(p.who, p.ask, ['I got you', 'Not today'])) return;
    const T = p.task, M = mall(); job = { t: 0 }; let paid = 0;
    try {
      if (T.type === 'fetch') { const L = T.list.map(([re, l]) => [store(re), l]).filter(o => o[0]); job.t = T.secs; for (const [o, l] of L) { await reach(o.f, ...front(o.s), `${l}: ${o.s.name}`); audio.play('pick'); toast(`${T.got} ${o.s.name}`, 2); } await reach(p.f, p.u, p.v, T.back); }
      else if (T.type === 'lap') { job.t = T.secs; for (const [i, q] of T.pts.entries()) { await reach(p.f, ...M.spot(p.f, ...M.at(...q)), T.text, i === T.pts.length - 1 ? 2.6 : 4.5); audio.play('pick', .6); } }
      else { await say(p.who, T.go); const [u, v] = uv(), s = M.spot(M.floor, ...M.ahead(u, v, 14)); thief = { f: M.floor, u: s[0], v: s[1], path: [], look: X.dress({ parts: ['hood', 'pack'], top: '#2a2d33', bot: '#3a4250', sk: 1 }), ph: 0, am: 1, yaw: 0, trip: 5 }; job.t = T.secs; job.lost = T.lost; await new Promise((res, rej) => Object.assign(job, { chase: 1, text: T.text, res, rej })); thiefWas = { x: api.out(thief.u, thief.v)[0], z: api.out(thief.u, thief.v)[1], yaw: thief.yaw, look: thief.look }; thief = null; }
      paid = T.base + floor(job.t / T.div); job = null; if (T.caught) await say(...T.caught); await say(p.who, T.end);
      pay(paid, p.who); SV.mall = (SV.mall || 0) + 1; X.save();
    } catch { job = null; }
    mark.visible = false; G.note = '';
  }
  return {
    get busy() { return !!job || !!riot.on; }, riot, stop, dbg: () => job && { ...job, thief },
    near(u, v) { if (riot.on) return null; place(); let b = null, bd = 2.3; for (const p of people) if (p.f === mall().floor) { const d = hypot(p.u - u, p.v - v); if (d < bd) { bd = d; b = p; } } return b && { o: b, t: `Talk to the ${b.who.toLowerCase()}`.replace('santa', 'Santa').replace('farmer walt', 'farmer'), x: b.x, z: b.z }; },
    async talk(p) { G.lock = true; try { p.yaw = atan2(me.x - p.x, me.z - p.z); for (;;) { const c = await say(p.who, p.talk[p.k++ % p.talk.length], p.task ? ['Need any help?', 'Go on...', 'Later'] : ['Go on...', 'Later']); if (p.task && c === 0) { G.lock = false; await run(p); return; } if (c === (p.task ? 2 : 1)) return; } } catch { } finally { G.lock = false; } },
    // a store with its own things to sell. Says false when the ordinary shop talk should do it
    async shop(s) {
      const food = MENU.find(m => m[0].test(s.name)), n = s.name, lk = s.look; if (/clothes/.test(s.type) && lk !== 'shoes' || /bank/.test(s.type) || /hair|barber|nail|salon/i.test(n)) return false;
      G.lock = true; audio.play('bell'); const buy = async (L, hi, ok, after) => { const c = await say(n, hi, [...L.map(([t, p]) => `${t}  $${p}`), 'Just looking']); if (c >= L.length) return; if (SV.money < L[c][1]) { await say(n, pick(LINES.poor)); return; } pay(-L[c][1], L[c][0]); after?.(c); if (ok) await say(n, ok); };
      try {
        if (/claw/i.test(n)) { for (;;) { const c = await say(n, 'Two dollars a try. Nobody has ever won on the first go. Nobody has ever stopped at one either.', ['One try  $2', 'Walk away while you can']); if (c || SV.money < 2) break; pay(-2, 'The claw'); if (random() < .34) { const w = pick(CLAW); SV.claw = [...new Set([...(SV.claw || []), w])]; X.save(); audio.play('coin'); await say(n, `The claw drops... and it HOLDS! You win ${w}!`); if (SV.claw.length === CLAW.length && !SV.clawed) { SV.clawed = 1; pay(100, 'Every toy in the machine'); } } else await say(n, pick(['The claw grabs it, lifts it, looks you in the eye, and lets go.', 'So close. It touched the edge. It\'s laughing at you.', 'The claw picks up nothing, very gently.'])); } return true; }
        if (food) await buy(food[1], pick(FOOD[0].test(n) ? LINES.sweet : LINES.food), pick(LINES.ate), () => { me.hp = min(100, me.hp + 30); me.stam = 1; me.boost = G.t + 90; });
        else if (lk === 'tech') await buy([['Phone case', 15], ['Fast charger', 25], ['Fix my cracked screen', 60]], pick(LINES.phone), 'Done. Don\'t drop it before the escalator. They always drop it on the escalator.');
        else if (lk === 'shoes') await buy([['Runners', 60], ['Slides with socks', 25]], pick(LINES.shoes), 'Walk around. Yeah. You\'re faster already.', c => { me.stam = 1; me.boost = G.t + (c ? 150 : 400); });
        else if (lk === 'glass') await buy([['A chain that turns green', 20], ['A real one', 250]], pick(LINES.gold), 'Beautiful. No refunds. Beautiful.');
        else if (lk === 'beauty') await buy([['A little bottle', 30], ['The big bottle', 75]], pick(LINES.smell), 'Two sprays. TWO. I can already tell you\'re gonna do nine.');
        else if (lk === 'office') { const c = await say(n, pick(LINES.desk), ['Patch me up  $10', 'I\'ll come back in April']); if (!c) { if (SV.money < 10) await say(n, pick(LINES.poor)); else { pay(-10, 'Patched up'); me.hp = 100; } } }
        else if (/toy|game|comic|playtime|spencer|showcase|miniso|pop|record/i.test(n)) await buy([['Something loud', 12], ['Something soft', 18]], pick(LINES.toys), 'Great choice. Your neighbours will hate it.');
        else await buy([['The thing by the till', 5], ['The nice one', 35]], pick(LINES.sale), 'There you go. Receipt\'s in the bag. The bag was ten cents.');
      } catch { } finally { G.lock = false; } return true;
    },
    step(dt) {
      const M = mall(); place(); const f = M.floor, [u, v] = uv(); riot.step(G.lock ? 0 : dt);
      for (const w of walk) if (w.f === f && !go(w, dt, riot.on ? 4 : w.sp)) w.path = M.path(f, [w.u, w.v], M.at(...M.rnd(f)), 60);
      if (!job) { mark.visible = false; return; } if (G.lock) return; if (job.t) { job.t = max(0, job.t - dt); if (!job.t && job.text) return stop('Out of time'); }
      if (thief) { const d = hypot(thief.u - u, thief.v - v); thief.trip -= dt; const sp = thief.trip < 0 ? 1.6 : d < 5 ? 5.4 : 4.6; if (thief.trip < -1.1) thief.trip = 3.5 + random() * 4; if (!go(thief, dt, sp)) thief.path = M.path(f, [thief.u, thief.v], M.at(...M.rnd(f)), 400); if (d < 1.5 && f === thief.f) { audio.play('hit'); job.res(); return; } if (d > 60) return stop(job.lost); mark.position.set(...(q => [q[0], X.deep + M.y(), q[1]])(api.out(thief.u, thief.v))); mark.visible = true; }
      else if (job.text) { let q = [job.u, job.v], up = ''; if (job.f !== f) { const l = M.nearLift(u, v); q = l; up = f ? ' (take the escalator down)' : ' (take the escalator up)'; } else if (hypot(job.u - u, job.v - v) < job.r) { const r = job.res; job.text = ''; mark.visible = false; r(); return; } job.up = up; const p = api.out(...q); mark.position.set(p[0], X.deep + M.y(), p[1]); mark.visible = true; }
      mark.rotation.y = G.t * 2; mark.children[1].position.y = 2.5 + sin(G.t * 4) * .12; if (job.text) G.note = `${job.text}${job.up || ''}  ${floor(job.t / 60)}:${String(floor(job.t % 60)).padStart(2, '0')}`;
    },
    crowd(put, y, u, v) { riot.crowd(put, y, u, v); const f = mall().floor; for (const p of people) if (p.f === f && hypot(p.u - u, p.v - v) < 45) put({ x: p.x, z: p.z, yaw: p.yaw, look: p.lk, pose: 0, pt: G.t + p.i, y }); for (const w of [...walk, ...(thief ? [thief] : [])]) if (w.f === f && hypot(w.u - u, w.v - v) < 45) { const q = api.out(w.u, w.v); put({ x: q[0], z: q[1], yaw: w.yaw, look: w.look, pose: w === thief && w.trip < 0 ? 0 : 0, sp: w === thief ? 5 : w.sp, am: 1, ph: w.ph, pt: w.ph, y }); } },
    dots: () => { const f = mall().floor, o = people.filter(p => p.f === f && p.x !== undefined).map(p => [p.x, p.z, p.task ? '#ffc62e' : '#fff', p.task ? 6 : 4]); if (mark.visible) o.push([mark.position.x, mark.position.z, '#ffd23b', 8, 1]); if (riot.on) return [...o.filter(q => q[4]), ...riot.dots()]; return o; },
    // the yellow light for a mission: walk to this store. Null puts it out
    lead(re) { const o = re && store(re); if (!o) { stop(); return null; } stop(); job = { t: 0 }; return reach(o.f, ...front(o.s), `Get to ${o.s.name}`, 6).then(() => { job = null; }); },
    person: who => { const rp = riot.on && riot.who(who); if (rp) return rp; if (/thief|Shoplifter/.test(who) && thiefWas) return thiefWas; const p = people.find(q => q.who === who); return p ? { x: p.x, z: p.z, yaw: p.yaw, look: p.lk } : null; },
  };
}
