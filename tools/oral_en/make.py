# English oral practice for the older girl (PSLE 2025 format). Scripts and questions written by Claude.
# Photos: Wikimedia Commons, chosen and looked at one by one; the credit and licence for each are kept with it.
import json
P = json.load(open('photos.json'))
def ph(i):
    u, page, artist, lic, licurl = P[i]
    u = u.split('?')[0].replace('thumb.wikimedia.org', 'upload.wikimedia.org')
    return dict(src=u, page=page, by=artist, lic=lic, licurl=licurl)
S = []
def s(title, sit, text, photo, what, qs):
    S.append(dict(title=title, sit=sit, text=text, photo=ph(photo), what=what, qs=[dict(q=q, h=h) for q, h in qs]))

s('Chicken rice at the hawker centre',
  'You are giving a short talk to your class about your favourite hawker food. Read it so that your classmates feel hungry!',
  "Every Saturday morning, my family walks to the hawker centre near my grandmother's flat. It is noisy, it is crowded, and it smells wonderful.\n"
  "My favourite stall is right at the corner. The uncle there has sold chicken rice for over thirty years. He chops the chicken so quickly that his knife is just a blur! \"Small or big?\" he always asks me. I always say, \"Big, please!\"\n"
  "The rice is soft and fragrant, and the chicken is smooth and tender. But the best part is the chilli. It is sour, a little sweet, and very, very hot. My brother says it is too spicy. I say it is perfect.\n"
  "While we eat, my grandmother tells us about the days when the hawkers sold their food along the streets. Now they cook under one big roof, but the food tastes just as good.\n"
  "Next time you visit a hawker centre, try the chicken rice. And do not forget the chilli!",
  0, 'A busy hawker centre: people eating at the round tables, with food stalls behind them.',
  [('Look at the picture. Would you like to eat at this place? Why or why not?', ['Another way to ask: what do you notice about this place? Does it look like somewhere you would enjoy?', 'Think about: the people, the noise, the food, how busy it is.', 'You could begin: "Yes, I would like to eat here, because…"']),
   ('Tell me about a time you ate at a hawker centre with your family.', ['Another way to ask: which hawker centre do you go to, and what do you like to eat there?', 'Think about: who was with you, what you ate, and one thing that happened.', 'You could begin: "One Saturday, my family and I went to…"']),
   ('Why do you think hawker centres are important to Singaporeans?', ['Another way to ask: what would Singapore be like without hawker centres?', 'Think about: cheap food, people of different races eating together, old recipes.', 'You could begin: "I think hawker centres are important because…"'])])

s('The lantern walk',
  'You are helping at your community centre. Read this announcement to a group of younger children before the Mid-Autumn lantern walk.',
  "Good evening, everyone! Welcome to our Mid-Autumn lantern walk.\n"
  "In a few minutes, we will walk together around the park. Before we start, please listen carefully.\n"
  "First, hold your lantern with both hands. If you have a candle lantern, ask a grown-up to light it for you. Never light it yourself.\n"
  "Second, stay with your group. Each group has a leader in a yellow shirt. If you cannot see your leader, stop where you are and wave your lantern high. We will find you.\n"
  "Third, walk. Please do not run! The path is dark, and some parts are uneven.\n"
  "When we come back, there will be mooncakes and pomelo for everybody. There will also be a prize for the most beautiful lantern. Is yours a rabbit, a star, or a carp? We cannot wait to see.\n"
  "Are you ready? Lift up your lanterns. Let's go!",
  1, 'A stall in Chinatown crowded with colourful Mid-Autumn lanterns of many shapes, and a man looking at them.',
  [('What do you think the man in the picture is thinking?', ['Another way to ask: why might he have come to this stall?', 'Think about: the lanterns, the prices, who he might be buying for.', 'You could begin: "I think he is wondering…"']),
   ('How does your family celebrate the Mid-Autumn Festival?', ['Another way to ask: what do you do at Mid-Autumn? If you do not celebrate it, tell me about another festival.', 'Think about: food, lanterns, family, the moon.', 'You could begin: "Every Mid-Autumn Festival, my family…"']),
   ('Do you think it is important to keep old festivals in a busy, modern city? Why?', ['Another way to ask: should children today still learn about festivals like this one?', 'Think about: family, history, what we might lose.', 'You could begin: "I think it is important, because…"'])])

