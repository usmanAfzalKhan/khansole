// Sound with a place in the world. Everything that is not you, the menus or the radio is heard from where it happens:
// near is loud and clear, far is quiet and dull, behind you is duller, and walls or a closed car muffle it.
let ear = null;
export const setEar = e => { ear = e; }, getEar = () => ear;
// what reaches the ear: gain, how much treble is left, and the direction as seen from the camera (x right, z behind)
export function hearing(p, o = {}, e = ear) {
  const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz), R = o.reach || 28, near = o.near || 2.5, f = dx * e.fx + dz * e.fz, r = -dx * e.fz + dz * e.fx, L = Math.hypot(f, r) || 1;
  const back = Math.max(0, -f / L) * Math.min(1, d / 3), k = Math.min(1, d / R);
  let g = (d <= near ? 1 : Math.pow(near / d, .75) * (1 - .6 * k * k)) * (1 - .15 * back), hz = 17000 * Math.pow(.12, k) * (1 - .45 * back);
  if (d > R * 1.25) g *= Math.max(0, 1 - (d - R * 1.25) / (R * .4)); if (o.wall) { g *= .6; hz = Math.min(hz, 1100); } if (e.car) { g *= .62; hz = Math.min(hz, 1500); } if (o.over) { g = Math.max(g, .82); hz = Math.max(hz, 9000); } /* the person you are talking to is always clear */
  const side = Math.min(1, d / 1.6); return { d, g, hz, x: r / L * side, z: -f / L * side - (1 - side), dry: 1 - side };
}
export const blocked = p => ear?.wall ? ear.wall(p) : false;
// one path a sound can take: dulled, turned towards its direction, and out
export function bus(ac, to) {
  const lp = ac.createBiquadFilter(), pan = ac.createPanner(), dry = ac.createGain(), wet = ac.createGain(); lp.type = 'lowpass'; lp.frequency.value = 20000; lp.Q.value = .3; pan.panningModel = 'HRTF'; pan.rolloffFactor = 0; pan.positionZ.value = -1; dry.gain.value = 1; wet.gain.value = 0;
  lp.connect(dry); lp.connect(pan); pan.connect(wet); dry.connect(to); wet.connect(to);
  const b = { in: lp, q: null, put(q, now) { const t = ac.currentTime, set = (p, v) => { if (now) { p.cancelScheduledValues(t); p.setValueAtTime(v, t); } else p.setTargetAtTime(v, t, .05); }; b.q = q; if (!q) { set(lp.frequency, 20000); set(dry.gain, 1); set(wet.gain, 0); return; } set(lp.frequency, q.hz); set(pan.positionX, q.x); set(pan.positionZ, q.z); set(dry.gain, q.g * q.dry); set(wet.gain, q.g * (1 - q.dry) * 1.25); } };
  return b;
}
