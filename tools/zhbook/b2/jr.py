# 节日故事 · story specs (see make.py). Kept in the order of the year.
OV2 = {
'爆竹驱山臊': [('烞', 'pū'), ('山臊', 'shān sāo'), ('著火', 'zhuó huǒ'), ('其长', 'qí cháng')],
'神荼郁垒': [('神荼', 'shén shū'), ('郁垒', 'yù lǜ'), ('食虎', 'sì hǔ'), ('苇茭', 'wěi jiāo')],
'介之推不言禄': [('从亡者', 'cóng wáng zhě'), ('盍', 'hé'), ('怼', 'duì'), ('与女', 'yǔ rǔ'), ('相蒙', 'xiāng méng'), ('为之田', 'wéi zhī tián'), ('为己力', 'wéi jǐ lì')],
'寒食禁火': [('造饧', 'zào xíng'), ('介子绥', 'jiè zǐ suí'), ('子绥', 'zǐ suí'), ('以啖', 'yǐ dàn'), ('燔', 'fán')],
'屈原投江': [('被发', 'pī fà'), ('渔父', 'yú fǔ'), ('三闾', 'sān lǘ'), ('餔', 'bū'), ('醨', 'lí'), ('汶汶', 'mén mén'), ('温蠖', 'wēn huò'), ('汨罗', 'mì luó'), ('见放', 'jiàn fàng'), ('行吟', 'xíng yín')],
'端午粽子': [('汨罗', 'mì luó'), ('区曲', 'ōu qū'), ('谓曲', 'wèi qū'), ('曲依', 'qū yī'), ('三闾', 'sān lǘ'), ('楝', 'liàn')],
'迢迢牵牛星': [('脉脉', 'mò mò'), ('札札', 'zhá zhá'), ('机杼', 'jī zhù'), ('几许', 'jǐ xǔ')],
'乘槎到天河': [('浮槎', 'fú chá'), ('槎上', 'chá shàng'), ('乘槎', 'chéng chá'), ('赍', 'jī'), ('为说', 'wèi shuō'), ('牵牛宿', 'qiān niú xiù'), ('海渚', 'hǎi zhǔ'), ('渚次', 'zhǔ cì'), ('饮之', 'yìn zhī')],
'嫦娥奔月': [('枚筮', 'méi shì'), ('有黄', 'yǒu huáng'), ('蟾蠩', 'chán chú'), ('晦芒', 'huì máng')],
'桓景登高': [('长房', 'zhǎng fáng'), ('盛茱萸', 'chéng zhū yú'), ('系臂', 'jì bì')],
}
OVB.update({'乘槎到天河': [('乘着木筏', 'chéng zhe mù fá')], '寒食禁火': [('介子绥', 'jiè zǐ suí')], '端午粽子': [('区曲', 'ōu qū')], '神荼郁垒': [('神荼', 'shén shū'), ('郁垒', 'yù lǜ')]})
TITLE_PY.update({'神荼郁垒': 'shén shū yù lǜ', '乘槎到天河': 'chéng chá dào tiān hé', '爆竹驱山臊': 'bào zhú qū shān sāo', '介之推不言禄': 'jiè zhī tuī bù yán lù'})

OV2.setdefault('爆竹驱山臊', []).extend([('以辟', 'yǐ bì')])
OV2.setdefault('介之推不言禄', []).extend([('与处', 'yǔ chǔ')])
OV2.setdefault('寒食禁火', []).extend([('所得', 'suǒ dé')])
OV2.setdefault('屈原投江', []).extend([('放为', 'fàng wéi'), ('自沈', 'zì chén'), ('啜', 'chuò')])
OV2.setdefault('端午粽子', []).extend([('为蛟龙', 'wéi jiāo lóng')])
OV2.setdefault('乘槎到天河', []).extend([('为牵牛', 'wéi qiān niú')])
OV2.setdefault('嫦娥奔月', []).extend([('是为', 'shì wéi')])

OVB.setdefault('迢迢牵牛星', []).extend([('相隔', 'xiāng gé')])

