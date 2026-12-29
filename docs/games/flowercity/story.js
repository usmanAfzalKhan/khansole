// The people of Flower City and what they need. Every character here is made up.
const pl = (M, n) => { const p = M.W.places.find(p => p.n === n), a = !p && M.W.areas.find(a => a.name === n); return p ? { x: p.x, z: p.z, n } : { x: a.c[0], z: a.c[1], n }; };
const spot = (M, name, x, z) => { const s = M.shopAt(name, x, z), k = M.kerb(s.x, s.z); return { ...s, kx: k.x, kz: k.z }; };
const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export const missions = [
  {
    id: 'back', who: 'Jaz', title: 'Back on the block', sub: 'Meet the neighbourhood again', win: 'Welcome home', pay: 25,
    look: { parts: ['cap', 'hair', 'hood'], top: '#7a2348', sk: 3, tall: 1.02 }, at: () => [2, 6],
    ask: 'No way. You are back? Mount Pleasant has not been the same. Come for a drive, I will show you what is new.', yes: 'Let us go',
    async go(M, a) {
      a.follow = true; M.toast(`${M.key('y')} gets you in the car`, 6); await M.ride(a);
      const sq = M.W.square, k = M.kerb(sq[0] + 40, sq[1] + 30);
      M.toast('Follow the yellow arrows', 5);
      await M.go('Drive to the village square', k.x, k.z, { car: 1, r: 10 });
      await M.lines(a, ['There it is. The square, the library, the GO station. Same as ever.', 'Hop out. Let us stand by the water for a second.']);
      await M.ride(a, false); a.follow = true;
      const p = M.free(sq[0] + 6, sq[1] + 20); await M.go('Walk to the square', p.x, p.z, { foot: 1, r: 5 });
      await M.lines(a, ['Here is my idea. A block party, right here, like when we were kids.', ['You', 'Who would come?'], 'Everyone, if you help them out first. People around here remember a favour.', 'Look for the big sunflowers floating over people. Those are the ones who could use a hand.']);
    },
  },
  {
    id: 'coffee', who: 'Priya', title: 'Double double', sub: 'Study fuel for the library', win: 'Brains switched on', pay: 30,
    look: { parts: ['long', 'glasses', 'pack'], top: '#1f5c57', sk: 2 }, at: () => [107, 1046],
    ask: 'Exam tomorrow, six of us in the library, and nobody has slept. Could you grab our drinks before we all crash?', yes: 'What are you having?',
    async go(M, a) {
      await M.lines(a, ['Two orders, two places, both in the village. One coffee tray, one bubble tea tray.', 'Be quick, or the tea goes warm.']);
      const c = spot(M, "Mother's Cup"), b = spot(M, 'Grab Bubble Tea');
      M.G.timer = 210; M.G.late = 'The drinks went cold';
      await M.pickUp(`Pick up the coffee at ${c.name}`, c.x, c.z, 'Take the coffee tray');
      await M.pickUp(`Pick up the tea at ${b.name}`, b.x, b.z, 'Take the bubble tea');
      await M.meet(a, 'Bring the drinks to Priya', ['You are a legend. Mine is the one with extra pearls.', 'A block party? I will bring the whole study group.']);
    },
  },
  {
    id: 'train', who: 'Mr. Fernandes', title: 'The 5:42', sub: 'He cannot miss this train', win: 'Doors closing, he made it', pay: 40,
    look: { parts: ['hair', 'glasses'], top: '#e0dcd0', hair: '#8b8580', sk: 3 }, at: () => [430, 640],
    ask: 'Excuse me, my car will not start. My daughter graduates downtown tonight and the train leaves in minutes. Please, can you drive me to the GO?', yes: 'Get in',
    async go(M, a) {
      a.follow = true; await M.ride(a); M.G.timer = 135; M.G.late = 'The train left without him'; M.G.tag = 'Train leaves in';
      const s = pl(M, 'Mount Pleasant GO'), k = M.kerb(s.x, s.z);
      const talk = M.until(() => near(M.me, k) < 420).then(() => M.toast('Mr. Fernandes: "I can see the tracks!"', 4), () => { });
      await M.go('Get Mr. Fernandes to the GO station', k.x, k.z, { car: 1, r: 12 }); M.G.timer = null; await talk;
      M.audio.play('train'); await M.ride(a, false);
      await M.lines(a, ['We made it! I will tell her a stranger got me here.', 'No. A neighbour. I will tell her a neighbour.']);
      a.leave = 8;
    },
  },
  {
    id: 'cricket', who: 'Coach Dev', title: 'Tape ball', sub: 'One bat, ten balls', win: 'What a knock', pay: 45,
    look: { parts: ['turban', 'beard', 'vest'], top: '#2d4a6b', hair: '#c43d2e', sk: 2 }, at: M => { const f = field(M); return [f.x - 9, f.z + 6]; },
    ask: 'You. Can you bat? My opener is stuck in traffic and the other team is already laughing.', yes: 'Hand me the bat',
    async go(M, a) {
      const f = field(M), bowler = M.actor('Ravi', f.x, f.z - 18, { parts: ['hair'], top: '#8c2f2a', sk: 3 }); bowler.keep = true;
      const crowd = [];
      for (let i = 0; i < 9; i++) { const t = i / 9 * 6.28 + .3, c = M.actor(chat.names[i * 3], f.x + Math.sin(t) * 24, f.z + Math.cos(t) * 24 - 6); c.keep = true; c.yaw = t + Math.PI; crowd.push(c); }
      await M.lines(a, ['Ten balls. We need twenty. Three wickets and we are done.', 'Watch it off the bounce, then swing as it reaches you. Early or late sends it to the side.']);
      if (M.me.car) throw 'stop';
      const r = await M.cricket({ x: f.x, z: f.z, yaw: Math.PI, bowler, need: 20, balls: 10 });
      if (r < 0) M.fail('Twenty was the target. Coach Dev says try again');
      crowd.forEach(c => c.pose = 3); bowler.pose = 3; M.audio.play('cheer');
      await M.lines(a, [`${r} runs! Where have you been hiding?`, 'The whole team is coming to your party. We eat a lot, be warned.']);
    },
  },
  {
    id: 'courier', who: 'Kofi', title: 'Hot and on time', sub: 'Three dinners, one driver', win: 'Every box still hot', pay: 60,
    look: { parts: ['hair', 'beard', 'apron'], top: '#28302c', sk: 5 }, at: M => { const s = M.shopAt("Junior's"); return [s.x + 3, s.z + 1]; },
    ask: 'My driver called in sick and I have three dinners going cold on the counter. You have a car, right?', yes: 'Load me up',
    async go(M, a) {
      await M.lines(a, ['Three stops. Leave each box at the marker.', 'Drive like there is soup in the back. Because there is soup in the back.']);
      const stops = [['Fairhill Parkette', 'the family by Fairhill Parkette'], ['Mount Pleasant Village Community Centre', 'the night class at the community centre'], ['Cassie Campbell Community Centre', 'the swim team at Cassie Campbell']]; let left = 3, hits = 0;
      M.G.timer = 560; M.G.late = 'Dinner went cold'; M.G.hitCb = v => { if (v > 6) { hits++; M.toast('Careful, the soup!', 2.5); } };
      for (const [n, who] of stops) { M.G.note = `${left} left to deliver`; const p = pl(M, n), k = M.kerb(p.x, p.z), s = { x: k.x + Math.cos(k.yaw) * -4, z: k.z + Math.sin(k.yaw) * 4 }; await M.pickUp(`Take dinner to ${who}`, s.x, s.z, 'Drop off dinner'); left--; M.toast(left ? 'Delivered. Next one' : 'All delivered', 2.5); }
      M.G.timer = null; M.G.note = ''; M.G.hitCb = null;
      if (hits < 3) M.pay(20, 'Not a drop of soup spilled');
    },
  },
  {
    id: 'dog', who: 'Mei', title: 'Biscuit is missing', sub: 'Small dog, big adventure', win: 'Good boy', pay: 50,
    look: { parts: ['hair', 'bun'], top: '#c98a2b', sk: 0, tall: .94 }, at: () => [-10, -345],
    ask: 'Have you seen a small brown dog with a red collar? Biscuit slipped out of the gate and he never goes far. He has gone far.', yes: 'I will find him',
    async go(M, a) {
      await M.lines(a, ['He loves kids, water, and stealing sandwiches. Ask around the schoolyard first.']);
      const p1 = pl(M, 'McCrimmon Middle School'), k1 = M.kerb(p1.x, p1.z), w1 = M.actor('Tobi', k1.x + 4, k1.z + 4, { parts: ['hair', 'pack'], sk: 4, tall: .86 });
      await M.meet(w1, 'Ask around near McCrimmon school', ['A brown dog? He ate my sandwich!', 'Then he ran off toward the little park. Fiddlers Green.']);
      const p2 = pl(M, 'Fiddlers Green Parkette'), w2 = M.actor('Mrs. Okafor', p2.x, p2.z, { parts: ['hair', 'bun', 'kameez'], sk: 5 });
      await M.meet(w2, 'Look in Fiddlers Green Parkette', ['Oh, that charming thief. He said hello to everybody.', 'He heard the splash from the pool at Cassie Campbell and off he went.']);
      const p3 = pl(M, 'Cassie Campbell Community Centre'), k3 = M.kerb(p3.x, p3.z), s = M.free(k3.x + 8, k3.z + 8), D = M.dog;
      D.on = D.g.visible = true; D.a = { x: s.x, z: s.z, yaw: 0, ph: 0, am: 0 }; D.to = { x: s.x, z: s.z };
      const bark = { t: 0 }, woof = dt => { bark.t -= dt; if (bark.t < 0 && near(M.me, D.a) < 90) { bark.t = 2.6; M.audio.play('bark'); } };
      M.G.rule = woof; await M.go('Follow the barking at Cassie Campbell', s.x, s.z, { foot: 1, r: 3 });
      D.to = null; M.toast('Biscuit is following you', 4); M.audio.play('bark');
      await M.meet(a, 'Take Biscuit home to Mei', ['Biscuit! You ridiculous animal. Come here.', 'He smells like a pool and a sandwich. Thank you. We will both be at the party.']);
    },
  },
  {
    id: 'test', who: 'Ms. Singh', title: 'Road test', sub: 'Mirrors, signals, patience', win: 'You passed', pay: 60,
    look: { parts: ['long', 'glasses'], top: '#e0dcd0', sk: 2 }, at: () => [790, 470],
    ask: 'I run a driving school and I need a clean example lap for my students. No speeding, no red lights, no bumps. Think you can manage?', yes: 'Watch me',
    async go(M, a) {
      await M.lines(a, ['Four checkpoints. Stay near the limit on your screen, and stop for red.', 'Three mistakes and we go back to the start.']); await M.ride(a);
      let bad = 0, over = 0, wait = 0; const last = {}, slip = s => { if (wait > 0) return; wait = 4; bad++; M.audio.play('fail'); M.toast(`${s}. Mistake ${bad} of 3`, 4); M.G.note = `Mistakes: ${bad} of 3`; };
      M.G.note = 'Mistakes: 0 of 3'; M.G.hitCb = () => { if (Math.hypot(M.car.vx, M.car.vz) > 2.5) slip('You hit something'); };
      M.G.rule = dt => {
        wait -= dt; if (!M.me.car) return; const q = M.W.nearRoad(M.car.x, M.car.z, 14, r => r.c < 6); M.G.limit = q ? [70, 60, 50, 40, 40, 30][q.r.c] : 30;
        const v = Math.hypot(M.car.vx, M.car.vz) * 3.6; over = v > M.G.limit + 12 ? over + dt : 0; if (over > 2.2) { over = 0; slip('Too fast'); }
        const fx = Math.sin(M.car.yaw), fz = Math.cos(M.car.yaw);
        for (const h of M.W.heads) { const rx = M.car.x - h.x, rz = M.car.z - h.z; if (Math.abs(rx) > 40 || Math.abs(rz) > 40) continue; const i = M.W.heads.indexOf(h), f = rx * h.dx + rz * h.dz, side = Math.abs(rx * -h.dz + rz * h.dx); if (fx * h.dx + fz * h.dz > .8 && side < h.w && last[i] < -8 && f >= -8 && v > 12 && M.W.lightFor(h.s, h.g, M.G.t) === 2) slip('That was a red light'); last[i] = f; }
      };
      const F = { fail: () => bad >= 3 && 'Three mistakes. Ms. Singh wants another try' };
      for (const [n, t] of [['Worthington Park', 'Drive to Worthington Park'], ['Fairhill Parkette', 'Now over to Fairhill Parkette'], ['Fletchers Parkette', 'Back down to Fletchers Parkette']]) { const p = pl(M, n), k = M.kerb(p.x, p.z); await M.go(t, k.x, k.z, { r: 12, ...F }); }
      const e = spot(M, 'Wild Wing'); await M.go('Park back at the plaza', e.kx, e.kz, { car: 1, r: 10, ...F }); M.G.rule = M.G.hitCb = null; M.G.limit = 0; M.G.note = ''; await M.ride(a, false);
      await M.lines(a, [bad ? `Only ${bad} mistake${bad > 1 ? 's' : ''}. Better than most of this city.` : 'Not one mistake. I may actually cry.', 'I will handle parking at your party. You will thank me.']);
    },
  },
  {
    id: 'taxi', who: 'Tariq', title: 'Cover my shift', sub: 'Three rides across town', win: 'Five stars', pay: 80,
    look: { parts: ['cap', 'hair', 'beard'], top: '#5a7a5c', sk: 2 }, at: M => { const s = M.shopAt('Tim Hortons', 1357, 82); return [s.x - 3, s.z + 2]; },
    ask: 'My little one has a school play tonight and I have three rides booked. Cover for me? The fares are yours.', yes: 'Go, I have got this',
    async go(M, a) {
      await M.lines(a, ['Three rides. Be kind, keep it smooth. After this you can give rides any time from the pause menu.']); a.leave = 7;
      const R = [['Nadia', 'Olde Town Pharmacy', 'Nelson Mandela Public School', 'I teach grade four. I need a quiet car and a miracle.'], ['Big Luke', 'Fandor Pharmacy', 'Chinguacousy Sandalwood Community Park', 'I told my friends I would jog there. Drop me one street early.'], ['Grandpa Wen', 'Shoppers Drug Mart', 'Robert Post Park', 'When I moved here this was all corn. Now I play chess where the corn was.']]; let i = 0;
      for (const [n, from, to, line] of R) {
        M.G.note = `Ride ${++i} of 3`; const f = spot(M, from), p = M.actor(n, f.kx + 2, f.kz + 2); p.keep = true; p.pose = 8; await M.go(`Pick up ${n} at ${f.name}`, f.kx, f.kz, { car: 1, r: 10 }); p.pose = 0; await M.ride(p);
        const t = pl(M, to), k = M.kerb(t.x, t.z); M.toast(`${n}: "${line}"`, 8); let bumps = 0; M.G.hitCb = () => { bumps++; M.toast(chat.ouch[bumps % chat.ouch.length], 3); }; await M.go(`Take ${n} to ${to}`, k.x, k.z, { car: 1, r: 10 }); M.G.hitCb = null; await M.ride(p, false); p.leave = 6; M.pay(Math.max(6, 18 - bumps * 4), `from ${n}`);
      }
    },
  },
  {
    id: 'party', who: 'Jaz', title: 'The whole block', sub: 'Everyone said yes', win: 'Mount Pleasant forever', pay: 200,
    look: { parts: ['cap', 'hair', 'hood'], top: '#7a2348', sk: 3, tall: 1.02 }, at: M => [M.W.square[0] + 5, M.W.square[1] + 21],
    ask: 'Everybody said yes. Everybody! Tonight is the night. I just need food, cake and a lot of noise.', yes: 'Give me the list',
    async go(M, a) {
      await M.lines(a, ['Samosas, a cake, and the big speaker from Coach Dev. Then back here before the sun is gone.']); M.G.hour = Math.max(17.5, Math.min(M.G.hour, 18.2));
      const s = spot(M, 'Nimit Bakehouse'), c = spot(M, 'Fortinos'); await M.pickUp(`Pick up the sweets at ${s.name}`, s.x, s.z, 'Take the box of sweets'); await M.pickUp(`Pick up the cake at ${c.name}`, c.x, c.z, 'Take the cake');
      const f = field(M); await M.pickUp('Get the speaker from the cricket ground', f.x + 6, f.z + 6, 'Take the speaker');
      const q = M.W.square, crowd = M.crowdAt(q[0], q[1], 26, 13); await M.meet(a, 'Bring it all back to the square', ['You did it. Look around. Everyone you helped, and everyone they know.', ['You', 'I only drove around a bit.'], 'That is what a neighbour is. Now look up.']);
      M.G.hour = 20.9; for (const p of crowd) p.pose = Math.random() < .7 ? 3 : 8; a.pose = 3; M.audio.play('cheer'); M.obj('Enjoy the party'); M.fireworks(17); const end = M.G.t + 18; await M.until(() => M.G.t > end); M.audio.play('cheer');
    },
  },
];
function field(M) { const p = pl(M, 'Creditview Sandalwood Park'); let b = null, d = 900; for (const a of M.W.areas) if (a.k === 2) { const q = Math.hypot(a.c[0] - p.x, a.c[1] - p.z) + (/cricket/.test(a.sport || '') ? -400 : 0); if (q < d) { d = q; b = a; } } return b ? { x: b.c[0], z: b.c[1] + 9 } : p; }

