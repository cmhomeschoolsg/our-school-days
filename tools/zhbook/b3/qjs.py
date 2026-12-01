# 千家诗 · poem specs (see make3.py). Each poem is fetched from its own Wikisource page; the 千家诗 pages there list titles only.
OV2 = {
'登鹳雀楼': [('更上', 'gèng shàng'), ('一层', 'yì céng')],
'独坐敬亭山': [('相看', 'xiāng kàn'), ('不厌', 'bú yàn')],
'寻隐者不遇': [('言师', 'yán shī'), ('采药', 'cǎi yào'), ('不知处', 'bù zhī chù')],
'竹里馆': [('幽篁', 'yōu huáng'), ('长啸', 'cháng xiào'), ('相照', 'xiāng zhào')],
'清明': [('借问', 'jiè wèn'), ('酒家', 'jiǔ jiā'), ('断魂', 'duàn hún')],
'游园不值': [('应怜', 'yīng lián'), ('屐齿', 'jī chǐ'), ('小扣', 'xiǎo kòu'), ('柴扉', 'chái fēi'), ('关不住', 'guān bú zhù'), ('一支', 'yì zhī')],
'春日': [('胜日', 'shèng rì'), ('寻芳', 'xún fāng'), ('泗水', 'sì shuǐ'), ('等闲', 'děng xián'), ('一时', 'yì shí')],
'送元二使安西': [('渭城', 'wèi chéng'), ('朝雨', 'zhāo yǔ'), ('浥', 'yì'), ('客舍', 'kè shè'), ('更尽', 'gèng jìn'), ('一杯', 'yì bēi')],
'乌衣巷': [('朱雀', 'zhū què'), ('乌衣巷', 'wū yī xiàng'), ('夕阳斜', 'xī yáng xié'), ('王谢', 'wáng xiè')],
'饮湖上初晴后雨': [('潋滟', 'liàn yàn'), ('晴方好', 'qíng fāng hǎo'), ('空蒙', 'kōng méng'), ('西子', 'xī zǐ'), ('淡妆', 'dàn zhuāng'), ('相宜', 'xiāng yí')],
'晓出净慈寺送林子方': [('四时', 'sì shí'), ('别样', 'bié yàng'), ('毕竟', 'bì jìng'), ('不与', 'bù yǔ')],
'观书有感': [('一鉴', 'yí jiàn'), ('问渠', 'wèn qú'), ('那得', 'nǎ dé'), ('为有', 'wèi yǒu'), ('如许', 'rú xǔ')],
'枫桥夜泊': [('乌啼', 'wū tí'), ('渔火', 'yú huǒ'), ('姑苏', 'gū sū'), ('寒山寺', 'hán shān sì'), ('夜半', 'yè bàn')],
'三衢道中': [('日日', 'rì rì'), ('小溪', 'xiǎo xī'), ('泛尽', 'fàn jìn'), ('却山行', 'què shān xíng'), ('绿阴', 'lǜ yīn'), ('不减', 'bù jiǎn'), ('黄鹂', 'huáng lí')],
'江南春': [('莺啼', 'yīng tí'), ('绿映红', 'lǜ yìng hóng'), ('山郭', 'shān guō'), ('南朝', 'nán cháo'), ('四百八十', 'sì bǎi bā shí'), ('楼台', 'lóu tái')],
'雪梅': [('未肯降', 'wèi kěn xiáng'), ('骚人', 'sāo rén'), ('搁笔', 'gē bǐ'), ('评章', 'píng zhāng'), ('须逊', 'xū xùn'), ('三分', 'sān fēn'), ('一段', 'yí duàn')],
}
TITLE_PY.update({'枫桥夜泊': 'fēng qiáo yè bó', '送元二使安西': 'sòng yuán èr shǐ ān xī', '晓出净慈寺送林子方': 'xiǎo chū jìng cí sì sòng lín zǐ fāng',
                 '饮湖上初晴后雨': 'yǐn hú shàng chū qíng hòu yǔ', '乌衣巷': 'wū yī xiàng', '三衢道中': 'sān qú dào zhōng', '登鹳雀楼': 'dēng guàn què lóu',
                 '竹里馆': 'zhú lǐ guǎn', '寻隐者不遇': 'xún yǐn zhě bú yù'})

st(t='登鹳雀楼', src='唐·王之涣', page='登鸛雀樓 (王之渙)', a='白日依山尽', b='更上一层楼。',
   ctx='鹳雀楼在今天山西永济，楼前可以望见黄河。',
   bai='太阳靠着西边的山慢慢落下去，黄河向着大海奔流而去。\n如果想把千里以外的景色都看尽，那就要再登上一层楼。',
   notes=[('依', '靠着'), ('尽', '消失，落下去'), ('欲', '想要'), ('穷', '看尽'), ('千里目', '看到千里以外的眼力'), ('更', '再')],
   en='The white sun sinks behind the hills, / the Yellow River flows on to the sea. / If you want to see a thousand miles, / climb one more floor of the tower.')

