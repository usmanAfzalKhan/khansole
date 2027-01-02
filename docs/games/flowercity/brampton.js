// What the city is known for: places you discover, the kinds of trouble people here really report, and Vince on the radio. All the people are invented.
// Crime types and hot streets come from Peel police's own yearly numbers and local news (Queen, Kennedy and Rutherford lead for break-ins; Ram, CR-V, RX and Civic for stolen cars). No real case or person is used.
export const LAND = [
  // [name, x, z, how close, what to know, little picture]
  ['Mount Pleasant Village', 146, 1112, 60, 'A GO station with a town built round it', 'clock'],
  ['Brampton City Hall', 5288, 99, 55, 'Built 1991. Parking was easier before', 'civic'],
  ['Gage Park', 5398, 209, 60, 'Open since 1903. The oldest park in the city', 'tree'],
  ['The Rose', 5231, -118, 45, 'The theatre downtown, and its tower', 'stage'],
  ['Queen and Main', 5260, 0, 28, 'The Four Corners. Everything started here', 'cross'],
  ['Brampton GO', 5280, -219, 45, 'Trains since 1856', 'train'],
  ['Old Peel Courthouse', 5330, 210, 40, 'The county jail was next door. Short walk', 'civic'],
  ['Dale Estate', 5090, -560, 90, 'Once among the largest greenhouses in the world. Why it is the Flower City', 'flower'],
  ['Bramalea City Centre', 8244, -3430, 120, 'Canada\'s first planned satellite city got its mall in 1973', 'bag'],
  ['Chinguacousy Park', 8920, -4319, 150, 'A ski hill, in a city with no hills', 'tree'],
  ['Professor\'s Lake', 7190, -6330, 110, 'It was a gravel pit. Now it has a beach', 'wave'],
  ['CAA Centre', 9389, 2072, 130, 'Hockey, cricket, and a very large parking lot', 'stage'],
  ['Shoppers World', 6892, 2164, 130, 'Main and Steeles, since 1969', 'bag'],
  ['Trinity Common', 4930, -4830, 170, 'Nobody has ever parked here calmly', 'bag'],
  ['SilverCity', 4632, -5216, 60, 'Every first date in Brampton since 1999', 'stage'],
  ['Sheridan College', 7002, 3392, 130, 'Davis Campus. Bring a charger and a Presto card', 'book'],
  ['Brampton Civic Hospital', 6544, -6822, 130, 'Open since 2007. Bring snacks', 'heart'],
  ['Heart Lake', 2602, -5242, 170, 'A real lake left by the ice', 'wave'],
  ['Brampton Airport', -4100, -8290, 260, 'It is in Caledon. Nobody talks about it', 'plane'],
  ['Cassie Campbell', 64, -1231, 110, 'Named for a captain who won gold twice', 'stage'],
  ['Gore Meadows', 10569, -12001, 150, 'The far east. Large houses, larger weddings', 'stage'],
  ['Springdale', 5153, -8023, 140, 'The library with the grass roof', 'book'],
  ['Southfields', -114, -7839, 140, 'Caledon starts here. So do the trucks', 'tree'],
  ['Downtown Georgetown', -7850, 3900, 120, 'An old main street that knows your business', 'clock'],
  ['Georgetown GO', -6140, 2979, 60, 'The stone station on the hill', 'train'],
  ['Georgetown Marketplace', -5737, 4094, 130, 'If you live here, you have seen your teacher here', 'bag'],
  ['22 Division', 7891, 2783, 60, 'You will be back', 'civic'],
  ['21 Division', 8364, -3776, 50, 'Peel police, Bramalea', 'civic'],
  ['Peel Courthouse', 7994, 2661, 70, 'Where parking tickets become a personality', 'civic'],
  ['Bramalea GO', 10859, -1930, 90, 'Two thousand parking spots. All taken', 'train'],
  ['Main and Steeles', 7416, 2194, 45, 'Where the LRT ends and the argument begins', 'cross'],
  ['McLaughlin Corners', 2085, -1210, 70, 'Every kind of food, one kind of parking', 'bag'],
  ['David Suzuki Secondary', 3024, 2069, 110, 'Solar panels on the roof, drama in the halls', 'book'],
  ['The Old Farmhouse', -6917, -11405, 90, 'Nobody has lived here since', 'ghost'],
  ['Baba Balak Nath Temple', 1055, 133, 55, 'Bells in the morning', 'dome']
];
const P = (t, ...o) => [t, ...o];
/* ---------- Vince. He is the joke ---------- */
// A retired goalie who thinks the country ended with his career. He never quite says it. His callers agree with him, which makes him say more, and then somebody lets the air out
export const VINCE = [
  'Hit The Boards, ninety six point three. I\'m Vince Carbonara. Nineteen ninety one, I stopped forty four shots with a broken toe. Nobody asked about my feelings. I didn\'t HAVE feelings. We had soup.',
  ['My old club, the Brampton Battleaxes. Lost again. Eight to one. I looked at the roster, I said, where are all the... you know. The Italian guys. The Tonys.', ['Caller Doug', 'You\'re just saying what everybody\'s thinking, Vince.'], 'THANK you, Doug. I\'m not saying anything. I\'m saying the names got longer and the score got worse. That\'s math.', ['Caller Doug', 'Your last season was eight to one too, Vince.'], 'That was a different eight, Doug.'],
  ['We\'re talking about the captain. Fifty one goals. Everybody loves him. I just think, in MY day, a captain ate a veal sandwich.', ['Caller Amrit', 'Hi Vince. I\'m the captain.'], 'Oh. Hey, buddy. Big fan. I was just saying you\'re very... articulate.', ['Caller Amrit', 'I was born at Peel Memorial, Vince.'], 'And you can hardly tell!'],
  ['So the goalie lets one in on Saturday. And I\'m not being funny, but was he tired? Was he fasting? Was he up with one of his baby mamas?', ['Caller Jerome', 'Vince, I\'m the goalie. I\'ve been married eleven years. You were at the wedding.'], 'Beautiful ceremony. Very loud.', ['Caller Jerome', 'You\'ve been divorced four times, Vince.'], 'We\'re going to a break.'],
  ['I\'ll say it. You used to walk into the arena and smell popcorn. Now it smells like FLAVOUR. I don\'t know who asked for that.', ['Caller Nonna', 'Vincenzo. It\'s your mother. You ordered the butter chicken twice on Thursday.'], 'Ma, I\'m on the air.', ['Caller Nonna', 'You cried, Vincenzo. You said it was better than mine.'], 'I said it was DIFFERENT, Ma!'],
  ['People call me a racist. Me! My barber is Lebanese. My dentist is Chinese. My lawyer is Jamaican, my other lawyer is Sikh, and my ex-wife\'s new husband is from Ghana, and he\'s a WONDERFUL man, she tells me every week.', ['Caller Doug', 'You\'re surrounded, Vince.'], 'I AM surrounded, Doug! By professionals!'],
  ['Immigration. My grandfather came here with nothing. No English, no papers, eleven kids in a basement. And he said to me, Vince, shut the door behind you.', ['Caller Priya', 'So he was an immigrant, in an illegal basement.'], 'It was a HERITAGE basement.'],
  ['We went to a cricket match. Five days. FIVE DAYS! I\'ve had marriages shorter than that.', ['Caller Doug', 'And nobody even fights, Vince.'], 'Nobody fights, Doug! They stop for TEA! And then a grandma two rows up gave me a pakora, and I... I have a season ticket now. Don\'t tell anybody.'],
  ['Young fella calls me a boomer. I said, son, I\'m a legend. I have a street named after me.', ['Caller Jerome', 'That\'s a loading dock, Vince.'], 'It\'s a STREET, for TRUCKS.'],
  ['Final score last night, six to seven.', ['Caller Kids', 'SIX SEVENNNN!'], 'Who let these kids have the number? Get off the... what does it MEAN? Is it a gang? Is it a gang, Doug?', ['Caller Doug', 'It\'s my grandson, Vince. He does it at church.']],
  ['Coach says the boys need diversity training. I did mine in nineteen eighty eight. I shared a hotel room with a guy from QUEBEC.', ['Caller Amrit', 'And how did that go?'], 'We don\'t talk. But I respect him. From a distance. In English.'],
  ['You want to know what\'s wrong with this city? Nobody says hello. I stand in my driveway, I look at people, nobody says hello.', ['Caller Priya', 'Vince, I\'m your neighbour. You were holding a hose and filming us.'], 'For SAFETY. And your garden is gorgeous, and I hate that.']
];
export const SIX7 = [
  ['MC Lowkey', 'The temperature right now is six, seven degrees. Say it with your hands, Brampton. Both hands off the wheel. Actually, no. One hand.'], ['MC Lowkey', 'A man on Queen Street got a ticket for doing sixty seven in a sixty. He told the judge it was worth it. The judge did the hand thing.'],
  ['DJ Gurjot', 'My nephew failed math. Every answer was sixty seven. One of them was right, and now he thinks he\'s a genius.'], ['DJ Gurjot', 'Oye, the bus is six, seven minutes late! No, really, that\'s the actual update!'],
  ['Uncle Balwinder', 'What is this six seven? My grandson says it all day. I said, those are numbers. He said, exactly. I took the Wi-Fi.'], ['Uncle Balwinder', 'I am sixty seven years old. Every child in the gurdwara parking lot cheers when I say it. Finally, respect.'],
  ['Kiran', 'Somebody requested this song six, seven times. We know it\'s you. We can see the number.'], ['Gord', 'Lost dog in Caledon. Answers to Duke. About sixty seven pounds. And I don\'t know why the kids in the office are laughing, it\'s a missing dog.'],
  ['Big Delroy', 'Mi order six wing. Di man say, six, seven? Mi say, yes, seven, if yuh offering. Now every pickney inna di shop a scream. Mi nuh get it. Mi get di wing.'], ['Auntie Savi', 'Darling, I have six children. Seven, if you count the husband. Why you all laughing so?']
];
// what the kids are saying, read out by people who should not be saying it
export const ROT = [
  ['MC Lowkey', 'Traffic on the four ten. A man pulled over, took one fry from every car, and said it\'s the Fanum tax. Police are calling it robbery. I\'m calling it culture.'], ['MC Lowkey', 'Shout out to all the single moms listening tonight. You\'re the mom, the dad, and the fraud department. He said he\'s \'between jobs\'. He\'s between COUCHES.'],
  ['MC Lowkey', 'To the guy gooning in the Walmart parking lot: {{we can see you, bro. The windows aren\'t tinted. That\'s just dirt~go home, bro. Drink some water. Call your mother}}.'], ['DJ Gurjot', 'My nephew ate half my paratha and said, Fanum tax. I said, I already pay income tax, property tax, and carbon tax! Put the paratha BACK!'],
  ['DJ Gurjot', 'Somebody asked me, uncle, are you a sigma? I said no, beta, I\'m a Libra. They laughed for twenty minutes.'], ['DJ Gurjot', 'A caller says his roommate is in the goon cave. I said, is that near Rockwood? We can go on Sunday, I\'ll bring roti. ...Why is everybody crying?'],
  ['Uncle Balwinder', 'My son says he has rizz. I took him to the doctor.'], ['Uncle Balwinder', 'What is Fanum tax? You take my samosa, and you call it a TAX? At least the government sends a letter!'],
  ['Kiran', 'This one goes out to a single mom in Springdale. She says, if he brings up his podcast, she\'s leaving. Queen behaviour.'], ['Kiran', 'He told me he was a provider. He provided one granola bar, and he took a bite. Fanum tax, he said. Blocked.'],
  ['Gord', 'The kids tell me I\'m \'cooked\'. Well, I\'m medium rare at best. Here\'s a song.'], ['Gord', 'We got a letter from a single mom in Bolton. She fixed the truck, the roof, and the dog. Sir, whoever you are, you fumbled.'],
  ['Big Delroy', 'Mi pickney tek two a mi dumpling an\' seh, Fanum tax. Mi seh, alright. An\' mi tek him PlayStation. Delroy tax.'], ['Big Delroy', 'Big up every single mother inna Brampton. Yuh strong. An\' to di man dem: di baby have yuh whole face, Kevin. Stop ask fi test.'],
  ['Auntie Savi', 'My grandson say he goonin\' tonight. I ask he mother what is that. She drop the phone. I still don\'t know, darling. Nobody will tell me.'], ['Auntie Savi', 'I raise three children by meself, and I tell you, the best thing that man ever give me is the door closing behind he.']
];
export const ROTST = [
  ['Bro took three of my wings and said Fanum tax.', 'That\'s not tax, bro. That\'s poverty.'], ['My dad charges ME Fanum tax. On food HE bought.', 'That\'s just called having a dad.'], ['He\'s dating a single mom now.', 'Good. She\'ll finally raise him.'],
  ['She\'s a single mom of two and she still has a better credit score than you.', 'The BABY has a better credit score than me.'], ['My mom says I need a girl who cooks. I said, Mom, I\'m the one who\'s cooked.', 'Fully cooked. Well done.'], ['Where\'s Arjun been all week?', '{{Goon cave. We lost him, bro~In his room with the blinds down. We lost him, bro}}.'],
  ['{{He\'s got three monitors, a humidifier, and no job. That\'s a gooner, bro~He\'s got three monitors, a humidifier, and no job}}.', 'He told my auntie he works in cyber security.'], ['I have negative aura.', 'You waved at somebody who wasn\'t waving at you. I saw it. Minus ten thousand.'], ['Her baby daddy pulled up on an electric scooter.', 'With the kid on it?'],
  ['Is he a sigma?', 'He\'s a shift supervisor at a vape store.'], ['Skibidi.', 'You\'re thirty two, Vikram. You have a mortgage.'], ['Single moms in Brampton got a minivan, two jobs, and a lawyer.', 'And a cousin. Don\'t forget the cousin.']
];
export const SIXST = [['Yo, what size shoe are you?', 'Six, seven.'], ['How many people live in your basement?', 'Six. Seven. Depends who\'s asking.'], ['What time is it?', 'Like, six, seven.'], ['How much was the samosa?', 'Six for seven dollars. SIX SEVEN!'], ['Is he tall?', 'Bro, he\'s six seven. I swear to God. Six. Seven.']];
/* ---------- trouble ---------- */
// each one: where it fits (a part of town, or 0), who, how they look, and what happens. T is the toolbox in life.js
const man = (top, parts = ['hair'], o = {}) => ({ parts, top, bot: '#1f2226', fem: false, sk: 2, ...o });
export const CRIMES = [
  { id: 'polite', on: 'foot', who: 'Polite Robber', look: man('#2b3440', ['hood', 'mask']), shout: 'Excuse me! Sir! Sorry to bother you!', async go(T) {
    const c = await T.ask('Hi. So sorry. This is a robbery. Do you have a minute?', ['Here. Take it', 'Did you practise this?', 'No. I\'m busy']);
    if (c === 0) { T.pay(40); await T.say('Oh, perfect. Thank you so much. Do you want a receipt? I\'m on a co-op placement.'); } else if (c === 1) { await T.say('In the mirror. For like an hour. Was it the \'sorry\'? My mom says I say sorry too much.'); await T.you('You\'re doing great, bro. Go home'); await T.say('Honestly? I needed that. Have a good night.'); } else { await T.say('Okay! No, totally, boundaries. I respect that. I\'ll email you.'); } } },
  { id: 'fakegun', on: 'foot', hot: 'core', who: 'Lil Nervous', look: man('#15181b', ['hood']), shout: 'Yo! YO! Empty your pockets!', async go(T) {
    const c = await T.ask('{{I will blow your fucking head off~I will end you}}, bro! Wallet! Phone! Presto card!', ['Take the money', 'Bro, the tip is orange', 'Swing first']);
    if (c === 0) { T.pay(60); await T.say('It WORKED? I mean, yeah! That\'s right!'); T.run(60); } else if (c === 1) { await T.say('It\'s a... limited edition.'); await T.you('It says ages eight and up'); await T.say('I AM eight and up! {{Fuck this~Forget this}}. I told Tyler it wouldn\'t work.'); T.run(0); } else T.brawl('fist', 1); } },
  { id: 'gold', on: 'foot', hot: 'mall', who: 'Gold Auntie', look: { parts: ['long'], top: '#7a2f5a', bot: '#5a2246', fem: 1, sk: 2 }, shout: 'Beta! Beta, you look just like my son!', async go(T) {
    const c = await T.ask('So [handsome|pretty]! God bless you! Here, take this ring, pure gold, a gift for your mother. Come, give auntie a hug!', ['Hug her', 'No hugs. I watched the news', 'What\'s your son\'s name?']);
    if (c === 0) { T.pay(80); await T.say('Such a good [boy|girl]! Okay, bye bye!'); T.toast('The ring is plastic. Your wallet is lighter', 5); T.run(80); } else if (c === 1) { await T.say('Which news? They used the bad photo? They ALWAYS use the bad photo!'); T.run(0); } else { await T.say('His name is... Honda.'); await T.you('You read that off the car behind me'); await T.say('Honda is a very common name in our village.'); } } },
  { id: 'keyless', on: 'foot', hot: 'rich', who: 'Antenna Guy', look: man('#3c4450', ['cap', 'vest']), pose: 9, shout: 'Evening! Just checking the Wi-Fi!', async go(T) {
    const c = await T.ask('I\'m with the internet company. I\'m holding this antenna next to a Lexus because of... the internet.', ['At night? In a mask?', 'I\'m calling the cops', 'How much for the Lexus?']);
    if (c === 0) { await T.say('Fibre is very dangerous, sir.'); await T.say('Look, three of them got taken on this street since Friday. At this point I\'m basically a valet.'); } else if (c === 1) { await T.say('Go ahead! They\'ll give you a file number. You can frame it.'); T.run(0); T.tip(40, 'Neighbourhood watch'); } else { await T.say('It\'s already on a boat, bro. But I like your energy. Here.'); T.tip(25, 'Hush money'); } } },
  { id: 'catalytic', on: 'foot', hot: 'work', who: 'Under The Car', look: man('#4b4f38', ['cap', 'beard']), shout: 'Don\'t mind me! Oil change!', async go(T) {
    const c = await T.ask('What? Everybody does oil changes at the side of the road. With a saw.', ['Whose car is it?', 'Cut mine and I cut you', 'Need a hand?']);
    if (c === 0) { await T.say('Great question. Philosophically? Nobody owns anything.'); await T.you('So it\'s not yours'); await T.say('It\'s ABOUT to be lighter. That\'s all I\'ll say.'); T.run(0); } else if (c === 1) { await T.say('Relax! Yours is a hatchback! I have standards!'); } else { await T.say('Finally, somebody from this generation who wants to work. Hold the flashlight. No, on the THING. You\'re just like my [son|daughter].'); T.tip(30, 'Honest work'); } } },
  { id: 'porch', on: 'foot', hot: 'homes', who: 'Porch Pirate', look: man('#8a5a2b', ['cap']), hold: 1, shout: 'Delivery! I\'m delivering!', async go(T) {
    const c = await T.ask('I am delivering this package. From the porch. To my car.', ['Put it back', 'What\'s inside?', 'Walk away']);
    if (c === 0) { await T.say('Do you know how hard it is? Forty doors a day. Half of it is vitamins!'); T.run(0); T.tip(35, 'A grateful neighbour'); } else if (c === 1) { await T.say('Let\'s see. It\'s... a doorbell camera.'); await T.you('Is it recording?'); await T.say('The light is green. Is green good? GREEN IS NOT GOOD!'); T.run(0); } else await T.say('That\'s the community spirit. Mind your business. Beautiful.'); } },
  { id: 'butter', on: 'foot', hot: 'shops', who: 'Butter Man', look: man('#6b5a3a', ['cap', 'jacket'], { wide: 1.25 }), shout: 'Psst. Psst! You need butter?', async go(T) {
    const c = await T.ask('Salted. Unsalted. I got cheese in the left sleeve. Nine dollars in the store. Three with me.', ['Buy butter', 'Why is your coat melting?', 'You stole this']);
    if (c === 0) { T.pay(3); T.heal(); await T.say('Pleasure. Keep it cold. Act natural. Don\'t run, it shifts.'); } else if (c === 1) { await T.say('It\'s a race against time, my friend! Every customer, they want to CHAT!'); } else { await T.say('I liberated it. Nine DOLLARS! For butter! Who\'s the real thief? Me. But also them!'); } } },
  { id: 'landlord', on: 'foot', hot: 'homes', who: 'Landlord Gary', look: man('#28415f', ['hair', 'jacket'], { sk: 0 }), shout: 'You looking for a basement? Beautiful unit!', async go(T) {
    const c = await T.ask('One bedroom. Also the kitchen. Also the furnace. First, last, and a deposit, cash, today. Fourteen other people want it.', ['Pay the deposit', 'Can I see it?', 'Fourteen people LIVE in it']);
    if (c === 0) { T.pay(100); await T.say('Congratulations! Here\'s the key. It\'s the key to a Corolla, but it\'s the thought.'); T.run(100); } else if (c === 1) { await T.say('You can see it from here. See that window? No, lower. Lower. That puddle. Yes.'); } else { await T.say('In SHIFTS. It\'s called co-living, they love it in Toronto.'); } } },
  { id: 'hammers', on: 'foot', hot: 'mall', who: 'Hammer Guy', look: man('#1b1d20', ['hood', 'mask']), pal: 1, shout: 'Yo, which way\'s the jewellery store?', async go(T) {
    const c = await T.ask('It\'s for, uh, a proposal. All four of us. We\'re all proposing.', ['Why the hammers?', 'It\'s that way, by the police', 'Drop the hammer']);
    if (c === 0) { await T.say('She said she wanted something SMASHING.'); await T.say('Bro, that was good. Did you hear that? I should do comedy. I\'m wasted in crime.'); } else if (c === 1) { await T.say('Oh, thanks bro. Wait. By the what?'); T.run(0); } else T.brawl('bat', 2); } },
  { id: 'qr', on: 'foot', hot: 'core', who: 'Parking Guy', look: man('#d8a51d', ['cap', 'vest']), shout: 'Sir! You parked wrong! Scan here!', async go(T) {
    const c = await T.ask('Official city parking. Scan the code, pay the ticket. Very official. I have a vest.', ['Pay it', 'You spelled Brampton wrong', 'I don\'t even have a car here']);
    if (c === 0) { T.pay(67); await T.say('Sixty seven dollars. SIX SEVEN! Sorry. Official business.'); T.run(67); } else if (c === 1) { await T.say('Bramtpon. It\'s... the French version.'); T.run(0); } else await T.say('That\'s the WORST violation. Parking nothing? You\'re taking up space with ABSENCE.'); } },
  { id: 'cra', on: 'foot', who: 'Officer Kevin CRA', look: man('#2f3d57', ['hair', 'glasses', 'jacket']), shout: 'Hello sir! I am calling from Canada Revenue!', async go(T) {
    const c = await T.ask('You have a warrant. Pay now in gift cards, or the police will come. I used to do this by phone, but my plan ran out.', ['Here, a gift card', 'You\'re standing in front of me', 'Tell me my own name']);
    if (c === 0) { T.pay(25); await T.say('This is a card for a free sub. It has nine stamps. ...I accept.'); } else if (c === 1) { await T.say('Please stay on the line, sir.'); await T.you('There is no line'); await T.say('Sir. Please. I have a quota, and I walked here from Malton.'); } else { await T.say('Your name is Sir. Sir Madam. Please hold.'); T.run(0); } } },
  { id: 'jacker', on: 'car', hot: 'core', who: 'Carjacker', look: man('#22262b', ['hood', 'mask']), shout: 'Get out of the car! Out! OUT!', async go(T) {
    const c = await T.ask('Nice and slow! Keys! ...How much is the insurance on this?', ['Four hundred a month', 'Get out of my window', 'Drive off']);
    if (c === 0) { await T.say('Four HUNDRED? For THIS? In Brampton? Nah. Nah, you keep it. That\'s not a car, that\'s a punishment.'); await T.say('Here. Get yourself a coffee. I feel bad for you, bro.'); T.tip(5, 'Sympathy'); } else if (c === 1) T.brawl('pistol', 1); else { await T.say('HEY! I wasn\'t finished!'); T.run(0); } } },
  { id: 'neck', on: 'car', hot: 'work', who: 'Neck Guy', look: man('#5d6b4a', ['hair', 'beard']), pose: 12, shout: 'AAAH! My neck! My back! My insurance!', async go(T) {
    const c = await T.ask('You hit me! Both legs! My cousin is a lawyer, my other cousin is a witness!', ['I was parked', 'Show me the dashcam', 'Here, twenty bucks']);
    if (c === 0) { await T.say('Parked... AGGRESSIVELY! I felt it! Emotionally!'); } else if (c === 1) { await T.say('You have a dashcam? Oh. Oh, look at that, I can walk. It\'s a miracle. Praise everybody.'); T.run(0); } else { T.pay(20); await T.say('My neck feels better already. My back is still forty.'); } } },
  { id: 'kids', on: 'foot', hot: 'homes', who: 'Small Boss', look: { parts: ['cap'], top: '#c2382e', bot: '#1f2a3c', fem: false, sk: 2, tall: .74 }, shout: 'Ayo! Stop right there!', async go(T) {
    const c = await T.ask('This is our sidewalk. The toll is six, seven dollars.', ['Six? Or seven?', 'Pay seven', 'Does your mom know?']);
    if (c === 0) { await T.say('SIX SEVENNNNN! He said it! HE SAID IT! Okay, you can pass. That was worth more than money.'); } else if (c === 1) { T.pay(7); await T.say('Pleasure doing business. We\'re buying ONE freezie and FOUR spoons.'); } else { await T.say('...You know my mom? Don\'t. DON\'T. Okay. Okay, here, take five dollars. You never saw us.'); T.tip(5, 'Protection money'); T.run(0); } } },
  { id: 'cologne', on: 'foot', hot: 'shops', who: 'White Van Man', look: man('#3b3f46', ['hair', 'jacket'], { sk: 1 }), shout: 'Brother! You want speakers? Home theatre?', async go(T) {
    const c = await T.ask('They gave me two extra by mistake! Retail, three thousand! For you, one hundred!', ['Buy them', 'It\'s a box of bricks', 'Who is \'they\'?']);
    if (c === 0) { T.pay(100); await T.say('Don\'t open it here! It lets the bass out!'); T.toast('It is a box of bricks. Good bass, though', 5); T.run(100); } else if (c === 1) { await T.say('PREMIUM bricks! You know what a house costs here? You\'re ONE box closer!'); } else { await T.say('THEY! The... speaker... people. Nobody ever asks that. You ruined my rhythm.'); } } },
  { id: 'licence', on: 'foot', hot: 'work', who: 'Licence Guy', look: man('#4a3b62', ['turban', 'beard']), shout: 'G2? G? AZ? No test, same day!', async go(T) {
    const c = await T.ask('My friend, why stand in line? I have licences. I have a licence to SELL licences.', ['How did you get that one?', 'Everybody here drives like they bought one', 'I have one already']);
    if (c === 0) await T.say('I sold it to myself. Full price. Business is business.'); else if (c === 1) { await T.say('Thank you! Repeat customers!'); await T.say('Except that guy. That guy actually passed. He is the worst of them all.'); } else await T.say('Let me see. Oh. Oh no. This is one of mine.'); } },
  { id: 'mugmom', on: 'foot', hot: 'town', who: 'Georgetown Mugger', look: man('#5b6b7a', ['cap', 'jacket'], { sk: 0 }), shout: 'Hey there! Hands up, please! How\'s it going?', async go(T) {
    const c = await T.ask('This is a stick-up. First one in Georgetown since, I wanna say, ninety four? So bear with me.', ['Here you go', 'Is there a form?', 'I know your neighbour']);
    if (c === 0) { T.pay(20); await T.say('Twenty is plenty. Any more and it\'d be in the paper. You have a good one, eh?'); } else if (c === 1) { await T.say('There is, but Linda has it, and she\'s off Fridays.'); } else { await T.say('Which one? Barb? Don\'t tell Barb. She does my taxes. Forget it. Here, have a butter tart.'); T.heal(); } } },
  { id: 'tractor', on: 'foot', hot: 'farm', who: 'Tractor Thief', look: man('#a8452f', ['cap', 'beard'], { sk: 0 }), shout: 'You see a tractor go by? Slowly?', async go(T) {
    const c = await T.ask('I stole a tractor. It goes eleven kilometres an hour. The police followed me for two hours. They got bored.', ['Where is it now?', 'Why a tractor?', 'I\'m telling the farmer']);
    if (c === 0) await T.say('It\'s right THERE. You see? It\'s still going. I put it in gear and I got off for a coffee. I\'ll catch up.'); else if (c === 1) await T.say('Nobody puts an alarm on a tractor! Nobody puts a CUP HOLDER on one either, it turns out.'); else { await T.say('I AM the farmer. I stole it from my brother-in-law. He stole my wife. I got the better deal.'); } } },
  { id: 'tow', on: 'foot', hot: 'work', who: 'Tow Driver Mo', look: man('#26303f', ['cap', 'vest']), shout: 'Yo boss! You need a tow?', async go(T) {
    const c = await T.ask('I saw your car and I thought, that\'s gonna crash. So I followed you. Eleven kilometres. You\'re actually a good driver. I\'m sad.', ['You followed me?', 'Would you tow a parked car?', 'Get off my street']);
    if (c === 0) await T.say('We all did! There\'s four of us behind that Wendy\'s! It\'s like birdwatching!'); else if (c === 1) { await T.say('Would I tow a parked... bro. I towed a car with a guy IN it. He was asleep. He thinks he moved to Etobicoke.'); } else T.brawl('fist', 1); } },
  { id: 'phone', on: 'foot', hot: 'core', who: 'Phone Snatcher', look: man('#c9ccd0', ['hair', 'hood']), shout: 'Yo, can I borrow your phone? I gotta call my mom!', async go(T) {
    const c = await T.ask('Two seconds. She worries.', ['Hand it over', 'Tell me her number', 'Nope']);
    if (c === 0) { await T.say('Thanks. Hi Mom! Yeah! I\'m stealing a phone right now! Okay, love you!'); T.pay(50); T.run(50); } else if (c === 1) { await T.say('It\'s... nine oh five. Six. Seven.'); await T.you('That\'s five digits'); await T.say('SHE\'S OLD!'); T.run(0); } else await T.say('Respect. Honestly, yours is cracked. I\'d be doing you a favour.'); } }
];
export const ICE = { hi: ['Welcome to Mister Swirly! Cone, sundae, or emotional support?', 'You again! I respect a man who eats ice cream in this weather.', 'Kids, form a line! You too, big man. Back of the line.'], buy: ['One swirl, extra dip. Eat fast, the sun here has beef with me.', 'Sprinkles are free. The napkin is a dollar. I don\'t make the rules. I do. I make the rules.', 'Here. Don\'t lick it in the truck drivers\' direction. They get ideas.'], no: ['No? The song played for you. It knew your name.', 'Fine. More for the raccoons.'], song: ['That song? Nine hours a day. I hear it in the shower. I hear it in my DREAMS. My wife left. She hummed it on the way out.'] };
export const BUSQ = [['The next bus is in two minutes.', 'It said two minutes ten minutes ago.'], ['Is this the five oh one?', 'It\'s whatever shows up, auntie.'], ['Did you tap?', 'I tapped emotionally.'], ['How long have you been waiting?', 'I was in high school.']];
export const PROTEST = ['We\'re here every week, rain or snow. Thanks for stopping, [brother|sister]. Mind the kids, okay?', 'There\'s water and dates on that table. Take some.'];