s('Join our beach clean-up',
  'You are speaking to the residents of your estate at a meeting. You want them to join a beach clean-up next Saturday.',
  "Good evening, neighbours. My name is Mei, and I live in Block 32.\n"
  "Last month, my family went to the beach. I wanted to build a sandcastle, but I kept finding plastic in the sand: bottle caps, straws, and even an old slipper. One seagull was pecking at a plastic bag. I felt so sad.\n"
  "That is why I am here tonight. Next Saturday morning, at eight o'clock, a group of volunteers will clean up the beach at East Coast Park. We need as many helpers as possible.\n"
  "You do not need to bring anything. We will give you gloves, bags and a cold drink. Children are welcome, as long as they come with an adult.\n"
  "It will only take two hours. But those two hours could save a turtle, a fish or a bird.\n"
  "If you would like to come, please write your name on the list at the door. Thank you for listening, and I hope to see you on Saturday!",
  2, 'Volunteers standing on a beach beside a long row of full blue rubbish bags.',
  [('How do you think the people in the picture feel? Why?', ['Another way to ask: if you were one of them, how would you feel at the end of the morning?', 'Think about: how hard they worked, and how many bags they filled.', 'You could begin: "I think they feel… because…"']),
   ('Have you ever helped to keep a place clean? Tell me about it.', ['Another way to ask: tell me about a time you tidied up or cleaned somewhere, at home or outside.', 'Think about: where it was, what you did, how you felt afterwards.', 'You could begin: "Once, I helped to…"']),
   ('Whose job is it to keep our beaches and parks clean?', ['Another way to ask: is it the cleaners\' job, or everybody\'s job?', 'Think about: the people who drop litter, the cleaners, and you.', 'You could begin: "I think it is everybody\'s job, because…"'])])

s('Kindness on the train',
  'Your school is starting a kindness campaign. You are reading this short piece at the morning assembly.',
  "Yesterday, I took the MRT home with my mother. The train was full. Everyone was looking down at their phones.\n"
  "At the next station, an old man with a walking stick got on. He held on to the pole, and his hand was shaking. Nobody looked up. Nobody moved.\n"
  "Then a boy, about my age, put his phone into his pocket. He stood up and said, \"Uncle, please sit here.\" The old man smiled and thanked him. The boy just shrugged, as if it was nothing.\n"
  "But it was not nothing. For the rest of the ride, I kept thinking about him. It took him only a second to notice. It took him only a second to stand up.\n"
  "So here is my challenge for this week. When you are on the bus or the train, look up from your phone now and then. Look around you. Someone might need your seat, or your help, or just a smile.\n"
  "Thank you.",
  3, 'Passengers sitting on an MRT train; almost all of them are looking at their phones.',
  [('What are the people in the picture doing? Is it a good way to spend a train ride?', ['Another way to ask: what do you notice about all the people on this train?', 'Think about: their phones, whether they are talking, what else they could do.', 'You could begin: "Most of the people are…"']),
   ('What do you like to do when you travel on a bus or a train?', ['Another way to ask: tell me about a journey you remember.', 'Think about: where you went, who was with you, what you saw.', 'You could begin: "When I take the bus, I like to…"']),
   ('Do you think people spend too much time on their phones? Why?', ['Another way to ask: are phones helping us or keeping us apart?', 'Think about: good things phones do, and what we miss when we look at them.', 'You could begin: "I think people do spend too much time on their phones, because…"'])])

s('Games at the void deck',
  'You are the leader of a children\'s club in your estate. Read this welcome speech at the start of a games afternoon at the void deck.',
  "Hello, everyone, and welcome to our games afternoon!\n"
  "When my mother was a girl, she played at the void deck almost every day after school. She played five stones, zero point, and hopscotch, with the chalk lines drawn right on the floor. She says those were the happiest afternoons of her life.\n"
  "Today, we are going to play some of those same games. Don't worry if you have never played them before. Our helpers will show you how.\n"
  "There are just three rules. One: everyone gets a turn. Two: if you lose, you cheer for the winner. Three: no phones until the games are over!\n"
  "We have split you into four teams: red, blue, green and yellow. Find the helper wearing your team's colour.\n"
  "At five o'clock, we will have ice cream for everybody, winners and losers alike.\n"
  "Now, are you ready to have some fun? Let the games begin!",
  4, 'A group of children and teenagers playing a running game together at an HDB void deck.',
  [('Would you like to join the game in the picture? Why or why not?', ['Another way to ask: what game do you think they are playing, and does it look fun?', 'Think about: what the children are doing, and how they look.', 'You could begin: "Yes, I would like to join them, because…"']),
   ('Tell me about a game you like to play with your friends or your sister.', ['Another way to ask: what is your favourite game, and how do you play it?', 'Think about: the rules, who you play with, a time you won or lost.', 'You could begin: "My favourite game is…"']),
   ('Do you think children today play outdoors enough? Why?', ['Another way to ask: do children play outside less than children long ago?', 'Think about: phones, tuition, the weather, safe places to play.', 'You could begin: "I think children today…"'])])

