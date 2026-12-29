// The people of Flower City and what they need. Every character here is made up.
const pl = (M, n) => { const p = M.W.places.find(p => p.n === n), a = !p && M.W.areas.find(a => a.name === n); return p ? { x: p.x, z: p.z, n } : { x: a.c[0], z: a.c[1], n }; };
const spot = (M, name, x, z) => { const s = M.shopAt(name, x, z), k = M.kerb(s.x, s.z); return { ...s, kx: k.x, kz: k.z }; };
const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/* ------------------------------------------------------------------ making a deal
   Almost every problem has a price. You can pay, haggle, trade something you carry, find out what they really want, use your name, or fight. */
export const GOODS = { watch: 'gold watch', sneaks: 'sealed sneakers', bat: 'signed cricket bat', bangles: 'gold bangles' };
const holds = (M, k) => (M.SV.goods?.[k] || 0) > 0, street = M => M.SV.rep?.street || 0;
const gain = (M, k) => { M.SV.goods ??= {}; M.SV.goods[k] = (M.SV.goods[k] || 0) + 1; M.toast(`You got: ${GOODS[k]}. You can trade it later`, 6); M.save(); };
const lose = (M, k) => { M.SV.goods[k]--; M.save(); };
const shadeAt = (M, x, z) => M.W.shade.reduce((b, s) => Math.hypot(s.x - x, s.z - z) < Math.hypot(b.x - x, b.z - z) ? s : b);
async function deal(M, who, o) {
  let price = o.ask, pat = 3, soft = false, line = o.line, tried = false; const floor = Math.max(5, Math.round(o.ask * (o.floor || .55) * (1 - Math.min(4, Math.max(0, street(M))) * .06)));
  for (;;) {
    const cash = M.SV.money, T = [], A = [], add = (t, f) => { T.push(t); A.push(f); };
    if (cash >= price) add(`Pay $${price}`, 'pay');
    const low = Math.min(cash, Math.round(price * .6 / 5) * 5); if (pat > 0 && low >= 5 && low < price) add(`Offer $${low}`, 'low');
    for (const k in o.goods || {}) if (holds(M, k)) add(`Trade the ${GOODS[k]}`, k);
    if (o.soft && !soft) add(o.soft[0], 'soft');
    if (o.tough && !tried) add(`${o.tough[0]}${street(M) >= o.tough[1] ? '' : ' (bluff)'}`, 'tough');
    add(o.fight || 'Walk away', o.fight ? 'fight' : 'walk');
    const c = A[await M.say(who, line, T)];
    if (c === 'pay') { M.pay(-price, who); await M.say(who, o.yes || 'Pleasure doing business.'); return 'pay'; }
    if (c === 'low') { if (low >= floor) { M.pay(-low, who); await M.say(who, o.low || 'You are robbing me. Fine. Give it here before I change my mind.'); return 'pay'; } pat--; price = Math.max(floor, Math.round((price + low) / 2 / 5) * 5); line = pat ? [`$${low}? My mother would slap me. $${price}.`, `You are funny. $${price}, and I am losing money.`][pat % 2] : `$${price}. That is the last number you will hear from me.`; continue; }
    if (c === 'soft') { soft = true; price = Math.max(5, Math.round(price * (o.soft[2] ?? .6) / 5) * 5); await M.talk(who, o.soft[1]); line = `So. $${price}. For you.`; continue; }
    if (c === 'tough') { tried = true; if (street(M) >= o.tough[1]) { await M.say(who, o.tough[2]); return 'tough'; } price = Math.round(price * 1.2 / 5) * 5; line = `Am I supposed to know who you are? $${price} now. That is the attitude tax.`; continue; }
    if (c === 'fight' || c === 'walk') return c;
    lose(M, c); await M.say(who, o.goods[c]); return 'trade';
  }
}
const brawl = async (M, x, z, kinds, text, line, who) => { const f = gang(M, x, z, kinds, 8); if (line) M.radio(who, line); M.fight.alertAll(); await M.clear(text, f); M.me.hp = Math.min(100, M.me.hp + 35); return f; };
const roadside = (M, x, z, dx = 3) => { const k = M.kerb(x, z); return { k, p: M.free(k.x + Math.cos(k.yaw) * dx, k.z - Math.sin(k.yaw) * dx) }; };

