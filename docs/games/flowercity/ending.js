// The end of the story: a slow flight over the neighbourhood at sunset, what became of everybody, then the choice to stay or start again.
const { sin, cos, PI, min, max } = Math, ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const FATE = {
  ending: { law: 'Vic got ten years. Sana read all nine boxes out loud. It took two days.', crew: 'Keisha runs the yard now. She calls before she tows. Sometimes.', cash: 'The boys split the safe. Zaid bought the same Civic again.', walk: 'You let Vic walk away. He sells used snowblowers in Barrie now. Badly.' },
  rehan: { forgive: 'Rehan pays you back twenty dollars a week. He has not missed one.', bait: 'Rehan still asks if you are even. You still have not answered.', cut: 'Rehan moved to Vancouver. He sends a picture of the mountains now and then.' },
};
export function makeEnding(X) {
  const el = X.el, txt = el.querySelector('#fint'), veil = el.querySelector('#finv'), card = el.querySelector('#finc'); let S = null, i = 0, t = 0, on = false, last = false, line = '';
  // the fall: thrown from the top of the clock tower, slowed right down, and the stones at the bottom
  function drop(T, you) {
    const H = 15.1, R = 1.35, out = 7, V = r => [T.x + T.d[0] * r, T.z + T.d[1] * r], S = [T.d[1], -T.d[0]], P = (r, s, y) => { const p = V(r); return [p[0] + S[0] * s, y, p[1] + S[1] * s]; }, yaw = Math.atan2(-T.d[0], -T.d[1]), at = { x: T.x, z: T.z, yaw }, B = () => X.bodies();
    const pose = (r, y, a, t, spin = 0) => { const b = B(), p = V(r); Object.assign(b.v, { x: p[0], z: p[1], y, yaw: yaw + spin, pose: a, pt: t, am: 0 }); const w = V(-.75); Object.assign(b.w, { x: w[0], z: w[1], y: H, yaw: yaw + PI, pose: 0, am: 0, pt: 2 + t * .2 }); };
    const pool = () => { const p = V(out); return [p[0] - Math.sin(yaw + 1) * 1.45, p[1] - Math.cos(yaw + 1) * 1.45]; }; // under the head
    const cam = (a, b, c, d) => k => { const p = P(...a), q = P(...b), e = P(...c), f = P(...d); return [0, 1, 2].map(i => mix(p[i], q[i], k)).concat([0, 1, 2].map(i => mix(e[i], f[i], k))); };
    return [
      { at, d: 3.4, hr: T.hr, fall: you, raw: 1, cut: 1, tick: t => pose(R * .55 + min(1, max(0, t - 1.7) / 1.7) * .9, H, t < 1.9 ? 6 : 12, max(0, t - 1.9) * .3), cam: cam([1.2, 3.4, 16.9], [2, 2.7, 16.4], [.1, 0, 16.3], [.8, 0, 16]), say: [] },
      { at, d: 3.6, hr: T.hr, fall: you, raw: 1, tick: t => { const k = t / 3.6; pose(mix(R + .4, 5, k), H - 5.2 * k * k - .5 * k, 12, .3 + k * .25, k * .5); }, cam: cam([9.5, 2.4, .9], [9, 1.6, .9], [2.5, 0, 14.5], [4.6, 0, 10]), say: [] },
      { at, d: 2.8, hr: T.hr, fall: you, raw: 1, tick: t => { const k = t / 2.8; pose(mix(5, out, k), mix(9.4, .15, k * (.45 + .55 * k)), 12, .55, .5 + k * .5); }, cam: cam([3.4, .5, 17.4], [4.6, .4, 13.5], [6, 0, 6], [out, 0, 0]), say: [] },
      { at, d: 7.5, hr: T.hr, fall: you, raw: 1, cut: 1, hit: 1, tick: t => { pose(out, -.06, 12, 1, 1); X.blood(...pool(), yaw + 1, min(1, t / 6)); }, cam: cam([out + 2.4, 1.7, .8], [out + 3.2, 2.3, 1.2], [out - .2, 0, .15], [out - 1.6, 0, 2.2]), say: [] },
      { at, d: 6.5, hr: T.hr, fall: you, raw: 1, tick: () => { pose(out, -.06, 12, 1, 1); X.blood(...pool(), yaw + 1, 1); }, cam: cam([out + 3.4, 2.6, 2.4], [out + 9, 7, 9.5], [out - 1.6, 0, 2.2], [out - .8, 0, -.4]), say: you ? ['Both hands. You used both hands.'] : ['One of you took the stairs.'] },
    ];
  }
  function shots() {
    const h = X.home(), s = X.square(), f = X.flags(), F = [FATE.ending[f.ending] || 'The trucks stopped coming. People sleep with both eyes closed again.', FATE.rehan[f.rehan]].filter(Boolean);
    const you = f.fall === 'you', end = [['Flower City', 5.5], ['The End', 5]].map(([w, d]) => ({ at: s, d, hr: [21, 21], dark: 1, title: w, cam: () => [s.x, 60, s.z, s.x + 9, 50, s.z], say: [] }));
    return [...(f.fall ? drop(X.tower(), you) : []),
      { at: h, d: 13, hr: [18.4, 18.9], cast: true, cam: k => { const a = h.yaw + .5 + k * .75; return [h.x + sin(a) * mix(6.2, 7.6, k), mix(1.5, 2.3, k), h.z + cos(a) * mix(6.2, 7.6, k), h.x, 1.25, h.z]; }, say: you ? ['The boys sat under the clock until it got light.', F[0]] : ['And that was that.', F[0]] },
      { at: s, d: 13, hr: [18.9, 19.3], cam: k => { const a = 2.3 + k * .6; return [s.x + sin(a) * mix(44, 36, k), mix(5, 13, k), s.z + cos(a) * mix(44, 36, k), s.x, 5, s.z]; }, say: you ? ['Somebody painted a sunflower at the bottom of the tower. Nobody washes it off.', 'Nobody in Mount Pleasant got towed that week. Or the week after.'] : [F[1] || 'The square is loud again, in the good way.', 'The GO train is still late. Some things you cannot fix.'] },
      { at: h, d: 15, hr: [19.3, 19.9], cam: k => { const a = h.yaw + 2.6 + k * .45, r = mix(120, 175, k); return [h.x + sin(a) * r, mix(34, 62, k), h.z + cos(a) * r, h.x, 0, h.z]; }, say: you ? ['Mama still leaves the porch light on.'] : ['Mama made biryani. Everybody came. Nobody left.'] },
      ...end,
      { at: h, d: 1e9, hr: [20.1, 20.6], cast: true, cam: k => { const e = 1 - Math.exp(-k * 1e9 / 26), a = h.yaw + .2 + e * .5; return [h.x + sin(a) * mix(9, 21, e), mix(2, 17, e), h.z + cos(a) * mix(9, 21, e), h.x, mix(1.2, 5, e), h.z]; }, say: [] },
    ];
  }
  const f0 = () => X.flags().fall === 'you';
  const show = s => { if (s === line) return; line = s; txt.classList.remove('on'); if (s) setTimeout(() => { if (line === s) { txt.textContent = s; txt.classList.add('on'); } }, txt.textContent ? 700 : 60); };
  function shot(n) { i = n; t = 0; const s = S[i]; X.set(s.at, s.cast, f0()); if (s.raw) { X.fall(s.fall); s.tick(0); } if (s.hit) X.thud(); if (s.title) { line = s.title; txt.textContent = s.title; } txt.classList.toggle('big', !!s.title); txt.classList.toggle('on', !!s.title); last = i === S.length - 1; if (last) { show(''); el.classList.add('done'); card.hidden = false; X.card(); } }
  return {
    get on() { return on; }, get last() { return last; }, get shot() { return i; }, get raw() { return on && !!S[i].raw; },
    start() { on = true; S = shots(); el.hidden = false; card.hidden = true; el.classList.remove('done'); txt.textContent = ''; line = ''; veil.style.opacity = 1; shot(0); },
    skip() { if (on && !last && i + t > .5) { X.fall(null); veil.style.opacity = 1; shot(S.length - 1); } },
    stop() { on = last = false; el.hidden = true; show(''); },
    step(dt) { if (!on) return; t += dt; const s = S[i], k = min(1, t / s.d); s.tick?.(min(t, s.d)); if (s.title) txt.classList.toggle('on', t < s.d - 1.3); veil.style.opacity = s.dark ? 1 : s.raw ? max(0, i ? 0 : 1 - t / 1.2, s.cut && i ? 1 - t / .25 : 0, S[i + 1].raw ? 0 : 1 - (s.d - t) / 1.6) : max(0, 1 - t / 1.6, last ? 0 : 1 - (s.d - t) / 1.4); X.hour(mix(...s.hr, last ? 1 - Math.exp(-t / 30) : k)); if (s.say.length) show(s.say[1] === undefined ? t < 1.2 || t > s.d - 1.4 ? '' : s.say[0] : t < 1.2 || t > s.d - 1.6 ? '' : t < s.d / 2 - .3 ? s.say[0] : s.say[1] || s.say[0]); if (t >= s.d) shot(i + 1); },
    cam(c, up) { const s = S[i], q = s.cam(last ? t / s.d : ease(min(1, t / s.d)) * .35 + min(1, t / s.d) * .65); c.position.set(q[0], max(q[1], up(q[0], q[2]) + (s.raw ? .3 : 1.4)), q[2]); c.lookAt(q[3], q[4], q[5]); if (c.fov !== 46) { c.fov = 46; c.updateProjectionMatrix(); } },
  };
}
