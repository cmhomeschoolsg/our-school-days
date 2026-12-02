from lib import *
SETS = {}
def S(key, title, words, panels, what): SETS[key] = dict(title=title, words=words, panels=panels, what=what)

# A · 风筝 (kite stuck in a tree)
S('kite', '风筝挂在树上', ['放风筝', '兴高采烈', '一阵大风', '挂', '着急', '爬', '危险', '帮忙'], [
  svg(sky(), sun(), cloud(60, 40), ground(), tree(320, 230, 0.9),
      person(120, 262, 0.78, '#e8483b', girl=True, arms='reach_up', mood='laugh'), person(185, 262, 0.72, '#4a90d9', arms='wave', mood='laugh', legs='jump'),
      string(144, 140, 220, 70), kite(225, 60, 0.9), n=1),
  svg(sky(), cloud(40, 50, 1.2), cloud(150, 30), ground(), tree(320, 230, 0.9),
      '<path d="M20 90 q40 -10 60 4 M30 110 q50 -12 80 6 M15 130 q40 -8 60 2" fill="none" stroke="#666" stroke-width="2"/>',
      person(110, 262, 0.78, '#e8483b', girl=True, arms='reach_up', mood='shock'), string(134, 140, 300, 112), kite(300, 110, 0.75), marks(124, 128), n=2),
  svg(sky(), ground(), tree(300, 230, 1.0), kite(300, 120, 0.7),
      person(150, 262, 0.78, '#e8483b', girl=True, arms='point', mood='cry'), person(210, 262, 0.72, '#4a90d9', arms='head', mood='worry'), n=3),
  svg(sky(), ground(), tree(300, 230, 1.0), kite(300, 120, 0.7),
      person(292, 205, 0.72, '#4a90d9', arms='hug', mood='worry', legs='kneel', flip=True), person(150, 262, 0.78, '#e8483b', girl=True, arms='face', mood='shock'),
      person(60, 262, 1.0, '#2e8b57', pants='#556', mood='shock', arms='forward', cap='#2e8b57'), bubble(60, 70, 90, 34, '危险！', (-10, 22)), n=4),
  svg(sky(), ground(), tree(300, 230, 1.0), ladder(250, 230, 140), kite(345, 95, 0.7),
      person(300, 150, 0.95, '#2e8b57', pants='#556', arms='reach_up', mood='happy', cap='#2e8b57'),
      person(150, 262, 0.78, '#e8483b', girl=True, arms='hug', mood='worry'), person(205, 262, 0.72, '#4a90d9', arms='hold', mood='worry'), n=5),
  blank()], 'Two children fly a kite in the park; a strong wind blows it into a tree; the boy tries to climb the tree and a gardener stops him; the gardener brings a ladder to get the kite.')

# B · 钱包 (wallet dropped at the bus stop)
S('wallet', '捡到钱包', ['巴士站', '掉', '钱包', '追', '气喘吁吁', '着急', '交还', '感激'], [
  svg(sky(), hdb(250, 230, 140, 180), floor(), busstop(20, 230), bus(170, 232, 220, door_open=True),
      person(170, 262, 0.95, '#9b59b6', old=True, girl=True, skirt='#9b59b6', arms='forward', mood='neutral', legs='walk', flip=False),
      wallet(150, 255), person(70, 262, 0.78, '#f39c12', girl=True, mood='shock', arms='point'), marks(80, 130), n=1),
  svg(sky(), floor(), busstop(20, 230), '<g opacity=".95">' + bus(230, 232, 200) + '</g>', motion(240, 160, 3, -1),
      person(150, 262, 0.78, '#f39c12', girl=True, mood='worry', arms='forward', legs='run'), wallet(178, 190), bubble(150, 80, 120, 34, '婆婆！等一等！', (-6, 22)), n=2),
  svg(sky(), floor(), hdb(10, 230, 140, 160), bench(200, 262),
      person(240, 262, 0.78, '#f39c12', girl=True, mood='worry', arms='hold', legs='stand'), wallet(262, 196),
      thought(320, 80, '<rect x="300" y="70" width="40" height="20" fill="#f3c03a" stroke="#222"/>' + label(320, 86, '?', 14)), n=3),
  svg(floor(0, '#eef1f4'), person(260, 262, 1.0, '#2c3e50', mood='happy', arms='forward', flip=True), counter(160, 262, 200, '巴士转换站 · 服务处'),
      person(110, 262, 0.78, '#f39c12', girl=True, mood='neutral', arms='forward'), wallet(150, 202), n=4),
  svg(floor(0, '#eef1f4'), counter(250, 262, 140, '服务处'),
      person(110, 262, 0.95, '#9b59b6', old=True, girl=True, skirt='#9b59b6', arms='hug', mood='laugh'), person(190, 262, 0.78, '#f39c12', girl=True, mood='shut', arms='hold'),
      wallet(140, 200), marks(150, 92, 'heart'), n=5),
  blank()], 'An old woman drops her wallet as she gets on a bus; a girl picks it up and runs after the bus but it leaves; she takes the wallet to the bus interchange service counter; the old woman comes to the counter and thanks her.')