export const missions = [
  {
    id: 'cooler', who: 'Priya', title: 'Keep It Cold', sub: 'They towed a nurse', win: 'He made it to morning', pay: 60,
    look: { parts: ['long', 'glasses', 'pack'], top: '#1f5c57', sk: 2 }, at: () => [107, 1046],
    ask: 'Are you busy? I am a home nurse. Viper towed my car while I was inside with a patient. His insulin is in a cooler on the back seat.', yes: 'How long does he have?',
    async go(M, a) {
      await M.lines(a, ['Mr. Bains is eighty-one. He should have had it an hour ago.', ['You', 'So call an ambulance'], 'I did. Four hours. I called Viper too. They put me on hold, and the hold music was a man laughing.', 'The driver is Dale. He parks by the GO to do his paperwork. Do whatever you have to do. I did not say that, I am a nurse.']);
      M.G.score = 1; M.G.timer = 420; M.G.tag = 'Mr. Bains has'; M.G.late = 'You were too late. Priya had to call the hospital';
      const { p } = roadside(M, 440, 1192), d = M.actor('Dale', p.x, p.z, { parts: ['cap', 'beard', 'vest'], top: '#c2571b', sk: 0, wide: 1.15 }); d.keep = true;
      await M.meet(d, 'Find Dale near the GO station', ['Lot is closed. Office is closed. I am closed.', ['You', 'There is medicine in that car, bro. A man is dying'], 'Yeah? Last week a guy told me his grandma was in the trunk. She was not in the trunk.']);
      const r = await deal(M, 'Dale', { ask: 180, line: 'Release fee is $180. I do not make the rules, I just hide behind them.', goods: { watch: 'Is this real? No, do not tell me. Take the cooler. Take the whole car.', sneaks: 'Size eleven? My son is size eleven. Okay. Go, take it.' },
        soft: ['Why do you work for Vic?', [['You', 'You do not look like you enjoy this'], 'I have two kids and a truck payment. Vic holds my licence in his desk. If I give things back for free, I do not drive. If I do not drive, I do not see my kids.', ['You', 'He took your licence?'], 'He took everybody\'s. That is how he hires.'], .4],
        tough: ['You know what happened at the GO lot, right?', 3, 'That was YOU? Take it. Take it! I never saw you. I have bad eyes. I am blind, actually.'], fight: 'Take it from him' });
      if (r === 'fight') { M.flag('dale', 'hurt'); M.gone(d); await brawl(M, p.x, p.z, ['goon', 'goon', 'rusher'], 'Deal with Dale and his friends', 'Boys! We got a hero!', 'Dale'); M.rep('street', 1); }
      else { M.flag('dale', 'fair'); d.leave = 9; }
      const q = M.free(p.x + 5, p.z + 4); await M.pickUp('Grab the cooler', q.x, q.z, 'Take the insulin');
      if (r === 'fight') { const t = trucks(M, 1); M.radio('Priya', 'What is that noise? Is that a truck? Do not drop it! It has to stay cold!'); M.G.hitCb = v => { if (v > 7) M.toast('Priya: "The cooler! Careful!"', 3); }; await M.chase('Lose the truck. The clock is still running', t); M.G.hitCb = null; }
      const h = roadside(M, 300, 330), pr = M.actor('Priya', h.p.x, h.p.z, { parts: ['long', 'glasses', 'pack'], top: '#1f5c57', sk: 2 }); pr.keep = true; await M.meet(pr, 'Bring the insulin to Priya at Mr. Bains\'s house', ['Give it, give it. Okay. Okay, he is breathing better.', ['You', 'Is he going to be alright?'], 'He just told me your jacket is ugly. So, yes.']); M.G.timer = null;
    },
    after: M => [['Priya', M.has('dale') === 'hurt' ? 'He is fine. The driver you hit has two broken fingers and two kids. I know because I am the one who bandaged him. I am not judging. I just thought you should know.' : 'He is fine. The driver came by after. He stood at the door with his hat in his hands and did not know what to say. Whatever you said to him, it worked.']],
  },
  {
    id: 'basement', who: 'Mr. Fernandes', title: 'Nine Men, One Bathroom', sub: 'Somebody sleeps outside tonight', win: 'Nobody is happy. That means it was fair', pay: 90,
    look: { parts: ['hair', 'glasses'], top: '#e0dcd0', hair: '#8b8580', sk: 3 }, at: () => [430, 640],
    ask: '[Young man|Young lady]. My landlord is changing the locks tonight. Nine of us live in that basement. He says we did not pay. We paid. Every month, in cash.', yes: 'Take me to him',
    async go(M, a) {
      M.G.score = 1; a.follow = true; await M.ride(a); M.radio('Mr. Fernandes', 'I was an accountant for thirty years. Now I share a shower schedule with a man who sings.'); M.radio('Mr. Fernandes', 'Nine men, one bathroom. We have a spreadsheet. I made the spreadsheet.');
      const { k, p } = roadside(M, 60, 610); await M.go('Drive Mr. Fernandes to the house', k.x, k.z, { car: 1, r: 12 }); const g = M.actor('Gus', p.x, p.z, { parts: ['hair', 'vest'], top: '#6d6a4a', sk: 0, wide: 1.2, hair: '#8b8580' }); g.keep = true; await M.ride(a, false);
      await M.meet(g, 'Talk to the landlord', ['Good, he brought a bodyguard. Listen to me. Four months they have not paid.', ['Mr. Fernandes', 'We gave it to your nephew! Every month!'], 'My nephew is in Cancun!', ['You', '...With their rent'], '{bruh}Oh, that little shit.', 'It does not matter. The bank takes this house on Friday. If they sleep here tonight I cannot sell it, and then I am in a basement too.']);
      const c = await M.say('Gus', 'I am not a bad guy. I am a guy with a mortgage. So what do you want me to do?', ['How much stops this?', 'They stay, or you and I have a problem', 'He is right, Mr. Fernandes. You have to go']);
      let end = '';
      if (c === 0) { const r = await deal(M, 'Gus', { ask: 400, floor: .5, line: '$400 holds the bank until spring. Then they pay me, not the nephew.', yes: 'Okay. Okay! I will call the bank. Nobody moves.', goods: { watch: 'This holds the bank for a year. Where did you even get this? Never mind.', bangles: 'These are somebody\'s mother\'s. I will hold them. I will not sell them. My word.' }, soft: ['Give them the nephew\'s car', [['You', 'He is in Cancun. Where is his car?'], 'In my garage. A Charger. Orange. It looks like a traffic cone.', ['You', 'Sell the cone'], 'You are an evil genius.'], .35], tough: ['I know people at the paper', 4, 'No papers! No papers. They stay until spring. We shake on it.'] }); end = r === 'walk' ? 'out' : 'stay'; }
      else if (c === 1) { M.rep('street', 1); await M.say('Gus', 'You are threatening me? In front of my own recycling? Fine. They stay. But when I lose this house, you remember who took it.'); end = 'force'; }
      else end = 'out';
      if (end === 'out') { await M.talk('Mr. Fernandes', ['I see.', ['You', 'I am sorry, uncle'], 'It is fine. I will make a new spreadsheet.']); }
      M.radio('Gus', 'Oh, you have got to be kidding me. Not these guys. I called them this morning, before we were friends!'); const t = roadside(M, k.x + 24, k.z + 18), w = M.actor('Tow boss', t.p.x, t.p.z, { parts: ['cap', 'jacket'], top: '#26303f', sk: 1, wide: 1.2 }); w.keep = true;
      await M.meet(w, 'Viper is here for the tenants\' cars. Talk to them', ['Nine cars. Work order says tow all nine. I love basements.']);
      const r2 = await deal(M, 'Tow boss', { ask: 150, line: '$150 and I drive around the block until I forget.', soft: ['Gus called you. Gus cancels', [['Gus', 'Cancel! I cancel!'], 'There is a cancellation fee. There is always a cancellation fee.'], .5], goods: { sneaks: 'Are those real? Bro. Have a beautiful night.' }, tough: ['Say my name to Vic. Go ahead', 4, 'Oh. It is you. Boys, back in the truck. Back in the truck!'], fight: 'Try towing me' });
      M.gone(w); if (r2 === 'fight') await brawl(M, t.p.x, t.p.z, ['goon', 'rusher', 'goon', 'flank'], 'Protect their cars', 'Tow HIM!', 'Tow boss');
      M.flag('basement', end); await M.talk('Mr. Fernandes', { stay: ['Nine men will sleep tonight because you can count. I respect that.', 'Take this. It is not money. It is a signed bat. My son played for the province once.'], force: ['Thank you. I think. He is not a bad man, you know. He is just next.', 'Take this bat. My son signed it. You seem like someone who solves things with a bat.'], out: ['You still saved the cars. We can sleep in cars. We have done it before.', 'Take my son\'s bat. I do not have a wall to hang it on.'] }[end]); gain(M, 'bat');
    },
    after: M => [['Mr. Fernandes', { stay: 'Good news. We found the nephew. Bad news, he wants to move into the basement. Ten men now. I have updated the spreadsheet.', force: 'The bank took the house. Gus sleeps in our friend\'s basement now. He is number four on the shower schedule. He cries, but he is quick.', out: 'Seven of us found rooms. Two went home, very far home. I do not blame you. The bathroom is free now, at least.' }[M.has('basement')]]],
  },
  {
    id: 'stars', again: 1, who: 'Taha', title: 'The Best One of the Stars', sub: 'Ten balls. Make them count', win: 'The best one of the stars',
    look: { parts: ['hair', 'beard'], top: '#1746a2', bot: '#1746a2', sk: 2 }, at: M => { const f = field(M); return [f.x + Math.cos(f.yaw) * 4, f.z - Math.sin(f.yaw) * 4]; },
    ask: 'Yo! Ten balls, me bowling. Every run is $3 in your pocket. You want to be the best one of the stars or what?', yes: 'Bowl it, Taha',
    async go(M, a) {
      const f = field(M), n = M.SV.best?.stars || 0, crowd = []; if (M.me.car) throw 'stop'; a.keep = true;
      for (let i = 0; i < 9; i++) { const t = i / 9 * 6.28 + .3, c = M.actor(chat.names[i * 3], f.x + Math.sin(f.yaw) * 10 + Math.sin(t) * 24, f.z + Math.cos(f.yaw) * 10 + Math.cos(t) * 24); c.name = 'Neighbour'; c.keep = true; c.yaw = t + Math.PI; crowd.push(c); }
      await M.lines(a, n ? [`Your best is ${n}. I wrote it down. I write everything down.`, 'Same rules. Watch it off the bounce.'] : ['I keep the score, I bowl, and I do the commentary. Full package.', 'Watch it off the bounce, then swing as it reaches you. Three wickets and you are done.']);
      const r = Math.abs(await M.cricket({ x: f.x, z: f.z, yaw: f.yaw, bowler: a, need: 999, balls: 10, score: 1 })), best = r > n; if (best) (M.SV.best ??= {}).stars = r;
      a.pose = 3; crowd.forEach(q => q.pose = r > 15 ? 3 : 0); if (r > 15) M.audio.play('cheer'); const p = M.free(M.me.x + 1.5, M.me.z - 1.8); a.x = p.x; a.z = p.z; this.pay = 10 + r * 3; this.win = `${r} run${r === 1 ? '' : 's'}${best && n ? '. New best!' : ''}`;
      await M.lines(a, r > 30 ? ['WHAT! That is it. That is the best one of the stars, right there!', 'I bowled that properly too. I am not even going to lie to you.'] : r > 15 ? ['Clean hitting, bro. Clean! That goes on the scorecard.'] : ['Bro. My scorecard is embarrassed for you.', 'I am joking. Come back tomorrow, we go again.']);
    },
  },
  {
    id: 'soup', who: 'Kofi', title: 'Heavy Soup', sub: 'One of these is not dinner', win: 'Delivered', pay: 90,
    look: { parts: ['hair', 'beard', 'apron'], top: '#28302c', sk: 5 }, at: () => [560, 700],
    ask: 'I cook out of my house. My driver quit an hour ago and would not tell me why. Three dinners. Can you take them?', yes: 'Load me up',
    async go(M, a) {
      await M.lines(a, ['Two regulars, and one new customer who tips very well. Do not open that one.', ['You', 'Why not?'], 'Because I am asking you, and because I am sweating.']); M.G.score = 1;
      let hits = 0; M.G.hitCb = v => { if (v > 6) { hits++; M.toast('Careful, the soup!', 2.5); } };
      for (const [n, who] of [['Fairhill Parkette', 'the family by Fairhill Parkette'], ['Mount Pleasant Village Community Centre', 'the night class at the community centre']]) { const p = pl(M, n), k = M.kerb(p.x, p.z), s = { x: k.x + Math.cos(k.yaw) * -4, z: k.z + Math.sin(k.yaw) * 4 }; await M.pickUp(`Take dinner to ${who}`, s.x, s.z, 'Drop off dinner'); M.toast('Delivered', 2.5); }
      const open = await M.say('You pick up the last box', 'It weighs like a brick, and soup does not rustle. {sus}The lid is right there.', ['Open it', 'Not my business']);
      if (!open) { await M.say('The box', 'Eight hundred dollars, in fives and tens. There is a sticky note. "Please, this is all until Friday. Please leave my windows alone."'); const c = await M.say('You', 'Kofi is paying Viper to not break his windows. In soup boxes.', ['Deliver it. He asked me to', 'Keep $800. Nobody would know', 'Go and end this']); if (c === 1) { M.pay(800, 'Kofi\'s soup'); M.flag('soup', 'stole'); M.G.hitCb = null; M.radio('Kofi', 'Did he take it? Did he say anything? My friend? Hello?'); await M.wait(5); return; } if (c === 2) M.flag('soup', 'end'); }
      const { p } = roadside(M, 330, 560), w = M.actor('Collector', p.x, p.z, { parts: ['hair', 'jacket', 'chain'], top: '#3a2e2e', sk: 1, wide: 1.2, tall: 1.06 }); w.keep = true; await M.meet(w, 'Take the last box to the customer', ['There is my soup.', ['You', 'It is a little heavy for soup'], 'It is a hearty soup.']);
      const c = M.has('soup') === 'end' ? 1 : await M.say('Collector', 'You want a job? You have an honest face. Honest faces are great for this.', ['Here. Take the box', 'What does it cost for Kofi to be left alone?']);
      if (!c) { M.flag('soup', 'paid'); await M.say('Collector', 'Smart. See you next Friday. And the Friday after that. It is a subscription.'); return; }
      const r = await deal(M, 'Collector', { ask: 500, floor: .5, line: 'To buy him out? $500, and I tell Vic the kitchen burned down.', soft: ['You eat there, don\'t you?', [['You', 'There is jollof on your sleeve, bro'], '...It is really good jollof.', ['You', 'If he closes, no more jollof'], 'That is dirty. That is a dirty way to argue.'], .4], goods: { watch: 'For this? Kofi who? I never met a Kofi.', bat: 'My dad loved him. Okay. Okay, Kofi is off the list.', sneaks: 'You are bribing me with shoes. And it is working. I hate it.' }, tough: ['I am the guy from the GO lot', 3, 'I KNEW it. I told them, that is the guy. Take the money back. I am going on vacation.'], fight: 'Cancel the subscription' });
      if (r === 'fight') { M.gone(w); await brawl(M, p.x, p.z, ['goon', 'shooter', 'rusher', 'goon'], 'Cancel the subscription', 'Nobody cancels!', 'Collector'); M.rep('street', 1); const t = trucks(M, 2); M.radio('Kofi', 'My friend, there are trucks on my street! What did you DO?'); await M.chase('Lead the trucks away from Kofi\'s house', t); }
      M.flag('soup', 'free'); M.G.hitCb = null; await M.meet(a = M.actor('Kofi', ...(q => [q.x, q.z])(M.free(560, 700)), { parts: ['hair', 'beard', 'apron'], top: '#28302c', sk: 5 }), 'Take the money back to Kofi', ['All of it? You brought back ALL of it?', ['You', 'He says the jollof is good'], 'Of course it is good! I am an artist under pressure!', hits < 3 ? 'And not a drop of soup spilled. Marry into my family.' : 'The family by the park says the soup arrived sideways. I forgive you.']);
    },
    after: M => [['Kofi', { stole: 'They broke the windows. All of them. I know it was you, my friend. Also, I had made you a plate. I ate it. It was very good.', paid: 'Thank you for the delivery. Same time next Friday? And the one after?', free: 'I fixed the sign, I hired my driver back, and the big man came for dinner. He PAID. He even used a napkin.' }[M.has('soup')] || 'Thank you, my friend.']],
  },
  {
    id: 'captain', who: 'Mei', title: 'Captain Biscuit', sub: 'Somebody else loves him too', win: 'Good boy', pay: 60,
    look: { parts: ['hair', 'bun'], top: '#c98a2b', sk: 0, tall: .94 }, at: () => [-10, -345],
    ask: 'My dog has been gone for nine days. Everybody says get another one. He is not a phone. Have you seen a small brown dog with a red collar?', yes: 'Tell me where you last saw him',
    async go(M, a) {
      await M.lines(a, ['By the gate. There was a van. A man was selling things out of it. Chargers, perfume. I think he sold my dog.', 'His name is Biscuit. My brother picked it. It is the last thing my brother named.']); M.G.score = 1;
      const { p } = roadside(M, -120, -180), v = M.actor('Van guy', p.x, p.z, { parts: ['cap', 'hood'], top: '#4b5a63', sk: 1 }); v.keep = true; await M.meet(v, 'Find the man who sells things from a van', ['Chargers, perfume, one air fryer, slightly used. What do you need?', ['You', 'A small brown dog'], 'I do not know anything about a... okay, how much do you know?']);
      const r = await deal(M, 'Van guy', { ask: 100, line: 'Memory is a product like any other. $100.', yes: 'Old guy. Earl. Lives near Cassie Campbell. Paid $300 and he cried, bro. Over a dog.', low: 'Fine. Old guy, Earl, near Cassie Campbell. He cried when he paid me. It was weird.', soft: ['You stole a dead man\'s dog', [['You', 'Her brother named that dog. He is dead'], '...Oh, come on. Do not tell me that. Now I have to sleep with that.'], .2], goods: { sneaks: 'For THESE? Earl. Near Cassie Campbell. I will drive you there. I will carry you there.' }, tough: ['Open the van. Now', 2, 'Okay, okay! Earl! Near Cassie Campbell! Take an air fryer, just do not hit me!'], fight: 'Shake it out of him' });
      if (r === 'fight') { M.gone(v); await brawl(M, p.x, p.z, ['rusher', 'goon'], 'The van guy has a cousin', 'COUSIN! We got a refund guy!', 'Van guy'); M.toast('There is a receipt in the van. "Earl, Cassie Campbell, 1 dog"', 7); }
      const c0 = pl(M, 'Cassie Campbell Community Centre'), k = M.kerb(c0.x, c0.z), s = M.free(k.x + 8, k.z + 8), D = M.dog; D.on = D.g.visible = true; D.a = { x: s.x, z: s.z, yaw: 0, ph: 0, am: 0 }; D.to = { x: s.x, z: s.z };
      const bark = { t: 0 }; M.G.rule = dt => { bark.t -= dt; if (bark.t < 0 && near(M.me, D.a) < 90) { bark.t = 2.6; M.audio.play('bark'); } }; const e = M.actor('Earl', s.x + 2, s.z + 1, { parts: ['hair', 'glasses', 'jacket'], top: '#5b6b54', hair: '#d8d5cc', sk: 0 }); e.keep = true;
      await M.meet(e, 'Follow the barking near Cassie Campbell', ['Careful, he is friendly. Captain! Leave the man\'s shoe alone.', ['You', 'His name is Biscuit. He was stolen'], 'No. No, I paid for him. I have a receipt.', 'My wife died in October. Fifty-one years. The house got so quiet I could hear the fridge thinking. Then I got Captain.']); M.G.rule = null;
      const c = await M.say('Earl', 'I take my pills now, because he waits for me to get up. So you tell me. What do I do?', ['He has a home, Earl. I am sorry', 'Keep him. I never found you', 'What if you shared him?', 'I will pay you back what you paid']); let took = c !== 1, end = ['took', 'left', 'share', 'took'][c];
      if (c === 3) { const pay = Math.min(300, M.SV.money); M.pay(-pay, 'Earl'); await M.say('Earl', pay ? 'I do not want your money. Well. Put it in the cookie jar. She would have been mad if I said no.' : 'Son, your wallet is emptier than my house. Keep it.'); }
      M.flag('dog', end); if (c === 0) await M.talk('Earl', ['Yeah. Yeah, I knew somebody would come.', 'He likes the crusts. She should know that. Tell her he likes the crusts.']); if (c === 2) await M.talk('Earl', ['Shared? Like a time-share?', ['You', 'You get Sundays'], 'I could do Sundays. I could do a lot with Sundays.']);
      if (!took) { await M.say('Earl', 'You are lying to somebody for me. I will not ask who.'); D.on = D.g.visible = false; } else { D.to = null; M.toast('Biscuit is following you', 4); M.audio.play('bark'); }
      const q = M.free(-10, -345), m = M.actor('Mei', q.x, q.z, { parts: ['hair', 'bun'], top: '#c98a2b', sk: 0, tall: .94 }); m.keep = true;
      await M.meet(m, took ? 'Take Biscuit home to Mei' : 'Go back and tell Mei', took ? ['Biscuit! You ridiculous animal! Come here!', ...(end === 'share' ? [['You', 'There is an old man named Earl. He needs him on Sundays'], '...Does Earl like dumplings? Tell him to come hungry.'] : [['You', 'He likes the crusts now'], 'Who gave him crusts?', ['You', 'Somebody nice'], 'Oh. ...Oh no.'])] : [['You', 'I could not find him'], 'You looked, though? You really looked?', ['You', 'Yeah. I looked'], 'Okay. Then I hope he is somewhere warm. Take these. My grandmother\'s. I was going to sell them for the reward.']); if (!took) gain(M, 'bangles'); if (end === 'share') M.rep('street', 1);
    },
    after: M => [['Mei', { took: 'I went to see that man Earl. He would not open the door. I left the crusts outside.', left: 'I saw a dog today that looked just like Biscuit. With an old man. The dog looked so happy that I did not go over. Funny, right?', share: 'Earl came on Sunday in a SUIT. Biscuit fell asleep on both of our feet. My brother would have loved this.' }[M.has('dog')]]],
  },
  {
    id: 'dashcam', who: 'Ms. Singh', title: 'Eleven Seconds', sub: 'The camera saw everything', win: 'The truth has a price tag', pay: 100,
    look: { parts: ['long', 'glasses'], top: '#e0dcd0', sk: 2 }, at: () => [790, 470],
    ask: 'I run a driving school. One of my students hit a Viper car, and now they want fifteen thousand dollars. She did nothing wrong. I have the dashcam. They know I have the dashcam.', yes: 'Get in. I will drive',
    async go(M, a) {
      M.G.score = 1; await M.lines(a, ['Eleven seconds. He reverses into HER, gets out, looks around, and lies down on the road.', ['You', 'He lies down?'], 'He takes his jacket off first. So it does not get dirty.']); a.follow = true; await M.ride(a);
      const e = shopP(M, 'BMO'); M.radio('Ms. Singh', 'Mirror. Signal. Why are you not signalling? People are going to shoot at us and you will not signal?'); M.G.goal = null; await M.wait(5); const t = trucks(M, 2, ['goon', 'flank']); M.radio('Ms. Singh', 'Behind us! Two trucks! Check your blind spot! THEY ARE THE BLIND SPOT!'); await M.chase('Lose the trucks with Ms. Singh in the car', t);
      M.radio('Ms. Singh', 'That was seventeen violations. I counted. It was also the best driving I have ever seen.'); await M.go('Take Ms. Singh to the bank plaza', e.x, e.z, { car: 1, r: 12 }); await M.ride(a, false);
      const p = M.free(e.x + 6, e.z + 3), k = M.actor('Kyle', p.x, p.z, { parts: ['hair', 'vest'], top: '#6d4a7a', sk: 0 }); k.keep = true; await M.meet(k, 'A man in a neck brace is waiting', ['Hi. I am the victim.', ['You', 'Your neck brace is on upside down'], '{bruh}It is the style.', 'Vic says I can pay you for the video. I have an envelope. Please take the envelope. I am very bad at this.']);
      const c = await M.say('Kyle', 'It is $600. I am supposed to start at two hundred, but I am tired.', ['Drop the claim on the student, and you get the video', 'Make it $800', 'I am sending this to a lawyer named Sana', 'Kyle. Why are you doing this?']); let x = c;
      if (c === 3) { await M.talk('Kyle', ['I had a real crash. Two years ago. My back is actually bad. The insurance paid nothing. Then Vic paid me to fall down, and that they paid for.', ['You', 'So you know exactly what this does to her'], '...Yeah. Every time I lie there, I think about it. The road is cold, man.']); x = await M.say('Kyle', 'What if I just say it on camera? All of it. Would that help?', ['Drop the claim. That is enough', 'Take his $600 anyway', 'Say it on camera, Kyle']); if (x === 2) x = 4; }
      if (x === 0) { M.flag('dashcam', 'trade'); await M.talk('Kyle', ['Done. She owes nothing. I will sign it. Can I use your back?', ['Ms. Singh', 'It is not justice.'], ['You', 'It is Tuesday, and she sleeps tonight']]); }
      else if (x === 1) { M.pay(c === 1 ? 800 : 600, 'Kyle\'s envelope'); M.flag('dashcam', 'sold'); await M.talk('Ms. Singh', ['You sold it. In front of me.', ['You', 'I will split it with her'], 'She is seventeen. She does not need a split. She needed eleven seconds.']); }
      else { M.flag('dashcam', x === 4 ? 'kyle' : 'sana'); M.rep('street', 1); if (x === 4) await M.talk('Kyle', ['Okay. My name is Kyle Dunn, and I have been hit by nineteen cars. {boom2}None of them were moving.', 'Oh man. That felt great. Oh no. They are here.']); else await M.say('Kyle', 'He is going to be so mad. Oh. He is already mad. That is his truck.'); M.gone(k); await brawl(M, p.x + 16, p.z + 10, ['goon', 'shooter', 'rusher', 'flank'], 'Protect Ms. Singh and the video', 'Give me the camera!', 'Viper'); }
      if (M.has('dashcam') !== 'sold') { await M.say('Ms. Singh', 'You broke every rule I teach. Take this. A student left it as payment and I am afraid of it.'); gain(M, 'watch'); }
    },
    after: M => [['Ms. Singh', { trade: 'She passed her road test this morning. She asked me why the claim went away. I told her sometimes the road is kind. I hate lying to students.', sold: 'Her parents sold the car, and then the other car. She takes the bus to school now. I thought you would want to know where the $600 came from.', sana: 'Your lawyer friend called me. She said the word "beautiful" nine times. I think we may have a case.', kyle: 'Kyle is hiding in my office. He has alphabetised my road signs. Can we keep him?' }[M.has('dashcam')]]],
  },
  {
    id: 'nights', who: 'Tariq', title: 'Night Shift', sub: 'Three rides, three problems', win: 'You survived a night shift', pay: 90,
    look: { parts: ['cap', 'hair', 'beard'], top: '#5a7a5c', sk: 2 }, at: M => { const s = M.shopAt('Tim Hortons', 1357, 82); return [s.x - 3, s.z + 2]; },
    ask: 'I drive nights. My daughter is in the hospital, it is only a fever, but my wife says I am never there. She is right. Take my last three rides?', yes: 'Go. I have got this',
    async go(M, a) {
      await M.lines(a, ['Three rides. The first one never pays, the second one is always running, and the third one just wants to talk.', ['You', 'How do you know?'], 'Brother, it is always the same three people.']); a.leave = 7; const kb = (n, x, z) => { const s = spot(M, n, x, z); return { x: s.kx, z: s.kz }; };
      const ride = async (n, look, from, text) => { const p = M.actor(n, from.x + 2, from.z + 2, look); p.keep = true; p.pose = 8; await M.go(text, from.x, from.z, { car: 1, r: 10 }); p.pose = 0; await M.ride(p); return p; };
      M.G.note = 'Ride 1 of 3'; let p = await ride('Big Luke', { parts: ['cap', 'jacket'], top: '#7a2348', sk: 0, wide: 1.25 }, kb('Olde Town Pharmacy'), 'Pick up Big Luke'); M.radio('Big Luke', 'Just around the corner, boss. I will get you at the other end. I always get people at the other end.'); let k = kb('Fandor Pharmacy'); await M.go('Take Big Luke home', k.x, k.z, { car: 1, r: 10 });
      const c1 = await M.say('Big Luke', 'So, funny story. I have no money. I have never had money. But I have this watch. It is gold. It is gold-ish.', ['I will take the watch', 'Get out. Just get out, bro', 'What happened, Luke?']); if (c1 === 0) gain(M, 'watch'); if (c1 === 2) { await M.talk('Big Luke', ['I drive a truck. I drove a truck. Now I drive around at night, because if I am home my kids ask what I did today.', ['You', 'Go home, Luke. Tell them you got robbed by a taxi'], 'Ha! Yeah. Here, take the watch anyway. It was my dad\'s. I want somebody to have it who is going somewhere.']); gain(M, 'watch'); M.rep('street', 1); } await M.ride(p, false); p.leave = 6;
      M.G.note = 'Ride 2 of 3'; p = await ride('Nadia', { parts: ['long', 'hood'], top: '#4b4a8f', sk: 2 }, kb('Shoppers Drug Mart'), 'Pick up Nadia'); M.G.score = 1; M.radio('Nadia', 'Drive. Please. Do not ask, just drive.'); await M.wait(3); const t = trucks(M, 2); M.radio('Nadia', 'I did Vic\'s books. I took one page. They want the page.'); await M.chase('Get Nadia away from the trucks', t);
      const c2 = await M.say('Nadia', 'He just called me. He says he will pay you $500 to drive me to the yard. He is being very polite about it.', ['I am taking you to the train', 'What is on the page?', '$500 is $500']);
      if (c2 === 2) { M.pay(500, 'Vic'); M.flag('nadia', 'sold'); await M.talk('Nadia', ['You are serious.', '...Okay. Stop the car. I will walk. I would rather walk.']); await M.ride(p, false); p.leave = 5; }
      else { if (c2 === 1) { await M.talk('Nadia', ['Names. Everyone whose licence he keeps in his desk. Forty drivers. That is why nobody quits.', ['You', 'Give me a copy'], 'Take a picture. If I do not make it, somebody has to know them.']); M.flag('list'); } const s = pl(M, 'Mount Pleasant GO'), q = M.kerb(s.x, s.z); await M.go('Get Nadia to the GO train', q.x, q.z, { car: 1, r: 12 }); M.audio.play('train'); await M.ride(p, false); M.flag('nadia', 'safe'); await M.say('Nadia', 'You did not even ask me for the fare.'); p.leave = 6; }
      M.G.score = 3; M.G.note = 'Ride 3 of 3'; p = await ride('Grandpa Wen', { parts: ['hair', 'glasses', 'vest'], top: '#5b6b54', hair: '#d8d5cc', sk: 0 }, kb('Fandor Pharmacy'), 'Pick up Grandpa Wen'); M.radio('Grandpa Wen', 'When I moved here this was all corn. One house. Mine. Pizza took three hours.'); M.radio('Grandpa Wen', 'Now it takes forty minutes and it is worse. What is your name?'); M.radio('Grandpa Wen', `${M.name}. Good. Now I know two.`);
      const h = pl(M, 'Robert Post Park'), q = M.kerb(h.x, h.z); await M.go('Take Grandpa Wen to Robert Post Park', q.x, q.z, { car: 1, r: 10 }); await M.ride(p, false); const c3 = await M.say('Grandpa Wen', 'How much do I owe you?', ['Nothing, uncle', 'Twelve dollars', 'One game of chess']); if (c3 === 1) M.pay(12, 'Grandpa Wen'); await M.say('Grandpa Wen', ['Nothing is very expensive. I will pay it back in dumplings.', 'Fair. A man should be paid.', 'Ha! You will lose. Bring a chair, and bring your time.'][c3]); p.leave = 6; M.toast('You can now give rides any time from the pause menu', 6);
    },
    after: M => [['Tariq', M.has('nadia') === 'sold' ? 'My daughter is fine. A girl named Nadia left you a review. One star. It only says "He counted the money while I got out."' : 'My daughter is fine. She drew you. You have six fingers and a cape. Also somebody left you five stars and wrote "He did not ask."']],
  },
  { // the aunties' speaker
    id: 'aunties', who: 'Auntie Pinky', title: 'Drop the Bass', sub: 'You had one job', win: 'The party is back on', pay: 80,
    look: { parts: ['hair', 'bun', 'kameez', 'glasses'], top: '#c2255c', bot: '#f0c14b', hair: '#17120f', sk: 2, fem: true, wide: 1.15, tall: .92 }, at: M => { const s = shadeAt(M, 417, 588); return [s.x + 7, s.z + 6]; },
    ask: 'You! With the arms! Our speaker is too far from the dance floor. Lift it for your aunties, no?', yes: 'Sure, auntie. Easy',
    async go(M, a) {
      const s = shadeAt(M, 417, 588), P = M.G.party = { s, on: true }; try {
        await M.wait(1.4); const f = s.spk || { x: s.x + 9, z: s.z + 9 }; await M.lines(a, ['Careful. That speaker did four weddings and one divorce party.', ['You', 'Auntie, relax. I got it']]); await M.go('Pick up the speaker', f.x, f.z, { r: 1.8, foot: 1 });
        P.on = false; P.broke = 1; M.audio.play('crash'); M.audio.play('scratch'); await M.wait(1.2); M.audio.play('crickets'); await M.lines(a, ['...', ['You', '...'], ['You', 'It was like that'], 'It was NOT like that! It was PLAYING! We were on the good part!', 'The competition is tonight. Mississauga aunties. They have MATCHING SHOES.']);
        const c = await M.say('Auntie Pinky', 'So. What are you going to do about it?', ['I will find you a new speaker', 'My car has a sound system', 'The uncles did it']);
        if (c === 2) { await M.say('Auntie Pinky', 'The UNCLES? {sus}Balbir has not stood up since breakfast. Try again.'); M.rep('street', -1); }
        if (c === 1) {
          const k = M.kerb(s.x, s.z); await M.go('Bring your car around, close to the park', k.x, k.z, { car: 1, r: 12 }); P.hide = 1; P.on = true; M.toast('Doors open, volume up', 3); await M.wait(5);
          await M.lines(a, ['It has bass! It has no treble, and it smells like chicken, but it has BASS!']); M.flag('aunties', 'car');
        } else {
          const p = M.shopAt('Fortinos') || { x: 800, z: 293 }, q = M.free(p.x + 6, p.z + 6), g = M.actor('Speaker guy', q.x, q.z, { parts: ['cap', 'hood'], top: '#28302c', sk: 3 }); g.keep = true;
          await M.meet(g, 'Find the guy selling speakers out of his van', ['Speakers, speakers. Fell off a truck. A slow truck. Nobody got hurt.', ['You', 'I need something loud. For my aunties'], 'How loud are we talking?', ['You', 'Wedding loud'], 'Oh. Oh no. Okay. I have ONE.']);
          const r = await deal(M, 'Speaker guy', { ask: 140, floor: .4, line: '$140. It has lights. Do not ask me to turn off the lights, I do not know how.', yes: 'Tell them bass on four. Never five. Five is illegal.', soft: ['It is for a dance battle against Mississauga', ['Mississauga? {boom2}Why did you not START with that?'], .4], goods: { watch: 'Deal. I am late for everything anyway.', sneaks: 'My size! Okay, take it. Take the cable too.', bangles: 'My mom is going to cry. Take it.', bat: 'I do not even play. But look at it. Deal.' }, tough: ['You know what happened at the GO lot, right?', 3, 'That was YOU? Take it. Take it, please. Loud music for a loud guy.'] });
          if (r === 'walk') M.fail('No speaker, no party'); const k = M.kerb(s.x, s.z); await M.go('Get it back before the competition starts', k.x, k.z, { car: 1, r: 14 }); const w = s.clear || s; await M.go('Carry it to the dance floor', w.x, w.z, { r: 5, foot: 1 }); P.broke = 0; P.on = true; M.flag('aunties', 'new');
        }
        await M.lines(a, ['Now stand in the middle.', ['You', 'What? No. Auntie, no'], 'You broke it. You dance.']); M.obj('Dance. You have no choice'); M.audio.play('cheer'); const t = M.G.t + 9; while (M.G.t < t) { M.me.pose = 21; M.me.am = 0; await M.wait(.1); } M.me.pose = 0; M.audio.play('clap');
        await M.lines(a, ['Terrible. Your shoulders are fighting each other.', 'Practice is every morning at seven. You are in the back row.']); M.rep('street', 1);
      } finally { M.G.party = null; M.me.pose = 0; }
    },
    after: M => [['Auntie Pinky', M.has('aunties') === 'car' ? 'We won. The Mississauga aunties are asking who your mechanic is. Come tomorrow. Bring the car.' : 'We won! Mississauga cried. The speaker lights are still on. We cannot turn them off. Nobody can.']],
  },
  {
    id: 'ballup', again: 1, who: 'Mateo', title: 'Ball Up', sub: 'Five free kicks. One keeper. No excuses', win: '',
    look: { parts: ['waves', 'chain'], top: '#f2b705', bot: '#17191c', sk: 2 }, at: M => { const [x, z, y] = goalAt(M); return [x - Math.sin(y) * 21 + Math.cos(y) * 8, z - Math.cos(y) * 21 - Math.sin(y) * 8]; },
    ask: 'You ball? Five free kicks against my cousin. $25 a goal, and extra if you put all five away. Ball up or shut up.', yes: 'Ball up',
    async go(M, a) {
      const [x, z, y] = goalAt(M), mk = (n, look, i) => { const q = M.actor(n, x + i, z + i, look); q.keep = true; q.name = n; return q; }, n = M.SV.best?.ballup || 0; if (M.me.car) throw 'stop'; a.keep = true;
      const keep = mk('Keeper', { parts: ['hair'], top: '#3fae49', bot: '#17191c', sk: 3, tall: 1.05 }, 1), wall = [0, 1, 2].map(i => mk('Defender', { parts: [['hair', 'beard'], ['cap'], ['waves']][i], top: '#c93227', bot: '#ffffff', sk: [1, 4, 2][i] }, i + 2));
      await M.lines(a, n >= 5 ? ['You again. My cousin has been having nightmares.', 'He says he figured you out. He has not.'] : ['Pick your corner, set the power, and strike it. Stick bends it in the air.', 'Over the wall or around it. Through it is how people get hurt.']);
      const r = await M.play('kick', { x, z, yaw: y, keep, wall }); if (r > n) (M.SV.best ??= {}).ballup = r; keep.pose = r > 2 ? 0 : 3; const p = M.free(M.me.x + 1.6, M.me.z + 1.2); a.x = p.x; a.z = p.z; a.pose = r > 2 ? 3 : 0; this.pay = 10 + r * 25 + (r === 5 ? 75 : 0); this.win = `${r} of 5`;
      await M.lines(a, r === 5 ? ['FIVE! FIVE OUT OF FIVE! Somebody call Toronto FC! Somebody call anybody!', ['Keeper', 'I am retiring. I am eighteen and I am retiring.']] : r > 2 ? ['Okay! Okay, you have a foot on you.', ['Keeper', 'The sun was in my eyes.'], 'Bro, the sun is behind you.'] : r ? ['One of those was nice. We are not going to talk about the others.'] : ['My grandmother has a better free kick. She has one hip.']);
    },
  },
  {
    id: 'hoops', again: 1, who: 'Jordan', title: 'Buckets', sub: 'Ten shots. Let go in the green', win: '',
    look: { parts: ['waves', 'chain'], top: '#b0201f', bot: '#17191c', sk: 4, tall: 1.1 }, at: M => { const [x, z, y] = ringAt(M); return [x - Math.sin(y) * 5.5 + Math.cos(y) * 5, z - Math.cos(y) * 5.5 - Math.sin(y) * 5]; },
    ask: 'Ten shots, five spots. $5 a point. And do not tell me the rim is crooked. I know the rim is crooked.', yes: 'Pass me the rock',
    async go(M, a) {
      const [x, z, y] = ringAt(M), n = M.SV.best?.hoops || 0; if (M.me.car) throw 'stop'; a.keep = true; await M.lines(a, [n ? `Your best is ${n}. My little sister has ${n + 2}. Just saying.` : 'Press once to go up, press again in the green to let it go. The last four are threes.']);
      const r = await M.play('hoop', { x, z, yaw: y }); if (r > n) (M.SV.best ??= {}).hoops = r; a.pose = r > 13 ? 3 : 0; this.pay = 10 + r * 5; this.win = `${r} points`;
      await M.lines(a, r > 18 ? ['Nah. NAH. Who raised you? Who RAISED you?', 'You are on my team. Forever. You do not get a choice.'] : r > 9 ? ['That is a bag! You got a little bag on you!'] : ['You are building houses out here with all these bricks.', 'You could fix the housing crisis, bro.']);
    },
  },
  {
    id: 'dinger', again: 1, who: 'Coach Mike', title: 'Going, Going, Gone', sub: 'Ten pitches. Hit something', win: '',
    look: { parts: ['cap', 'beard'], top: '#e8e6df', bot: '#8d9296', hair: '#12304f', sk: 0, wide: 1.2 }, at: M => { const b = plateAt(M); return [b.x - 4, b.z + 3]; },
    ask: 'Ten pitches off my best arm. Home run is three points, a base hit is one. $8 a point. You ever hold a baseball bat? It is like cricket, but round.', yes: 'Throw it',
    async go(M, a) {
      const b = plateAt(M), n = M.SV.best?.dinger || 0, keep = M.actor('Pitcher', b.x + Math.sin(b.yaw) * 17, b.z + Math.cos(b.yaw) * 17, { parts: ['cap'], top: '#12304f', bot: '#e8e6df', hair: '#b0201f', sk: 1, tall: 1.06 }); keep.keep = true; if (M.me.car) throw 'stop'; a.keep = true;
      await M.lines(a, [n ? `${n} points is your record. The kid has been practising.` : 'Fastballs come in hot. Changeups do not. Curveballs lie to you. Good luck.']);
      const r = await M.play('base', { ...b, keep }); if (r > n) (M.SV.best ??= {}).dinger = r; this.pay = 10 + r * 8; this.win = `${r} points`; const p = M.free(M.me.x + 1.6, M.me.z + 1.2); a.x = p.x; a.z = p.z;
      await M.lines(a, r > 14 ? ['Holy! That one landed in Mississauga!', 'They charged it insurance on the way in.'] : r > 5 ? ['Good swing. Good eye. Terrible stance. We will work on it.'] : ['You swing like you are killing a wasp.', 'It is fine. The Jays do it for forty million a year.']);
    },
  },
];
// where the games are played: a real goal, a real court and an open field, all around Creditview Sandalwood Park
const goalAt = M => { const a = M.areaAt(/soccer/, -623, 319), b = a.box, q = a.Q(-b.hu * .92, 0); return [q[0], q[1], Math.atan2(b.x, b.z) + Math.PI]; };
const ringAt = M => M.areaAt(/basketball/, -776, 266).rings[0];
const plateAt = M => { const a = M.areaAt(/^$/, -1089, 244), b = a.box, yaw = Math.atan2(b.x, b.z), q = a.Q(-b.hu * .7, 0); return { x: q[0], z: q[1], yaw }; };
function field(M) { const a = M.areaAt(/^cricket$/, -481, 143), b = a.box, q = a.Q(-9, 0); return { x: q[0], z: q[1], yaw: Math.atan2(b.x, b.z) }; }

