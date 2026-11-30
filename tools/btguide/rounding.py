"""Add the Year 1 rounding lessons (2026 edition packet) to the built guide JSON, at the end of their weeks."""
import json, re, subprocess, pdfplumber
src = open('btguide_parse.py').read(); cut = src.index('STEPQ = []\nweeks = {}')
exec(src[:cut])
STEPQ = []
UP = '/mnt/user-data/uploads/'
RL = UP + 'cca24716-Rounding_Lessons.pdf'; RP = UP + 'f02d4cde-Rounding_Lessons_Printables__Answer_Keys.pdf'
txt = subprocess.run(['pdftotext', '-layout', RL, '-'], capture_output=True, text=True).stdout.replace('ﬁ', 'fi').replace('ﬂ', 'fl').replace('​', '')
pages = txt.split('\f'); rows = []
for pi, pg in enumerate(pages):
    for l in pg.split('\n'): rows.append((pi + 1, l))
def norm(s): return s.replace('ﬁ', 'fi').replace('ﬂ', 'fl').replace('​', '')
IT = {}
with pdfplumber.open(RL) as pdf:
    for i, pg in enumerate(pdf.pages):
        ws = pg.extract_words(extra_attrs=['fontname'], use_text_flow=True); runs = []; cur = []
        for w in ws:
            if 'Italic' in w['fontname']: cur.append(norm(w['text']))
            elif cur: runs.append(' '.join(cur)); cur = []
        if cur: runs.append(' '.join(cur))
        IT[i + 1] = runs
heads = [i for i, (p, l) in enumerate(rows) if HEAD.match(l) and i + 1 < len(rows) and re.match(r'^\s*AR\.\s*Y\d', rows[i + 1][1])]
out = []
for k, i in enumerate(heads):
    m = re.match(r'^\s*AR\.\s*Y(\d)\.\s*T(\d)\.\s*W(\d+)\.\s*(L\d+)', rows[i + 1][1])
    if not m or m.group(1) != '1': continue
    j = heads[k + 1] if k + 1 < len(heads) else len(rows)
    bl = [l for p, l in rows[i:j] if '©20' not in l]
    pgs = sorted(set(p for p, l in rows[i:j]))
    L = lesson_parse(bl)
    items = items_from_plan(L['plan'])
    rs = []
    for p in pgs:
        for r in IT.get(p, []):
            r = re.sub(r'^\s*([a-z]{1,4}|\d{1,2})\.\s+', '', r).strip(); r = re.sub(r'\s+', ' ', r)
            if len(r) > 3: rs.append(r)
    rs = sorted(set(rs), key=len, reverse=True); USE_IT[0] = bool(rs)
    items = [(it[0], it[1]) if it[0] == 'prob' else [it[0], mark(clean(it[1]), rs)] + it[2:] for it in items]
    STEPQ.clear(); cards = make_cards(items, None)
    for n0, sn in STEPQ:
        if n0 < len(cards) and 'step' not in cards[n0]: cards[n0]['step'] = sn
    for c in cards:
        for kk in ('text', 'q', 'ans', 'why', 'mumnote'):
            if kk in c: c[kk] = re.sub(r'\s+([,.!?])', r'\1', c[kk].replace('⟦', '').replace('⟧', '')).strip()
    title = HEAD.match(rows[i][1]).group(1)
    out.append({'term': int(m.group(2)), 'week': int(m.group(3)), 'code': m.group(4), 'title': title, 'obj': L['obj'], 'mats': L['mats'], 'note': L['note'], 'cards': cards, 'rpages': pgs})
# printables / answer keys in the packet
PK = []
for i in range(1, 14):
    tx = subprocess.run(['pdftotext', '-f', str(i), '-l', str(i), '-layout', RP, '-'], capture_output=True, text=True).stdout.replace('​', '')
    a = re.search(r'•\s*(.+?)\s*•', tx); c = re.search(r'AR\.\s*Y(\d)\.?\s*T(\d)\.\s*W(\d+)\.\s*(L\d+)', tx)
    if a and c: PK.append((i, clean(a.group(1)), int(c.group(1)), int(c.group(2)), int(c.group(3)), c.group(4)))
print([(o['term'], o['week'], o['code'], o['title'], len(o['cards']), o['rpages']) for o in out]); print(PK)
G = json.load(open('/home/claude/bt/btguide.json'))
for o in out:
    W = [w for w in G['terms'][o['term'] - 1]['weeks'] if w['week'] == o['week']][0]
    if any(d.get('code') == 'R' + o['code'] for d in W['days']): continue
    pre = [{'t': 'mum', 'text': 'Rounding lesson from the 2026 edition, which goes in as Day ' + o['code'][1:] + ' of this week. Today: ' + o['obj'] + (' You need: ' + o['mats'] + '.' if o['mats'] and o['mats'] != 'None' else '')}]
    cards = pre + o['cards'] + [{'t': 'end'}]
    # fold Mum's notes onto the card they belong to (same as the main build)
    fo, pend = [], []
    for c in cards:
        if c['t'] == 'mum': pend.append(c['text']); continue
        if pend: c = dict(c); c['pre'] = ' '.join(pend); pend = []
        fo.append(c)
    day = {'title': o['title'] + ' (rounding)', 'aim': o['obj'], 'code': 'R' + o['code'], 'rdoc': o['rpages'], 'cards': fo}
    pr = [p for p in PK if p[2] == 1 and p[3] == o['term'] and p[4] == o['week'] and p[5] == o['code']]
    if pr:
        day['print'] = []
        for p in pr:
            if 'Answer Key' in p[1]: continue
            keys = [q[0] for q in pr if 'Answer Key' in q[1] and q[1].replace(' Answer Key', '') == p[1]]
            day['print'].append({'title': p[1], 'pages': [p[0]], 'key': keys, 'doc': 'rpk', 'kdoc': 'rpk'})
    W['days'].append(day)   # at the end, so the days already done keep their places
# the main printables file already has the Number Chart 0-100 for T3 W2 L4: it belongs with The Closer Game
W = [w for w in G['terms'][2]['weeks'] if w['week'] == 2][0]
cg = [d for d in W['days'] if d.get('code') == 'RL4']
for d in W['days']:
    if d is not (cg[0] if cg else None) and d.get('print'):
        mv = [x for x in d['print'] if x['title'].startswith('Number Chart: 0-100')]
        if mv and cg:
            d['print'] = [x for x in d['print'] if x not in mv]
            if not d['print']: del d['print']
            cg[0].setdefault('print', [])
            for x in mv:
                if x not in cg[0]['print']: cg[0]['print'].append(x)
if cg and cg[0].get('print'):
    seen, keep = set(), []
    for x in sorted(cg[0]['print'], key=lambda x: 'doc' in x):
        if x['title'] not in seen: seen.add(x['title']); keep.append(x)
    cg[0]['print'] = keep
G['library'] = [x for x in G['library'] if x[0] not in ('rl', 'rpk')] + [['rl', 'Rounding Lessons (2026)', 31], ['rpk', 'Rounding Printables & Answer Keys', 13]]
json.dump(G, open('/home/claude/bt/btguide.json', 'w'), ensure_ascii=False)
