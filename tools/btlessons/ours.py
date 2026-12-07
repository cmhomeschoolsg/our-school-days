"""Our own practice sheets, made where the guide links to a page we can't bring into the app (a paid site or an online-only
practice). Each is in the style of the original and clearly marked as ours. Every answer is worked out here by the computer.
python3 ours.py <outdir>  -> <outdir>/ours-*.png and ours.json"""
import sys, json, os
from fractions import Fraction as F
from PIL import Image, ImageDraw, ImageFont
OUT = sys.argv[1]
W, H = 935, 1210
FT = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'; FN = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
def font(p, s): return ImageFont.truetype(p, s)
def fs(x):
    x = F(x)
    if x.denominator == 1: return str(x.numerator)
    w, r = divmod(x.numerator, x.denominator)
    return ('%d %d/%d' % (w, r, x.denominator)) if w else '%d/%d' % (r, x.denominator)
def wrap(d, text, f, width):
    out = []
    for para in text.split('\n'):
        line = ''
        for w in para.split(' '):
            t = (line + ' ' + w).strip()
            if d.textlength(t, font=f) > width and line: out.append(line); line = w
            else: line = t
        out.append(line)
    return out
def pages(sid, title, intro, items, gap, note, key=False):
    """items: list of (question, answer). Returns list of page names."""
    names = []; i = 0; pg = 0
    while i < len(items) or (pg == 0):
        im = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(im)
        d.text((60, 50), title + ('  ·  Answers' if key else ''), font=font(FT, 30), fill='black')
        d.line((60, 95, W - 60, 95), fill='black', width=4); y = 115
        for l in wrap(d, intro, font(FN, 19), W - 120): d.text((60, y), l, font=font(FN, 19), fill='#333'); y += 27
        y += 12
        while i < len(items):
            q, a = items[i]; ls = wrap(d, '%d)  %s' % (i + 1, q), font(FN, 21), W - 140)
            need = len(ls) * 30 + (40 if key else gap)
            if y + need > H - 70: break
            for l in ls: d.text((60, y), l, font=font(FN, 21), fill='black'); y += 30
            if key: d.text((95, y), a, font=font(FT, 21), fill='#1a7f37'); y += 40
            else: y += gap
            i += 1
        for m, l in enumerate(wrap(d, note, font(FN, 14), W - 120)): d.text((60, H - 60 + m * 18), l, font=font(FN, 14), fill='#888')
        name = '%s-%s%d' % (sid, 'k' if key else 'p', pg); im.save(os.path.join(OUT, name + '.png')); names.append(name); pg += 1
        if not items: break
    return names
NOTE = 'Made for Our School Days in place of a page we can\'t open here (%s). Not the original.'
S = []
def sheet(sid, title, intro, items, gap, src, match, about=''):
    p = pages(sid, title, intro, items, gap, NOTE % src); k = pages(sid, title, intro, items, gap, NOTE % src, key=True)
    S.append({'id': sid, 'kind': 'ext', 'ours': 1, 'title': title + ' (our version)', 'match': match, 'codes': [], 'pages': p, 'keys': k, 'w': W, 'h': H, 'src': 'Made by us, because the original (' + src + ') can\'t open here', 'about': about})

# 1. Distributive property (in place of Education.com's "Properties of Multiplication: Distributive")
dp = [(3, 4, 2), (5, 6, 3), (2, 7, 8), (4, 10, 5), (6, 3, 9), (7, 20, 4), (8, 5, 6), (9, 10, 2), (3, 40, 7), (5, 12, 8)]
items = [('%d × (%d + %d) = (%d × ___) + (%d × ___) = ___' % (a, b, c, a, a), '(%d × %d) + (%d × %d) = %d + %d = %d' % (a, b, a, c, a * b, a * c, a * (b + c))) for a, b, c in dp[:6]]
items += [('Use the distributive property to work out %d × %d. Split %d into tens and units first.' % (a, n, n), '%d × (%d + %d) = %d + %d = %d' % (a, n - n % 10, n % 10, a * (n - n % 10), a * (n % 10), a * n)) for a, n in ((6, 47), (8, 23), (4, 65), (7, 38))]
sheet('ours-dist', 'Distributive Property', 'Write each one the long way, then work it out. Show your working. Remember: the number outside the brackets is shared (multiplied) with each number inside.', items, 70, 'Education.com, which needs a login', ['distributive property worksheet', 'distributive property (ar.y5.t1.w5): worksheet', 'third worksheet on this site'])