st(t='爆竹驱山臊', src='南朝梁·宗懔《荆楚岁时记》', page='荊楚歲時記', parts=[('先於庭前爆竹', '惡鬼。'), ('《神異經》云', '驚憚遠去。」')],
   ctx='春节 · 正月初一。后一段是隋代杜公瞻给这本书作的注里引的《神异经》。',
   bai='正月初一这天，人们先在院子前面烧竹子，让它噼噼啪啪地爆响，用来赶走山臊这种恶鬼。\n《神异经》里说：“西方的山里有一种人，身高一尺多，只有一只脚，生性不怕人。谁要是冒犯了它，就会一阵冷一阵热地生病，它的名字叫山臊。人们把竹子放到火里烧，竹子噼噼啪啪地响，山臊就吓得远远地逃走了。”',
   notes=[('庭', '院子'), ('爆竹', '烧竹子，让它爆响'), ('辟', '同“避”，这里指赶走'), ('犯', '冒犯，招惹'), ('寒热', '一阵冷一阵热的病'), ('著', '放'), ('惊惮', '害怕')],
   en='On New Year\'s Day, people first burn bamboo in front of the courtyard so that it bangs, to drive away the Shanxiao and other evil spirits. The Book of Wonders says: "In the mountains of the west lives a creature like a man, just over a foot tall, with only one leg. It is not afraid of people, and if you trouble it, it gives you fever and chills. It is called the Shanxiao. When people put bamboo in the fire, it pops and crackles, and the Shanxiao runs far away in fright."')

st(t='神荼郁垒', src='东汉·应劭《风俗通义·祀典》', page='風俗通義/8', a='上古之時', b='冀以禦凶也。',
   ctx='春节 · 门神。应劭说，这是《黄帝书》里记载的。《荆楚岁时记》也说，正月初一人们在门的左右画上神荼、郁垒，叫做门神。',
   bai='远古的时候，有神荼和郁垒兄弟两个，天生能捉鬼。度朔山上有一棵桃树，他们两个就在桃树下一个一个地查看众鬼。哪个鬼不讲道理，胡乱害人，神荼和郁垒就用苇子搓成的绳子把它捆起来，抓去喂老虎。\n所以官府常常在腊月除夕，用桃木刻成人形来装饰门户，挂上苇草绳，在门上画上老虎。这都是仿照从前的事，希望用来抵挡凶邪。',
   notes=[('神荼', '门神的名字'), ('郁垒', '门神的名字'), ('昆弟', '兄弟'), ('执', '捉'), ('简阅', '一个一个地查看'), ('妄', '胡乱'), ('苇索', '苇子搓成的绳子'), ('食', '给……吃'), ('县官', '官府'), ('腊', '腊月'), ('苇茭', '苇草绳'), ('追效', '仿照'), ('冀', '希望'), ('御凶', '抵挡凶邪')],
   en='In ancient times there were two brothers, Shenshu and Yulü, who could catch ghosts. On Mount Dushuo there grew a peach tree, and under it the two brothers looked over all the ghosts one by one. Any ghost that broke the rules and harmed people, they tied up with reed rope and fed to the tigers. So on New Year\'s Eve the officials set up figures carved from peach wood, hung up reed ropes and painted tigers on the gates. All this copies what happened long ago, in the hope of keeping evil away.')

