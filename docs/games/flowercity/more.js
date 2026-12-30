// Jobs all over Brampton: open from the start, in any order. Every character here is made up.
const { sin, cos, atan2, hypot, PI, random, min, max, round, floor, abs } = Math, pick = a => a[random() * a.length | 0], turn = a => atan2(sin(a), cos(a));
function bringCar(M, k) { const c = M.car, me = M.me; if (hypot(c.x - me.x, c.z - me.z) < 45 && !k) return; const q = M.kerb(me.x, me.z); Object.assign(c, { x: q.x, z: q.z, yaw: q.yaw, vx: 0, vz: 0, on: true }); if (!k) M.toast('Your car was dropped off for you', 4); }
async function inCar(M, text) { const G = M.G, c = M.car; await M.until(() => M.me.car, () => { G.obj = text; if (!G.goal || abs(G.goal.x - c.x) + abs(G.goal.z - c.z) > 2) G.goal = { x: c.x, z: c.z, r: 3, car: 1 }; }); G.goal = null; }
async function count(M) { for (const n of ['3', '2', '1']) { M.toast(n, .8); M.audio.play('notch'); await M.wait(.8); } M.toast('GO!', 1); M.audio.play('win'); }
const crowd = (M, x, z, n, r, from = 0) => Array.from({ length: n }, (_, i) => { const t = from + i / n * 2 * PI, p = M.free(x + sin(t) * r, z + cos(t) * r), a = M.actor('Neighbour', p.x, p.z); a.keep = true; a.yaw = atan2(x - p.x, z - p.z); return a; });
const CHALO = { x: 2851, z: 5498 }, SQUARE = { x: 5290, z: 92 }, BCC = { x: 8422.4, z: -3230.4, a: 0.9154 };