st(t='独坐敬亭山', src='唐·李白', page='獨坐敬亭山', a='众鸟高飞尽', b='只有敬亭山。',
   ctx='敬亭山在今天安徽宣城。',
   bai='一群群鸟儿高高地飞走了，一个也看不见了；天上那一片孤零零的云，也悠闲地飘走了。\n我和敬亭山你看着我，我看着你，怎么看也看不够，这时候只剩下敬亭山陪着我了。',
   notes=[('尽', '没有了'), ('孤云', '一片孤零零的云'), ('闲', '悠闲'), ('相看', '互相看着'), ('厌', '满足，够')],
   en='The birds have flown high and away. / A lonely cloud drifts off at its ease. / We look at each other and never tire, / only I and Jingting Mountain.')

st(t='寻隐者不遇', src='唐·贾岛', page='尋隱者不遇', a='松下问童子', b='云深不知处。',
   ctx='题目的意思是：去找一位隐居在山里的人，没有见到他。',
   bai='我在松树下问隐士的小徒弟，他说师父采药去了。\n师父就在这座山里，可是山里云雾很浓，不知道他在哪里。',
   notes=[('童子', '小孩子，这里指隐士的小徒弟'), ('言', '说'), ('处', '地方')],
   en='Under the pines I asked the boy. / He said, "My master has gone to gather herbs. / He is somewhere on this mountain, / but the clouds are thick, and I don\'t know where."')

st(t='竹里馆', src='唐·王维', page='輞川集 (王維)/竹里館', a='独坐幽篁里', b='明月来相照。',
   ctx='竹里馆是诗人在辋川住处附近竹林里的一间屋子。',
   bai='我一个人坐在幽深的竹林里，一边弹琴，一边放声长啸。\n竹林很深，没有人知道我在这里，只有天上的明月来照着我。',
   notes=[('幽篁', '幽深的竹林'), ('复', '又'), ('长啸', '拉长声音呼喊或吟唱'), ('相照', '照着我')],
   en='I sit alone deep in the bamboo, / playing my qin and singing long and loud. / In the deep wood no one knows I am here. / Only the bright moon comes to shine on me.')

st(t='清明', src='唐·杜牧', page='清明 (杜牧)', a='清明时节', b='牧童遥指杏花村。',
   bai='清明节这几天，细雨纷纷地下个不停，路上赶路的人心里愁闷，像丢了魂一样。\n请问哪里有卖酒的人家？放牛的孩子远远地指了指杏花村。',
   notes=[('纷纷', '形容雨多而细'), ('欲断魂', '愁闷得像丢了魂'), ('借问', '请问'), ('酒家', '卖酒的人家'), ('牧童', '放牛的孩子'), ('遥', '远远地')],
   en='At Qingming time the rain falls and falls. / On the road, travellers are sad to the heart. / "Where can I find an inn with wine?" / A herd boy points far off to Apricot Blossom Village.')

st(t='游园不值', src='宋·叶绍翁', page='遊園不值', a='应怜屐齿印苍苔', b='一支红杏出墙来',
   punct='应怜屐齿印苍苔，小扣柴扉久不开。\n春色满园关不住，一支红杏出墙来。',
   ctx='题目的意思是：去游园子，没有遇到主人，进不去。',
   bai='大概是园子的主人爱惜青苔，怕我的木鞋在上面留下脚印吧，我轻轻地敲着柴门，敲了很久也没有人来开。\n可是满园的春色是关不住的，你看，一枝红色的杏花已经伸出墙外来了。',
   notes=[('应', '大概'), ('怜', '爱惜'), ('屐齿', '木鞋底下的齿'), ('苍苔', '青苔'), ('小扣', '轻轻地敲'), ('柴扉', '柴门'), ('支', '同“枝”')],
   en='Perhaps the owner loves his moss and fears my clogs will mark it. / I knock gently at the wooden gate; for a long time no one opens. / But a garden full of spring cannot be shut in: / one branch of red apricot blossom reaches out over the wall.')

st(t='春日', src='宋·朱熹', page='春日 (朱熹)', a='胜日寻芳泗水滨', b='万紫千红总是春',
   punct='胜日寻芳泗水滨，无边光景一时新。\n等闲识得东风面，万紫千红总是春。',
   bai='在晴朗的好日子里，我到泗水边去赏花，一眼望不到边的风光，一下子都变得焕然一新。\n随便哪里都能认出春风的面容，那万紫千红的花朵，到处都是春天。',
   notes=[('胜日', '晴朗的好日子'), ('寻芳', '去赏花，寻找春天'), ('泗水', '河名，在今山东'), ('滨', '水边'), ('光景', '风光景色'), ('等闲', '随便，平常'), ('识得', '认出'), ('东风', '春风')],
   en='On a fine day I look for flowers by the River Si. / The endless view is suddenly all new. / Anyone can see the face of the spring wind: / ten thousand purples, a thousand reds, all of it is spring.')