st(t='介之推不言禄', src='《左传·僖公二十四年》', page='春秋左氏傳/僖公', a='晉侯賞從亡者', b='且旌善人。」',
   ctx='寒食节 · 清明节。晋国的公子重耳在外流亡了很多年，后来回国做了国君，就是晋文公。介之推（也叫介子推）是跟着他流亡的人。',
   bai='晋文公奖赏跟随他流亡的人，介之推不提俸禄的事，俸禄也就没有轮到他。介之推说：“献公有九个儿子，现在只剩下国君了。惠公、怀公没有亲近的人，国内国外都抛弃了他们。上天还没有让晋国灭亡，一定会有一位国君。主持晋国祭祀的人，不是国君还能是谁呢？这实在是上天安排的，可是那几个人却以为是自己的功劳，这不是欺骗吗？偷别人的财物，尚且叫做盗贼，何况贪上天的功劳，当成自己的力量呢？下面的人把罪过当成正义，上面的人奖赏这种奸诈，上上下下互相欺骗，我很难和他们相处了。”\n他的母亲说：“你为什么不也去求赏呢？就这样到死，又能怨谁呢？”介之推回答说：“明知是错还去学着做，罪过就更大了。况且我已经说了埋怨的话，就不该再吃他的俸禄。”他的母亲说：“那也让国君知道一下，怎么样？”介之推回答说：“言语是用来装饰自身的。我自己都要隐居了，哪里还用得着装饰呢？那样做是在求显达啊。”他的母亲说：“你真能这样吗？那我和你一起去隐居。”于是母子俩隐居起来，直到去世。\n晋文公派人寻找介之推，没有找到，就把绵上这块地方作为他的封田，说：“用这来记下我的过错，并且表彰好人。”',
   notes=[('晋侯', '晋文公'), ('从亡者', '跟随他流亡的人'), ('禄', '俸禄，做官得的报酬'), ('弗及', '没有轮到'), ('主', '国君'), ('祀', '祭祀'), ('二三子', '那几个人'), ('诬', '欺骗'), ('盍', '何不'), ('怼', '怨恨'), ('尤', '过错，这里指明知是错'), ('效', '效仿'), ('文', '装饰'), ('显', '显达，出名'), ('偕', '一起'), ('志', '记下'), ('旌', '表彰')],
   en='Duke Wen of Jin rewarded the men who had followed him in exile, but Jie Zhitui never asked for a reward, and none came to him. He said, "Of Duke Xian\'s nine sons, only our lord is left. Heaven has not let Jin fall, and Jin needed a ruler. If not him, who? Heaven did this, yet those men think it was their own doing. Isn\'t that a lie? Taking another man\'s goods is called stealing; how much worse to take Heaven\'s work as your own! Those below call their wrong right, and the one above rewards them. I cannot live among them." His mother said, "Why not ask for a reward too? If you die like this, who can you blame?" He said, "To copy what I know is wrong would be worse. And I have spoken against them, so I will not eat their bread." She said, "At least let the duke know?" He said, "Words are a man\'s decoration. If I am going to hide myself away, why decorate? That would be seeking fame." His mother said, "Can you truly do this? Then I will go into hiding with you." They lived hidden until they died. The duke searched for him but could not find him, and he set aside the land at Mianshang for him, saying, "Let this record my mistake, and honour a good man."')

st(t='寒食禁火', src='南朝梁·宗懔《荆楚岁时记》', page='荊楚歲時記', parts=[('去冬節一百五日', '大麥粥。'), ('《琴操》曰', '不得舉火。」')],
   ctx='寒食节。后一段是杜公瞻的注里引的《琴操》。杜公瞻也说，这是民间的传说，《左传》和《史记》里都没有介子推被火烧死的事。',
   bai='离冬至一百零五天，就会有大风大雨，这一天叫做寒食。人们三天不生火，做好麦芽糖和大麦粥来吃。\n《琴操》里说：“晋文公和介子绥一起逃亡在外，介子绥割下自己大腿上的肉给文公吃。文公回国做了国君，只有介子绥什么也没有得到。介子绥作了一首《龙蛇之歌》，就隐居起来了。文公派人去找他，他不肯出来，文公就放火烧他周围的树林，介子绥抱着树被烧死了。文公很哀痛，命令人们在五月五日这一天不许生火。”',
   notes=[('冬节', '冬至'), ('疾风甚雨', '大风大雨'), ('禁火', '不许生火'), ('饧', '麦芽糖'), ('介子绥', '就是介子推'), ('股', '大腿'), ('啖', '给……吃'), ('复国', '回国做了国君'), ('燔', '焚烧'), ('举火', '生火')],
   en='One hundred and five days after the winter solstice there comes wild wind and heavy rain, and this day is called Cold Food. For three days no fires are lit, and people make malt sugar and barley porridge. The Qincao says: "Duke Wen of Jin and Jie Zisui fled into exile together, and Zisui cut flesh from his own thigh to feed the duke. When the duke came back to rule, only Zisui got nothing. He made a song about a dragon and snakes and went away to hide. The duke looked for him, but he would not come out, so the duke set fire to the trees around him, and Zisui died holding on to a tree. The duke grieved and ordered that no fire be lit on the fifth day of the fifth month."')

