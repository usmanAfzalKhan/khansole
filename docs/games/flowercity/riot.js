// The riot at Bramalea City Centre: students in black ski masks emptying the clothes stores, and you.
import { mask2 } from './people.js';
const { sin, cos, PI, hypot, atan2, random, floor, min, max, abs } = Math, pick = a => a[random() * a.length | 0], turn = a => atan2(sin(a), cos(a));
const WEAR = /foot locker|aldo|soft moc|browns|globo|shoe|american eagle|guess|boathouse|garage|point zero|west 49|old navy|jack and jones|sport chek|call it spring|fairweather|soul|urban|h&m|jd sports|champs|bluenotes|hollister|lids/i;
export function makeRiot(X, uv) {
  const { G, me, audio, api, mall } = X; let on = null, L = [], cd = 0, punch = 0, combo = 0, comboT = 0;
  const black = (parts, tall = .92 + random() * .09, wide) => { const k = X.dress({ parts, top: pick(['#0f1013', '#131418', '#0c0d10']), bot: pick(['#0b0c0f', '#111216']), hair: '#0c0c0e', sk: random() * 5 | 0, tall, wide: wide || .92 + random() * .12 }); k.shoe = 0x0b0b0d; k.m2 = mask2('ski'); return k; };
  const place = o => { const q = api.out(o.u, o.v); o.x = q[0]; o.z = q[1]; };
  const add = (f, u, v, o) => { const w = { f, u, v, path: [], ph: random() * 6, am: 0, sp: 0, yaw: random() * 6, pose: 0, pt: 0, hp: 1, st: 'run', ...o }; place(w); L.push(w); return w; };
  const free = (f, u, v) => mall().spot(f, u, v);
  // along the hall to the next corner of the path. False when there is nowhere left to go
  const walk = (w, dt, sp) => { let p = w.path[0]; if (!p) return false; let du = p[0] - w.u, dv = p[1] - w.v, d = hypot(du, dv); const s = sp * dt; if (d <= s + .05) { w.path.shift(); return w.path.length > 0; } w.u += du / d * s; w.v += dv / d * s; w.yaw += turn(atan2(du, dv) + api.YAW - w.yaw) * min(1, dt * 9); w.ph += dt * sp * 2.2; w.sp = sp; w.am = min(1.2, sp * .24); return true; };
  // straight at somebody, staying in the hall
  const chase = (w, u, v, dt, sp) => { const du = u - w.u, dv = v - w.v, d = hypot(du, dv) || 1, nu = w.u + du / d * sp * dt, nv = w.v + dv / d * sp * dt, q = free(w.f, nu, nv); if (hypot(q[0] - nu, q[1] - nv) < .05) { w.u = nu; w.v = nv; } else if ((w.re = (w.re || 0) - dt) < 0 || !w.path.length) { w.re = .8; w.path = mall().path(w.f, [w.u, w.v], [u, v], 90); } else return walk(w, dt, sp); w.yaw += turn(atan2(du, dv) + api.YAW - w.yaw) * min(1, dt * 9); w.ph += dt * sp * 2.2; w.sp = sp; w.am = min(1.2, sp * .24); return true; };
  const say = (who, t) => on?.shout(who, t);
  const SHOUT = ['Yo they got my SIZE! They got my size, bro!', 'Bro, grab the ones with the bubble in the heel!', 'I\'m not even gonna wear these! I just want them!', 'My mom thinks I\'m at robotics!', 'Leave the socks! ...No, wait, get the socks!', 'It\'s hot as hell in this mask!'];
  const OW = ['Ow! Bro! I have GYM tomorrow!', 'Not the shoes! You\'re gonna CREASE them!', 'Okay! Okay! I\'m a minor! I\'m seventeen and eleven months!', 'I can\'t breathe! It\'s not you, it\'s the mask, it\'s wool!', 'Chill! It was a group project!', 'You hit like my grandma! She hits HARD!'];
  function down(w, a) { w.st = 'down'; w.hp = 0; w.pose = random() < .5 ? 12.3 : 12; w.pt = 0; w.sp = w.am = 0; w.path = []; on.got++; audio.at('thud', .8, w, 5, 40); G.shake = max(G.shake, .45); if (w.boss) return; if (G.t > (on.ow || 0)) { on.ow = G.t + 5; say('Looter', OW[on.owN = ((on.owN ?? -1) + 1) % OW.length]); } }
  // your fist lands
  function hit() {
    if (!on || cd > 0 || on.quiet || !G.room?.mall) return false; cd = .34; punch = .34; me.pose = 13; me.pt = 0; audio.play('whiff'); const f = mall().floor, [u, v] = uv();
    const t = L.filter(w => w.f === f && w.st !== 'down' && w.st !== 'sit' && hypot(w.x - me.x, w.z - me.z) < (w.st === 'run' ? 2.5 : 2.1) && abs(turn(atan2(w.x - me.x, w.z - me.z) - me.yaw)) < 1.5).sort((a, b) => hypot(a.u - u, a.v - v) - hypot(b.u - u, b.v - v))[0]; if (!t) return true;
    const a = atan2(t.x - me.x, t.z - me.z); me.yaw = a; combo = comboT > 0 ? combo + 1 : 1; comboT = 1.1; const big = combo % 3 === 0; t.hp -= big ? 2 : 1; audio.play('punch'); if (big) audio.play('blast', .12); G.mark = big ? 2 : 1; G.markT = .2; G.shake = max(G.shake, big ? .5 : .25); X.rumble?.(big ? .8 : .45, big ? 120 : 70); if (!t.boss) { t.stun = big ? .75 : .38; t.wind = 0; } else if (t.stun > 0) t.stun = max(t.stun, .5); else if (big && !(t.wind > 0) && !(t.rush > 0)) t.stun = .5; if (t.boss && t.stun <= 0) t.cool = min(t.cool, .35); const k = t.boss ? .12 : big ? .9 : .4, b = a - api.YAW, q = free(t.f, t.u + sin(b) * k, t.v + cos(b) * k); t.u = q[0]; t.v = q[1]; if (t.hp <= 0) down(t, a); return true;
  }
  const hurt = (n, who) => { if (G.god) return; me.hp = max(1, me.hp - n); me.hurt = 0; audio.play('ouch'); G.shake = max(G.shake, .35); X.rumble?.(.6, 120); if (me.hp <= 8) on.fail = who.boss ? 'You lost to a kid called Frostbite' : 'You got jumped by a study group'; };
  const spots = (n, near, far) => { const M = mall(), f = M.floor, [u, v] = uv(), Q = M.lv[f].stores.filter(s => s.w && WEAR.test(s.name)).map(s => ({ s, u: s.w.u - s.w.nu * 1.2, v: s.w.v - s.w.nv * 1.2 })).map(q => ({ ...q, d: hypot(q.u - u, q.v - v) })).filter(q => q.d > near && q.d < far).sort(() => random() - .5); return Array.from({ length: n }, (_, i) => Q[i % max(1, Q.length)]).filter(Boolean); };
  return {
    get on() { return on; }, hit, list: () => L, loot: WEAR,
    begin(shout) { L = []; on = { shout, got: 0, gone: 0, fail: '', mode: '', t: 0, left: 0 }; me.hp = max(me.hp, 100); return on; },
    end() { if (!on) return; on = null; L = []; if (punch > 0) { me.pose = 0; punch = 0; } },
    // part one: they run for the doors with whatever they could carry
    run(total, most) { Object.assign(on, { mode: 'run', left: total, most, next: 0, got: 0, gone: 0 }); },
    // part two: some of them stay to fight
    gang(n, hp = 4) { on.mode = 'fight'; on.got = 0; on.need = n; L = []; const [u, v] = uv(), f = mall().floor; for (let i = 0; i < n; i++) { let q = null, bd = -1; for (let k = 0; k < 14; k++) { const a = random() * 2 * PI, r = 6 + random() * 6, p = free(f, u + sin(a) * r, v + cos(a) * r), d = min(hypot(p[0] - u, p[1] - v) - 1, ...L.map(w => hypot(w.u - p[0], w.v - p[1]) * 2)); if (d > bd) { bd = d; q = p; } } add(f, ...q, { st: 'fight', hp, look: black(random() < .5 ? ['jacket'] : ['jacket', 'hood']), cool: 1 + i * .7 }); } },
    boss() { on.mode = 'fight'; on.got = 0; on.need = 1; const [u, v] = uv(), f = mall().floor, q = free(f, ...mall().ahead(u, v, 12)); const b = add(f, ...q, { st: 'boss', boss: 1, name: 'Frostbite', hp: 20, max: 20, look: black(['jacket', 'chain'], 1.09, 1.2), cool: .5 }); on.boss = b; return b; },
    // afterwards: everyone on the floor in a row, one of them without his mask
    lineUp(n = 6) { on.quiet = 1; on.mode = 'talk'; const M = mall(), f = M.floor, [u, v] = uv(), c = free(f, ...M.ahead(u, v, 3.4)), a = atan2(u - c[0], v - c[1]); L = []; for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) * 1.05, mid = i === (n / 2 | 0), bk = mid ? -.9 : 1 + abs(k) * -.12, q = free(f, c[0] + cos(a) * k - sin(a) * bk, c[1] - sin(a) * k - cos(a) * bk); add(f, ...q, { st: 'sit', pose: 2, pt: i, yaw: a + api.YAW, look: black(['jacket']) }); } const b = L[n / 2 | 0]; b.pose = 0; b.name = 'Frostbite'; b.look = X.dress({ parts: ['hair', 'jacket', 'glasses'], top: '#0f1013', bot: '#0b0c0f', hair: '#1d1510', sk: 1, tall: .98, fem: false }); on.boss = b; me.yaw = atan2(b.x - me.x, b.z - me.z); return b; },
    face(who) { const b = L.find(w => w.name === who) || L[0]; if (b && G.room) { G.room.s = { name: who, type: 'person' }; G.room.w = { x: b.x, z: b.z, yaw: b.yaw, look: b.look }; } },
    who: n => { const b = L.find(w => w.name === n); return b && { x: b.x, z: b.z, yaw: b.yaw, look: b.look }; },
    step(dt) {
      cd -= dt; comboT -= dt; if (punch > 0) { if ((punch -= dt) <= 0 && me.pose === 13) me.pose = 0; } if (!on) return; on.t += dt; const M = mall(), f = M.floor, [u, v] = uv();
      if (on.mode === 'run' && on.left > 0 && (on.next -= dt) < 0 && L.filter(w => w.st === 'run').length < 4) {
        const s = spots(1, 14, 60)[0] || spots(1, 14, 110)[0] || spots(1, 5, 260)[0]; if (s) { on.next = 3.2 + random() * 2.4; on.left--; const box = random() < .5, w = add(f, ...free(f, s.u, s.v), { st: 'run', pose: 9, look: black(box ? ['jacket', 'box'] : ['jacket', 'pack']), box, wait: 1.2 + random() * 1.4, store: s.s.name, v0: 4.3 + random() * .7 }); w.hop = 3 + random() * 4; const g = M.GATES.at(-1); /* the guard locked the north doors: they all have to come past you */ w.to = [g.u, g.v]; if (G.t > (on.sh || 0)) { on.sh = G.t + 8; say('Looter', SHOUT[on.shN = ((on.shN ?? -1) + 1) % SHOUT.length]); } } }
      let busy = 0; for (const w of L) if (w.wind > 0) busy++;
      for (const w of [...L]) {
        w.pt += dt; if (w.st === 'down') { w.gone = (w.gone || 0) + dt; if (w.gone > 14 && on.mode !== 'talk') L.splice(L.indexOf(w), 1); continue; } if (w.st === 'sit') continue; w.sp = 0; w.am *= max(0, 1 - dt * 8);
        if (w.stun > 0) { w.stun -= dt; w.pose = 6; place(w); if (w.stun <= 0) w.pose = 0; continue; }
        const d = w.f === f ? hypot(w.u - u, w.v - v) : 99;
        if (w.st === 'run') {
          if (w.wait > 0) { w.wait -= dt; w.pose = 9; continue; } if (!w.path.length && !w.set) { w.set = 1; w.path = M.path(w.f, [w.u, w.v], w.to, 900); }
          w.pose = w.box ? 9 : 0; w.hop -= dt; const slip = w.hop < 0 && w.hop > -1; if (w.hop < -1) w.hop = 4 + random() * 4; if (!walk(w, dt, slip ? 2 : w.v0 + (d < 5 ? .7 : 0)) || M.GATES.some(g => hypot(g.u - w.u, g.v - w.v) < 3)) { L.splice(L.indexOf(w), 1); on.gone++; audio.at('door', .5, w, 5, 50); X.toast(`One got out with the ${/shoe|foot|aldo|moc|spring/i.test(w.store) ? 'shoes' : 'clothes'} from ${w.store}`, 2.6); if (on.gone >= on.most) on.fail = 'They took everything except the books'; continue; }
        } else { // fighters keep a circle around you and take turns
          w.cool -= dt; if (w.rush > 0) { w.rush -= dt; w.pose = 0; const q = [w.u + w.du * 7.4 * dt, w.v + w.dv * 7.4 * dt], z = free(w.f, ...q); if (hypot(z[0] - q[0], z[1] - q[1]) > .1) { w.rush = 0; w.stun = 2.1; audio.at('crash', .4, w, 6, 50); X.toast('He ran into the wall. Hit him now!', 2); continue; } w.u = q[0]; w.v = q[1]; w.sp = 7; w.am = 1.25; w.ph += dt * 15; if (d < 1.15) { w.rush = 0; w.cool = 2; hurt(17, w); const b = atan2(u - w.u, v - w.v) + api.YAW; me.x += sin(b) * .8; me.z += cos(b) * .8; } else if (w.rush <= 0) { w.stun = 1.5; } }
          else if (w.wind > 0) { w.wind -= dt; w.yaw += turn(atan2(u - w.u, v - w.v) + api.YAW - w.yaw) * min(1, dt * 9); if (w.wind <= 0) { if (w.big) { w.rush = 1.5; const e = max(.1, d); w.du = (u - w.u) / e; w.dv = (v - w.v) / e; } else { w.pose = 13; w.pt = 0; w.after = .34; audio.at('whiff', 0, w, 4, 30); if (d < 1.65) hurt(w.boss ? 12 : 7, w); w.cool = w.boss ? 1.1 : 1.6 + random() * 1.6; } } }
          else if (w.after > 0) { if ((w.after -= dt) <= 0) w.pose = 0; }
          else if (w.cool < 0 && (w.boss ? d < 9 : d < 1.6) && busy < 2) { busy++; w.big = w.boss && (d > 2.6 || (w.turn = (w.turn || 0) + 1) % 3 === 0); w.wind = w.big ? .8 : w.boss ? .42 : .46; w.pose = 8; w.pt = 0; if (w.big) { audio.play('notch'); X.toast('He\'s going to charge. Move!', 1.2); } }
          else { w.pose = 0; const want = w.cool < .3 || w.boss ? 1.25 : 2.9; if (d > want + .25) chase(w, u, v, dt, d > 6 ? 5.2 : 3.1); else { w.yaw += turn(atan2(u - w.u, v - w.v) + api.YAW - w.yaw) * min(1, dt * 7); } }
          for (const o of L) if (o !== w && o.st === w.st) { const x = w.u - o.u, z = w.v - o.v, e = hypot(x, z); if (e < .8 && e > .01) { w.u += x / e * (.8 - e) * .5; w.v += z / e * (.8 - e) * .5; } }
        }
        place(w);
      }
      if (me.hurt > 4 && me.hp < 100) me.hp = min(100, me.hp + dt * 6);
    },
    crowd(put, y, u, v) { const f = mall().floor; for (const w of L) if (w.f === f && hypot(w.u - u, w.v - v) < 60) put({ x: w.x, z: w.z, yaw: w.yaw, look: w.look, pose: w.pose, pt: w.pt, sp: w.sp, am: w.am, ph: w.ph, y }); },
    dots: () => { const f = mall().floor; return L.filter(w => w.f === f && w.st !== 'down').map(w => [w.x, w.z, w.boss ? '#ff7a2e' : '#ff3b30', 6]); },
  };
}
