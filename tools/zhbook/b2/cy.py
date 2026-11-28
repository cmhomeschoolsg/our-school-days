# 成语故事 · story specs (see make.py)
OV2 = {
'曾参杀人': [('曾参', 'zēng shēn'), ('处费', 'chǔ bì'), ('费人', 'bì rén')],
'螳螂捕蝉': [('操弹', 'cāo dàn'), ('弹丸', 'dàn wán')],
'一鼓作气': [('曹刿', 'cáo guì'), ('刿曰', 'guì yuē'), ('何间', 'hé jiàn'), ('长勺', 'cháng sháo')],
'退避三舍': [('不谷', 'bù gǔ'), ('属櫜鞬', 'zhǔ gāo jiān'), ('辟君', 'bì jūn')],
'纸上谈兵': [('赵括', 'zhào kuò'), ('括母', 'kuò mǔ'), ('而括', 'ér kuò'), ('不将括', 'bú jiàng kuò'), ('必将之', 'bì jiàng zhī'), ('必括', 'bì kuò'), ('难，', 'nàn ，')],
'一饭千金': [('饭信', 'fàn xìn'), ('漂母', 'piǎo mǔ'), ('母漂', 'mǔ piǎo'), ('竟漂', 'jìng piǎo'), ('所从食', 'suǒ cóng sì')],
'鸡鸣狗盗': [('臧中', 'zàng zhōng'), ('封传', 'fēng zhuàn'), ('驰传', 'chí zhuàn'), ('发传', 'fā zhuàn'), ('为言', 'wèi yán'), ('为狗盗', 'wéi gǒu dào'), ('为鸡鸣', 'wéi jī míng'), ('夜为狗', 'yè wéi gǒu')],
'一鸣惊人': [('说之', 'shuì zhī'), ('沈湎', 'chén miǎn'), ('淳于髡', 'chún yú kūn'), ('不蜚', 'bù fēi'), ('令长', 'lìng zhǎng')],
'画龙点睛': [('见在', 'xiàn zài')],
'卧薪尝胆': [('句践', 'gōu jiàn'), ('女忘', 'rǔ wàng'), ('会稽', 'kuài jī')],
'五十步笑百步': [('不加少', 'bù jiā shǎo')],
'千金买骨': [('期年', 'jī nián'), ('反以', 'fǎn yǐ')],
'门庭若市': [('邹忌修', 'zōu jì xiū'), ('昳丽', 'yì lì'), ('朝服', 'zhāo fú'), ('间进', 'jiàn jìn'), ('期年', 'jī nián'), ('朝于齐', 'cháo yú qí'), ('入朝', 'rù cháo'), ('朝廷', 'cháo tíng')],
'负荆请罪': [('为赵将', 'wéi zhào jiàng'), ('为劳', 'wéi láo'), ('为之下', 'wéi zhī xià'), ('每朝', 'měi cháo'), ('将相', 'jiàng xiàng'), ('廉将军', 'lián jiāng jūn'), ('为此', 'wéi cǐ'), ('为刎', 'wéi wěn'), ('将军宽', 'jiāng jūn kuān')],
'三顾茅庐': [('先主屯', 'xiān zhǔ tún')],
'投笔从戎': [('笔研', 'bǐ yàn'), ('它志', 'tā zhì')],
'破釜沉舟': [('涉间', 'shè jiàn'), ('一以当十', 'yī yǐ dāng shí'), ('冠诸侯', 'guàn zhū hóu'), ('甑', 'zèng')],
}
TITLE_PY.update({'曾参杀人': 'zēng shēn shā rén', '一鼓作气': 'yì gǔ zuò qì', '一饭千金': 'yí fàn qiān jīn', '一鸣惊人': 'yì míng jīng rén',
                 '纸上谈兵': 'zhǐ shàng tán bīng', '卧薪尝胆': 'wò xīn cháng dǎn', '退避三舍': 'tuì bì sān shè'})
OVB.update({'螳螂捕蝉': [('弹弓', 'dàn gōng'), ('弹丸', 'dàn wán')], '卧薪尝胆': [('会稽', 'kuài jī')], '一鼓作气': [('曹刿', 'cáo guì')], '纸上谈兵': [('赵括', 'zhào kuò')]})

OV2.setdefault('望梅止渴', []).extend([('行役', 'xíng yì')])
OV2.setdefault('投笔从戎', []).extend([('供养', 'gōng yǎng')])
OV2.setdefault('指鹿为马', []).extend([('欲为乱', 'yù wéi luàn'), ('鹿为马', 'lù wéi mǎ'), ('阴中', 'yīn zhòng')])
OV2.setdefault('纸上谈兵', []).extend([('少时', 'shào shí')])
OV2.setdefault('曾参杀人', []).extend([('曾子', 'zēng zǐ')])
OV2.setdefault('退避三舍', []).extend([('三舍', 'sān shè')])
OV2.setdefault('千金买骨', []).extend([('以王为', 'yǐ wáng wéi')])
OV2.setdefault('破釜沉舟', []).extend([('庐舍', 'lú shè'), ('涉间', 'shè jiān'), ('诸将', 'zhū jiàng')])
OV2.setdefault('三人成虎', []).extend([('自为知', 'zì wéi zhī')])
OV2.setdefault('一鸣惊人', []).extend([('好为', 'hào wéi')])
OV2.setdefault('螳螂捕蝉', []).extend([('舍人', 'shè rén')])
OV2.setdefault('鸡鸣狗盗', []).extend([('更封传', 'gēng fēng zhuàn')])
OV2.setdefault('负荆请罪', []).extend([('拜为', 'bài wéi'), ('相如', 'xiàng rú'), ('与会', 'yǔ huì'), ('舍人', 'shè rén')])
OV2.setdefault('门庭若市', []).extend([('燕', 'yān')])

OVB.setdefault('一饭千金', []).extend([('重重', 'zhòng zhòng')])
OVB.setdefault('退避三舍', []).extend([('重耳', 'chóng ěr')])
OVB.setdefault('负荆请罪', []).extend([('相如', 'xiàng rú')])
OVB.setdefault('一鸣惊人', []).extend([('大为', 'dà wéi')])

