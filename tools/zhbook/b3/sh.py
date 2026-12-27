# 神话故事 (the younger girl) · specs (see make3.py). From 山海经, 淮南子 and 韩非子 on Wikisource.
OV2 = {
'有巢氏和燧人氏': [('木为巢','mù wéi cháo'), ('不胜', 'bú shèng'), ('有圣人作', 'yǒu shèng rén zuò'), ('搆', 'gòu'), ('王天下', 'wàng tiān xià'), ('有巢氏', 'yǒu cháo shì'), ('果蓏', 'guǒ luǒ'), ('蜯蛤', 'bàng gé'), ('腥臊', 'xīng sāo'), ('恶臭', 'è chòu'), ('钻燧', 'zuān suì'), ('燧人氏', 'suì rén shì'), ('民说之', 'mín yuè zhī'), ('号曰', 'hào yuē'), ('号之', 'hào zhī')],
'神农尝百草': [('民茹草', 'mín rú cǎo'), ('蠃', 'luǒ'), ('蠬', 'lóng'), ('相土地', 'xiàng tǔ dì'), ('墝', 'qiāo'), ('辟就', 'bì jiù'), ('令民', 'lìng mín'), ('五谷', 'wǔ gǔ'), ('播种', 'bō zhǒng')],
'黄帝战蚩尤': [('蚩尤', 'chī yóu'), ('作兵', 'zuò bīng'), ('冀州', 'jì zhōu'), ('畜水', 'xù shuǐ'), ('风伯', 'fēng bó'), ('雨师', 'yǔ shī'), ('魃', 'bá'), ('应龙', 'yìng lóng')],
'扶桑和十个太阳': [('汤谷', 'yáng gǔ'), ('扶桑', 'fú sāng'), ('十日', 'shí rì'), ('九日', 'jiǔ rì'), ('一日', 'yí rì'), ('黑齿', 'hēi chǐ')],
'烛龙': [('章尾山', 'zhāng wěi shān'), ('正乘', 'zhèng chéng'), ('其暝', 'qí míng'), ('乃晦', 'nǎi huì'), ('风雨是谒', 'fēng yǔ shì yè'), ('烛九阴', 'zhú jiǔ yīn'), ('不寝', 'bù qǐn')],
'西王母': [('豹尾', 'bào wěi'), ('善啸', 'shàn xiào'), ('蓬发', 'péng fà'), ('戴胜', 'dài shèng'), ('司天之厉', 'sī tiān zhī lì'), ('五残', 'wǔ cán'), ('所居', 'suǒ jū')],
'帝江': [('实为帝江','shí wéi dì jiāng'), ('雄黄', 'xióng huáng'), ('汤谷', 'yáng gǔ'), ('黄囊', 'huáng náng'), ('丹火', 'dān huǒ'), ('浑敦', 'hún dūn'), ('英水', 'yīng shuǐ'), ('六足四翼', 'liù zú sì yì')],
'九尾狐': [('青丘', 'qīng qiū'), ('其阳', 'qí yáng'), ('其阴', 'qí yīn'), ('青雘', 'qīng huò'), ('婴儿', 'yīng ér'), ('能食人', 'néng shí rén'), ('食者', 'shí zhě'), ('不蛊', 'bù gǔ')],
}

st(t='有巢氏和燧人氏', src='《韩非子·五蠹》', page='韓非子/五蠹', a='上古之世', b='号之曰燧人氏。',
   ctx='韩非讲这件事，是想说明时代变了，办法也要跟着变。这一篇后面紧接着就是“守株待兔”的故事。',
   bai='很久很久以前，人很少，野兽却很多，人们打不过野兽、毒虫和蛇。这时出了一位聪明的人，他用树木搭起像鸟窝一样的屋子，让人们躲开各种伤害。人们很喜欢他，就推举他做天下的王，称他为“有巢氏”。\n那时候人们吃野果、蚌和蛤蜊，又腥又臭，吃坏了肚子，很多人都生了病。这时又出了一位聪明的人，他钻木头取出火来，把腥臭的东西烤熟。人们很喜欢他，就推举他做天下的王，称他为“燧人氏”。',
   notes=[('上古', '很久很久以前'), ('不胜', '打不过'), ('圣人', '聪明能干的人'), ('作', '出现'), ('搆', '同“构”，搭起'), ('巢', '鸟窝，这里指搭在树上的屋子'), ('群害', '各种伤害'), ('王天下', '做天下的王'), ('果蓏', '树上和地上结的果子'), ('蜯蛤', '蚌和蛤蜊'), ('腥臊', '又腥又臭的气味'), ('燧', '取火的工具'), ('化', '烤熟'), ('说', '同“悦”，喜欢')],
   en='Long, long ago there were few people and many wild animals, and people could not hold out against the beasts, insects and snakes. Then a wise man came who built nests of wood up in the trees, so people could escape harm. They loved him and made him king, and called him Youchao, "the Nest-Builder." People ate fruit, mussels and clams, which were raw and smelly and made their stomachs sick, and many fell ill. Then another wise man came who drilled wood to make fire, and cooked the raw food. People loved him and made him king, and called him Suiren, "the Fire-Maker."')

