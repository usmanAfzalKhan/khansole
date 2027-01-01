// Small things that happen in the neighbourhood: a house you should not hit, and two people in the GO tunnel who thought they were alone.
const { hypot, atan2, sin, cos, max, min, random } = Math;
const edgeD = (p, x, z) => { let b = 1e9; for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length], dx = c[0] - a[0], dz = c[1] - a[1], t = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); b = min(b, hypot(a[0] + dx * t - x, a[1] + dz * t - z)); } return b; };
// where somebody stands in front of a house: the middle of its front wall, a little outside
export function frontOf(b, out = 1.3) { const a = b.p[b.fr], c = b.p[(b.fr + 1) % b.p.length]; return { x: (a[0] + c[0]) / 2 + b.nx * out, z: (a[1] + c[1]) / 2 + b.nz * out, yaw: atan2(b.nx, b.nz) }; }
export const houseBy = (W, x, z, ok = () => true) => { let q = null, d0 = 1e9; for (const b of W.blds) if (b.k === 0 && b.fr >= 0 && ok(b)) { const d = hypot(b.p[0][0] - x, b.p[0][1] - z); if (d < d0) { d0 = d; q = b; } } return q; };
export function makeHood({ G, me, W, fight, spots, radio, look, at, YAW, busy, audio, SV, rumble }) {
  let house, hits = 0, cd0 = 0, wait = 0, man = null, lastHit = 0, duo = null, said = 0, off = 0, cdS = 0;
  const WARN = ['Hey! Who the fuck is hitting my house?', 'I can SEE you! I have a doorbell camera, bro! Touch it one more time!'];
  function step(dt) {
    // the house: hit it three times and the owner opens the door
    const cd = fight.arm.cd, swung = cd > cd0 + .05; cd0 = cd; wait = max(0, wait - dt); if (lastHit > 0 && (lastHit -= dt) <= 0) hits = 0;
    if (man && (man.dead || hypot(man.x - me.x, man.z - me.z) > 110)) { man = null; wait = 120; }
    if (swung && !man && !wait && !me.car && !G.room && !busy()) {
      house ??= houseBy(W(), 100, 424); const gun = !(fight.gun?.().melee), a = fight.arm, d = edgeD(house.p, me.x, me.z);
      if (d < (gun ? 14 : 2.6)) { hits++; lastHit = 40; if (hits < 3) radio('Homeowner', WARN[hits - 1]); else { hits = 0; const f = frontOf(house, 1.6); radio('Homeowner', 'That\'s IT! I just finished PAYING for this house!'); man = fight.foe('shooter', f.x, f.z, { parts: ['beard', 'hair'], top: '#e8e4da', bot: '#4a5a78', hair: '#2a211c', sk: 3, wide: 1.2, fem: false }, { gun: 'shotgun', name: 'Homeowner' }); Object.assign(man, { x: f.x, z: f.z, yaw: f.yaw, alert: true, react: .9, last: { x: me.x, z: me.z } }); } }
    }
    // the right-hand tunnel, on the stairs to the middle platform, every day from two to four in the afternoon
    const t = G.room?.tun === 1, open = G.hour >= 14 && G.hour < 16; if (!open) off = 0; cdS = max(0, cdS - dt);
    if (!t) { duo = null; return; }
    if (!duo) { duo = []; said = 0; if (open && !off) { const n = 9, u = 10.1 + (n - .5) * .3, A = at(u, 10.78), B = at(u, 11.1), y = atan2(B[0] - A[0], B[1] - A[1]), h = n * .175; duo = [{ name: 'Tunnel guy', x: A[0], z: A[1], y: h, hug: y, yaw: y, hp: 31, pose: 31, look: look({ parts: ['hair', 'hood'], top: '#1b1c20', bot: '#22242a', hair: '#17110d', sk: 2, fem: false, tall: 1.04, wide: 1 }), pt: 0 }, { name: 'Tunnel girl', x: B[0], z: B[1], y: h, hug: y + Math.PI, yaw: y + Math.PI, hp: 32, pose: 32, look: look({ parts: ['long', 'jacket'], top: '#8d2f45', bot: '#22242a', hair: '#2a1a12', sk: 2, fem: true, tall: .98, wide: .95 }), pt: 2 }]; for (const [i, p] of duo.entries()) { p.uv = [u, i ? 11.1 : 10.78]; spots.folk.push(p); } } }
    if (duo.some(p => p.run)) for (const p of duo) if (p.run && !p.dead) { // down the stairs, along the tunnel, gone
      const [u, v] = p.uv, q = u > 9 ? [8.2, 11.2] : [8, 26], dx = q[0] - u, dz = q[1] - v, l = hypot(dx, dz) || 1, k = p.run * dt; if (l < .3 && q[1] > 20) { spots.folk.splice(spots.folk.indexOf(p), 1); p.run = 0; p.gone = 1; continue; } u > 9 || l > .2 ? (p.uv[0] += dx / l * min(k, l), p.uv[1] += dz / l * min(k, l)) : 0; const w = at(...p.uv); if (hypot(w[0] - p.x, w[1] - p.z) > 1e-4) p.yaw = atan2(w[0] - p.x, w[1] - p.z); p.x = w[0]; p.z = w[1]; p.y = max(0, Math.ceil((p.uv[0] - 10.1) / .3) * .175); p.pose = 0; p.am = min(1, p.run * .22); p.ph = (p.ph || 0) + k * 2.6; }
    for (const p of duo) if (p.word && (p.word.t -= dt) < 0) p.word = null;
  }
  const alive = () => duo?.length && duo.every(p => !p.dead && !p.run && !p.gone);
  // what you can say to them
  function near() { if (!alive() || busy()) return null; const [a] = duo; return hypot(a.x - me.x, a.z - me.z) < 2.6 ? { o: { duo: 1 }, t: 'Say something to them', x: a.x, z: a.z } : null; }
  async function talk(say) { if (!alive()) return; const [a, b] = duo, turn = v => { for (const p of duo) { p.pose = v ? 0 : p.hp; p.yaw = v ? atan2(me.x - p.x, me.z - p.z) : p.hug; } }; turn(1); said++;
    const c = await say('Tunnel guy', said > 1 ? 'Bro. AGAIN? Do you live in here?' : 'Bro! BRO! Occupied!', ['{{Fuck off, both of you~Get lost, both of you}}', 'My bad. Carry on', 'Hey. What\'s her name?']); if (!alive()) return;
    if (c === 0) { off = 1; await say('Tunnel girl', 'Okay! Okay! We\'re going! God. It was the only warm place in Brampton.'); await say('Tunnel guy', 'We\'re waiting for the NEXT one. Walk faster.'); a.run = 2.4; b.run = 2.5; return; }
    if (c === 1) await say('Tunnel guy', 'Respect. You\'re a real one. Cough if somebody\'s dad comes down.'); else { await say('Tunnel girl', 'It\'s \'no\'. First name no, last name thank you.'); await say('Tunnel guy', 'She\'s HOLDING me, bro. You can see her holding me.'); } if (alive()) turn(0); }
  // guns are put away in every other room. Down here they work, and they end the afternoon for everybody
  function shot() { if (cdS > 0 || busy()) return; const g = fight.gun(), k = fight.arm.cur; cdS = max(.16, 1 / (g.rate || 3)); me.yaw = YAW(); me.pose = 13; me.pt = 0; if (g.melee) audio.play('whiff'); else { const n = SV.arm.ammo[k] || 0; if (n < 1) { audio.play('empty'); return; } SV.arm.ammo[k]--; audio.play(g.snd, 1); rumble(.5, 70); G.shake = max(G.shake || 0, .05); }
    if (!duo?.length) return; const live = duo.filter(p => !p.dead && !p.gone), f = [sin(me.yaw), cos(me.yaw)], hit = live.map(p => { const dx = p.x - me.x, dz = p.z - me.z, d = hypot(dx, dz) || 1; return { p, d, a: (dx * f[0] + dz * f[1]) / d, o: Math.abs(dx * f[1] - dz * f[0]) }; }).filter(h => h.a > 0 && h.o < (g.melee ? .8 : .42) && h.d < (g.melee ? 1.9 : 45)).sort((x, y) => x.d - y.d)[0];
    for (const p of live) p.word = null; off = 1; const drop = p => { p.dead = 1; p.run = 0; p.pose = 12; p.pt = 0; p.word = null; }; if (!hit) { if (!g.melee) for (const p of live) p.run = 5.4; return; }
    drop(hit.p); audio.play('punch'); audio.play('ouch'); const o = live.find(p => p !== hit.p); if (o) { if (hit.d < 3 && !g.melee && hypot(o.x - hit.p.x, o.z - hit.p.z) < .8 && random() < .5) drop(o); else { o.run = 5.6; radio('Tunnel ' + (o.look.fem || o === duo[1] ? 'girl' : 'guy'), o === duo[1] ? 'Oh my God! Oh my GOD! Somebody help!' : 'Yo! YO! What the hell, man!'); } } fight.heat(1); }
  return { step, near, talk, shot, voiceAt: w => w === 'Homeowner' && house ? frontOf(house, .3) : null, get house() { return house; }, get man() { return man; } };
}