st(t='五十步笑百步', src='《孟子·梁惠王上》', page='孟子/梁惠王上', a='梁惠王曰：「寡人之於國也', b='是亦走也。」',
   ctx='孟子接着对梁惠王说：大王如果明白这个道理，就不要指望自己的百姓比邻国多了。',
   bai='梁惠王说：“我治理国家，真是尽心尽力了。河内遇到灾荒，我就把那里的百姓迁到河东，把河东的粮食运到河内；河东遇到灾荒，也是这样做。看看邻国的政事，没有哪个国君像我这样用心的。可是邻国的百姓并不减少，我的百姓也不增多，这是为什么呢？”\n孟子回答说：“大王喜欢打仗，就让我拿打仗来作比方吧。战鼓咚咚地敲响，两军的刀枪已经碰在一起，有的士兵就丢下盔甲、拖着兵器逃跑。有的人跑了一百步才停下，有的人跑了五十步就停下。跑了五十步的人去笑话跑了一百步的人，您看怎么样？”\n梁惠王说：“不可以。他只不过没有跑到一百步罢了，这也是逃跑啊。”',
   notes=[('寡人', '君王对自己的称呼'), ('凶', '年成不好，闹灾荒'), ('粟', '粮食'), ('加', '更'), ('填然', '形容鼓声'), ('鼓之', '敲鼓进军'), ('兵刃既接', '刀枪已经碰在一起'), ('弃甲曳兵', '丢下盔甲，拖着兵器'), ('走', '逃跑'), ('直', '只是')],
   en='King Hui of Liang said, "I give my whole heart to my state. When there is famine on one side of the river, I move the people and the grain to help, and the same the other way. No neighbouring king takes such care. So why don\'t my people grow more, and theirs fewer?" Mencius said, "You love war, so let me use war. The drums roll, the weapons clash, and some soldiers throw down their armour and run. One runs a hundred paces and stops; another runs fifty paces and stops. What if the one who ran fifty laughs at the one who ran a hundred?" The king said, "He can\'t. He just didn\'t run a hundred paces. He ran away too."')

st(t='三人成虎', src='《战国策·魏策二》', page='戰國策 (士禮居叢書本)/魏/二', a='龐蔥與太子質於邯鄲，謂', b='果不得見。',
   bai='庞葱要陪太子到邯郸去做人质，他对魏王说：“现在如果有一个人说街市上有老虎，大王相信吗？”魏王说：“不信。”“如果有两个人说街市上有老虎，大王相信吗？”魏王说：“我就有些怀疑了。”“如果有三个人说街市上有老虎，大王相信吗？”魏王说：“我就相信了。”\n庞葱说：“街市上没有老虎，这是很明白的事，可是三个人都这样说，就好像真有了老虎。现在邯郸离大梁，比街市离这里远得多，背后说我坏话的人也会超过三个。希望大王仔细明察。”魏王说：“我自己心里有数。”\n于是庞葱告辞出发了，可是说他坏话的话却先传到了魏王耳朵里。后来太子做完人质回国，庞葱果然再也没能见到魏王。',
   notes=[('质', '做人质'), ('市', '集市，街市'), ('明', '明白，清楚'), ('去', '离'), ('大梁', '魏国的都城'), ('议', '议论，说坏话'), ('察', '明察'), ('谗言', '说别人坏话的话'), ('罢质', '结束做人质的日子')],
   en='Pang Cong was going with the crown prince to be a hostage in Handan. He asked the King of Wei, "If one man said there was a tiger in the market, would you believe him?" "No." "If two men said so?" "I would begin to wonder." "If three men said so?" "Then I would believe it." Pang Cong said, "Plainly there is no tiger in the market, yet when three people say so, there is one. Handan is much farther from here than the market, and more than three people will speak against me. Please judge carefully." The king said, "I can judge for myself." Pang Cong left, but the talk against him reached the king before he did. When the prince\'s time as a hostage was over, Pang Cong was never allowed to see the king again.')

st(t='曾参杀人', src='《战国策·秦策二》', page='戰國策 (士禮居叢書本)/秦/二', a='昔者曾子處費', b='投杼踰牆而走。',
   ctx='秦国的大将甘茂要去攻打宜阳，怕秦王听信别人的话怀疑他，就给秦王讲了这个故事。',
   bai='从前曾子住在费地。费地有个和曾子同名同姓的人杀了人。有人跑去告诉曾子的母亲说：“曾参杀了人！”曾子的母亲说：“我的儿子不会杀人。”她照旧安安稳稳地织布。\n过了一会儿，又有人来说：“曾参杀了人！”他的母亲还是照旧织布。又过了一会儿，第三个人又来告诉她说：“曾参杀了人！”曾子的母亲害怕了，扔下梭子，翻过墙逃走了。',
   notes=[('处', '住'), ('名族', '名字和姓氏'), ('自若', '和原来一样'), ('有顷', '过了一会儿'), ('顷之', '不久'), ('杼', '织布用的梭子'), ('走', '逃跑')],
   en='Long ago, when Zengzi lived in Fei, a man there with the very same name killed someone. A person ran to Zengzi\'s mother and said, "Zeng Shen has killed a man!" She said, "My son would not kill anyone," and went on weaving. A little later someone else came and said, "Zeng Shen has killed a man!" She still went on weaving. Soon a third person came and told her, "Zeng Shen has killed a man!" Then his mother grew afraid. She threw down her shuttle, climbed over the wall and ran away.')

