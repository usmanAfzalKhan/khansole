// Park regulars: uncles playing cards in the shade shelters from morning to evening, and aunties dancing on the grass.
// Scenery like the kids: nothing in the game can hurt them, and they leave when there is trouble.
import * as THREE from 'three';
import { merge, piece } from './world.js';
import { mask, hex, SKIN } from './people.js';
const { sin, cos, atan2, hypot, PI, random, min, max } = Math, pick = a => a[random() * a.length | 0];
const CARDS = ['Who dealt this? A criminal dealt this.', 'I have been here since seven. My wife thinks I am at the bank.', 'You are holding the cards like a phone, Balbir.', 'One more hand. That is what we said at noon.', 'He is cheating. He has always been cheating. Since 1974.', 'In my day this whole street was corn. Now play.', 'Do not look at my cards. Look at your own problems.', 'Gas is a dollar seventy and he bids four spades.', 'My grandson says there is an app for this. I said there is a bench for this.', 'Shh. He is thinking. This can take until Diwali.'];
const DANCE = ['Shoulders! Use the shoulders!', 'Left! The OTHER left, Pinky!', 'My doctor said ten thousand steps. This is ten thousand steps.', 'Louder! The uncles can still hear themselves!', 'And clap! And turn! Do not fall!', 'You! Skinny one! Come and dance!', 'This is cardio. The samosa after is also cardio.'];
export function makePark({ G, me, car, scene, audio, voice, W }) {
  const uncles = [], aunties = [], T = { look: 0, say: 5 }; let spot = null, floorAt = null, vol = 0;
  // the speaker: a tall black party speaker with two cones
  const P = [], box = (w, h, d, x, y, z, c, e = 0) => P.push(piece(new THREE.BoxGeometry(w, h, d).translate(x, y, z), c, e)), cone = (r, y, c, z = .2) => P.push(piece(new THREE.CylinderGeometry(r, r, .03, 18).rotateX(PI / 2).translate(0, y, z), c));
  box(.46, 1.02, .38, 0, .55, 0, '#17181a'); box(.5, .06, .42, 0, .03, 0, '#26282b'); box(.2, .05, .05, 0, 1.12, 0, '#4a4d52'); cone(.18, .34, '#33363a'); cone(.09, .34, '#8b8f95', .22); cone(.15, .76, '#33363a'); cone(.07, .76, '#c2392b', .22);
  const geo = merge(P); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.aC.array), 4)); geo.deleteAttribute('aC'); { const c = geo.attributes.color; for (let i = 0; i < c.count; i++) c.setW(i, 1); }
  const spk = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })); spk.frustumCulled = false; spk.castShadow = true; spk.visible = false; scene.add(spk);
  const skin = () => SKIN[1 + random() * 3 | 0], GREY = ['#d8d5cc', '#a9a59b', '#efece4'].map(hex), WRAP = ['#c43d2e', '#1f4a7a', '#e08a1e', '#23262b', '#2c6b4f', '#e9e4d6'].map(hex);
  const uncle = i => { const t = random() < .5; return { skin: random() < .15 ? SKIN[random() < .5 ? 0 : 5] : skin(), top: hex(pick(['#8a8472', '#e0dcd0', '#4a5568', '#6b4a3a', '#3f5145', '#9fb0b8'])), bot: hex(pick(['#26303f', '#4a4238', '#1f1f24', '#6b6555'])), hair: t ? pick(WRAP) : pick(GREY), wide: 1.02 + random() * .22, tall: .96 + random() * .06, mask: mask(...(t ? ['turban'] : random() < .3 ? ['cap', 'hair'] : ['hair']), ...(t || random() < .5 ? ['beard'] : []), ...(random() < .5 ? ['glasses'] : []), ...(random() < .6 ? ['vest'] : []), ...(random() < .5 ? ['kameez'] : [])) }; };
  const auntie = () => ({ fem: true, skin: skin(), top: hex(pick(['#c2255c', '#e8590c', '#7048a8', '#0b7285', '#e0a52c', '#2b8a3e', '#a61e4d'])), bot: hex(pick(['#f0c14b', '#e9e4d6', '#5a2a6a', '#1d4a5a', '#8c1d3a'])), hair: hex('#17120f'), wide: 1.0 + random() * .18, tall: .9 + random() * .07, mask: mask(...(random() < .6 ? ['hair', 'bun'] : ['long']), 'kameez', ...(random() < .35 ? ['glasses'] : [])) });
  const trouble = () => G.heat || G.tense || me.hp <= 0, d2 = o => hypot(o.x - me.x, o.z - me.z);
  const at = (s, x, z) => ({ x: s.x + cos(s.yaw) * x + sin(s.yaw) * z, z: s.z - sin(s.yaw) * x + cos(s.yaw) * z });
  // open grass near a shelter, clear of roads, houses, water and sand
  function clearing(s) { const w = W(); for (let r = 11; r < 34; r += 3) for (let i = 0; i < 12; i++) { const a = i / 6 * PI + s.x, o = { x: s.x + sin(a) * r, z: s.z + cos(a) * r }; if ([[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].every(([u, v]) => { const x = o.x + u, z = o.z + v, q = { x, z }; return w.offRoad(x, z, 3) && !w.inBld(x, z) && !w.inArea(x, z, e => e.k === 4 || e.k === 3 || e.k === 6) && w.push(q, .6) < .01; })) return o; } return null; }
  function step(dt) {
    const w = W();
    if ((T.look -= dt) < 0) {
      T.look = 1; let b = null, bd = 100; for (const s of w.shade) { const d = d2(s); if (d < bd) { bd = d; b = s; } }
      const open = G.hour > 7 && G.hour < 20.8, tr = trouble() && !G.party;
      if (b !== spot || !open || tr) { if (b !== spot || !open || bd > 22) { uncles.length = 0; spot = null; } }
      if (b && open && !tr && !spot) { spot = b; for (const [x, z, y, ps] of [[-.42, -.8, 0, 22], [.42, -.8, 0, 22], [-.42, .8, PI, 22], [.42, .8, PI, 22], [1.75, .5, -PI / 2, 1], [-1.8, -.4, PI / 2, 5]]) { if (ps !== 22 && random() < .35) continue; const p = at(b, x, z); uncles.push({ ...p, yaw: b.yaw + y, look: uncle(), pose: ps, pt: random() * 20, ph: 0, am: 0 }); } }
      const jam = G.party ? G.party.s : b && b.dance && open && !tr && (G.hour < 12 || G.hour > 16) ? b : null;
      if (jam !== floorAt) { aunties.length = 0; floorAt = null; if (jam) { const c = jam.clear ??= clearing(jam) || 0; if (c) { floorAt = jam; const y = atan2(me.x - c.x, me.z - c.z); jam.fy ??= y; for (let i = 0; i < 6; i++) { const u = (i % 3 - 1) * 1.7 + (i > 2 ? .5 : 0), v = i > 2 ? 1.5 : 0, p = { x: c.x + cos(jam.fy) * u - sin(jam.fy) * v, z: c.z - sin(jam.fy) * u - cos(jam.fy) * v }; aunties.push({ ...p, hx: p.x, hz: p.z, yaw: jam.fy, look: auntie(), pose: 21, pt: 0, ph: 0, am: 0 }); } } } }
    }
    const on = floorAt && !(G.party && !G.party.on), c = floorAt?.clear;
    for (const u of uncles) u.pt += dt;
    for (const a of aunties) { a.pt += dt; const cd = me.car ? hypot(car.x - a.x, car.z - a.z) : 99; let tx = a.hx, tz = a.hz, v = 1.4; if (cd < 7) { const d = max(.1, cd); tx = a.x + (a.x - car.x) / d * 4; tz = a.z + (a.z - car.z) / d * 4; v = 5; } const dx = tx - a.x, dz = tz - a.z, d = hypot(dx, dz); if (d > .25) { const o = { x: a.x + dx / d * min(d, v * dt), z: a.z + dz / d * min(d, v * dt) }; w.push(o, .3); a.x = o.x; a.z = o.z; a.yaw = atan2(dx, dz); a.pose = 0; a.am = min(1.2, v / 2.4); a.ph += dt * v * 4; } else { a.am = 0; a.pose = on ? 21 : a === aunties[1] ? 1 : 0; a.yaw = on ? floorAt.fy : atan2(me.x - a.x, me.z - a.z); } }
    if (c) { const q = { x: c.x + sin(floorAt.fy) * 2.6, z: c.z + cos(floorAt.fy) * 2.6 }; spk.position.set(q.x, 0, q.z); spk.rotation.set(G.party?.broke ? -1.35 : 0, floorAt.fy + PI, 0); floorAt.spk = q; if (!me.car && G.party?.broke !== 1) { const d = d2(q); if (d < .55 && d > .01) { me.x += (me.x - q.x) / d * (.55 - d); me.z += (me.z - q.z) / d * (.55 - d); } } }
    spk.visible = !!c && !(G.party && G.party.hide); const d = c ? d2(c) : 99; vol += ((on && d < 65 && !G.room ? (1 - d / 65) ** 2 * (me.car ? .45 : 1) : 0) - vol) * min(1, dt * 4); audio.park(vol);
    if ((T.say -= dt) < 0) { T.say = 7 + random() * 9; const L = [...uncles.map(u => [u, CARDS]), ...(on ? aunties.map(a => [a, DANCE]) : [])].filter(([o]) => d2(o) < 16); if (L.length && !G.sub && !G.room && !me.car) { const [o, S] = pick(L); const s = pick(S); o.word = { s: voice.clean(s), t: 4 }; if (!voice.busy) voice.speak(S === CARDS ? 'Uncle' : 'Auntie', s, { f: S === CARDS ? 'mi' : 'fi', vol: max(.15, 1 - d2(o) / 18) }); } }
    for (const o of [...uncles, ...aunties]) if (o.word && (o.word.t -= dt) < 0) o.word = null;
  }
  return { step, put(crowd) { if (G.room) { spk.visible = false; return; } for (const o of uncles) crowd.put(o); for (const o of aunties) crowd.put(o); }, uncles, aunties, near: () => floorAt };
}