st(t='屈原投江', src='《史记·屈原贾生列传》', page='史記/卷084', parts=[('屈原至於江濱', '溫蠖乎？」'), ('於是懷石', '以死。')],
   fixes=[('遂自（投）［沈］汨罗', '遂自沈汨罗')], fix='原文“（投）［沈］”是校勘的记号，表示“投”字应作“沈”。',
   ctx='端午节。屈原是楚国的大臣，被楚王放逐了。中间他写了一篇《怀沙》，这里没有收。',
   bai='屈原来到江边，披散着头发，在水边一边走一边吟诗。他脸色憔悴，身体枯瘦。一位打鱼的老人看见了，问他说：“您不是三闾大夫吗？为什么到了这个地步？”屈原说：“整个世界都浑浊，只有我是清白的；众人都醉了，只有我是清醒的，所以被放逐了。”\n老人说：“圣人不拘泥于事物，能够跟着世道变化。整个世界都浑浊，您为什么不随着它的水流，也扬起它的波浪呢？众人都醉了，您为什么不也吃点酒糟，喝点薄酒呢？为什么要怀着美玉一样的品德，让自己被放逐呢？”\n屈原说：“我听说，刚洗过头的人一定要弹去帽子上的灰尘，刚洗过澡的人一定要抖掉衣服上的尘土。谁愿意让自己清清白白的身子，沾上污浊的东西呢？我宁愿跳进长流的江水，葬身在江中的鱼肚子里，又怎么能让自己洁白的品德，蒙上世俗的污垢呢？”\n于是屈原抱着石头，自己沉入汨罗江死了。',
   notes=[('被发', '披散着头发，被同“披”'), ('行吟', '一边走一边吟诗'), ('泽畔', '水边'), ('憔悴', '脸色难看'), ('枯槁', '枯瘦'), ('渔父', '打鱼的老人'), ('三闾大夫', '屈原做过的官'), ('见放', '被放逐'), ('凝滞', '拘泥'), ('餔', '吃'), ('糟', '酒糟'), ('啜', '喝'), ('醨', '薄酒'), ('怀瑾握瑜', '怀里揣着美玉，比喻品德高洁'), ('沐', '洗头'), ('察察', '洁白'), ('汶汶', '污浊'), ('温蠖', '污垢'), ('怀石', '抱着石头'), ('汨罗', '江名')],
   en='Qu Yuan came to the riverbank with his hair loose, chanting poems as he walked by the water. His face was haggard and his body thin. A fisherman saw him and asked, "Aren\'t you the Lord of the Three Clans? How did you come to this?" Qu Yuan said, "The whole world is muddy and I alone am clean. Everyone is drunk and I alone am sober. That is why I was sent away." The fisherman said, "A wise man is not stuck on things; he moves with the world. If the world is muddy, why not go with its stream and ride its waves? If everyone is drunk, why not eat the dregs and drink the thin wine? Why hold on to your jade-like goodness and get yourself sent away?" Qu Yuan said, "I have heard that one who has just washed his hair brushes his hat, and one who has just bathed shakes out his clothes. Who would let a clean body take on the dirt of things? I would rather throw myself into the river and be buried in the bellies of the fish than let my whiteness be covered with the world\'s grime." Then, holding a stone, he drowned himself in the Miluo River.')

st(t='端午粽子', src='南朝梁·吴均《续齐谐记》', page='續齊諧記', a='屈原五月五日', b='遺風也。',
   ctx='端午节。',
   bai='屈原在五月五日投汨罗江死了，楚国人很哀痛，每到这一天，就用竹筒装上米，投到江里祭奠他。东汉建武年间，长沙有个叫区曲的人，忽然看见一个读书人，自称是“三闾大夫”。他对区曲说：“听说你们要祭祀我，这很好。可是往年你们送来的东西，常常被蛟龙偷走了。现在如果要给我送东西，就用楝树叶子塞住竹筒口，再用彩色丝线缠起来。这两样东西是蛟龙害怕的。”区曲照他的话去做了。现在五月五日包粽子，粽子上带着楝树叶子和五色丝线，就是这样传下来的风俗。',
   notes=[('贮', '装'), ('区曲', '人名'), ('士人', '读书人'), ('三闾大夫', '指屈原'), ('见祭', '祭祀我'), ('蛟龙', '传说中能发洪水的龙'), ('楝叶', '楝树的叶子'), ('惮', '害怕'), ('椶', '同“粽”'), ('遗风', '传下来的风俗')],
   en='Qu Yuan drowned himself in the Miluo River on the fifth day of the fifth month. The people of Chu mourned him, and on that day every year they filled bamboo tubes with rice and threw them into the water as an offering. In the Jianwu years of the Han, a man of Changsha named Ou Qu suddenly saw a gentleman who called himself the Lord of the Three Clans. He said to Ou Qu, "I hear you make offerings to me. That is good. But every year the dragons steal them. If you want to give me something now, stop the tube with chinaberry leaves and wind it with coloured silk. Dragons are afraid of these two things." Ou Qu did as he said. Today, when people make zongzi on the fifth day of the fifth month, with chinaberry leaves and five-coloured threads, this is the custom handed down.')