st(t='千金买骨', src='《战国策·燕策一》', page='戰國策 (士禮居叢書本)/燕/一', a='臣聞古之君人', b='至者三。',
   ctx='燕昭王想招纳天下的贤士，郭隗给他讲了这个故事。',
   bai='我听说古时候有一位国君，愿意拿一千金去买千里马，可是过了三年也没有买到。宫里一个管清扫杂事的小臣对国君说：“请让我去找。”国君就派他去了。\n过了三个月，他找到了一匹千里马，可是马已经死了。他花五百金买下了马的头，回来向国君复命。国君大怒，说：“我要的是活马，死马有什么用？还白白扔掉了五百金！”小臣回答说：“死马尚且肯花五百金去买，何况活马呢？天下人一定会认为大王是真心买马的，千里马马上就会来了。”\n于是不到一年，送来的千里马就有三匹。',
   notes=[('君人', '做国君的人'), ('千金', '一千斤金子，形容很多钱'), ('涓人', '宫里管清扫杂事的小臣'), ('首', '头'), ('反', '同“返”，回来'), ('安事', '哪里用得着'), ('捐', '丢掉，白白花掉'), ('且', '尚且'), ('市', '买'), ('期年', '一整年')],
   en='"I have heard that long ago a king offered a thousand pieces of gold for a horse that could run a thousand li, but after three years he still had none. A palace servant said, \'Let me look for one.\' In three months he found such a horse, but it was already dead. He bought its head for five hundred pieces of gold and brought it back. The king was furious: \'I wanted a living horse! What use is a dead one? And you threw away five hundred gold!\' The servant said, \'If you will pay five hundred for a dead horse, think what you will pay for a living one. Everyone will know you are serious about buying horses. They will come.\' Within a year, three thousand-li horses were brought to him."')

st(t='门庭若市', src='《战国策·齐策一》', page='戰國策 (士禮居叢書本)/齊/一', a='鄒忌脩八尺有餘，', b='戰勝於朝廷。',
   bai='邹忌身高八尺多，容貌光彩美丽。一天早晨，他穿戴好衣帽，照着镜子，问他的妻子：“我和城北的徐公比，谁更美？”他的妻子说：“您美极了，徐公哪里比得上您呢！”城北的徐公，是齐国有名的美男子。邹忌不相信自己比徐公美，又去问他的妾：“我和徐公比，谁更美？”妾说：“徐公哪里比得上您呢！”第二天，有客人从外面来，邹忌和他坐着谈话，问客人说：“我和徐公谁更美？”客人说：“徐公不如您美。”\n又过了一天，徐公来了。邹忌仔细地看他，自己觉得比不上；再照着镜子看看自己，更觉得差得远了。晚上他躺在床上想：“我的妻子说我美，是偏爱我；我的妾说我美，是怕我；客人说我美，是想求我办事。”\n于是邹忌上朝去见齐威王，说：“我知道自己确实不如徐公美。可是我的妻子偏爱我，我的妾怕我，我的客人想求我，都说我比徐公美。现在齐国的土地方圆千里，有一百二十座城，宫里的妃子和身边的人，没有不偏爱大王的；朝廷里的大臣，没有不怕大王的；全国的人，没有不想求大王的。这样看来，大王受的蒙蔽太厉害了！”威王说：“说得好。”就下了一道命令：“所有的大臣、官吏和百姓，能当面指出我的过错的，得上等奖赏；写信来劝我的，得中等奖赏；能在大庭广众之中议论我的过错，让我听到的，得下等奖赏。”\n命令刚下的时候，大臣们都来进谏，宫门口和院子里人多得像集市一样。几个月以后，还不时有人来进谏。一年以后，就是想提意见，也没有什么可说的了。燕、赵、韩、魏这些国家听说了，都来朝见齐王。这就是所说的在朝廷上战胜别的国家。',
   notes=[('修', '长，这里指身高'), ('昳丽', '光彩美丽'), ('朝服衣冠', '早晨穿戴好衣帽'), ('窥镜', '照镜子'), ('孰与', '和……比，哪一个'), ('妾', '旧时男子在妻子以外娶的女子'), ('旦日', '第二天'), ('孰视', '仔细地看'), ('私', '偏爱'), ('蔽', '受蒙蔽'), ('面刺', '当面指出'), ('谤议', '公开议论'), ('门庭若市', '门口和院子里像集市一样热闹'), ('间进', '偶尔进谏'), ('期年', '满一年')],
   en='Zou Ji was over eight feet tall and very handsome. One morning, dressed and looking in the mirror, he asked his wife, "Who is more handsome, Lord Xu of the north city or I?" She said, "You are! How could Lord Xu compare?" Lord Xu was the most handsome man in Qi, and Zou Ji did not quite believe her, so he asked his second wife, who said the same. The next day a guest came, and Zou Ji asked him too. "Lord Xu is not as handsome as you." The day after, Lord Xu himself came. Zou Ji looked at him closely and knew he was not as handsome; in the mirror he saw he was far behind. That night he thought: "My wife praises me because she loves me, my second wife because she fears me, my guest because he wants something from me." He went to court and told King Wei all this, and said, "Qi is a thousand li across, with a hundred and twenty cities. Your ladies all love you, your ministers all fear you, and everyone in the land wants something from you. You must be badly deceived!" The king said, "Good," and gave an order: anyone who told him his faults to his face would get the highest reward; anyone who wrote to him, the middle reward; anyone who spoke of his faults in public where he could hear, the lowest reward. At first so many people came that his gate and courtyard were as busy as a market. After some months, people still came now and then. After a year, there was nothing left to say. The states of Yan, Zhao, Han and Wei heard of it and came to pay their respects to Qi. This is what is called winning a war in the court.')