st(t='送元二使安西', src='唐·王维', page='送元二使安西', a='渭城朝雨浥轻尘，', b='西出阳关无故人。',
   ctx='诗人的朋友元二要出使安西，那是唐朝在西北边疆设的地方，非常遥远。诗人在渭城为他送行。',
   bai='渭城早晨的一场小雨，打湿了路上轻轻的尘土，旅店旁边的柳树青青的，颜色格外新鲜。\n请你再喝完这一杯酒吧，往西走出了阳关，就再也没有老朋友了。',
   notes=[('渭城', '地名，在长安西北'), ('朝雨', '早晨的雨'), ('浥', '打湿'), ('客舍', '旅店'), ('更尽', '再喝完'), ('阳关', '古时出西北边疆的关口'), ('故人', '老朋友')],
   en='The morning rain at Weicheng has laid the light dust. / By the inn the willows are fresh and green. / Come, drink one more cup of wine: / west of Yang Pass there will be no old friends.')

st(t='乌衣巷', src='唐·刘禹锡', page='烏衣巷', a='朱雀桥边野草花', b='飞入寻常百姓家。',
   ctx='乌衣巷在今天南京，从前是东晋大官王导、谢安两大家族住的地方。',
   bai='朱雀桥边长满了野草，开着野花；乌衣巷口，夕阳斜斜地照着。\n从前在王家、谢家高大的厅堂前筑巢的燕子，如今都飞进了普通百姓的家里。',
   notes=[('朱雀桥', '南京城里秦淮河上的一座桥'), ('斜', '太阳快落山时斜照着'), ('王谢', '王导和谢安两大家族'), ('堂', '厅堂'), ('寻常', '普通')],
   en='By Zhuque Bridge, wild grass and flowers. / At the mouth of Black Robe Lane, the setting sun slants down. / The swallows that once nested by the halls of the great Wang and Xie families / now fly into the homes of ordinary people.')

st(t='饮湖上初晴后雨', src='宋·苏轼', page='飲湖上初晴後雨', a='水光潋滟晴方好', b='总相宜。',
   ctx='这是两首诗里的第二首。诗人在杭州西湖上喝酒，先是晴天，后来下起了雨。',
   bai='晴天的时候，西湖的水波闪闪发光，正是好看；下雨的时候，四周的山迷迷蒙蒙，也很奇妙。\n如果把西湖比作美女西施，不管是淡淡的打扮，还是浓浓的打扮，都一样好看。',
   notes=[('潋滟', '水波闪动的样子'), ('方', '正'), ('空蒙', '迷迷蒙蒙的样子'), ('奇', '奇妙'), ('西子', '西施，古代有名的美女'), ('淡妆浓抹', '淡淡的打扮和浓浓的打扮'), ('相宜', '合适，好看')],
   en='In the sun, the bright water ripples and shines: lovely. / In the rain, the hills are misty and dim: wonderful too. / If I compare West Lake to the beauty Xi Shi, / light make-up or heavy, she always looks just right.')

st(t='晓出净慈寺送林子方', src='宋·杨万里', page='曉出淨慈寺送林子方', a='毕竟西湖六月中', b='映日荷花别样红。',
   ctx='“晓”是早晨。诗人一大早从西湖边的净慈寺出来，送朋友林子方远行。',
   bai='到底是西湖的六月，这里的风光和别的季节就是不一样。\n莲叶一片碧绿，一直连到天边，好像没有尽头；荷花被太阳一照，红得格外鲜艳。',
   notes=[('毕竟', '到底'), ('四时', '四季，这里指别的季节'), ('接天', '连着天边'), ('无穷', '没有尽头'), ('映日', '被太阳照着'), ('别样', '格外，特别')],
   en='West Lake in the sixth month, after all: / its beauty is like no other season\'s. / Lotus leaves reach to the sky, green without end; / lotus flowers in the sun, red as nothing else.')