export const chat = {
  again: ['Bro, what the fuck was that? Run it back. We can still do this.', 'You good? That was embarrassing. I am telling nobody. I told everybody. Come try again.', 'Okay so that went like shit. Round two?', 'I have seen my nani fight better. Again?'],
  names: ['Aman', 'Simran', 'Marcus', 'Leila', 'Chidi', 'Rosa', 'Harpreet', 'Yusuf', 'Anika', 'Devon', 'Mina', 'Omar', 'Grace', 'Ravi', 'Tanya', 'Kwame', 'Ines', 'Jaspreet', 'Noor', 'Theo', 'Fatima', 'Andre', 'Kiran', 'Sofia', 'Adeel', 'Joy', 'Arjun', 'Hana'],
  hello: ['Yo, what is good bro?', 'Ayy, what are you saying?', 'You good, boss?', 'Oh shit, it is you. Respect.', 'Salaam bro, all good?', 'What the fuck is up, my guy?', 'Low key I thought you were someone famous.', 'Sat sri akal, paaji.', 'Clean fit, bro. That jacket is hard.'],
  ask: ['What are you saying?', 'Talk to me, bro.', 'Make it quick, my chai is getting cold.'], more: ['What else?', 'Go on, I am free. Low key unemployed.', 'Yeah?'],
  hood: ['Three cars in the driveway, four on the lawn, one on the road. That is Brampton, bro.', 'My uncle parked on the sidewalk and got mad at the sidewalk. Chutiya behaviour.', 'Insurance here costs more than my fucking car. I am not even joking.', 'Somebody at Leagate and Four Seasons screams at traffic all day. Go see him, he is hilarious.', 'If your car goes missing, ask Viper Towing. They probably have it. Bhenchods.', 'Everybody here has a cousin who can get you a deal. Do not take the deal.', 'My neighbour does fireworks for everything. Diwali, Eid, Canada Day, a random Tuesday. What the fuck.', 'The GO is on time once a year and that is the day I am late.', 'Basement next door has nine guys and one bathroom. Pray for them.', 'I lowkirkenuinely love this place, bro. Do not tell anybody.'],
  food: ['Go to @, bro. It will fix your whole life and ruin your stomach.', '@. No debate. I will fight you.', 'My mom says her food is better, but low key? @.', '@ is fire. Ask for extra sauce and do not take no for an answer.'],
  nice: ['That fit is clean', 'You are a real one', 'Your street is the best one here'], thanks: ['Wallahi, you made my day, bro.', 'Stop it. No, keep going.', 'Real recognise real. Look at you, though. Beard is crazy.'], bye: ['Alright, bless.', 'Later, bro. Drive safe, nobody else does.', 'Khuda hafiz, boss.', 'Go do your thing.'],
  ride: ['Bro, this car is clean. How much is the insurance? Actually, do not tell me.', 'You drive like you are late for your own wedding.', 'Is that light red? Bro. That light was red.', 'Take Bovaird, they said. It will be faster, they said. Bullshit.', 'My last driver cried the whole way. You are already better.', 'If my mom calls, I am at the library.', 'Can you turn the music up? This one is a banger.', 'I swear everybody in this city learned to drive from a video game.', 'My ex lives on this street. Drive faster. Fuck, faster!', 'You got a charger? I am on two percent and I am expecting bad news.', 'I got fired today. Honestly? Best day of my life.', 'You ever just sit in the driveway for an hour and not go inside? Yeah. Me too.', 'That guy just cut you off! Are you going to take that shit?', 'I am not scared. I am just holding this handle because I like it.', 'My cousin does this job. He says the tips are shit. No pressure.', 'Do you think geese know we are scared of them?', 'I came here with one suitcase and forty dollars. Now I have two suitcases.', 'Low key, this is the nicest talk I have had all week, and you have not said a word.', 'If we see a guy in a red hoodie, I am not here.', 'Bhenchod, look at the price of gas!', 'Can we stop for samosas? No? Fine. I will starve.', 'You smell that? That is somebody\'s mom making butter chicken. God damn.'],
  friends: {
    Zaid: ['Bro, if we die in this car, I am telling everybody it was your fault.', 'I am not lost. I am exploring. Shut the fuck up.', 'You remember when we had no money and one bike? We were kings, bro.', 'Low key, I am hungry. High key, I am starving.', 'If anybody asks, I was driving.'],
    Hamza: ['I left a ranked game for this. I hope you understand what that means.', 'Can you go over the bumps slower? My chai is open.', 'I counted three red lights. You stopped for zero of them.', 'I am sweating, bro. Is that normal? This much?', 'My knees are in my throat. Who the fuck designed this seat?'],
    Rehan: ['Nice car. I know a guy who would give you nothing for it.', 'I trust you, bro. I trust you more than I trust me.', 'Do not look back, but look back.', 'I owe you one. I owe a lot of people one, actually.', 'You ever think about just leaving? Vancouver, bro. Mountains and shit.'],
    Harman: ['Seat belt. I am not telling you twice.', 'I could fix that noise. It would cost you a pizza.', 'You drive good. Do not let it go to your head, bhenchod.', 'My dad drove a truck for thirty years so I could sit in this traffic.', 'Whoever hurt our people today is going to have a very shit evening.'],
    Keisha: ['Eyes on the road, boss. I will handle the rest.', 'You boys would be dead without me. Say thank you, Keisha.', 'If you scratch this car, I am billing you double.', 'I had plans tonight. Real plans. With a real bath.', 'Turn here. No, here. Damn it, fine, the next one.'],
    Mama: ['Slowly, slowly! There is a person inside this car, and it is your mother!', 'Why is there garbage in this car? Did I raise a raccoon?', 'You are too thin. I am making parathas when we get home.', 'Who taught you to drive like this? Your papa. I knew it.', 'Did you call your papa? Call your papa.'],
  },
  street: [['Bro, how is your insurance four hundred a month?', 'Because I live here, yaar.'], ['Did you eat?', 'I ate twice. My mom does not believe me.'], ['You coming to the wedding Saturday?', 'Which one? I have three.'], ['The bus said two minutes.', 'It has been saying two minutes since Tuesday.'], ['Somebody parked in my spot again.', 'That is my uncle. He does not believe in spots.'], ['I am starting a trucking company.', 'Bro, everybody here is starting a trucking company.'], ['Chai or coffee?', 'What kind of question is that? Chai.'], ['My cousin got his G2.', 'Okay, so nobody is safe.'], ['You still at the gym?', 'I pay for the gym. That is different.'], ['They are building another condo.', 'Where? On top of the last condo?'], ['Rent went up again.', 'Bro, I share a washroom with eleven people. Do not talk to me.'], ['Did you hear those fireworks last night?', 'What was it for?'], ['I am off sugar.', 'You are holding a jalebi.'], ['We should go to Niagara.', 'We say that every year and end up at the plaza.']],
  dodge: ['Bhenchod! Are you blind?', 'What the fuck, bro!', 'Learn to drive, puddi!', 'My shoes are new, you clown!', 'Who gave you a licence, a cereal box?', 'Oye! Teri maa ki! I am walking here!'], ouch: ['Bro, what the fuck was that?', 'My neck! Slow down, you maniac!', 'I just ate, bhenchod!', 'You drive like my khala.'],
  shop: ['Yes boss, what are we getting?', 'Talk to me, brother. What do you want?', 'You again! Good. What are you eating?'], enjoy: ['There you go, boss.', 'Enjoy, bro. Napkins are over there. You will need them.', 'Hot, hot, careful. My lawyer says I have to say that.'], open: ['Hi, welcome in. Let me know if you need anything.', 'Hello! We are just setting up, have a look around.', 'Hey there. Nothing on sale today, but it is good to see you.'],
  menu: { cafe: [['Coffee', 3], ['Hot chai', 4], ['Muffin', 4]], ice: [['One scoop', 4], ['Sundae', 7]], bakery: [['Box of sweets', 9], ['Fresh bread', 5]], pizza: [['Slice', 5], ['Whole pizza', 14]], food: [['Lunch special', 11], ['Snack', 6], ['Cold drink', 3]], shop: [['Water', 2], ['Chips', 3], ['Fruit', 4]] },
};