st(t='螳螂捕蝉', src='《说苑·正谏》', page='說苑/卷09', a='吳王欲伐荊', b='乃罷其兵。',
   bai='吴王想去攻打楚国，告诉身边的人说：“谁敢来劝阻，就处死！”有一个年轻的侍从，想劝又不敢，就怀里揣着弹丸，手里拿着弹弓，到后花园里转来转去，露水打湿了他的衣服，这样一连三个早晨。\n吴王说：“你来这里，何苦把衣服弄得这么湿呢？”他回答说：“园子里有一棵树，树上有一只蝉。蝉停在高处，一边悲凉地鸣叫，一边喝着露水，却不知道螳螂就在它身后！螳螂弯着身子贴着树枝，想去捉蝉，却不知道黄雀就在它旁边！黄雀伸长脖子，想去啄螳螂，却不知道弹丸就在它下面！这三个都只想得到眼前的好处，却不顾身后的祸患。”\n吴王说：“说得好啊！”于是停止了出兵。',
   notes=[('荆', '楚国'), ('谏', '劝告君王'), ('舍人', '侍从'), ('少孺子', '年轻人'), ('丸', '弹丸'), ('操', '拿着'), ('弹', '弹弓'), ('旦', '早晨'), ('委身曲附', '弯着身子贴在树枝上'), ('傍', '旁边'), ('延颈', '伸长脖子'), ('患', '祸患'), ('罢', '停止')],
   en='The King of Wu wanted to attack Chu and said, "Anyone who argues against it will die!" A young attendant wanted to speak but did not dare. So he took his pellets and his catapult and walked about in the back garden, and the dew soaked his clothes. He did this three mornings running. The king asked, "Why do you get your clothes so wet?" He said, "In the garden there is a tree, and in it a cicada, singing high up and drinking the dew. It does not know a mantis is behind it. The mantis, bent along the branch, wants to catch the cicada, and does not know a sparrow is beside it. The sparrow stretches its neck to peck the mantis, and does not know my pellet is below it. All three want what is in front of them and forget the danger behind." The king said, "Well said!" and called off his army.')

st(t='一鼓作气', src='《左传·庄公十年》', page='春秋左氏傳/莊公', a='十年春，齊師伐我', b='故逐之。',
   fixes=[('故逐之。', '故逐之。’')], fix='末尾的引号是补上的。',
   bai='鲁庄公十年的春天，齐国的军队来攻打我们鲁国。庄公准备迎战，曹刿请求进见。他的同乡说：“那些吃肉的大官自会谋划这件事，你又何必去参与呢？”曹刿说：“吃肉的大官见识浅薄，不能深谋远虑。”于是进宫去见庄公。他问庄公凭什么去打仗。庄公说：“衣服、食物这些养生的东西，我不敢独自享用，一定分给别人。”曹刿回答说：“这种小恩小惠不能遍及所有的人，百姓不会跟从您的。”庄公说：“祭祀用的牛羊、玉器和丝绸，我从不敢虚报，一定对神说实话。”曹刿回答说：“这种小小的诚实不能让神信服，神是不会保佑的。”庄公说：“大大小小的案子，我虽然不能件件查清，但一定按照实情去处理。”曹刿回答说：“这是尽心为百姓做事，可以凭这一点打一仗。打仗的时候，请让我跟您去。”\n庄公和他坐在同一辆战车上，在长勺和齐军交战。庄公要击鼓进军，曹刿说：“还不行。”齐军敲了三次鼓以后，曹刿说：“可以了。”齐军大败。庄公要驱车追赶，曹刿说：“还不行。”他下车看了看齐军车轮留下的痕迹，又登上车前的横木远望齐军，说：“可以了。”于是追击齐军。\n打了胜仗以后，庄公问他这样做的缘故。曹刿回答说：“打仗靠的是勇气。第一次击鼓，士兵的勇气振作起来；第二次击鼓，勇气就减弱了；第三次击鼓，勇气就用完了。他们的勇气用完了，我们的勇气正旺盛，所以能打败他们。可是大国的情况难以推测，我怕他们有埋伏。我看见他们的车轮痕迹乱了，望见他们的旗子倒下了，所以才去追赶他们。”',
   notes=[('伐', '攻打'), ('肉食者', '吃肉的人，指做大官的'), ('间', '参与'), ('鄙', '见识浅薄'), ('专', '独自享用'), ('牺牲', '祭祀用的牛、羊、猪'), ('孚', '使人信服'), ('狱', '案件'), ('情', '实情'), ('鼓之', '击鼓进军'), ('败绩', '大败'), ('辙', '车轮压出的痕迹'), ('轼', '车前的横木'), ('作', '振作'), ('竭', '用完'), ('盈', '充满，旺盛'), ('靡', '倒下')],
   en='In the spring of the tenth year, the army of Qi attacked Lu. Before the battle, a man named Cao Gui asked to see Duke Zhuang. His neighbours said, "Leave it to the great men who eat meat." He said, "The meat-eaters cannot see far," and went in. He asked the duke what he was relying on. The duke said he shared his food and clothes with others. "That small kindness does not reach everyone," said Cao Gui. The duke said he was always truthful with the gods in his offerings. "That small honesty will not win the gods." The duke said he judged every case by the real facts, as far as he could. "That is true care for the people. With that you can fight. Let me come with you." They rode in one chariot to battle at Changshao. The duke wanted to beat the drum to attack. "Not yet," said Cao Gui. Only after Qi\'s drums had sounded three times did he say, "Now." Qi\'s army was routed. The duke wanted to chase them. "Not yet." Cao Gui got down to look at their wheel tracks, then stood on the front rail of the chariot to look after them. "Now." So they chased Qi away. Afterwards the duke asked why. Cao Gui said, "Battle is courage. The first drum rouses it, the second weakens it, the third uses it up. Theirs was used up while ours was full, so we won. But a great state is hard to read, and I feared an ambush. When I saw their tracks were tangled and their flags had fallen, I knew we could chase them."')