# C · 下雨 (sharing an umbrella)
S('rain', '一把雨伞', ['放学', '忘了', '倾盆大雨', '淋湿', '雨伞', '一起', '感冒', '关心'], [
  svg(sky('#e9eef3'), floor(), door(20, 230, 70, 150, '#c9d6e3'), label(55, 70, '学校', 14), clock(330, 50, 1, 30),
      person(170, 262, 0.78, '#4a90d9', mood='happy', arms='wave', legs='walk'), person(240, 262, 0.78, '#e67e22', girl=True, mood='happy', arms='down', legs='walk'),
      umbrella(240, 150, '#e74c3c', 0) if False else '', n=1),
  svg(sky('#b8c2cc'), raincloud(40, 30, 1.3), raincloud(220, 20, 1.5), rain(60), floor(),
      person(170, 262, 0.78, '#4a90d9', mood='shock', arms='head'), sweat(195, 130), person(260, 262, 0.78, '#e67e22', girl=True, mood='happy', arms='hold'), umbrella(285, 150, '#e74c3c'), n=2),
  svg(sky('#b8c2cc'), raincloud(60, 20, 1.5), rain(60, 7), floor(),
      person(150, 262, 0.78, '#4a90d9', mood='happy', arms='down'), person(215, 262, 0.78, '#e67e22', girl=True, mood='happy', arms='forward'), umbrella(185, 140, '#e74c3c', 40), n=3),
  svg(sky('#b8c2cc'), rain(70, 11), floor(), hdb(260, 230, 140, 190),
      person(120, 262, 0.78, '#4a90d9', mood='happy', arms='down', legs='walk'), person(178, 262, 0.78, '#e67e22', girl=True, mood='neutral', arms='forward', legs='walk'), umbrella(140, 140, '#e74c3c', 40),
      '<path d="M190 175 q4 10 0 20 M196 190 q4 8 0 16" fill="none" stroke="#5b8fc7" stroke-width="2"/>', n=4),
  svg(floor(0, '#f2ece2'), door(300, 262, 70, 160), label(335, 90, '#05-12', 12),
      person(130, 262, 0.78, '#4a90d9', mood='worry', arms='forward'), person(200, 262, 0.78, '#e67e22', girl=True, mood='sad', arms='face'), towel(160, 175),
      '<text x="215" y="110" font-size="18" font-family="sans-serif">哈啾！</text>', n=5),
  blank()], 'After school a boy finds it is raining and has no umbrella; a girl shares hers; on the way she holds it over him and her own shoulder gets wet; at the flat she sneezes and he gives her a towel.')

