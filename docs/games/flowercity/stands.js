// The people who come to watch you play: a crowd on both sides, side bets, and a fan who remembers you.
const { sin, cos, PI, random, max, atan2, exp } = Math, pick = a => a[random() * a.length | 0];
export const CROWD = {
  good: ['OHHHH! Did you SEE that?', 'Let\'s GOOO!', 'That\'s what I\'m talking about, fam!', 'Again! Do it again!', 'Somebody call the Raptors!', 'I taught [him|her] that! I did NOT, but I\'m telling everybody!', '<<Holy SHIT! Did you get that on your phone?~Holy MOLY! Did you get that on your phone?>>', 'Shabash, puttar! Shabash!', 'That one\'s going on TikTok!'],
  bad: ['Ohhh, come ON, man!', 'My grandmother hits that. And she\'s in Ludhiana.', '<<What the fuck was THAT?~What on earth was THAT?>>', 'It\'s the sun! The sun was in [his|her] eyes!', 'I had ten dollars on that!', 'Yaar, close your eyes next time. Same result.', 'It\'s okay! It\'s okay. It was bad, but it\'s okay.', 'Somebody get [him|her] some water. And some lessons.'],
  idle: ['Samosas! Two for three dollars! Who wants samosas?', 'Sit down, uncle, I can\'t see!', 'Who\'s that? [He\'s|She\'s] from Mount Pleasant, no?', 'If [he|she] makes this one, I\'m naming my son after [him|her].', 'No pressure! Everybody\'s just watching! All of us!', 'I left work for this. I told them it was the dentist.', 'DE-FENCE! DE-FENCE! ...Wrong sport? Okay.', 'My cousin almost went pro, you know. Almost. He had a knee.'],
  win: ['THAT\'S my neighbour! That\'s my NEIGHBOUR!', 'Legend. LEGEND! Somebody lift [him|her] up! Not me, my back.', 'Free samosas! No. Half price samosas!'],
  lose: ['Refund! I want a refund! I didn\'t pay, but I want a refund!', 'Next time, champ. Next time.', 'I\'m still proud. I\'m also leaving.'] };
const BOOK = ['You playing? Good. I\'m taking bets. I say you can\'t get @. Money where your mouth is?', 'Everybody here says you choke. I don\'t say it. I only hold the money. @ to win. You in?', 'Small crowd, big mouths. Get @, and I pay double. You want some of this?'],
  PAID = ['Take it. Take it! I have three kids, but take it.', 'Double. Like I said. Don\'t count it in front of me, it hurts.'], KEPT = ['Thank you for your donation. It goes to my deck.', 'Pleasure doing business. Same time tomorrow? Please say yes.'];
export const BOOKIE = { BOOK, PAID, KEPT };
// the fan: [what they say, your answers, what they say back]. Every game is the next one, and after that it goes round
export const LOVE = [
  ['Hi. HI! Oh my God. I love you. I love your... game. I love your game.', ['Thank you. What\'s your name?', 'You can love both'], ['It\'s... I forgot. I FORGOT MY NAME. I\'ll tell you next time!', '{gasp} Okay. Okay! I have to go and tell everybody I have ever met.']],
  ['You came back! I made a sign. It fell in a puddle. It said your name, and then it said MARRY, and then it got wet.', ['Marry? We just met', 'Make another sign'], ['We met LAST time! I have a picture of your elbow!', 'I\'m going to the dollar store RIGHT NOW.']],
  ['I told my mom about you. She said, does [he|she] have a job? I said, Mom. [He|She] has TALENT.', ['Tell your mom I said hi', 'I do have a job. It\'s complicated'], ['She\'s going to FAINT. She\'s going to faint, and then she\'s going to cook.', 'Complicated! That\'s so hot. <<That\'s so, so hot.~I mean, it IS hot out.>>']],
  ['Okay, don\'t laugh. I got the whole front row wearing your number. You don\'t have a number. I picked one.', ['What number?', 'That\'s the nicest thing anybody\'s done for me'], ['Six. And then somebody added a seven, and now nobody can stop saying it.', 'I\'m not crying. It\'s the samosas. They\'re spicy. I\'M FINE.']],
  ['I had a dream about you. You won, and then we went to Wonderland, and there was no line. NO LINE.', ['Now I know it was a dream', 'Let\'s go for real, then'], ['{laugh} See? Funny, AND good at sports. It\'s not fair to the others.', '<<You, me, and the dark ride. I\'m going to need a minute to breathe.~FOR REAL? I need to sit down. I need to buy a hat.>>']]];