st(t='退避三舍', src='《左传·僖公二十三年》', page='春秋左氏傳/僖公', a='及楚，楚子饗之', b='以與君周旋。」',
   ctx='晋国的公子重耳在外逃亡，来到了楚国。后来他回国做了国君，就是晋文公。',
   bai='重耳到了楚国，楚王设宴招待他，说：“公子如果回到晋国，拿什么来报答我呢？”重耳回答说：“美女、宝玉和丝绸，您都有了；鸟羽、兽毛、象牙和皮革，都是您的土地上出产的。那些流传到晋国的，不过是您剩下的东西，我拿什么来报答您呢？”楚王说：“即使这样，你总得用点什么来报答我吧？”\n重耳回答说：“如果托您的福，我能回到晋国，将来晋国和楚国打起仗来，在中原相遇，我就让军队后退九十里避开您。如果这样还得不到您的谅解，那我就只好左手拿着马鞭和弓，右边挂着箭袋和弓套，和您较量一番了。”',
   notes=[('楚子', '楚王'), ('飨', '设酒宴招待'), ('反', '同“返”'), ('不谷', '诸侯对自己的谦称'), ('子女', '美女'), ('玉帛', '宝玉和丝绸'), ('齿革', '象牙和皮革'), ('波及', '流传到'), ('灵', '福气'), ('治兵', '交战'), ('辟', '同“避”'), ('舍', '古时行军三十里为一舍'), ('鞭弭', '马鞭和弓'), ('属', '挂着'), ('櫜鞬', '装箭和弓的袋子'), ('周旋', '较量')],
   en='Prince Chong\'er of Jin, living in exile, came to Chu. The King of Chu gave him a feast and asked, "If you go back to Jin one day, how will you repay me?" Chong\'er said, "Fine ladies, jade and silk you have already. Feathers, furs, ivory and hides all come from your own land. What reaches Jin is only what you have left over. How could I repay you?" The king said, "Even so, how will you repay me?" Chong\'er said, "If by your blessing I return to Jin, and one day our two armies meet on the central plain, I will pull my army back three days\' march to keep out of your way. If you still will not let me go, then with whip and bow in my left hand and quiver at my right side, I will meet you in battle."')

st(t='指鹿为马', src='《史记·秦始皇本纪》', page='史記/卷006', a='趙高欲為亂', b='以法。',
   fixes=[('或言鹿（者）', '或言鹿')], fix='原文“鹿（者）”的“者”字，校勘者认为是多出来的，这里删去。',
   ctx='秦始皇死后，他的儿子做了皇帝，就是秦二世。丞相赵高掌握了大权。',
   bai='赵高想要作乱，怕大臣们不服从他，就先设法试探一下。他牵来一头鹿献给秦二世，说：“这是一匹马。”二世笑着说：“丞相弄错了吧？把鹿说成是马。”二世问身边的大臣，大臣们有的不作声，有的说是马，来讨好顺从赵高，也有的说是鹿。赵高就在暗中给那些说是鹿的人安上罪名，用法律陷害他们。',
   notes=[('为乱', '作乱，夺权'), ('设验', '设法试探'), ('二世', '秦二世皇帝'), ('邪', '吗'), ('阿顺', '讨好顺从'), ('阴', '暗中'), ('中', '陷害'), ('以法', '用法律的罪名')],
   en='Zhao Gao wanted to seize power, but feared the ministers would not obey him, so first he set a test. He brought a deer to the Second Emperor and said, "Here is a horse." The emperor laughed: "Surely the chancellor is mistaken, calling a deer a horse." He asked the officials around him. Some kept quiet; some said "a horse," to please Zhao Gao; some said "a deer." Zhao Gao secretly had everyone who said "deer" punished under the law.')

st(t='破釜沉舟', src='《史记·项羽本纪》', page='史記/卷007', a='項羽乃悉引兵渡河', b='人人惴恐。',
   fixes=[('涉闲', '涉间')], fix='秦将涉间的名字，原文写作“涉閒”，这里写作“涉间”。',
   ctx='秦朝末年，秦军包围了赵国的巨鹿。项羽带领楚军前去救援。',
   bai='项羽于是带领全部军队渡过了河。过河以后，他把船全都凿沉，把锅和蒸饭的甑都打破，把营房烧掉，只带三天的口粮，向士兵表示一定要拼死作战，没有一个人有回去的念头。\n军队一到，就包围了秦将王离，和秦军交战，打了九仗，截断了秦军运粮的通道，大败秦军，杀了秦将苏角，俘虏了王离。秦将涉间不肯投降楚军，自焚而死。\n这时候，楚军在各国军队中最为勇猛。各国来救巨鹿的军队有十几座营垒，却没有一个敢出兵。等到楚军攻打秦军，各国的将领都站在营垒上观看。楚军的战士没有一个不是以一当十，喊杀声惊天动地，各国的军队没有一个人不害怕的。',
   notes=[('悉', '全部'), ('釜', '锅'), ('甑', '古代蒸饭用的瓦器'), ('庐舍', '营房'), ('还心', '回去的念头'), ('甬道', '两旁有墙的运粮通道'), ('虏', '俘虏'), ('冠', '位居第一'), ('壁', '营垒'), ('纵兵', '出兵'), ('一以当十', '一个人抵挡十个人'), ('惴恐', '害怕')],
   en='Xiang Yu led his whole army across the river. Then he sank all the boats, smashed the cooking pots, burned the camp huts, and gave each man only three days\' food, to show the soldiers that they must fight to the death, with no thought of going back. When they arrived they surrounded the Qin general Wang Li, fought nine battles, cut the Qin supply road, and won a great victory, killing Su Jiao and capturing Wang Li. Another Qin general, She Jian, would not surrender to Chu and burned himself to death. The armies of the other states that had come to help sat in more than ten camps and dared not move. When Chu attacked Qin, their generals only watched from their walls. Every Chu soldier fought like ten men, and their battle cries shook the sky. Every man in the other armies trembled.')

