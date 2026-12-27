# Build data/news.js from bank.py, guide.py and every month file m*.py.
# Run from this folder:  python3 build.py
# Prints: characters in the older girl's text that are not on the 2015 《欢乐伙伴》 P1-P6 list (each must be glossed in 'words'),
# and the pinyin of every word with a character that has more than one reading, to check by eye.
import sys, os, re, json, glob, importlib.util
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from py import toks, sandhi
from pypinyin import pinyin, Style
from bank import BANK
from guide import GUIDE
ROOT = os.path.join(os.path.dirname(__file__), '..', '..', '..')
HZ = re.compile(r'[㐀-鿿]')

# Words whose reading pypinyin gets wrong here: (word, [pinyin per char])
FIX = [('还一个','huán yí gè'), ('还瓶子','huán píng zi'), ('还得','hái děi'), ('停放处','tíng fàng chù'), ('只差','zhǐ chà'),
       ('冰棒棍','bīng bàng gùn'), ('空瓶子','kōng píng zi'), ('空罐子','kōng guàn zi'), ('得通过','děi tōng guò'),
       ('负责任地','fù zé rèn de'), ('看得出','kàn de chū'), ('合作得好','hé zuò de hǎo'), ('想得快','xiǎng de kuài'), ('最长','zuì cháng'), ('天长了','tiān cháng le'), ('长和最','cháng hé zuì'), ('一千','yì qiān'), ('一天晚上','yì tiān wǎn shang'), ('东西','dōng xi'),
       ('着了火','zháo le huǒ'), ('医生发现','yī shēng fā xiàn'), ('一万','yí wàn'), ('一只','yì zhī'), ('一个6岁','yí gè')]
POLY = set('还得只处差重长行发种着了地为更调分空数便量少都要好教')

def load(path):
    spec = importlib.util.spec_from_file_location(os.path.basename(path)[:-3], path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

def zi_lists():
    s = open(os.path.join(ROOT, 'data', 'zi.js'), encoding='utf-8').read()
    Z = json.loads(s[s.index('window.ZI = ') + 12:].strip().rstrip(';'))['lists']
    v1 = set(''.join(l[2] + l[3] for l in Z['v1']['lessons']))
    k2 = [k for k in Z if k != 'v1'][0]
    v2 = set(''.join(l[2] + l[3] for l in Z[k2]['lessons']))
    return v1, v2

def tokens(text):
    T = sandhi(toks(text, bai=True))
    for para in T:
        line = ''.join(c for c, _ in para)
        for w, p in FIX:
            ps = p.split(); i = line.find(w)
            while i >= 0:
                for k, q in enumerate(ps): para[i + k][1] = q
                i = line.find(w, i + 1)
    return T

def show_poly(T, tag):
    for para in T:
        line = ''.join(c for c, _ in para)
        for i, (c, p) in enumerate(para):
            if c in POLY: print('  %s %s%s%s [%s]' % (tag, line[max(0, i-3):i], c, line[i+1:i+3], p))

def main():
    v1, v2 = zi_lists()
    weeks = []; log = {}; bad = 0
    for f in sorted(glob.glob(os.path.join(os.path.dirname(__file__) or '.', 'm*.py'))):
        M = load(f); cats = []
        for W in M.WEEKS:
            cats.append(W['cat'])
            out = {'id': W['id'], 'from': W['from'], 'cat': W['cat'], 'src': [list(x) for x in W['src']]}
            for who in ('emma', 'emily'):
                A = W[who]; T = tokens(A['text'])
                o = {'title': A['title'], 'tpy': [p for _, p in tokens(A['title'])[0]], 'text': T, 'qs': A['qs']}
                if 'words' in A: o['words'] = [list(x) for x in A['words']]
                out[who] = o
                full = A['text'] + A['title'] + ''.join(q['q'] + ''.join(q['h']) for q in A['qs'])
                if who == 'emma':
                    off = sorted(set(c for c in full if HZ.match(c) and c not in v1))
                    glossed = ''.join(w[0] for w in A.get('words', []))
                    miss = [c for c in off if c not in glossed and c in A['text']]
                    print(W['id'], 'emma', len([c for c in A['text'] if HZ.match(c)]), 'chars; off-list:', ''.join(off), '| off-list in text, not glossed:', ''.join(miss))
                else:
                    off = sorted(set(c for c in A['text'] if HZ.match(c) and c not in v2 and c not in v1))
                    print(W['id'], 'emily', len([c for c in A['text'] if HZ.match(c)]), 'chars; not on any list:', ''.join(off))
                show_poly(T, who)
            weeks.append(out)
        log[M.MONTH] = cats
    data = {'bank': BANK, 'log': log, 'guide': GUIDE, 'weeks': weeks}
    js = ('// Monthly news for the older girl (self-reading, about 250-350 characters) and the younger girl (read to her, with pinyin).\n'
          '// Written by Claude from the reports listed with each week. Built by tools/zhbook/news/build.py; edit the m*.py files, not this one.\n'
          'window.NEWS = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(os.path.join(ROOT, 'data', 'news.js'), 'w', encoding='utf-8').write(js)
    print('weeks', len(weeks), 'bytes', len(js.encode()))

main()
