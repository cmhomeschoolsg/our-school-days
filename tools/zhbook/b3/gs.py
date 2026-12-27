# 古诗 (the younger girl) · poem specs (see make3.py). Each poem from its own Wikisource page.
OV2 = {
'咏鹅': [('曲项', 'qū xiàng'), ('红掌', 'hóng zhǎng')],
'静夜思': [('地上霜', 'dì shàng shuāng')],
'悯农': [('当午', 'dāng wǔ'), ('盘中飧', 'pán zhōng sūn')],
'江南': [('田田', 'tián tián'), ('鱼戏', 'yú xì')],
'小池': [('树阴', 'shù yīn'), ('晴柔', 'qíng róu'), ('尖尖角', 'jiān jiān jiǎo'), ('上头', 'shàng tou')],
'所见': [('骑黄牛', 'qí huáng niú'), ('振林樾', 'zhèn lín yuè'), ('意欲', 'yì yù')],
'村居': [('草长', 'cǎo zhǎng'), ('散学', 'sàn xué'), ('纸鸢', 'zhǐ yuān'), ('拂堤', 'fú dī')],
'赠汪伦': [('将欲行', 'jiāng yù xíng'), ('踏歌', 'tà gē'), ('汪伦', 'wāng lún'), ('潭水', 'tán shuǐ')],
'望庐山瀑布': [('香炉', 'xiāng lú'), ('前川', 'qián chuān'), ('九天', 'jiǔ tiān')],
'早发白帝城': [('朝辞', 'zhāo cí'), ('江陵', 'jiāng líng'), ('一日还', 'yí rì huán'), ('万重山', 'wàn chóng shān'), ('啼不尽', 'tí bú jìn')],
'古朗月行': [('呼作', 'hū zuò'), ('瑶台', 'yáo tái')],
'梅花': [('数枝', 'shù zhī'), ('为有', 'wèi yǒu'), ('凌寒', 'líng hán')],
'春晓': [('不觉晓', 'bù jué xiǎo'), ('知多少', 'zhī duō shǎo')],
'咏柳': [('一树', 'yí shù'), ('丝绦', 'sī tāo')],
}
TITLE_PY.update({'早发白帝城': 'zǎo fā bái dì chéng', '咏鹅': 'yǒng é', '古朗月行': 'gǔ lǎng yuè xíng', '所见': 'suǒ jiàn', '村居': 'cūn jū'})

st(t='咏鹅', src='唐·骆宾王', page='詠鵝', a='鹅，鹅，鹅', b='红掌拨清波。',
   punct='鹅，鹅，鹅，\n曲项向天歌。\n白毛浮绿水，\n红掌拨清波。',
   ctx='传说这首诗是骆宾王七岁的时候写的。',
   bai='鹅，鹅，鹅，弯着脖子朝着天空唱歌。\n白白的羽毛浮在绿绿的水面上，红红的脚掌拨动着清清的水波。',
   notes=[('曲项', '弯着脖子'), ('歌', '唱歌，叫'), ('掌', '鹅的脚掌'), ('拨', '划动')],
   en='Goose, goose, goose, / bending its neck, it sings to the sky. / White feathers float on green water; / red feet paddle the clear ripples.')

st(t='静夜思', src='唐·李白', page='靜夜思', a='床前明月光', b='低头思故乡。',
   punct='床前明月光，疑是地上霜。\n举头望明月，低头思故乡。',
   bai='床前洒满了明亮的月光，好像是地上铺了一层白霜。\n我抬起头来，望着天上的明月；又低下头来，想起了我的家乡。',
   notes=[('疑', '好像'), ('霜', '白霜'), ('举头', '抬起头'), ('故乡', '家乡')],
   en='Before my bed, bright moonlight. / I wonder if it is frost on the ground. / I lift my head and look at the bright moon; / I lower my head and think of home.')

st(t='悯农', src='唐·李绅', page='憫農 (李紳)', a='锄禾日当午', b='粒粒皆辛苦',
   punct='锄禾日当午，汗滴禾下土。\n谁知盘中飧，粒粒皆辛苦。',
   ctx='这是两首诗里的一首。“悯农”就是同情农民。',
   bai='正中午太阳火辣辣的，农民还在田里给禾苗锄草，汗水一滴一滴地落在禾苗下的泥土里。\n有谁知道盘子里的饭，每一粒都是农民辛辛苦苦种出来的呢？',
   notes=[('锄禾', '给禾苗锄草松土'), ('当午', '正中午'), ('飧', '饭'), ('皆', '都')],
   en='Hoeing the rice at noon, / sweat drips onto the soil beneath. / Who knows that the food on the plate / took hard work, every single grain?')