st(t='负荆请罪', src='《史记·廉颇蔺相如列传》', page='史記/卷081', a='既罷歸國', b='刎頸之交。',
   ctx='蔺相如陪赵王到渑池和秦王相会，不让赵国受辱，立了大功。',
   bai='渑池会结束回国以后，赵王因为蔺相如功劳大，封他做上卿，地位在廉颇之上。廉颇说：“我是赵国的大将，有攻城打仗的大功劳，而蔺相如只不过靠一张嘴立了功，地位却在我之上。况且相如本来是个出身低贱的人，我感到羞耻，不甘心在他之下。”他扬言说：“我见了相如，一定要羞辱他。”相如听说了，就不肯和他见面。相如每到上朝的时候，常常推说有病，不愿意和廉颇争位次的先后。过了些日子，相如出门，远远看见廉颇，就掉转车子躲开了。\n于是相如的门客们一起来劝他说：“我们离开亲人来侍奉您，只是因为仰慕您高尚的品德。现在您和廉颇地位相同，廉颇说了难听的话，您却害怕他、躲着他，怕得太过分了。就是普通人也会觉得羞耻，何况是将相呢！我们没有出息，请让我们告辞吧。”蔺相如坚决地挽留他们，说：“你们看廉将军和秦王比，哪一个厉害？”门客说：“廉将军比不上秦王。”相如说：“凭着秦王那样的威势，我还敢在朝廷上呵斥他，羞辱他的大臣。我虽然无能，难道偏偏怕廉将军吗？我是想到，强大的秦国之所以不敢出兵攻打赵国，只是因为有我们两个人在。现在如果两只老虎相斗，势必不能都活下来。我之所以这样做，是把国家的急难放在前面，把个人的私怨放在后面啊。”\n廉颇听说了这些话，就脱去上衣，露出肩背，背着荆条，由门客带着来到蔺相如家门前请罪，说：“我这个粗陋卑贱的人，不知道将军宽容我到这样的地步啊！”两人终于和好，成了可以同生共死的朋友。',
   notes=[('上卿', '最高一级的大臣'), ('右', '古人以右为尊，这里指地位高'), ('口舌', '说话，指出使时的功劳'), ('素', '向来'), ('宣言', '扬言'), ('争列', '争位次的高低'), ('引车避匿', '掉转车子躲起来'), ('舍人', '门客'), ('不肖', '没有出息'), ('孰与', '和……比，哪一个'), ('驽', '劣马，比喻无能'), ('加兵', '出兵攻打'), ('私雠', '私人的怨仇'), ('肉袒', '脱去上衣，露出肩背'), ('负荆', '背着荆条，表示请对方责打'), ('刎颈之交', '可以同生共死的朋友')],
   en='When they came home, Lin Xiangru was made a chief minister, ranked above the general Lian Po. Lian Po said, "I am Zhao\'s general and have taken cities and won battles. Lin Xiangru has only used his tongue, yet he is placed above me, and he was once a nobody. I am ashamed to be below him. When I see him, I will humiliate him." Hearing this, Lin Xiangru kept away from him. At court he often said he was ill so as not to quarrel over rank, and once, seeing Lian Po on the road, he turned his carriage aside to hide. His followers said, "We left our families to serve you because we admired you. Now you are as afraid of Lian Po as can be. Even common men would be ashamed. Let us go." Lin Xiangru stopped them and asked, "Who is more fearsome, General Lian or the King of Qin?" "The King of Qin." "I shouted at the King of Qin in his own court and shamed his ministers. Weak as I am, why would I fear General Lian? But I think: mighty Qin does not attack Zhao only because the two of us are here. If two tigers fight, one will not live. I put our country\'s need first and my own quarrel second." When Lian Po heard this, he bared his back, carried a bundle of thorny sticks, and came with friends to Lin Xiangru\'s gate to beg forgiveness: "I am a rough, lowly man. I never knew how generous you were to me." In the end they became friends who would die for each other.')

st(t='纸上谈兵', src='《史记·廉颇蔺相如列传》', page='史記/卷081', a='趙括自少時學兵法', b='必括也。」',
   ctx='赵括是赵国名将赵奢的儿子。后来赵王让赵括代替廉颇领兵，赵军在长平被秦军打得大败，赵括也被射死了。',
   bai='赵括从小学习兵法，谈论起用兵打仗的事来，认为天下没有人能比得上他。他曾经和父亲赵奢谈论兵事，赵奢也难不倒他，可是赵奢并不说他好。赵括的母亲问赵奢这是什么缘故，赵奢说：“打仗是关系生死的事，可是赵括把它说得很容易。如果赵国不让赵括做大将，也就罢了；如果一定要让他做大将，使赵军失败的一定是赵括。”',
   notes=[('兵法', '用兵打仗的方法'), ('当', '抵挡，比得上'), ('难', '难倒'), ('不谓善', '不说他好'), ('死地', '关系生死的事'), ('易言', '说得很轻易'), ('将', '让……做大将')],
   en='From boyhood Zhao Kuo studied the art of war and talked about battles, and he thought no one in the world could match him. Once he argued about war with his father, the general Zhao She, and his father could not beat him, yet would not say he was good. His mother asked why. Zhao She said, "War is a matter of life and death, and Kuo talks about it as if it were easy. If Zhao never makes him a general, well and good. But if it does, he will be the one who destroys Zhao\'s army."')

st(t='一饭千金', src='《史记·淮阴侯列传》', page='史記/卷092', parts=[('信釣於城下', '豈望報乎！』'), ('信至國，召', '賜千金。')],
   ctx='后来，韩信被封为楚王。',
   bai='韩信在城下钓鱼，有几位老大娘在河边漂洗丝絮。其中一位大娘看见韩信饿了，就拿饭给他吃，一直到漂洗完毕，几十天都是这样。韩信很高兴，对这位大娘说：“我将来一定要重重地报答您。”大娘生气地说：“男子汉大丈夫，不能养活自己，我是可怜你这位公子，才给你饭吃，难道是希望你报答吗！”\n后来韩信回到自己的封国，召见当年给他饭吃的那位漂洗丝絮的大娘，赏给她一千金。',
   notes=[('诸母', '几位老大娘'), ('漂', '在水里漂洗丝絮'), ('饭', '给……饭吃'), ('竟', '直到……完毕'), ('重报', '重重地报答'), ('王孙', '公子，对年轻人的尊称'), ('进食', '送饭'), ('国', '封国'), ('所从食', '曾经给他饭吃的')],
   en='Han Xin was fishing below the city wall, where some old women were washing silk floss in the river. One of them saw he was hungry and gave him food, every day for the several dozen days of the washing. Han Xin was delighted and said, "One day I will repay you well." She said angrily, "A grown man who can\'t feed himself! I fed you because I felt sorry for you, young sir. Do you think I wanted a reward?" Later, when Han Xin came to his own kingdom, he sent for the old washerwoman who had fed him and gave her a thousand pieces of gold.')

