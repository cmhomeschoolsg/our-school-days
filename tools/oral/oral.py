# PSLE Chinese oral practice: video clips from the playlist the user chose (YouTube PLw2ibnErm0QeowiNJxHOtX4FPigmvvNsI),
# each with a reading passage (朗读) written by Claude on the same theme, and three conversation questions with held-back hints.
# 'what' is what the clip shows, from looking at its frames (Dec 2026); where the clip's own description gives it, that is used.
# Two clips (tbqbVZmblKw, tOEQAie5C4I) carry questions in their YouTube descriptions; those are used as given.
import json, os, re
H1 = ['想一想：先发生了什么？后来呢？', '可以这样开头：录像中，有一个……。他／她……，后来……']
H2 = ['想一想：这样做，对自己和别人有什么好处？不这样做，会怎么样？', '可以这样开头：我认为……。因为……。比如……。所以……']
H3 = ['想一想：在哪里？和谁？发生了什么？你心里觉得怎么样？', '可以这样开头：记得有一次，我……']
def q(text, first, kind):
    return {'q': text, 'h': [first] + {1: H1, 2: H2, 3: H3}[kind]}
C = []
def clip(v, t, cat, length, what, passage, qs, own_q=False):
    C.append({'v': v, 't': t, 'cat': cat, 'len': length, 'what': what, 'p': passage, 'qs': qs, 'ownq': own_q})

clip('phOHslTtg6M', '节省资源', 'env', '0:54',
 'A boy brushes his teeth with the tap running; his sister turns the tap off and gives him a cup. Later the children leave the living room and the boy switches off the light.',
 '星期六早上，我刷牙的时候，水龙头一直开着。姐姐看见了，马上把水龙头关上，笑着对我说：“用杯子装水就够了，水是很宝贵的。”我有点不好意思。晚上，我们看完电视，我走出客厅前，记得把电灯和电视都关了。妈妈说：“你真是个懂事的孩子！”从那天起，我常常提醒自己，节省用水用电，要从小事做起。',
 [q('请说一说录像中让你印象最深的一件事。', '换个问法：录像里，哥哥刷牙的时候，姐姐做了什么？', 1),
  q('你认为录像中的姐姐为什么要把水龙头关上？如果是你，你会怎么做？', '换个问法：水龙头一直开着，会怎么样？', 2),
  q('你在家里是怎样节省水电的？请说一说。', '换个问法：你离开房间的时候，会做什么？', 3)])
clip('ZFQbsN2clH8', '关爱他人', 'care', '0:56',
 'A girl helps an elderly man at the lift, holding the door and going in with him. A boy pushes a person in a wheelchair up a ramp.',
 '放学回家的路上，我看见一位老奶奶坐着轮椅，想上一个斜坡，可是怎么推也推不上去。我跑过去问：“奶奶，我帮您推，好吗？”老奶奶点点头，说：“谢谢你，小朋友。”我用力把轮椅推上了斜坡，额头上都是汗。老奶奶拍拍我的手，说我是个好孩子。我心里甜甜的。原来，帮助别人是一件快乐的事。',
 [q('录像中的孩子们做了什么事？请说一说。', '换个问法：录像里，女孩在电梯口帮了谁？男孩又帮了谁？', 1),
  q('你觉得录像中的男孩是一个怎样的人？为什么？', '换个问法：你会用什么词来说这个男孩？', 2),
  q('你有没有关心过身边需要帮助的人？请说一说当时的情形。', '换个问法：你帮过老人、小孩或者同学吗？', 3)])
clip('r8UPj0NFWck', '做运动', 'health', '0:56',
 'People cycle in a park; an elderly man and a girl exercise together; girls dance at a void deck; children play ball on a court.',
 '每个星期天早上，爸爸都会叫醒我和弟弟，一起去公园骑脚踏车。公园里很热闹，有人在跑步，有人在打太极拳，还有一群小朋友在球场上打篮球。爸爸常常说：“多做运动，身体才会好。”骑完车，我们坐在树下喝水，觉得全身都很舒服。我觉得，运动不但让我们身体健康，还让一家人有更多时间在一起。',
 [q('录像中的人在做哪些运动？请说一说。', '换个问法：录像里，你看到了哪几种运动？', 1),
  q('你认为小孩子应该每天做运动吗？为什么？', '换个问法：不做运动，身体会怎么样？', 2),
  q('你最喜欢什么运动？你常常和谁一起做？', '换个问法：上个星期，你做过什么运动？', 3)])