s('Our reunion dinner',
  'It is Show-and-Tell week. You are telling your class about your family\'s reunion dinner on the eve of Chinese New Year.',
  "This is a photograph of my family at our reunion dinner last year. Every year, on the eve of Chinese New Year, all of us meet at a restaurant in Chinatown. There are nineteen of us, from my youngest cousin, who is one, to my great-grandmother, who is ninety-two!\n"
  "The best part of the dinner is the yusheng. A big plate of raw fish and colourful shredded vegetables is placed in the middle of the table. Then everyone stands up, holds their chopsticks high, and tosses the salad into the air. We shout out good wishes as we toss. \"Good health!\" \"Good results!\" The higher you toss, the more luck you will have. Or so my uncle says!\n"
  "Of course, it gets very messy. Last year, a piece of carrot landed in my great-grandmother's tea. She laughed so much that she had to wipe her eyes.\n"
  "That is why I love our reunion dinner. It is noisy and messy, and it is full of love.",
  5, 'A crowded Chinese restaurant at Chinese New Year, with families sitting round big tables, sharing food.',
  [('What do you think is happening in the picture? How can you tell?', ['Another way to ask: why might this restaurant be so full?', 'Think about: the people, the tables, the decorations.', 'You could begin: "I think the families are…, because I can see…"']),
   ('Tell me about a special meal you have shared with your family.', ['Another way to ask: which meal with your family do you remember best?', 'Think about: where, when, who was there, what made it special.', 'You could begin: "One meal I will never forget was…"']),
   ('Why is it important for families to eat together?', ['Another way to ask: what do families lose if they never eat together?', 'Think about: talking, listening, busy parents, grandparents.', 'You could begin: "I think it is important because…"'])])

s('Morning at the wet market',
  'You are reading a short piece on your school\'s radio programme, "Our Singapore".',
  "Every Sunday, I go to the wet market with my grandmother. She calls it \"the real market\". The floor is always wet, and you have to watch where you step.\n"
  "The first stall we visit sells vegetables. The auntie there knows my grandmother's name, and she always slips a few extra spring onions into our bag. \"For the little one,\" she says, and winks at me.\n"
  "Next, we go to the fish stall. The fish lie on beds of ice, with shiny eyes and silver scales. My grandmother pokes each one gently. \"Fresh fish have bright eyes and firm flesh,\" she tells me. She never buys a fish without checking.\n"
  "Last of all, we buy tau huay, soft and sweet, and we eat it together on a bench.\n"
  "Supermarkets are cool and clean, but they are quiet. At the wet market, people call out, laugh and bargain. Everybody seems to know everybody else.\n"
  "Maybe that is why my grandmother calls it the real market.",
  6, 'A stall at a Singapore wet market with fresh vegetables and seafood, and shoppers walking past.',
  [('Would you rather shop at a place like this or at a supermarket? Why?', ['Another way to ask: what is different about this market and a supermarket?', 'Think about: the smell, the noise, the people, the freshness of the food.', 'You could begin: "I would rather shop at…, because…"']),
   ('Have you ever helped an adult with the shopping? Tell me about it.', ['Another way to ask: what do you do when you go shopping with your family?', 'Think about: where you went, what you bought, what you did to help.', 'You could begin: "Last week, I helped my mother to…"']),
   ('Should children learn how to choose food and cook? Why?', ['Another way to ask: is it useful for a child to know how to cook?', 'Think about: being independent, healthy food, helping at home.', 'You could begin: "I think children should learn to cook, because…"'])])

