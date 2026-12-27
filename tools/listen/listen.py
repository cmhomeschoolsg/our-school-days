# 听力 practice for the older girl: short pieces written by Claude in the shapes the PSLE listening paper uses
# (announcements, conversations, messages, broadcasts), each read aloud by the iPad's Chinese voice, with 3-option questions.
import json, os, re
L = []
def item(kind, title, text, qs): L.append({'k': kind, 't': title, 'x': text, 'q': [list(q) for q in qs]})
item('通告', '学校通告',
 '各位同学，请注意。下个星期五，六年级的同学要到植物园上户外学习课。请大家在早上七点半以前到学校礼堂集合。记得穿运动服，带水壶和帽子。如果那天下雨，活动会改到下个星期三。谢谢大家。',
 [('这则通告主要是告诉同学什么？', ['户外学习课的安排', '运动会的时间', '礼堂开放的时间'], 0),
  ('如果那天下雨，会怎么样？', ['活动取消', '活动改到下个星期三', '活动改在礼堂进行'], 1)])
item('对话', '周末的计划',
 '哥哥：小文，星期六上午你要做什么？\n小文：我要先把华文作业做完，然后陪奶奶去巴刹买菜。\n哥哥：下午呢？我们一起去打羽毛球，好吗？\n小文：好啊！不过我四点要去上钢琴课，我们三点以前要回家。',
 [('小文星期六上午要做什么？', ['打羽毛球', '做作业，再陪奶奶买菜', '上钢琴课'], 1),
  ('他们为什么要在三点以前回家？', ['小文要去上钢琴课', '奶奶要去买菜', '下午会下雨'], 0)])
item('广播', '地铁站广播',
 '各位乘客请注意，由于信号出现问题，往樟宜机场方向的列车会延误大约十五分钟。赶时间的乘客可以在车站外搭乘免费巴士。我们为带来的不便感到抱歉。',
 [('列车为什么会延误？', ['下大雨', '信号出现问题', '有乘客生病'], 1),
  ('赶时间的乘客可以怎么做？', ['搭免费巴士', '走路去机场', '等下一个小时'], 0)])
item('留言', '电话留言',
 '喂，美玲，我是陈老师。明天的华文补习课改到下午三点，地点还是在图书馆二楼。请你带上上次的作文本，我们要一起看看你写的那篇作文。如果你不能来，请打电话告诉我。谢谢！',
 [('陈老师为什么打电话给美玲？', ['告诉她补习课的时间改了', '请她去图书馆借书', '问她作文写好了没有'], 0),
  ('美玲明天要带什么？', ['图书馆的书', '作文本', '电话'], 1)])
item('新闻', '社区新闻',
 '上个周末，一群中学生在组屋区举办了“旧书交换日”。居民可以拿一本旧书，换一本别人的书。活动一共收到了五百多本书。一位老伯伯说，他换到了一本小时候读过的故事书，觉得非常开心。',
 [('这个活动叫什么？', ['旧书交换日', '图书馆开放日', '故事比赛'], 0),
  ('老伯伯为什么觉得非常开心？', ['他卖出了很多书', '他换到了小时候读过的书', '他认识了很多中学生'], 1)])
item('介绍', '介绍一个地方',
 '牛车水是新加坡的一个老区。很久以前，这里没有自来水，人们要用牛车把水运来，所以叫作“牛车水”。现在，这里有很多老店屋、小吃和庙宇。每到农历新年，街上挂满了红灯笼，非常热闹。',
 [('“牛车水”这个名字是怎么来的？', ['以前这里有很多牛', '以前人们用牛车运水来这里', '这里的人喜欢喝水'], 1),
  ('农历新年的时候，牛车水怎么样？', ['很安静', '挂满了红灯笼，很热闹', '店屋都关门了'], 1)])
item('对话', '在图书馆',
 '女孩：请问，这本书我可以借多久？\n图书馆员：你可以借三个星期。如果还没看完，可以上网再借一次。\n女孩：如果晚还书，要罚钱吗？\n图书馆员：要的，所以请准时还书。',
 [('这本书可以借多久？', ['一个星期', '两个星期', '三个星期'], 2),
  ('如果没看完，女孩可以怎么做？', ['上网再借一次', '把书买下来', '请朋友帮她还'], 0)])