clip('tbqbVZmblKw', '邻里之间和睦相处', 'care', '0:55',
 'From the clip’s own description: a boy spills water while watering plants in the corridor and sweeps it dry so the old lady next door will not slip; he also helps her carry two big bags of shopping.',
 '我家对面住着一位老奶奶。有一天，她提着两大袋东西从超市回来，走得很慢。我连忙走过去说：“奶奶，我来帮您提吧！”奶奶笑着说：“你真有礼貌。”第二天，奶奶送来一盘自己做的糕点，妈妈也回送了一些水果。妈妈说：“远亲不如近邻，邻居之间要互相帮助。”我觉得，大家和睦相处，住在这里就更开心了。',
 [q('说一说你在录像中看到的一件邻里之间和睦相处的事。', '换个问法：录像里，男孩为邻居做了什么？', 1),
  q('你认为录像中的男孩有什么值得我们学习的地方？', '换个问法：男孩把水扫干净，是为谁着想？', 2),
  q('你和邻居相处得怎么样？请说一说。', '换个问法：你认识住在你家隔壁的人吗？', 3)], own_q=True)
clip('CFdcR4_rYs4', '保护环境', 'env', '1:00',
 'A girl buys fruit and brings her own bag; students put cans into the recycling bins at school; a girl washes plastic bottles at home and makes them into a planter.',
 '妈妈每次去菜市场买菜，都会带一个布袋。我问她：“为什么不用塑料袋呢？”妈妈说：“塑料袋用一次就丢掉，很浪费，对环境也不好。”上个星期，我把家里的空塑料瓶洗干净，剪开以后种上了小花，放在窗台上。弟弟看了，也想自己做一个。我想，保护环境不难，只要每个人都做一点点，地球就会更美丽。',
 [q('录像中的女孩们做了哪些保护环境的事？', '换个问法：女孩买东西的时候带了什么？在学校和家里又做了什么？', 1),
  q('有人说，自己带购物袋太麻烦了。你同意吗？为什么？', '换个问法：你愿意每次出门都带一个袋子吗？', 2),
  q('你家里有没有把旧东西拿来再用？请说一说。', '换个问法：家里的旧瓶子、旧盒子，你们会丢掉吗？', 3)])
clip('HMDmUz9acdE', '保护环境', 'env', '0:56',
 'Children walk past something on the path and kick it along; a girl picks it up and puts it in a bin. At home, children sort things for recycling and put them into the blue recycling bin downstairs.',
 '放学的时候，我看见路上有一个空瓶子。几个同学走过，都没有理它，有一个还把它踢来踢去。我走过去，把瓶子捡起来，丢进了回收箱。同学问我：“又不是你丢的，你为什么要捡？”我说：“大家都不捡，路上就会越来越脏。”回到家，我和哥哥把家里的旧报纸和瓶子分好，周末一起拿到楼下的蓝色回收箱。',
 [q('请说一说录像中最引起你注意的事。', '换个问法：录像里，女孩在路上看到了什么？她做了什么？', 1),
  q('看到地上有垃圾，你会像录像中的女孩一样捡起来吗？为什么？', '换个问法：垃圾不是你丢的，你还会捡吗？', 2),
  q('你认为学校可以怎样教学生保护环境？', '换个问法：学校可以办什么活动？', 2)])
clip('9KQr2FRlJqA', '诚实', 'school', '0:56',
 'A boy finds a water bottle in the canteen and takes it to class 2A to return it. In the reading corner, a girl brings a book to her teacher.',
 '有一天，我不小心把妹妹最喜欢的杯子打破了。我很害怕，想把碎片藏起来，假装什么也没有发生。可是看到妹妹到处找杯子，我心里很难过。最后，我走到她面前，小声地说：“对不起，是我打破的。”妹妹看着我，过了一会儿才说：“没关系，你说真话，我就不生气了。”那天我明白了，做错事不可怕，可怕的是不敢承认。',
 [q('录像中的男孩捡到东西以后做了什么？', '换个问法：男孩在食堂看到了什么？他拿去了哪里？', 1),
  q('你认为做人为什么要诚实？', '换个问法：如果大家都不说真话，会怎么样？', 2),
  q('你有没有做错了事，然后勇敢地承认？请说一说。', '换个问法：有没有一次，你说了“对不起，是我做的”？', 3)])