/* ---------- eleven people, one house, one kitchen ---------- */
export const FAMILY = [
  ['Uncle Balwinder', ['Today\'s topic. The joint family. Eleven people, one house, two fridges, and one of them is LOCKED. Caller, go ahead.', ['Caller Jaspreet', 'Uncle, my father-in-law follows me and turns off the lights. I was IN the shower.'], 'And did you die? No. You saved nine cents. That man is building a nation.']],
  ['Uncle Balwinder', [['Caller Jaspreet', 'My wife\'s brother came for two weeks.'], 'When?', ['Caller Jaspreet', 'In two thousand and nineteen.'], 'Ah. He is not a guest now. He is a tenant with no rent. Does he at least do the driveway?', ['Caller Jaspreet', 'He has a back problem. Only in winter.']]],
  ['Uncle Balwinder', ['My mother and my wife are not speaking. They speak to ME. I am a walkie talkie. I am a walkie talkie with blood pressure.']],
  ['Uncle Balwinder', [['Caller Faisal', 'Uncle, my sister-in-law puts her name on the milk.'], 'This is how countries are divided, son. First the milk. Then the basement.']],
  ['Uncle Balwinder', ['The daughter-in-law wakes at eight, and my sister says she is lazy. My sister\'s own daughter wakes at noon, and she is \'delicate\'. Same sun. Different rules.']],
  ['DJ Gurjot', ['This next one goes out to every man stuck between his mom and his wife tonight. Brother, agree with both. Then go sit in the car. The car is why we buy big cars.']],
  ['DJ Gurjot', ['Breaking news! A family on Sandalwood bought ONE cake for two birthdays! The older sister-in-law\'s name is SMALLER! Police are on the way!']],
  ['DJ Gurjot', ['My chacha says the house is in everybody\'s name. I checked. It\'s in chacha\'s name. Everybody is the one paying.']],
  ['Auntie Savi', ['You marry the man, darling, you marry the mother, the aunt, the uncle, and a cousin name Ricky who living in the den. Nobody ever invite Ricky. Ricky just there.']]
];
// stories from callers, and two hosts who cannot believe any of them
FAMILY.push(
  ['Uncle Balwinder', [['Uncle Rafiq', 'Assalamu alaikum, Uncle Rafiq is in the studio today. He brought halwa. Caller, tell us your problem.'], ['Caller Faisal', 'Uncle, my son bought his mother a house. He\'s twenty six.'], ['Uncle Rafiq', 'MashAllah! MashAllah! Oh my God! In this market? May no evil eye touch this boy!'], ['Caller Faisal', 'In Sudbury.'], ['Uncle Rafiq', 'Ah. ...Still. MashAllah. It is cold, but it is hers.']]],
  ['Uncle Balwinder', [['Caller Ravi', 'I caught my brother-in-law charging his car from MY house. At night. For two years.'], ['Uncle Rafiq', 'Astaghfirullah! Who would DO that? From family?'], 'TWO YEARS? That is not a brother-in-law. That is a power plant.', ['Caller Ravi', 'And he told me hydro is going up because of ME.'], ['Uncle Rafiq', 'La hawla... Somebody get me water. I need water.']]],
  ['Uncle Balwinder', [['Caller Jaspreet', 'My mother-in-law read my messages out loud. At a wedding. With the microphone.'], 'WHAT? With the MICROPHONE?', ['Uncle Rafiq', 'Ya Allah! Oh no. Oh no, no, no. What did they say?'], ['Caller Jaspreet', 'It was about HER.'], ['Uncle Rafiq', 'Astaghfirullah! ...How was the food?']]],
  ['Uncle Balwinder', [['Caller Faisal', 'My wife and my mother opened a business together. They didn\'t tell me. It\'s doing well.'], ['Uncle Rafiq', 'Subhanallah! They are AGREEING? Is this a sign? Is it the end times?'], 'Son, do not go home. They don\'t need you any more.']],
  ['DJ Gurjot', [['Caller Ravi', 'I told my dad I love him. On the phone.'], 'Oh damn. Oh DAMN! Just like that? What did he say?', ['Caller Ravi', 'He said, how much do you need?'], 'Waheguru! That\'s a yes! That\'s how they say it, bro! That\'s the deluxe version!']],
  ['DJ Gurjot', [['Caller Jaspreet', 'My sister-in-law returned my wedding gift. To ME. At my anniversary.'], 'Hai! Oye! No! She did NOT! The same gift?', ['Caller Jaspreet', 'With my card still inside.'], 'Waheguru, waheguru. Somebody come take the mic. I have to call my wife and tell her this.']]
);
const F = t => [t, 'fi'], B = t => [t, 'mi'];
export const HOUSE = [
  [F('My sister-in-law posted the family photo. She cropped me. I\'m the one who COOKED for that photo.'), F('Comment a heart. Then never speak to her again.')], [F('My daughter-in-law sleeps until eight. EIGHT! On a Saturday!'), F('Mine orders food. To my house. Where I am standing. Holding food.')],
  [B('My father-in-law asked what I make. I told him. He laughed, and then he asked again.'), B('Mine introduces me as \'the situation\'.')], [B('There are eleven of us and one bathroom. We have a booking system.'), B('My saala booked it for forty minutes, bro. FORTY. With a phone charger.')],
  [F('She said my daal was \'interesting\'. In front of everyone.'), F('Interesting? That\'s war. That is war.')], [F('My mother-in-law says she never interferes. She has a KEY. To our BEDROOM.'), F('At least yours knocks. Mine sighs outside the door.')],
  [B('My brother wants to split the house. He gets the top floor, the driveway, and mom\'s cooking.'), B('So you get the basement. And dad.')], [B('My wife and my mom agreed on something today.'), B('Oh no. What did you do?')],
  [F('He told his mother I said the couch is ugly. I said that in CONFIDENCE. In BED.'), F('There is no confidence in a joint family. The walls have aunties.')], [F('The jethani bought a new fridge, so now I need a new fridge.'), F('Is yours broken?')], [B('I hid one box of mithai. One. By morning there was a family meeting.'), B('Who talked?')]
];