st(t='神农尝百草', src='《淮南子·修务训》', page='淮南子/脩務訓', a='古者，民茹草饮水', b='一日而遇七十毒。',
   bai='古时候，人们吃野草，喝生水，采树上的果子吃，吃螺蚌的肉。那时候常常有人生病，或者中毒受伤。\n于是神农开始教人们种庄稼，他察看哪块土地适合种什么，是干是湿，是肥是瘦，是高是低。他亲口尝遍了各种草的味道，尝遍了各处泉水是甜是苦，让人们知道哪些该避开，哪些可以吃。在那个时候，神农一天之中就中了七十次毒。',
   notes=[('茹', '吃'), ('实', '果子'), ('蠃蠬', '螺蚌一类'), ('疾病毒伤', '生病、中毒、受伤'), ('五谷', '各种庄稼'), ('相', '察看'), ('宜', '适合'), ('燥湿', '干和湿'), ('肥墝', '肥沃和贫瘠'), ('滋味', '味道'), ('辟就', '避开和靠近'), ('毒', '毒物')],
   en='Long ago people ate grass and drank raw water, picked fruit from the trees and ate the flesh of snails and mussels. Often they fell ill or were poisoned or hurt. Then Shennong, "the Divine Farmer," began to teach the people to sow grain. He looked at the land to see what suited it, whether it was dry or wet, rich or poor, high or low. He tasted every kind of plant and the water of every spring, sweet or bitter, so that people would know what to avoid and what to eat. In those days he met seventy poisons in a single day.')

st(t='黄帝战蚩尤', src='《山海经·大荒北经》', page='山海經/大荒北經', a='蚩尤作兵伐黄帝', b='遂杀蚩尤。',
   bai='蚩尤造出了兵器，去攻打黄帝。黄帝就命令应龙到冀州的原野去迎战。应龙把水蓄积起来，准备发大水。蚩尤却请来了风伯和雨师，刮起了大风，下起了大雨。\n黄帝就从天上请下来一位叫魃的天女，她一来，雨就停了。于是黄帝杀死了蚩尤。',
   notes=[('作兵', '造出兵器'), ('伐', '攻打'), ('应龙', '传说中长着翅膀的龙'), ('冀州', '古代的地名'), ('野', '原野'), ('畜', '同“蓄”，积蓄'), ('风伯雨师', '管风和管雨的神'), ('纵', '放出'), ('魃', '天女的名字，她到哪里，哪里就不下雨'), ('遂', '于是')],
   en='Chiyou made weapons and attacked the Yellow Emperor. The Yellow Emperor sent the winged dragon Yinglong to fight him on the plains of Jizhou. Yinglong stored up the waters to flood the enemy. But Chiyou called on the Lord of the Wind and the Master of the Rain, who let loose a great storm. Then the Yellow Emperor sent down a heavenly maiden called Ba. When she came, the rain stopped, and so Chiyou was killed.')

st(t='扶桑和十个太阳', src='《山海经·海外东经》', page='山海經/海外東經', a='汤谷上有扶桑', b='一日居上枝。',
   ctx='古人传说天上原来有十个太阳，它们轮流出来，每天出来一个。',
   bai='汤谷上面长着一棵扶桑树，十个太阳都在这里洗澡，汤谷在黑齿国的北边。\n汤谷在水里，水中有一棵大树，九个太阳待在下面的树枝上，一个太阳待在最上面的树枝上。',
   notes=[('汤谷', '传说中太阳洗澡的地方'), ('扶桑', '传说中长在东方海上的大树'), ('浴', '洗澡'), ('黑齿', '黑齿国，传说中的国家'), ('居', '待着'), ('枝', '树枝')],
   en='Above Tanggu, the Hot Water Valley, grows the Fusang tree, where the ten suns bathe. It lies north of the Land of Black Teeth. In the water stands a great tree. Nine suns rest on its lower branches, and one sun stays on the top branch.')