clip('jL2tmF1C9AY', '同学之间互助友爱', 'school', '0:55',
 'A boy sitting alone on a bench is joined by a classmate, who carries his bag as they walk off together. In class, a girl who is stuck is helped by her classmates.',
 '上个星期，我的好朋友小明在体育课上伤了脚，走路很慢。下课的时候，我帮他把书包背到课室。他有一道数学题不明白，我也耐心地教他。小明不好意思地说：“谢谢你，总是麻烦你。”我说：“我们是好朋友呀！你上次也教我写作文呀。”同学之间互相帮助，学习就会更有趣，感情也会更好。',
 [q('说一说录像中的同学是怎样互相帮助的。', '换个问法：录像里，谁帮了谁？帮了什么？', 1),
  q('如果你的同学功课有困难，你会帮助他吗？为什么？', '换个问法：教同学，对你自己有没有好处？', 2),
  q('你的朋友帮过你吗？那时你的心情怎么样？', '换个问法：你有没有不会做、要请人帮忙的时候？', 3)])
clip('tOEQAie5C4I', '安全', 'safety', '0:56',
 'From the clip’s own description: a boy climbs the railing by the river to look in, next to a “deep water” sign; his friend runs over and pulls him down. Later two boys chase each other into an area under construction marked “danger”.',
 '星期天，我和表哥到河边的公园玩。表哥看到河边有一群小鱼，就想爬上栏杆去看。我连忙拉住他，指着旁边的告示牌说：“你看，这里是深水区，太危险了！”表哥看了看告示牌，吐了吐舌头，从栏杆上下来。后来，我们在草地上踢球，玩得很开心。我觉得，玩的时候一定要小心，安全最重要。',
 [q('说一说你在录像中看到的一件事。', '换个问法：录像里，戴眼镜的男孩爬上了哪里？他的同伴做了什么？', 1),
  q('你认为录像中的哪个孩子最值得我们学习？为什么？', '换个问法：哪个孩子做得对？他做了什么？', 2),
  q('你在外面玩的时候，会怎样注意安全？', '换个问法：在公园、游泳池或者马路边，你要小心什么？', 3)], own_q=True)
clip('ksFJcBhjgzQ', '敬老爱老', 'family', '1:00',
 'A boy sees the time and brings medicine and water to his grandmother in bed. A girl helps her grandmother fold the laundry.',
 '奶奶生病了，每天要按时吃药。我在本子上写下吃药的时间，时间一到，我就倒一杯温水，把药拿给奶奶。奶奶吃了药，摸摸我的头说：“好孩子，有你真好。”周末，我还陪奶奶一起折衣服，听她讲小时候的故事。爸爸说，奶奶照顾了我们很多年，现在轮到我们照顾她了。我觉得，敬老爱老是每个人都应该做到的。',
 [q('录像中的孩子是怎样照顾老人的？', '换个问法：男孩看了看时钟，然后做了什么？女孩呢？', 1),
  q('你觉得孩子应该怎样关心家里的老人？', '换个问法：你可以为祖父母做些什么？', 2),
  q('请说一说你和祖父母在一起的一件事。', '换个问法：上一次见到祖父母，你们一起做了什么？', 3)])
clip('Zkwqt1Sm_jM', '注意公路安全', 'safety', '1:00',
 'A cartoon: a mother and child cross the road; children wait at the traffic light for the green man before crossing.',
 '每天早上，我和妹妹走路去学校，一定要过一条大马路。到了路口，红灯亮着，车子开得很快。妹妹急着说：“快迟到了，我们跑过去吧！”我拉住她说：“不行！我们要等绿灯。”绿灯亮了，我们先看看左右两边，才走过马路。妈妈常常提醒我们：“慢一点没关系，安全最重要。”我会一直记住这句话。',
 [q('录像中的人是怎样过马路的？', '换个问法：他们看到红灯的时候做了什么？', 1),
  q('有人为了赶时间闯红灯。你对这种做法有什么看法？', '换个问法：快一点到，和安全，哪一个更重要？', 2),
  q('你平时过马路会注意些什么？', '换个问法：你和家人过马路的时候，会先做什么？', 3)])