export function makeStands(X) {
  const { G, me, audio, voice, say, pay, toast, actor, W, SV, save, look, strip } = X; let L = [], b0 = null, last = 0, mood = 0, sign = 0, talkT = 0, over = 0;
  const words = k => { const p = pick(L); if (!p) return; const t = pick(CROWD[k]); voice.speak('Stranger', t, { f: p.f, at: p, reach: 70, vol: 1 }); };
  // where they stand, [ahead, to the side]: always somewhere you can see them while you play
  const row = (n, f) => Array.from({ length: n }, (_, i) => f((i + .5) / n, i % 2)), SPOT = {
    kick: [...row(18, (t, k) => [5.1 + k * 1.05, (t - .5) * 29]), ...row(5, (t, k) => [-2 - t * 14, 17 + k]), ...row(5, (t, k) => [-2 - t * 14, -17 - k])],
    hoop: [...row(14, (t, k) => [3.4 + k * 1.05, (t - .5) * 17]), ...row(5, (t, k) => [-t * 8, 9.4 + k]), ...row(5, (t, k) => [-t * 8, -9.4 - k])],
    base: [...row(11, (t, k) => [9 + t * 13, 12.6 + t * 13 + k * 1.2]), ...row(11, (t, k) => [9 + t * 13, -12.6 - t * 13 - k * 1.2])],
    bat: [...row(12, (t, k) => [32 + k * 1.1, (t - .5) * 20]), ...row(7, (t, k) => [12 + t * 17, 11 + k]), ...row(7, (t, k) => [12 + t * 17, -11 - k])] };
  const fill = b => { L = []; for (const [f0, r0] of SPOT[b.kind || 'bat']) { const f = f0 + random() * .5, q = r0 + random() * .5, x = b.x + sin(b.yaw) * f - cos(b.yaw) * q, z = b.z + cos(b.yaw) * f + sin(b.yaw) * q; if (W().inBld(x, z) || W().inWater(x, z)) continue; const l = look(x, z); L.push({ x, z, yaw: atan2(b.x - sin(b.yaw) * 4 - x, b.z - cos(b.yaw) * 4 - z), look: l, f: X.voiceOf(l), pose: 0, pt: random() * 9, am: 0, ph: 0, i: L.length, jump: random() }); } };
  const score = b => b.kind ? b.score : b.runs, need = b => b.goal;
  return {
    // called every frame, with or without a game on
    step(dt) { const b = G.bat; if (b !== b0) { b0 = b; if (b) { fill(b); last = score(b); b.wk0 = 0; mood = 0; talkT = 2; over = 0; } else over = 7; }
      if (!b) { if (over > 0 && (over -= dt) <= 0) L = []; }
      else { const s = score(b), big = b.kind ? s > last : s - last > 3; if (s > last) { last = s; if (big) { sign = 1; mood = 2.8; audio.play('cheer'); if (random() < .8) setTimeout(() => words('good'), 350); } } else if (b.wk > (b.wk0 || 0) || b.kind && b.st === 'end' && b.st0 !== 'end') { if (b.wk > (b.wk0 || 0) || !(mood > 1)) { sign = -1; mood = 2; audio.play('gasp'); if (random() < .6) setTimeout(() => words('bad'), 400); } b.wk0 = b.wk || 0; } b.st0 = b.st; if ((talkT -= dt) < 0) { talkT = 7 + random() * 6; if (!(mood > 0) && !voice.any) words('idle'); } }
      mood = max(0, mood - dt); for (const p of L) { p.pt += dt; p.pose = mood > 0 ? sign > 0 ? p.jump < .8 ? 3 : 8 : p.jump < .5 ? 24 : 0 : (p.pt * .13 + p.jump * 5 | 0) % 5 === 1 ? 1 : (p.pt * .11 + p.jump * 7 | 0) % 6 === 2 ? 5 : p.jump > .86 ? 8 : 0; if (p.pose === 24 && p.pt % 2 > 1.9) p.pose = 0; } },
    draw(put) { for (const p of L) put(p); }, get n() { return L.length; },
    // money on it, before the game starts. Gives back what to do when it is over
    async bet(goal, unit) { if (SV.money < 20 || G.test === 2) return null; const t = pick(BOOK), c = await say('Bookie', t.replace('@', `${goal} ${unit}`), ['$20 on me', SV.money >= 100 ? '$100 on me' : 'All of it', 'No bets, just playing'], t.replace('@', 'enough')); if (c === 2) return null; const m = c ? SV.money >= 100 ? 100 : SV.money : 20; return m; },
    async after(won, m) { mood = 5; sign = won ? 1 : -1; if (won) audio.play('cheer'); words(won ? 'win' : 'lose'); if (m) { pay(won ? m : -m, won ? 'You won the bet' : 'You lost the bet'); await say('Bookie', pick(won ? PAID : KEPT)); }
      if (won) { const F = (SV.fan ??= { n: 0 }), q = LOVE[F.n % LOVE.length], girl = !SV.look.girl, name = girl ? 'Tina' : 'Kev', a = actor(name, me.x + sin(me.yaw) * 1.4, me.z + cos(me.yaw) * 1.4, girl ? { parts: ['hood'], m2: ['pony', 'ears'], fem: 1, top: '#c2255c', bot: '#26303f', hair: '#3c2417', sk: 1 } : { parts: ['cap', 'hair', 'hood'], m2: [], top: '#c2255c', bot: '#26303f', hair: '#14110f', sk: 2 }); a.keep = true; a.pose = 3; try { const c = await say(name, q[0], q[1]); a.pose = 0; await say('You', q[1][c]); await say(name, q[2][c]); F.n++; save(); } finally { a.keep = false; a.leave = 20; } } },
  };
}
