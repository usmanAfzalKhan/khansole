// Couples and families out in the city. They walk the pavements side by side, stop, hold each other, and talk. You hear them as you go past.
// Children only come to the parks and school fields with their parents, and nothing can hurt them there.
const { random, hypot, atan2, sin, cos, min, PI, floor } = Math;
// who: [voice, look]. say: [who talks, line]
const R = {
  dad: ['Fam dad', { fem: false, parts: ['hair', 'beard'], sk: 2, wide: 1.1 }], mom: ['Fam mom', { fem: true, parts: ['long', 'kameez'], sk: 2, tall: .95 }], mom2: ['Fam mom', { fem: true, parts: ['hijab', 'kameez'], sk: 2, tall: .95 }], dadi: ['Fam dadi', { fem: true, parts: ['hair', 'bun', 'kameez'], hair: '#c9c4ba', sk: 2, tall: .9 }], dada: ['Fam dada', { fem: false, parts: ['turban', 'beard', 'kameez'], sk: 3, tall: .95 }],
  son: ['Fam son', { fem: false, parts: ['hair', 'hood'], sk: 2 }], girl: ['Fam girl', { fem: true, parts: ['long', 'jacket'], sk: 2, tall: .95 }], kid: ['Fam kid', { fem: false, parts: ['hair', 'hood'], sk: 2, tall: .68, wide: .95, kid: 1 }], kid2: ['Fam kid two', { fem: true, parts: ['long'], sk: 2, tall: .62, wide: .95, kid: 1 }],
  wdad: ['Fam dad W', { fem: false, parts: ['cap', 'beard'], sk: 0, wide: 1.12 }], wmom: ['Fam mom W', { fem: true, parts: ['long', 'jacket'], sk: 0, tall: .96 }], bmom: ['Fam mom B', { fem: true, parts: ['hair', 'bun', 'jacket'], sk: 5, tall: .97 }], bson: ['Fam son B', { fem: false, parts: ['hair', 'hood'], sk: 5 }],
  guy: ['Date guy', { fem: false, parts: ['hair', 'jacket'], sk: 2, tall: 1.03 }], gal: ['Date girl', { fem: true, parts: ['long', 'jacket'], sk: 2, tall: .97 }], wguy: ['Date guy W', { fem: false, parts: ['hair', 'hood'], sk: 1, tall: 1.03 }], wgal: ['Date girl W', { fem: true, parts: ['long'], sk: 0, tall: .97 }], bguy: ['Date guy B', { fem: false, parts: ['hair', 'jacket'], sk: 5, tall: 1.03 }], bgal: ['Date girl B', { fem: true, parts: ['hair', 'bun', 'jacket'], sk: 5, tall: .97 }]
};
export const FAM = [
  { who: ['dad', 'mom', 'son'], say: [[0, 'Who turned the heat up to twenty three?'], [2, 'It was cold, Papa.'], [0, 'Cold is FREE! Put on a sweater! Put on TWO sweaters!'], [1, 'I turned it up.'], [0, '...Twenty three is a very good temperature.']] },
  { who: ['mom', 'dadi', 'girl'], say: [[1, 'The Sharma boy bought a house.'], [2, 'Dadi, he\'s forty four.'], [1, 'With a DOUBLE garage.'], [0, 'Mummy, she has an exam tomorrow.'], [1, 'So? You can study in a double garage.']] },
  { who: ['dad', 'son'], say: [[0, 'When I was your age I walked to school in the snow.'], [1, 'You grew up in Karachi, Papa.'], [0, 'It was a very COLD year.']] },
  { who: ['dada', 'son'], say: [[1, 'Dada, you don\'t need to wave at every car.'], [0, 'That was Gurpreet.'], [1, 'You said that about the last six.'], [0, 'There are six Gurpreets on this street. I know all of them.']] },
  { who: ['mom2', 'girl', 'son'], say: [[0, 'Why are you walking so fast? Is the mall leaving?'], [2, 'I\'m walking normal.'], [0, 'That\'s how your father walks. I have seen the back of his head for twenty six years.'], [1, 'Mama, he\'s already at the car.'], [0, 'Of COURSE he is at the car!']] },
  { who: ['dad', 'mom2'], say: [[1, 'Did you lock the door?'], [0, 'I locked it.'], [1, 'Did you check it?'], [0, 'I locked it, I checked it, I took a picture of it.'], [1, '...Show me the picture.']] },
  { who: ['wdad', 'wmom'], say: [[1, 'You said ten minutes.'], [0, 'It IS ten minutes.'], [1, 'We\'ve been walking for forty, Doug.'], [0, 'It\'s ten minutes from the CAR.'], [1, 'Where is the car, Doug?'], [0, '...Nice evening, though.']] },
  { who: ['bmom', 'bson'], say: [[0, 'So what did the teacher say?'], [1, 'She said I talk too much.'], [0, 'And what did you say?'], [1, 'A lot, actually.'], [0, 'Mm hm. You get that from your grandmother. God help that teacher.']] },
  { who: ['dad', 'mom', 'dadi'], say: [[0, 'We moved here for the big backyard.'], [1, 'We have never once sat in the backyard.'], [0, 'But it\'s THERE.'], [2, 'There is a goose in it. He sits in it.'], [0, 'He pays more attention to it than you people.']] },
  { who: ['girl', 'mom'], say: [[0, 'Mama, can I move downtown?'], [1, 'Of course you can, beta.'], [0, 'Wait, really?'], [1, 'Downtown BRAMPTON. Near the theatre. I will come every day.']] },
  { who: ['dada', 'dad'], say: [[0, 'This tree was not here in nineteen ninety one.'], [1, 'Papa ji, nothing was here in nineteen ninety one.'], [0, 'There was a cow.'], [1, 'There was one cow.'], [0, 'Good cow. Better driver than these people.']] },
  { who: ['son', 'girl'], say: [[1, 'You told Mama I was at the library?'], [0, 'You told Mama I was at the GYM.'], [1, 'You were at the gym.'], [0, 'I was at the gym\'s SHAWARMA, yeah.'], [1, 'Okay. We both say library. Hold your stomach in.']] }
];
export const PAIR = [
  { who: ['guy', 'gal'], say: [[1, 'Your mom doesn\'t know about me, does she?'], [0, 'She knows about a \'study group\'.'], [1, 'I\'m a study group?'], [0, 'You\'re my favourite subject, though.'], [1, 'Ew. Say another one.']] },
  { who: ['guy', 'gal'], say: [[0, 'If anybody asks, we\'re cousins.'], [1, 'Let go of my hand, then.'], [0, '...Very CLOSE cousins.'], [1, 'That is so much worse!']] },
  { who: ['wguy', 'wgal'], say: [[1, 'You never take me anywhere.'], [0, 'I took you to the lake.'], [1, 'That was a parking lot. It rained.'], [0, 'It had DUCKS, Kayla.']] },
  { who: ['bguy', 'bgal'], say: [[0, 'I booked us a table. Somewhere fancy.'], [1, 'How fancy?'], [0, 'They got cloth napkins.'], [1, 'Oh, we\'re getting MARRIED, then.'], [0, 'Let\'s see what the appetizers cost first.']] },
  { who: ['guy', 'gal'], say: [[1, 'Two kids. A house. A dog.'], [0, 'In Brampton? On what money?'], [1, 'Okay. A dog.'], [0, 'A small dog.'], [1, '...A fish, and you.'], [0, 'Deal.']] },
  { who: ['wguy', 'gal'], say: [[0, 'I practised what to say to your dad.'], [1, 'Okay. Let me hear it.'], [0, 'Sat sri akal, uncle.'], [1, 'We\'re Muslim, Tyler.'], [0, 'Oh my God. I\'ve been saying it to him for a YEAR.']] },
  { who: ['dada', 'dadi'], say: [[1, 'Forty nine years you have been walking in front of me.'], [0, 'I\'m checking the road is safe.'], [1, 'Give me your hand, old man.'], [0, 'In PUBLIC?'], [1, 'Let them look.']] }
];
// with children, in the parks
export const PLAY = [
  { who: ['dad', 'mom', 'kid', 'kid2'], say: [[2, 'Papa! Papa, watch! Are you watching?'], [0, 'I\'m watching.'], [2, 'You\'re on your PHONE!'], [0, 'I\'m watching with my ears, beta.'], [3, 'I want ice cream.'], [1, 'We have ice cream at home.'], [3, 'That\'s CHICKEN, Mama! It\'s always chicken!']] },
  { who: ['mom2', 'kid', 'kid2'], say: [[1, 'Mama, why is that goose looking at me?'], [0, 'He likes you.'], [1, 'He doesn\'t look like he likes me.'], [2, 'Run! RUN!'], [0, 'Nobody run! They can smell RUNNING!']] },
  { who: ['wdad', 'wmom', 'kid2'], say: [[2, 'How much longer do we have to do nature?'], [0, 'You love nature!'], [2, 'I love the iPad.'], [1, 'Honey, look, a squirrel!'], [2, 'Can I skip him?']] },
  { who: ['dad', 'dadi', 'kid'], say: [[1, 'He is too thin.'], [0, 'He had three parathas this morning, Mama.'], [1, 'THREE? Are you people poor? Come here, baby. Dadi has a fourth one in her purse.'], [2, 'It\'s still WARM!']] }
];
export const ROLES = R;
const hand = d => d > 0 ? 33 : 34, pick = a => a[random() * a.length | 0];
export function makeKin(X) {
  const { peds, me, G, voice, SV } = X, seen = { f: random() * 99 | 0, p: random() * 99 | 0 }; let id = 0, nx = 0, sT = 0, talk = null;
  const look = r => { const o = R[r][1], dark = ['#15100d', '#1c1410', '#241812', '#0f0c0b'], fair = ['#6b4a2c', '#8c6a3f', '#3a2618', '#a3582e'], L = X.look({ hair: pick(o.sk < 2 ? fair : dark), wide: .92 + random() * .14, ...o, tall: (o.tall || 1) * (.98 + random() * .04) }); L.kid = R[r][1].kid; return L; };
  // a group takes the place of one walker: same path, same pace, side by side, two to a row
  function group(w, s, q) {
    const two = random() < .48, D = two ? PAIR[seen.p++ % PAIR.length] : FAM[seen.f++ % FAM.length], d = random() < .5 ? 1 : -1, hug = two && !D.who.includes('dada') && random() < .24, v = D.who.some(r => /dada|dadi/.test(r)) ? .8 : 1.02 + random() * .2, g = ++id, L = [], hold = two && random() < .8;
    D.who.forEach((r, i) => { const row = i >> 1, last = i === D.who.length - 1 && !(i % 2), o = last && i ? 0 : i % 2 ? .33 : -.33; L.push({ x: q[0], z: q[1], w, s, d, v, yaw: 0, ph: i * .5, am: .7, look: look(r), name: 'Stranger', voice: R[r][0], pt: random() * 20, pose: 0, off: o, wait: 0, next: 1e9, met: true, grp: g, back2: row * .95 }); });
    const [a, b] = L; if (hug) { const f = atan2(q[2], q[3]) + PI / 2, c = .55; for (const [i, p] of [a, b].entries()) { const k = i ? .16 : -.16; p.x = q[0] - q[3] * c + sin(f) * k; p.z = q[1] + q[2] * c + cos(f) * k; p.yaw = f + (i ? PI : 0); p.hug = p.yaw; p.pose = i ? 32 : 31; p.wait = 1e9; p.am = 0; } if (!X.ok(a.x, a.z) || !X.ok(b.x, b.z)) return false; }
    else if (hold) { a.hold = hand(d); b.hold = hand(-d); a.pose = a.hold; b.pose = b.hold; }
    a.grpD = D; a.L = L; for (const p of L) if (p !== a) p.lead = a; peds.push(...L); return true;
  }
  const loose = a => { for (const p of a.L || []) { p.lead = null; p.hold = 0; p.grp = 0; p.wait = 0; p.hug = undefined; if (p.pose > 30) p.pose = 0; p.next = 5 + random() * 9; } a.grpD = null; a.L = null; };
  // walkers that follow the first of their group keep to its path
  function follow(p) { const a = p.lead; if (!a) return; p.w = a.w; p.d = a.d; p.v = a.v; p.s = Math.max(0, min(a.w.len, a.s - a.d * p.back2)); if (p.hold) { p.hold = hand(-a.d); a.hold = hand(a.d); p.pose = p.hold; a.pose = a.hold; } }
  // one family or couple at a time is heard, in order, while you are close
  function overhear(D, L, r = 15) { if (talk || G.t < nx || G.t < (D.nt || 0) || X.busy()) return; const d = min(...L.map(p => hypot(p.x - me.x, p.z - me.z))); if (d > r || !G.turn(3)) return; D.nt = G.t + 110; talk = { D, L, i: 0, t: 0 }; }
  function step(dt) {
    if ((sT -= dt) < 0) { sT = .4; for (const a of peds) { if (!a.grpD) continue; if (a.L.some(p => p.dead || p.scare > 0 || p.jump > 0 || p.bad || !peds.includes(p))) { if (talk?.L === a.L) talk = null; loose(a); continue; } const tk = a.L.some(p => p.talking); if (tk) for (const p of a.L) p.wait = Math.max(p.wait, 1.2); overhear(a.grpD, a.L); } }
    if (talk) { const { D, L } = talk; if (X.busy() || L.some(p => p.dead || p.scare > 0 || p.talking) || min(...L.map(p => hypot(p.x - me.x, p.z - me.z))) > 30) { for (const p of L) if (p.kinW) p.word = null; talk = null; nx = G.t + 10; return; }
      if ((talk.t -= dt) < 0) { const q = D.say[talk.i++]; for (const p of L) { if (p.kinW) p.word = null; p.kinW = 0; } if (!q) { talk = null; nx = G.t + 16 + random() * 16; return; } const p = L[q[0]], n = p.voice, s = voice.secs(q[1], n); p.word = { s: voice.clean(q[1]), t: s + .7 }; p.kinW = 1; G.mouth = G.t + s + 1; voice.speak(n, q[1], { at: p, reach: 24 }); talk.t = s + .35; } }
  }
  return { group, follow, step, overhear, look, get talk() { return talk; } };
}