export const more = [
  { // eggs
    id: 'eggs', ok: 1, any: 1, who: 'Raj', title: 'Egged', sub: 'They picked the wrong car', win: 'Breakfast is over', pay: 220,
    look: { parts: ['cap', 'beard'], top: '#c8452c', bot: '#22252b', sk: 2, fem: false }, at: M => { const p = M.free(1452, -28); return [p.x, p.z]; },
    ask: 'Bro, don\'t park there. Three cars full of guys keep driving past throwing eggs at people. I\'ve been hit four times today. I smell like a fucking omelette.', yes: 'Let them try me',
    async go(M, a) {
      const G = M.G, car = M.car; bringCar(M); M.yolk?.reset();
      await M.lines(a, ['They hit an auntie at the bus stop. She caught it, bro. She caught the egg and she threw it back.', ['You', 'Who are they?'], 'Some fucking losers from the FreshCo plaza on Mississauga Road. They buy the eggs there. They have a points card.', ['You', 'They have a points card for this?'], 'Oh shit, that\'s them. Get in your car!']); a.leave = 25;
      await inCar(M, 'Get in your car'); const P = M.route(M.me.x, M.me.z, CHALO.x, CHALO.z, true), LOOK = { parts: ['hood'], top: '#e8c33a', fem: false };
      const list = P ? [['sport', 34, 1.4, '#e8c33a'], ['sedan', 48, 3.2, '#f4f1e6'], ['suv', 63, 1.6, '#20242a']].map(([k, s, lane, paint]) => { const q = M.along(P, min(P.len, s)); return M.fight.raider(M.cars[k] ? k : 'sedan', { x: q[0] - q[3] * lane, z: q[1] + q[2] * lane, yaw: atan2(q[2], q[3]) }, { hp: 120, paint, look: LOOK, flee: { x: CHALO.x, z: CHALO.z, lane, eggs: 4.6, go: false } }); }) : [];
      M.yolk?.toss(list[0]?.x ?? 0, list[0]?.z ?? 0); G.score = 2; M.radio('Egg guy', 'EGG DELIVERY, BITCH!'); await M.wait(1.4); for (const r of list) r.flee.go = true;
      const len = P?.len || 1, said = {}, talk = (k, w, t) => { if (!said[k]) { said[k] = 1; M.radio(w, t); } }; let lost = 0, bumps = 0; G.obj = 'Chase the egg cars. Ram them, shoot them, stay close'; for (const r of list) r.flee.hit = () => bumps++;
      await M.until(() => { if (lost > 12) throw { fail: 'They got away, and your car is an omelette' }; return !list.length || list.every(r => r.flee.at) && hypot(M.me.x - CHALO.x, M.me.z - CHALO.z) < 190; }, dt => {
        const L = [...list].sort((p, q) => hypot(p.x - M.me.x, p.z - M.me.z) - hypot(q.x - M.me.x, q.z - M.me.z)), t = L[0]; if (!t) return; const d = hypot(t.x - M.me.x, t.z - M.me.z), done = 1 - max(0, (t.flee.path?.len || len) - (t.flee.s || 0)) / len, eggs = M.yolk?.hits || 0; G.goal = { x: t.x, z: t.z, r: 1, car: 1, soft: 1 }; lost = d > 230 && !t.flee.at ? lost + dt : 0; if (lost > 4) G.note = `They're getting away. ${13 - floor(lost)}`; else G.note = `${eggs} egg${eggs === 1 ? '' : 's'} on you`;
        if (eggs > 0) talk('first', 'You', 'On my windshield? I JUST washed this car!'); if (bumps > 0) talk('bump', 'Egg guy', 'He\'s hitting us! Bro, it\'s an EGG! It\'s just an egg! Calm down!'); if (done > .22) talk('a', 'Egg guy', 'You want fried or scrambled?'); if (eggs > 5) talk('many', 'You', 'How many fucking eggs do you people HAVE?'); if (done > .42) talk('b', 'Raj', 'Bro, I\'m listening on the police app. A lady called and said it\'s raining breakfast.'); if (done > .6) talk('c', 'Egg guy', 'We\'re running low! Use the brown ones! No, not the organic ones, those are mine!'); if (bumps > 5) talk('d', 'Egg guy', 'My mom\'s gonna kill me! This is my MOM\'S CAR!'); if (done > .82) talk('e', 'You', 'Keep driving. I know where you live. You live in a FreshCo.');
      });
      G.goal = null; G.note = ''; let men = 0; for (const r of list) { men += r.hp < 60 ? 1 : 2; r.out = true; r.men = []; r.end = 90; } if (!men) men = 5; const hurt = list.filter(r => r.hp < 60).length, c = list[0] ? list[1] : CHALO, kinds = ['goon', 'flank', 'rusher', 'goon', 'flank', 'goon'].slice(0, max(3, men));
      const foes = kinds.map((k, i) => { const t = i / kinds.length * 2 * PI; return M.fight.foe(k, c.x + sin(t) * 6, c.z + cos(t) * 6, LOOK); }); foes.push(M.fight.foe('boss', c.x + 3, c.z + 2, { parts: ['hood', 'beard'], top: '#f4f1e6', fem: false })); if (hurt) M.toast(`${hurt} car${hurt > 1 ? 's' : ''} wrecked on the way, so fewer of them can fight`, 5);
      M.radio('Egg guy', 'Okay! We\'re out of eggs! We\'re out of eggs, but we have GUNS!'); M.fight.alertAll(); await M.clear('Finish it in the plaza', foes); M.me.hp = min(100, M.me.hp + 40);
      const p = M.free(M.me.x + 2.4, M.me.z + 2), e = M.actor('Egg guy', p.x, p.z, { parts: ['cap', 'hood'], top: '#e8c33a', hair: '#17110d', sk: 1, tall: .96, fem: false }); e.keep = true; e.pose = 8;
      await M.meet(e, 'One of them is hiding behind a cart. Talk to him', ['Okay! Okay! I give up! I didn\'t even throw! I just hold the carton!', ['You', 'Why eggs? Out of everything in the world, why the fuck eggs?'], 'Bricks are illegal, bro.']);
      const q = await M.say('Egg guy', 'So what now? You gonna shoot me? Over a dozen large?', ['You\'re washing my car', 'Eat this one. Raw', 'Give me the points card']);
      await M.lines(e, [['Yeah. Yeah, okay. That\'s fair. Do you want wax?', 'With my hands? I don\'t have a sponge, bro.'], ['...It has shell in it.', ['You', 'That\'s calcium. Chew.'], 'This is the worst day of my fucking life.'], ['NO! There\'s eleven thousand points on there! That\'s a free TURKEY!', ['You', 'It\'s my turkey now']]][q]); if (q === 2) M.pay(80, 'Points card'); if (q === 0) { M.G.carHp = 100; M.toast('Your car is clean and fixed', 4); } M.rep('street', 2); M.flag('eggs'); e.pose = 0; e.leave = 10;
    },
    after: () => [['Raj', 'Bro, the whole plaza is talking about it. The auntie wants your number. She says you have a good arm but hers is better.']],
  },
  { // five corners
    id: 'corners', ok: 1, any: 1, again: 0, who: 'Simran', title: 'Five Corners', sub: 'Any order. One clock', win: 'You own downtown', pay: 100,
    look: { parts: ['long', 'jacket'], top: '#17171b', bot: '#17171b', hair: '#17110d', sk: 2, fem: true }, at: M => { const p = M.free(SQUARE.x, SQUARE.z); return [p.x, p.z]; },
    ask: 'You see this bike? Five corners of downtown, any order you want, then back to me. My record\'s five and a half minutes. If you scratch it, you marry it.', yes: 'Give me the keys',
    async go(M, a) {
      const G = M.G, car = M.car, old = { k: car.k, paint: car.paint }, C = [['Main and Vodden', 4502, -789], ['Kennedy and Vodden', 5360, -1869], ['Kennedy and Queen', 6116, -1088], ['Kennedy and Clarence', 6737, -428], ['McLaughlin and Queen', 4403, 1084]].map(([n, x, z]) => ({ n, x, z }));
      await M.lines(a, ['Everybody in this city can go fast in a straight line. Wow. Congratulations. You found Queen Street.', ['You', 'So what makes you different?'], 'I know which corner to do first. Figure it out. I\'m not telling you.']);
      try {
        bringCar(M, 1); car.k = 'bike'; car.paint = '#7a35e8'; M.toast(`${M.key('view')} or the camera button puts you behind the handlebars`, 7); await inCar(M, 'Get on Simran\'s bike'); await count(M);
        const t0 = G.t, left = [...C]; G.score = 2; G.timer = 560; G.late = 'Simran went home, and she took the helmet'; G.tag = 'Five Corners'; let cur = null, chk = 0;
        await M.until(() => !left.length, dt => { const near = q => { const d = hypot(q.x - car.x, q.z - car.z), v = hypot(car.vx, car.vz), h = v > 5 ? atan2(car.vx, car.vz) : car.yaw; return d * (1 + .35 * abs(turn(atan2(q.x - car.x, q.z - car.z) - h)) / PI) * (q === cur ? .8 : 1); }; if (!cur || (chk -= dt) < 0) { chk = 1.5; cur = left.reduce((b, q) => near(q) < near(b) ? q : b, left[0]); G.goal = { x: cur.x, z: cur.z, r: 20, car: 1 }; } G.marks = left; G.obj = `Go through ${cur.n}, or any other corner you like`; G.note = `${5 - left.length} of 5   ${floor(G.t - t0)} seconds`;
          for (const q of left) if (hypot(q.x - car.x, q.z - car.z) < 22 && M.me.car) { left.splice(left.indexOf(q), 1); cur = null; M.audio.play('coin'); M.toast(`${q.n}   ${floor(G.t - t0)} s`, 2.5); if (left.length === 3) M.radio('Simran', 'Interesting choice. Wrong, but interesting.'); if (left.length === 1) M.radio('Simran', 'One left. My grandma\'s on her balcony, she says you corner like a shopping cart.'); break; } });
        G.marks = null; const k = M.kerb(SQUARE.x, SQUARE.z); G.obj = 'Back to Simran'; G.goal = { x: k.x, z: k.z, r: 16, car: 1 }; await M.until(() => hypot(car.x - k.x, car.z - k.z) < 16, () => { G.note = `${floor(G.t - t0)} seconds`; });
        const s = round(G.t - t0), win = s < 330, n = M.SV.best?.corners; G.goal = null; G.timer = null; G.note = ''; G.score = 0; if (!n || s < n) (M.SV.best ??= {}).corners = s; M.pay(win ? 350 : s < 420 ? 180 : 60, `${s} seconds`); M.rep('street', win ? 2 : 1); this.win = `${s} seconds`;
        await M.talk('Simran', win ? [`${s}. That\'s... no. My watch is broken.`, ['You', 'Your watch is fine. You\'re just second now'], 'Get off my bike. Slowly. I need a minute.'] : s < 420 ? [`${s} seconds. Not bad. That\'s what I got when I was fourteen.`, ['You', 'You had a bike at fourteen?'], 'I had a cousin with a bike and no idea it was gone.'] : [`${s} seconds. Did you stop for food?`, ['You', 'There was a light'], 'There\'s always a light. That\'s not what they\'re for.']);
      } finally { G.marks = null; Object.assign(car, old); }
    },
    after: M => [['Simran', (M.SV.best?.corners || 999) < 330 ? 'I went out again last night. Still can\'t beat you. I hate it here.' : 'Come back when you learn what a shortcut is.']],
  },
  { // uncles
    id: 'uncles', ok: 1, any: 1, who: 'Uncle Balbir', title: 'Uncles Never Lose', sub: '30 runs. 12 balls. One dhol', win: 'The uncles paid up', pay: 60,
    look: { parts: ['pagri', 'beard', 'glasses'], top: '#e9e4d6', bot: '#e9e4d6', hair: '#d8d5cc', sk: 2, wide: 1.2, fem: false }, at: () => [3340, 2098],
    ask: 'Son. We have been playing here every Sunday since 1994. The young boys ran away. You need 30 runs from 12 balls. If you lose, you carry all the chairs.', yes: 'I\'m not carrying any chairs',
    async go(M, a) {
      if (M.me.car) throw 'stop'; a.keep = true; const x = 3334, z = 2123, L = crowd(M, x, z + 10, 9, 25, .3); L.forEach((q, i) => { if (i % 2) q.pose = 8; });
      await M.lines(a, ['I bowl slow. People think slow is easy. Those people are now carrying chairs.', ['You', 'How many chairs?'], 'Forty one. And a sofa. Don\'t ask who brought the sofa.']);
      const r = abs(await M.cricket({ x, z, yaw: 0, bowler: a, need: 30, balls: 12, score: 1 })), won = r >= 30, p = M.free(M.me.x + 1.6, M.me.z - 1.6); a.x = p.x; a.z = p.z; a.pose = 0; if (won) { L.forEach(q => { q.pose = 3; }); M.audio.play('cheer'); }
      if (won) { M.pay(r * 5, `${r} runs`); await M.lines(a, ['The ball was wet.', ['You', 'It hasn\'t rained in two weeks, uncle'], 'My HAND was wet. From tea. Fine! Take the money. And take this samosa, you\'re too skinny to win like that.']); M.me.hp = 100; M.rep('street', 1); }
      else { await M.lines(a, [`${r}. Beautiful effort. Terrible result.`, 'The chairs are over there, son. Lift with the knees. I didn\'t, and look at me.', ['You', 'And the sofa?'], 'The sofa goes to Milton.']); throw { fail: `${r} runs. You needed 30, and now you're carrying chairs` }; }
    },
    after: () => [['Uncle Balbir', 'My wife heard I lost to you. She\'s so happy. Thirty years she waited for this. Come for dinner.']],
  },
  { // stadium penalties
    id: 'stadium', ok: 1, any: 1, who: 'Coach Tony', title: 'Extra Time', sub: 'Three goals or nobody eats', win: 'The bus is singing', pay: 70,
    look: { parts: ['cap', 'jacket'], top: '#1f5b3a', bot: '#17191c', hair: '#c9c4ba', sk: 0, wide: 1.15, fem: false }, at: () => [8428, -4352],
    ask: 'You! You have legs! My best striker ate gas station sushi and he\'s in the washroom for the rest of his life. Five free kicks. I need three.', yes: 'Give me the shirt',
    async go(M, a) {
      if (M.me.car) throw 'stop'; a.keep = true; const x = 8437, z = -4398, mk = (n, look, i) => { const q = M.actor(n, x + i, z + 6, look); q.keep = true; q.name = n; return q; }, keep = mk('Keeper', { parts: ['hair'], top: '#f28c1b', bot: '#17191c', sk: 3, tall: 1.08, fem: false }, 1), wall = [0, 1, 2].map(i => mk('Defender', { parts: [['hair', 'beard'], ['cap'], ['waves']][i], top: '#2b4fa8', bot: '#ffffff', sk: [0, 3, 2][i] }, i + 2)), L = crowd(M, x, z + 22, 10, 27, 1.2);
      await M.lines(a, ['The winner gets pizza. The loser watches the winner eat pizza. I\'ve seen grown children cry.', ['You', 'What if I miss?'], 'Then you\'re walking home and I\'m telling people it was you with the sushi.']);
      const r = await M.play('kick', { x, z, yaw: PI, keep, wall }), won = r >= 3, p = M.free(M.me.x + 1.6, M.me.z + 1.2); a.x = p.x; a.z = p.z; a.pose = won ? 3 : 0; if (!won) { await M.lines(a, [`${r}. We needed three.`, 'It\'s fine. It\'s only a trophy. It\'s only my whole fucking life.']); throw { fail: 'No pizza for anybody' }; }
      L.forEach(q => { q.pose = 3; }); M.audio.play('cheer'); M.pay(r * 40, `${r} goals`); await M.lines(a, r === 5 ? ['FIVE! I\'M NOT CRYING! There\'s grass in my eye!', ['You', 'It\'s turf, coach'], 'THERE\'S TURF IN MY EYE!'] : ['We did it! Pizza! PIZZA! Somebody go tell the guy in the washroom!', ['Keeper', 'Can I have pizza?'], 'No.']); M.rep('street', 1);
    },
    after: () => [['Coach Tony', 'The kid is out of the washroom. He wants his spot back. I told him to wash his hands first.']],
  },
  { // football
    id: 'yards', ok: 1, any: 1, who: 'Coach Dre', title: 'Fourth and Everything', sub: 'Run. Don\'t get hit', win: 'TOUCHDOWN', pay: 90,
    look: { parts: ['cap', 'hood'], top: '#5b1f7a', bot: '#17191c', sk: 4, wide: 1.25, tall: 1.06, fem: false }, at: () => [6704, -8920],
    ask: 'My running back moved to Oshawa. I don\'t wanna talk about it. Sixty yards, four tries, five very large boys. You run, they hit. Simple game.', yes: 'Give me the ball',
    async go(M, a) {
      if (M.me.car) throw 'stop'; a.keep = true; const me = M.me, G = M.G, X = 6704, Z0 = -8896, len = 56, mk = i => { const q = M.actor('Defender', X + (i - 2) * 6, Z0 + 20, { parts: [['cap'], ['hair'], ['waves']][i % 3], top: '#b0201f', bot: '#f2f2ee', sk: [4, 1, 3, 0, 2][i], wide: 1.28, tall: 1.06 }); q.keep = true; return q; }, D = [0, 1, 2, 3, 4].map(mk);
      await M.lines(a, ['Get past them to the far end. If you get touched, you go down, and we start again from there.', ['You', 'Any advice?'], 'Yeah. Don\'t run at Tiny.', ['You', 'Which one is Tiny?'], 'You\'ll know.']);
      let line = 0, best = 0, won = false; const names = ['First', 'Second', 'Third', 'Fourth'];
      for (let t = 0; t < 4 && !won; t++) {
        me.x = X + (random() - .5) * 8; me.z = Z0 + line; me.yaw = M.camYaw(0); const S = D.map((q, i) => { const f = [12, 16, 24, 31, 40][i] * (1 - line / 90); q.x = X + [-7, 6, -2, 9, 0][i] + (random() - .5) * 5; q.z = min(Z0 + len + 2, Z0 + line + f); q.yaw = PI; q.pose = 0; q.am = 0; return { v: 0, top: [5.3, 5.5, 5.2, 5.7, 4.7][i], wait: .3 + i * .12, down: 0 }; });
        G.obj = `${names[t]} try: ${round(len - line)} metres to go. Run!`; G.goal = { x: X, z: Z0 + len, r: 3 }; M.toast(names[t] + ' try', 1.2); M.audio.play('notch'); let got = 0; await M.wait(.9);
        await M.until(() => got || me.z > Z0 + len, dt => { if (abs(me.x - X) > 27) { got = 2; return; } D.forEach((q, i) => { const s = S[i]; if ((s.wait -= dt) > 0) return; const d = hypot(me.x - q.x, me.z - q.z), lead = min(1.1, d / 9), tx = me.x + sin(me.yaw) * (me.sp || 0) * lead, tz = me.z + cos(me.yaw) * (me.sp || 0) * lead; s.v = min(s.top, s.v + dt * 7); q.yaw += turn(atan2(tx - q.x, tz - q.z) - q.yaw) * min(1, dt * 3.4); q.x += sin(q.yaw) * s.v * dt; q.z += cos(q.yaw) * s.v * dt; q.am = 1.2; q.ph = (q.ph || 0) + dt * s.v * 2.1; for (const o of D) if (o !== q) { const l = hypot(o.x - q.x, o.z - q.z); if (l < 1.1 && l > .01) { q.x += (q.x - o.x) / l * .05; q.z += (q.z - o.z) / l * .05; } } if (d < (i === 4 ? 1.25 : 1)) got = 1; }); G.note = `${max(0, round(me.z - Z0))} metres`; });
        D.forEach(q => { q.am = 0; }); if (me.z > Z0 + len) { won = true; break; } line = max(0, min(len - 4, me.z - Z0)); best = max(best, line); M.audio.play('thud'); M.G.shake = .7; M.toast(got === 2 ? 'Out of bounds' : pick(['Flattened', 'That was Tiny', 'You heard that in Mississauga', 'Down!']), 2); if (t < 3) M.radio('Coach Dre', ['Get up! Your legs still work!', 'Go AROUND them! They\'re wide, they don\'t turn!', 'Last one! If you fall, fall FORWARD!'][t]); await M.wait(1.6);
      }
      G.goal = null; G.note = ''; const p = M.free(me.x + 1.8, me.z + 1); a.x = p.x; a.z = p.z; if (!won) { await M.lines(a, ['You ran like you were looking for parking.', ['You', 'Tiny is the size of a Honda Fit'], 'That\'s why we call him Tiny. Ice it. Come back.']); throw { fail: `${round(best)} metres. You needed ${len}` }; }
      D.forEach((q, i) => { q.pose = i === 4 ? 8 : 0; }); a.pose = 3; M.audio.play('cheer'); M.pay(200, 'Touchdown'); await M.lines(a, ['TOUCHDOWN! Did you SEE that? Did anybody film that? NOBODY filmed that?', ['Defender', 'He\'s too small to hit. It\'s like chasing a receipt.'], 'You got a spot here any time. I mean it. Bring food.']); a.pose = 0; M.rep('street', 1);
    },
    after: () => [['Coach Dre', 'Tiny asked about you. He says you made him feel something. I think it was his hamstring.']],
  },
  { // the baraat
    id: 'baraat', ok: 1, any: 1, who: 'Gurpreet', title: 'The Groom Is Late', sub: 'His mother isn\'t', win: 'They got married. Barely', pay: 200,
    look: { parts: ['pagri', 'beard', 'kameez'], top: '#a5182f', bot: '#efe3c4', hair: '#17110d', sk: 2, fem: false }, at: M => { const k = M.kerb(4640, -7820), p = M.free(k.x + cos(k.yaw) * 3, k.z - sin(k.yaw) * 3); return [p.x, p.z]; },
    ask: 'Bro! Do you have a car? I\'m getting married in ten minutes, on the other side of the city. The horse didn\'t show up. The HORSE, bro. He got a better offer.', yes: 'Get in, dulha',
    async go(M, a) {
      const G = M.G, car = M.car; bringCar(M); await M.lines(a, ['Two rules. Don\'t crease the clothes, and if my mother calls, we\'re five minutes away.', ['You', 'Are we five minutes away?'], 'We\'ve been five minutes away since eleven o\'clock.']); await M.ride(a);
      const end = M.kerb(11340, -330), mid = M.kerb(6846, -5600), t = M.fair([mid, end], 60, 420); G.score = 1; G.timer = t; G.late = 'His mother gave the bride to a dentist'; let v0 = 0, x0 = car.x, z0 = car.z, soft = 0, crease = 0; const watch = () => { const v = hypot(car.vx, car.vz), far = hypot(car.x - x0, car.z - z0) > 9; if (!far && v0 - v > 3.5 && G.t > soft) { soft = G.t + 1.5; crease++; M.toast(crease === 1 ? 'He dropped a laddoo on his lap' : 'More creases', 2.5); if (crease === 1) M.radio('Gurpreet', 'THE LADDOO! It\'s on the pants! It\'s ORANGE!'); if (crease === 4) M.radio('Gurpreet', 'I look like I slept in a washing machine.'); } v0 = far ? 0 : v; x0 = car.x; z0 = car.z; return ''; };
      M.radio('Groom\'s mother', 'Gurpreet? Where are you? The DJ has played the same song eleven times.'); M.radio('Gurpreet', 'Five minutes, Mummy! I can SEE the hall!'); M.radio('Gurpreet', 'Bro, stop on the way. My cousin has the rings. If he ate them again, I\'m calling it off.');
      await M.go('Pick up the rings from his cousin', mid.x, mid.z, { car: 1, r: 13, fail: watch }); const p = M.free(mid.x + 3, mid.z + 2), c = M.actor('Cousin Happy', p.x, p.z, { parts: ['hair', 'jacket'], top: '#1f3f7a', sk: 2, wide: 1.2, fem: false }); c.keep = true;
      const q = await M.say('Cousin Happy', 'Heyyy, the dulha! Okay, so. Don\'t get mad. I have ONE ring.', ['Where\'s the other one, Happy?', 'Give me one of yours', 'We don\'t have time. Get in the trunk']);
      await M.talk('Cousin Happy', [['I proposed to a girl at Wendy\'s with it. She said no.', ['Gurpreet', 'And she KEPT it?'], 'She said it was the principle.'], ['This is my lucky ring! ...Okay, fine. It turns your finger green. Tell her it\'s an emerald.'], ['The trunk? I\'m wearing a SUIT!', ['Gurpreet', 'Get in the fucking trunk, Happy!']]][q]); c.leave = q === 2 ? 1 : 8;
      M.radio('Groom\'s mother', 'The bride\'s uncle is giving a speech. He\'s on 1987. Hurry.'); M.radio('Gurpreet', 'Do you think she\'ll be mad?'); M.radio('You', 'Bro, she\'s been standing next to your cousins for two hours. She\'s way past mad.');
      await M.go('Get him to the hall before the speech ends', end.x, end.z, { car: 1, r: 14, fail: watch }); G.timer = null; G.score = 3; await M.ride(a, false); const L = crowd(M, a.x, a.z, 12, 5, .2); L.forEach((o, i) => { o.pose = 3; o.pt = i; }); M.fireworks(14); M.audio.play('cheer'); const m = L[0]; m.name = 'Groom\'s mother';
      await M.talk('Groom\'s mother', [crease < 2 ? 'My son! Look at you! Not one crease! Who drove you?' : crease < 5 ? 'My son! What\'s that on your pants? Is that LADDOO?' : 'My son! Did you get hit by the horse?', ['Gurpreet', 'This guy, Mummy. He saved my life.'], 'You\'re single? You have a good job? You have a car. That\'s enough. Come inside, I have a niece.']);
      const tip = max(40, 260 - crease * 45); M.pay(tip, 'An envelope from his mother'); M.rep('street', 1); a.leave = 8;
    },
    after: () => [['Gurpreet', 'We\'re married! She laughed about the ring! Then she stopped laughing. Anyway, thank you, bro.']],
  },
  { // the goose
    id: 'goose', ok: 1, any: 1, who: 'Wendy', title: 'Gerald', sub: 'He knows what he did', win: 'Never speak of this', pay: 60,
    look: { parts: ['bun', 'jacket', 'glasses'], top: '#3a7a86', bot: '#39465a', hair: '#8a5a34', sk: 0, fem: true }, at: M => { const p = M.free(7345, -6655); return [p.x, p.z]; },
    ask: 'Excuse me! That goose has my car keys. I\'m serious. I\'ve been talking to him for an hour. He\'s not a good listener.', yes: 'I\'ll fight a goose for you',
    async go(M, a) {
      if (M.me.car) throw 'stop'; const me = M.me, G = M.G; a.keep = true; await M.lines(a, ['His name is Gerald. Everybody at the lake knows Gerald. The police know Gerald.', ['You', 'What did he do to the police?'], 'He won.']);
      const s = M.free(a.x + 14, a.z + 10), g = M.critters.add('goose', s.x, s.z); let grabs = 0, mad = 0, tired = 0, way = 0, hiss = 0, bite = 0, got = false; Object.assign(g, { hh: .7, hold: 1, home: s });
      g.mind = (c, dt) => { const d = hypot(c.x - me.x, c.z - me.z), to = atan2(me.x - c.x, me.z - c.z), H = hypot(c.x - s.x, c.z - s.z); let want = 0, dir = c.yaw; if (mad > 0) { mad -= dt; want = 5.9; dir = to; if (d < .9 && G.t > bite) { bite = G.t + 1.3; me.hp = max(12, me.hp - 7); M.audio.play('ouch'); M.audio.play('honk0', .5); G.shake = max(G.shake, .4); M.toast(pick(['He bit you', 'He bit you again', 'Right in the shin']), 1.6); mad = max(mad, .8); } } else if (tired > 0) { tired -= dt; want = 0; dir = to; } else if (d < 9) { want = 5.2; way += (random() - .5) * dt * 9; way *= .985; dir = to + PI + way + (H > 26 ? turn(atan2(s.x - c.x, s.z - c.z) - to - PI) * .8 : 0); }
        c.run = want > 1; c.v += (want - c.v) * min(1, dt * 5); c.yaw += turn(dir - c.yaw) * min(1, dt * 7); c.x += sin(c.yaw) * c.v * dt; c.z += cos(c.yaw) * c.v * dt; c.ph += c.v * dt * 9; c.up = 0; c.d = d; };
      try {
        const T = ['He dropped a sandwich. That\'s not even hers', 'He dropped somebody\'s phone. It has 40 missed calls', 'KEYS!']; let wait = 0; G.score = 1; G.tag = 'Gerald'; M.toast('Corner him, then grab him when he gets tired', 5); let run = 0;
        await M.until(() => got, dt => { G.goal = { x: g.x, z: g.z, r: 1, soft: 1 }; G.obj = mad > 0 ? 'RUN! He\'s coming for YOU' : tired > 0 ? 'He\'s tired. Grab him now!' : 'Chase Gerald'; G.note = `${grabs} of 3 grabs`; if (mad > 0) { if ((hiss -= dt) < 0) { hiss = 1.1; M.audio.play('hiss', .4); } return; } if (g.v > 3 && g.d < 9) { run += dt; if (run > 5.5) { run = 0; tired = 2.6; M.audio.play('hiss', .4); } } if (g.d < 1.35 && (wait -= dt) < 0 && (tired > 0 || g.v < 3 || random() < dt * 2)) { grabs++; wait = 1; tired = 0; M.audio.play('hit', .6); M.G.shake = .4; M.toast(T[grabs - 1], 3.5); if (grabs === 1) M.radio('Wendy', 'DON\'T look him in the eye! He takes it personally!'); if (grabs === 2) M.radio('Wendy', 'He\'s getting mad! That\'s his mad walk!'); if (grabs >= 3) got = true; else { mad = 5 + grabs * 1.5; run = 0; } } });
        G.goal = null; G.note = ''; mad = 0; tired = 60;
        await M.meet(a, 'Give Wendy her keys', ['My keys! And... why are they wet?', ['You', 'Don\'t ask'], 'You\'re bleeding a little.', ['You', 'You should see the goose'], 'The goose looks fine.', ['You', 'I know']]);
      } finally { g.mind = null; g.hold = 0; }
      M.pay(80, 'Goose fighting'); M.rep('street', 1);
    },
    after: () => [['Wendy', 'He\'s on my car. He\'s just standing on my car. He\'s looking at the house.']],
  },
  { // the riot at BCC
    id: 'riot', ok: 1, any: 1, who: 'Doug', title: 'Everything Must Go', sub: 'Bramalea City Centre is being emptied', win: 'The mall is still standing', pay: 300,
    look: { parts: ['cap', 'vest', 'beard'], top: '#1d2430', bot: '#15181d', hair: '#b9b4aa', sk: 0, wide: 1.2, fem: false }, at: M => { const p = M.free(BCC.x + sin(BCC.a) * 7, BCC.z + cos(BCC.a) * 7); return [p.x, p.z]; },
    ask: 'Hey! HEY! You look like you can fight! There\'s a riot in my mall! Kids in ski masks, all in black, cleaning out every clothing store! I called for backup and backup is on his LUNCH.', yes: 'How many of them?',
    async go(M, a) {
      const G = M.G, me = M.me; let r = null; a.keep = true; const lost = () => { if (!M.mallFun) throw { fail: 'You left. They took the rest' }; if (r.on?.fail) throw { fail: r.on.fail }; }, shout = (w, t) => M.radio(w, t), say = (w, t, o) => { r.face(w); return M.say(w, t, o); }, talk = async (w, L) => { r.face(w); await M.talk(w, L); };
      try {
        await M.lines(a, ['All of them! It was on their phones! "Free fits at BCC, four o\'clock, wear black!" Four o\'clock! They waited for school to finish!', ['You', 'They\'re STUDENTS?'], 'One of them asked me to validate his PARKING! Go! Stop them before they reach the doors! I\'ve got a bad knee and I make sixteen dollars an hour!']);
        await M.go('Get to the doors', BCC.x + sin(BCC.a) * 2, BCC.z + cos(BCC.a) * 2, { foot: 1, r: 3.4 }); await M.until(() => M.mallFun, () => { G.obj = 'Go inside Bramalea City Centre'; }); const fun = M.mallFun; r = fun.riot; r.begin(shout); M.audio.play('alarm'); M.radio('Doug', 'I locked the north doors! They all gotta come out THIS way! Stand your ground!'); M.toast('Punch: X, F or click. Every third punch hits harder', 5);
        r.run(14, 6); await M.until(() => { lost(); return r.on.got >= 7; }, () => { G.obj = 'Stop the looters before they reach the doors'; G.note = `${r.on.got} of 7 stopped   ${r.on.gone} of 6 got away`; if (!r.on.left && !r.list().some(w => w.st === 'run')) r.on.left = 4; });
        M.audio.play('win'); G.note = ''; r.on.mode = ''; M.radio('Doug', 'Good! GOOD! Now upstairs! They\'re in the shoes! Oh god, they\'re in the SHOES!'); M.radio('You', 'Why aren\'t you up here, Doug?'); M.radio('Doug', 'The escalator is going the wrong way for me, emotionally!');
        const w = fun.lead(/jd sports/i); G.obj = 'Get upstairs to JD Sports'; let there = 0; w?.then(() => { there = 1; }).catch(() => {}); await M.until(() => { lost(); return there; }, () => { G.obj = 'Get upstairs to JD Sports'; });
        M.radio('Looter', 'Yo, it\'s ONE guy! There\'s five of us! We\'re literally a basketball team!'); r.gang(5); await M.until(() => { lost(); return r.on.got >= 5; }, () => { G.obj = 'They want to fight. Fight them'; G.note = `${5 - r.on.got} left`; });
        G.note = ''; M.audio.play('win'); await M.wait(1.4); M.radio('Frostbite', 'Move. MOVE. Y\'all are embarrassing me. I\'m Frostbite. You know who I am?'); M.radio('You', 'You\'re a kid in a wool mask. In a mall. It\'s twenty-three degrees in here.'); await M.wait(1); r.boss(); await M.until(() => { lost(); return r.on.got >= 1; }, () => { G.obj = 'Beat Frostbite. Step aside when he charges'; });
        M.audio.play('blast', .3); G.shake = 1; await M.wait(1.8); r.lineUp(7); G.obj = ''; await talk('Frostbite', ['Okay. Okay! Mask\'s off! It was so ITCHY, bro!', ['You', 'How old are you?'], 'Grade eleven.', ['You', 'And what\'s Frostbite\'s real name?'], '...Brayden.']);
        const c1 = await say('Frostbite', 'Just let us go, man. It\'s only clothes.', ['ONLY clothes. Exactly. Look around, Brayden', 'You\'re not even gangsters', 'What\'s in the bag?']);
        await talk('Frostbite', [
          [['You', 'You hit forty stores. FORTY. You took jackets, you took jeans, one of you took a single left shoe.'], 'It was on display...', ['You', 'You know what nobody touched? The comic store. The card store. The calendar guy is just STANDING there, Brayden. He\'s hurt.']],
          [['You', 'Real gangsters don\'t have a school bag with a lunch in it. Is that a NOTE from your mom?'], 'Don\'t read it.', ['You', '"Have a great day, my little wolf."'], 'Bro. BRO. Not in front of the guys.'],
          ['Shoes. Hoodies. A belt. Another belt.', ['You', 'You\'re wearing a belt.'], 'It\'s for my OTHER pants.', ['You', 'You stole those too!'], '...Yeah.'],
        ][c1]);
        await talk('You', [['You', 'All these years I hear, "they\'re looting, they\'re desperate." Desperate for WHAT? Slides? Nobody in the history of looting ever ran out of a store with a book.'], ['Looter', 'There\'s no bookstore in here, though.'], ['You', 'There\'s a LIBRARY across the road! It\'s FREE! You can loot it LEGALLY! They give you a CARD!'], ['Looter', 'Wait. It\'s free? Like, free free?'], ['You', 'You put on a ski mask to rob a mall and you never robbed the one place that wants you to take the shit home!'], ['Frostbite', 'I do have an essay due tomorrow.']]);
        const c2 = await say('Frostbite', 'So... what happens to us?', ['Put it all back. FOLDED', 'Call your moms. On speaker', 'Everybody takes out one book']);
        if (c2 === 0) await talk('Frostbite', ['Folded? Bro, I don\'t know how to fold a hoodie.', ['You', 'Then today you learn. Sleeves in. No. In. IN, Brayden.'], ['Looter', 'Is it bad that this is kind of relaxing?'], ['You', 'Keep folding.']]);
        else if (c2 === 1) { await talk('Frostbite', ['No. No no no. Send me to jail. Please. JAIL.', ['Brayden\'s mom', 'Brayden? Why are you calling? You\'re at robotics.'], 'Hi, Mom.', ['Brayden\'s mom', 'Why do I hear a food court?'], ['You', 'Ma\'am, your little wolf robbed forty stores.'], ['Brayden\'s mom', 'I am putting on my shoes.'], 'She\'s putting on her SHOES, bro! You killed me! You actually killed me!']); }
        else await talk('Frostbite', ['What book?', ['You', 'Any book. And I\'m gonna ask you about it.'], ['Looter', 'Can it be one with pictures?'], ['You', 'It can be one with pictures.'], ['Looter', 'Okay, this is actually the best riot I\'ve been to.']]);
        M.rep('street', 1); M.flag('frostbite', c2 + 1); r.end(); M.leaveRoom(); await M.wait(.6); a.pose = 3; M.audio.play('cheer'); await M.lines(a, ['You did it! You saved the mall! I\'m gonna tell everybody I helped!', ['You', 'You were outside, Doug.'], 'I was securing the outside!']); a.pose = 0; M.pay(150, 'From the store owners');
      } catch (e) { r?.end(); M.leaveRoom(); throw e; } finally { r?.end(); }
    },
    after: M => [['Doug', M.has('frostbite') === 3 ? 'The library called ME. Seven kids in black jackets, sitting in the kids\' section, reading. The lady is scared. I told her it\'s fine.' : M.has('frostbite') === 2 ? 'Brayden\'s mom came. She took him by the ear past the Foot Locker, the Aldo and the food court. People clapped.' : 'Every hoodie is folded. It\'s never looked this good. The Gap wants to hire Brayden.']],
  },
];
