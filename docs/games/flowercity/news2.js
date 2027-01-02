// What the city hears about YOUR version of the story. Every mission has a report for each way it can end, and only things that really happened are in it.
// Nothing here names a real person, shop or crew. `on`: conditions joined with & (flag=value, flag, !flag). The first one that fits is read out.
const B = 'Uncle Balwinder', V = 'Vince', G = 'Gord', D = 'Big Delroy', S = 'Auntie Savi', J = 'DJ Gurjot', K = 'Kiran', L = 'MC Lowkey', Z = 'Zee', R = 'Rocko', C = 'Chaudhry Sahab';
const nonna = 'Caller Nonna', doug = 'Caller Doug', dave = 'Caller Dave', amrit = 'Caller Amrit', jas = 'Caller Jaspreet', jer = 'Caller Jerome', tyr = 'Caller Tyrell', priya = 'Caller Priya', ravi = 'Caller Ravi', deb = 'Caller Debbie', mike = 'Caller Mike';
const r = (on, h, k, n, t) => ({ on, h, k, n, t });
export const MORE = {
  wheels: [
    r('randy', 'CIVIC TOWED. NOBODY HURT, SOMEHOW', 'car', ["This is the news. A tow truck took a Honda Civic that was legally parked at the GO station. Friends of the owner went to talk to the drivers.", "And they TALKED. No shots, no punches. Police checked twice, because they did not believe it."], [G, [[G, "They took the man's Civic, and his friend walked up and used WORDS."], [dave, "Did it work, Gord?"], [G, "Nobody got hurt, Dave. In a tow dispute. In BRAMPTON. Put it in a museum.", 'ding']]]),
    r('', 'LEGALLY PARKED CIVIC TOWED. GUNSHOTS FOLLOW', 'car', ["This is the news. Shots were fired at the GO station parking lot after a tow truck took a Honda Civic that was legally parked.", "Witnesses say the owner did not scream for the police. He screamed for the CAR."], [G, [[G, "They towed a Civic that was parked legal. Inside the LINES."], [dave, "Who does that, Gord?"], [G, "Viper. I'm not scared to say it. ...I'm a little scared to say it. Dave, you said it.", 'horn']]])],
  job: [
    r('bag', 'BANK ROBBED DURING INTERVIEW. $200 MISSING', 'bank', ["Breaking news. A downtown bank was robbed today in the middle of a job interview. The robbers were stopped.", "The bank got its bag back, but it is two hundred dollars short. Police are not looking very hard. They say, honestly, fair."], null),
    r('', 'BANK ROBBERY STOPPED BY JOB APPLICANT', 'bank', ["Breaking news. A downtown bank was robbed today in the middle of a job interview. The robbers were stopped, and every dollar was returned.", "The person who stopped them did not get the job. The bank is going with another candidate."], null)],
  ranked: [
    r('truce', 'GANG GOES HOME AFTER TALK ON LAWN', 'house', ["This is the news. Armed men attacked a house in the west end while the person inside was playing an online game. It did not end with a gunfight. It ended with a conversation.", "Somebody on the lawn made them an offer, and they went home. The man inside did not notice. He was in the last round."], [L, [[L, "Yo, they came to SHOOT, and they left because somebody had good manners!"], [jer, "So who won?"], [L, "Nobody! That's what peace IS, bro! It's a tie, and everybody goes home hungry!", 'airhorn']]])],
  yard: [
    r('paid', 'CIVIC LEAVES TOW YARD. GUARDS SUDDENLY RICH', 'car', ["This is the news. A stolen Honda Civic left a tow yard last night, and the guards opened the gate for it.", "The guards say they saw nothing. All of them said it at the same time. All of them have new shoes."], [V, [[V, "The man had to PAY to get his own stolen car back!"], [doug, "That's just regular towing, Vince."], [V, "...Oh my God, Doug.", 'trombone']]]),
    r('ghost', 'CIVIC VANISHES FROM TOW YARD. NOBODY SAW IT', 'ghost', ["This is the news. A Honda Civic disappeared from a guarded tow yard last night. Nobody was hurt, and nobody saw a thing.", "One guard says he felt a breeze. Another one says the gate was always like that."], [V, [[V, "He walked past ALL of them! With a CAR!"], [doug, "How do you sneak a Civic, Vince? They're so loud."], [V, "Respect, Doug. That's how. RESPECT.", 'rim']]]),
    r('', 'GUNFIGHT AT TOW YARD. CIVIC GOES HOME', 'car', ["This is the news. There was a gunfight at a tow yard last night. When it was over, one stolen Honda Civic was gone.", "The tow company says it has no idea how the car got there in the first place, or any of the other ninety."], [V, [[V, "Somebody stole a car BACK. From the tow yard!"], [doug, "Is that a crime, Vince?"], [V, "Doug, in this city, that's customer SERVICE.", 'rim']]])],
  proof: [
    r('copy=0', 'FAKE CRASH LIST IS WITH A LAWYER', 'paper', ["Traffic, and it is not really traffic. A van and two trucks were wrecked near the courthouse, over one folder.", "The folder is a list of car crashes that were planned. With dates. A lawyer has it now, and she does not sleep much."], null)],
  ballup: [r('', 'KEEPER BEATEN IN PARK. HE HAS REASONS', 'ball', ["In sports, somebody took five free kicks against one goalkeeper in the park today. The goalkeeper says the sun was in his eyes, every time, from every side."])],
  hoops: [r('', 'PARK RIM STILL CROOKED', 'ball', ["In sports, somebody took ten shots at a park in Brampton today. The rim is crooked. Everybody knows the rim is crooked. Nobody is allowed to say that it is crooked."])],
  who: [
    r('whofight', 'TOW CREW IN FIGHT OUTSIDE CHICKEN PLACE', 'food', ["This is the news. A fight broke out outside a chicken restaurant, between a tow crew and somebody they were waiting for.", "So how did they know where to wait? Police think a friend told them. If your friend has suddenly paid you back, be careful."], [K, [[K, "How do you know which friend is the snitch?"], [priya, "The quiet one."], [K, "No. It's the one who says, who's all gonna be there? Every time. Nobody needs the full LIST, Kevin.", 'rim']]]),
    r('', 'TOW CREW LEAVES CHICKEN PLACE QUIETLY', 'food', ["This is the news. A tow crew was seen waiting for somebody outside a chicken restaurant. There was a short talk, and they left. Nobody was hurt.", "So how did they know where to wait? Police think a friend told them. If your friend has suddenly paid you back, be careful."], [K, [[K, "How do you know which friend is the snitch?"], [priya, "The quiet one."], [K, "No. It's the one who says, who's all gonna be there? Every time. Nobody needs the full LIST, Kevin.", 'rim']]])],
  rehan: [
    r('rehan=forgive', 'FRIENDS MAKE UP OVER FAMILY BOX', 'food', ["In local news, staff at a chicken restaurant say one friend told another friend something unforgivable. And then he was forgiven.", "Everybody at the counter was crying. One of them was the fryer guy, but he says that was the oil."], [D, [[D, "Listen to me now. Your friend sells you out, and you forgive him. Are you a fool?"], [tyr, "Kinda, Delroy."], [D, "No, Tyrell. A fool forgets. A big man REMEMBERS, and he still passes you the biscuit."]]]),
    r('rehan=cut', 'FRIENDSHIP ENDS AT CHICKEN RESTAURANT', 'food', ["In local news, staff at a chicken restaurant say two friends had the saddest conversation they have ever heard, over an unopened family box.", "One of them walked out, and he did not look back. They still have the box."], [D, [[D, "Listen to me now. Your friend owes money, and he sells you out for it. What do you do?"], [tyr, "Cut him off, Delroy."], [D, "Maybe. Or maybe you ask him why he didn't come to you first. And THEN you cut him off. But you ASK, Tyrell. You ask."]]]),
    r('rehan=bait', 'TWO MEN WHISPER OVER CHICKEN', 'food', ["In local news, staff at a chicken restaurant say two friends had a huge argument, and then started whispering, and making a plan on a napkin.", "The staff kept the napkin. It says, tell them the wrong place. It also says, extra gravy."], null)],
  meet: [
    r('greedy', 'PEACE TALKS FAIL OVER THREE THOUSAND DOLLARS', 'car', ["Breaking news. A car meet at Trinity Common ended in a gunfight in front of half the city. Witnesses say a man offered a job, and the other person asked for three thousand.", "There was a fruit basket. It was a trap. The grapes were seedless."], [L, [[L, "He said, work for me, and my guy said, THREE THOUSAND! To his FACE!"], [jer, "That's crazy."], [L, "That's not crazy, bro, that's RENT!", 'airhorn']]])],
  cooler: [
    r('dale=hurt', 'NURSE GETS INSULIN BACK AFTER STREET FIGHT', 'heart', ["This is the news. A nurse's car was towed with medicine still inside it. Somebody got the medicine back. There was a fight first, and a driver was hurt.", "The patient made it to morning. He is eighty one. He says everybody should calm down."]),
    r('', 'NURSE GETS INSULIN BACK. NO FIGHT NEEDED', 'heart', ["Good news. A nurse's car was towed with medicine still inside it. Somebody asked for the medicine back, and the driver handed it over.", "The patient made it to morning. The driver has two kids, and he would like everybody to know that he never liked this job."])],
  basement: [
    r('basement=stay', 'NINE TENANTS, ONE BATHROOM, ONE AGREEMENT', 'house', ["In housing news, nine men who share one bathroom have reached an agreement. Everybody is staying. There is a schedule. There is a buzzer.", "Experts are calling it the most successful peace deal of the year."]),
    r('basement=force', 'LONGEST SHOWER IN CITY ENDS BY FORCE', 'house', ["In housing news, nine men share one bathroom, and one of them would not come out of it. He is out of it now. Somebody helped him.", "The other eight say thank you. They also say, please do not ever help them."]),
    r('', 'ONE LESS PERSON IN NINE PERSON BASEMENT', 'house', ["In housing news, a basement with nine men and one bathroom now has eight men and one bathroom.", "The eight say it feels like a hotel."])],
  soup: [
    r('soup=stole', 'RESTAURANT OWNER SAYS DELIVERY NEVER ARRIVED', 'food', ["This is the news. A restaurant owner in Brampton says he sent out a very important box of soup, and it never got there.", "He will not say why it was so important. He is sitting in front of his own windows tonight, with the lights on."]),
    r('soup=end', 'COLLECTORS LEAVE. WINDOWS STAY', 'food', ["Good news. Men who were collecting money from a small restaurant every Friday have stopped. Somebody asked them to. Loudly.", "The owner is giving out free soup. The line is around the corner. His windows are beautiful."]),
    r('soup=free', 'COLLECTORS CHANGE THEIR MINDS', 'food', ["Good news. Men who were collecting money from a small restaurant every Friday have changed their minds. Nobody was hurt.", "The owner is giving out free soup. His windows are beautiful."]),
    r('', 'SOUP DELIVERED, VERY HEAVY', 'food', ["In food news, one box of soup was delivered in Brampton today that weighed the same as a small dog.", "Nobody wants to talk about it. There will be another one on Friday."])],
  captain: [
    r('dog=left', 'DOG STILL MISSING. PROBABLY VERY HAPPY', 'heart', ["A dog called Captain Biscuit is still missing. His family has put up two hundred posters.", "An old man on the other side of town was seen buying dog food and singing. We are sure that has nothing to do with it."]),
    r('dog=share', 'DOG FOUND. TWO FAMILIES WILL SHARE HIM', 'heart', ["A missing dog called Captain Biscuit has been found. Two people love him, so they are going to share. One of them gets Sundays.", "The dog was asked for a comment. He asked for cheese."]),
    r('', 'DOG FOUND. GOING HOME', 'heart', ["A missing dog called Captain Biscuit is home with his family. He had been living with an old man, who says to tell them that he likes the crusts.", "If you know an old man with an empty dog bowl, maybe go and knock."])],
  dashcam: [
    r('dashcam=trade', 'CRASH CLAIM DROPPED OVER ELEVEN SECONDS', 'phone', ["A man who said he was badly hurt in a crash has dropped his claim. He says he feels better. He felt better very suddenly, after he saw a video.", "The video is eleven seconds long. Nobody will show it to us."]),
    r('dashcam=sold', 'CRASH VIDEO GOES MISSING', 'phone', ["A dash camera video of a crash in Brampton has disappeared, right before it could help a seventeen year old driver.", "Somebody is richer today. Her insurance is going up."]),
    r('dashcam=kyle', 'MAN ADMITS HE FELL DOWN FOR MONEY', 'phone', ["A man has said on camera that he was paid to lie down in front of cars. He said it slowly, and he said all of it.", "His back really is bad, from a different crash. He says the road is very cold."]),
    r('', 'LAWYER HAS ELEVEN SECONDS OF VIDEO', 'phone', ["A dash camera video of a crash in Brampton is now with a lawyer. It is eleven seconds long. Somebody's story was four pages long. They do not match."])],
  nights: [
    r('nadia=sold', 'DRIVER TAKES $500, LOSES PASSENGER', 'car', ["This is the news. A woman who was running from a tow company got out of a car last night, and walked. She says the driver was offered five hundred dollars to take her back.", "She says the walking was fine. It was the driving that hurt."]),
    r('', 'WOMAN MAKES LAST TRAIN. TRUCKS DO NOT', 'bus', ["This is the news. A woman who was being chased by tow trucks made it onto the GO train last night.", "She says a driver she had never met got her there. He did not even ask for the fare."])],
  aunties: [
    r('aunties=car', 'PARK PARTY SAVED BY ONE CAR STEREO', 'heart', ["A speaker broke at a party in the park today, so somebody opened his car doors and turned the volume up. Forty aunties danced around one car.", "The car smells like chicken. The aunties said so. To everybody."]),
    r('', 'PARK PARTY SAVED BY VERY LOUD NEW SPEAKER', 'heart', ["A speaker broke at a party in the park today, and somebody came back with a new one. It is from a van. Nobody asked about the van.", "Neighbours in Caledon have complained. CALEDON."])],
  climb: [
    r('climb=won', 'CAR BEATS TRACTOR PEOPLE AT OWN GAME', 'car', ["In sports, a city driver beat the hill climb record up north. In a normal car. The farmers looked at it for a long time.", "One of them has told everybody that his truck was sick."]),
    r('', 'CITY CAR FINISHES HILL. EVENTUALLY', 'car', ["In sports, a city driver tried the hill climb up north today. He finished. The farmers clapped, in the way you clap for a child."])],
  dinger: [
    r('cup=left', 'CUP STAYS WITH LOSING SIDE', 'ball', ["In cricket, a cup was stolen after a match, and there was a car chase. And then the winner let him keep it.", "It is plastic. It cost four dollars. A grown man is sleeping next to it tonight."]),
    r('', 'STOLEN CRICKET CUP RETURNED AFTER CHASE', 'ball', ["In cricket, a cup was stolen after a match, and it took a car chase to get it back. It is plastic. It cost four dollars.", "The damage to the cars was nine thousand."])],
  pies: [
    r('pies=some', 'PIES REACH GEORGETOWN. MOST OF THEM', 'food', ["Traffic. Somebody drove pies from Brampton to Georgetown today. Some of the pies are still on the road.", "Please do not stop for them. We had to say that."])],
  contender: [
    r('contender=1', 'REPO MAN FINDS TARP, LEAVES', 'car', ["In money news, a repo man went to take back a muscle car today. He found a tarp in a barn. He looked at the tarp. He left.", "He says he did not see a car. He says it was a very nice tarp."]),
    r('contender=2', 'REPO MAN STOPPED BY BUTTER CHICKEN', 'food', ["In money news, a repo man went to take back a muscle car today, and somebody fed him. The owner has until Friday.", "The repo man says you cannot take a car from butter chicken."]),
    r('', 'MUSCLE CAR TAKEN BACK. OWNER GETS SIVIC', 'car', ["In money news, a young man has lost a muscle car he was paying for over eighty four months. His friend told the repo man where it was.", "He has a smaller car now. It is orange. He can also afford food."])],
  creek: [r('', 'FAMILY PICNIC FINDS SECRET SPOT', 'tree', ["In local news, a quiet spot by the creek where nobody ever comes had forty people in it today. They were all from the same family.", "They brought a barbecue, and a grandfather. The quiet spot has moved."])],
  soccermom: [
    r('coach', 'KIDS SOCCER TEAM HAS NEW COACH', 'ball', ["In sports, a kids soccer team in Brampton has a new coach. Practice is Saturday at seven. Parking is at six forty five. Snacks are free of everything."]),
    r('', 'PARKING ARGUMENT ENDS WITHOUT LAWYER', 'car', ["In local news, two people argued outside a kids soccer game today, and then they both went home. Nobody was sued, and nobody was filmed.", "The kids lost nine nothing. They had a great time."])],
  pokka: [r('', 'GROWN MEN CRY IN PARK OVER PHONE', 'phone', ["In games, a forty one year old man has caught the last creature he was missing. He has been looking for nine years. It was behind the coffee shop.", "He called his mother. She said, that's nice. Did you eat?"])],
  resume: [r('', 'ENGINEER GETS CALLED BACK', 'paper', ["In jobs news, a man who built a bridge in another country has finally had somebody here say yes to him.", "He sent two hundred applications. He says it only takes one. He also says it should not take two hundred."])],
  kitchen: [
    r('kitchen=3', 'PICKLE WAR ENDS IN HUG', 'food', ["In family news, two women who share one kitchen had not spoken for days over a jar of mango pickle. They hugged today. The jar was empty the whole time.", "Everybody in the house got four containers of food. Nobody had a choice."]),
    r('', 'PICKLE TALKS END IN PEACE', 'food', ["In family news, somebody finished the mango pickle in a house with eleven people and one kitchen. There is peace now. It is expected to last until Thursday."])],
  haleem: [r('', 'WHOLE STREET SMELLS AMAZING', 'food', ["In food news, one house in Mount Pleasant has been stirring the same pot for six hours, and the whole street is standing outside with bowls.", "There is no news here. We just wanted to say it. We are hungry."])],
  litter: [
    r('litter=1', 'GAGE PARK DUMPER LOADS IT ALL BACK', 'tree', ["The person who kept emptying a whole van of garbage into Gage Park was caught today. He picked it all up again, and he had some help with the decision."]),
    r('litter=3', 'GAGE PARK DUMPER NOW PLANTS TULIPS', 'flower', ["The person who kept emptying a van of garbage into Gage Park was caught today. His punishment is four hundred tulips.", "He planted them in a very straight line. The gardener might hire him."]),
    r('', 'GAGE PARK DUMPER CAUGHT', 'tree', ["The person who kept emptying a whole van of garbage into Gage Park was caught today, and he took every bag home again.", "The park would like to thank a volunteer, and a very angry gardener."])],
  posters: [r('', 'MEHNDI ARTIST\'S PHONE RINGS ALL NIGHT', 'flower', ["In local business, somebody put up ten posters downtown for a mehndi artist. She has eleven bookings. One of them is a dog.", "The dog is getting a paisley."])],
  rent: [
    r('rent=2', 'INSPECTOR FOUND LIVING IN BATHTUB', 'house', ["In housing news, a man was renting a closet in Brampton. The ad said cozy. Somebody called the inspector. The inspector was already there. He was renting the bathtub.", "He wrote everything down, and the man with the closet has a real room tonight."]),
    r('rent=3', 'LANDLORD LOCKED IN OWN LISTING', 'house', ["In housing news, a man who rented out a closet as a bedroom got stuck inside it today. He asked who would LIVE like this.", "He came out with four real rooms for rent. Everybody has a door tonight."]),
    r('', 'SIX STUDENTS GET WHOLE HOUSE', 'house', ["In housing news, a man was renting a closet in Brampton. Tonight he and five others have the whole house. One of them got the room with the window.", "They share one fridge. Everybody writes their name on everything."])],
  jobfair: [
    r('jobfair=3', 'NOBODY HIRED AT JOB FAIR. NEW COMPANY STARTS', 'shop', ["Three thousand people lined up for one job in Brampton today. A few of them left the line, and started their own company in the parking lot.", "They have a welder, an accountant, and a man who lives in a van. So they have a van."]),
    r('jobfair=2', 'JOB LINE READS CONTRACT, GOES HOME', 'paper', ["Three thousand people lined up for one job in Brampton today. Then somebody told them what the job was. Now there is one job, and no line.", "The manager is asking if anybody can start tonight. He says real money. He said it slowly."]),
    r('', 'WOMAN FIXES MACHINE, GETS JOB, GETS BOSS\'S JOB', 'shop', ["Three thousand people lined up for one job in Brampton today. One of them fixed the broken order machine. It was a loose cable, and a raisin.", "She runs the shop now. The old manager works weekends. He is afraid of the toaster."])],
  papers: [
    r('papers=3', 'FAKE CONSULTANT HEARS 400 LETTERS', 'paper', ["A consultant sold the same fake letter to four hundred students. Today somebody made him sit down and listen to their real ones.", "He gave all the money back. He asked them to please stop reading.", "If you paid somebody like this, it is not your fault, and a real lawyer can help you."]),
    r('papers=2', 'FAKE CONSULTANT RUNS. MONEY STAYS', 'paper', ["A consultant who sold the same fake letter to four hundred students left his office today, in a hurry. He left the safe behind, and the number for the safe was one, two, three, four. The students have their money.", "If you paid somebody like this, it is not your fault, and a real lawyer can help you."]),
    r('', 'FAKE CONSULTANT GIVES MONEY BACK', 'paper', ["A consultant who sold the same fake letter to four hundred students has given the money back. His own receptionist runs the office now.", "If you paid somebody like this, it is not your fault, and a real lawyer can help you."])],
  market: [
    r('market=2', 'MAN WHO SOLD BRICKS NOW MOVES COUCHES', 'phone', ["A man who sold people boxes of bricks online is working it off. He carried a couch for somebody he cheated today. He cried on the couch.", "It is now being sold as used."]),
    r('market=3', 'BRICK SELLER WAS ALSO SCAMMED', 'phone', ["A man who sold people boxes of bricks online says he was cheated first. He paid rent on a basement, and it was a car wash.", "He got his money back today, and then everybody else got theirs. The landlord's photo was a cat. The cat did not know."]),
    r('', 'MAN WHO SOLD BRICKS PAYS EVERYBODY BACK', 'phone', ["A man who sold people boxes of bricks online has paid everybody back. He was asked if it is still available. He said, please stop asking me that."])],
  mehndi: [
    r('mehndi=3', 'ARTIST TELLS BRIDE THE TRUTH', 'flower', ["A Brampton bride said her mehndi was orange because the artist is bad. Today the artist answered. She washed it off after ten minutes.", "Nine new brides have called. They would like somebody honest."]),
    r('mehndi=2', 'ARTIST REDOES BRIDE FOR FREE', 'flower', ["A Brampton bride left an angry review about her mehndi. The artist is doing it again, for free. She says it is annoying, because it is the right thing to do."]),
    r('', 'WHO DID THAT MEHNDI?', 'flower', ["A picture of forty hands is going around Brampton today, and everybody is asking one question. Who did that mehndi?"])],
  queen: [r('', 'TWO YEAR OLD STILL IN CHARGE', 'heart', ["In royal news, a very small queen in Brampton had a bad afternoon, and then somebody found her crown. She has made that person a knight.", "She is almost two. Her father has not slept since the coronation."])],
  bill: [r('', 'FOUR FRIENDS FIGHT TO PAY. DISHWASHER WINS', 'food', ["In food news, four friends fought so hard to pay one restaurant bill that they all paid it. They told the dishwasher to keep the rest.", "He is looking at a car."])],
  verse: [r('', 'UNKNOWN RAPPER GETS GRANDMA TO DANCE', 'heart', ["In music, a man nobody had heard of got on a stage in Brampton last night, and said a verse about his own life. People clapped. A grandmother did the finger thing."])],
  florist: [
    r('florist=1', 'LAST GREENHOUSE SAFE. OWNER WRITES BOOK', 'flower', ["The roses in the old flower gardens are safe tonight. The man who was guarding them has put down his gun, and picked up a pen.", "He is writing about his grandfather, who whistled, and put a rose in his lunch every day."]),
    r('florist=2', 'MASKED FLORIST ARRESTED', 'flower', ["Police have arrested a man called the Florist. He was guarding the last roses in the Flower City, and he was guarding them too much.", "He asked if he can garden in jail. On Tuesdays, he can."]),
    r('', 'ROSES APPEAR UNDER PARKING SIGN', 'flower', ["A man called the Florist has stopped fighting, and started digging. He is planting roses downtown, under a parking sign. The soil is terrible.", "He told us to go away. He was smiling."])],
  riot: [
    r('frostbite=1', 'LOOTERS STAY TO FOLD HOODIES', 'shop', ["Breaking news. Bramalea City Centre was nearly emptied by looters today. Then somebody made them fold everything they had touched.", "The store has never looked better. Some of them were actually good at it.", ['Caller Doug', "They took one of my shoes! ONE!"], "Thank you, Doug."]),
    r('frostbite=2', 'MALL RIOT ENDED BY SOMEBODY\'S MOTHER', 'shop', ["Breaking news. A riot at Bramalea City Centre ended today when somebody called the leader's mother. She said, I am putting on my shoes.", "The mall was empty in forty seconds.", ['Caller Doug', "They took one of my shoes! ONE!"], "Thank you, Doug."]),
    r('frostbite=3', 'LOOTERS SENT HOME WITH A BOOK', 'paper', ["Breaking news. A riot at Bramalea City Centre ended today. The looters were told to read one book, and there will be questions.", "One of them asked if it can have pictures. It can have pictures.", ['Caller Doug', "They took one of my shoes! ONE!"], "Thank you, Doug."])],
  eggs: [r('', 'EGG THROWERS MEET THEIR MATCH', 'food', ["In crime, some people who throw eggs at cars picked the wrong car today. Eggs were thrown back. An auntie joined in. She has a better arm.", "The chickens had no comment."])],
  corners: [r('', 'ONE CAR SEEN AT FIVE CORNERS AT ONCE', 'car', ["Traffic. One driver touched five corners downtown today in almost no time at all. There was no reason for it. He looked very happy."])],
  tow: [
    r('tow=2', 'TOW DRIVER CHARGES NOTHING. POLICE CHECK ON HIM', 'truck', ["Traffic. There was a crash at Queen and Dixie, and four tow trucks raced to it. The first driver took the car for free.", "Police stopped him to ask if he is feeling okay."]),
    r('', 'FOUR TOW TRUCKS RACE TO ONE BUMPER', 'truck', ["Traffic. There was a crash at Queen and Dixie, and four tow trucks raced to it. The crash had two cars in it. The race had nine.", "The winner has the car. Nobody has the bumper."])],
  plaza: [r('', 'LIGHT OVER PLAZA GONE', 'ghost', ["Every Friday at twelve thirty, a strange light came on over a Brampton plaza. It did not come this week. The night manager says it is quiet now.", "He says it is a bit boring, actually."])],
  foot: [
    r('foot=shot', 'SOMETHING LARGE FOUND NEAR BOSTON MILLS', 'tree', ["This is the news. Hikers heard a shot near Boston Mills last night, and then a very long quiet. Something large was found. Something large was then taken away, in a van.", "The birds have not come back yet."]),
    r('foot=freed', 'BIG FOOTPRINTS LEAD AWAY FROM BOSTON MILLS', 'tree', ["This is the news. Very large footprints were found near Boston Mills this morning. They go north, and they do not stop.", "Whoever it is, they have somewhere to be."]),
    r('', 'NOTHING FOUND AT BOSTON MILLS', 'tree', ["This is the news. People still say there is something big in the woods near Boston Mills. We sent a reporter. He found nothing.", "He also says he will not go back."])],
  stars: [r('', 'BIG TALK AT PARK CRICKET', 'ball', ["In cricket, a bowler who is also the umpire, and also keeps the score, faced somebody for ten balls in the park today.", "He says the scorecard is correct. It is his scorecard."])],
  votered: [
    r('votered=4', 'FAIRWEATHER FIRED AFTER ONE WOMAN SAYS NO', 'vote', ["In politics, Trevor Fairweather is still out of a job after the recording. He says he has done a lot of thinking. He sent out a book list. He has not read the books.", "If something like that has happened to you, you are not alone."]),
    r('votered=5', 'FAIRWEATHER STILL ON LAWN', 'vote', ["In politics, Trevor Fairweather is still living on his own lawn. The locks are changed. He says he can hear his wife through the door.", "It is the most listening he has ever done."])],
  voteblue: [
    r('voteblue=2', 'BASEMENT TENANTS GET RENT BACK', 'house', ["In housing news, people who lived in a very crowded basement got an envelope today with all of their rent in it. They are moving to a place with a window.", "The landlord says he fell. He says it a lot."])],
};