export const chat = {
  names: ['Aman', 'Simran', 'Marcus', 'Leila', 'Chidi', 'Rosa', 'Harpreet', 'Yusuf', 'Anika', 'Devon', 'Mina', 'Omar', 'Grace', 'Ravi', 'Tanya', 'Kwame', 'Ines', 'Jaspreet', 'Noor', 'Theo', 'Fatima', 'Andre', 'Kiran', 'Sofia', 'Bilal', 'Joy', 'Arjun', 'Hana'],
  hello: ['Hey, how is it going?', 'Oh, hi there!', 'Nice day for a walk, eh?', 'Hey neighbour.', 'Hi! Do I know you from somewhere?'],
  ask: ['What is up?', 'What can I do for you?', 'Got a minute, sure.'], more: ['Anything else?', 'What else is new?', 'Go on.'],
  hood: ['I like it here. You hear five languages before you finish your coffee.', 'The snow gets shovelled by whoever wakes up first. That is the deal on my street.', 'It was farm fields not that long ago. Now try to find parking at the plaza.', 'Kids play street hockey right there. Someone yells "car" and everybody moves.', 'You can hear the GO train from my kitchen. I set my clock by it.', 'Summer nights, the whole park is out playing cricket until you cannot see the ball.', 'They call Brampton the Flower City. Keep an eye out for sunflowers in the parks.'],
  food: ['You have to try @. Go hungry.', 'My whole family swears by @.', '@. Order more than you think you need.', 'If it were me? @, no question.'],
  nice: ['I like your jacket', 'Have a great day', 'Your street looks lovely'], thanks: ['Ha, you just made my day.', 'Aw, thank you! That is so kind.', 'See, this is why I live here.'], bye: ['Take care!', 'See you around.', 'Later, neighbour.', 'Stay warm!'],
  dodge: ['Whoa! Slow down!', 'Hey, I am walking here!', 'There are kids around!', 'Nice driving. Not.', 'Watch the road, buddy!'], ouch: ['Easy, I just ate!', 'My coffee!', 'Was that the kerb?', 'I would like to arrive in one piece.'],
  shop: ['Hi, welcome in! What can I get you?', 'Hey! What are you having?', 'Good to see you. What will it be?'], enjoy: ['Enjoy!', 'There you go. Have a good one.', 'Careful, it is hot.'], open: ['Hi, welcome in. Let me know if you need anything.', 'Hello! We are just setting up, have a look around.', 'Hey there. Nothing on sale today, but it is good to see you.'],
  menu: { cafe: [['Coffee', 3], ['Hot chai', 4], ['Muffin', 4]], ice: [['One scoop', 4], ['Sundae', 7]], bakery: [['Box of sweets', 9], ['Fresh bread', 5]], pizza: [['Slice', 5], ['Whole pizza', 14]], food: [['Lunch special', 11], ['Snack', 6], ['Cold drink', 3]], shop: [['Water', 2], ['Chips', 3], ['Fruit', 4]] },
};