# D · 小猫 (a kitten stuck in a drain)
S('cat', '救小猫', ['组屋楼下', '喵喵', '水沟', '困住', '小心翼翼', '纸箱', '兽医', '温暖'], [
  svg(voiddeck(), floor(), drain(150, 250, 170), person(90, 262, 0.78, '#16a085', girl=True, mood='neutral', arms='down', legs='walk', look=1),
      '<text x="250" y="230" font-size="16" font-family="sans-serif">喵～喵～</text>', marks(110, 115, '?'), n=1),
  svg(voiddeck(), floor(), drain(110, 250, 200, open_from=200), cat(232, 290, 0.8, '#bbb'), '<rect x="200" y="272" width="110" height="8" fill="#4d4d4d"/><line x1="200" y1="280" x2="310" y2="280" stroke="#222" stroke-width="1.5"/>', person(170, 262, 0.78, '#16a085', girl=True, mood='worry', arms='pick', legs='kneel'), marks(160, 120), n=2),
  svg(floor(0, '#f2ece2'), door(260, 262, 70, 160), label(295, 90, '#03-08', 12),
      person(150, 262, 0.78, '#16a085', girl=True, mood='worry', arms='point', legs='run'), person(300, 262, 1.0, '#c0392b', girl=True, mood='shock', arms='down', skirt='#c0392b'), bubble(150, 70, 120, 34, '妈妈，快来！', (-6, 22)), n=3),
  svg(voiddeck(), floor(), drain(110, 250, 200, open_from=180),
      person(170, 262, 1.0, '#c0392b', girl=True, mood='worry', arms='pick', legs='kneel', skirt='#c0392b'), towel(212, 246), cat(214, 252, 0.7, '#bbb'),
      person(90, 262, 0.78, '#16a085', girl=True, mood='worry', arms='hug'), box(270, 262), n=4),
  svg(floor(0, '#eef6f2'), '<rect x="250" y="40" width="120" height="40" fill="#fff" stroke="#222" stroke-width="1.5"/>', label(310, 66, '动物诊所', 14),
      person(300, 262, 1.0, '#ecf0f1', mood='happy', arms='hug', flip=True), cat(300, 168, 0.8, '#bbb'),
      person(120, 262, 0.78, '#16a085', girl=True, mood='happy', arms='hug'), person(190, 262, 1.0, '#c0392b', girl=True, mood='happy', arms='down', skirt='#c0392b'), n=5),
  blank()], 'A girl hears mewing at the void deck; she finds a kitten stuck in a drain; she runs home to fetch her mother; her mother lifts it out with a towel into a box; they take it to an animal clinic.')

# E · 赛跑 (helping a runner who fell)
S('race', '运动会上', ['运动会', '起跑', '领先', '摔倒', '犹豫', '扶起', '最后一名', '掌声'], [
  svg(sky(), track(), '<rect x="0" y="150" width="400" height="80" fill="#9ecf8a"/>', '<path d="M0 150 h400" stroke="#222"/>',
      person(90, 262, 0.75, '#e74c3c', girl=True, mood='neutral', arms='run', legs='stand', skirt='#e74c3c'), person(160, 262, 0.75, '#3498db', girl=True, mood='neutral', arms='run', skirt='#3498db'),
      person(230, 262, 0.75, '#27ae60', girl=True, mood='neutral', arms='run', skirt='#27ae60'), person(330, 200, 1.0, '#333', mood='neutral', arms='up'), label(330, 30, '砰！', 18), n=1),
  svg(sky(), track(), '<rect x="0" y="150" width="400" height="80" fill="#9ecf8a"/>',
      person(270, 262, 0.75, '#3498db', girl=True, mood='happy', arms='run', legs='run', skirt='#3498db'), motion(255, 170),
      person(160, 262, 0.75, '#e74c3c', girl=True, mood='neutral', arms='run', legs='run', skirt='#e74c3c'), person(80, 262, 0.75, '#27ae60', girl=True, mood='neutral', arms='run', legs='run', skirt='#27ae60'), n=2),
  svg(sky(), track(), '<rect x="0" y="150" width="400" height="80" fill="#9ecf8a"/>',
      '<g transform="rotate(75 270 262)">' + person(270, 262, 0.75, '#3498db', girl=True, mood='cry', arms='up', skirt='#3498db') + '</g>',
      person(150, 262, 0.75, '#e74c3c', girl=True, mood='shock', arms='run', legs='run', skirt='#e74c3c'), marks(160, 130), n=3),
  svg(sky(), track(), '<rect x="0" y="150" width="400" height="80" fill="#9ecf8a"/>', finish(360),
      person(220, 262, 0.75, '#3498db', girl=True, mood='cry', arms='hug', legs='kneel', skirt='#3498db'), person(160, 262, 0.75, '#e74c3c', girl=True, mood='worry', arms='both_forward', skirt='#e74c3c'),
      person(330, 262, 0.75, '#27ae60', girl=True, mood='happy', arms='up', legs='run', skirt='#27ae60'), n=4),
  svg(sky(), track(), '<rect x="0" y="150" width="400" height="80" fill="#9ecf8a"/>', finish(300),
      person(220, 262, 0.75, '#3498db', girl=True, mood='happy', arms='hug', legs='walk', skirt='#3498db'), person(170, 262, 0.75, '#e74c3c', girl=True, mood='happy', arms='hug', legs='walk', skirt='#e74c3c'),
      '<rect x="0" y="78" width="400" height="44" fill="#c8ccd0" stroke="#222" stroke-width="1.5"/>', ''.join(person(30 + k*40, 118, 0.45, c, mood='laugh', arms='up') for k, c in enumerate(['#888', '#5b9bd5', '#c0392b', '#888', '#27ae60', '#f39c12'])), n=5),
  blank()], 'Three girls start a race; the girl in blue takes the lead; she falls and hurts herself; the girl in red stops to help her up while the green girl wins; the two walk over the finishing line together while the crowd claps.')