st(t='烛龙', src='《山海经·大荒北经》', page='山海經/大荒北經', a='西北海外，赤水之北', b='是谓烛龙。',
   bai='在西北海的外面，赤水的北边，有一座章尾山。山上有一位神，长着人的脸、蛇的身子，全身是红色的。他的眼睛竖着长，闭上眼睛，天下就是黑夜；睁开眼睛，天下就是白天。\n他不吃东西，不睡觉，也不呼吸，风和雨都听他的召唤。他能照亮天下最幽暗的地方，他就叫作烛龙。',
   notes=[('赤水', '传说中的一条河'), ('神', '神仙'), ('人面蛇身', '人的脸，蛇的身子'), ('直目', '竖着长的眼睛'), ('暝', '闭上眼睛'), ('晦', '天黑'), ('视', '睁开眼睛看'), ('息', '呼吸'), ('谒', '召唤'), ('烛', '照亮'), ('九阴', '最幽暗的地方')],
   en='Beyond the northwest sea, north of the Red River, is Mount Zhangwei. On it lives a god with a man\'s face and a snake\'s body, red all over. His eyes run straight up and down. When he shuts his eyes, it is night; when he opens them, it is day. He does not eat, does not sleep, does not breathe, and the wind and rain come at his call. He lights up the darkest places of the world. He is called the Torch Dragon.')

st(t='西王母', src='《山海经·西山经》', page='山海經/西山經', a='玉山，是西王母所居也。', b='是司天之厉及五残。',
   ctx='“又西三百五十里，曰玉山”：从前面说的那座山再往西走三百五十里，有一座山叫玉山。后来的故事里，西王母变成了一位美丽的女神，这里说的是她最早的样子。',
   bai='玉山是西王母住的地方。西王母的样子像人，却长着豹子的尾巴、老虎的牙齿，很会长啸。她的头发乱蓬蓬的，头上戴着玉做的首饰。她是掌管天上的灾难和刑罚的神。',
   notes=[('所居', '住的地方'), ('状', '样子'), ('啸', '拉长声音呼叫'), ('蓬发', '乱蓬蓬的头发'), ('胜', '一种玉做的首饰'), ('司', '掌管'), ('厉', '灾难'), ('五残', '刑罚')],
   en='Jade Mountain is where the Queen Mother of the West lives. She looks like a person, but she has a leopard\'s tail and a tiger\'s teeth, and she likes to give long wild cries. Her hair is wild and tangled, and she wears a jade ornament on her head. She is in charge of the disasters and punishments sent from heaven.')

st(t='帝江', src='《山海经·西山经》', page='山海經/西山經', a='天山，多金玉', b='实为帝江也。',
   ctx='“又西三百五十里，曰天山”：再往西走三百五十里，有一座山叫天山。',
   bai='天山上有很多金子和玉石，还有青雄黄。英水从这里流出来，向西南流进汤谷。山上有一位神，样子像一个黄色的口袋，红得像火一样，长着六只脚、四只翅膀，浑浑沌沌的，没有脸，也没有眼睛，可是它懂得唱歌跳舞，它就是帝江。',
   notes=[('金玉', '金子和玉石'), ('青雄黄', '一种青黄色的矿物'), ('注', '流进'), ('囊', '口袋'), ('丹火', '红色的火'), ('翼', '翅膀'), ('浑敦', '浑浑沌沌，看不清形状'), ('面目', '脸和眼睛'), ('识', '懂得')],
   en='On Heaven Mountain there is much gold and jade, and blue-green realgar. The Ying River flows out from here southwest into Tanggu. There is a god here shaped like a yellow sack, red as fire, with six legs and four wings. It is a shapeless lump with no face and no eyes, yet it knows how to sing and dance. It is Dijiang.')

st(t='九尾狐', src='《山海经·南山经》', page='山海經/南山經', a='青丘之山', b='食者不蛊。',
   bai='青丘山的南坡有很多玉石，北坡有很多青色的颜料石。山里有一种野兽，样子像狐狸，却长着九条尾巴，叫声像婴儿在哭，它会吃人。人要是吃了它的肉，就不会中邪气。',
   notes=[('阳', '山的南边'), ('阴', '山的北边'), ('青雘', '青色的颜料石'), ('状', '样子'), ('音', '叫声'), ('蛊', '中邪气')],
   en='On the south side of Green Hill Mountain there is much jade, and on the north side much blue paint-stone. There is a beast here shaped like a fox with nine tails. Its cry sounds like a baby\'s, and it can eat people. Whoever eats its meat will be safe from evil spells.')

OVB['有巢氏和燧人氏'] = [('称他为', 'chēng tā wéi')]
OVB['神农尝百草'] = [('就中了', 'jiù zhòng le')]
OVB['九尾狐'] = [('中邪气', 'zhòng xié qì')]
OVB['西王母'] = [('会长啸', 'huì cháng xiào')]
