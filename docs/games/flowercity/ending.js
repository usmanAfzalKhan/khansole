// The end of the story: a slow flight over the neighbourhood at sunset, what became of everybody, then the choice to stay or start again.
const { sin, cos, PI, min, max } = Math, ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const FATE = {
  ending: { law: 'Sana sent Vic to court. The paperwork took nine boxes and one very happy lawyer.', crew: 'Keisha runs the yard now. She calls before she tows. Sometimes.', cash: 'The boys split the safe. Zaid bought the same Civic again.', walk: 'You left Vic with an empty yard and his grapes. Nobody has seen him since.' },
  rehan: { forgive: 'Rehan pays you back twenty dollars a week. He has not missed one.', bait: 'Rehan still asks if you are even. You still have not answered.', cut: 'Rehan moved to Vancouver. He sends a picture of the mountains now and then.' },
};
export function makeEnding(X) {
  const el = X.el, txt = el.querySelector('#fint'), veil = el.querySelector('#finv'), card = el.querySelector('#finc'); let S = null, i = 0, t = 0, on = false, last = false, line = '';
  function shots() {
    const h = X.home(), s = X.square(), f = X.flags(), F = [FATE.ending[f.ending] || 'The trucks stopped coming. People sleep with both eyes closed again.', FATE.rehan[f.rehan]].filter(Boolean);
    return [
      { at: h, d: 13, hr: [18.4, 18.9], cast: true, cam: k => { const a = h.yaw + .5 + k * .75; return [h.x + sin(a) * mix(6.2, 7.6, k), mix(1.5, 2.3, k), h.z + cos(a) * mix(6.2, 7.6, k), h.x, 1.25, h.z]; }, say: ['And that was that.', F[0]] },
      { at: s, d: 13, hr: [18.9, 19.3], cam: k => { const a = 2.3 + k * .6; return [s.x + sin(a) * mix(44, 36, k), mix(5, 13, k), s.z + cos(a) * mix(44, 36, k), s.x, 5, s.z]; }, say: [F[1] || 'The square is loud again, in the good way.', 'The GO train is still late. Some things you cannot fix.'] },
      { at: h, d: 15, hr: [19.3, 19.9], cam: k => { const a = h.yaw + 2.6 + k * .45, r = mix(120, 175, k); return [h.x + sin(a) * r, mix(34, 62, k), h.z + cos(a) * r, h.x, 0, h.z]; }, say: ['Mama made biryani. Everybody came. Nobody left.', `${X.name()}, of Mount Pleasant.`] },
      { at: h, d: 1e9, hr: [20.1, 20.6], cast: true, cam: k => { const e = 1 - Math.exp(-k * 1e9 / 26), a = h.yaw + .2 + e * .5; return [h.x + sin(a) * mix(9, 21, e), mix(2, 17, e), h.z + cos(a) * mix(9, 21, e), h.x, mix(1.2, 5, e), h.z]; }, say: [] },
    ];
  }
  const show = s => { if (s === line) return; line = s; txt.classList.remove('on'); if (s) setTimeout(() => { if (line === s) { txt.textContent = s; txt.classList.add('on'); } }, txt.textContent ? 700 : 60); };
  function shot(n) { i = n; t = 0; const s = S[i]; X.set(s.at, s.cast); last = i === S.length - 1; if (last) { show(''); el.classList.add('done'); card.hidden = false; X.card(); } }
  return {
    get on() { return on; }, get last() { return last; }, get shot() { return i; },
    start() { on = true; S = shots(); el.hidden = false; card.hidden = true; el.classList.remove('done'); txt.textContent = ''; line = ''; veil.style.opacity = 1; shot(0); },
    skip() { if (on && !last && i + t > .5) { veil.style.opacity = 1; shot(S.length - 1); } },
    stop() { on = last = false; el.hidden = true; show(''); },
    step(dt) { if (!on) return; t += dt; const s = S[i], k = min(1, t / s.d); veil.style.opacity = max(0, 1 - t / 1.6, last ? 0 : 1 - (s.d - t) / 1.4); X.hour(mix(...s.hr, last ? 1 - Math.exp(-t / 30) : k)); if (s.say.length) show(t < 1.2 || t > s.d - 1.6 ? '' : t < s.d / 2 - .3 ? s.say[0] : s.say[1] || s.say[0]); if (t >= s.d) shot(i + 1); },
    cam(c, up) { const s = S[i], q = s.cam(last ? t / s.d : ease(min(1, t / s.d)) * .35 + min(1, t / s.d) * .65); c.position.set(q[0], max(q[1], up(q[0], q[2]) + 1.4), q[2]); c.lookAt(q[3], q[4], q[5]); if (c.fov !== 46) { c.fov = 46; c.updateProjectionMatrix(); } },
  };
}
