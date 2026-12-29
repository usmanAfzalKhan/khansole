// Guns, cover, smart enemies, friends who fight with you, and cars that chase you.
import * as THREE from 'three';
import { PART, CARS } from './people.js';
import { S as gS } from './hill.js';
const { sin, cos, atan2, hypot, abs, min, max, random, exp, PI, sign } = Math;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, wrap = a => atan2(sin(a), cos(a)), pick = a => a[random() * a.length | 0], dist = (a, b) => hypot(a.x - b.x, a.z - b.z);

export const GUNS = {
  fist: { n: 'Fists', dmg: 36, rate: 2.4, melee: 1 },
  pistol: { n: 'Pistol', mag: 12, dmg: 27, rate: 5, range: 75, spread: .006, kick: .011, snd: 'pistol', reload: 1.2, part: PART.gun, give: 48 },
  smg: { n: 'SMG', mag: 30, dmg: 15, rate: 12, range: 55, spread: .019, kick: .006, auto: 1, snd: 'smg', reload: 1.6, part: PART.gun, give: 90 },
  shotgun: { n: 'Shotgun', mag: 6, dmg: 15, pellets: 8, rate: 1.3, range: 30, spread: .05, kick: .04, snd: 'shotgun', reload: 2, part: PART.rifle, give: 18 },
  rifle: { n: 'Rifle', mag: 24, dmg: 26, rate: 8, range: 120, spread: .008, kick: .01, auto: 1, snd: 'rifle', reload: 1.8, part: PART.rifle, give: 72 },
};
// how each kind of enemy likes to fight: distance they want, health, nerve, gun
const KIND = {
  goon: { hp: 70, want: 15, gun: 'pistol', aim: 1, peek: 1.5 },
  rusher: { hp: 90, want: 5, gun: 'shotgun', aim: .9, peek: .5, brave: 1 },
  flank: { hp: 65, want: 11, gun: 'smg', aim: .9, peek: 1, side: 1 },
  shooter: { hp: 80, want: 26, gun: 'rifle', aim: 1.25, peek: 1.9 },
  boss: { hp: 420, want: 14, gun: 'rifle', aim: 1.3, peek: .9, brave: .5 },
  cop: { hp: 80, want: 17, gun: 'pistol', aim: 1.1, peek: 1.4 },
};
const BARK = {
  spot: ['There he is, get him!', 'Oi! That is him, bhenchod!', 'Light him up!', 'Who invited this chutiya?'],
  flank: ['Go around, go around!', 'I am on his side, keep him busy!', 'Flank him, you donkeys!'],
  cover: ['Get behind something!', 'Fuck this, I need cover!', 'He can actually shoot, what the fuck?'],
  reload: ['Reloading, cover me!', 'I am empty! Shit, shit!', 'Hold on, my mag is stuck!'],
  hit: ['Ah, fuck! My good jacket!', 'Teri maa ki, that hurt!', 'I am hit! I am hit, bro!'],
  down: ['They got Kyle!', 'Bhenchod, man down!', 'I do not get paid enough for this!'],
  lost: ['Where did he go?', 'Come out, puddi!', 'Did he leave? Tell me he left.'],
  run: ['Nah, fuck this, I have work tomorrow!', 'I am out, my mom is calling!'],
  cop: ['Police! Drop it!', 'Peel police! Hands up!', 'He is moving, stay on him!'],
  ally: ['Got one! Did you see that?', 'Eat that, kutte!', 'Yeah buddy! Lightweight!'],
};