st(t='鸡鸣狗盗', src='《史记·孟尝君列传》', page='史記/卷075', a='孟嘗君使人抵', b='遂發傳出。',
   ctx='齐国的孟尝君到了秦国，被秦昭王扣留了。',
   bai='孟尝君派人去求秦昭王宠爱的妃子，请她帮忙解救。那位妃子说：“我想要您那件白狐皮袍子。”这时孟尝君只有一件白狐皮袍子，价值千金，天下没有第二件，来到秦国时已经献给了昭王，再也没有别的袍子了。孟尝君为这件事发愁，问遍了门客，没有人能想出办法。坐在最末位的一个门客，会像狗一样钻进去偷东西，他说：“我能拿到白狐皮袍子。”于是他夜里装成狗，钻进秦宫的库房，把献上的那件白狐皮袍子偷了出来，拿去献给昭王的宠妃。宠妃替孟尝君向昭王说情，昭王就放了孟尝君。\n孟尝君一出来，就赶快骑马离开，改换了出关用的凭证，改了姓名，想混出关去。半夜里，他到了函谷关。秦昭王后悔放走了孟尝君，派人去找，他已经走了，就马上派人乘驿站的车马追赶。孟尝君到了函谷关，关上的规矩是鸡叫了才放客人出关。孟尝君怕追兵赶到，门客中坐在末位的另一个人会学鸡叫，他一叫，附近的鸡都跟着叫了起来，于是孟尝君拿出凭证，出了关。',
   notes=[('抵', '到……那里去'), ('幸姬', '受宠爱的妃子'), ('求解', '请求解救'), ('狐白裘', '用狐狸腋下的白毛做成的皮袍'), ('直', '同“值”'), ('患', '担忧'), ('下坐', '末位的座位'), ('狗盗', '像狗一样钻进去偷东西'), ('臧', '同“藏”，库房'), ('释', '放'), ('封传', '出关用的凭证'), ('驰传', '乘驿站的车马'), ('关法', '关口的规矩')],
   en='Lord Mengchang, held prisoner in Qin, sent someone to ask King Zhao\'s favourite lady to help free him. She said, "I want your white fox-fur coat." He had only one such coat, worth a thousand gold and the only one in the world, and he had already given it to the king. He was worried and asked all his followers, but none had an answer. The man in the lowest seat, who could steal like a dog, said, "I can get it." That night he crept like a dog into the palace storehouse, took the coat, and it was given to the lady. She spoke to the king, and he let Lord Mengchang go. Lord Mengchang rode off at once, changed his travel papers and his name, and reached the Hangu Pass at midnight. The king was sorry he had let him go and sent riders after him. The rule at the pass was that travellers could leave only when the cocks crowed. Lord Mengchang feared he would be caught. Another man in a low seat could crow like a cock. He crowed, all the cocks crowed with him, and they showed their papers and passed through.')

st(t='一鸣惊人', src='《史记·滑稽列传》', page='史記/卷126', a='齊威王之時喜隱', b='威行三十六年。',
   bai='齐威王的时候，他喜欢听隐语，喜欢彻夜饮酒作乐，沉迷其中，不理国事，把政事都交给大臣们去管。各级官吏都荒废了职守，各国诸侯一起来侵犯，国家眼看就要灭亡，危险就在早晚之间，身边的人却没有一个敢去劝他。\n淳于髡就用隐语去劝他说：“国都里有一只大鸟，停在大王的院子里，三年不飞也不叫，大王知道这是一只什么鸟吗？”威王说：“这只鸟不飞就罢了，一飞就冲上云天；不叫就罢了，一叫就让人吃惊。”\n于是威王召集各县的长官七十二人来朝见，奖赏了一个，杀了一个，又出兵迎战。各国诸侯都大为震惊，把侵占齐国的土地都还了回来。从此齐国的威势维持了三十六年。',
   notes=[('隐', '隐语，像谜语一样的话'), ('淫乐', '过度地玩乐'), ('沈湎', '沉迷'), ('委政', '把政事交给别人'), ('并侵', '一起来侵犯'), ('旦暮', '早晚之间，形容很快'), ('说', '劝说'), ('蜚', '同“飞”'), ('已', '罢了'), ('县令长', '各县的长官'), ('振惊', '震惊')],
   en='King Wei of Qi loved riddles and loved to feast and drink all night. He gave no thought to ruling and left everything to his ministers. The officials let things fall apart, the other states invaded together, and Qi was close to ruin, but no one around him dared to warn him. Chunyu Kun gave him a riddle: "There is a great bird in the kingdom, perched in the king\'s courtyard. For three years it has neither flown nor sung. What bird is this?" The king said, "If this bird does not fly, so be it; but when it flies, it will soar to the sky. If it does not sing, so be it; but when it sings, it will astonish everyone." Then he called in all seventy-two county heads, rewarded one, put one to death, and marched out with his army. The other states were shaken and gave back the land they had taken. For thirty-six years Qi was feared.')

st(t='投笔从戎', src='《后汉书·班超传》', page='後漢書/卷47', a='家貧，常爲官傭書', b='研閒乎？」',
   ctx='班超是东汉人。',
   bai='班超家里很穷，常常替官府抄写文书，挣钱来养家。时间长了，他觉得很辛苦，有一次停下手中的活，把笔一扔，叹气说：“大丈夫就算没有别的雄心谋略，也应当像傅介子、张骞那样，到遥远的外国去立功，求得封侯，怎么能长久地守着笔和砚台过日子呢？”',
   notes=[('佣书', '受雇替人抄书'), ('供养', '奉养家人'), ('辍业', '停下手中的工作'), ('志略', '志向和谋略'), ('效', '效法'), ('异域', '外国，远方'), ('封侯', '被封为侯'), ('笔研', '笔和砚台，研同“砚”')],
   en='Ban Chao\'s family was poor, and he earned a living copying documents for the government. After a long time of this hard work, he once stopped, threw down his brush and sighed: "A real man, even with no other great plans, should do as Fu Jiezi and Zhang Qian did, winning glory in distant lands and being made a lord. How can I spend my life over brush and inkstone?"')

