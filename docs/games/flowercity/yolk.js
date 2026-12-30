// Eggs: thrown from a moving car, they burst on the road or run down your windshield.
const { random, hypot, max, min, exp, PI, sin, cos } = Math;
export function makeYolk({ me, car, G, fight, audio, rumble, toast }) {
  const list = [], WHITE = [.96, .94, .88], YOLK = [1, .68, .08], G0 = 12; let box = null, n = 0;
  const layer = () => { if (box) return box; box = document.createElement('div'); box.id = 'yolk'; box.style.cssText = 'position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:3'; document.body.append(box); return box; };
  // one egg on the glass: it lands, slides down slowly and fades. No flashing
  function splat() {
    const L = layer(); if (L.children.length > 4) return; const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), s = 24 + random() * 14, pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, r = 30 + (i % 2 ? 6 : -5) + random() * 9; pts.push([50 + sin(a) * r, 46 + cos(a) * r]); }
    let d = ''; pts.forEach((p, i) => { const q = pts[(i + 1) % 14], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; d += i ? `Q${p[0]} ${p[1]} ${m[0]} ${m[1]}` : `M${m[0]} ${m[1]}`; }); const p0 = pts[0], q0 = pts[1]; d += `Q${p0[0]} ${p0[1]} ${(p0[0] + q0[0]) / 2} ${(p0[1] + q0[1]) / 2}Z`;
    e.setAttribute('viewBox', '0 0 100 130'); e.innerHTML = `<path d="${d}" fill="#fbf8ec" fill-opacity=".8"/><path d="M40 70q3 34 7 34t5-36zM60 66q2 20 5 20t4-22z" fill="#fbf8ec" fill-opacity=".7"/><ellipse cx="51" cy="46" rx="15" ry="13" fill="#f7a81b"/><path d="M45 54q2 26 6 26t6-27z" fill="#f7a81b"/><ellipse cx="46" cy="41" rx="4" ry="2.6" fill="#ffe08a"/>`;
    e.style.cssText = `position:absolute;width:${s}vmin;left:${8 + random() * 64}%;top:${4 + random() * 34}%;opacity:.92;transition:transform 4.5s cubic-bezier(.2,.4,.4,1),opacity 2.2s ease-in 2.4s`; L.append(e); requestAnimationFrame(() => requestAnimationFrame(() => { e.style.transform = 'translateY(12vh)'; e.style.opacity = 0; })); setTimeout(() => e.remove(), 4800);
  }
  return {
    get hits() { return n; }, reset() { n = 0; list.length = 0; box?.replaceChildren(); },
    // thrown at where you are going to be, and not always well
    toss(x, z) { if (list.length > 7) return; const vx = me.car ? car.vx : 0, vz = me.car ? car.vz : 0, d = hypot(me.x - x, me.z - z), t = .35 + d / 34, e = min(2.4, .5 + d * .05), tx = me.x + vx * t + (random() - .5) * 2 * e, tz = me.z + vz * t + (random() - .5) * 2 * e; list.push({ x, y: 1.5, z, vx: (tx - x) / t, vz: (tz - z) / t, vy: (.9 - 1.5) / t + G0 * t / 2 }); audio.play('whiff', .6); },
    step(dt) { for (let i = list.length - 1; i >= 0; i--) { const o = list[i]; o.vy -= G0 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; fight.puff(o.x, o.y, o.z, 1, WHITE, .02, .07, 0); const hit = o.y < 1.9 && hypot(o.x - me.x, o.z - me.z) < (me.car ? 1.7 : .7); if (!hit && o.y > .05) continue; list.splice(i, 1); fight.puff(o.x, max(.1, o.y), o.z, 5, WHITE, 2.2, .45, 7); fight.puff(o.x, max(.1, o.y), o.z, 4, YOLK, 1.8, .5, 7); if (hypot(o.x - me.x, o.z - me.z) < 50) hit ? audio.play('bump', .5) : audio.at('bump', .4, { x: o.x, z: o.z }, 3, 40); if (hit) { n++; splat(); rumble(.3, 90); G.shake = max(G.shake, .18); } } },
  };
}