export function makeFight(X) {
  const { G, me, car, C, I, SV, D } = X, W = () => X.world(), foes = [], pals = [], raiders = [], loot = [], fxp = [], trace = [];
  const arm = { cur: 'fist', clip: {}, cd: 0, rl: 0, out: 0, bloom: 0 };
  SV.arm = Object.assign({ own: [], ammo: {} }, SV.arm); me.hp = 100; me.hurt = 9; let barkT = 0, spotted = 0, heatT = 0; G.heat = 0; G.foes = foes; G.raiders = raiders;
  const gun = () => GUNS[arm.cur], clip = () => arm.clip[arm.cur] ??= min(gun().mag || 0, SV.arm.ammo[arm.cur] || 0);
  const vol = o => clamp(1.15 - dist(o, me) / 95, .05, 1);

  /* ---------- drawing: smoke, sparks, tracers ---------- */
  const N = 700, pg = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['color', 3]]) pg.setAttribute(k, new THREE.BufferAttribute(new Float32Array(N * n), n).setUsage(THREE.DynamicDrawUsage));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: .13, vertexColors: true, transparent: true, opacity: .9, depthWrite: false })); pts.frustumCulled = false; X.scene.add(pts);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(80 * 18), 3).setUsage(THREE.DynamicDrawUsage)); const lines = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: '#ffe2a0', transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); lines.frustumCulled = false; X.scene.add(lines);
  const flash = new THREE.PointLight('#ffc46a', 0, 14, 1.6); flash.position.y = -50; X.scene.add(flash);
  const lootM = new THREE.InstancedMesh(new THREE.BoxGeometry(.42, .2, .26), new THREE.MeshLambertMaterial({ color: '#4f6b3a', emissive: '#a8d060', emissiveIntensity: .55 }), 24); lootM.frustumCulled = false; X.scene.add(lootM);
  function puff(x, y, z, n, c, v = 2, l = .5, g = 6) { for (let i = 0; i < n && fxp.length < N; i++) { const a = random() * 6.28, u = random() * 2 - 1, s = v * (.3 + random() * .7); fxp.push({ x, y, z, vx: cos(a) * s * (1 - u * u), vy: abs(u) * s, vz: sin(a) * s * (1 - u * u), l: l * (.5 + random() * .5), g, c }); } }
  const DUST = [.62, .58, .52], RED = [.45, .03, .03], SPARK = [1, .75, .3], SMOKE = [.16, .16, .17], FIRE = [1, .42, .08];
  function boom(x, z) { puff(x, 1, z, 60, FIRE, 11, .8, 3); puff(x, 1.4, z, 50, SMOKE, 6, 1.8, -1.5); puff(x, .8, z, 40, SPARK, 15, .9, 12); flash.position.set(x, 2, z); flash.intensity = 260; X.audio.play('blast', vol({ x, z })); G.shake = max(G.shake, clamp(1.6 - dist({ x, z }, me) / 30, 0, 1.4)); X.rumble(.9, 260); }
  function draw(dt) {
    const p = pg.attributes.position, c = pg.attributes.color; for (let i = fxp.length - 1; i >= 0; i--) { const q = fxp[i]; q.l -= dt; if (q.l <= 0) { fxp.splice(i, 1); continue; } q.vy -= q.g * dt; q.x += q.vx * dt; q.y = max(.03, q.y + q.vy * dt); q.z += q.vz * dt; } fxp.forEach((q, i) => { p.setXYZ(i, q.x, q.y, q.z); c.setXYZ(i, ...q.c); }); pg.setDrawRange(0, fxp.length); p.needsUpdate = c.needsUpdate = true; pts.visible = fxp.length > 0;
    const l = lg.attributes.position; let n = 0; for (let i = trace.length - 1; i >= 0; i--) { const t = trace[i]; t.t += dt * 260; if (t.t > t.d) { trace.splice(i, 1); continue; } if (n > 78) continue; const a = max(0, t.t - 5), b = min(t.d, t.t + 1), P = s => [t.x + t.dx * s, t.y + t.dy * s, t.z + t.dz * s], A = P(a), B = P(b), w = .014, sx = -t.dz * w, sz = t.dx * w, v = n * 6; [[A, -1], [A, 1], [B, 1], [A, -1], [B, 1], [B, -1]].forEach(([q, k], j) => l.setXYZ(v + j, q[0] + sx * k, q[1] + (j % 2 ? w : -w), q[2] + sz * k)); n++; } lg.setDrawRange(0, n * 6); l.needsUpdate = true; lines.visible = n > 0;
    flash.intensity *= exp(-dt * 26); const m = new THREE.Matrix4(); let k = 0; for (const o of loot) { m.makeRotationY(G.t * 1.5).setPosition(o.x, .25 + sin(G.t * 3) * .05, o.z); if (k < 24) lootM.setMatrixAt(k++, m); } lootM.count = k; lootM.instanceMatrix.needsUpdate = true;
  }

  /* ---------- what a bullet hits ---------- */
  const TMP = [];
  function autos(x, z, r) { TMP.length = 0; W().parkG.near(x, z, r, o => { if (!o.gone && hypot(o.x - x, o.z - z) < r + 3 && !TMP.includes(o)) TMP.push(o); }); for (const c of X.cars) if (dist(c, { x, z }) < r + 3) TMP.push(c); for (const c of raiders) if (dist(c, { x, z }) < r + 3) TMP.push(c); if (car.on && dist(car, { x, z }) < r + 3) TMP.push(car); return TMP; }
  // distance along a 3D line to the first car or wall
  function wall(x, y, z, dx, dy, dz, L, skip) {
    const h = hypot(dx, dz) || 1e-6; let d = W().ray(x, z, dx / h, dz / h, L * h, max(.4, y + dy * min(L, 8) * .5)) / h, what = d < L - .01 ? 'wall' : null; if (dy < -1e-4) { const g = (y - .02) / -dy; if (g < d) { d = g; what = 'ground'; } }
    for (const o of autos(x + dx * L / 2, z + dz * L / 2, L / 2)) { if (o === skip) continue; for (const k of [-1.35, 0, 1.35]) { const X2 = o.x + sin(o.yaw) * k - x, Z2 = o.z + cos(o.yaw) * k - z, t = X2 * dx / h + Z2 * dz / h; if (t < 0) continue; const l = abs(X2 * dz / h - Z2 * dx / h); if (l > .9) continue; const s = (t - Math.sqrt(.81 - l * l)) / h, Y = y + dy * s; if (s > 0 && s < d && Y < (k ? 1.02 : 1.45)) { d = s; what = o; } } }
    return { d: min(d, L), what };
  }
  const clear = (a, ay, b, by, skip) => { const dx = b.x - a.x, dy = by - ay, dz = b.z - a.z, L = hypot(dx, dy, dz); if (L < .5) return true; const q = wall(a.x, ay, a.z, dx / L, dy / L, dz / L, L, skip); return q.d > L - .35; };
  function body(o, x, y, z, dx, dy, dz, L, lift = 0) { const h = hypot(dx, dz) || 1e-6, rx = o.x - x, rz = o.z - z, t = (rx * dx + rz * dz) / h; if (t < 0 || t / h > L) return null; const l = abs(rx * dz - rz * dx) / h, Y = y + dy * t / h - (lift ? gS(o.x, o.z) - gS(me.x, me.z) : 0), top = o.crouch ? 1.18 : 1.78; if (l > .32 || Y < 0 || Y > top + .05) return null; return { d: t / h, head: Y > top - .3 && l < .17 }; }

  /* ---------- hurting people ---------- */
  function bark(o, k, force) { if (!force && (G.t < barkT || random() < .35)) return; barkT = G.t + 2.2 + random() * 2; const s = pick(BARK[o.kind === 'cop' ? 'cop' : k]); X.voice(o, s, vol(o)); if (dist(o, me) < 45) o.word = { s, t: 2.4 }; }
  function hurt(o, dmg, by, head, dx = 0, dz = 0) {
    if (o.dead) return; if (o.kind === 'cop' && by === me && G.heat < 2) heat(2 - G.heat); o.hp -= dmg; o.flinch = .22; o.alert = true; o.seen = G.t; o.last = by === me ? { x: me.x, z: me.z } : o.last; puff(o.x, head ? 1.6 : 1.15, o.z, head ? 14 : 7, RED, 2.6, .5, 9);
    if (o.hp <= 0) { o.dead = 1; o.pose = 12; o.pt = 0; o.yaw = dx || dz ? atan2(-dx, -dz) : o.yaw; o.am = 0; o.bye = 14; X.audio.play('thud', vol(o)); if (o.team === 'pal') { X.toast(`${o.name} is down. They will get back up`); o.bye = 9; return; } if (o.kind) { if (by === me) { G.kills = (G.kills || 0) + 1; X.audio.play('kill'); } const g = GUNS[o.gun]; loot.push({ x: o.x + .5, z: o.z + .3, gun: o.gun, n: Math.ceil(g.give * .4), t: 60 }); const f = foes.find(q => !q.dead && dist(q, o) < 22); if (f) bark(f, 'down', true); for (const q of foes) if (!q.dead && q.kind !== 'boss' && q.kind !== 'cop' && foes.filter(z => !z.dead).length === 1 && random() < .3 && q.hp < 45) { q.flee = true; bark(q, 'run', true); } if (o.kind === 'cop' && by === me) heat(1); } }
    else if (o.kind) { if (random() < .4) bark(o, 'hit'); if (!KIND[o.kind].brave) o.think = min(o.think, .1); }
  }
  function hitMe(dmg, from) { if (G.god || D.on || me.hp <= 0) return; me.hp -= dmg * (me.car ? .55 : 1); me.hurt = 0; G.hitDir = atan2(from.x - me.x, from.z - me.z); G.hitT = 1; X.rumble(.5, 90); X.audio.play('ouch'); G.shake = max(G.shake, .25); if (me.hp <= 0) { me.hp = 0; G.dead = 0; me.car && (me.car = false); me.pose = 12; me.pt = 0; X.audio.play('fail'); X.banner('Khatam', 'You got cooked'); X.died(); } }
  // people nearby run from trouble; hurting them brings the police
  function panic(x, z, r) { for (const p of X.peds) if (dist(p, { x, z }) < r && !p.dead) { p.scare = 5 + random() * 4; p.fx = x; p.fz = z; } }
  function heat(n) { G.heat = clamp(G.heat + n, 0, 5); heatT = 0; if (G.heat >= 1 && !G.saidHeat) { G.saidHeat = true; X.toast('Police are coming. Get far away and stay out of sight', 6); } }

  /* ---------- shooting ---------- */
  function bullet(sh, x, y, z, dx, dy, dz, g, targets, dmg = g.dmg) {
    const w = wall(x, y, z, dx, dy, dz, g.range, sh === me && me.car ? car : null); let best = null; for (const o of targets) { if (o.dead || o.hide) continue; const h = body(o, x, y, z, dx, dy, dz, w.d, sh === me); if (h && (!best || h.d < best.d)) best = { ...h, o }; }
    const d = best ? best.d : w.d; trace.push({ x, y, z, dx, dy, dz, d, t: 2 }); const fall = clamp(1.25 - d / g.range, .35, 1);
    if (best) { if (best.o === me) hitMe(dmg * fall * (best.head ? 1.4 : 1), sh); else hurt(best.o, dmg * fall * (best.head ? 2.6 : 1), sh, best.head, dx, dz); return best; }
    if (w.what) { const px = x + dx * d, py = y + dy * d, pz = z + dz * d; if (typeof w.what === 'object') { puff(px, py, pz, 5, SPARK, 4, .25, 12); if (w.what.raid) dent(w.what, dmg * .5, sh); if (random() < .4) X.audio.play('ping', vol({ x: px, z: pz })); } else puff(px, py, pz, 5, DUST, 1.8, .5, 4); } return null;
  }
  const muzzle = o => { const s = o === me ? C.yaw : o.yaw; return [o.x + sin(s) * .75 - cos(s) * .16, (o.crouch ? 1.0 : 1.38) + (o.y || 0), o.z + cos(s) * .75 + sin(s) * .16]; };
  function everyone() { return [...foes, ...X.peds.filter(p => dist(p, me) < 80)]; }
  function fire() {
    const g = gun(); arm.out = 5; if (g.melee) { arm.cd = 1 / g.rate; me.pose = 13; me.pt = 0; arm.punch = .34; X.audio.play('whiff'); const t = everyone().filter(o => !o.dead && dist(o, me) < 1.9 && abs(wrap(atan2(o.x - me.x, o.z - me.z) - me.yaw)) < 1.1).sort((a, b) => dist(a, me) - dist(b, me))[0]; if (t) { me.yaw = atan2(t.x - me.x, t.z - me.z); setTimeout(() => { X.audio.play('punch'); X.rumble(.5, 80); struck(t, { d: 1, o: t }); hurt(t, g.dmg, me, false, sin(me.yaw), cos(me.yaw)); if (!t.dead) { t.x += sin(me.yaw) * .4; t.z += cos(me.yaw) * .4; } }, 110); } return; }
    if (clip() < 1) { reload(); return; } arm.clip[arm.cur]--; SV.arm.ammo[arm.cur]--; arm.cd = 1 / g.rate; X.audio.play(g.snd, 1); X.rumble(g.kick * 12, 70); const cp = cos(C.pitch), P = X.cam.position; let any = null, head = false;
    const f = [sin(C.yaw) * cp, -sin(C.pitch), cos(C.yaw) * cp], T = everyone(), m = me.car ? [car.x, 1.35, car.z] : muzzle(me);
    for (let i = 0; i < (g.pellets || 1); i++) {
      const s = (g.spread * (me.aim ? .6 : 2) + arm.bloom * .02) * (me.crouch ? .7 : 1), a = random() * 6.28, r = Math.sqrt(random()) * s; let dx = f[0] - cos(C.yaw) * cos(a) * r, dy = f[1] + sin(a) * r, dz = f[2] + sin(C.yaw) * cos(a) * r; let q; const u = hypot(dx, dy, dz); dx /= u; dy /= u; dz /= u;
      // the crosshair decides the target, then the bullet leaves the gun towards it
      const near = (me.x - P.x) * dx + (me.z - P.z) * dz + .5, sx = P.x + dx * near, sy = P.y + dy * near, sz = P.z + dz * near; let L = wall(sx, sy, sz, dx, dy, dz, g.range).d; for (const o of T) { if (o.dead) continue; const h = body(o, sx, sy, sz, dx, dy, dz, L, 1); if (h) L = h.d; } const tx = sx + dx * (L + .05) - m[0], ty = sy + dy * (L + .05) - m[1], tz = sz + dz * (L + .05) - m[2], l = hypot(tx, ty, tz) || 1; q = bullet(me, m[0], m[1], m[2], tx / l, ty / l, tz / l, g, T); if (q) { any = q; head ||= q.head; struck(q.o, q); }
    }
    flash.position.set(m[0], m[1], m[2]); flash.intensity = 60; puff(m[0], m[1], m[2], 3, SMOKE, .8, .35, -1); arm.bloom = min(1, arm.bloom + .22); C.pitch -= g.kick; C.yaw += (random() - .5) * g.kick * .8; if (any) { G.mark = head ? 2 : 1; G.markT = .18; X.audio.play('tick', head ? 1.5 : 1); } noise();
    if (clip() < 1) reload();
  }
  function noise() { panic(me.x, me.z, 55); for (const o of foes) if (!o.alert && dist(o, me) < 60) alertAll(); G.loud = G.t; }
  function struck(o) { if (!o.kind && !o.team) { o.hp ??= 45; if (!o.bad) { o.bad = 1; heat(1); } } }
  function reload() { const g = gun(); if (g.melee || arm.rl > 0 || clip() >= g.mag || (SV.arm.ammo[arm.cur] || 0) <= clip()) { if (!g.melee && (SV.arm.ammo[arm.cur] || 0) < 1 && arm.rl <= 0) { X.audio.play('empty'); const b = SV.arm.own.find(k => SV.arm.ammo[k] > 0); arm.cur = b || 'fist'; arm.cd = .3; } return; } arm.rl = g.reload; X.audio.play('reload', g.reload); }
  function give(k, n = GUNS[k].give, quiet) { const nu = !SV.arm.own.includes(k); if (nu) SV.arm.own.push(k); SV.arm.ammo[k] = min(400, (SV.arm.ammo[k] || 0) + n); if (nu || arm.cur === 'fist') { arm.cur = k; delete arm.clip[k]; } if (!quiet) { X.audio.play('reload', .4); X.toast(nu ? `You got a ${GUNS[k].n.toLowerCase()}` : `+${n} ${GUNS[k].n.toLowerCase()} ammo`, 2.4); } }
  function swap(d) { const L = ['fist', ...SV.arm.own]; if (L.length < 2) return; arm.cur = L[(L.indexOf(arm.cur) + d + L.length) % L.length]; arm.rl = 0; arm.cd = .25; arm.out = 5; X.audio.play('ui'); }

  /* ---------- you ---------- */
  function step(dt) {
    barkT -= 0; me.hurt += dt; if (me.hurt > 5 && me.hp > 0) me.hp = min(100, me.hp + dt * 28); G.hitT = max(0, (G.hitT || 0) - dt * 1.4); G.markT = max(0, (G.markT || 0) - dt); arm.bloom = max(0, arm.bloom - dt * 1.6); arm.cd -= dt; arm.out = max(0, arm.out - dt);
    if (arm.rl > 0) { arm.rl -= dt; if (arm.rl <= 0) arm.clip[arm.cur] = min(gun().mag, SV.arm.ammo[arm.cur]); }
    const free = !D.on && !G.lock && !G.phone && !G.bat && me.hp > 0, g = gun(); me.aim = free && !me.car && I.aim > .4; if (me.crouch && (me.car || me.run && me.sp > 4)) me.crouch = false; if (me.aim && !g.melee) arm.out = 5;
    if (free && I.fire > .4 && arm.cd <= 0 && arm.rl <= 0 && (g.auto || !arm.held)) { if (!me.car) { const w = arm.out > 0 || g.melee; arm.out = 5; if (w) fire(); else arm.cd = .12; } else if (!g.melee) driveBy(); arm.held = true; } if (!(I.fire > .4)) arm.held = false;
    if (arm.punch > 0) { arm.punch -= dt; if (arm.punch <= 0 && me.pose === 13) me.pose = 0; }
    me.drawn = !me.car && !g.melee && (arm.out > 0) && me.hp > 0; if (me.drawn && me.y === 0) { me.pose = me.crouch ? 11 : 10; me.pt = C.pitch; me.yaw += wrap(C.yaw - me.yaw) * min(1, dt * 16); } else if (me.pose === 10 || me.pose === 11) me.pose = 0; if (!me.drawn && me.crouch && me.pose === 0 && !me.car) { me.pose = 14; } else if (me.pose === 14 && !me.crouch) me.pose = 0;
    // a little help for thumbs: the view leans towards whoever is almost in the middle
    if (free && X.pad() && (me.aim || I.fire > .4 && me.drawn)) { let b = null, bs = .1; for (const o of foes) if (!o.dead) { const d = dist(o, me); if (d > 60) continue; const a = wrap(atan2(o.x - X.cam.position.x, o.z - X.cam.position.z) - C.yaw); if (abs(a) < bs && clear(X.cam.position, X.cam.position.y, o, 1.35)) { bs = abs(a); b = { o, a, d }; } } if (b) { C.yaw += b.a * min(1, dt * (arm.snap > 0 ? 14 : 3.2)); const wantP = atan2(X.cam.position.y - (b.o.crouch ? .9 : 1.25) - gS(b.o.x, b.o.z) + gS(me.x, me.z), hypot(b.o.x - X.cam.position.x, b.o.z - X.cam.position.z)); C.pitch += (wantP - C.pitch) * min(1, dt * (arm.snap > 0 ? 10 : 2)); } } arm.snap = me.aim ? (arm.was ? max(0, (arm.snap || 0) - dt) : .22) : 0; arm.was = me.aim;
    for (let i = loot.length - 1; i >= 0; i--) { const o = loot[i]; o.t -= dt; if (o.t < 0) { loot.splice(i, 1); continue; } if (!me.car && dist(o, me) < 1.5) { give(o.gun, o.n); loot.splice(i, 1); } }
    crowdStep(dt); for (let i = foes.length - 1; i >= 0; i--) { const o = foes[i]; think(o, dt); if (o.dead && (o.bye -= dt) < 0 || o.gone) foes.splice(i, 1); } for (const o of pals) think(o, dt); for (let i = raiders.length - 1; i >= 0; i--) if (stepRaid(raiders[i], dt)) raiders.splice(i, 1);
    police(dt); G.tense = foes.some(o => !o.dead && o.alert) || raiders.some(r => !r.out) ? 2 : foes.some(o => !o.dead) ? 1 : 0; for (const o of [...foes, ...pals]) if (o.word && (o.word.t -= dt) < 0) o.word = null;
  }
  // shooting from the driver's seat picks the nearest threat on its own
  function driveBy() { const g = gun().pellets ? GUNS.pistol : gun(); if (clip() < 1) { reload(); return; } const T = [...foes.filter(o => !o.dead), ...raiders.filter(r => r.hp > 0)].filter(o => dist(o, me) < 48).sort((a, b) => dist(a, me) - dist(b, me)); arm.clip[arm.cur]--; SV.arm.ammo[arm.cur]--; arm.cd = 1 / gun().rate; X.audio.play(gun().snd, .9); const t = T[0], m = [car.x + sin(car.yaw) * .2 + cos(car.yaw) * 1, 1.25, car.z + cos(car.yaw) * .2 - sin(car.yaw) * 1], a = t ? atan2(t.x - m[0], t.z - m[2]) : C.yaw, d = t ? dist(t, me) : 30, s = .02 + d * .0006, y = t ? (1 - m[1]) / max(1, d) : 0, aa = a + (random() - .5) * s * 2, l = hypot(1, y); const q = bullet(me, m[0], m[1], m[2], sin(aa) / l, y / l, cos(aa) / l, { ...g, range: 60 }, foes); flash.position.set(...m); flash.intensity = 50; if (q || t?.raid) { G.mark = 1; G.markT = .12; } noise(); if (clip() < 1) reload(); }

  /* ---------- everyone else with a gun ---------- */
  const team = o => o.team === 'pal' ? foes : [me, ...pals], alive = o => o === me ? me.hp > 0 : !o.dead && !o.hide;
  function alertAll() { let first = true; for (const o of foes) if (!o.alert) { o.alert = true; o.think = random() * .5; o.last = { x: me.x, z: me.z }; o.react = .35 + random() * .5; if (first) { bark(o, 'spot', true); first = false; } } }
  function spots(o, T) { // places to stand: near walls, behind cars, or in the open as a last choice
    const K = KIND[o.kind], L = [], from = o.team === 'pal' && !T ? me : o; for (let i = 0; i < 9; i++) { const a = random() * 6.28, d = 2 + random() * 11; L.push([from.x + cos(a) * d, from.z + sin(a) * d, 0]); } for (const c of [...autos(o.x, o.z, 20)].slice(0, 14)) if (!(c.v > 2)) { const a = atan2(c.x - T.x, c.z - T.z); L.push([c.x + sin(a) * 1.75, c.z + cos(a) * 1.75, 1]); const s = random() < .5 ? 1 : -1; L.push([c.x + sin(a) * 1.6 + cos(a) * 1.3 * s, c.z + cos(a) * 1.6 - sin(a) * 1.3 * s, 1]); }
    let b = null, bs = -1e9; const w = W(), mine = o.team === 'pal' ? pals : foes; for (const [x, z, cv] of L) { const p = { x, z }, dT = hypot(x - T.x, z - T.z), dO = hypot(x - o.x, z - o.z); if (dO > 24 || dT < 2.5 || w.inBld(x, z) || w.inWater?.(x, z)) continue; const q = { x, z }; if (w.push(q, .35) > .12) continue; const l = dO || 1; if (dO > 1 && w.ray(o.x, o.z, (x - o.x) / l, (z - o.z) / l, dO, .9) < dO - .2) continue; let s = -abs(dT - K.want) * .55 - dO * .28 + random() * 2; const low = !clear(p, .75, T, 1.35), high = clear(p, 1.5, T, 1.3); if (low && high) s += 9 * (K.brave ? .4 : 1); else if (high) s += 2.5; else s -= 3; if (cv) s += .5; for (const f of mine) if (f !== o && !f.dead) { const d = hypot((f.to?.x ?? f.x) - x, (f.to?.z ?? f.z) - z); if (d < 3) s -= (3 - d) * 3; } if (K.side || o.sideT > G.t) { const base = atan2(o.x - T.x, o.z - T.z), a = abs(wrap(atan2(x - T.x, z - T.z) - (T === me ? C.yaw : base + PI))); s += min(a, 2.4) * 2.6; } if (o.from && hypot(x - o.from.x, z - o.from.z) < 2.5) s -= 4; if (s > bs) { bs = s; b = { x, z, low: low && high }; } } return b; }
  function think(o, dt) {
    if (o.dead) { o.pt += dt; if (o.team === 'pal' && (o.bye -= dt) < 0) { o.dead = 0; o.hp = o.max; o.pose = 0; } return; } if (o.hide || o.inCar) return; o.pt += dt; const K = KIND[o.kind], g = GUNS[o.gun]; o.flinch = max(0, (o.flinch || 0) - dt); if (o.team === 'pal') o.hp = min(o.max, o.hp + dt * 5);
    // choose who to worry about
    o.look2 = (o.look2 || 0) - dt; if (o.look2 < 0) { o.look2 = .18 + random() * .12; let b = null, bd = 1e9; for (const t of team(o)) { if (!alive(t)) continue; const d = dist(t, o) * (t === me && o.team !== 'pal' ? .8 : 1) + (clear(o, 1.5, t, t.crouch ? 1 : 1.4, t === me && me.car ? car : null) ? 0 : 30); if (d < bd) { bd = d; b = t; } } o.t = b; o.see = !!b && bd < 62 && clear(o, 1.5, b, b.crouch ? 1 : 1.4, b === me && me.car ? car : null); if (o.see) { o.seen = G.t; o.last = { x: b.x, z: b.z }; } }
    if (!o.alert && o.team !== 'pal') { // guards chat and walk about until they notice you
      const d = dist(me, o), a = abs(wrap(atan2(me.x - o.x, me.z - o.z) - o.yaw)); o.sus = clamp((o.sus || 0) + (o.see && me.hp > 0 && (a < 1.1 && d < (me.crouch ? 13 : 26) || d < (me.crouch ? 2 : 5)) ? dt * (d < 9 ? 2.6 : .8) : -dt * .4), 0, 1); if (o.sus >= 1) alertAll(); if (o.sus > .3) o.yaw += wrap(atan2(me.x - o.x, me.z - o.z) - o.yaw) * dt * 4; else { o.idle = (o.idle || random() * 5) - dt; if (o.idle < 0) { o.idle = 3 + random() * 6; o.to = random() < .6 ? { x: o.home.x + (random() - .5) * 7, z: o.home.z + (random() - .5) * 7 } : null; } move(o, o.to, 1.3, dt); } o.pose = o.sus > .3 ? 0 : o.base || 0; return; }
    if (o.team === 'pal' && (!o.t || !foes.some(f => f.alert && !f.dead))) { o.crouch = false; o.pose = 0; const d = dist(o, me); if (d > 3.2 + o.gap) { move(o, me, d > 9 ? 6.8 : 3.4, dt); if (d > 55) { const p = X.free(me.x - sin(C.yaw) * 6, me.z - cos(C.yaw) * 6); o.x = p.x; o.z = p.z; } } else o.am = lerp(o.am || 0, 0, dt * 8); return; }
    const T = o.t; if (!T) { o.am = lerp(o.am || 0, 0, dt * 8); o.pose = 0; return; } o.react = (o.react || 0) - dt;
    if (o.flee) { const a = atan2(o.x - T.x, o.z - T.z); o.crouch = false; o.pose = 3; move(o, { x: o.x + sin(a) * 9, z: o.z + cos(a) * 9 }, 6.4, dt); if (dist(o, me) > 60) { o.dead = 1; o.gone = 1; } return; }
    o.think -= dt; const lost = G.t - (o.seen || 0) > 5; if (o.think < 0 && (o.hold || 0) <= 0) { o.think = 2.4 + random() * 3.2; o.from = o.to; if (!K.side && random() < .22) { o.sideT = G.t + 7; bark(o, 'flank'); } const aim = lost && o.last ? o.last : T; if (lost && random() < .3) bark(o, 'lost'); const s = spots(o, lost && random() < .5 ? { ...aim, crouch: 0 } : T); if (s) { o.to = s; if (s.low && random() < .15) bark(o, 'cover'); } else if (lost && o.last) o.to = { ...o.last, low: false }; }
    const far = o.to ? hypot(o.to.x - o.x, o.to.z - o.z) : 0, going = o.to && far > .6, rush = K.brave && dist(o, T) < 11;
    if (going) { o.crouch = false; move(o, o.to, o.flinch > 0 ? 2 : far > 5 ? 5.4 : 3.8, dt); if (o.stuck > .7) { o.think = -1; o.to = null; o.stuck = 0; } } else { o.am = lerp(o.am || 0, 0, dt * 9); o.stuck = 0; }
    // duck, pop up, shoot a few, duck again
    o.hold = (o.hold || 0) - dt; if (!going && o.to?.low && !rush) { if (o.crouch) { if (o.hold < 0 && (o.rl || 0) <= 0) { o.crouch = false; o.hold = K.peek + random() * .8; } } else if (o.hold < 0 || o.flinch > 0 && random() < dt * 9) { o.crouch = true; o.hold = .8 + random() * 1.3; } } else if (!going) o.crouch = false;
    if (o.rl > 0) { o.rl -= dt; if (o.rl <= 0) o.mag = g.mag; }
    const want = atan2(T.x - o.x, T.z - o.z), up = !o.crouch; if (!going || o.see) o.yaw += wrap(want - o.yaw) * min(1, dt * (going ? 7 : 10)); o.pose = o.crouch ? 11 : going && !o.see ? 0 : 10; const d = dist(o, T); if (o.pose >= 10) o.pt = atan2(1.38 - 1.2, d) * .6;
    // only a few may shoot at you at once, so a crowd is tense and not a wall of bullets
    o.cd = (o.cd || 0) - dt; if (o.see && up && o.react <= 0 && !(o.rl > 0) && d < g.range && abs(wrap(want - o.yaw)) < .3) { if ((o.burst || 0) <= 0 && o.cd <= 0) { const busy = foes.filter(f => f !== o && f.burst > 0 && f.t === me).length; if (o.team === 'pal' || T !== me || busy < 3) { o.burst = g.auto ? 3 + random() * 4 | 0 : g.pellets ? 1 : 2 + random() * 2 | 0; o.shot = 0; o.t0 = G.t; } else o.cd = .3; }
      if (o.burst > 0 && (o.shot -= dt) <= 0) { o.shot = 1 / (g.rate * (g.auto ? .8 : .62)); o.burst--; if (!o.burst) o.cd = .55 + random() * .9; enemyShot(o, T, g, d); o.mag = (o.mag ?? g.mag) - 1; if (o.mag <= 0) { o.rl = g.reload + .5; o.burst = 0; bark(o, 'reload'); if (o.to?.low) { o.crouch = true; o.hold = o.rl; } } } } else if (!o.see) o.burst = 0;
  }
  function enemyShot(o, T, g, d) { if (o.kind === 'cop' && G.heat < 2 && T === me) return; const K = KIND[o.kind], m = muzzle(o), v = T === me ? me.car ? hypot(car.vx, car.vz) : me.sp : 0, err = (.03 + g.spread * 1.2 + v * .0065 + (T.crouch ? .008 : 0) + (o.flinch > 0 ? .06 : 0) + (o.team === 'pal' ? .02 : .012)) / K.aim * (SV.easy ? 1.6 : 1); X.audio.play(g.snd, vol(o) * .75); flash.position.set(...m); flash.intensity = max(flash.intensity, 30); const n = g.pellets ? 5 : 1; for (let i = 0; i < n; i++) { const lead = d / 300, tx = T.x + (T === me && me.car ? car.vx * lead : 0) - m[0], tz = T.z + (T === me && me.car ? car.vz * lead : 0) - m[2], ty = (T.crouch ? .85 : 1.2) - m[1], a = random() * 6.28, r = Math.sqrt(random()) * err * d * (n > 1 ? 1.5 : 1), l0 = hypot(tx, tz) || 1, X2 = tx - tz / l0 * cos(a) * r, Z2 = tz + tx / l0 * cos(a) * r, Y2 = ty + sin(a) * r * .8, l = hypot(X2, Y2, Z2) || 1; const hit = bullet(o, m[0], m[1], m[2], X2 / l, Y2 / l, Z2 / l, g, o.team === 'pal' ? foes : T === me && me.car ? [] : [me, ...pals], g.dmg * (o.team === 'pal' ? .7 : n > 1 ? .7 : .42)); if (T === me && me.car && !hit) { const c = hypot(cos(a) * r, 0) < 1.1; if (c && random() < .5) { G.carHp = max(0, (G.carHp ?? 100) - g.dmg * .14); hitMe(g.dmg * .16, o); if (random() < .3) X.audio.play('ping', 1); } } else if (T === me && !hit && random() < .35) X.audio.play('zip', .7); if (hit && o.team === 'pal' && hit.o.dead) bark(o, 'ally', true); } }
  function move(o, t, v, dt) { if (!t) { o.am = lerp(o.am || 0, 0, dt * 8); return; } let dx = t.x - o.x, dz = t.z - o.z; const l = hypot(dx, dz); if (l < .35) { o.am = lerp(o.am || 0, 0, dt * 8); return; } dx /= l; dz /= l; o.vs = lerp(o.vs || 0, min(v, l * 3 + .8), dt * 8); if (o.av > 0) { o.av -= dt; const s = o.avs; [dx, dz] = [dx * .35 - dz * s, dz * .35 + dx * s]; } const p = { x: o.x + dx * o.vs * dt, z: o.z + dz * o.vs * dt }, ox = o.x, oz = o.z; W().push(p, .3); X.solid(p, .3); o.x = p.x; o.z = p.z; const got = hypot(o.x - ox, o.z - oz) / max(dt, 1e-3); if (got < o.vs * .35) { o.stuck = (o.stuck || 0) + dt; if (o.stuck > .2 && !(o.av > 0)) { o.av = .55; o.avs = random() < .5 ? 1 : -1; } } else o.stuck = max(0, (o.stuck || 0) - dt); if (got > .4) o.yaw += wrap(atan2(dx, dz) - o.yaw) * min(1, dt * 9); o.ph = (o.ph || 0) + dt * got * (got > 4.4 ? 2.1 : 2.75); o.am = lerp(o.am || 0, got > 4.4 ? 1.2 : got * .27, dt * 9); }
  function crowdStep(dt) { for (const p of X.peds) { if (p.dead) { p.pt += dt; continue; } if (p.scare > 0) { p.scare -= dt; const a = atan2(p.x - p.fx, p.z - p.fz) + sin(p.pt) * .4; p.pose = 0; move(p, { x: p.x + sin(a) * 6, z: p.z + cos(a) * 6 }, 5.6, dt); if (p.scare <= 0) p.back = true; } } }

  /* ---------- cars that chase you ---------- */
  function raider(k, at, o = {}) { const r = { raid: 1, k, x: at.x, z: at.z, yaw: at.yaw || 0, v: 0, vx: 0, vz: 0, hp: o.hp || 110, max: o.hp || 110, crew: o.crew || ['goon', 'goon'], cop: o.cop, paint: o.paint || '#1c1f24', spin: 0, st: 0, path: null, pT: 0, sh: 1 + random(), looks: o.look }; raiders.push(r); return r; }
  function behind(d = 90) { for (let i = 0; i < 24; i++) { const a = C.yaw + PI + (random() - .5) * (i < 12 ? 2 : 5), D2 = d + random() * 40, k = X.kerb(me.x + sin(a) * D2, me.z + cos(a) * D2); if (dist(k, me) > d * .6 && !raiders.some(r => dist(r, k) < 9)) return k; } return X.kerb(me.x, me.z + d); }
  function dent(r, n, by) { if (r.hp <= 0) return; r.hp -= n; if (r.hp <= 0) { r.fuse = 1.1; X.audio.play('bump', 1); } }
  function stepRaid(r, dt) {
    const d = dist(r, me); if (r.hp <= 0) { r.v *= exp(-dt * 2); r.x += sin(r.yaw) * r.v * dt; r.z += cos(r.yaw) * r.v * dt; r.yaw += (r.spinout ??= random() - .5) * r.v * dt * .12; if (random() < dt * 30) puff(r.x, 1.2, r.z, 2, random() < .4 ? FIRE : SMOKE, 1.6, 1.2, -2); if (r.fuse > 0 && (r.fuse -= dt) <= 0) { boom(r.x, r.z); r.paint = '#17181a'; if (d < 5) hitMe(45, r); for (const o of foes) if (dist(o, r) < 6) hurt(o, 90, me); r.end = 12; if (r.cop) heat(1); } return r.end && (r.end -= dt) < 0; }
    if (r.out) { r.v *= exp(-dt * 5); r.x += sin(r.yaw) * r.v * dt; r.z += cos(r.yaw) * r.v * dt; return d > 160 || r.out && !r.men.some(m => !m.dead) && (r.end = (r.end || 20) - dt) < 0; }
    if (r.quit) { return d > 90; } r.pT -= dt; const dirx = me.x - r.x, dirz = me.z - r.z, line = d < 34 && W().ray(r.x, r.z, dirx / (d || 1), dirz / (d || 1), d, .8) > d - 1;
    if (!line && (r.pT < 0 || !r.path)) { r.pT = 1.8 + random(); r.path = X.route(r.x, r.z, me.x, me.z); r.s = 0; } let tx = me.x, tz = me.z; if (!line && r.path) { const A = X.along; let bd = 1e9; for (let s = max(0, r.s - 6); s < min(r.path.len, r.s + 40); s += 3) { const q = A(r.path, s), e = hypot(q[0] - r.x, q[1] - r.z); if (e < bd) { bd = e; r.s = s; } } const q = A(r.path, min(r.path.len, r.s + 7 + r.v * .5)); tx = q[0] - q[3] * 1.6; tz = q[1] + q[2] * 1.6; }
    const pv = me.car ? hypot(car.vx, car.vz) : 0, stopAt = !me.car || pv < 2.5, e = wrap(atan2(tx - r.x, tz - r.z) - r.yaw), turn = abs(e); let lim = clamp(24 - turn * 15, 5, 24); if (d < 45) lim = min(lim, r.cop && G.heat < 2 ? (d < 9 ? pv * .8 : pv + 6) : pv + (d < 12 ? 3.5 : 7)); if (stopAt && d < 17) lim = 0; r.v += clamp(lim - r.v, -13 * dt, 8.5 * dt); r.st = lerp(r.st, clamp(e * 1.4, -.6, .6), dt * 7); r.yaw += clamp(e, -1, 1) * min(r.v * .24, 2) * dt * 1.6; r.x += sin(r.yaw) * r.v * dt; r.z += cos(r.yaw) * r.v * dt; r.spin += r.v * dt / .33; r.vx = sin(r.yaw) * r.v; r.vz = cos(r.yaw) * r.v; r.brk = lim < r.v - 1;
    let bump = 0; for (const k of [-1.3, 1.3]) { const p = { x: r.x + sin(r.yaw) * k, z: r.z + cos(r.yaw) * k }, X0 = p.x, Z0 = p.z; W().push(p, .9, 0, true); r.x += p.x - X0; r.z += p.z - Z0; bump += hypot(p.x - X0, p.z - Z0); } if (bump > .04) { r.v *= exp(-dt * 6); r.jam = (r.jam || 0) + dt; } else r.jam = max(0, (r.jam || 0) - dt * .5); if (r.v < 1 && !stopAt) r.jam += dt; if (r.jam > 2.2) { r.jam = 0; const q = r.path && X.along(r.path, min(r.path.len, r.s + 9)); if (q && d > 24) { r.x = q[0]; r.z = q[1]; r.yaw = atan2(q[2], q[3]); } else r.yaw += PI * .6; } for (const o of raiders) if (o !== r && dist(o, r) < 3.6) { const l = dist(o, r) || 1; r.x += (r.x - o.x) / l * dt * 5; r.z += (r.z - o.z) / l * dt * 5; }
    // trading paint
    if (me.car && d < 3.4 && G.t > (r.hitT || 0)) { const rv = hypot(car.vx - r.vx, car.vz - r.vz); if (rv > 2.5) { r.hitT = G.t + .6; const nx = (car.x - r.x) / (d || 1), nz = (car.z - r.z) / (d || 1); car.vx += nx * rv * .35; car.vz += nz * rv * .35; r.v *= .6; r.x -= nx * .5; r.z -= nz * .5; dent(r, rv * 4.2, me); X.audio.play('bump', min(1, rv / 12)); G.shake = max(G.shake, min(1, rv / 14)); X.rumble(.7, 160); if (!(r.cop && G.heat < 2)) hitMe(min(14, rv * .7), r); } }
    if (!me.car && d < 2.1 && r.v > 5 && !(r.cop && G.heat < 2) && G.t > (r.hitT || 0)) { r.hitT = G.t + 1; hitMe(34, r); me.x += sin(r.yaw) * 1.5; me.z += cos(r.yaw) * 1.5; }
    if (stopAt && d < 20 && r.v < 2) { r.out = true; r.men = r.crew.map((k, i) => { const s = i % 2 ? -1 : 1, o = foe(k, r.x + cos(r.yaw) * 1.7 * s - sin(r.yaw) * (i > 1 ? 1.4 : 0), r.z - sin(r.yaw) * 1.7 * s, r.looks); o.alert = true; o.react = .5 + random() * .5; o.last = { x: me.x, z: me.z }; return o; }); X.audio.play('door'); return; }
    r.sh -= dt; if (r.sh < 0 && !(r.cop && G.heat < 2) && d < 38 && me.hp > 0 && r.crew.length > 1) { if (!r.n) r.n = 3; r.n--; r.sh = r.n ? .16 : 1.3 + random() * 1.4; const o = { x: r.x + cos(r.yaw), z: r.z - sin(r.yaw), yaw: atan2(me.x - r.x, me.z - r.z), kind: 'goon', y: -.15 }; if (clear(o, 1.25, me, 1.2, me.car ? car : r)) enemyShot(o, me, GUNS.smg, d); }
  }

  /* ---------- police: they come if you hurt people, and give up if they lose you ---------- */
  function police(dt) { if (G.heat <= 0) { G.saidHeat = false; return; } const cops = raiders.filter(r => r.cop && r.hp > 0), men = foes.filter(f => f.kind === 'cop' && !f.dead), n = min(3, G.heat); G.copT = (G.copT || 0) - dt; if (cops.filter(r => !r.out || r.men.some(m => !m.dead)).length < n && G.copT < 0) { G.copT = 7; const k = behind(110); raider('sedan', k, { cop: 1, crew: G.heat > 2 ? ['cop', 'cop', 'cop'] : ['cop', 'cop'], paint: '#e6e6e2', hp: 130, look: { parts: ['cap', 'hair', 'vest'], top: '#1b2230', bot: '#1b2230' } }); X.audio.play('siren'); } const seen = cops.some(r => dist(r, me) < 55) || men.some(m => m.see); heatT = seen ? 0 : heatT + dt; if (seen && G.t > (G.sirT || 0)) { G.sirT = G.t + 3.4; if (cops.some(r => !r.out)) X.audio.play('siren'); } if (heatT > 16) calm(); }
  function calm(quiet) { if (G.heat > 0 && !quiet) X.toast('You lost the police. Nice', 3); G.heat = 0; heatT = 0; G.saidHeat = false; for (const r of raiders) if (r.cop) r.quit = true; for (const f of foes) if (f.kind === 'cop') f.flee = true; }

  /* ---------- setting up a scene ---------- */
  const COATS = ['#28302c', '#1f1f24', '#4a2a2a', '#2f3a52', '#3b3b42', '#5b4a35'], CREW = [['cap', 'hair', 'hood'], ['hair', 'beard'], ['hair', 'hood', 'beard'], ['hair', 'hood', 'glasses'], ['cap', 'hair', 'vest'], ['beard', 'hood']];
  function foe(kind, x, z, look, o = {}) { const p = X.free(x, z), K = KIND[kind], q = { kind, x: p.x, z: p.z, home: p, yaw: random() * 6.28, hp: K.hp, max: K.hp, gun: o.gun || K.gun, look: X.look({ parts: pick(CREW), top: pick(COATS), bot: '#1f1f24', wide: kind === 'rusher' || kind === 'boss' ? 1.18 : 1, tall: kind === 'boss' ? 1.08 : 1, ...look }), pose: 0, pt: random() * 9, ph: 0, am: 0, think: random(), vp: random(), ...o }; q.grip = 2 ** GUNS[q.gun].part; foes.push(q); return q; }
  function pal(a, gun = 'smg') { Object.assign(a, { team: 'pal', kind: 'goon', gun, hp: 130, max: 130, think: 0, gap: pals.length * 1.1, vp: a.vp ?? random(), dead: 0, grip: 2 ** GUNS[gun].part, follow: false }); if (!pals.includes(a)) pals.push(a); return a; }
  function clearAll() { foes.length = 0; pals.length = 0; raiders.length = 0; loot.length = 0; G.heat = 0; heatT = 0; G.carHp = 100; }
  function revive() { me.hp = 100; me.hurt = 9; me.pose = 0; G.dead = null; me.crouch = false; arm.rl = 0; }
  const smoke = (x, y, z, big) => { for (let i = 0; i < (big ? 3 : 1); i++) if (fxp.length < N) fxp.push({ x, y, z, vx: (random() - .5) * .5, vy: .25 + random() * .3, vz: (random() - .5) * .5, l: 1 + random() * .8, g: -.25, c: [.78, .8, .82] }); };
  const sparks = (x, y, z, n, v) => { puff(x, y, z, n, FIRE, min(6, v * .45), .35, 9); puff(x, y, z, n >> 1, SMOKE, 1.4, .8, -1); };
  const dust = (x, y, z) => puff(x, y, z, 2, [.7, .7, .72], 1.1, .7, -1.2);
  return { flash, sparks, dust, smoke, arm, gun, clip, fire, reload, give, swap, step, draw, foe, pal, foes, pals, raiders, raider, behind, loot, clearAll, revive, alertAll, heat, calm, boom, hurt, panic, KIND };
}
