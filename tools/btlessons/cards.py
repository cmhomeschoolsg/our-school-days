"""Turn the parsed guide into the app's lesson data.
In the text: ⟦…⟧ teacher-only directions (shown in Mum's view only), ⟪…⟫ short italics, ⟨…⟩ the guide's answers
(hidden from the girl until she has shown her working and taps Check), {3/4} fractions."""
import json, re, sys
G = json.load(open(sys.argv[1]))
BOOK = re.compile(r'^(Strayer-Upton,? Book \d,?|Book \d|Ray’s.*|The ABC of Arithmetic|Teaching the Essentials of Arithmetic|[A-Z][a-z]+ [A-Z][a-z]+)$')
def italics(t):
    def f(m):
        x = m.group(1); w = len(x.split())
        if w >= 4 and not BOOK.match(x.strip()): return '⟦' + x.strip() + '⟧ '
        return '⟪' + x + '⟫'
    for _ in range(3): t = re.sub(r'⟧(\s*(?:\{[^}]+\}\s*)+)⟦', r'\1', t)
    t = re.sub(r'⟦(.*?)⟧', f, t)
    return re.sub(r'\s+', ' ', t).strip()
def answers(t):
    out = ''; i = 0
    while i < len(t):
        c = t[i]
        if c == '(':
            d = 1; j = i + 1
            while j < len(t) and d:
                d += {'(': 1, ')': -1}.get(t[j], 0); j += 1
            inner = t[i + 1:j - 1]; before = out.rstrip()
            st = inner.strip()
            skip = re.match(r'(top|bottom|middle|exercise|printable|pp?\.|pages?\b|see\b|excluding|optional|e\.g\.|i\.e\.|such as|or\b|from\b|based on|prgm|wkst|worksheet|ex\.)', st, re.I)
            if re.match(r'(the|your) student', st, re.I): out += ' ⟦' + st + '⟧ '
            elif st and not skip and (before.endswith('?') or '=' in st or (re.search(r'\d', st) and len(st) <= 40)): out += '⟨' + st + '⟩'
            else: out += t[i:j]
            i = j; continue
        out += c; i += 1
    return out
def prep(t): return answers(italics(t))
def step_card(s, sec):
    c = {'sec': sec, 'n': s['n'], 't': prep(s['t']), 'subs': [], 'links': s.get('links', [])}
    for x in s['subs']:
        c['subs'].append({'k': x['k'], 't': prep(x['t']), 'subs': [{'k': r['k'], 't': prep(r['t'])} for r in x['subs']]})
    blob = json.dumps(c, ensure_ascii=False)
    c['ans'] = '⟨' in blob
    return c
out = {'year': G['year'], 'terms': []}
for T in G['terms']:
    TT = {'term': T['term'], 'weeks': []}
    for W in T['weeks']:
        if not W['lessons']: continue
        WW = {'week': W['week'], 'overview': italics(W.get('overview', '')), 'pace': W.get('pace', []), 'mental': re.findall(r'\d+', W.get('mental', '')),
              'review': W.get('review', []), 'materials': W.get('materials', []), 'acts': W.get('reviewacts', []), 'big': W.get('bigideas', []), 'ref': W.get('refpages', []), 'lessons': []}
        for L in W['lessons']:
            cards = [step_card(s, 'plan') for s in L['plan']] + [step_card(s, 'resp') for s in L['resp']] + [step_card(s, 'acts') for s in L.get('acts', [])]
            WW['lessons'].append({'code': L['code'], 'l': L['l'], 'title': L['title'], 'optional': L['optional'], 'res': italics(L['res']), 'obj': L['obj'], 'mat': L['mat'],
                                  'note': italics(L['note']), 'prep': italics(L['prep']), 'cards': cards})
        TT['weeks'].append(WW)
    out['terms'].append(TT)
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False)
n = sum(len(L['cards']) for T in out['terms'] for W in T['weeks'] for L in W['lessons'])
a = sum(c['ans'] for T in out['terms'] for W in T['weeks'] for L in W['lessons'] for c in L['cards'])
print('lessons', sum(len(W['lessons']) for T in out['terms'] for W in T['weeks']), 'cards', n, 'with answers', a, len(json.dumps(out)) // 1024, 'KB')
