// All sound is made on the spot: no files. Each entry is a stack of simple layers.
// n = noise, others are oscillator shapes. f to f2 is pitch over time, d length, g loudness, w wait before it starts.
const S = {
  rifle: [{ k: 'n', f: 3800, f2: 500, d: .13, g: 1 }, { k: 'square', f: 190, f2: 45, d: .09, g: .5 }, { k: 'n', f: 900, f2: 200, d: .3, g: .3 }],
  smg: [{ k: 'n', f: 4800, f2: 900, d: .07, g: .75 }, { k: 'square', f: 260, f2: 70, d: .05, g: .35 }, { k: 'n', f: 700, d: .16, g: .16 }],
  shotgun: [{ k: 'n', f: 3000, f2: 200, d: .28, g: 1.4 }, { k: 'sine', f: 150, f2: 34, d: .28, g: 1.1 }, { k: 'n', f: 600, f2: 120, d: .6, g: .5 }, { k: 'n', f: 2600, d: .05, g: .28, w: .36, q: 3 }, { k: 'n', f: 1900, d: .06, g: .3, w: .5, q: 3 }],
  plasma: [{ k: 'sawtooth', f: 900, f2: 210, d: .13, g: .34 }, { k: 'sine', f: 1500, f2: 400, d: .1, g: .35 }, { k: 'n', f: 2600, f2: 700, d: .08, g: .28 }],
  pistol: [{ k: 'sawtooth', f: 620, f2: 160, d: .2, g: .3 }, { k: 'sine', f: 1100, f2: 260, d: .18, g: .4 }],
  rocket: [{ k: 'n', f: 1200, f2: 250, d: .8, g: 1 }, { k: 'sine', f: 120, f2: 40, d: .4, g: 1 }],
  cannon: [{ k: 'sawtooth', f: 300, f2: 50, d: .6, g: .6 }, { k: 'sine', f: 500, f2: 60, d: .5, g: .8 }, { k: 'n', f: 1500, f2: 200, d: .5, g: .5 }],
  blade: [{ k: 'n', f: 1400, f2: 4500, d: .2, g: .5, q: 2 }, { k: 'sawtooth', f: 170, f2: 520, d: .22, g: .28 }],
  bladeOn: [{ k: 'sawtooth', f: 90, f2: 420, d: .35, g: .3 }, { k: 'n', f: 3000, d: .3, g: .25, q: 4 }],
  boom: [{ k: 'n', f: 1700, f2: 70, d: 1.5, g: 1.9 }, { k: 'sine', f: 95, f2: 24, d: .9, g: 1.8 }, { k: 'n', f: 5000, f2: 900, d: .12, g: .9 }],
  pboom: [{ k: 'n', f: 2600, f2: 120, d: 1, g: 1.1 }, { k: 'sawtooth', f: 420, f2: 40, d: .7, g: .7 }, { k: 'sine', f: 1300, f2: 120, d: .5, g: .5 }],
  land: [{ k: 'n', f: 420, f2: 100, d: .14, g: .45 }], step: [{ k: 'n', f: 700, f2: 250, d: .06, g: .13 }], jump: [{ k: 'n', f: 900, f2: 400, d: .1, g: .13 }],
  lift: [{ k: 'sine', f: 180, f2: 760, d: .55, g: .5 }, { k: 'n', f: 800, f2: 3000, d: .5, g: .4, q: 2 }],
  melee: [{ k: 'n', f: 900, f2: 300, d: .16, g: .4, q: 1.5 }], thud: [{ k: 'sine', f: 170, f2: 50, d: .16, g: 1 }, { k: 'n', f: 900, f2: 200, d: .12, g: .7 }],
  out: [{ k: 'n', f: 2200, d: .04, g: .35, q: 4 }, { k: 'n', f: 1200, d: .05, g: .35, w: .07, q: 4 }], in: [{ k: 'n', f: 1500, d: .05, g: .45, q: 4 }, { k: 'n', f: 2800, d: .04, g: .4, w: .13, q: 5 }],
  shell: [{ k: 'n', f: 1700, d: .05, g: .4, q: 4 }, { k: 'n', f: 2500, d: .03, g: .3, w: .07, q: 5 }], dry: [{ k: 'n', f: 3000, d: .025, g: .3, q: 6 }], swap: [{ k: 'n', f: 1300, d: .06, g: .3, q: 3 }, { k: 'n', f: 2100, d: .04, g: .25, w: .1, q: 4 }],
  zoom: [{ k: 'sine', f: 900, f2: 1300, d: .06, g: .14 }], unzoom: [{ k: 'sine', f: 1300, f2: 900, d: .06, g: .14 }],
  hit: [{ k: 'triangle', f: 1500, d: .035, g: .22 }], head: [{ k: 'triangle', f: 2300, d: .05, g: .34 }, { k: 'triangle', f: 3100, d: .08, g: .24, w: .05 }],
  shit: [{ k: 'sine', f: 880, f2: 420, d: .12, g: .5 }, { k: 'n', f: 3600, f2: 1200, d: .08, g: .32 }], flesh: [{ k: 'n', f: 700, f2: 200, d: .1, g: .7 }],
  pop: [{ k: 'n', f: 5200, f2: 500, d: .4, g: .7 }, { k: 'sawtooth', f: 1300, f2: 90, d: .35, g: .4 }], ding: [{ k: 'n', f: 4200, d: .06, g: .22, q: 7 }],
  alarm: [{ k: 'square', f: 620, d: .09, g: .1 }], charge: [{ k: 'sine', f: 220, f2: 880, d: 1.1, g: .22 }, { k: 'triangle', f: 440, f2: 1320, d: 1.1, g: .1 }],
  bounce: [{ k: 'triangle', f: 1400, f2: 900, d: .06, g: .3 }], throw: [{ k: 'n', f: 1100, f2: 500, d: .14, g: .3, q: 1.4 }], stick: [{ k: 'sawtooth', f: 500, f2: 1500, d: .3, g: .25 }],
  pick: [{ k: 'n', f: 1800, d: .05, g: .4, q: 3 }, { k: 'triangle', f: 700, f2: 1050, d: .1, g: .2, w: .05 }], pod: [{ k: 'n', f: 500, f2: 2600, d: 1.1, g: .8, q: 1.2, a: .8 }], ui: [{ k: 'triangle', f: 880, d: .05, g: .16 }],
  medal: [{ k: 'triangle', f: 660, d: .1, g: .2 }, { k: 'triangle', f: 990, d: .22, g: .2, w: .08 }], wave: [{ k: 'sawtooth', f: 98, d: 1.3, g: .3, a: .1 }, { k: 'sawtooth', f: 147, d: 1.3, g: .22, a: .1 }, { k: 'sine', f: 49, d: 1.4, g: .7 }],
  heat: [{ k: 'n', f: 5200, f2: 1500, d: 1.1, g: .4 }], skit: [{ k: 'sawtooth', f: 520, f2: 760, d: .1, g: .24, v: 22 }, { k: 'sawtooth', f: 700, f2: 380, d: .15, g: .24, w: .12, v: 26 }], skitDie: [{ k: 'sawtooth', f: 900, f2: 220, d: .45, g: .3, v: 18 }],
  growl: [{ k: 'sawtooth', f: 95, f2: 140, d: .3, g: .42, v: 31 }, { k: 'sawtooth', f: 130, f2: 70, d: .36, g: .42, w: .26, v: 27 }], wardDie: [{ k: 'sawtooth', f: 170, f2: 48, d: .9, g: .55, v: 23 }], roar: [{ k: 'sawtooth', f: 60, f2: 110, d: .8, g: .8, v: 17 }, { k: 'n', f: 500, f2: 200, d: 1, g: .6 }],
};
let ac, out, rev, noise, lis = { x: 0, y: 0, z: 0, yaw: 0 }, vol = .7, last = {}, mus = { on: false, i: 0, t: 0, n: 0 }, musG;
export const audio = {
  start() {
    if (ac) { ac.resume(); return; } ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 5; c.attack.value = .002; c.release.value = .16; out = ac.createGain(); out.gain.value = vol; out.connect(c); c.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ir = ac.createBuffer(2, ac.sampleRate * 1.9, ac.sampleRate); for (let k = 0; k < 2; k++) { const b = ir.getChannelData(k); let y = 0; for (let i = 0; i < b.length; i++) { const t = i / b.length; y += ((Math.random() * 2 - 1) - y) * (.55 - .45 * t); b[i] = y * Math.pow(1 - t, 3.2) * (i < 900 ? i / 900 : 1); } }
    const cv = ac.createConvolver(); cv.buffer = ir; rev = ac.createGain(); rev.gain.value = .55; rev.connect(cv); cv.connect(out);
    musG = ac.createGain(); musG.gain.value = .5; musG.connect(out); musG.connect(rev);
    const w = ac.createBufferSource(); w.buffer = noise; w.loop = true; const wf = ac.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 320; wf.Q.value = .5; const wg = ac.createGain(); wg.gain.value = .045; const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .13; lg.gain.value = 170; lfo.connect(lg); lg.connect(wf.frequency); lfo.start(); w.connect(wf); wf.connect(wg); wg.connect(out); w.start();
  },
  volume(v) { vol = v; if (out) out.gain.value = v; }, pause(p) { if (ac) p ? ac.suspend() : ac.resume(); },
  ear(p, yaw) { lis.x = p.x; lis.y = p.y; lis.z = p.z; lis.yaw = yaw; },
  play(name, o = {}) {
    if (!ac || ac.state !== 'running') return; const L = S[name]; if (!L) return; const now = ac.currentTime; if (now - (last[name] || 0) < .018) return; last[name] = now;
    let g = o.vol ?? 1, pan = 0, dist = 0; if (o.pos) { const dx = o.pos.x - lis.x, dz = o.pos.z - lis.z; dist = Math.hypot(dx, o.pos.y - lis.y, dz); g *= 1 / (1 + dist * dist * .006 + dist * .06); pan = Math.max(-1, Math.min(1, -(dx * Math.cos(lis.yaw) - dz * Math.sin(lis.yaw)) / (dist + 2))); if (g < .012) return; }
    const m = ac.createGain(), p = ac.createStereoPanner(); m.gain.value = g; p.pan.value = pan * .8; m.connect(p); p.connect(out); const rs = ac.createGain(); rs.gain.value = Math.min(1, .16 + dist * .025); p.connect(rs); rs.connect(rev);
    const rate = (o.rate || 1) * (.96 + Math.random() * .08); let end = 0;
    for (const l of L) {
      const t = now + (l.w || 0), e = ac.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(l.g, t + (l.a || .002)); e.gain.exponentialRampToValueAtTime(.0008, t + (l.a || 0) + l.d); e.connect(m); let s;
      if (l.k === 'n') { s = ac.createBufferSource(); s.buffer = noise; const f = ac.createBiquadFilter(); f.type = l.q ? 'bandpass' : 'lowpass'; if (l.q) f.Q.value = l.q; const damp = 1 / (1 + dist * .02); f.frequency.setValueAtTime(l.f * rate * damp, t); if (l.f2) f.frequency.exponentialRampToValueAtTime(l.f2 * damp, t + l.d); s.connect(f); f.connect(e); s.start(t, Math.random()); }
      else { s = ac.createOscillator(); s.type = l.k; s.frequency.setValueAtTime(l.f * rate, t); if (l.f2) s.frequency.exponentialRampToValueAtTime(l.f2 * rate, t + l.d); if (l.v) { const v = ac.createOscillator(), vg = ac.createGain(); v.frequency.value = l.v; vg.gain.value = l.f * .22; v.connect(vg); vg.connect(s.frequency); v.start(t); v.stop(t + l.d + .1); } const f = ac.createBiquadFilter(); f.frequency.value = l.v ? 1100 : 6000; s.connect(f); f.connect(e); s.start(t); }
      s.stop(t + (l.a || 0) + l.d + .05); end = Math.max(end, (l.w || 0) + (l.a || 0) + l.d);
    }
    setTimeout(() => { p.disconnect(); rs.disconnect(); }, end * 1000 + 300);
  },
  // Music: slow strings and voices, with drums that build as the fight heats up
  music(k) { mus.n = k; if (!ac || ac.state !== 'running') return; const now = ac.currentTime; if (!mus.on) { mus.on = true; mus.t = now + .1; mus.i = 0; } musG.gain.setTargetAtTime(k < 0 ? 0 : .34 + k * .2, now, .8);
    const B = 60 / 92 / 2; while (mus.t < now + .25) { const i = mus.i++, t = mus.t; mus.t += B; const ch = [[38, 45, 50, 53], [34, 46, 50, 53], [41, 45, 48, 53], [36, 43, 48, 52]][(i >> 4) % 4];
      if (i % 16 === 0) for (const n of ch) for (const d of [-7, 7]) tone(n + 12, t, B * 17, .035, 'sawtooth', 620 + k * 500, d, 1.1); if (i % 16 === 0) for (const n of [ch[2] + 12, ch[3] + 12]) tone(n, t, B * 16, .05, 'triangle', 900, 4, 1.4, 5.2);
      if (k > .25 && [0, 3, 6, 8, 11, 14].includes(i % 16)) tone(ch[[0, 2, 3, 1][(i >> 1) % 4]] + 12, t, .2, .06 * k, 'sawtooth', 1500, 0, .01);
      if (k > .15) { const a = i % 16; if ([0, 6, 10].includes(a) || (k > .6 && [3, 13].includes(a))) drum(t, 72, .5, .55 * k); if ((a === 4 || a === 12) && k > .4) drum(t, 150, .22, .3 * k, 1); if (k > .7 && a % 2) drum(t, 320, .06, .09, 1); } } },
};
function tone(n, t, d, g, type, cut, det, att, vib) { const o = ac.createOscillator(), e = ac.createGain(), f = ac.createBiquadFilter(); o.type = type; o.frequency.value = 440 * 2 ** ((n - 69) / 12); o.detune.value = det; f.frequency.value = cut; e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(g, t + att); e.gain.setValueAtTime(g, t + Math.max(att, d * .7)); e.gain.linearRampToValueAtTime(.0001, t + d); if (vib) { const v = ac.createOscillator(), vg = ac.createGain(); v.frequency.value = vib; vg.gain.value = 7; v.connect(vg); vg.connect(o.detune); v.start(t); v.stop(t + d); } o.connect(f); f.connect(e); e.connect(musG); o.start(t); o.stop(t + d + .05); }
function drum(t, f, d, g, n) { const o = ac.createOscillator(), e = ac.createGain(); o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f * .6, t + d); e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(e); e.connect(musG); o.start(t); o.stop(t + d + .02); if (n) { const s = ac.createBufferSource(), q = ac.createGain(), h = ac.createBiquadFilter(); s.buffer = noise; h.type = 'highpass'; h.frequency.value = 1800; q.gain.setValueAtTime(g * .5, t); q.gain.exponentialRampToValueAtTime(.001, t + d * .6); s.connect(h); h.connect(q); q.connect(musG); s.start(t, Math.random()); s.stop(t + d); } }
