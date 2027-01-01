// The end of the story: a slow flight over the neighbourhood at sunset, what became of everybody, then the choice to stay or start again.
const { sin, cos, PI, min, max } = Math, ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const FATE = {
  ending: { law: 'Vic got ten years. Sana read all nine boxes out loud. It took two days.', crew: 'Keisha runs the yard now. She calls before she tows. Sometimes.', cash: 'The boys split the safe. Zaid bought the same Civic again.', walk: 'You let Vic walk away. He sells used snowblowers in Barrie now. Badly.' },
  hamid: { saved: 'Hamid got nine years. Mama visits on Sundays and brings a container. He says thank you. She tells him to stop.', fell: 'Mama still sets the extra plate. Nobody has told her to stop.' },
  rehan: { forgive: 'Rehan pays you back twenty dollars a week. He has not missed one.', bait: 'Rehan still asks if you are even. You still have not answered.', cut: 'Rehan moved to Vancouver. He sends a picture of the mountains now and then.' },
};
export function makeEnding(X) {
  const el = X.el, txt = el.querySelector('#fint'), veil = el.querySelector('#finv'), card = el.querySelector('#finc'); let open1 = false, q = -1, qt = 0, S = null, i = 0, t = 0, on = false, last = false, line = '';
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
      { at: h, d: 15, hr: [19.3, 19.9], cam: k => { const a = h.yaw + 2.6 + k * .45, r = mix(120, 175, k); return [h.x + sin(a) * r, mix(34, 62, k), h.z + cos(a) * r, h.x, 0, h.z]; }, say: [FATE.hamid[f.hamid] || 'Mama made biryani. Everybody came. Nobody left.', 'Once a month, Keisha takes the ten past bus to the lake. She leaves the window seat empty.'] },
      ...end,
      { at: h, d: 1e9, hr: [20.1, 20.6], cast: true, cam: k => { const e = 1 - Math.exp(-k * 1e9 / 26), a = h.yaw + .2 + e * .5; return [h.x + sin(a) * mix(9, 21, e), mix(2, 17, e), h.z + cos(a) * mix(9, 21, e), h.x, mix(1.2, 5, e), h.z]; }, say: [] },
    ];
  }
  // the beginning: how you got here, then a ride in the back of your own car
  function intro() {
    const s = X.square(), h = X.home(), f = X.field(), R = X.road(), [ck, cp] = X.kind(), shop = { x: s.x + 9, z: s.z + 14 }, Y = 'You'; let gone = 0; const end = R ? R.len : 0;
    // the truck with your car behind it, d metres along the road
    const tow = d => { const a = R.at(d), b = R.at(max(0, d - 1.75)), ya = Math.atan2(a[0] - R.at(d - 3)[0], a[1] - R.at(d - 3)[1]), yb = ya; X.cars([{ k: 'tow', x: a[0], z: a[1], yaw: ya, paint: '#c2571b', spin: d / .44 }, { k: ck, x: b[0], z: b[1], yaw: yb, paint: cp, y: 1.02, rx: 0, spin: 0 }]); return { x: a[0], z: a[1], yaw: ya, bx: b[0], bz: b[1] }; };
    const ride = (d0, d1, d, cam, more) => { let p = null; return { at: { x: R.at(d0)[0], z: R.at(d0)[1] }, d, hr: [7.1, 7.2], moving: 1, tick: t => { p = tow(mix(d0, d1, min(1, t / d))); X.follow(p.x, p.z); }, cam: k => cam(p ||= tow(d0), k), say: [], ...more }; };
    const off = (p, fw, sd, y, tf, ts, ty) => { const a = sin(p.yaw), b = cos(p.yaw); return [p.x + a * fw + b * sd, y, p.z + b * fw - a * sd, p.x + a * tf + b * ts, ty, p.z + b * tf - a * ts]; };
    const two = (x, z, a, yw = 0) => () => X.put([['You', x, z, yw + a], ['Hamid', x + cos(yw) * 1.5, z - sin(yw) * 1.5, yw - a]]);
    return [
      { at: s, d: 3.6, hr: [18.7, 18.7], dark: 1, cam: () => [s.x, 60, s.z, s.x + 9, 50, s.z], say: [], wait: 1, talk: [[Y, 'My whole life changed on a Thursday. I was asleep for it.']] },
      { at: h, d: 11, hr: [18.6, 18.9], fade: 1, cam: k => { const a = h.yaw + 2.6 + k * .4, r = mix(150, 110, k); return [h.x + sin(a) * r, mix(46, 26, k), h.z + cos(a) * r, h.x, 2, h.z]; }, say: [], talk: [[Y, 'I was born at Peel Memorial. I went to school here. I got my first job here, and I got fired from it here.'], [Y, 'You know me. I\'m the one at Tims who knows everybody in line.']] },
      { at: { x: f[0], z: f[1] }, d: 10, hr: [19.1, 19.3], fade: 1, tick: two(f[0], f[1], 1.35), cam: k => [f[0] + mix(7, 4, k), mix(1.3, 1.6, k), f[1] + mix(7, 6, k), f[0] + .7, 1.3, f[1]], say: [], talk: [[Y, 'Hamid showed up in grade five with one school bag and no lunch. My mom put a plate in front of him.'], [Y, 'After that, there was always an extra plate.']] },
      { at: shop, d: 12, hr: [20.4, 20.5], fade: 1, tick: two(shop.x, shop.z, 1.35), cam: k => [shop.x + mix(5.5, 3.2, k), 1.65, shop.z + mix(4.6, 3.6, k), shop.x + .7, 1.35, shop.z], say: [], talk: [[Y, 'Eleven years later, me and him rented a shop. Phones, chai and cricket bats. It made sense at night.'], ['Hamid', 'Sign here, [brother|sister]. And here. It is only paper.'], [Y, 'My savings. His savings. My mom\'s house. I didn\'t read it. Who reads it?']] },
      { at: s, d: 3, hr: [7, 7], dark: 1, cam: () => [s.x, 60, s.z, s.x + 9, 50, s.z], say: [], wait: .8, talk: [[Y, 'We were opening in the morning. I wanted to be first in the door, so I slept in the car.']] },
      ...(R ? [
        ride(end - 430, end - 340, 8.5, (p, k) => off(p, mix(-16, -12.5, k), mix(2.6, 1.9, k), 1.5, -7, 0, 1), { fade: 1, wait: 1.4, talk: [[Y, 'And then the car started moving.'], [Y, 'And I wasn\'t driving it.']] }),
        ride(end - 335, end - 250, 7, (p, k) => off(p, mix(9, 6, k), mix(-5.5, -4, k), .9, -2, 0, 1.3), { title: 'Flower City' }),
        ride(end - 245, end - 130, 9, (p, k) => off(p, mix(-34, -22, k), mix(16, 9, k), mix(26, 13, k), mix(4, 0, k), 0, 1)),
        ride(end - 125, end - 30, 8, (p, k) => off(p, mix(3, -3, k), mix(6.4, 7.6, k), 1.4, -4, 0, 1.1), { talk: [['Randy', 'Holy shit! There\'s somebody IN there! Hey! You can\'t be in there, man, that\'s stealing!'], [Y, 'It\'s MY CAR!']] }),
      ] : []),
      { at: s, d: 6, hr: [7.3, 7.35], tick: () => { const p = R ? tow(end - 28) : { x: s.x, z: s.z, yaw: 0 }; gone = p; X.follow(p.x + 20, p.z); X.put([['Randy', p.x + cos(p.yaw) * 2.6, p.z - sin(p.yaw) * 2.6, p.yaw + 2.6, 0], ['You', p.x + cos(p.yaw) * 4 - sin(p.yaw) * 1.4, p.z - sin(p.yaw) * 4 - cos(p.yaw) * 1.4, p.yaw - .6, 0]]); }, cam: k => { const p = gone || { x: s.x, z: s.z, yaw: 0 }; return off(p, mix(5, 4, k), mix(6.5, 5.8, k), 1.6, -.4, 3.1, 1.35); }, say: [], wait: .5, talk: [['Randy', 'Not since midnight, it isn\'t. Look. That\'s your name. That\'s your signature.'], [Y, 'Eighty-four THOUSAND dollars?'], ['Randy', 'Keep the car. I\'m not doing the paperwork for a [guy|girl] in the back seat. Sorry about your shop.'], [Y, '...What about my shop?']] },
    ];
  }
  const f0 = () => X.flags().fall === 'you';
  const show = s => { if (s === line) return; line = s; txt.classList.remove('on'); if (s) setTimeout(() => { if (line === s) { txt.textContent = s; txt.classList.add('on'); } }, txt.textContent ? 700 : 60); };
  function shot(n) { i = n; t = 0; const s = S[i]; X.cars(null); X.hero(); X.set(s.at, s.cast, open1 ? false : f0()); if (s.raw) { X.fall(s.fall); s.tick(0); } if (s.hit) X.thud(); if (s.title) { line = s.title; txt.textContent = s.title; } txt.classList.toggle('big', !!s.title); txt.classList.toggle('on', !!s.title); q = -1; qt = 0; veil.style.opacity = s.dark || s.fade ? 1 : 0; for (const l of s.talk || []) X.warm(...l); for (const l of S[n + 1]?.talk || []) X.warm(...l); last = !open1 && i === S.length - 1; if (last) { show(''); el.classList.add('done'); card.hidden = false; X.card(); } }
  return {
    get on() { return on; }, get last() { return last; }, get shot() { return i; }, get raw() { return on && !!S[i].raw; },
    start(w) { on = true; open1 = w === 'intro'; S = open1 ? intro() : shots(); el.hidden = false; card.hidden = true; el.classList.remove('done'); txt.textContent = ''; line = ''; veil.style.opacity = 1; shot(0); },
    skip() { if (on && open1) { if (i + t > .6) { on = false; X.hush(); X.done(); } return; } if (on && !last && i + t > .5) { X.fall(null); veil.style.opacity = 1; shot(S.length - 1); } },
    stop() { on = last = false; el.hidden = true; show(''); },
    step(dt) { if (!on) return; t += dt; const s = S[i], k = min(1, t / s.d); s.tick?.(min(t, s.d)); if (s.title) txt.classList.toggle('on', t < s.d - 1.3); veil.style.opacity = s.dark ? 1 : open1 ? (s.fade ? max(0, 1 - t / 1.3) : 0) : s.raw ? max(0, i ? 0 : 1 - t / 1.2, s.cut && i ? 1 - t / .25 : 0, S[i + 1].raw ? 0 : 1 - (s.d - t) / 1.6) : max(0, 1 - t / 1.6, last ? 0 : 1 - (s.d - t) / 1.4); X.hour(mix(...s.hr, last ? 1 - Math.exp(-t / 30) : k)); if (s.say.length) show(s.say[1] === undefined ? t < 1.2 || t > s.d - 1.4 ? '' : s.say[0] : t < 1.2 || t > s.d - 1.6 ? '' : t < s.d / 2 - .3 ? s.say[0] : s.say[1] || s.say[0]); if (s.talk) { const L = s.talk; qt -= dt; if (q < L.length && t > (s.wait || .7) && qt <= 0 && !(X.busy() && qt > -7)) { q++; if (q < L.length) { const r = X.speak(...L[q]); txt.textContent = (L[q][0] === 'You' ? '' : L[q][0] + ': ') + r.t; line = r.t; txt.classList.add('on'); txt.classList.remove('big'); qt = r.len + .3; } else txt.classList.toggle('on', !!s.title); } } if (t >= s.d && (!s.talk || q >= s.talk.length)) { if (i === S.length - 1) { on = false; X.done(); } else shot(i + 1); } },
    cam(c, up) { const s = S[i], q = s.cam(last ? t / s.d : ease(min(1, t / s.d)) * .35 + min(1, t / s.d) * .65); c.position.set(q[0], max(q[1], up(q[0], q[2]) + (s.raw ? .3 : 1.4)), q[2]); c.lookAt(q[3], q[4], q[5]); if (c.fov !== 46) { c.fov = 46; c.updateProjectionMatrix(); } },
  };
}