st(t='江南', src='汉乐府', page='江南 (漢樂府)', a='江南可采莲', b='鱼戏莲叶北。',
   bai='江南又到了可以采莲的时节，莲叶长得多么茂盛啊。鱼儿在莲叶中间游来游去。\n鱼儿在莲叶的东边游玩，在莲叶的西边游玩，在莲叶的南边游玩，在莲叶的北边游玩。',
   notes=[('江南', '长江以南'), ('采莲', '采莲蓬'), ('何', '多么'), ('田田', '莲叶又多又茂盛的样子'), ('戏', '游玩')],
   en='In the south we can pick lotus. / How thick the lotus leaves grow! / Fish play among the leaves. / Fish play east of the leaves, west of the leaves, south of the leaves, north of the leaves.')

st(t='小池', src='宋·杨万里', page='小池', a='泉眼无声惜细流', b='早有蜻蜓立上头。',
   bai='泉眼悄悄地流出细细的泉水，好像舍不得让它多流一点；树荫倒映在水面上，好像喜欢晴天里柔和的风光。\n小荷叶刚刚露出一个尖尖的角，早就有一只蜻蜓站在它的上头了。',
   notes=[('泉眼', '流出泉水的小洞'), ('惜', '舍不得'), ('细流', '细细的水流'), ('照水', '倒映在水里'), ('晴柔', '晴天里柔和的风光'), ('小荷', '刚长出来的荷叶'), ('才', '刚刚')],
   en='The spring flows without a sound, as if it hates to let its trickle go. / The shade of the trees lies on the water, loving the soft sunny day. / A little lotus leaf has only just shown its sharp tip, / and already a dragonfly is standing on top.')

st(t='所见', src='清·袁枚', page='所見(袁枚)', a='牧童骑黄牛', b='忽然闭口立。',
   bai='放牛的孩子骑在黄牛背上，响亮的歌声在树林里回荡。\n他忽然想捉树上正在叫的知了，就马上闭上嘴，一声不响地站住了。',
   notes=[('牧童', '放牛的孩子'), ('振', '回荡'), ('林樾', '树林'), ('意欲', '想要'), ('鸣蝉', '正在叫的知了')],
   en='A herd boy rides a yellow ox, / his singing ringing through the trees. / Suddenly he wants to catch a singing cicada: / he shuts his mouth and stands quite still.')

st(t='村居', src='清·高鼎', page='村居 (高鼎)', a='草长莺飞二月天', b='忙趁东风放纸鸢。',
   punct='草长莺飞二月天，拂堤杨柳醉春烟。\n儿童散学归来早，忙趁东风放纸鸢。',
   bai='农历二月，小草长出来了，黄莺飞来飞去。杨柳的枝条轻轻地拂着河堤，好像在春天的雾气里陶醉了。\n孩子们放学回来得很早，赶快趁着东风放起了风筝。',
   notes=[('莺', '黄莺'), ('拂', '轻轻地擦过'), ('堤', '河边的土坝'), ('醉', '陶醉'), ('春烟', '春天水边的雾气'), ('散学', '放学'), ('趁', '趁着'), ('纸鸢', '风筝')],
   en='Grass grows and orioles fly in the second month. / Willows brush the river bank, dreamy in the spring mist. / The children come home early from school / and hurry to fly their kites in the east wind.')

st(t='赠汪伦', src='唐·李白', page='贈汪倫', a='李白乘舟将欲行', b='不及汪伦送我情。',
   ctx='“赠”是送给。汪伦是诗人在桃花潭认识的朋友。诗人要坐船离开，汪伦来送他。',
   bai='我坐上了船，正要出发，忽然听到岸上传来一边踏着拍子一边唱歌的声音。\n桃花潭的水就算有一千尺那么深，也比不上汪伦送我的情谊深。',
   notes=[('将欲', '将要'), ('踏歌', '一边用脚踏着拍子一边唱歌'), ('桃花潭', '一个水潭的名字，在今安徽'), ('不及', '比不上')],
   en='I, Li Bai, was in my boat, about to leave, / when I heard singing and stamping feet on the shore. / Peach Blossom Pool is a thousand feet deep, / but not as deep as Wang Lun\'s love in seeing me off.')

