"""Put the guide's pictures beside the words they belong to (run after cards.py / build1.py, before lock.py).
python3 fixpics.py <lessons.json> <ig1|ar5|ar1>   (changes the file in place; safe to run twice)

extract.py places each picture by where it sits on the PDF page. When the guide's PDF uses one picture object in
several places, every copy is cut out and some land on the wrong step (8 Dec 2026: Mum found "line AB" shown with a
picture of line CD). Each fix below was checked by eye against the step's own words and the guide's page (8 Dec 2026). Small symbols drawn as pictures
(a line's arrow over two letters) are typed instead, so the letters always match the text: ↔{AB} is drawn as AB with a
double arrow above. Only picture names and our own markup are here, never the guide's words.

Each lesson has a list of steps, done in order:
  ('rm', name)               take the picture away wherever it is in the lesson
  ('add', card, sub, name)   put it at the end of that card's text (sub '' ) or of that part (sub 'a', 'b', ...)
  ('swap', name, text)       type text in place of the picture
  ('re', pattern, text)      a clean-up anywhere in the lesson (page headers that crept into the text)"""
import json, re, sys

PAGEHEAD = r'\s*beauty truth & Mathematics in a M A T H Charlotte Mason Education A R I T H M E T I C Y E A R \d • T E R M \d'
FIX = {'ig1': {
    # ---- Intro to Geometry, Year 1 (ig1)
    'IGT1W1L1': [('rm', 'gd1-p24-3'), ('add', 11, '', 'gd1-p24-3'),       # the line AB with arrows: after the sentence, not inside it
                 ('swap', 'gd1-p24-1', '↔{AB}')],                          # "line AB": typed (the picture said CD)
    'IGT1W9L1': [('rm', '@gd1-p39-1'), ('add', 3, 'a', '@gd1-p39-1')],     # "Notice CD to the right"
    'IGT2W1L1': [('rm', '@gd1-p52-1'), ('rm', '@gd1-p52-2'), ('rm', '@gd1-p52-3'),
                 ('add', 3, 'a', '@gd1-p52-1'),                            # Fig. 1 with concentric circles
                 ('add', 3, 'b', '@gd1-p52-2'), ('add', 3, 'b', '@gd1-p52-3')],  # Figs. 2 and 3 with non-intersecting
    'IGT2W2L1': [('rm', '@gd1-p56-1'), ('add', 6, 'a', '@gd1-p56-1')],     # tick marks: "Use the diagram to the right"
    'IGT2W7L1': [('rm', '@gd1-p65-1'), ('rm', '@gd1-p66-3'), ('rm', '@gd1-p66-4'),
                 ('add', 2, 'b', '@gd1-p65-1'), ('add', 2, 'c', '@gd1-p66-3'), ('add', 2, 'd', '@gd1-p66-4'),  # the L, then each turn
                 ('re', r'⟬gd1-p66-1⟭\s*AB', '↔{AB}'), ('re', r'⟬gd1-p66-2⟭\s*CD', '↔{CD}')],   # the arrows sat over the typed letters
    'IGT2W10L1': [('rm', '@gd1-p73-1'), ('add', 2, 'b', '@gd1-p73-1')],   # lines AB and CD crossing at O
    'IGT3W1L1': [('rm', '@gd1-p86-1'), ('rm', '@gd1-p86-2'), ('rm', '@gd1-p86-3'), ('rm', '@gd1-p86-4'),
                 ('add', 3, 'a', '@gd1-p86-1'), ('add', 3, 'a', '@gd1-p86-3')],   # "how we show ∠A ≅ ∠B"
    'IGT3W3L1': [('rm', '@gd1-p89-1'), ('rm', '@gd1-p89-2'), ('rm', '@gd1-p89-3'), ('rm', '@gd1-p89-4'),
                 ('add', 1, 'b', '@gd1-p89-1'), ('add', 1, 'd', '@gd1-p89-3')],   # ∠POR, then the bisected angle beside "angle bisector"
    'IGT3W5L1': [('rm', '@gd1-p94-%d' % i) for i in range(1, 10)] +
                [('add', 4, 'a', '@gd1-p94-1'),                            # the 10° turn
                 ('add', 6, '', '@gd1-p94-5'),                             # "draw a picture of what happened": both turn 25°
                 ('add', 6, 'c', '@gd1-p94-9')],                           # paths ℓ and m
}, 'ar5': {
    # ---- Arithmetic, Year 5 (ar5)
    'T1W2L4': [('rm', '@gd5-p43-1'), ('rm', '@gd5-p43-2'), ('rm', '@gd5-p43-3'), ('rm', '@gd5-p43-4'),
               ('add', 2, 'e', '@gd5-p43-1'), ('add', 3, 'c', '@gd5-p43-3')],     # 5,380–5,390, then 5,300–5,400
    'T1W6L2': [('rm', 'gd5-p70-1'), ('rm', 'gd5-p70-2'), ('add', 3, 'a', 'gd5-p70-1'), ('add', 3, 'b', 'gd5-p70-2'),  # each rectangle after its sentence
               ('rm', '@gd5-p70-3'), ('rm', '@gd5-p70-4'), ('rm', '@gd5-p70-5'), ('rm', '@gd5-p70-6'),
               ('add', 3, 'g', '@gd5-p70-3'), ('add', 3, 'h', '@gd5-p70-5'),     # 2( ), then 2(3 + 4)
               ('rm', '@gd5-p71-1'), ('rm', '@gd5-p71-2'), ('rm', '@gd5-p71-3'), ('rm', '@gd5-p71-4'),
               ('add', 4, 'd', '@gd5-p71-1'), ('add', 7, 'd', '@gd5-p71-3')],    # 8 + 12, then 6 + 12
    'T1W7L2': [('rm', '@gd5-p77-1'), ('add', 3, 'c', '@gd5-p77-1')],      # 8 → 2, 4 first; the whole tree at "break down 4"
    'T2W8L3': [('rm', 'gd5-p181-1'), ('rm', 'gd5-p181-2'), ('add', 4, 'b', 'gd5-p181-2'), ('add', 4, 'b', 'gd5-p181-1')],
    'T3W8L1': [('rm', '@gd5-p265-1'), ('rm', '@gd5-p265-2'), ('rm', '@gd5-p265-3'), ('rm', '@gd5-p265-4'),
               ('add', 2, 'c', '@gd5-p265-1'), ('add', 3, 'c', '@gd5-p265-3')],   # 4 to 5, then 4.5 to 4.6
    'T3W10L2': [('rm', 'gd5-p284-3'), ('rm', 'gd5-p284-4'), ('add', 3, 'a', 'gd5-p284-3'), ('add', 3, 'a', 'gd5-p284-4')],
}, 'ar1': {
    # ---- Arithmetic, Year 1 (ar1)
    'T1W12E': [('re', PAGEHEAD, ''), ('rm', '@gd1y-p113-1'), ('rm', 'gd1y-p113-1')],   # the page's footer and its picture
    'T2W12E': [('re', PAGEHEAD, ''), ('rm', '@gd1y-p194-1'), ('rm', 'gd1y-p194-1')],
    'T3W3L2': [('rm', '@gd1y-p226-3')],                                   # the same page twice
    'T3W3R': [('rm', '@gd1y-p226-4')],
}}