s('Before the big race',
  'You are the captain of your team. Read this speech to your teammates just before Sports Day begins.',
  "Good morning, team!\n"
  "For six weeks, we have trained together. We ran in the heat and we ran in the rain. We practised passing the baton until we could do it with our eyes closed. Well, almost!\n"
  "Today is the day. I know some of you are nervous. Your hands are cold and your stomach is doing somersaults. That is all right. I feel the same way. It just means that we care.\n"
  "Here is what I want you to remember. Run your own race. Don't look at the person beside you. Look at the finishing line, and give it everything you have.\n"
  "If you fall, get up. If you drop the baton, pick it up and keep going. Nobody will be angry with you. We are a team, and we stand together.\n"
  "And when the races are over, whether we win or lose, I want us to shake hands with every other team and say, \"Well done.\"\n"
  "Now, let's go out there and do our best!",
  7, 'Two children running on a stadium running track in the evening.',
  [('How do you think the children in the picture are feeling? Why?', ['Another way to ask: look at their faces and their bodies. What can you tell?', 'Think about: whether it is a race or just for fun, and how hard they are running.', 'You could begin: "I think they feel…, because…"']),
   ('Tell me about a time you took part in a race or a competition.', ['Another way to ask: tell me about a time you tried your best at something.', 'Think about: how you felt before, during and after.', 'You could begin: "Last year, I took part in…"']),
   ('Is winning the most important thing in a sport? Why?', ['Another way to ask: what else can we get from a sport, besides winning?', 'Think about: friends, health, trying hard, losing well.', 'You could begin: "I do not think winning is the most important thing, because…"'])])

s('A first birthday',
  'Your baby cousin is turning one. Your aunt has asked you to read a birthday wish to the guests before the cake is cut.',
  "Good afternoon, everyone. Thank you for coming to Little Ben's first birthday party!\n"
  "One year ago, Ben was so tiny that he fitted into my aunt's two hands. He slept, he cried, and he slept again. That was all he could do.\n"
  "Look at him now! He can crawl faster than our cat. He can clap his hands. He can say \"Mama\" and \"Papa\", and last week he tried to say my name. It came out as \"Eh-eh\", but I know what he meant.\n"
  "Ben, you have brought so much joy to our family this year. You make Grandpa laugh. You make your mother tired, but she says it is worth it. And you make me feel like a real big sister.\n"
  "So here is my wish for you. I wish that you will grow up healthy and strong. I wish that you will be kind. And I wish that you will always love birthday cake as much as you do today.\n"
  "Now, let's sing!",
  8, 'Two small children in party hats sitting on a mat beside a birthday cake.',
  [('What do you think is happening in the picture?', ['Another way to ask: what is special about this day for the children?', 'Think about: the hats, the cake, the sign behind them.', 'You could begin: "I think it is…, because I can see…"']),
   ('How do you like to celebrate your birthday?', ['Another way to ask: tell me about a birthday you remember well.', 'Think about: who was there, what you did, what you ate.', 'You could begin: "On my last birthday…"']),
   ('Do you think some people spend too much money on birthday parties? Why?', ['Another way to ask: does a birthday need to be big and expensive to be happy?', 'Think about: presents, parties, what really makes the day special.', 'You could begin: "I think…, because…"'])])

s('Our window garden',
  'It is Show-and-Tell. You have brought a pot of long beans to show your class.',
  "This is my pot of long beans. I grew them myself, from seeds!\n"
  "Three months ago, my mother gave me a packet of seeds and an empty pot. \"See what you can do,\" she said. I filled the pot with soil, pushed in five seeds, and watered them every morning.\n"
  "For a whole week, nothing happened. I was sure the seeds were dead. Then, one morning, I saw a tiny green loop poking out of the soil. I shouted so loudly that my sister came running.\n"
  "After that, the plants grew very quickly. Soon they were climbing up a bamboo stick, curling round it like green ribbons. Then came the flowers, pale purple and very small. And after the flowers came the beans. Look how long they are!\n"
  "Growing these beans taught me to be patient. It also taught me that a living thing needs care every single day, even when you are busy.\n"
  "Tonight, we are going to cook them for dinner. I can hardly wait.",
  9, 'Children digging in a garden bed; one boy is carrying a bucket of soil.',
  [('What are the children in the picture doing? Would you like to join them?', ['Another way to ask: describe what each child is doing.', 'Think about: the soil, the tools, whether they look happy.', 'You could begin: "The children are… I would like to…"']),
   ('Have you ever grown a plant or looked after a living thing? Tell me about it.', ['Another way to ask: tell me about a plant or a pet you have cared for.', 'Think about: what you had to do each day, and what happened.', 'You could begin: "Last year, I grew…"']),
   ('Should every housing estate have a community garden? Why?', ['Another way to ask: what good can a garden do for the people living nearby?', 'Think about: food, neighbours meeting, children learning, cost.', 'You could begin: "I think every estate should have one, because…"'])])