st(t='迢迢牵牛星', src='《古诗十九首》', page='迢迢牽牛星', a='迢迢牽牛星　', b='脈脈不得語',
   punct='迢迢牵牛星，皎皎河汉女。\n纤纤擢素手，札札弄机杼。\n终日不成章，泣涕零如雨。\n河汉清且浅，相去复几许？\n盈盈一水间，脉脉不得语。',
   ctx='七夕。这是一首汉代的诗，作者不详。原文没有标点，标点是加上的。',
   bai='遥远的牵牛星，明亮的织女星。织女伸出纤细白嫩的手，札札地摆弄着织布机。一整天也织不成一匹布，眼泪像下雨一样落下来。银河的水又清又浅，两颗星相隔又能有多远呢？可是隔着这一道清清的河水，他们只能含情相望，说不出话来。',
   notes=[('迢迢', '遥远的样子'), ('皎皎', '明亮的样子'), ('河汉女', '银河边的织女星'), ('擢', '伸出'), ('素手', '白嫩的手'), ('札札', '织布机的声音'), ('机杼', '织布机'), ('章', '布上的花纹，这里指织成的布'), ('零', '落下'), ('几许', '多少'), ('盈盈', '水清浅的样子'), ('脉脉', '含情相望的样子')],
   en='Far, far away is the Herd-boy Star; bright, bright is the Weaver Girl of the Milky Way. She lifts her slender white hands, and click, clack goes her loom. All day long she cannot finish a length of cloth, and her tears fall like rain. The River of Heaven is clear and shallow; how far apart can they be? Yet across that one clear stream of water, they can only gaze at each other and cannot speak.')

st(t='乘槎到天河', src='南朝梁·宗懔《荆楚岁时记》', page='荊楚歲時記', parts=[('七月七日，為牽牛', '聚會之夜。'), ('舊說天河與海通', '到天河時也。')],
   ctx='七夕。后一段是杜公瞻的注。',
   bai='七月七日，是牵牛和织女相会的夜晚。\n从前有一种说法，天上的银河和大海是相通的。近代有个住在海中小岛上的人，每年八月，都看见有一只木筏漂来漂去，从来不误期。这个人有一个奇特的想法，他在木筏上搭了一座高高的小阁楼，带上很多干粮，乘着木筏就出发了。过了十几个月，来到一个地方，那里好像有城墙，房屋十分整齐。远远望见宫里有个织布的女子，又看见一个男子牵着牛在水边饮水。牵牛的人吃惊地问他：“你是怎么到这里来的？”这个人说明了来意，又问：“这是什么地方？”牵牛的人回答说：“你回去到蜀郡，去问严君平就知道了。”他始终没有上岸，按时回来了。\n后来他到了蜀郡，去问严君平。严君平说：“某年某月，有一颗客星侵入了牵牛星宿。”算一算年月，正是这个人到达天河的时候。',
   notes=[('天河', '银河'), ('海渚', '海中的小岛'), ('浮槎', '漂浮的木筏'), ('不失期', '不误期'), ('飞阁', '高高的小阁楼'), ('赍', '带着'), ('城郭', '城墙'), ('严', '整齐'), ('渚次', '水边'), ('严君平', '汉代蜀郡一位会占卜的人'), ('客星', '突然出现的星'), ('犯', '侵入'), ('宿', '星宿')],
   en='The seventh night of the seventh month is the night when the Herd-boy and the Weaver Girl meet. There is an old saying that the River of Heaven joins the sea. Not long ago, a man living on an island in the sea saw a raft drifting by and back every eighth month, never missing its time. He had a bold idea. He built a little tall hut on the raft, took plenty of food, and set off on it. After more than ten months he came to a place with what looked like city walls and fine, orderly houses. In a palace far off he saw a woman weaving, and he saw a man leading an ox to drink at the water\'s edge. The ox-herd was startled and asked, "How did you get here?" The man told him, and asked, "Where is this?" The answer was, "Go home to Shu and ask Yan Junping; then you will know." He never went ashore, and came back on time. Later he went to Shu and asked Yan Junping, who said, "In such a year and such a month, a guest star crossed into the Herd-boy constellation." Counting the time, it was just when the man had reached the River of Heaven.')