clip('qApAkrys8Mk', '邻里关系', 'care', '1:11',
 'Neighbours in an HDB corridor knock on each other’s doors, pass things to each other and chat; one woman helps another carry her shopping bags home.',
 '农历新年快到了，妈妈做了很多饼干。她装了一盒，叫我送给隔壁的陈阿姨。陈阿姨打开门，看见饼干，高兴地说：“哇，好香啊！替我谢谢你妈妈。”过了几天，陈阿姨也送来了一些年糕。妈妈说：“以前我们见面只点点头，现在常常聊天，像一家人一样。”我想，邻居之间多关心对方，大家的感情就会越来越好。',
 [q('请说一说录像中的邻居是怎样相处的。', '换个问法：录像里，邻居们送了什么？帮了什么忙？', 1),
  q('现在很多邻居见面也不打招呼。你认为这是为什么？', '换个问法：大家太忙了吗？还是不认识对方？', 2),
  q('你可以做些什么，让邻居之间更亲近？', '换个问法：过节的时候，你可以为邻居做什么？', 2)])
clip('sBJLe51jjhs', '户外学习', 'nature', '0:58',
 'Students have a science lesson about plants in class, then go to a nature area and learn outdoors with worksheets.',
 '今天的科学课很特别，老师带我们到湿地公园上课。我们沿着木板路走，看见了水里的鱼、树上的鸟，还有一只四脚蛇在晒太阳。老师说：“这里的红树林是很多小动物的家。”同学们一边看，一边在学习单上写写画画。回到学校，大家都说，这是最有趣的一堂课，因为我们亲眼看到了书本上的东西。',
 [q('录像中的学生在课室外面做些什么？', '换个问法：学生们去了哪里？他们在看什么、写什么？', 1),
  q('你认为在户外学习比在课室里上课好吗？为什么？', '换个问法：在外面上课，有什么好处？有什么不方便？', 2),
  q('你去过哪个公园或者自然保护区？你在那里学到了什么？', '换个问法：你最近去了哪里，看到了什么动物或植物？', 3)])
clip('4sngExXDvW0', '节约用水', 'env', '1:00',
 'Someone washes dishes in a basin instead of under a running tap; water saved from the washing machine is used again, ending with a car being washed.',
 '有一天，我在厨房帮妈妈洗碗，水龙头一直开着，流个不停。妈妈说：“把碗放在盆里洗，就不会浪费那么多水了。”她还告诉我，洗米的水可以用来浇花。我想起老师说过，新加坡有一部分的水要从外国买来，每一滴水都很宝贵。从那天起，我洗手、刷牙的时候，都会记得把水龙头关小一点。',
 [q('录像中的人用了哪些方法节约用水？', '换个问法：录像里，洗碗的人用了什么？洗衣服的水后来拿去做什么？', 1),
  q('新加坡为什么要节约用水？', '换个问法：新加坡的水都是自己的吗？', 2),
  q('你家里还可以怎样节约用水？', '换个问法：洗澡、刷牙、洗碗的时候，可以怎么做？', 2)])
clip('-i4kBCnGTlg', '碗碟归还', 'civic', '5:09',
 'A short scene at a hawker centre about returning trays and crockery, at the start; most of the rest of the video is a still page.',
 '星期六晚上，我们一家到熟食中心吃晚饭。人很多，我们找了很久才找到位子。桌上还放着别人吃剩的碗碟，我们只好自己收拾。吃完以后，爸爸把托盘拿到归还处，我也帮忙把碗碟放好。旁边的小弟弟看见了，也学着把自己的碗拿去放。爸爸说：“自己的碗碟自己还，下一个人就可以坐得干干净净。”',
 [q('录像中的人在熟食中心做了什么？', '换个问法：吃完东西以后，录像里的人把碗碟拿去哪里？', 1),
  q('吃完东西以后，为什么要把碗碟和托盘放回去？', '换个问法：如果大家都不还碗碟，下一个人会怎么样？', 2),
  q('你和家人去熟食中心吃东西的时候，会怎么做？', '换个问法：上一次去熟食中心，你们吃完以后做了什么？', 3)])
