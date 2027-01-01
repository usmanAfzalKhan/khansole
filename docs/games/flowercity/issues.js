// What the city is fighting about, on every station: student aid, rent, the emergency room, stolen cars, insurance, groceries, and three parties with one idea.
// Same shape as radio3.js. Everybody gets it: the government, both other parties, the callers and the hosts.
const Z = 'Zee', R = 'Rocko', C = 'Chaudhry Sahab', H = 'Chad Brockman', B = 'Uncle Balwinder', V = 'Vince', G = 'Gord', D = 'Big Delroy', S = 'Auntie Savi', J = 'DJ Gurjot', K = 'Kiran', L = 'MC Lowkey', N = 'Night Driver Dev', A = 'Ad voice', M = 'Mom Brockman', W = 'Newsreader Dale';
const doug = 'Caller Doug', dave = 'Caller Dave', priya = 'Caller Priya', amrit = 'Caller Amrit', jer = 'Caller Jerome', jas = 'Caller Jaspreet', deb = 'Caller Debbie', tyr = 'Caller Tyrell', arj = 'Caller Arjun', ravi = 'Caller Ravi', mike = 'Caller Mike', nonna = 'Caller Nonna', tr = 'Trevor Fairweather', ro = 'Rod Thackeray', ju = 'Juniper Walsh';
export const BASE2 = [
  [[Z, 'Okay, real talk. OSAP. They cut the grants. It used to be up to eighty five percent free. Now it\'s twenty five.'], [R, 'I thought OSAP was a rapper.'], [Z, 'Bro.'], [R, 'I\'ve been streaming the wrong guy for two YEARS!'], [Z, 'That guy has more money than the student aid office now.', 'rim']],
  [[R, 'My cousin graduated. Thirty one thousand dollars of debt.'], [Z, 'What did he study?'], [R, 'Finance.'], [Z, 'So he KNEW!'], [R, 'He made a graph of it, bro! He got an A!', 'airhorn']],
  [[Z, 'Three politicians came to the same gurdwara on the same Sunday. Three orange scarves. One tray of pakoras.'], [R, 'Who won?'], [Z, 'The pakoras. They were the only thing in that room with any substance.', 'rim']],
];
export const CHAU2 = [
  [[C, 'My daughter got into university. I was so proud, I gave sweets to the whole street. Then the bill came. I went back and asked for the sweets.'], [jas, 'Uncle, they changed the grants.'], [C, 'In my day a loan was a shameful secret between you and your brother-in-law. Now it comes with a WEBSITE!', 'trombone']],
  [[C, 'I am asking one question to all three parties. Who will fix the emergency room? I waited eleven hours.'], [ravi, 'What was wrong, uncle?'], [C, 'I do not remember! It healed! By itself! I was there so long I made friends! I am going to a wedding of a man I met in TRIAGE!', 'rim']],
];
export const BROC2 = [
  [[H, 'Students are protesting! Skipping class! When I was their age, I paid for my OWN school!'], [deb, 'Chad, it was four hundred dollars a year.'], [H, 'And I EARNED that, Debbie! I sold a canoe!'], [M, 'I paid for it, sweetie. It was MY canoe.', 'trombone']],
  [[H, 'The government says student aid was running out of money. It\'s called a BUDGET, folks! You spend what you have!'], [doug, 'Amen!'], [M, 'Chadwick, the hydro bill came again. It has a red stamp on it.'], [H, 'We\'ll be right back.', 'trombone']],
  [[H, 'With me today, a man of the people, Rod Thackeray!'], [ro, 'Chad, these kids want something for nothing.'], [H, 'And didn\'t your party give nine million dollars to a parking lot?'], [ro, 'It was a very conservative parking lot, Chad.'], [H, 'See? He\'s got an answer for EVERYTHING!', 'rim']],
];
export const TALKS = [
  [B, [[B, 'These three parties! The red one says, I hear you. The orange one says, I AM you. The blue one says, who let you in?'], [amrit, 'So who are you voting for, uncle?'], [B, 'The one who fixes the pothole on my street. So, nobody. I am voting for the POTHOLE. It has been there through four governments. It has experience!', 'rim']]],
  [B, [[B, 'A boy phoned me crying. He says, uncle, the loan is bigger than my father\'s first house.'], [B, 'I said, beta, I have good news and bad news. The bad news is, it is true. The good news is, it is also bigger than your father\'s SECOND house. So you are ahead!', 'trombone']]],
  [V, [[V, 'We have all three candidates on the line. One question. Should student aid be a grant or a loan?'], [tr, 'I think it should be a conversation, Vince.'], [ro, 'A loan! It builds character! I had a loan! My father gave it to me! He forgot about it!'], [ju, 'It should be FREE, Vince! Like my interns!'], [V, 'I had concussions that made more sense than this.', 'rim']]],
  [V, [[V, 'My truck got stolen. Out of the driveway. They closed the gate behind them! POLITE thieves!'], [doug, 'Did you call the police?'], [V, 'They said, leave your keys by the front door, so nobody gets hurt. By the front DOOR, Doug! Do I leave them a sandwich too?', 'horn']]],
  [G, [[G, 'Insurance. I moved from Caledon to Brampton. Same truck. Same me. Same dent. It went up two thousand dollars.'], [dave, 'For what, Gord?'], [G, 'Four kilometres, Dave. I can SEE my old house from here. I wave at my old price every morning.', 'trombone']]],
  [G, [[G, 'They say they\'re gonna build affordable houses. I went and looked at one. It starts at nine hundred thousand.'], [mike, 'Starts?'], [G, 'I said, affordable for who? The lady looked behind me, like somebody richer was coming.', 'rim']]],
  [D, [[D, 'I went for groceries. Three bags. Hundred and forty dollars. The lady said, do you want to round up for charity?'], [tyr, 'What did you say?'], [D, 'I said, darling, I AM the charity! Round DOWN! Round down for DELROY!', 'airhorn']]],
  [D, [[D, 'My niece is in the walkout. Good marks, good heart, loud like her auntie. She had a sign. It said, I can\'t eat a loan.'], [D, 'I told her, you can\'t eat a degree either, but you can put it on the wall and your mother will stop calling me. Go and fight for it, baby.', 'ding']]],
  [S, [[S, 'Darling, the topic is money and love. Go ahead.'], [priya, 'He proposed! But we both have student loans.'], [S, 'How much?'], [priya, 'Together? Seventy one thousand.'], [S, 'That\'s not a marriage, darling. That\'s a MERGER. Say yes, and sign nothing.', 'ding']]],
  [S, [[S, 'A man says his wife wants to talk about politics at dinner. She is red, he is blue, and their son is orange.'], [S, 'I said, that isn\'t a family, darling. That\'s a traffic light. Put the plates down and wait for green.', 'rim']]],
  [J, [[J, 'Oye, to all the students outside City Hall today! Your voice is gone, your feet are dead, and your teacher is pretending she didn\'t see you!'], [arj, 'Bhaji, can you play something for us?'], [J, 'I can play something for you, and I am sending forty samosas. Veg! I know half of you are broke, and the other half are vegetarian!', 'dhol']]],
  [K, [[K, 'I did the math on my student loan. I\'ll finish paying the week I turn forty seven.'], [jer, 'What was the degree?'], [K, 'Communications. I communicate with the loan office. MONTHLY.', 'rim']]],
  [L, [[L, 'Yo, they froze tuition for seven years, right? Then they UNfroze it, and cut the grants in the same breath.'], [jer, 'That\'s cold.'], [L, 'That\'s the thing, bro! It\'s NOT cold! It THAWED! That\'s the whole problem! I\'m a poet, I need a raise!', 'airhorn']]],
  [L, [[L, 'Shout out to everybody renting a basement with one window, and the window is looking at a tire. We see you. Well, the tire sees you.', 'rim']]],
  [N, [[N, 'A girl got on tonight with a cardboard sign under her arm. Hands off our OSAP. The rain had got to it. It just said, hands off our... soap.'], [N, 'She laughed till Kennedy Road. Then she got a bit quiet. I told her, you keep that sign. In twenty years you\'ll be somebody\'s nurse. You\'ll want to remember you were loud.']]],
];
export const ADS2 = [
  [[A, 'Can\'t afford school? Try Bright Path Loans! Borrow today, and pay it back for the rest of your natural life! And a little after! Bright Path Loans. We also come to weddings.', 'ding']],
  [[A, 'This message is paid for by Liberalish. We hear you. We\'ve always heard you. We\'re hearing you right now. Liberalish. Sorry, what was that?']],
  [[A, 'This message is paid for by Conservatish. Everything was better before. Before what? Just BEFORE. Conservatish. Get off our lawn. It\'s for sale.', 'horn']],
  [[A, 'This message is paid for by ND Please. Everything should be free! How? PLEASE! ND Please. We asked nicely.', 'ding']],
  [[A, 'Emergency Room Plus! Skip nothing! Wait in the same chair, but with a PILLOW! Emergency Room Plus. You\'ll heal in the parking lot.', 'rim']],
  [[A, 'Steering wheel lock? Wrong! Alarm? Wrong! Try the ALL NEW Uncle In The Driveway! He sits! He stares! He asks who your father is! Uncle In The Driveway. Car not stolen, or your tea back.', 'horn']],
];
const news = (...t) => [[W, t[0], ''], ...t.slice(1).map(q => Array.isArray(q) ? q : [W, q])];
export const LONG2 = [
  news('This is the news. Students walked out of three Brampton high schools, and stood outside City Hall. Organisers counted hundreds. One councillor counted, quote, a few, and then closed the blinds.'),
  news('In politics, all three parties held a debate tonight. They agreed that the room was nice.', 'One man in the audience asked about rent. He has been thanked for his question. He is still waiting for the other part.'),
  news('This is the news. A man waited so long in the emergency room that he has been given a mailing address.', ['Caller Nonna', 'I brought him lasagna. He looked thin.'], 'Thank you, Nonna.'),
  news('Car theft is down this month in Brampton. Police say that is because there are fewer cars.'),
  news('The average rent for a basement went up again. The average basement did not.'),
];
