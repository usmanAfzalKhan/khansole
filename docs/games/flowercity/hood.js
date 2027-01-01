// Small things that happen in the neighbourhood: a house you should not hit, and two people in the GO tunnel who thought they were alone.
const { hypot, atan2, sin, cos, max, min, random } = Math;
const edgeD = (p, x, z) => { let b = 1e9; for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length], dx = c[0] - a[0], dz = c[1] - a[1], t = max(0, min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); b = min(b, hypot(a[0] + dx * t - x, a[1] + dz * t - z)); } return b; };
// where somebody stands in front of a house: the middle of its front wall, a little outside
export function frontOf(b, out = 1.3) { const a = b.p[b.fr], c = b.p[(b.fr + 1) % b.p.length]; return { x: (a[0] + c[0]) / 2 + b.nx * out, z: (a[1] + c[1]) / 2 + b.nz * out, yaw: atan2(b.nx, b.nz) }; }
export const houseBy = (W, x, z, ok = () => true) => { let q = null, d0 = 1e9; for (const b of W.blds) if (b.k === 0 && b.fr >= 0 && ok(b)) { const d = hypot(b.p[0][0] - x, b.p[0][1] - z); if (d < d0) { d0 = d; q = b; } } return q; };
export function makeHood({ G, me, W, fight, spots, radio, look, at, YAW, busy }) {
  let house, hits = 0, cd0 = 0, wait = 0, man = null, lastHit = 0, duo = null, said = 0;
  const WARN = ['Hey! Who the fuck is hitting my house?', 'I can SEE you! I have a doorbell camera, bro! Touch it one more time!'];
  function step(dt) {
    // the house: hit it three times and the owner opens the door
    const cd = fight.arm.cd, swung = cd > cd0 + .05; cd0 = cd; wait = max(0, wait - dt); if (lastHit > 0 && (lastHit -= dt) <= 0) hits = 0;
    if (man && (man.dead || hypot(man.x - me.x, man.z - me.z) > 110)) { man = null; wait = 120; }
    if (swung && !man && !wait && !me.car && !G.room && !busy()) {
      house ??= houseBy(W(), 100, 424); const gun = !(fight.gun?.().melee), a = fight.arm, d = edgeD(house.p, me.x, me.z);
      if (d < (gun ? 14 : 2.6)) { hits++; lastHit = 40; if (hits < 3) radio('Homeowner', WARN[hits - 1]); else { hits = 0; const f = frontOf(house, 1.6); radio('Homeowner', 'That\'s IT! I just finished PAYING for this house!'); man = fight.foe('shooter', f.x, f.z, { parts: ['beard', 'hair'], top: '#e8e4da', bot: '#4a5a78', hair: '#2a211c', sk: 3, wide: 1.2, fem: false }, { gun: 'shotgun', name: 'Homeowner' }); Object.assign(man, { x: f.x, z: f.z, yaw: f.yaw, alert: true, react: .9, last: { x: me.x, z: me.z } }); } }
    }
    // the tunnel, in the evening
    const t = G.room?.tun === 1, late = G.hour > 18.5 || G.hour < 4.5;
    if (!t) { duo = null; return; }
    if (!duo) { duo = []; said = 0; if (late) { const A = at(6.75, 13.2), B = at(6.75, 13.58), y = atan2(B[0] - A[0], B[1] - A[1]); duo = [{ name: 'Tunnel guy', x: A[0], z: A[1], yaw: y, pose: 27, hug: y, look: look({ parts: ['hair', 'hood'], top: '#1b1c20', bot: '#22242a', hair: '#17110d', sk: 2, fem: false, tall: 1.05 }), pt: 0 }, { name: 'Tunnel girl', x: B[0], z: B[1], yaw: y + Math.PI, hug: y + Math.PI, pose: 27, look: look({ parts: ['long', 'jacket'], top: '#8d2f45', bot: '#22242a', hair: '#2a1a12', sk: 2, fem: true }), pt: 2 }]; spots.folk.push(...duo); } }
    if (said > 1 && (said -= dt) <= 1) for (const p of duo) { p.pose = 27; p.yaw = p.hug; } // and back to it
    if (duo.length && !said) { const [a, b] = duo; if (hypot(a.x - me.x, a.z - me.z) < 3.4) { said = 14; for (const p of duo) { p.pose = 0; p.yaw = atan2(me.x - p.x, me.z - p.z); } radio('Tunnel guy', 'Bro! BRO! Occupied!'); radio('Tunnel girl', 'We\'re waiting for the train!'); radio('You', 'The train is upstairs.'); radio('Tunnel guy', 'We\'re waiting for the NEXT one. Walk faster.'); } }
  }
  return { step, voiceAt: w => w === 'Homeowner' && house ? frontOf(house, .3) : null, get house() { return house; }, get man() { return man; } };
}