def tag(n): return '⟬' + n + '⟭'

def texts(o):
    """every text in a lesson, as [dict, key] pairs"""
    if isinstance(o, dict):
        for k, v in o.items():
            if isinstance(v, str): yield o, k
            else: yield from texts(v)
    elif isinstance(o, list):
        for v in o: yield from texts(v)

def tidy(t): return re.sub(r'[ \t]{2,}', ' ', t).strip()

def fix(D, name):
    done = 0
    for T in D['terms']:
        for W in T['weeks']:
            for L in W['lessons']:
                for f in FIX[name].get(L['code'], []):
                    if f[0] == 'add':
                        _, ci, sk, n = f; c = L['cards'][ci]; o = c if not sk else next(s for s in c['subs'] if s['k'] == sk)
                        if tag(n) not in o['t']: o['t'] = tidy(o['t'] + ' ' + tag(n)); done += 1   # (a picture moved again counts again)
                        continue
                    for o, k in texts(L['cards']):
                        t = o[k]
                        if f[0] == 'rm': t = t.replace(tag(f[1]), '')
                        elif f[0] == 'swap': t = t.replace(tag(f[1]), f[2])
                        elif f[0] == 're': t = re.sub(f[1], f[2], t)
                        if t != o[k]: o[k] = tidy(t); done += 1
    return done

if __name__ == '__main__':
    D = json.load(open(sys.argv[1])); n = fix(D, sys.argv[2])
    json.dump(D, open(sys.argv[1], 'w'), ensure_ascii=False); print('changed', n, 'places')
