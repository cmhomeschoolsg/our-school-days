# b3: builds 史记故事, 世说新语, 千家诗, 古诗, 神话 (sj ss qjs gs sh). Markers are found in the simplified text
# (OpenCC keeps the length, so the place maps back to the original). Based on b2/make.py.
# Old header: builds the 成语故事 / 节日故事 / 搜神记 books (BOOKS.cy, BOOKS.jr, BOOKS.ssj) the same way as 小古文.
# Run from this folder:  python3 make.py   → items_cy.json, items_jr.json, items_ssj.json, then python3 put.py
# Source: zh-books2.json = the exact story passages copied from zh.wikisource.org (page title, revid, text),
# checked byte-for-byte against the live pages with SHA-256 when they were fetched (28 Nov 2026).
# Differences from ../build.py: a story may join several passages of one page (parts=[(a,b),...]),
# '︰' is written '：', and a few more old forms are listed in VAR.
import json, re, sys, opencc
sys.path.insert(0, '..')
src = open('../ex.py').read()
exec(src[src.index('def tpl'):src.index('K=[')])          # tpl(), clean() from ex.py
exec(open('../py.py').read()); exec(open('../ov.py').read())
D = json.load(open('zh-src.json'))
cc = opencc.OpenCC('t2s')
VAR = {'犂':'犁','谿':'溪','鼇':'鳌','寛':'宽','黙':'默','逹':'达','淸':'清','歳':'岁','鐡':'铁','輙':'辄','脩':'修','爲':'为','衆':'众',
       '毎':'每','髙':'高','倶':'俱','乆':'久','甞':'尝','㸃':'点','髪':'发','纎':'纤','媍':'妇','驩':'欢','彊':'强',
       '値':'值','歩':'步','巣':'巢','歳':'岁','愼':'慎','粧':'妆','晩':'晚','郷':'乡','撃':'击','娯':'娱','缻':'缶','筯':'箸','闚':'窥'}
PUN = '，。、；：？！「」『』“”‘’（）［］《》·　 \n|…—'
def strip(s): return ''.join(c for c in s if c not in PUN)
ext = lambda c: ord(c) >= 0x20000 or 0x3400 <= ord(c) <= 0x4DBF

def build(S):
    out = []
    for s in S:
        t = clean(D[s['page']]['text']); ts = cc.convert(t); assert len(ts) == len(t)
        segs = []
        for a, b in s.get('parts') or [(s['a'], s['b'])]:
            i = ts.find(a); assert i >= 0, ('NOA', s['t'], a)
            j = ts.find(b, i); assert j >= 0, ('NOB', s['t'], b)
            segs.append(t[i:j + len(b)].strip())
        raw = '\n'.join(segs).replace('︰', '：')
        raw = '\n'.join(l.strip().lstrip('　') for l in raw.split('\n') if l.strip())
        simp = cc.convert(raw); assert len(simp) == len(raw), s['t']
        simp = ''.join(raw[k] if ext(c) and not ext(raw[k]) else c for k, c in enumerate(simp))
        norm = []
        for a, b in VAR.items():
            if a in simp: simp = simp.replace(a, b); norm.append(a + '→' + b)
        simp = simp.replace('「', '“').replace('」', '”').replace('『', '‘').replace('』', '’')
        for a, b in s.get('fixes', []):
            assert a in simp, (s['t'], a); simp = simp.replace(a, b)
        if s.get('punct'):
            assert strip(simp) == strip(s['punct']), ('PUNCT', s['t'], strip(simp), strip(s['punct']))
            simp = s['punct']
        if POEM:   # a poem: one line per line (a break after each full line of 4+ characters)
            out_, cur_ = '', ''
            for c in simp:
                cur_ += c
                if c == '\n': out_ += cur_; cur_ = ''
                elif c in '，。？！；' and len(cur_) >= 5: out_ += cur_ + '\n'; cur_ = ''
            simp = re.sub(r'\n+', '\n', out_ + cur_).strip('\n')
        odd = []
        for c in set(simp):
            try: c.encode('gb2312')
            except Exception: odd.append(c)
        out.append(dict(s, orig=simp, norm=norm, revid=D[s['page']]['revid'], odd=''.join(sorted(odd)), n=len(strip(simp))))
    return out

TITLE_PY = {}
ERR = []; CUR = ['']
def apply(T, subs, soft=False):
    for s, p in subs:
        ps = p.split(); assert len(ps) == len(s), ('OVLEN', s, p); hit = 0
        for para in T:
            txt = ''.join(c for c, _ in para)
            for m in re.finditer(re.escape(s), txt):
                for k in range(len(s)): para[m.start() + k][1] = ps[k]
                hit += 1
        if not hit and not soft: ERR.append('nohit ' + CUR[0] + ' ' + s)

def assemble(B, ov, order):
    items = []
    for o in (sorted(B, key=lambda o: o['n']) if order == 'length' else B):
        CUR[0] = o['t']
        O = toks(o['orig'])
        for para in O:
            for t in para:
                if t[0] == '子' and t[1] == 'zi': t[1] = 'zǐ'
                if t[0] in GLOBAL_ORIG: t[1] = GLOBAL_ORIG[t[0]]
        sandhi(O); apply(O, ov.get(o['t'], []) + [x for x in OVO.get(o['t'], [])])
        A = toks(o['bai'])
        for para in A:
            for i, t in enumerate(para):
                if t[0] in BAI_OV: t[1] = BAI_OV[t[0]]
                if t[0] == '只' and i > 0 and para[i-1][0] in '一二两三四五六七八九十几这那每': t[1] = 'zhī'
                if t[0] == '着' and i > 0 and para[i-1][0] == '睡': t[1] = 'zháo'
                if t[0] == '得' and i > 0 and para[i-1][1] and not (i + 1 < len(para) and para[i+1][0] in '到救罪住知') and para[i-1][0] not in '获取赢': t[1] = 'de'
        sandhi(A); apply(A, BAI_PH, True); apply(A, ov.get(o['t'], []), True); apply(A, OVB.get(o['t'], []))
        flatO = [t for p in O for t in p]; txtO = ''.join(t[0] for t in flatO)
        notes = []
        for w, m in o['notes']:
            i = txtO.find(w)
            if i < 0: ERR.append('nonote ' + o['t'] + ' ' + w); continue
            notes.append([w, ' '.join(t[1] for t in flatO[i:i + len(w)] if t[1]), m])
        tp = TITLE_PY.get(o['t']) or ' '.join(t[1] for t in sandhi(toks(o['t']))[0] if t[1])
        items.append(dict(title=o['t'], py=tp, src=o['src'], ctx=o.get('ctx', ''), orig=O, bai=A, notes=notes, norm=o['norm'],
                          fix=o.get('fix', ''), page=o['page'], revid=o['revid'], en=o['en']))
    return items

for key, order in [(k, 'given') for k in (sys.argv[1:] or ['sj', 'ss', 'qjs', 'gs', 'sh'])]:
    S = []
    def st(**k): S.append(k)
    OVO, OVB = {}, {}           # extra pinyin: OVO for 原文 only, OVB for 白话 only (shared ones go in OV)
    POEM = key in ('qjs', 'gs')
    exec(open(key + '.py').read())
    B = build(S)
    for o in B:
        if o['odd'] or o['norm']: print(key, o['t'], 'odd:', o['odd'], 'norm:', o['norm'])
    items = assemble(B, OV2, order)
    json.dump(items, open('items_' + key + '.json', 'w'), ensure_ascii=False)
    print(key, len(items), [i['title'] for i in items])
print('\n'.join(ERR) or 'no errors')