clip('hJGq8i3trow', '停车场安全', 'safety', '4:38',
 'A short scene in an HDB car park: a car moving and reversing while people walk near it; the title also mentions the special parking lots for people who need them. Most of the rest of the video is a still page.',
 '上个星期天，我跟着爸爸去购物中心。在停车场里，一辆车正在倒车，一个小男孩却在车子后面跑来跑去。爸爸马上大声叫：“小心！”男孩的妈妈赶快把他拉开。爸爸停好车后对我说：“停车场里车子很多，司机不一定看得见小孩子，走路一定要靠边。”我还发现，有些车位是留给行动不便的人的，我们不应该占用。',
 [q('录像中的停车场里发生了什么事？', '换个问法：录像里，车子在做什么？人在哪里走？', 1),
  q('有些车位是留给行动不便的人的。如果有人随便停在那里，你有什么看法？', '换个问法：这些车位是给谁用的？别人停了，他们会怎么样？', 2),
  q('你走过停车场的时候，会注意些什么？', '换个问法：在停车场里，你会跑来跑去吗？为什么？', 3)])
clip('LmqWPYVIiSQ', '过马路', 'safety', '1:01',
 'A boy waits at a traffic light beside a “Keep our children safe on the road” banner; he does not cross on the red man, and crosses when the green man shows.',
 '放学后，我站在学校门口的交通灯前等过马路。红灯亮着，马路上没有车，旁边几个同学却已经跑了过去。他们回头叫我：“快过来呀，没有车！”我摇摇头，继续等。绿灯亮了，我才走过马路。第二天，老师在周会上说，有一个学生闯红灯，差点被车子撞到。我很庆幸自己遵守了交通规则。',
 [q('录像中的男孩在路口做了什么？', '换个问法：红灯的时候，男孩做了什么？绿灯呢？', 1),
  q('马路上没有车，男孩还是等绿灯。你觉得他做得对吗？为什么？', '换个问法：没有车，可以闯红灯吗？', 2),
  q('学校可以怎样让学生注意过马路的安全？', '换个问法：学校可以办什么活动，或者贴什么海报？', 2)])

GUIDES = [
 ('P2BOnoK3_Tg', 'PSLE Chinese Oral Guide for P6: e-oral 华文口试录像 (Part 1)', 'Learn Chinese with Eileen', '21:59'),
 ('c_7IkAwfKvI', 'PSLE Chinese Oral Conversation Made Easy (Part 1)', 'Learn Chinese with Eileen', '10:05'),
]
data = {'clips': C, 'guides': [list(g) for g in GUIDES],
        'more': ['psleoral.sg: 102 free topics, each with a reading passage of about 120 characters, three questions and model answers', 'https://psleoral.sg/chinese/']}
out = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'oral.js')
open(out, 'w', encoding='utf-8').write('// PSLE Chinese oral practice for the older girl. Built by tools/oral/oral.py.\nwindow.ORAL = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
# check passages: length and characters not on the 2015 P1-P6 list
s = open(os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'zi.js'), encoding='utf-8').read()
Z = json.loads(s[s.index('window.ZI = ') + 12:].strip().rstrip(';'))['lists']
v1 = set(''.join(l[2] + l[3] for l in Z['v1']['lessons']))
HZ = re.compile(r'[㐀-鿿]')
for c in C:
    n = len(HZ.findall(c['p'])); off = sorted(set(ch for ch in c['p'] if HZ.match(ch) and ch not in v1))
    allq = ''.join(x['q'] + ''.join(x['h']) for x in c['qs']); offq = sorted(set(ch for ch in allq if HZ.match(ch) and ch not in v1))
    print(c['t'], n, 'off:', ''.join(off), '| in questions:', ''.join(offq))