# 2. Factoring with the distributive property (in place of Education.com's "Factor Using the Distributive Property")
from math import gcd
fp = [(12, 18), (8, 20), (15, 25), (14, 21), (24, 36), (30, 45), (16, 40), (27, 18), (35, 50), (32, 16), (42, 28), (60, 48)]
items = [('%d + %d = ___ ( ___ + ___ )' % (a, b), '%d(%d + %d)   [greatest common factor %d]' % (gcd(a, b), a // gcd(a, b), b // gcd(a, b), gcd(a, b))) for a, b in fp]
sheet('ours-factor', 'Factoring with the Distributive Property', 'Pull out the greatest common factor and write what is left inside the brackets. Check by multiplying back out.', items, 45, 'Education.com, which needs a login', ['factoring worksheet 2', 'factoring worksheet', 'factoring (ar.y5.t1.w6): online practice', 'here is some extra practice if needed'])

# 3. Metric length (in place of LiveWorksheets' "Metric Length Practice")
ml = [('cm', 'mm', 7, 70), ('m', 'cm', 4, 400), ('km', 'm', 3, 3000), ('mm', 'cm', 90, 9), ('cm', 'm', 500, 5), ('m', 'km', 6000, 6), ('m', 'cm', F(5, 2), 250), ('cm', 'mm', F(13, 2), 65), ('km', 'm', F(3, 2), 1500), ('mm', 'm', 2000, 2)]
items = [('%s %s = ____ %s' % (fs(v).replace(' ', ' and ') if not isinstance(v, int) else v, a, b), '%s %s' % (r, b)) for a, b, v, r in ml]
items += [('A ribbon is 2 m 35 cm long. How many centimetres is that?', '235 cm'), ('Which is longer: 1,250 m or 1 km 200 m? By how much?', '1,250 m, by 50 m')]
sheet('ours-metric', 'Metric Length Practice', '10 mm = 1 cm   ·   100 cm = 1 m   ·   1,000 m = 1 km.  Change each length.', items, 42, 'LiveWorksheets, which only works online', ['metric length practice'])

# 4. Order of operations maze (in place of Super Teacher Worksheets' "Order of Operations Maze")
# A grid of boxes. Each box has a label and a sum. Work out the sum in START; your answer is the label of the next box.
# Wrong answers made by working left to right lead to dead-end boxes (marked "Oops! Go back and check.").
def ev(e): return eval(e.replace('×', '*').replace('÷', '/').replace('−', '-'))
path = ['3 + 4 × 2', '(11 − 5) × 3', '18 ÷ 3 + 7', '13 − 2 × 4', '5 × (6 − 2)', '20 ÷ (2 + 3) × 4', '16 + 9 ÷ 3', '(19 + 2) ÷ 7 × 9', '27 − 12 ÷ (4 − 1)', '23 − (4 + 3) × 2', '9 × 6 ÷ 2 + 1']
vals = [ev(e) for e in path]; assert all(v == int(v) for v in vals); vals = [int(v) for v in vals]
assert len(set(vals)) == len(vals), vals
wrong = {14: '3 + 4 × 2 done left to right', 22: '13 − 2 × 4 done left to right', 5.0: ''}
def leftright(e):
    t = e.replace('(', '').replace(')', '').split(' '); v = float(t[0])
    for k in range(1, len(t), 2):
        o, n = t[k], float(t[k + 1]); v = v + n if o == '+' else v - n if o == '−' else v * n if o == '×' else v / n
    return v
dead = sorted(set(int(leftright(e)) for e in path if '(' not in e and leftright(e) == int(leftright(e)) and int(leftright(e)) not in vals))[:5]
cells = [('START', path[0])] + [(str(vals[k - 1]), path[k]) for k in range(1, len(path))] + [(str(vals[-1]), 'FINISH! Well done.')] + [(str(x), 'Oops! Go back and check.') for x in dead]
import random; rnd = random.Random(7); first, rest = cells[0], cells[1:]; rnd.shuffle(rest); cells = [first] + rest
cols = 4; rows = (len(cells) + cols - 1) // cols
im = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(im)
d.text((60, 50), 'Order of Operations Maze', font=font(FT, 30), fill='black'); d.line((60, 95, W - 60, 95), fill='black', width=4)
y = 115
for l in wrap(d, 'Start at START. Work out its sum (brackets first, then × and ÷ from left to right, then + and − from left to right). Your answer is the label of the next box. Keep going until you reach FINISH. Draw a line from box to box.', font(FN, 19), W - 120): d.text((60, y), l, font=font(FN, 19), fill='#333'); y += 27
top = y + 20; cw = (W - 120) // cols; ch = min(150, (H - 90 - top) // rows)
for k, (lab, e) in enumerate(cells):
    x0 = 60 + (k % cols) * cw; y0 = top + (k // cols) * ch
    d.rounded_rectangle((x0 + 6, y0 + 6, x0 + cw - 6, y0 + ch - 6), 14, outline='black', width=3, fill='#fff7e0' if lab == 'START' else 'white')
    d.text((x0 + 18, y0 + 14), lab, font=font(FT, 24), fill='#b3261e')
    for m, l in enumerate(wrap(d, e, font(FN, 20), cw - 40)): d.text((x0 + 18, y0 + 56 + m * 26), l, font=font(FN, 20), fill='black')
for m, l in enumerate(wrap(d, NOTE % 'Super Teacher Worksheets, which needs a paid login', font(FN, 14), W - 120)): d.text((60, H - 60 + m * 18), l, font=font(FN, 14), fill='#888')
im.save(os.path.join(OUT, 'ours-maze-p0.png'))
key = ['START: %s = %d' % (path[0], vals[0])] + ['Box %d: %s = %d' % (vals[k - 1], path[k], vals[k]) for k in range(1, len(path))] + ['Box %d: FINISH' % vals[-1]]
kp = pages('ours-maze', 'Order of Operations Maze', 'The path through the maze:', [(t, '') for t in key], 0, NOTE % 'Super Teacher Worksheets, which needs a paid login', key=True)
S.append({'id': 'ours-maze', 'kind': 'ext', 'ours': 1, 'title': 'Order of Operations Maze (our version)', 'match': ['order of operations maze'], 'codes': [], 'pages': ['ours-maze-p0'], 'keys': kp, 'w': W, 'h': H, 'src': 'Made by us, because the original (Super Teacher Worksheets, which needs a paid login) can\'t open here'})

# 5. Order of operations online practice
oo = ['24 ÷ 6 + 2 × 5', '(7 + 5) × 3 − 10', '100 − 8 × (9 − 4)', '36 ÷ (2 + 4) × 3', '5 + 3 × 4 − 6 ÷ 2', '(15 − 3) ÷ 4 + 9', '8 × (2 + 3) − 4 × 5', '50 − (6 + 4) × 3', '72 ÷ 9 × 2 + 1', '4 × 25 − 64 ÷ 8']
items = [(e + '  =  ___', '%d' % eval(e.replace('×', '*').replace('÷', '//').replace('−', '-'))) for e in oo]
sheet('ours-ooo', 'Order of Operations Practice', 'Work out each one. Show each small step starting with =, as on the Order of Attack sheet.', items, 55, 'Khan Academy, which only works online', ['order of operations (ar.y5.t1.w4): online practice'])

# 6. Dividing fractions word problems (in place of Education.com's)
dv = [('A baker has 6 cups of flour. Each batch of rolls needs 3/4 cup. How many batches can she make?', 6, F(3, 4)),
      ('Ribbon 5 m long is cut into pieces 1/2 m long. How many pieces?', 5, F(1, 2)),
      ('A jug holds 3 litres. A glass holds 1/4 litre. How many glasses can be filled?', 3, F(1, 4)),
      ('4 pizzas are cut so that each piece is 1/6 of a pizza. How many pieces are there?', 4, F(1, 6)),
      ('A path is 9/10 km long. It is marked every 3/10 km. How many sections are there?', F(9, 10), F(3, 10)),
      ('Mum has 2/3 of a cake. Each slice is 1/6 of the whole cake. How many slices can she cut?', F(2, 3), F(1, 6)),
      ('A rope 7 1/2 m long is cut into pieces 1 1/2 m long. How many pieces?', F(15, 2), F(3, 2)),
      ('3/4 of a pan of brownies is shared equally among 3 friends. What fraction of the pan does each get?', F(3, 4), 3)]
items = [(q, '%s ÷ %s = %s' % (fs(a), fs(b), fs(F(a) / F(b)))) for q, a, b in dv]
sheet('ours-divfrac', 'Dividing Fractions Word Problems', 'Draw a picture for each one first, then write the division and the answer.', items, 80, 'Education.com, which needs a login', ['dividing fractions word problems', 'fraction division word problems'])

# 7. Multi-step word problems (in place of Super Teacher Worksheets' "Multiple Step, Advanced #1")
ms = [('A shop sells pencils at 35 cents each. Emma buys 6 pencils and pays with a $5 note. How much change does she get?', '$5.00 − 6 × $0.35 = $5.00 − $2.10 = $2.90'),
      ('There are 4 shelves with 28 books each. 17 books are lent out. How many books are left on the shelves?', '4 × 28 − 17 = 112 − 17 = 95 books'),
      ('A family drives 186 km in the morning and 3 times as far in the afternoon. How far do they drive altogether?', '186 + 3 × 186 = 186 + 558 = 744 km'),
      ('Tickets cost $12 for adults and $7 for children. How much do 2 adults and 3 children pay?', '2 × $12 + 3 × $7 = $24 + $21 = $45'),
      ('A baker makes 240 buns. She packs them in bags of 8 and sells each bag for $3. How much money does she make?', '240 ÷ 8 = 30 bags; 30 × $3 = $90'),
      ('Emily saves $4 a week for 9 weeks, then spends $15. How much does she have left?', '9 × $4 − $15 = $36 − $15 = $21')]
for q, a in ms: pass
sheet('ours-multistep', 'Multi-Step Word Problems', 'Each problem needs more than one step. Write each step, then the answer with its unit.', ms, 110, 'Super Teacher Worksheets, which needs a paid login', ['multiple step, advanced #1'])
json.dump(S, open(os.path.join(OUT, 'ours.json'), 'w'), ensure_ascii=False, indent=0)
print(len(S), 'sheets')