st(t='画龙点睛', src='唐·张彦远《历代名画记·卷七》', page='歷代名畫記/卷第七', a='金陵安樂寺', b='見在。',
   ctx='这是南朝梁代画家张僧繇的故事。他常常奉梁武帝的命令给佛寺画画。',
   bai='他在金陵的安乐寺画了四条白龙，却不给龙画上眼睛，常常说：“画上眼睛，龙就会飞走。”人们认为他说的是荒唐话，一再请他画上。一会儿，雷电击破了墙壁，点上眼睛的两条龙乘着云，腾空飞上了天。那两条没有点眼睛的龙，现在还在墙上。',
   notes=[('金陵', '今天的南京'), ('每', '常常'), ('妄诞', '荒唐，不可信'), ('固请', '一再请求'), ('须臾', '一会儿'), ('见在', '现在还在，见同“现”')],
   en='At the Anle Temple in Jinling he painted four white dragons but left out their eyes. He used to say, "If I paint in the eyes, they will fly away." People thought this was nonsense and kept begging him to do it. In a moment, thunder and lightning broke the wall, and the two dragons that had been given eyes rode the clouds up into the sky. The two without eyes are still there.')

st(t='望梅止渴', src='《世说新语·假谲》', page='世說新語/假譎', a='魏武行役', b='得及前源。',
   bai='魏武帝曹操带兵行军，找不到取水的路，全军都渴得厉害。曹操就传令说：“前面有一大片梅树林，结了很多梅子，又甜又酸，可以解渴。”士兵们听了，嘴里都流出了口水。靠着这个办法，军队终于走到了前面有水源的地方。',
   notes=[('魏武', '魏武帝曹操'), ('行役', '行军'), ('汲道', '取水的路'), ('饶子', '果子很多'), ('乘此', '凭着这个'), ('前源', '前面的水源')],
   en='Cao Cao was marching with his army when they lost the way to water, and the whole army was thirsty. So he gave an order: "Ahead there is a great plum grove, full of fruit, sweet and sour, to quench your thirst." When the soldiers heard this, their mouths watered, and so they kept going until they reached the water ahead.')

st(t='割席断交', src='《世说新语·德行》', page='世說新語/德行', a='管寧、華歆共園中', b='非吾友也。」',
   bai='管宁和华歆一起在园子里锄菜，看见地上有一块金子。管宁照样挥着锄头，把金子看得和瓦片、石头没有两样；华歆却把金子拾起来，又扔掉了。\n又有一次，两个人坐在同一张席子上读书，有一位坐着华丽车子、戴着官帽的大官从门前经过，管宁像原来一样读书，华歆却放下书跑出去看。管宁就把席子割开，和华歆分开坐，说：“你不是我的朋友了。”',
   notes=[('片金', '一块金子'), ('捉', '拾起来'), ('掷', '扔'), ('席', '古人坐的席子'), ('轩冕', '大官坐的车和戴的帽子'), ('如故', '和原来一样'), ('废书', '放下书')],
   en='Guan Ning and Hua Xin were hoeing vegetables together in a garden when they saw a piece of gold on the ground. Guan Ning went on hoeing as if it were a bit of tile or stone. Hua Xin picked it up and then threw it away. Another time they were reading together on the same mat when a great official went past the gate in a fine carriage. Guan Ning kept reading, but Hua Xin put down his book and went out to look. Guan Ning cut the mat in two, sat apart, and said, "You are not my friend."')

st(t='三顾茅庐', src='《三国志·诸葛亮传》', page='三國志/卷35', a='時先主屯新野', b='凡三往，乃見。',
   ctx='“先主”就是刘备。诸葛亮那时在乡下亲自耕田。',
   bai='那时刘备驻军在新野。徐庶去见刘备，刘备很器重他。徐庶对刘备说：“诸葛孔明是一条卧龙啊，将军愿意见见他吗？”刘备说：“你和他一起来吧。”徐庶说：“这个人只能您亲自去见他，不能委屈他，召他来。将军应当屈尊亲自去拜访他。”于是刘备就去拜访诸葛亮，一共去了三次，才见到了他。',
   notes=[('先主', '指刘备'), ('屯', '驻军'), ('器', '器重'), ('卧龙', '睡着的龙，比喻还没有出来做事的大人才'), ('就见', '前去见他'), ('屈致', '委屈他，召他来'), ('枉驾', '屈尊前往'), ('顾', '拜访'), ('诣', '到……去'), ('凡', '一共')],
   en='At that time Liu Bei had his army at Xinye. Xu Shu came to see him, and Liu Bei thought highly of him. Xu Shu said, "Zhuge Kongming is a sleeping dragon. Would you like to meet him?" Liu Bei said, "Bring him with you." Xu Shu said, "This man must be visited; he cannot be summoned. You should go to him yourself." So Liu Bei went to Zhuge Liang. He went three times before he saw him.')

st(t='卧薪尝胆', src='《史记·越王勾践世家》', page='史記/卷041', a='越王句踐反國', b='恥邪？」',
   ctx='越王勾践曾在会稽被吴国打败，向吴国求和，后来被放回越国。“卧薪”两个字是后人加上的，《史记》里只写了“尝胆”。',
   bai='越王勾践回到越国以后，就让自己吃苦受累，苦苦思索报仇的办法。他把一个苦胆放在座位上，不论坐着还是躺着，都抬头看看苦胆，吃饭喝水的时候也尝一尝苦胆。他对自己说：“你忘了在会稽受的耻辱了吗？”',
   notes=[('句践', '就是勾践，句同“勾”'), ('反国', '回到自己的国家'), ('苦身焦思', '让自己吃苦，费尽心思'), ('坐', '同“座”，座位'), ('仰', '抬头看'), ('女', '同“汝”，你'), ('会稽', '山名，勾践在这里被吴国打败')],
   en='When King Goujian of Yue came back to his own land, he made his life hard and thought day and night about revenge. He kept a gall bladder at his seat, looked up at it whether sitting or lying down, and tasted it whenever he ate or drank. He would say, "Have you forgotten the shame of Kuaiji?"')