st(t='观书有感', src='宋·朱熹', page='觀書有感', a='半亩方塘一鉴开', b='为有源头活水来。',
   ctx='这是两首诗里的第一首。诗人借池塘的水，说读书的道理。',
   bai='半亩大的方形池塘，像一面打开的镜子，天上的光和云的影子都在水里来回晃动。\n问这池塘的水怎么能这样清呢？因为有源头不断地流来新鲜的活水啊。',
   notes=[('亩', '计算土地面积的单位'), ('鉴', '镜子'), ('徘徊', '来回移动'), ('渠', '它，指池塘'), ('那', '同“哪”，怎么'), ('如许', '这样'), ('为', '因为'), ('活水', '流动的水')],
   en='A square pond of half a mu lies open like a mirror. / Sky-light and cloud-shadow wander across it together. / I ask it, "How can you be so clear?" / Because fresh water keeps flowing in from the spring.')

st(t='枫桥夜泊', src='唐·张继', page='楓橋夜泊', a='月落乌啼霜满天', b='夜半钟声到客船。',
   ctx='枫桥在今天江苏苏州城外。“泊”是船靠岸停下。诗人坐船夜里停在这里。',
   bai='月亮落下去了，乌鸦啼叫着，满天都是寒气；对着江边的枫树和渔船上的灯火，我满怀愁绪，难以入睡。\n苏州城外的寒山寺，半夜里敲钟的声音，一直传到了我坐的客船上。',
   notes=[('乌啼', '乌鸦叫'), ('霜满天', '满天都是寒气'), ('江枫', '江边的枫树'), ('渔火', '渔船上的灯火'), ('对愁眠', '带着愁绪难以入睡'), ('姑苏', '苏州的别称'), ('客船', '旅客坐的船')],
   en='The moon sets, crows call, frost fills the sky. / By the river maples and the fishing lights, I lie sad and awake. / From Cold Mountain Temple outside Gusu city, / the midnight bell comes to my traveller\'s boat.')

st(t='三衢道中', src='宋·曾几', page='三衢道中', a='梅子黄时日日晴', b='添得黄鹂四五声',
   fixes=[('汛尽', '泛尽')], fix='第二句“泛尽”，网页上写作“汛尽”，这里按通行的本子写作“泛尽”。',
   punct='梅子黄时日日晴，小溪泛尽却山行。\n绿阴不减来时路，添得黄鹂四五声。',
   ctx='三衢就是三衢山，在今天浙江衢州。',
   bai='梅子黄了的时候，天天都是晴天，我坐小船走到小溪的尽头，又改走山路。\n山路上绿树成荫，和来的时候一样浓密，只是多了几声黄鹂的叫声。',
   notes=[('梅子黄时', '梅子成熟变黄的时候，大约在五月'), ('泛', '坐船'), ('尽', '到了尽头'), ('却', '又，再'), ('绿阴', '绿树的树荫'), ('不减', '没有少'), ('黄鹂', '一种叫声好听的黄色小鸟')],
   en='When the plums turn yellow, every day is fine. / I take a boat to the end of the stream, then go on by the hill path. / The green shade is just as thick as on my way here, / but now there are four or five songs of the oriole.')

st(t='江南春', src='唐·杜牧', page='江南春', a='千里莺啼绿映红', b='多少楼台烟雨中。',
   bai='辽阔的江南到处是黄莺在啼叫，绿树映衬着红花，水边的村庄、山边的城郭，到处都有酒旗在风中飘动。\n南朝留下来的那么多寺庙，还有许多楼台，都笼罩在蒙蒙的烟雨里。',
   notes=[('莺', '黄莺'), ('映', '映衬'), ('郭', '外城，城墙'), ('酒旗', '酒店门前挂的旗子'), ('南朝', '晋朝以后在南方的几个朝代'), ('四百八十寺', '形容寺庙很多'), ('烟雨', '像烟一样的蒙蒙细雨')],
   en='For a thousand li orioles sing, green against red. / Wine flags flutter in the wind by river villages and hill towns. / The four hundred and eighty temples of the Southern Dynasties, / so many towers and terraces, stand in the misty rain.')

st(t='雪梅', src='宋·卢梅坡', page='雪梅 (盧梅坡)', parts=[('梅雪争春未肯降', '骚人搁笔费评章'), ('梅须逊雪三分白', '雪却输梅一段香')],
   punct='梅雪争春未肯降，骚人搁笔费评章。\n梅须逊雪三分白，雪却输梅一段香。',
   ctx='这是两首诗里的第一首。',
   bai='梅花和雪花都在争着说自己最能代表春天，谁也不肯认输；诗人只好放下笔，费心思地来评一评。\n要说白，梅花比雪差了三分；可是要说香，雪又比梅花差了一截。',
   notes=[('降', '服输'), ('骚人', '诗人'), ('搁笔', '放下笔'), ('评章', '评论'), ('逊', '比不上'), ('输', '比不上'), ('一段', '一截，一些')],
   en='Plum blossom and snow both claim the spring, and neither will give in. / The poet puts down his brush, hard put to judge. / The plum must grant the snow is whiter, / but the snow must grant the plum is sweeter.')