s('Happy birthday, Singapore',
  'Your community club is holding a National Day celebration. You have been asked to read this short speech before the singing.',
  "Good evening, everyone, and Happy National Day!\n"
  "Every year on the ninth of August, Singapore celebrates her birthday. We wear red and white. We wave our flags. We watch the fireworks and the fighter jets, and we sing the songs we have known since we were small.\n"
  "But tonight, I want us to think about something else. Singapore is not only her tall buildings and her famous gardens. Singapore is people. It is the cleaner who keeps our corridor tidy. It is the auntie at the drinks stall who remembers how we like our kopi. It is our neighbours, our teachers and our friends, of every race and religion.\n"
  "When we care for one another, we are caring for Singapore.\n"
  "So, this National Day, let's do one small thing for someone else. Say thank you to a cleaner. Help a neighbour carry her shopping. Smile at a stranger.\n"
  "Now, please stand, and let us sing together. Majulah Singapura!",
  10, 'A huge crowd at the National Day Parade, waving red and white Singapore flags.',
  [('How do you think the people in the picture are feeling? Why?', ['Another way to ask: what tells you about their feelings?', 'Think about: the flags, the colours, the size of the crowd.', 'You could begin: "I think they are feeling proud, because…"']),
   ('How do you and your family celebrate National Day?', ['Another way to ask: tell me about a National Day you remember.', 'Think about: what you watched, what you wore, who you were with.', 'You could begin: "On National Day, my family…"']),
   ('What can young people do to show that they care for Singapore?', ['Another way to ask: how can a child like you help Singapore?', 'Think about: being kind, keeping places clean, helping neighbours.', 'You could begin: "Young people can…"'])])

s('Safe play at the fountain',
  'You are helping at a shopping mall\'s family day. Read this announcement to the families at the water play area.',
  "Hello, boys and girls, and welcome to the water play area!\n"
  "We know you are excited, and we want you to have lots of fun. But first, please listen to our safety rules.\n"
  "Number one: walk, do not run. The floor is wet and very slippery. Last week, a boy ran too fast and fell. He was all right, but he had a big bump on his knee!\n"
  "Number two: do not climb on the walls or the fountains. They are not made for climbing.\n"
  "Number three: little children must have a grown-up watching them at all times. Parents, please stay close by.\n"
  "Number four: drink plenty of water and rest in the shade. The sun is very strong today.\n"
  "And number five: be kind. Take turns at the fountains, and look out for the younger children.\n"
  "If anybody gets hurt, come to the yellow tent beside the stairs. Our first-aiders are there all day.\n"
  "Thank you, and have a splashing good time!",
  11, 'Children playing at a water fountain play area outside a shopping mall; one small boy is climbing on the fountain wall.',
  [('What are the children in the picture doing? Do you think they are playing safely?', ['Another way to ask: look at each child. Is anyone doing something unsafe?', 'Think about: the wet floor, the little boy, whether any adults are near.', 'You could begin: "The children are… I think the little boy…"']),
   ('Tell me about a place where you like to play.', ['Another way to ask: where do you most like to go to play, and why?', 'Think about: what you do there, and who you go with.', 'You could begin: "My favourite place to play is…"']),
   ('Should parents let children play by themselves in public places? Why?', ['Another way to ask: at what age can a child play somewhere without a grown-up?', 'Think about: safety, learning to be independent, the age of the child.', 'You could begin: "I think…, because…"'])])


open('../../data/oral_en.js', 'w').write('window.ORAL_EN = ' + json.dumps(dict(
    note='Written by Claude for practice, in the PSLE format used from 2025: reading aloud with a situation (15 marks), then a conversation about a photo (25 marks), with 5 minutes to prepare for both. Not real exam passages.',
    sets=S), ensure_ascii=False, indent=0) + ';\n')
print(len(S), [len(x['text'].split()) for x in S])