st(t='望庐山瀑布', src='唐·李白', page='望廬山瀑布', a='日照香炉生紫烟', b='疑是银河落九天。',
   ctx='这是两首诗里的第二首。庐山在今天江西，香炉峰是庐山的一座山峰。',
   bai='太阳照着香炉峰，升起了紫色的烟雾。远远望去，瀑布像一条白练挂在山前。\n瀑布从高处飞快地直冲下来，好像有三千尺长，让人怀疑是银河从九重天上落了下来。',
   notes=[('香炉', '香炉峰'), ('紫烟', '紫色的烟雾'), ('遥看', '远远地看'), ('挂', '挂着'), ('川', '河流，这里指瀑布'), ('直下', '直冲下来'), ('疑', '怀疑，好像'), ('银河', '夜空里的一条亮带'), ('九天', '天的最高处')],
   en='The sun lights Incense Burner Peak and purple mist rises. / From far off I see the waterfall hanging before the mountain. / It flies straight down three thousand feet. / Is it the Milky Way falling from the highest heaven?')

st(t='早发白帝城', src='唐·李白', page='早發白帝城', a='朝辞白帝彩云间', b='轻舟已过万重山。',
   punct='朝辞白帝彩云间，千里江陵一日还。\n两岸猿声啼不尽，轻舟已过万重山。',
   ctx='“发”是出发。白帝城在长江边的高山上，诗人从这里坐船顺流而下，回到江陵。',
   bai='早晨，我告别了高高耸立在彩云中间的白帝城，一千多里外的江陵，一天就回到了。\n两岸的猿猴还在不停地啼叫，轻快的小船已经穿过了一重又一重的大山。',
   notes=[('朝', '早晨'), ('辞', '告别'), ('江陵', '地名，在今湖北'), ('还', '回到'), ('猿', '猿猴'), ('啼', '叫'), ('万重山', '一重又一重的山')],
   en='At dawn I leave White Emperor City among the bright clouds. / A thousand li to Jiangling, and I am back in a day. / On both banks the monkeys never stop calling, / and my light boat has already passed ten thousand hills.')

st(t='古朗月行', src='唐·李白', page='古朗月行', a='小时不识月', b='飞在青云端。',
   ctx='这首诗很长，这里只读开头的四句。',
   bai='我小的时候不认识月亮，把它叫作白玉盘。\n又怀疑它是神仙瑶台上的镜子，飞到了青云的上面。',
   notes=[('识', '认识'), ('呼作', '叫作'), ('疑', '怀疑'), ('瑶台', '传说中神仙住的地方'), ('青云端', '青云的上面')],
   en='When I was small I did not know the moon. / I called it a white jade plate. / Or I thought it was the mirror of the fairy palace, / flown up above the blue clouds.')

st(t='梅花', src='宋·王安石', page='梅花 (王安石)', a='墙角数枝梅', b='为有暗香来。',
   punct='墙角数枝梅，凌寒独自开。\n遥知不是雪，为有暗香来。',
   bai='墙角有几枝梅花，冒着严寒独自开放。\n远远地就知道那不是雪，因为有淡淡的清香飘过来。',
   notes=[('数枝', '几枝'), ('凌寒', '冒着严寒'), ('遥', '远远地'), ('为', '因为'), ('暗香', '淡淡的清香')],
   en='In the corner of the wall, a few sprays of plum / bloom all alone in the cold. / From far away I know it is not snow, / because a faint sweet smell comes to me.')

st(t='春晓', src='唐·孟浩然', page='春曉 (孟浩然)', a='春眠不觉晓', b='花落知多少。',
   bai='春天睡得香甜，不知不觉天就亮了，到处都能听到小鸟的叫声。\n想起昨天夜里刮风下雨的声音，不知道又有多少花被打落了。',
   notes=[('晓', '天亮'), ('不觉', '不知不觉'), ('闻', '听到'), ('啼鸟', '鸟的叫声'), ('夜来', '昨天夜里')],
   en='Sleeping in spring, I did not notice the dawn. / Everywhere I hear birds singing. / In the night there was the sound of wind and rain. / How many flowers have fallen?')

st(t='咏柳', src='唐·贺知章', page='詠柳 (賀知章)', a='碧玉妆成一树高', b='二月春风似剪刀。',
   bai='高高的柳树好像是用碧绿的玉打扮成的，千万根柳条垂下来，像绿色的丝带。\n不知道这细细的柳叶是谁剪出来的？原来二月的春风就像一把剪刀。',
   notes=[('碧玉', '碧绿的玉'), ('妆', '打扮'), ('绦', '丝带'), ('裁', '剪'), ('似', '像')],
   en='Like green jade, the tall willow is dressed up, / ten thousand branches hanging like green silk ribbons. / Who cut out these fine little leaves? / The spring wind of the second month is like a pair of scissors.')

OVB['望庐山瀑布'] = [('三千尺长', 'sān qiān chǐ cháng')]
OVB['早发白帝城'] = [('一重又一重', 'yì chóng yòu yì chóng')]