st(t='嫦娥奔月', src='晋·干宝《搜神记·卷十四》', page='搜神記/第14卷', a='羿請無死', b='是為「蟾蠩」。',
   ctx='中秋节。《小古文》里的《嫦娥奔月》出自《淮南子》，这里是《搜神记》的说法，多了一段占卜。',
   bai='后羿向西王母求来了吃了就不会死的药，嫦娥把药偷走，靠它飞到了月亮上。临走之前，她请一个叫有黄的人替她占卜。有黄占卜以后说：“吉利。轻盈飞翔的女子，独自向西方去。遇到天色昏暗，不要害怕，不要惊慌。以后将会大大地兴旺。”嫦娥于是就把自己寄托在月亮上，这就是月亮里的“蟾蜍”。',
   notes=[('羿', '上古善于射箭的英雄'), ('西王母', '神话里的女神'), ('窃', '偷'), ('枚筮', '占卜'), ('占', '占卜'), ('翩翩', '轻快地飞的样子'), ('归妹', '出嫁的女子，这里指嫦娥'), ('晦芒', '昏暗'), ('毋', '不要'), ('昌', '兴旺'), ('托身', '寄身'), ('蟾蠩', '蟾蜍，癞蛤蟆')],
   en='Yi asked the Queen Mother of the West for the medicine that stops you dying. Chang\'e stole it and used it to fly to the moon. Before she went, she asked a man named Youhuang to tell her fortune. He said, "Good luck. The maiden flies lightly, going west alone. When the sky grows dark, do not be afraid, do not be alarmed. Later there will be great good fortune." So Chang\'e went to live in the moon, and she is the toad there.')

st(t='桓景登高', src='南朝梁·吴均《续齐谐记》', page='續齊諧記', a='汝南桓景', b='蓋始於此。',
   ctx='重阳节。',
   bai='汝南人桓景跟着费长房在外拜师学习，学了好多年。有一天，费长房对他说：“九月九日那天，你家里会有灾祸。你要赶快离开家，让家里人每人做一个红色的布袋，装上茱萸，系在胳膊上，登上高处，喝菊花酒，这场灾祸就可以免除。”桓景照他的话做了，全家人都登上了山。傍晚回到家，看见鸡、狗、牛、羊一下子都突然死了。费长房听说后说：“这些牲畜替你们受了灾。”现在人们九月九日登高喝酒，妇女带着装茱萸的袋子，大概就是从这里开始的。',
   notes=[('游学', '在外拜师学习'), ('累年', '好多年'), ('绛囊', '红色的袋子'), ('盛', '装'), ('茱萸', '一种有香气的植物'), ('系', '系在，绑在'), ('齐家', '全家'), ('暴死', '突然死去'), ('代', '代替')],
   en='Huan Jing of Runan studied for many years with the master Fei Changfang. One day Changfang told him, "On the ninth day of the ninth month, disaster will come to your house. Leave quickly. Have everyone in your family make a red bag, fill it with dogwood, and tie it on the arm. Climb up high and drink chrysanthemum wine, and the disaster can be avoided." Huan Jing did as he said, and the whole family climbed the mountain. When they came home in the evening, they found the chickens, dogs, oxen and sheep all suddenly dead. Changfang heard and said, "They took your place." People today climb high and drink wine on the ninth day, and women carry dogwood bags; this is probably how it began.')
