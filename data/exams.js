// End-of-term exams, in Charlotte Mason's way: a few questions on each book read this term, answered by telling
// (the younger girl: aloud, Mum writes it down or records it) or in writing (the older girl). Every question below is copied word for word
// from a real PNEU examination paper (Parents' Union School, 1905–1923), as transcribed by AmblesideOnline.
// Only spelling slips in the transcription are mended (e.g. "Bebistan" → "Behistun"). A question is used only for the
// chapter or Bible lesson it was set on. For a chapter no PNEU paper asked about, the app uses one of CM's own question
// forms (FORMS below), with our chapter's title put in, and says so beside the question.
window.EXAMS = {
  src: {
    '42I': ['PNEU Examination 42, Form I', 'https://amblesideonline.org/pneu-exam42i'],
    '90I': ['PNEU Examination 90, Form I (1921)', 'https://amblesideonline.org/pneu-exam90i'],
    '91I': ['PNEU Examination 91, Form I (1921)', 'https://amblesideonline.org/pneu-exam91i'],
    '92I': ['PNEU Examination 92, Form I (1921–22)', 'https://amblesideonline.org/pneu-exam92i'],
    '93I': ['PNEU Examination 93, Form I (1922)', 'https://amblesideonline.org/pneu-exam93i'],
    '94I': ['PNEU Examination 94, Form I (1922)', 'https://amblesideonline.org/pneu-exam94i'],
    '95I': ['PNEU Examination 95, Form I (1922–23)', 'https://amblesideonline.org/pneu-exam95i'],
    '96I': ['PNEU Examination 96, Form I (1923)', 'https://amblesideonline.org/pneu-exam96i'],
    '90II': ['PNEU Examination 90, Form II (1921)', 'https://amblesideonline.org/pneu-exam90ii'],
    '91II': ['PNEU Examination 91, Form II (1921)', 'https://amblesideonline.org/pneu-exam91ii'],
    '92II': ['PNEU Examination 92, Form II (1921–22)', 'https://amblesideonline.org/pneu-exam92ii'],
    '93II': ['PNEU Examination 93, Form II (1922)', 'https://amblesideonline.org/pneu-exam93ii'],
    '94II': ['PNEU Examination 94, Form II (1922)', 'https://amblesideonline.org/pneu-exam94ii'],
    '95II': ['PNEU Examination 95, Form II (1922–23)', 'https://amblesideonline.org/pneu-exam95ii'],
    '96II': ['PNEU Examination 96, Form II (1923)', 'https://amblesideonline.org/pneu-exam96ii']
  },
  // CM's own question forms. {x} is our chapter, person or play; {a} an artist. eg is the real question it comes from.
  forms: {
    about: { q: 'Tell about “{x}.”', eg: 'Tell about “the nursery in the flowerpot.”', src: '91I' },
    account: { q: 'Write an account of “{x}.”', eg: 'Write an account of the battle of Crecy.', src: '95II' },
    know: { q: 'What do you know of {x}?', eg: 'What do you know of Fabricius?', src: '90II' },
    one: { q: 'Tell one story {x}.', eg: 'Tell one story of Jesus after He rose from the dead.', src: '93I' },
    scene: { q: 'Describe your favourite scene from {x}.', eg: 'Describe your favorite scene from The Tempest.', src: '90II' },
    myth: { q: 'Tell a story in prose, or verse, about one of the following,—{x}.', eg: 'Tell a story in prose, or verse, about one of the following,—Iduna, Daedalus, Ariel, Mrs. Bedonebyasyoudid.', src: '90II' },
    picture: { q: 'Describe {a}’s “{x}.”', eg: 'Describe Jan Steen’s “The Pedlar.”', src: '92I' },
    music1: { q: 'Tell about some composition of {x} you have heard.', eg: 'Tell about some composition of Debussy you have heard.', src: '95I' },
    music2: { q: 'What works of {x} have you learned this term? Tell what you can about one of them.', eg: 'What works of Debussy have you learned this term? Tell what you can about one of them.', src: '95II' },
    recite: { q: 'Mum to choose a hymn, a poem, and one Bible passage from this term’s recitations.', eg: 'Father to choose a hymn, a poem, and one passage from Judges.', src: '42I' }
  },
  tales: { q: 'Tell a short fairy story, or, one of Aesop’s Fables.', src: '92I' },
  // Questions set on the same chapter (book key → chapter index from 0) or Bible lesson (track → lesson index from 0).
  // f: 1 = Form I (the younger girl, and the older girl too), 2 = Form II (the older girl only).
  books: {
    island: [
      [1, 1, 'Tell how the Romans came to Britain.', '92I'],
      [1, 2, 'Give some account of the landing and the doings of Julius Caesar in Britain.', '92II'],
      [3, 1, 'Tell about Caractacus, or, Boadicea.', '95I'],
      [4, 1, 'Tell about Boadicea, or, about St. Alban.', '92I'],
      [6, 1, 'Tell about Boadicea, or, about St. Alban.', '92I'],
      [7, 1, 'Tell about Vortigern and King Constans.', '92I'],
      [8, 1, 'Tell about the coming of Hengist and Horsa.', '95I'],
      [9, 1, 'Tell a story about Merlin and Arthur, or, about Rowena.', '92I'],
      [10, 1, 'Tell about the Giant’s Dance, or, about the Founding of the Round Table.', '96I'],
      [11, 1, 'Tell a story about Merlin and Arthur, or, about Rowena.', '92I'],
      [12, 1, 'Tell about the Giant’s Dance, or, about the Founding of the Round Table.', '96I'],
      [13, 1, 'What do you know about Gregory?', '93I'],
      [13, 1, 'Tell a story about Coifi, or, about how King Alfred learned to read.', '93I'],
      [13, 2, '“Then Augustine came before King Ethelbert.” Tell the whole story.', '92II'],
      [14, 1, 'Tell a story about Coifi, or, about how King Alfred learned to read.', '93I'],
      [15, 1, 'Tell how King Alfred fought the Danes.', '93I'],
      [16, 1, 'Tell how King Alfred fought the Danes.', '93I'],
      [18, 1, 'Tell how Sweyn King of Denmark came to England, or, about Edward the Confessor.', '96I'],
      [18, 1, 'Tell about Eustace, Count of Boulogne, or, about Edmund Ironside.', '93I'],
      [20, 1, 'Tell how Sweyn King of Denmark came to England, or, about Edward the Confessor.', '96I'],
      [20, 1, 'Tell about Eustace, Count of Boulogne, or, about Edmund Ironside.', '93I'],
      [21, 1, 'Tell about the crowning of King Harold.', '94I'],
      [22, 1, 'What do you know about the battle of Stamford Bridge, or, about Hereward the Wake?', '90I'],
      [23, 1, 'Tell about the Battle of Hastings.', '94I'],
      [24, 1, 'What do you know about the battle of Stamford Bridge, or, about Hereward the Wake?', '90I'],
      [26, 1, 'Tell the story of William the Red.', '94I'],
      [27, 1, 'Tell the story of the White Ship.', '94I'],
      [27, 1, 'Tell what you know about William the Red, or, about “The White Ship.”', '90I'],
      [29, 1, 'Why is there a monument to Thomas A. Becket in Canterbury Cathedral? Tell about him as a boy.', '94I'],
      [30, 1, 'Why is there a monument to Thomas A. Becket in Canterbury Cathedral? Tell about him as a boy.', '94I'],
      [32, 1, 'Tell a short story about Richard Coeur de Lion.', '95I'],
      [35, 2, 'Describe the signing of Magna Charta, and mention some of the great things it secures for Englishmen.', '94II'],
      [36, 1, 'Tell the story of Hubert de Burgh.', '95I'],
      [39, 1, 'Tell about “The little war of Chalons,” or, a story about Robert the Bruce.', '96I'],
      [42, 1, 'Tell about “The little war of Chalons,” or, a story about Robert the Bruce.', '96I'],
      [45, 2, 'Write an account of the battle of Crecy.', '95II'],
      [47, 1, 'Tell about the battle of Poitiers.', '96I'],
      [48, 2, 'Describe the rebellion of Wat Tyler.', '95II'],
      [100, 1, 'Tell how Princess Victoria came to be Queen, or, a story about President Lincoln.', '90I'],
      [103, 1, 'What do you know about the battle of Balaclava, or, about the work of Florence Nightingale?', '90I'],
      [103, 2, 'Give a short account of the Crimean War.', '90II'],
      [107, 1, 'What do you know about Captain Cook in Australia, or, about how Lord Roberts saved the guns at Delhi?', '91I']
    ],
    elgeo: [
      [1, 1, 'What is the shape of our earth? How can we know?', '94I'],
      [3, 1, 'Why do people never come to the end of the world? How can we know its shape?', '91I'],
      [5, 1, 'What did Galileo discover? What do you know about planets?', '95I'],
      [6, 1, 'What did Galileo discover? What do you know about planets?', '95I'],
      [8, 1, 'What do you know about Galileo and his great discovery? How do we get day and night?', '92I'],
      [8, 1, 'How do we get summer? What causes the change of day and night?', '90I'],
      [11, 1, 'What are the four seasons? How do we get them?', '93I'],
      [13, 1, 'How do we get summer and winter? What is the Equator? What does it help us to know?', '96I'],
      [17, 1, 'Draw the shape of the earth in a tray of sand, and show where the hot countries are and where the cold.', '42I'],
      [19, 1, 'Draw the shape of the earth in a tray of sand, and show where the hot countries are and where the cold.', '42I'],
      [21, 1, 'What is latitude? How is it measured? What does it help us to know?', '94I'],
      [25, 1, 'Tell why the sun rises and sets.', '95I'],
      [25, 1, 'Can you explain why the sun never seems to remain still in the same place?', '90I'],
      [27, 1, 'Describe a compass. What does it tell us?', '91I'],
      [28, 1, 'What do you know about the mariner’s compass?', '96I'],
      [31, 1, 'Draw a map of an imaginary country and put in some things that a map usually shows. Give your country a name.', '92I'],
      [32, 1, 'Draw a map of an imaginary country and put in some things that a map usually shows. Give your country a name.', '92I'],
      [36, 1, 'Where does a river generally begin, and how does it find its way to the sea?', '92I'],
      [38, 1, 'What do you know about the sea? Name the five oceans and say where they are.', '93I'],
      [40, 1, 'What do you know about the sea? Name the five oceans and say where they are.', '93I']
    ],
    buckleyE: [
      [2, 1, 'Tell how a seed grows. How do its leaves work for the plant?', '92I'],
      [3, 1, 'Tell the story of a turnip. How do plants store food?', '94I'],
      [4, 1, 'Tell how a seed grows. How do its leaves work for the plant?', '92I'],
      [9, 1, 'Tell how three kinds of plants defend themselves from enemies.', '93I'],
      [14, 1, 'Tell the story of a turnip. How do plants store food?', '94I']
    ],
    millsE: [
      [1, 2, 'What is known of the history of the Cave Dwellers?', '95II'],
      [4, 2, 'What do you know of the Sphinx and its history?', '91II'],
      [5, 2, '“Therefore I am making you love literature as your mother,” said a Scribe. Give some account of these Egyptian Scribes.', '91II'],
      [9, 2, 'Describe some of the pictures to be seen in the Book of the Dead.', '90II'],
      [10, 2, 'What do you know of the ancient inhabitants of Mesopotamia? Write in detail about Babylon, Ashurbanipal.', '92II'],
      [13, 2, 'What do you know of the ancient inhabitants of Mesopotamia? Write in detail about Babylon, Ashurbanipal.', '92II'],
      [29, 2, 'What did a great scholar discover at Behistun, and what was the result?', '92II'],
      [32, 2, 'Give an account of the part played by the Phoenicians in the ancient world.', '93II'],
      [34, 2, 'Give an account of the part played by the Phoenicians in the ancient world.', '93II'],
      [36, 2, 'Give an account of the part played by the Phoenicians in the ancient world.', '93II']
    ]
  },
  bible: {
    ot: [
      [2, 2, 'Describe the events of the night when Israel came out of Egypt.', '92II'],
      [3, 2, 'Describe the institution of the Passover and its meaning.', '92II'],
      [4, 1, 'Tell about the crossing of the Red Sea, or, how the Israelites were fed in the Wilderness.', '92I'],
      [5, 1, 'Tell about the crossing of the Red Sea, or, how the Israelites were fed in the Wilderness.', '92I'],
      [6, 2, 'Give an account of the occasions when Moses met with God on Mount Sinai.', '92II'],
      [7, 1, 'Tell how Moses broke the tables of stone, or, how the Israelites worked for the tabernacle.', '92I'],
      [8, 2, 'Give an account of the occasions when Moses met with God on Mount Sinai.', '92II'],
      [9, 1, 'Tell how Moses broke the tables of stone, or, how the Israelites worked for the tabernacle.', '92I'],
      [12, 1, 'Tell the story of Moses striking the rock, or, about his last birthday.', '93I'],
      [13, 1, 'Tell a story about Balaam.', '93I'],
      [13, 2, 'Write the story of Balaam.', '93II'],
      [14, 2, 'What was Balaam’s sin? What lessons may we learn from the story?', '93II'],
      [15, 2, 'What were the three great national festivals of the Israelites? Describe one of them.', '93II'],
      [17, 1, 'Tell the story of Moses striking the rock, or, about his last birthday.', '93I']
    ],
    nt: [
      [0, 1, 'Tell the parable of the Sower.', '94I'],
      [0, 2, 'Give and explain briefly four of the parables of the Kingdom.', '92II'],
      [1, 1, 'Tell about the feeding of the four thousand, or, about the Canaanite woman.', '92I'],
      [3, 1, 'Tell the story of our Lord, (a), and the rich young ruler, or, (b), at the house of Simon.', '95I'],
      [6, 1, 'Tell the story of the Ten Virgins, or, about the marriage of the King’s Son.', '93I'],
      [6, 2, 'What was the parable of the Marriage of the King’s Son? What was its lesson (a), for the Jews, (b), for us?', '93II'],
      [8, 1, 'Tell the story of the Ten Virgins, or, about the marriage of the King’s Son.', '93I'],
      [10, 1, 'Tell the story of our Lord, (a), and the rich young ruler, or, (b), at the house of Simon.', '95I'],
      [10, 2, 'Describe our Lord’s Last Supper (a), at Bethany, (b) with His disciples at the Passover.', '93II'],
      [10, 2, 'Give an account of our Lord’s Last Supper with His disciples.', '90II'],
      [12, 2, 'Describe the two trials of our Lord before Pilate.', '90II'],
      [13, 1, 'Tell what happened when the women came to the tomb on Easter Sunday morning.', '95I'],
      [13, 1, 'Tell one story of Jesus after He rose from the dead.', '93I'],
      [13, 2, 'Write about two of our Lord’s appearances after His Resurrection.', '93II']
    ]
  }
};
// Books read in Sep–Dec 2026 that the January 2027 lists replaced. Reading dates were not kept then, so the exam for
// that term needs to be told about them.
window.EXAMS.before = {
  until: '2026-12-31',
  emma: [['a2aE', 'Greek Mythology · Asgard to Athens']],
  emily: [['aesop', 'Aesop’s Fables'], ['blue', 'Tales']]
};
window.EXAMS.books.islandE = window.EXAMS.books.island;