item('天气', '天气报告',
 '今天下午，全岛大部分地区会有雷雨，气温在二十五度到三十二度之间。气象局提醒大家，雷雨的时候不要在空旷的地方逗留，也不要在树下躲雨。明天早上天气会好转。',
 [('今天下午的天气怎么样？', ['晴天', '有雷雨', '很冷'], 1),
  ('雷雨的时候，大家不应该做什么？', ['在家里看书', '在树下躲雨', '关好窗户'], 1)])


# Real recordings (human voices) on YouTube, looked at Dec 2026.
# Ruixing Active Chinese Centre: 5 mock papers; the video is the audio only, the papers and answers are a free download (email needed).
# Maomao Chinese: past PSLE listening papers, re-recorded by the channel (not the original SEAB audio); questions and options are on screen; no answers except 2024.
REAL = [
 ('NHbmqOC3I0Q', '模拟测验一', 'ruixing', ''), ('n0gUQQJCGKQ', '模拟测验二', 'ruixing', ''), ('9TkdmLPgV30', '模拟测验三', 'ruixing', ''),
 ('CuoDqc3ycc8', '模拟测验四', 'ruixing', ''), ('EGH-oFauZDQ', '模拟测验五', 'ruixing', ''),
 ('cr9XCIz5N3c', '小六听力练习（一）', 'maomao', ''), ('Dt_tg7SxtmY', '小六听力练习（二）', 'maomao', ''),
 ('Af1sBvfPsQY', 'PSLE 试题样本 (specimen)', 'maomao', ''),
 ('B5EUDU5qMnY', 'PSLE 2016', 'maomao', ''), ('E8oEDQxrsNs', 'PSLE 2017', 'maomao', ''), ('P_Hx6ezV56c', 'PSLE 2018', 'maomao', ''),
 ('I-yPFWPo3Dg', 'PSLE 2019', 'maomao', ''), ('FGbd075Pw1E', 'PSLE 2020', 'maomao', ''), ('m4wlxPeewE0', 'PSLE 2021', 'maomao', ''),
 ('TJk7YOT6Ggg', 'PSLE 2022', 'maomao', ''), ('xR-bO9IuAtg', 'PSLE 2023', 'maomao', ''), ('u0Gw5qL_ms4', 'PSLE 2024', 'maomao', 'q_VkcNlhJ_4'),
]
SRC = {
 'ruixing': ['Ruixing Active Chinese Centre', 'Mock papers written by the centre (not real PSLE papers). The video is the sound only: print the paper first. Papers with answers and explanations are free from https://learning.ruixingchinese.com.sg/listening (they ask for an email address).'],
 'maomao': ['Maomao Chinese 猫猫华文', 'Past PSLE listening papers, read again by the channel (not the original exam recording). The questions and choices are on the screen: pause to read them. The channel gives no answers, except a separate answers video for 2024.'],
}
# the typed questions locked by lock.py: only how many and where the answers come from
_lk = os.path.join(os.path.dirname(__file__), 'locked.json')
QS = json.load(open(_lk, encoding='utf-8')) if os.path.exists(_lk) else {}
out = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'listen.js')
open(out, 'w', encoding='utf-8').write('// 听力 practice for the older girl. Built by tools/listen/listen.py.\nwindow.LISTEN = ' + json.dumps({'items': L, 'real': [list(r) for r in REAL], 'src': SRC, 'qs': QS}, ensure_ascii=False, separators=(',', ':')) + ';\n')
s = open(os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'zi.js'), encoding='utf-8').read()
Z = json.loads(s[s.index('window.ZI = ') + 12:].strip().rstrip(';'))['lists']; v1 = set(''.join(l[2] + l[3] for l in Z['v1']['lessons']))
for it in L: print(it['t'], len(re.findall(r'[㐀-鿿]', it['x'])), ''.join(sorted(set(c for c in it['x'] + json.dumps(it['q'], ensure_ascii=False) if re.match(r'[㐀-鿿]', c) and c not in v1))))