/* ------------------------------------------------------------------ the story */
export const L = { // everybody here is made up
  Zaid: { parts: ['hair', 'beard', 'hood'], top: '#8c2f2a', bot: '#1f1f24', sk: 2 }, Hamza: { parts: ['hair', 'glasses', 'hood'], top: '#4b4a8f', sk: 1, wide: 1.2 }, Rehan: { parts: ['hair', 'beard', 'jacket', 'chain'], top: '#d8d3c6', bot: '#26303f', sk: 1 },
  Harman: { parts: ['turban', 'beard'], top: '#26303f', hair: '#c98a12', sk: 2, wide: 1.24, tall: 1.06 }, Keisha: { parts: ['bun', 'vest'], top: '#26303f', sk: 4, wide: 1.1 }, Sana: { parts: ['hijab', 'glasses'], top: '#1f5c57', hair: '#e0dcd0', sk: 1 },
  Mama: { parts: ['hijab', 'kameez'], top: '#7a2348', hair: '#b86a8a', sk: 1, wide: 1.12, tall: .94 }, Vic: { parts: ['beard', 'hair', 'jacket', 'chain'], top: '#5a1f1f', hair: '#a9a49a', sk: 0, wide: 1.18, tall: 1.08 }, Brenda: { parts: ['long', 'glasses'], top: '#c98f8f', sk: 0, hair: '#b0763a', wide: 1.15 },
};
const YARD = [30, 1322], shopP = (M, n) => { const s = M.W.shops.find(s => s.name.startsWith(n)); return M.kerb(s.x, s.z); }, sq = M => M.W.square;
const friend = (M, n, x, z) => { const p = M.free(x, z), a = M.actor(n, p.x, p.z, L[n]); a.keep = true; return a; };
const gang = (M, x, z, kinds, r = 9, o = {}) => kinds.map((k, i) => { const t = i / kinds.length * 6.28 + .4; return M.fight.foe(k, x + Math.cos(t) * r * (.6 + i % 3 * .3), z + Math.sin(t) * r * (.6 + i % 3 * .3), {}, o); });
const trucks = (M, n, crew = ['goon', 'goon'], k = 'truck') => Array.from({ length: n }, (_, i) => M.fight.raider(k in M.cars ? k : Object.keys(M.cars)[0], M.fight.behind(70 + i * 30), { crew, hp: 90 }));
const armed = (M, ...g) => { for (const k of g) M.fight.give(k); };
const near2 = (M, p, r) => M.until(() => M.dist(M.me, p) < r);
export const story = [
  {
    at: M => [M.W.square[0] + 6, M.W.square[1] + 20],
    id: 'wheels', who: 'Zaid', title: 'Grand Theft Civic', sub: 'They towed the wrong car', win: 'You got your first enemies', pay: 60, reply: ['I am coming. Do not touch anything', 'What the fuck did you do this time'],
    text: M => [['Zaid', `${M.name.toUpperCase()}`], ['Zaid', 'BRO'], ['Zaid', 'Wake up wake up wake up'], ['Zaid', 'Bro, wallahi I am going to lose my mind. I went in for one coffee. One! I come out, and my Civic is gone. Your Xbox is in the trunk, bro. Your Xbox! Meet me at the village square before I fight a parking meter.', 'v']],
    async go(M) {
      const s = sq(M), z = friend(M, 'Zaid', s[0] + 6, s[1] + 20); M.G.score = 1;
      await M.meet(z, 'Meet Zaid at the village square', [M.G.answer ? 'I did nothing! For once in my life I did nothing, bhenchod!' : 'I touched one thing. The parking meter. {boom2}It started it.', ['You', 'Who took the car?'], 'Viper Towing. That puddi Vic Marlowe. His guys take cars that are parked legally, then charge you eight hundred to get them back.', ['You', 'Eight hundred dollars?'], 'For a Civic, bro! The Civic is not worth eight hundred! The Xbox is carrying that car!', ['You', 'What else is in it?'], 'Gym bag, two parking tickets, and a shoebox Rehan asked me to hold for a sec. Why?']);
      M.fight.pal(z, 'pistol'); await M.lines(z, ['Two of his clowns are on a smoke break in the GO parking lot. We go over there, and we ask nicely.', ['You', 'And if nicely does not work?'], 'Then I brought these. Do not ask where from. My cousin is a very weird guy.']);
      armed(M, 'pistol'); M.toast(`${M.key('lt')} aims and ${M.key('rt')} shoots`, 8);
      const p = M.free(440, 1192); await M.go('Go to the GO station parking lot', p.x, p.z, { r: 42 });
      const b = M.actor('Randy', p.x, p.z, { parts: ['cap', 'vest'], top: '#c2571b', sk: 0, wide: 1.2 }), b2 = M.actor('Tow guy', p.x + 2.4, p.z + 1, { parts: ['beard', 'vest'], top: '#26303f', sk: 1 }); b.keep = b2.keep = true;
      await M.meet(b, 'Talk to the tow crew', ['We are on a break. Union rules.', ['Zaid', 'You do not have a union! You have a CRIME!'], 'He is loud. Is he always loud?']);
      const d = await deal(M, 'Randy', { ask: 40, floor: .5, line: 'The Civic is not here. I have a radio that tells you where it is. $40.', yes: 'See? Business. Nobody had to bleed.', soft: ['What does Vic pay you, bro?', [['You', 'You are standing in a parking lot at night for what, twelve an hour?'], 'Eleven fifty. And he counts the smoke breaks.'], .5], tough: ['Give me the radio, or lose your teeth', 2, 'Fine! Take it!'], fight: 'We are done talking' });
      M.gone(b); M.gone(b2); let f = null;
      if (d === 'fight') { f = gang(M, p.x, p.z, ['goon', 'goon', 'flank']); M.radio('Zaid', 'You heard the man, you bald bhenchods!'); M.fight.alertAll(); await M.clear('Deal with the tow crew. Hide behind cars and pillars', f); } else M.flag('randy');
      if (f) await M.call(['Zaid', 'Holy shit. Bro. You are actually [him|her]. {airhorn}You looked like a movie.'], ['Zaid', 'I missed every single shot, but emotionally? I was there.']); else await M.call(['Zaid', 'You just... talked to them? With words? I brought two guns, bro. I feel overdressed.']);
      const q = f ? f[0] : p; await M.pickUp('Pick up the radio they dropped', q.x, q.z, 'Take the Viper radio'); M.flag('radio');
      await M.call(['Vic', 'Whoever has that radio. You can keep the Civic. I want the box that was in the trunk.'], ['Zaid', 'What box? Rehan\'s SHOES? {sus}All this for size tens?'], ['Zaid', 'He sounds like he drinks milk with dinner. We are fine.']);
    },
    after: () => [['Mama', 'Beta, where are you? I heard fireworks. If you are near the fireworks, come home. If you are not near them, bring milk.', 'v'], ['Zaid', 'Do not tell your mom']],
  },
  {
    at: () => [765, 235],
    id: 'plans', who: 'The Boys', title: 'Ten Minutes Away', sub: 'Nobody is ten minutes away', win: 'The boys got fed', pay: 80, reply: ['I am driving. Be outside', 'If anybody is late I am leaving'],
    text: () => [['The Boys', 'food?', 0, 'Rehan'], ['The Boys', 'I am ten minutes away', 0, 'Harman'], ['The Boys', 'Harman, you have not left the gym, I can see your location', 0, 'Zaid'], ['The Boys', 'Listen, listen. My guy, come get us. I am hungry, Harman is hungry, and Harman ate a whole chicken forty minutes ago. It is not safe for the chickens.', 'v', 'Rehan']],
    async go(M) {
      M.G.score = 3; const k = M.kerb(765, 235), h = friend(M, 'Harman', k.x + 4, k.z), b = friend(M, 'Rehan', k.x + 7, k.z + 2);
      await M.meet(h, 'Pick up Harman and Rehan outside the gym', ['Bro. Feel this arm. Feel it. No? {crickets}Your loss.', ['You', 'You said ten minutes an hour ago'], 'I was on my last set. It was an emotional set.']);
      await M.ride(h); b.hide = b.inCar = true; b.seat = 1; M.audio.play('door');
      const c = await M.say('Rehan', 'Okay, serious question, and this decides who you are as a [man|woman]. Where are we eating?', ['Shawarma', 'Pizza', 'You always ask and then say no']);
      const t = c === 1 ? 'Pizza Pizza' : 'Osmow', d = shopP(M, t); M.radio('Rehan', c === 1 ? 'Pizza? After Harman did legs? Disgusting. Fine.' : c ? 'That is true, and it is a disease. Shawarma.' : 'Correct. You may live.'); M.radio('Harman', 'I will have four. Do not look at me like that, it is a bulk.');
      await M.go(`Drive to ${t === 'Osmow' ? "Osmow's" : t}`, d.x, d.z, { car: 1, r: 55 });
      M.radio('Harman', 'Rehan, get off your phone, bro. Who are you even texting?'); M.radio('Rehan', 'My mom.'); M.radio('Harman', 'Why is that truck driving like it owes somebody money?'); M.radio('Rehan', 'Viper! That is Viper! Drive, drive, drive, bhenchod!'); armed(M, 'smg'); M.toast(`Shoot from the car with ${M.key('x')}`, 7);
      const r = trucks(M, 2); await M.chase('Lose the Viper trucks or wreck them', r);
      await M.call(['Harman', 'They made me drop my protein shake. This is war now.'], ['Rehan', 'I am going to be honest, {bruh}I peed a little. Can we still get food?'], ['Harman', 'How did they know we would be HERE, though?'], ['Rehan', 'It is a popular road.']);
      await M.go('Now go get the food', d.x, d.z, { car: 1, r: 10 }); M.audio.play('pick');
      const e = await M.say('Harman', 'Bro, how much do I owe you?', ['Nothing. You are my boy', 'Fourteen dollars. I remember everything']); M.rep('Harman', e ? 0 : 1); M.radio('Harman', e ? 'E-transfer coming. The password is your mom.' : 'You are too good for this city, wallahi. And I am not even Muslim.'); await M.wait(5);
    },
    after: () => [['The Boys', 'same time tomorrow?', 0, 'Rehan'], ['The Boys', 'we almost DIED', 0, 'Zaid'], ['The Boys', 'so 8?', 0, 'Rehan']],
  },
  {
    at: M => { const k = shopP(M, 'BMO'); return [k.x, k.z]; },
    id: 'job', who: 'Mama', title: 'Team Player', sub: 'Get a real job, beta', win: 'You did not get the job', pay: 70, reply: ['Okay Mama, I am going', 'I already have a job. I am an entrepreneur'],
    text: () => [['Mama', 'Beta, I have found you an interview at the bank. A real job. With a chair! Wear the black jacket, you look [handsome|beautiful] in it. And do not say the bad words. I know you say the bad words.', 'v']],
    async go(M) {
      const k = shopP(M, 'BMO'), b = friend(M, 'Brenda', k.x + 2, k.z + 2); M.G.score = 3;
      await M.meet(b, 'Go to your interview at the bank plaza', ['Hi! You must be my three o\'clock. {ding}We do interviews outside now. It is a wellness thing.']);
      const A = []; for (const [q, o] of [['So, where do you see yourself in five years?', ['In your chair', 'Parked legally', 'Alive, hopefully']], ['Tell me about a time you resolved a conflict.', ['Yesterday. In a parking lot', 'I drove away very fast', 'I bought everybody shawarma']], ['And what is your biggest weakness?', ['My friends', 'Loyalty. It is expensive', 'I am too good looking']]]) A.push(await M.say('Brenda', q, o));
      M.radio('Brenda', 'Interesting. I am writing down "confident", and I am underlining it.'); await M.wait(4.5);
      const f = gang(M, k.x + 16, k.z + 12, ['rusher', 'goon', 'goon', 'shooter'], 10, { word: null }); M.radio('Robber', 'Nobody move! This is a... Kyle, what is the word? {scratch}A robbery! And you, black jacket! Where is the box?'); await M.wait(3); M.fight.alertAll();
      await M.clear('Stop the robbers in the parking lot', f); const l = f.at(-1); await M.pickUp('Pick up the bag of money', l.x, l.z, 'Take the money bag');
      const c = await M.say('Brenda', 'Oh my God. You have the bag! That is... that is a lot of money. Nobody has counted it yet.', ['Give the bag back', 'What bag?']); M.rep('street', c ? -1 : 1);
      if (c) { M.pay(200, 'Found money'); M.flag('bag'); }
      await M.talk('Brenda', [c ? 'Hm. I am writing down "bad hearing".' : 'Wow. Honest and terrifying. That was incredible.', ['You', 'So did I get the job?'], 'We are going with another candidate. {boom2}He has two more years of Excel.', ['You', 'Those guys knew what I was wearing'], 'Everybody knows what you are wearing. It is a very loud jacket.']);
    },
    after: M => [['Mama', 'The bank lady called. She said you have "leadership energy" and also that you shot four people. We will talk at home. Did you eat?', 'v'], ...(M.has('bag') ? [['Mama', 'Also why is there $200 in the daal container']] : [])],
  },
  {
    at: M => { const h = M.addr('Four Seasons Circle', .5) || { x: 80, z: 330 }; return [h.x, h.z]; },
    id: 'ranked', who: 'Hamza', title: 'One More Game', sub: 'You cannot pause online', win: 'He still got placed in silver', pay: 100, reply: ['Lock the door. I am on my way', 'Is it the pizza guy again?'],
    text: () => [['Hamza', 'yo'], ['Hamza', 'there are like 6 guys outside my house'], ['Hamza', 'Bro, I am in ranked. I am one win away. One! There are men in my driveway, and I physically cannot pause, it is online. Can you please come deal with it? Bring the shotgun Zaid left at yours.', 'v']],
    async go(M) {
      const h = M.addr('Four Seasons Circle', .5) || { x: 80, z: 330 }, k = M.kerb(h.x, h.z); armed(M, 'shotgun', 'smg');
      await M.go('Get to Hamza\'s house', k.x, k.z, { r: 26 }); const z = friend(M, 'Zaid', k.x + 3, k.z + 3); M.fight.pal(z, 'smg'); M.radio('Zaid', 'I came as soon as I heard. Also I was already here, eating his snacks.');
      const fail = () => M.dist(M.me, k) > 130 ? 'You left Hamza alone, bro' : '', w = [['goon', 'goon', 'rusher'], ['flank', 'flank', 'goon', 'rusher'], ['shooter', 'shooter', 'rusher', 'flank', 'goon']];
      const say = [['Hamza', 'I can hear shooting. Is that my game, or is that you?'], ['Hamza', 'My teammate is nine years old and he called me a slur I had to look up! Keep them out!'], ['Hamza', 'Match point, match point! If they cut my wifi I will die. Not them. Me. From sadness.']];
      for (let i = 0; i < 3; i++) { if (i === 2 && await deal(M, 'Crew boss', { ask: 200, line: 'Time out! Time out. Half my guys want to go home. $200 and we were never here.', soft: ['Is this about a video game?', ['Your friend called my nephew "trash" online. My nephew cried at dinner.', ['Hamza', 'He WAS trash! He was zero and nineteen!'], ['You', 'Hamza. Say sorry'], ['Hamza', '...Sorry your nephew is trash.'], 'You know what? Good enough. Almost.'], .4], goods: { watch: 'Gold? For a lawn? Boys, get in the car.', sneaks: 'My nephew will forgive everybody. Get in the car, boys.' }, fight: 'Finish it' }) !== 'fight') { M.flag('truce'); break; } M.banner(`Wave ${i + 1}`, 'Protect Hamza\'s wifi'); M.radio(...say[i]); const t = i * 2.1 + .8, f = gang(M, k.x + Math.sin(t) * 34, k.z + Math.cos(t) * 34, w[i], 6); M.fight.alertAll(); await M.clear('Protect Hamza\'s house', f, { fail }); await M.wait(3); M.me.hp = Math.min(100, M.me.hp + 40); }
      const a = friend(M, 'Hamza', k.x - 2, k.z + 2); await M.meet(a, 'Tell Hamza it is safe', ['{bruh}I LOST.', ['You', 'Are you serious right now?'], 'I got sniped by a guy called BigChungus2014. Why is my lawn on fire?', ['You', 'You are welcome'], 'No, no, I love you, bro. I mean it. Lowkirkenuinely. One more game?']);
      const c = await M.say('Hamza', 'I will be on their cameras from now on. I can hack Viper\'s whole system. It is just a password, and it is "password".', ['You are a genius', 'Touch grass after this']); M.rep('Hamza', c ? 0 : 1);
    },
    after: () => [['Hamza', 'gg'], ['Hamza', 'I am in Viper\'s emails. There is a guy on their payroll called "Sneakers". He gave them my address. Bro, who has my address?', 'v'], ['The Boys', 'we ALL have your address, we made you a birthday party', 0, 'Zaid']],
  },
  {
    at: M => { const k = shopP(M, 'Royal Meat'); return [k.x, k.z]; },
    id: 'dhania', who: 'Mama', title: 'Dhania', sub: 'Not pudina. Never pudina', win: 'Dinner is saved', pay: 70, reply: ['Send me the list, Mama', 'Can somebody else do it?'],
    text: () => [['Mama', 'Beta, guests are coming in fifteen minutes. I need meat, and I need dhania. Dhania! Last time you brought pudina and I was humiliated in front of your phupho. She still talks about it. Go, go, go!', 'v']],
    async go(M) {
      M.G.score = 3; const a = shopP(M, 'Royal Meat'), b = shopP(M, 'Fortinos'); M.G.timer = 420; M.G.late = 'Phupho got there first. You are finished'; M.G.tag = 'Phupho arrives in';
      await M.pickUp('Pick up the meat at Royal Meat Shop', a.x, a.z, 'Take the meat');
      M.radio('Mama', 'Tell him no fat! And tell him I know his mother!');
      const p = M.free(b.x, b.z); await M.go('Get the dhania at Fortinos', p.x, p.z, { r: 5 });
      const c = await M.say('You are looking at the herbs', 'Two green bunches. They look exactly the same. There is no label. {sus}Sweat runs down your back.', ['The flat, wide leaves', 'The crinkly, pointy leaves', 'Buy both. Trust nobody']);
      const r = trucks(M, 2, ['goon', 'flank']); M.radio('Mama', 'Why do I hear a truck honking? Are you driving with the phone in your hand?'); await M.chase('Viper is on you. Protect the groceries', r); M.radio('Mama', 'What was that noise? Was that a gun? Beta, is the meat okay?');
      const s = M.kerb(...M.home()); await M.go('Bring the groceries home', s.x, s.z, { r: 9 }); M.G.timer = null; const m = friend(M, 'Mama', s.x + 2, s.z + 2);
      await M.meet(m, 'Give Mama the groceries', c === 1 ? ['{boom2}This is pudina.', ['You', 'Mama, people were shooting at me'], 'And you still had time to buy pudina!'] : [c ? 'You bought both. So you did not know.' : 'Dhania. {airhorn}Real dhania! [My son! My lion!|My girl! My lioness!]', ['You', 'People were shooting at me, Mama'], 'And you are so thin! Come inside, eat something.']); M.rep('Mama', c === 1 ? 0 : 1);
    },
    after: () => [['Mama', 'Somebody left a fruit basket at the door. Very nice grapes. The card says "Give me the box. Vic." Is that a friend of yours?', 'v'], ['Mama', 'I ate the grapes'], ['Mama', 'Phupho asked when you are getting married. I told her you are busy with your career. What is your career?', 'v']],
  },
  {
    at: () => [150, 1322],
    id: 'yard', who: 'Keisha', title: 'The Yard', sub: 'Get the Civic back', win: 'The Civic is free', pay: 150, reply: ['Who is this?', 'I am listening'],
    text: () => [['Keisha', 'You the [guy|girl] who shot up the GO lot?'], ['Keisha', 'Name is Keisha. I drove a truck for Viper until last week. Vic owes me nine thousand dollars, and I know where your boy\'s Civic is. You want in the yard or not? Come see me across from it. And do not bring the loud one.', 'v']],
    async go(M) {
      const k = friend(M, 'Keisha', 150, 1322), z = friend(M, 'Zaid', 147, 1325); M.G.score = 3;
      await M.meet(k, 'Meet Keisha by the Viper yard', ['I said not the loud one.', ['Zaid', 'I am not loud! I AM PASSIONATE!'], 'The Civic is at the back. {sus}Six guys, and one of them is awake. How do you want to do this?']);
      const c = await M.say('Keisha', 'Your call, boss.', ['Quietly. Crouch and stay out of sight', 'Loudly. I brought a rifle', 'Pay them $150 and act normal']);
      let paid = false; if (c === 2) { if (M.SV.money >= 150) { M.SV.money -= 150; paid = true; } else M.radio('Keisha', 'You are broke, bro. Loud it is.'); }
      armed(M, 'pistol', 'rifle'); if (!paid) { M.fight.pal(k, 'shotgun'); if (c === 1) M.fight.pal(z, 'smg'); }
      const f = paid ? [] : gang(M, ...YARD, ['goon', 'goon', 'shooter', 'flank', 'goon', 'rusher'], 26); if (c === 0) M.toast(`${M.key('b')} ducks down so they do not see you`, 7);
      const it = M.free(YARD[0] - 14, YARD[1] + 6); await M.pickUp(paid ? 'Go pick up the keys. Smile at them' : c ? 'Fight your way to the keys' : 'Sneak to the keys at the back of the yard', it.x, it.z, 'Take the Civic keys');
      if (paid) { M.flag('paid'); M.radio('Zaid', '{scratch}You PAID them? I am going to throw up. I am going to throw up on my own Civic.'); await M.wait(5); }
      else if (f.some(o => o.alert && !o.dead)) await M.clear('Finish them before you leave', f); else { M.flag('ghost'); await M.call(['Keisha', 'They did not even look up. Are you a ghost? That was cold.']); }
      const r = trucks(M, paid ? 1 : 2, ['goon', 'shooter']); M.radio('Keisha', 'Trucks coming! Get out of here!'); await M.chase('Get away from the yard', r);
      await M.call(['Zaid', 'My baby! She smells like cigarettes and sadness. Your Xbox is still here! They finished your save file, though.'], ['Zaid', 'And Rehan\'s shoebox, under the spare tire. They missed it! Opening it. ...Bro. These are not shoes. {boom2}These are driving licences. Like forty of them. That is a very ugly man. That is a very ugly man. That is KEISHA.'], ['Keisha', 'Give me that. Do NOT put my photo in the group chat.'], ['Keisha', 'You move well. You ever need a tow, or a getaway, you call me.']); M.rep('Keisha', 1);
    },
    after: () => [['Zaid', 'they left it on MY account bro. they bought skins'], ['Hamza', 'they got further than you ever did ngl'], ['The Boys', 'what box? i dont know anything about a box', 0, 'Rehan'], ['The Boys', 'nobody asked you yet', 0, 'Harman']],
  },
  {
    at: () => [150, 1322],
    id: 'list', who: 'Keisha', title: 'Forty Licences', sub: 'Everybody wants something', win: 'Now you have a crew', pay: 120, reply: ['So let us give them back', 'What do we get for them?'],
    text: () => [['Keisha', 'I know what is in that box'], ['Keisha', 'Vic keeps every driver\'s licence. You quit, you do not drive. That is forty people who hate him and cannot leave. You are holding all forty. Come get me. We are going shopping.', 'v']],
    async go(M) {
      M.G.score = 3; const k = friend(M, 'Keisha', 150, 1322); await M.meet(k, 'Pick up Keisha', ['Three drivers. Get them, and the rest follow. Do not just hand it over, they will think it is a trap.', ['You', 'So what do I do?'], 'What you always do. Talk until something happens.']); await M.ride(k); let n = 0;
      const stop = async (text, name, x, z, look, hi, o) => { const { k: c, p } = roadside(M, x, z), a = M.actor(name, p.x, p.z, look); a.keep = true; await M.go(text, c.x, c.z, { car: 1, r: 14 }); await M.meet(a, `Talk to ${name}`, hi); const r = await deal(M, name, o); if (r === 'walk') M.radio('Keisha', 'Okay. That is one less friend.'); else { n++; M.toast(`${name} is in`, 4); } a.leave = 8; return r; };
      await stop('Find Moose. He never leaves his truck', 'Moose', 430, 640, { parts: ['cap', 'beard', 'vest'], top: '#c2571b', sk: 0, wide: 1.3 }, ['Is that my licence? Look at that photo. I had cheekbones.', ['You', 'You can have it. We need you on our side'], 'My truck is Vic\'s truck. I leave, I walk. I do not walk, brother. Look at me.'], { ask: 120, floor: .5, line: '$120 fixes my own van. Then I am yours.', yes: 'I am going to name it after you.', soft: ['Keisha needs a second truck. Yours', [['Keisha', 'He drives, I pay. On time.'], 'On TIME? Is that legal?'], .3], goods: { watch: 'I will sell it and buy three vans.', sneaks: 'These are a seven. ...My wife is a seven. Okay!' } });
      await stop('Find Old Terry at Fandor', 'Old Terry', 800, -430, { parts: ['hair', 'glasses', 'jacket'], top: '#5b6b54', hair: '#d8d5cc', sk: 0 }, ['I do not want it back. I failed the eye test. That licence is the only place I can still see.', ['You', 'You are driving a TOW TRUCK'], 'Very slowly.'], { ask: 80, floor: .4, line: 'I want one thing. Bus pass, twelve months. $80 with the senior discount.', yes: 'Freedom. With a bell.', soft: ['What if you did the phones?', [['You', 'Keisha needs somebody on dispatch. No driving'], 'I have a wonderful phone voice. {sus}"Viper Towing, your car is gone."'], .25], goods: { bat: 'I bowled to him once! He hit me into a lake! Best day of my life!' } });
      const r = trucks(M, 2, ['goon', 'flank']); M.radio('Keisha', 'Behind us. How? I did not tell anybody where we are going. Did you?'); M.radio('Zaid', 'Yo, you guys done yet? Rehan keeps asking.'); await M.chase('Lose the Viper trucks', r);
      await stop('Last one. Find Big Tina', 'Big Tina', 300, 330, { parts: ['bun', 'vest'], top: '#26303f', sk: 4, wide: 1.25, tall: 1.05 }, ['No.', ['You', 'I did not say anything yet'], 'You have the face of a man with a plan. No.'], { ask: 150, floor: .5, line: 'Vic owes me $150. You want me, you pay his bill.', yes: 'See, HE never did that. In.', soft: ['Come with us. You can hit him yourself', ['...Say that again.', ['You', 'You can hit him yourself'], 'One time or as many as I want?'], .2], tough: ['We already took the GO lot and the yard', 3, 'That was you? With the hair? Okay. In. In!'], goods: { bangles: 'You are bribing me with your grandmother. I respect it. In.' } });
      M.flag('allies', n); await M.call(['Keisha', n > 2 ? 'Three for three. You could sell sand to the beach, bro.' : n ? `${n} of three. I have worked with less. I have worked with Zaid.` : 'Zero. Wow. I did not know a person could do that.']); if (n) M.flag('list'); M.rep('Keisha', 1); M.rep('street', 1);
    },
    after: () => [['The Boys', 'where did you guys go today', 0, 'Rehan'], ['The Boys', 'just curious', 0, 'Rehan'], ['The Boys', 'bro you ask more questions than my mom', 0, 'Zaid']],
  },
  {
    at: M => { const k = shopP(M, 'BMO'); return [k.x, k.z]; },
    id: 'proof', who: 'Hamza', title: 'Crash for Cash', sub: 'Somebody is faking accidents', win: 'You have the folder', pay: 160, reply: ['Send me the location', 'So the insurance thing is his fault?'],
    text: () => [['Hamza', 'ok so'], ['Hamza', 'Vic is not just stealing cars, bro. His guys crash into people on purpose and bill the insurance. That is why you pay four hundred a month! For a CIVIC! It is him! There is a van with all the paperwork, and it is moving right now. My friend Sana is a paralegal. She says if we get that folder, he is cooked.', 'v']],
    async go(M) {
      const p = shopP(M, 'BMO'), s = friend(M, 'Sana', p.x + 3, p.z + 2); M.G.score = 1;
      await M.meet(s, 'Meet Sana at the bank plaza', ['You are the famous one. Hamza says you are "literally [him|her]". I do not know what that means.', ['You', 'What do you need?'], 'The folder. Undamaged, please. If you get blood on it, I have to fill in a form.', ['You', 'And if they do not hand it over?'], 'I am a paralegal, so I did not hear that. But aim for the driver.']);
      armed(M, 'smg', 'rifle'); const r = trucks(M, 3, ['goon', 'flank']); r[0].hp = r[0].max = 150; r[0].paint = '#e4e1d8'; M.radio('Hamza', 'They know! The van is coming for you with two trucks. Hit first, ask questions never.');
      let at = r[0]; await M.chase('Wreck the van and the trucks', r, { fail: () => r[0].hp > 0 && !r[0].out && M.dist(r[0], M.me) > 240 ? 'The van got away' : '' });
      const q = M.free(at.x, at.z); await M.pickUp('Grab the folder from the van', q.x, q.z, 'Take the folder'); M.flag('folder');
      const e = M.free(q.x + 22, q.z + 18), f = gang(M, e.x, e.z, ['rusher', 'flank', 'shooter', 'goon'], 7); M.radio('Hamza', 'More of them, behind you!'); M.fight.alertAll(); await M.clear('Hold them off', f);
      const c = await M.say('Sana', 'Is that it? Oh, this is beautiful. Names, dates, fake neck braces. Give me the original.', ['Take it. Nail him', 'You get a copy. I keep this one']); M.flag('copy', c); M.rep('Sana', c ? 0 : 1);
      await M.talk('Sana', [c ? 'You do not trust me. Smart. Annoying, but smart.' : 'Thank you. Most people ask for money first.', 'One more thing. Page nine. Vic pays somebody called "Sneakers" a hundred dollars every time he says where you are. {sus}It is one of yours.', ['You', 'Which one?'], 'I am a paralegal, not a psychic.']);
    },
    after: () => [['Hamza', 'it is not me'], ['Hamza', 'why would i say that. now it sounds like me'], ['Hamza', 'it is not me tho']],
  },
  {
    at: M => { const s = M.kerb(...M.home()); return [s.x, s.z]; },
    id: 'who', who: 'Hamza', title: 'Three Addresses', sub: 'Somebody is talking', win: 'Now you know', pay: 100, reply: ['It is not Zaid. Zaid cannot keep a secret long enough to sell it', 'How do we find out?'],
    text: () => [['Hamza', 'okay i have a plan'], ['Hamza', 'I saw this in a show. We tell three people three different places. Then we see where Viper shows up. I told Zaid you are at Worthington Park. I told Harman Fairhill Parkette. I told Rehan the Popeyes. And I am telling you, so if it is me, I am really bad at this.', 'v']],
    async go(M) {
      M.G.score = 3; const at = n => { const p = pl(M, n), k = M.kerb(p.x, p.z); return M.free(k.x + 5, k.z + 5); };
      const a = at('Worthington Park'), z = friend(M, 'Zaid', a.x, a.z); await M.meet(z, 'Check on Zaid at Worthington Park', ['Finally! I brought snacks, a blanket and a bat. What are we doing?', ['You', 'Did anybody else show up?'], 'A goose. We have history.', ['You', 'Okay. Go home, Zaid'], 'That is IT? I took a day off! From nothing, but still!']); z.leave = 8; M.radio('Hamza', 'So it is not Zaid. Honestly? I owe him ten bucks.');
      const b = at('Fairhill Parkette'), h = friend(M, 'Harman', b.x, b.z); await M.meet(h, 'Check on Harman at Fairhill Parkette', ['Forty-eight. Forty-nine. Hold on. Fifty.', ['You', 'You were doing push-ups this whole time?'], 'You said wait. I waited productively. Nobody came. One lady took a photo.', ['You', 'Harman. Who picked the food place that night, when the trucks came?'], 'Rehan. Rehan always picks. ...Why?']); M.G.score = 1;
      const k = shopP(M, 'Popeyes'), p = M.free(k.x + 8, k.z - 6); await M.go('One left. Drive past the Popeyes', p.x, p.z, { r: 40 }); M.radio('Hamza', 'Tell me it is empty.'); M.radio('Hamza', '...Bro?');
      const w = M.actor('Viper guy', p.x, p.z, { parts: ['cap', 'jacket'], top: '#26303f', sk: 1, wide: 1.2 }); w.keep = true; await M.meet(w, 'Viper is here. Go say hello', ['Hey! It is him. The guy said two o\'clock, black jacket.', ['You', 'Which guy?'], 'The sneaker guy. Funny dude. Owes us money. ...Was I not supposed to say that?']);
      const r = await deal(M, 'Viper guy', { ask: 140, line: '$140 and we never saw you. We go in, we get a sandwich.', yes: 'Spicy or classic, boys?', soft: ['What does he get for this?', ['Hundred bucks off his tab, each time.', ['You', 'A hundred. That is it?'], 'I know, right? I would have asked for two.'], .5], tough: ['You know how the GO lot went', 4, 'We were just leaving. We were NEVER here. Boys! Car!'], goods: { watch: 'Deal. Sandwiches for everybody.', sneaks: 'Did he... did you get these from HIM? That is so messed up. Yes, deal.' }, fight: 'You picked a bad day' });
      M.gone(w); if (r === 'fight') { armed(M, 'smg'); await brawl(M, p.x, p.z, ['goon', 'rusher', 'flank', 'goon'], 'Clear the parking lot', 'Two o\'clock! He is EARLY!', 'Viper guy'); }
      await M.call(['Hamza', 'So it is Rehan.'], ['You', 'Yeah.'], ['Hamza', 'He helped me move, bro. He carried the fridge.'], ['Hamza', 'I am going to go play something with no people in it.']);
    },
    after: () => [['Rehan', 'yo how did it go today'], ['Rehan', 'you good?'], ['Rehan', '...you know']],
  },
  {
    at: M => { const k = shopP(M, 'Popeyes'); return [k.x, k.z]; },
    id: 'rehan', who: 'Rehan', title: 'Easy Money', sub: 'He carried the fridge', win: 'That is that', pay: 120, reply: ['Popeyes. Now', 'Bring the money you owe me too'],
    text: () => [['Rehan', 'Okay. So you know. I am at the Popeyes. I ordered for you, I do not know why. It is getting cold. Just come.', 'v']],
    async go(M) {
      const p = shopP(M, 'Popeyes'), b = friend(M, 'Rehan', p.x + 2, p.z + 2); M.G.score = 1;
      await M.meet(b, 'Meet Rehan at the plaza', ['I got you the spicy one.', ['You', 'Rehan'], 'Yeah. Okay. So the sneaker business did not go amazing.', ['You', 'You sold one pair. To your dad'], 'And he returned them! So I borrowed five grand from Vic. The box was how I pay it off. I just had to move it one time. Then your boy\'s car got towed with it inside.', ['You', 'And the trucks? Hamza\'s house? My STREET?'], 'He said he only wanted to talk to you.', ['You', 'With six guys?'], 'I know how it sounds when you say it like that.']);
      const c = await M.say('Rehan', 'So. You going to hit me, or...?', ['You are an idiot. Get in the car', 'We are done, man. Lose my number', 'You are going to feed Vic something for me', 'Eat first. Then I decide']); let e = c;
      if (c === 3) { await M.talk('Rehan', ['...', ['You', '...'], 'This is the worst sandwich I ever had.', ['You', 'It is pretty good, actually'], 'Yeah, no, it is really good.']); e = await M.say('Rehan', 'Why did you not just ask me for money? Is that what you want to say?', ['I would have given it to you, dumbass', 'I do not want to say anything. We are done', 'You owe me. Go feed Vic a story']); }
      M.flag('rehan', ['forgive', 'cut', 'bait'][e]); M.rep('Rehan', e === 1 ? -2 : 1);
      await M.talk('Rehan', [['That makes it so much worse.', 'Shotgun? No? Back seat. Yeah. Back seat is fair.'], ['Yeah. Okay.', 'Can I still be in the group chat? ...No. Yeah. No.'], ['Like a double agent?', ['You', 'Like a guy who owes me'], 'I am going to be so good at this. I have been practising on YOU.', ['You', 'Too soon'], 'Too soon. Sorry.']][e]);
      if (e !== 1) { await M.say('Rehan', 'Here. Last pair I have. Never opened. Trade them for something.'); gain(M, 'sneaks'); }
      M.radio('Rehan', 'Also, do not be mad. I may have told them I was here.'); armed(M, 'shotgun', 'smg'); if (e !== 1) M.fight.pal(b, 'pistol'); else b.leave = 5; const f = gang(M, p.x + 20, p.z - 14, ['rusher', 'goon', 'flank', 'flank', 'shooter'], 9); M.fight.alertAll(); await M.clear('Fight off Vic\'s crew', f);
      if (e !== 1) await M.call(['Rehan', 'I hit one! I closed my eyes, but I hit one!']); else await M.call(['Zaid', 'Hamza told me. So he is out?'], ['You', 'He is out.'], ['Zaid', 'He still has my charger.']);
    },
    after: M => [['The Boys', M.has('rehan') === 'cut' ? 'Rehan left the group' : 'i am sorry guys', 0, M.has('rehan') === 'cut' ? 'Hamza' : 'Rehan'], ['The Boys', M.has('rehan') === 'cut' ? 'feels weird' : 'you are paying for food until you die', 0, 'Zaid'], ['Harman', 'Meet tomorrow night. Every car in Brampton. Vic is coming too. Wear the black jacket.']],
  },
  {
    at: () => [735, 265],
    id: 'meet', who: 'Harman', title: 'The Meet', sub: 'Every car in Brampton', win: 'The whole city saw that', pay: 200, reply: ['Tell them I am coming', 'It is a trap, right?'],
    text: () => [['Harman', 'Brother, the whole city is in the Fortinos parking lot. The music is so loud a guy\'s tooth fell out. Vic says he wants peace. Brother, I do not believe in peace, I believe in progressive overload. Come.', 'v']],
    async go(M) {
      M.G.hour = 21.2; const p = M.free(735, 265), h = friend(M, 'Harman', p.x + 4, p.z + 3), z = friend(M, 'Zaid', p.x + 6, p.z), c = M.crowdAt(p.x, p.z, 10, 12); M.G.score = 1;
      await M.meet(h, 'Go to the car meet at Fortinos', [`There he is! Make some noise for my [brother|sister] ${M.name}! That is the [guy|girl] from the GO lot!`, ['Zaid', 'I was also there!'], 'Nobody asked, Zaid.', ['You', 'Where is Vic?'], 'By the red truck. He brought a "peace gift". {boom2}It is a fruit basket. I do not trust a man who brings grapes.']);
      const rh = M.has('rehan'); if (rh === 'cut') { const R = friend(M, 'Rehan', p.x - 5, p.z + 2); await M.meet(R, 'Somebody is standing next to the red truck', ['...Hey.', ['You', 'Really?'], 'He said he would clear the whole tab, man. I park the cars now.', ['Zaid', 'GIVE ME MY CHARGER!']]); R.leave = 9; } else if (rh) { const R = friend(M, 'Rehan', p.x + 8, p.z + 3); M.fight.pal(R, 'pistol'); M.radio('Rehan', rh === 'bait' ? 'I told Vic you are coming with thirty guys. He sent half his crew to watch the Longo\'s.' : 'I am staying behind you. Not to hide. Okay, to hide.'); }
      const v = await M.say('Vic', 'So you are the kid. Good jacket. Work for me. Two thousand a week, and nobody touches your mother\'s street again.', ['No. And say sorry to my friend\'s Civic', 'Three thousand', 'You brought grapes, bro']); if (v === 1) M.flag('greedy');
      await M.talk('Vic', [['Then you get the other gift.', 'Ha! I almost like you. Almost.', '{scratch}They are SEEDLESS! You know what? Kill him.'][v]]);
      armed(M, 'rifle', 'shotgun', 'smg'); for (const a of c) { a.keep = false; a.leave = 7; } M.fight.pal(h, 'shotgun'); M.fight.pal(z, 'smg');
      const w = rh === 'bait' ? [['goon', 'rusher'], ['shooter', 'flank', 'goon']] : [['goon', 'goon', 'flank', 'rusher'], ['shooter', 'shooter', 'flank', 'rusher', 'goon', 'goon']]; for (let i = 0; i < 2; i++) { const f = gang(M, p.x + (i ? -30 : 28), p.z + (i ? 22 : -18), w[i], 9); M.fight.alertAll(); M.radio('Harman', i ? 'More on the left! Bhenchod, there are so many bald men!' : 'It was a trap! I KNEW it! Never trust grapes!'); await M.clear('Survive the ambush', f); await M.wait(2); M.me.hp = Math.min(100, M.me.hp + 50); }
      M.radio('Zaid', 'He is running! Get to a car!'); const r = trucks(M, 3, ['goon', 'shooter']); await M.chase('Break through the trucks', r);
      await M.call(['Harman', 'Everybody filmed it. You are on four hundred stories right now. My cousin in Surrey just called me.'], ['Zaid', 'One guy edited it with sad music. You look so hard, bro.']); M.rep('street', 2);
    },
    after: () => [['Vic', 'You embarrassed me in a grocery store parking lot. Come to my yard. End of the road, kid.', 'v']],
  },
  {
    at: () => [150, 1320],
    id: 'end', who: 'Vic', title: 'Flower City', sub: 'Finish it', win: 'It is over', pay: 500, end: true, reply: ['I will bring my own grapes', 'I am already outside'],
    text: () => [['Vic', 'Tonight. My yard. Bring whoever you want, it just means a bigger bill.', 'v'], ['The Boys', 'we ride?', 0, 'Zaid'], ['The Boys', 'we ride', 0, 'Harman'], ['Vic', 'Well?']],
    async go(M) {
      M.G.hour = 20.2; const s = [150, 1320], T = ['Zaid', 'Harman', ...(M.has('rehan') !== 'cut' ? ['Rehan'] : [])].map((n, i) => friend(M, n, s[0] + i * 2.4, s[1] + i)); M.G.score = 1;
      await M.meet(T[0], 'Meet the boys outside the Viper yard', ['I called in sick for this. I do not even have a job.', ['Harman', 'I did a warm-up set. I am ready to die, or to do shoulders.'], ...(T[2] ? [['Rehan', 'I am terrified, and I love you guys.']] : [['Harman', 'Feels weird without Rehan, no?']]), ['You', 'Stay behind me'], 'Behind you? Bro, I have been behind you since grade nine. Let us go.']);
      armed(M, 'rifle', 'rifle', 'shotgun', 'smg'); T.forEach((a, i) => M.fight.pal(a, ['smg', 'shotgun', 'pistol'][i]));
      const dale = M.has('dale'); if (dale === 'fair' || M.has('list')) await M.talk(M.has('list') ? 'Keisha' : 'Dale', M.has('list') ? ['I read the licences out loud in the drivers\' room. {boom2}Half of them just went home. Tina is staying. Tina wants a turn.'] : ['You remember me? The cooler. I left the side gate open, and I sent the new guys for coffee. Go get my licence back.']); else if (dale === 'hurt') M.radio('Dale', 'You broke two of my fingers. I still have eight.');
      const g = gang(M, YARD[0] + 45, YARD[1] - 4, dale === 'fair' || M.has('allies') > 1 ? ['goon', 'rusher'] : dale === 'hurt' ? ['goon', 'flank', 'rusher', 'goon', 'shooter', 'shooter'] : ['goon', 'flank', 'rusher', 'goon', 'shooter'], 10); M.fight.alertAll(); await M.clear('Break into the yard', g);
      M.radio('Hamza', '{airhorn}I turned their lights off! And their sprinklers on! {bruh}I do not know why they have sprinklers!'); const g2 = gang(M, YARD[0] + 8, YARD[1], ['flank', 'flank', 'shooter', 'shooter', 'rusher'], 14); M.fight.alertAll(); await M.clear('Push to the back of the yard', g2); M.me.hp = 100;
      const proof = M.has('copy') || M.has('dashcam') === 'sana' || M.has('dashcam') === 'kyle', T2 = ['Then we finish it', ...(proof ? ['Look at page nine, Vic. Then look at me'] : []), 'Your guys. How much to go home?'];
      await M.talk('Vic', ['Stop there, kid! Thirty years I built this. With my own two hands, and other people\'s cars.', ['You', 'You bought my friend for a hundred bucks a pop'], 'I would have paid two. He never asked.']); const ch = await M.say('Vic', 'All this. Over a CIVIC.', T2); let calm = false, solo = false;
      if (proof && ch === 1) { await M.talk('Vic', ['...Where did you get that?', ['You', 'From everybody you ever crashed into'], 'That is twenty years in prison.', ['You', 'Or you put the gun down, and it is ten'], 'You are the first person in this city who ever read the paperwork.']); calm = true; }
      else if (ch === T2.length - 1) solo = await deal(M, 'Vic\'s crew', { ask: 400, floor: .5, line: 'He has not paid us since Diwali. $400 and he is alone.', goods: { watch: 'Is that real gold? Whatever. We are gone.', bangles: 'My wife is going to forgive me for so much. Boys, home.', bat: 'Signed? SIGNED? Okay, bye, Vic.' }, soft: ['Your licences are in his desk. Take them', ['...They are in the DESK?', 'Five years I thought the government had it.'], .3], fight: 'Forget it' }) !== 'fight';
      if (!calm) { const b = M.fight.foe('boss', YARD[0] - 28, YARD[1] + 10, L.Vic, { name: 'Vic Marlowe' }), g3 = solo ? [] : gang(M, YARD[0] - 24, YARD[1] + 4, ['goon', 'flank'], 8); M.radio('Vic', solo ? 'Cowards! I will do it myself! I always do it myself!' : 'Nobody leaves this yard without a receipt!'); M.fight.alertAll(); await M.clear('Take down Vic Marlowe', [b, ...g3]); }
      const o = ['Hand him to Sana and the police', 'Give the yard to Keisha', 'Take his safe and split it with the boys', 'Walk away. He is nobody now'], c = await M.say('Vic', 'Okay. Okay! You win. Everybody has a price, kid. What is yours?', o); M.flag('ending', ['law', 'crew', 'cash', 'walk'][c]); if (c === 2) M.pay(3000, 'Vic\'s safe'); M.fireworks(14);
      await M.talk('Zaid', [[M.has('copy') ? 'Sana has a copy, you have the original. He is so cooked. He is well done.' : 'Sana is already printing things. I have never seen a person print angrily before.', 'Keisha is the boss now. First rule, no towing on Fridays. Second rule, no Zaid in the trucks.', 'That is more money than I have ever seen. I am buying a second Civic. For the first Civic. As a friend.', 'You just left him there, holding his grapes. That is the coldest shit I have ever seen in my life.'][c], M.has('bag') ? 'And the bank still wants its bag back, you menace.' : 'Even the bank lady says hi.', { forgive: ['Rehan', 'I am paying. I mean, I am broke, but I am paying.'], bait: ['Rehan', 'So are we even?'], cut: ['Zaid', 'Rehan texted me. He says sorry. He also says he lost my charger.'] }[M.has('rehan')] || ['Zaid', 'We are alive, bro.'], ['You', M.has('rehan') === 'cut' ? 'He will be alright' : 'Get in the car'], 'Same as always, then. Food?']);
    },
    after: M => [['The Boys', 'food?', 0, 'Zaid'], ['The Boys', 'I am ten minutes away', 0, 'Harman'], ['Mama', { law: 'Beta, the police called to say thank you. I told them [he gets|she gets] it from me. Come home, I made biryani.', crew: 'A very nice lady named Keisha towed your uncle\'s car out of the driveway for free. I like her. Come home, I made biryani.', cash: 'Beta, there is so much money in the daal container that the daal does not fit. Come home, and explain it to me while you eat.', walk: 'People at the mosque were saying [my son is a good man|my daughter is a good woman]. I acted like I was not surprised. Come home, I made biryani.' }[M.has('ending')] || 'Come home, I made biryani.', 'v']],
  },
];
/* ---------------------------------------------------------- people who are just always there */
const MPDOOR = { x: 139.7, z: 1012.6, a: 1.842 }, pick = a => a[Math.random() * a.length | 0];
const chatty = (first, more) => async (M, a, n) => { const L = n ? more[(n - 1) % more.length] : first; await M.talk(a.name, L); };
export const eggs = [
  { who: 'Deshawn', at: () => ({ x: 51, z: 291 }), look: { parts: ['cap', 'vest', 'chain'], top: '#d9622b', sk: 4, tall: 1.05 }, pose: 17, shout: ['AYO! SLOW DOWN BEFORE I SPEED UP!', 'I AM THE MAYOR OF THIS CORNER!', 'WHO WANTS TO RACE ME? ON FOOT! ME AND YOUR HONDA!', 'I SEE YOU, SILVER COROLLA! I SEE EVERYTHING!', 'THIS STOP SIGN IS MY WIFE! RESPECT HER!'],
    talk: chatty(['FINALLY! Somebody with [a BEARD|STYLE]! Come here! You see that stop sign? Forty-one people ran it today!', ['You', 'You counted?'], 'I COUNT EVERYTHING! I counted YOU! You are ONE!'], [['MY GUY! The jacket! You look like a villain with a good dental plan!', ['You', 'Are you okay, bro?'], 'I had SEVEN iced coffees and I can hear COLOURS!'], ['I raced a school bus this morning. I LOST. But he was SCARED!'], ['You want a secret? A man smokes at Capistro and Leagate all day long. He knows everybody. EVERYBODY!']]) },
  { who: 'Guy from MP', at: M => { const o = MPDOOR; Object.assign(M.room, { x: o.x, z: o.z, a: o.a, look: null }); return { ...o, exact: true, yaw: o.a }; }, look: { parts: ['hair', 'beard', 'jacket', 'glasses'], top: '#5a2f1c', bot: '#26282c', sk: 3, wide: 1.12 }, pose: 0, shout: ['Psst. Boss. You need curtains?', 'I am from MP. Ask me what I sell.', 'Good price! Special price! Very loud price!'],
    talk: async (M, a, n) => {
      if (!n) await M.talk(a.name, ['Namaste, boss. I am from MP.', ['You', 'Mount Pleasant?'], 'Madhya Pradesh. But also Mount Pleasant. I am from MP, and I live in MP.', ['You', 'So you are from MP squared'], 'You are funny. Funny people get shot also. That is why I have a business.']);
      const c = await M.say(a.name, n ? pick(['Boss from MP! Come, come. New stock.', 'You again! Come inside. Wipe your shoes.', 'I am from MP, you are from MP. Family discount: zero percent.']) : 'So. You want to see my curtains?', ['Show me the curtains', 'Are they actually curtains?', 'Not today']);
      if (c === 1) { await M.talk(a.name, ['Some of them. The ones on the window.', 'The other ones have a magazine.']); M.arms(); } else if (c === 0) M.arms(); else await M.say(a.name, 'Okay. If anybody asks, we talked about drapes.'); } },
  { who: 'Uncle Shakeel', at: () => ({ x: -114, z: 157 }), look: { parts: ['beard', 'kameez', 'cap'], top: '#e0dcd0', hair: '#5a5048', sk: 1 }, pose: 15, grip: 'cig', smoke: 1, shout: ['This is my last one. Of this pack.', 'Astaghfirullah, the price of these things.', 'Oye, beta. You did not see me here.'],
    talk: async (M, a, n) => { if (!n) await M.talk(a.name, ['Walaikum salaam, beta. If my wife asks, I am at the mosque.', ['You', 'Uncle, that is your fourth one'], 'Fourth? I quit in 1998. This is just me checking that I still do not like it.', 'Take this. I found forty dollars in my prayer cap. It is a sign.']).then(() => M.pay(40, 'Uncle Shakeel')); else await M.talk(a.name, [['Do not start smoking, beta. It is terrible.', ['You', 'So why do you do it?'], 'Because I am terrible also.'], ['That Vic from the tow company asked me for a lighter once. I said no. Best thing I ever did.'], ['My wife can smell this from the 410. She has a gift.']][(n - 1) % 3]); } },
  { who: 'Pappu', at: M => { const p = shopP(M, 'Pizza Pizza'); return { x: p.x, z: p.z }; }, look: { parts: ['beard', 'long', 'jacket'], top: '#4a4238', bot: '#4a4238', hair: '#5d5650', sk: 3 }, pose: 0, shout: ['Boss! Nice shoes. Nice shoes, boss.', 'I used to have three trucks, you know. Three!', 'The pizza man here is a prince. Write that down.'],
    talk: async (M, a, n) => { if (n && n % 3 === 0) { await M.talk(a.name, ['I beat a man at chess today. He was a lawyer. He cried a little. It was beautiful.']); return; } const c = await M.say(a.name, n ? 'My favourite customer! I do not sell anything, but still.' : 'Boss. I had three trucks, a house and a very bad partner. Now I have this plaza, and I know everything that happens in it. Want to buy an old man a slice?', ['Here is $5, uncle', 'Tell me something first', 'Not today']); if (c === 0) { if (M.SV.money < 5) return M.talk(a.name, 'You are poorer than me! Sit, sit. I will buy YOU a slice.'); M.SV.money -= 5; M.rep('street', 1); await M.talk(a.name, 'God bless you, boss. You have a good face. The tow trucks sleep west of the GO, by the tracks. You did not hear it from me.'); } else if (c === 1) await M.talk(a.name, ['The partner who stole my trucks? His name was Marlowe.', ['You', 'Vic Marlowe?'], 'So when you see him, boss, tell him Pappu is still playing chess.']); else await M.talk(a.name, 'No problem, boss. You looked at me when you said it. Most people do not.'); } },
  { who: 'Lucky', at: () => ({ x: 22, z: 1619 }), look: { parts: ['hair', 'hood'], top: '#5b7a34', sk: 2 }, pose: 16, shout: ['Bro. The sky is so far.', 'Is the road moving, or is it me?', 'I can feel Creditview in my teeth.', 'Who turned the grass on?'],
    talk: async (M, a, n) => {
      const [q, r] = [['Shhh. The grass is telling me a story.', 'Bro, you are lying at Creditview and Bovaird'], ['I ate one brownie. One. It was called Goodnight Sharma.', 'Do you need help?'], ['You are floating. Why are you floating?', 'I am standing, bro']][n % 3];
      await M.talk(a.name, [q, ['You', r], '{sus}Wait. Wait, wait, wait. Why do you have my face?', 'THAT IS MY FACE! GIVE ME BACK MY FACE!']);
      const o = M.fight.foe('brawl', a.x, a.z, a.look, { name: 'Lucky', cop: 0 }); o.x = a.x; o.z = a.z; o.look = a.look; o.alert = true; o.last = { x: M.me.x, z: M.me.z }; a.hide = true; const back = () => { if (M.fight.foes.includes(o) || Math.hypot(a.x - M.me.x, a.z - M.me.z) < 60) return setTimeout(back, 4000); a.hide = false; }; setTimeout(back, 20000);
    } },
  ...[['Gurdeep', 'Starbucks', 'Break time. I have been on break since eleven.', ['turban', 'beard', 'vest'], '#d9622b'], ['Nadia', 'Subway', 'I quit smoking. This is my ex-cigarette.', ['long', 'jacket'], '#26303f'], ['Curtis', 'Royal Paan', 'You got a light? Oh, wait. It is already lit.', ['cap', 'beard', 'hood'], '#4b5a63'], ['Raju', 'Kang', 'My doctor said cut down. So I cut down my doctor.', ['hair', 'beard'], '#c9772c']].map(([who, shop, line, parts, top], i) => ({ who, at: M => { const p = shopP(M, shop); return { x: p.x + 3, z: p.z + 2 }; }, look: { parts, top, sk: 1 + i % 4, wide: 1 + i * .07 }, pose: 15, grip: 'cig', smoke: 1, shout: [line, 'What a day, bro.', 'Fuck, it is always cold when I smoke.'], talk: chatty([line, 'You good, though? Clean jacket.'], [['Every time I light one, the bus comes. It is a superpower.'], ['Viper towed my car while I was IN it. I was asleep, but still.']]) })),
];