// the rest of the city. Everyday Brampton, all invented, nobody real in it. [what it is about, ...lines]
export const CITY = [
  ["Traffic. Bovaird is closed for construction. It will open again when your kids are in university.", "The workers were asked what they are building. They looked at each other."],
  ["Traffic. The left turn light at a busy corner is green for four seconds. Three cars made it today. That is a record. There was hugging."],
  ["Traffic. A pothole on a street in Bramalea has turned eleven. Neighbours brought a cake. The cake fell in."],
  ["Traffic. Everybody is driving home at the same time again. We asked them not to. They said, you first."],
  ["Traffic. A driver used his turn signal today on the four ten. Four people honked at him. They thought something was wrong."],
  ["Transit news. The five oh one bus came early today. Nobody was ready. It left without everybody."],
  ["Transit news. Three buses came at the same time again. Nobody knows what they talk about.", ['Caller Nonna', "I took all three. I had time."], "Thank you, Nonna."],
  ["Transit news. The train to Toronto was on time this morning, and a man cried. He was already late, but he said it was nice to see."],
  ["The city is talking about the light rail line again. It will go downtown, or it will not. The meeting about the meeting is on Tuesday."],
  ["In housing news, a parking spot in Brampton is for rent. Nine hundred a month. No cooking."],
  ["In housing news, a family found a second family living in their basement. They had been saying good morning to each other for a year."],
  ["In housing news, a condo with no walls is for sale. The ad calls it open concept. It is a roof."],
  ["In housing news, a couple bought their first home today. It is in Shelburne. They said it is twenty minutes away. It is not."],
  ["In health news, the emergency room wait is nine hours. One man got better, went home, got sick again, and came back. He was still next.", ['Caller Ravi', "That was me! I had number forty one!"], "Get well soon, Ravi."],
  ["In health news, somebody in Brampton has found a family doctor who is taking new patients. He will not say where. People are following him."],
  ["In health news, a walk in clinic is asking people to please stop walking in."],
  ["In money news, a small bag of grapes is fourteen dollars. A man was seen paying for it in two payments."],
  ["In money news, gas went up nine cents at midnight. At eleven fifty eight there were two hundred cars in line, and one barbecue."],
  ["In money news, car insurance in Brampton went up again. One man now pays more for the insurance than he paid for the car. The car is parked. It has no engine."],
  ["In crime, a truck was stolen from a driveway last night. The owner followed it on his phone. It is in a container. It is going to have a nicer vacation than he is."],
  ["In crime, somebody stole a catalytic converter from a car today, while the car was in the drive through. The driver still got his coffee."],
  ["In crime, a porch thief opened a box he stole, and it was forty pounds of atta. He brought it back. He said he has a bad shoulder."],
  ["The weather. It is going to rain, and then it will be thirty degrees, and then it will snow. Please wear everything."],
  ["The weather. Environment people say a cold front is coming. Your mother said that this morning, and you did not listen."],
  ["The weather. It is nice outside. We do not know who did this, but thank you."],
  ["In city news, council voted nine to two to have a break. The other two were already on it."],
  ["In city news, leaf collection has started. In April. The leaves have been through enough."],
  ["In city news, the garbage schedule has changed again. It is now every second Thursday, except for the Thursdays. Look at what your neighbour does. He is also looking at you."],
  ["In city news, somebody painted a crosswalk in the middle of the night, because he was tired of waiting for one. It is straighter than ours."],
  ["In school news, a school in Brampton now has thirty one portables. The students call it downtown."],
  ["In school news, a grade three class counted how many kids are in their class, and ran out of numbers they have learned."],
  ["In sports, the under nine cricket final was stopped today, because the ball went into a yard with a dog. The dog is not out.", "The dog is now the best fielder in the league."],
  ["In sports, a pickup basketball game at a community centre ended forty to thirty eight. They have been playing since noon. Nobody called a foul. Everybody has a limp."],
  ["In sports, two hundred people came to a badminton drop in with four courts. There is a list. The list has a list."],
  ["In food news, a shawarma place in Brampton has run out of garlic sauce. People are being kept calm."],
  ["In food news, two sweet shops across the road from each other both say they are the original. They are brothers. They have the same mother. She buys from a third shop."],
  ["In food news, a jerk chicken place, a dosa place, and a pierogi place now share one kitchen. By accident, somebody made something amazing. Nobody wrote it down."],
  ["In food news, a coffee shop ran out of old fashioned plain doughnuts at seven in the morning. Eleven uncles had to talk to their wives."],
  ["In wedding news, four weddings were booked into one hall on the same night. They decided to have one. It was the best party in the history of Brampton. Somebody is married to the wrong person."],
  ["In wedding news, a horse that works at weddings has asked for Sundays off. His manager says he has earned it. He has been to more weddings than your aunt."],
  ["In animal news, geese have taken over another parking lot. They have put up a fence. We do not know where they got the fence."],
  ["In animal news, a coyote was seen walking down a street in Brampton at night. It looked both ways. It is a better driver than most of you."],
  ["In animal news, a raccoon got into a grocery store, and ate only the expensive cheese. Staff say he had a list."],
  ["In people news, a man has been shovelling his neighbour's driveway for nine winters, and never said a word about it. Today the neighbour left him a pie. That is the whole story. We just liked it."],
  ["In people news, a grandmother in Brampton turned one hundred and one. She was asked for her secret. She said, I do not open the door."],
  ["In people news, a bus driver waited for a man who was running. Everybody on the bus clapped. The man was not trying to catch the bus. He got on anyway."],
  ["In technology, somebody in Brampton finally read the terms and conditions. All of them. He has asked for his phone back."],
  ["In technology, the city has a new app to report potholes. It is down. It fell into one."],
  ["At the library, a book was returned today that was forty one years late. The fine would have been a house. They let him off. He is borrowing it again."],
  ["At the lake today, a man fished for nine hours, and caught a shopping cart. He threw it back. It was too small."],
];
