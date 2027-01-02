// Crashes with weight: cars get shoved and spun, drivers climb out and shout, people get knocked over and get back up, and the police notice.
const { sin, cos, hypot, atan2, abs, min, max, random, PI } = Math;
const clamp = (x, a, b) => min(b, max(a, x)), wrap = a => atan2(sin(a), cos(a)), pick = a => a[random() * a.length | 0];
const MAD = ['Bro! My mom JUST paid this car off!', 'Bhenchod, do you know what my insurance is? This is BRAMPTON!', 'What the fuck, man! I had it washed today!', 'Are you serious right now? I\'m late for prayer AND work!', 'Teri maa di! Get outta the car! No, wait, stay in the car!', 'Low key that\'s a write-off, bro. That\'s a WRITE-OFF.', 'I\'m calling my cousin! He\'s a paralegal!', 'You hit me? In a parking lot speed zone? With THAT car?'];
const HIT = ['My leg! My fucking leg! Oh wait, it\'s fine.', 'Bhenchod! I saw my whole life! It was mostly Tim Hortons!', 'I\'m suing you AND your dad!', 'Who hits people, bro? WHO?', 'My phone! You owe me a phone!'];
const SEE = ['Yo! Did you see that?', 'World star, bro! World star!', 'Somebody call the cops!', 'That\'s why nobody insures us!', 'Hai rabba! Look at this guy!', 'Bro thinks he\'s in GTA!'];
export function makeCrash(X) {
  const { G, me, car, cars, peds, audio } = X; let quiet = 0, wrecks = 0, bust = 0, alarm = 0, alarmN = 0;
  const near = o => clamp(1 - hypot(o.x - me.x, o.z - me.z) / 45, 0, 1);
  function say(p, s, force) { p.word = { s: X.clean(s), t: 3.4 }; if (!force && G.t < quiet) return; quiet = G.t + 3; X.speak(p.name || 'Driver', s, near(p) * .8, p); }
  function crowd(x, z, r) { let n = 0; for (const p of peds) { const d = hypot(p.x - x, p.z - z); if (d > r || p.down || p.dead || p.mad || p.jump > 0 || p.talking) continue; p.yaw = atan2(x - p.x, z - p.z); p.wait = max(p.wait, 2.5 + random() * 2); if (n++ < 1 && random() < .6) say(p, pick(SEE)); } }
  // metal that stays bent: how far each side is pushed in [front, back, left, right]. dx, dz points from the car to where it was hit
  // px, pz: the exact spot that was hit, so a corner hit crushes that corner and a door hit that door
  function dent(c, dx, dz, v, px = c.x + dx * 1.4, pz = c.z + dz * 1.4) { if (v < 2.5) return; const D = c.D ??= [0, 0, 0, 0, 0, 0, 0, 0], s = sin(c.yaw), q = cos(c.yaw), f = dx * s + dz * q, l = dx * q - dz * s, ex = px - c.x, ez = pz - c.z, lz = clamp((ex * s + ez * q) / 2.1, -1, 1), lx = clamp((ex * q - ez * s) / .9, -1, 1), k = min(.9, (v - 1.5) * .05);
    const put = (i, j, a, where) => { if (a < .02) return; const o = D[i]; D[j] = (D[j] * o + where * a) / (o + a); D[i] = min(1, o + a); };
    if (f > .35 || lz > .75 && f > .1) put(0, 4, k * max(.5, f), lx); if (f < -.35 || lz < -.75 && f < -.1) put(1, 5, k * max(.5, -f), lx); if (l > .35) put(2, 6, k * l, lz); if (l < -.35) put(3, 7, -k * l, lz); }
  // parked cars are not made of stone: a good hit shoves them, they roll to a stop and stay dented where they end up
  const loose = []; function shove(p, nx, nz, v, m = .78, hx, hz) { if (!p.wk) { p.k = X.kind(p); p.paint ??= X.paint(p.k, p.s); p.v = 0; p.spin = 0; p.wk = { vx: 0, vz: 0, w: 0, t: 0, hard: 0 }; if (!p.mv) { p.mv = 1; loose.push(p); if (loose.length > 26) { const o = loose.shift(); o.mv = 0; o.wk = null; } X.dirty(); } } const w = p.wk, ox = car.x - nx * .95 - p.x, oz = car.z - nz * .95 - p.z; w.t = 0; w.vx -= nx * v * m; w.vz -= nz * v * m; w.w = clamp(w.w + (oz * -nx - ox * -nz) * v * m * .16, -3, 3); w.hard = max(w.hard, v); dent(p, nx, nz, v, hx, hz); if (v > 7) { wrecks += .5; if (wrecks > 3 && !G.bot) { wrecks = 0; X.heat(1); } } }
  function stepLoose(dt) { for (let i = loose.length - 1; i >= 0; i--) { const p = loose[i]; if (p.gone || hypot(p.x - me.x, p.z - me.z) > 300) { loose.splice(i, 1); p.mv = 0; p.wk = null; X.dirty(); continue; } const w = p.wk; if (!w) continue; w.t += dt; const v = hypot(w.vx, w.vz), k = max(0, 1 - 7.5 * dt / max(v, .01)); w.vx *= k; w.vz *= k; w.w *= Math.exp(-dt * (v < 1 ? 7 : 1.8)); p.x += w.vx * dt; p.z += w.vz * dt; p.yaw += w.w * dt; const q = { x: p.x, z: p.z }; if (X.W().push(q, 1) > .001) { const vn = w.vx * q.nx + w.vz * q.nz; if (vn < 0) { w.vx -= q.nx * vn * 1.3; w.vz -= q.nz * vn * 1.3; dent(p, -q.nx, -q.nz, -vn); } p.x = q.x; p.z = q.z; }
    if (v > 1.5) X.W().parkG.near(p.x, p.z, 8, o => { if (o === p || o.gone || o.k === 'bus') return; const dx = p.x - o.x, dz = p.z - o.z, d = hypot(dx, dz) || 1; if (d > 2.5) return; const nx = dx / d, nz = dz / d, vn = -(w.vx * nx + w.vz * nz); if (vn < 1.5) return; w.vx += nx * vn * .8; w.vz += nz * vn * .8; const sx = car.x, sz = car.z; shove(o, nx, nz, vn * .8); dent(p, -nx, -nz, vn); audio.at('bump', min(1, vn / 10) * .7, p, 6, 60); }); if (v < .15 && w.t > .5) { p.wk = null; const g = X.W().parkG; g.add(p.x, p.z, p.x, p.z, p); } } }
  // n points from the other thing towards me, v is how fast we came together
  function boom(v, nx, nz, hx, hz) {
    const k = min(1, v / 16); dent(car, -nx, -nz, v, hx, hz); audio.play(v > 6 ? 'crash' : 'bump', v > 6 ? .35 + k * .4 : k * .8); G.shake = min(1, v / 15); X.rumble(min(1, v / 12), 120 + k * 200);
    const fx = sin(car.yaw), fz = cos(car.yaw); car.rx += clamp(-(nx * fx + nz * fz) * v * .009, -.12, .12); car.rz += clamp((nx * -fz + nz * fx) * v * .009, -.12, .12); car.dmg = min(1, (car.dmg || 0) + max(0, v - 4) * .018);
    const x = car.x - nx * 1.9, z = car.z - nz * 1.9; if (v > 5) X.puff(x, .7, z, 6 + k * 16 | 0, v); if (v > 7) crowd(car.x, car.z, 26);
  }
  function hitCar(c, nx, nz, v, share, hx, hz) {
    if (c.calm) { c.v = 0; return; }
    const m = share ?? (c.k === 'bus') ? share ?? .12 : /truck|suv|ram|rx|crv/.test(c.k) ? .6 : .75, w = (dent(c, nx, nz, v, hx, hz), c.wk ??= { vx: sin(c.yaw) * c.v, vz: cos(c.yaw) * c.v, w: 0, t: 0, hard: 0 }); w.t = 0; w.vx -= nx * v * m; w.vz -= nz * v * m; const ox = car.x - nx * .95 - c.x, oz = car.z - nz * .95 - c.z; w.w = clamp(w.w + (oz * -nx - ox * -nz) * v * m * .16, -3.2, 3.2); w.hard = max(w.hard, v); c.v = 0;
    if (v > 7) { wrecks++; if (wrecks > 2 && !G.bot) { wrecks = 0; X.heat(1); } }
  }
  // a car that has been hit slides and spins to a stop on its own
  function stepWreck(c, dt) {
    const w = c.wk; if (!w) return false; w.t += dt; const v = hypot(w.vx, w.vz), k = max(0, 1 - 8.5 * dt / max(v, .01)); w.vx *= k; w.vz *= k; w.w *= Math.exp(-dt * (v < 1 ? 7 : 1.7)); c.x += w.vx * dt; c.z += w.vz * dt; c.yaw += w.w * dt; c.brk = 1; c.v = 0; c.spin += (w.vx * sin(c.yaw) + w.vz * cos(c.yaw)) * dt / .33;
    const p = { x: c.x, z: c.z }; if (X.W().push(p, 1) > .001) { const vn = w.vx * p.nx + w.vz * p.nz; if (vn < 0) { w.vx -= p.nx * vn * 1.3; w.vz -= p.nz * vn * 1.3; dent(c, -p.nx, -p.nz, -vn); if (vn < -4 && near(c) > 0) audio.at('bump', .6, c, 6, 60); } c.x = p.x; c.z = p.z; }
    if (v > 1) for (const o of cars) if (o !== c && abs(o.x - c.x) < 4 && abs(o.z - c.z) < 4) { const dx = c.x - o.x, dz = c.z - o.z, d = hypot(dx, dz) || 1; if (d > 2.9) continue; const nx = dx / d, nz = dz / d, vn = -(w.vx * nx + w.vz * nz); if (vn < 1) continue; w.vx += nx * vn; w.vz += nz * vn; dent(o, nx, nz, vn); dent(c, -nx, -nz, vn); o.wk ??= { vx: 0, vz: 0, w: (random() - .5) * vn * .3, t: 0, hard: vn }; o.wk.vx -= nx * vn * .7; o.wk.vz -= nz * vn * .7; o.v = 0; audio.at('bump', min(1, vn / 10) * .7, c, 6, 60); }
    if (w.hard > 12 && random() < dt * 9) X.smoke(c.x + sin(c.yaw) * 1.7, 1, c.z + cos(c.yaw) * 1.7, 1);
    if (v < .4 && w.t > .8 && !w.out && w.hard > 3.5 && c.k !== 'bus' && hypot(c.x - me.x, c.z - me.z) < 45) { w.out = true; const L = X.look(), x = c.x + cos(c.yaw) * 1.7, z = c.z - sin(c.yaw) * 1.7; const p = { x, z, yaw: 0, ph: 0, am: 0, look: L, name: X.name(L), pt: 0, pose: 17, wait: 0, mad: { c, t: 7 + random() * 3 } }; X.W().push(p, .35); peds.push(p); audio.at('door', 0, p, 4, 45); say(p, pick(MAD), true); }
    if (w.t > (w.out ? 13 : 2.2 + w.hard * .15)) free(c); return true;
  }
  function free(c) { c.wk = null; let b = 0, bd = 1e9; const e = c.e; for (let s = 0; s <= e.len; s += 1.5) { const h = X.at(e, c.d, s, c.l), d = hypot(h[0] - c.x, h[1] - c.z); if (d < bd) { bd = d; b = s; } } c.s = b; c.stuck = 0; }
  function knock(p, v, nx, nz) {
    if (v > 15) { p.dead = 1; X.medic?.(p); } p.down = { vx: nx * v * .8 + (random() - .5), vz: nz * v * .8 + (random() - .5), vy: 2 + v * .16, t: 0 }; p.pose = 12; p.pt = 0; p.am = 0; p.jump = 0; p.y = 0; if (!X.room() && X.rag.start(p, nx * v * .95, nz * v * .95, 'car')) ; else { p.yaw = atan2(-nx, -nz); p.y = .1; } audio.at('thud', min(.8, .3 + v / 30), p, 4, 45); audio.at('ouch', 0, p, 4, 45); G.shake = max(G.shake, min(.5, v / 30)); X.rumble(.6, 160); car.vx *= .95; car.vz *= .95; crowd(p.x, p.z, 26); G.ran = (G.ran || 0) + 1; X.yell('ran', 1.1); if (!G.bot) X.heat(1);
  }
  // true when this has taken care of the person for this frame
  function stepPed(p, i, dt) {
    if (p.word && (p.word.t -= dt) < 0) p.word = null;
    if (p.down) { const d = p.down; d.t += dt; if (p.rag !== undefined) { if (p.dead) { if (d.t > 2.5) p.down = null; return true; } if (d.t > 5.2) { p.down = null; p.pose = 0; p.rag = undefined; say(p, pick(HIT), true); p.scare = 5; p.fx = me.x; p.fz = me.z; } return true; } if (p.y > 0 || d.vy > 0) { d.vy -= 14 * dt; p.y = max(0, p.y + d.vy * dt); } const k = p.y > 0 ? 1 : Math.exp(-dt * 5); d.vx *= k; d.vz *= k; p.x += d.vx * dt; p.z += d.vz * dt; X.W().push(p, .35); if (p.dead) { if (d.t > 2.5) p.down = null; return true; } if (d.t > 4.6) { p.down = null; p.y = 0; p.pose = 0; say(p, pick(HIT), true); p.scare = 5; p.fx = me.x; p.fz = me.z; } return true; }
    if (p.mad) { const m = p.mad, c = m.c; m.t -= dt; p.yaw += wrap(atan2(me.x - p.x, me.z - p.z) - p.yaw) * min(1, dt * 7); p.pose = m.t > 4.5 ? 17 : 1; if (!p.word && m.t > 3 && random() < dt * .5) say(p, pick(MAD)); if (m.t < 0 && !p.talking || c.dead || !cars.includes(c)) { peds.splice(i, 1); if (c.wk) { audio.at('door', 0, c, 4, 45); free(c); } } return true; }
    return false;
  }
  // people see it coming: most jump clear, a few freeze if you are going fast. Children always get out of the way.
  function dodge(p) {
    const v = hypot(car.vx, car.vz); if (v < 3.2) { p.froze = null; return 0; } const nx = car.vx / v, nz = car.vz / v, rx = p.x - car.x, rz = p.z - car.z, f = rx * nx + rz * nz, l = rx * -nz + rz * nx; if (f < -2.4 || f > 5 + v * .55 || abs(l) > 1.9) { if (f < -3) p.froze = null; return 0; }
    p.froze ??= !p.kid && random() < (v > 9 ? .85 : v > 5 ? .6 : .3); /* there is no time to jump clear of a fast car */ if (!p.froze && f > -1) return l < 0 ? -1 : 1; if (f < 2.7 && abs(l) < 1.25 && !p.kid) { p.froze = null; knock(p, v, nx + -nz * l * .3, nz + nx * l * .3); return 2; } return 0;
  }
  // cars ahead tuck in to the kerb when you lean on the horn, come up fast behind, or are about to hit them head on
  function yieldTo(c, dt) {
    let want = 0; if (me.car) { const fx = sin(c.yaw), fz = cos(c.yaw), rx = c.x - car.x, rz = c.z - car.z, d = hypot(rx, rz); if (d < 42) { const v = hypot(car.vx, car.vz), hx = sin(car.yaw), hz = cos(car.yaw), a = rx * hx + rz * hz, l = abs(rx * -hz + rz * hx), same = hx * fx + hz * fz; if (a > 0 && l < 3.4) { if (same > .6 && (v > c.v + 4 && v > 9 || G.t - (G.horn || -9) < 2.5)) c.ot = G.t + 2.4; if (same < -.6 && v > 4 && l < 2.2) { c.ot = G.t + 1.6; if (c.honk < G.t) { c.honk = G.t + 4; audio.at('honk', 0, c, 6, 70); } } } } }
    if (c.ot > G.t) want = 1.7; c.ov = (c.ov || 0) + (want - (c.ov || 0)) * min(1, dt * (want ? 3 : 1)); return want;
  }
  function step(dt) {
    wrecks = max(0, wrecks - dt / 25); if (car.dmg > .55 && car.on && random() < dt * 14 * car.dmg) X.smoke(car.x + sin(car.yaw) * 1.8, 1, car.z + cos(car.yaw) * 1.8, 0, 1);
    if (alarmN > 0 && (alarm -= dt) < 0) { alarm = .5; alarmN--; audio.play('alarm'); }
    if (car.D && !(car.dmg > .01)) car.D = null; stepLoose(dt);
    // they try to arrest you first. Nobody shoots until somebody has been shot, or you have five kinds of trouble
    if (G.heat > 0 && !X.deadly() && me.hp > 0 && !X.busy()) { const v = me.car ? hypot(car.vx, car.vz) : me.sp, man = X.foes().filter(f => f.kind === 'cop' && !f.dead).reduce((b, f) => { const d = hypot(f.x - me.x, f.z - me.z); return d < b[0] ? [d, f] : b; }, [99, null]), near = man[0] < 9 || X.raiders().some(r => r.cop && r.hp > 0 && hypot(r.x - me.x, r.z - me.z) < (r.out ? 21 : 10)), grab = !me.car && man[0] < 1.9; bust = near && v < 1.6 ? bust + dt : grab ? bust + dt * 2.4 : max(0, bust - dt); if (bust > 2.2) { bust = 0; X.arrest(G.heat > 1 || grab && v > 1.6, man[1]); } } else bust = 0;
  }
  return { dent, shove, loose, boom, hitCar, stepWreck, stepPed, dodge, yieldTo, step, park() { if (alarmN < 1) alarmN = 9; }, get busting() { return bust; } };
}