# F · 垃圾 (litter at the playground)
S('litter', '游乐场的垃圾', ['游乐场', '乱丢垃圾', '皱眉头', '捡起来', '分类', '回收箱', '称赞', '以身作则'], [
  svg(sky(), sun(), ground(), tree(350, 230, 0.7), '<rect x="140" y="120" width="10" height="110" fill="#e67e22" stroke="#222"/><path d="M150 125 l80 105" stroke="#e74c3c" stroke-width="8"/>',
      person(80, 262, 0.75, '#8e44ad', mood='happy', arms='down', legs='walk'), can(60, 200, 30), paper(110, 255), bottle(250, 255, 70), can(270, 255, 90), n=1),
  svg(sky(), ground(), '<rect x="140" y="120" width="10" height="110" fill="#e67e22" stroke="#222"/><path d="M150 125 l80 105" stroke="#e74c3c" stroke-width="8"/>',
      paper(110, 255), bottle(250, 255, 70), can(270, 255, 90), can(60, 258, 80),
      person(300, 262, 0.75, '#1abc9c', girl=True, mood='angry', arms='down'), person(350, 262, 0.75, '#e67e22', mood='angry', arms='point', flip=True), n=2),
  svg(sky(), ground(), '<rect x="140" y="120" width="10" height="110" fill="#e67e22" stroke="#222"/>',
      person(200, 262, 0.75, '#1abc9c', girl=True, mood='happy', arms='pick', legs='kneel'), paper(232, 255), person(300, 262, 0.75, '#e67e22', mood='happy', arms='pick', legs='kneel'), bottle(330, 255, 70), n=3),
  svg(sky(), ground(), bin_(120, 262, '#2d7dd2', '回收'), bin_(220, 262, '#27ae60', '一般'),
      person(80, 262, 0.75, '#1abc9c', girl=True, mood='happy', arms='forward'), bottle(110, 200), person(290, 262, 0.75, '#e67e22', mood='happy', arms='forward', flip=True), paper(240, 205), n=4),
  svg(sky(), ground(), tree(350, 230, 0.7),
      person(120, 262, 1.0, '#7f8c8d', old=True, mood='happy', arms='wave'), bubble(120, 60, 120, 34, '你们真棒！', (-6, 22)),
      person(210, 262, 0.75, '#1abc9c', girl=True, mood='shut', arms='down'), person(260, 262, 0.75, '#e67e22', mood='shut', arms='down'),
      person(320, 262, 0.75, '#8e44ad', mood='sad', arms='face', flip=True), n=5),
  blank()], 'A boy drops rubbish at the playground; two children see the mess and are upset; they pick it up; they sort it into recycling and general waste bins; an old man praises them while the boy who littered looks ashamed.')
