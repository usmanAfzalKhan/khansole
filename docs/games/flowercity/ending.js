// The end of the story: a slow flight over the neighbourhood at sunset, what became of everybody, then the choice to stay or start again.
const { sin, cos, PI, min, max } = Math, ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const FATE = {
  ending: { law: 'Vic got ten years. Sana read all nine boxes out loud. It took two days.', crew: 'Keisha runs the yard now. She calls before she tows. Sometimes.', cash: 'The boys split the safe. Zaid bought the same Civic again.', walk: 'You let Vic walk away. He sells used snowblowers in Barrie now. Badly.' },
  kabir: { saved: 'Kabir got nine years. Mama visits on Sundays and brings a container. He says thank you. She tells him to stop.', fell: 'Mama still sets the extra plate. Nobody has told her to stop.' },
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
      { at: h, d: 15, hr: [19.3, 19.9], cam: k => { const a = h.yaw + 2.6 + k * .45, r = mix(120, 175, k); return [h.x + sin(a) * r, mix(34, 62, k), h.z + cos(a) * r, h.x, 0, h.z]; }, say: [FATE.kabir[f.kabir] || 'Mama made biryani. Everybody came. Nobody left.', 'Once a month, Keisha takes the ten past bus to the lake. She leaves the window seat empty.'] },
      ...end,
      { at: h, d: 1e9, hr: [20.1, 20.6], cast: true, cam: k => { const e = 1 - Math.exp(-k * 1e9 / 26), a = h.yaw + .2 + e * .5; return [h.x + sin(a) * mix(9, 21, e), mix(2, 17, e), h.z + cos(a) * mix(9, 21, e), h.x, mix(1.2, 5, e), h.z]; }, say: [] },
    ];
  }
  // the beginning: how you got here, then a ride in the back of your own car
  function intro() {
    const s = X.square(), h = X.home(), R = X.road(), [ck, cp] = X.kind(), Y = 'You'; const end = R ? R.len : 0;
    // the truck with your car behind it, d metres along the road
    const tow = d => { const a = R.at(d), b = R.at(max(0, d - 1.75)), ya = Math.atan2(a[0] - R.at(d - 3)[0], a[1] - R.at(d - 3)[1]), yb = ya; X.cars([{ k: 'tow', x: a[0], z: a[1], yaw: ya, paint: '#c2571b', spin: d / .44 }, { k: ck, x: b[0], z: b[1], yaw: yb, paint: cp, y: 1.02, rx: 0, spin: 0 }]); return { x: a[0], z: a[1], yaw: ya, bx: b[0], bz: b[1] }; };
    const ride = (d0, d1, d, cam, more) => { let p = null; return { at: { x: R.at(d0)[0], z: R.at(d0)[1] }, d, hr: [7.1, 7.2], moving: 1, tick: t => { p = tow(mix(d0, d1, min(1, t / d))); X.follow(p.x, p.z); }, cam: k => cam(p ||= tow(d0), k), say: [], ...more }; };
    const off = (p, fw, sd, y, tf, ts, ty) => { const a = sin(p.yaw), b = cos(p.yaw); return [p.x + a * fw + b * sd, y, p.z + b * fw - a * sd, p.x + a * tf + b * ts, ty, p.z + b * tf - a * ts]; };
    // two or more people who really stand with each other: everybody looks at whoever talks, hands move when they speak, and the camera is close
    const who = () => { const l = S[i]?.talk?.[q]; return l && X.busy() && !l[2] ? l[0] : ''; }, look2 = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]);
    const scene = P => () => { const w = who(); X.put(P.map(([n, p, to, rest = 0], k) => { const aim = P.find(z => z[0] === (w && w !== n ? w : to)) || P[(k + 1) % P.length]; return [n, p[0], p[1], look2(p, aim[1]), w === n ? 1.2 + .2 * sin(t * 13) * sin(t * 5.3) : rest, t + k * 2.3]; })); };
    // over one person's shoulder, looking at the other. k pushes in slowly
    const over = (a, b, side = 1, back = 1.15, hi = 1.64, push = .22) => k => { const d = look2(a, b), sx = Math.cos(d) * side, sz = -sin(d) * side, m = back - push * k; return [a[0] - sin(d) * m + sx * .78, hi, a[1] - Math.cos(d) * m + sz * .78, b[0] - sx * .12, 1.47, b[1] - sz * .12]; };
    const along2 = (o, yaw, f, r) => [o.x + sin(yaw) * f + cos(yaw) * r, o.z + cos(yaw) * f - sin(yaw) * r];
    const mom = along2(h, h.yaw, .62, 0), kid = along2(h, h.yaw, -.62, .1), me2 = along2(h, h.yaw, -.95, -.72), FAM = scene([['Mama', mom, 'Kabir', 9], ['Kabir', kid, 'Mama'], ['You', me2, 'Mama']]);
    const sh = X.shopAt(), sA = along2(sh, sh.a, 2.1, -.62), sB = along2(sh, sh.a, 2.1, .62), DEAL = scene([['Kabir', sA, 'You', 9], ['You', sB, 'Kabir']]), ck2 = X.kerb(sh.x + sin(sh.a) * 6, sh.z + cos(sh.a) * 6);
    const lot = () => { const p = R ? tow(end - 28) : { x: s.x, z: s.z, yaw: 0 }; X.follow(p.x + 6, p.z); return p; }, LP = () => R ? (b => ({ x: b[0], z: b[1], yaw: Math.atan2(b[0] - R.at(end - 31)[0], b[1] - R.at(end - 31)[1]) }))(R.at(end - 28)) : { x: s.x, z: s.z, yaw: 0 }, L0 = LP(), rA = along2(L0, L0.yaw, .2, 2.7), rB = along2(L0, L0.yaw, -.9, 3.6), ROW = scene([['Randy', rA, 'You', 9], ['You', rB, 'Randy']]), row = (d, cam, talk, more) => ({ at: s, d, hr: [7.3, 7.35], tick: () => { lot(); ROW(); }, cam, say: [], wait: .25, talk, ...more });
    return [
      { at: s, d: 3.2, hr: [18.7, 18.7], dark: 1, cam: () => [s.x, 60, s.z, s.x + 9, 50, s.z], say: [], wait: .8, talk: [[Y, 'My whole life changed on a Thursday. I was asleep for it.', 1]] },
      { at: h, d: 6.5, hr: [17.3, 17.5], fade: 1, cam: k => { const f = mix(-95, -38, k), a = along2(h, h.yaw, f, 5), b = along2(h, h.yaw, f + 60, 0); return [a[0], mix(24, 7, k), a[1], b[0], mix(4, 3, k), b[1]]; }, say: [], wait: .5, talk: [[Y, 'Brampton. I was born here. I went to school here. I got fired here. Twice.', 1]] },
      { at: h, d: 6, hr: [17.5, 17.6], tick: () => FAM(), cam: k => { const c = along2(h, h.yaw, mix(.25, -.05, k), mix(3.5, 2.9, k)); return [c[0], 1.5, c[1], ...(o => [o[0], 1.28, o[1]])(along2(h, h.yaw, -.15, 0))]; }, say: [], wait: .3, talk: [[Y, 'In grade five, a kid named Kabir showed up with no lunch. So my mom fed him.', 1]] },
      { at: h, d: 3.5, hr: [17.6, 17.6], tick: () => FAM(), cam: over(kid, mom, -1), say: [], wait: .2, talk: [['Mama', 'Eat. Both of you. You look like coat hangers.']] },
      { at: h, d: 3, hr: [17.6, 17.6], tick: () => FAM(), cam: over(mom, kid, 1, 1.15, 1.58), say: [], wait: .2, talk: [[Y, 'After that, there was always an extra plate.', 1]] },
      { at: { x: sh.x, z: sh.z }, d: 5.5, hr: [19.2, 19.2], fade: 1, tick: () => DEAL(), cam: k => { const c = along2(sh, sh.a, mix(6.4, 5.2, k), mix(1.6, .9, k)); return [c[0], 1.6, c[1], sh.x + sin(sh.a) * 2, 1.45, sh.z + cos(sh.a) * 2]; }, say: [], wait: .4, talk: [[Y, 'Eleven years later we rented a shop together. Phones, chai and cricket bats.', 1]] },
      { at: { x: sh.x, z: sh.z }, d: 3.6, hr: [19.2, 19.2], tick: () => DEAL(), cam: over(sB, sA, 1), say: [], wait: .15, talk: [['Kabir', 'Sign here, [brother|sister]. And here. It is only paper.']] },
      { at: { x: sh.x, z: sh.z }, d: 5, hr: [19.2, 19.2], tick: () => DEAL(), cam: over(sA, sB, -1, 1.15, 1.62, .3), say: [], wait: .15, talk: [[Y, 'My savings. His savings. My mom\'s house. I didn\'t read it. Who reads it?', 1]] },
      { at: { x: ck2.x, z: ck2.z }, d: 5, hr: [6.6, 6.8], fade: 1, tick: () => { X.cars([{ k: ck, x: ck2.x, z: ck2.z, yaw: ck2.yaw, paint: cp, y: 0, rx: 0, spin: 0 }]); X.follow(ck2.x + sin(ck2.yaw) * 9, ck2.z + cos(ck2.yaw) * 9); }, cam: k => { const c = along2(ck2, ck2.yaw, mix(6.4, 4.9, k), mix(3.4, 2.5, k)); return [c[0], mix(1.5, 1.35, k), c[1], ck2.x, .85, ck2.z]; }, say: [], wait: .4, talk: [[Y, 'We were opening in the morning. I wanted to be first in the door, so I slept in the car.', 1]] },
      ...(R ? [
        ride(end - 430, end - 365, 5.6, (p, k) => off(p, mix(-13, -10.5, k), mix(2.6, 1.9, k), 1.3, -5, 0, 1.25), { wait: .5, talk: [[Y, 'And then the car started moving.', 1], [Y, 'And I wasn\'t driving it.', 1]] }),
        ride(end - 335, end - 275, 4.6, (p, k) => off(p, mix(9, 6, k), mix(-5.5, -4, k), .9, -2, 0, 1.3), { title: 'Flower City' }),
        ride(end - 125, end - 50, 6.5, (p, k) => off(p, mix(2.2, -2.2, k), mix(5.4, 6, k), 1.5, -2.6, 0, 1.5), { wait: .2, talk: [['Randy', 'Holy shit! There\'s somebody IN there! Hey! You can\'t be in there, man, that\'s stealing!'], [Y, 'It\'s MY CAR!']] }),
      ] : []),
      row(4.5, over(rB, rA, 1), [['Randy', 'Not since midnight, it isn\'t. Look. That\'s your name. That\'s your signature.']]),
      row(2.4, over(rA, rB, -1), [[Y, 'Eighty-four THOUSAND dollars?']]),
      row(5, over(rB, rA, 1, 1, 1.62), [['Randy', 'Keep the car. I\'m not doing the paperwork for a [guy|girl] in the back seat. Sorry about your shop.']]),
      row(3.2, over(rA, rB, -1, .6, 1.58, .5), [[Y, '...What about my shop?']]),
    ];
  }
  const f0 = () => X.flags().fall === 'you';
  const show = s => { if (s === line) return; line = s; txt.classList.remove('on'); if (s) setTimeout(() => { if (line === s) { txt.textContent = s; txt.classList.add('on'); } }, txt.textContent ? 700 : 60); };
  function shot(n) { i = n; t = 0; const s = S[i]; X.cars(null); X.hero(); X.set(s.at, s.cast, open1 ? false : f0()); if (s.raw) { X.fall(s.fall); s.tick(0); } if (s.hit) X.thud(); if (s.title) { line = s.title; txt.textContent = s.title; } txt.classList.toggle('big', !!s.title); txt.classList.toggle('on', !!s.title); q = -1; qt = 0; veil.style.opacity = s.dark || s.fade ? 1 : 0; for (const l of s.talk || []) X.warm(l[0], l[1]); for (const l of S[n + 1]?.talk || []) X.warm(l[0], l[1]); last = !open1 && i === S.length - 1; if (last) { show(''); el.classList.add('done'); card.hidden = false; X.card(); } }
  return {
    get on() { return on; }, get last() { return last; }, get opening() { return on && open1; }, get shot() { return i; }, get raw() { return on && !!S[i].raw; },
    start(w) { on = true; open1 = w === 'intro'; S = open1 ? intro() : shots(); el.hidden = false; card.hidden = true; el.classList.remove('done'); txt.textContent = ''; line = ''; veil.style.opacity = 1; shot(0); },
    skip() { if (on && open1) { if (i + t > .6) { on = false; X.hush(); X.done(); } return; } if (on && !last && i + t > .5) { X.fall(null); veil.style.opacity = 1; shot(S.length - 1); } },
    stop() { on = last = false; el.hidden = true; show(''); },
    step(dt) { if (!on) return; t += dt; const s = S[i], k = min(1, t / s.d); s.tick?.(min(t, s.d)); if (s.title) txt.classList.toggle('on', t < s.d - 1.3); veil.style.opacity = s.dark ? 1 : open1 ? (s.fade ? max(0, 1 - t / 1.3) : 0) : s.raw ? max(0, i ? 0 : 1 - t / 1.2, s.cut && i ? 1 - t / .25 : 0, S[i + 1].raw ? 0 : 1 - (s.d - t) / 1.6) : max(0, 1 - t / 1.6, last ? 0 : 1 - (s.d - t) / 1.4); X.hour(mix(...s.hr, last ? 1 - Math.exp(-t / 30) : k)); if (s.say.length) show(s.say[1] === undefined ? t < 1.2 || t > s.d - 1.4 ? '' : s.say[0] : t < 1.2 || t > s.d - 1.6 ? '' : t < s.d / 2 - .3 ? s.say[0] : s.say[1] || s.say[0]); if (s.talk) { const L = s.talk; qt -= dt; if (q < L.length && t > (s.wait || .7) && qt <= 0 && !(X.busy() && qt > -7)) { q++; if (q < L.length) { const r = X.speak(L[q][0], L[q][1]); txt.textContent = (L[q][0] === 'You' ? '' : L[q][0] + ': ') + r.t; line = r.t; txt.classList.add('on'); txt.classList.remove('big'); qt = r.len + .3; } else txt.classList.toggle('on', !!s.title); } } if (t >= s.d && (!s.talk || q >= s.talk.length)) { if (i === S.length - 1) { on = false; X.done(); } else shot(i + 1); } },
    cam(c, up) { const s = S[i], q = s.cam(last ? t / s.d : ease(min(1, t / s.d)) * .35 + min(1, t / s.d) * .65); c.position.set(q[0], max(q[1], up(q[0], q[2]) + (s.raw ? .3 : 1.4)), q[2]); if (open1 && !s.dark) { c.position.x += sin(t * 1.3) * .014 + sin(t * 2.9) * .005; c.position.y += sin(t * 1.7 + 1) * .011; } /* a person holds this camera */ c.lookAt(q[3], up(q[3], q[5]) + q[4] - (s.raw ? up(q[3], q[5]) : 0), q[5]); if (c.fov !== 46) { c.fov = 46; c.updateProjectionMatrix(); } },
  };
}
