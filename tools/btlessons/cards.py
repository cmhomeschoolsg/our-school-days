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
    t = re.sub(r'(\w+)⟦(?=\w)', r'⟦\1', t); t = re.sub(r'(?<=\w)⟧(\w+)', r'\1⟧', t)
    for _ in range(3): t = re.sub(r'⟧(\s*(?:\{[^}]+\}\s*|[∠△⊥∥°″′,.;:]\s*|‾\{[^}]*\}\s*)+)⟦', r'\1', t)
    for _ in range(3): t = re.sub(r'⟧(\s*)⟦', r'\1', t)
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
            inner = t[i + 1:j - 1]; before = re.sub(r'(\s*⟬[^⟭]*⟭)+$', '', out.rstrip()).rstrip()
            st = inner.strip()
            skip = re.match(r'(top|bottom|middle|exercise|printable|pp?\.|pages?\b|see\b|excluding|optional|e\.g\.|i\.e\.|such as|or\b|which\b|from\b|based on|prgm|wkst|worksheet|ex\.)', st, re.I)
            if re.match(r'(the|your) student', st, re.I): out += ' ⟦' + st + '⟧ '
            elif (re.fullmatch(r'\d+:\d\d|\d+-\d+', st)                                   # a video length, a range like 0-9
                  or re.search(r'[\w⟩]$', out)                                            # 2(3 + 4): multiplication, not an answer
                  or (re.fullmatch(r'\d+\.?', st) and not before.endswith('?')
                      and (re.search(r'(\band|,|:|rows?|complete|solve|find|try)$', before, re.I) or re.match(r'\s*([a-z,]|and\b)', t[j:])))):
                out += t[i:j]  # a label in the middle of a sentence (video length, problem number), not an answer
            elif st and not skip and (before.endswith('?') or '=' in st or (re.search(r'\d', st) and len(st) <= 40)): out += '⟨' + st + '⟩'
            else: out += t[i:j]
            i = j; continue
        out += c; i += 1
    return out
def pics_last(t):
    # a diagram printed beside the text goes after the words of that step, not in the middle of a sentence
    big = re.findall(r'⟬@[^⟭]+⟭', t)
    if not big: return t
    t = re.sub(r'\s*⟬@[^⟭]+⟭\s*', ' ', t).strip()
    return t + ' ' + ' '.join(big)
def pic_order(t):
    # pictures side by side keep the order they have on the page
    k = lambda m: [int(x) for x in re.findall(r'\d+', m)]
    return re.sub(r'(⟬[^⟭]+⟭)(\s*⟬[^⟭]+⟭)+', lambda m: ' '.join(sorted(re.findall(r'⟬[^⟭]+⟭', m.group(0)), key=k)), t)
def prep(t):
    t = re.sub(r'⟧\s*⟦', ' ', pic_order(pics_last(answers(italics(t)))))
    return re.sub(r'⟨[^⟩]*⟩', lambda m: m.group(0).replace('⟦', '').replace('⟧', ''), t)   # no Mum note inside an answer
def title_list(x):
    return [re.sub(r'\s+', ' ', i.replace('⟦', '').replace('⟧', '')).strip() for i in x] if isinstance(x, list) else x
def step_card(s, sec):
    c = {'sec': sec, 'n': s['n'], 't': prep(s['t']), 'subs': [], 'links': s.get('links', [])}
    if s.get('tbl'): c['tbl'] = 1
    for x in s['subs']:
        c['subs'].append({'k': x['k'], 't': prep(x['t']), 'subs': [{'k': r['k'], 't': prep(r['t'])} for r in x['subs']]})
    blob = json.dumps(c, ensure_ascii=False)
    c['ans'] = '⟨' in blob
    return c
# Steps whose layout (stacked fractions inside fractions, a worked example set out in columns) can't be read
# back from the PDF as text. Each was rewritten from the page picture; {{a|b}} is a fraction with expressions in it,
# ⟬name⟭ is a picture cut from the guide page (kept locked).
try:
    from ovr_private import OVR      # re-typed steps from the bought guide: kept off GitHub
except ImportError:
    OVR = {}
def override(L):
    """replace the text of one step from the marker to its end with the version read off the page picture"""
    for mark, new in OVR.get(L['code'], []):
        hit = 0
        for c in L['cards']:
            for x in [c] + c['subs']:
                i = x['t'].find(mark)
                if i < 0 and mark.startswith('⟦'): i = x['t'].find(mark[1:])
                if i >= 0:
                    if not x['t'][i:].startswith('⟦') and new.startswith('⟦') and not mark.startswith('⟦'): pass
                    x['t'] = x['t'][:i] + new; hit += 1
        assert hit == 1, (L['code'], mark, hit)
out = {'year': G['year'], 'terms': []}
for T in G['terms']:
    TT = {'term': T['term'], 'weeks': []}
    for W in T['weeks']:
        WW = {'week': W['week'], 'overview': italics(W.get('overview', '')), 'pace': W.get('pace', []), 'mental': re.findall(r'\d+', W.get('mental', '')),
              'review': W.get('review', []), 'materials': title_list(W.get('materials', [])), 'acts': W.get('reviewacts', []), 'big': W.get('bigideas', []), 'ref': W.get('refpages', []), 'lessons': []}
        for L in W['lessons']:
            cards = [step_card(s, 'plan') for s in L['plan']] + [step_card(s, 'resp') for s in L['resp']] + [step_card(s, 'acts') for s in L.get('acts', [])]
            WW['lessons'].append({'code': L['code'], 'l': L['l'], 'title': L['title'], 'optional': L['optional'], 'res': italics(L['res']), 'obj': L['obj'], 'mat': title_list(L['mat']),
                                  'note': italics(L['note']), 'prep': italics(L['prep']), 'cards': cards})
            if G['year'] == 5 and 'IG' not in L['code']: override(WW['lessons'][-1])
        TT['weeks'].append(WW)
    out['terms'].append(TT)
for T in out['terms']:
    for W in T['weeks']:
        for L in W['lessons']:
            for c in L['cards']: c['ans'] = '⟨' in json.dumps(c, ensure_ascii=False)
# The 2026 Year 5 guide prints two lesson codes wrongly: 'Rounding Decimals' says T2.W8.L1 but sits in Term 3, Week 8
# (the week's pace lists it as Day 1), and 'Term Review, Pt. 3' says T2.W11.L2. Put them where the guide's pace says.
def fixcodes(out):
    wk = {(T['term'], W['week']): W for T in out['terms'] for W in T['weeks']}
    for T in out['terms']:
        for W in T['weeks']:
            for L in list(W['lessons']):
                if L['code'] == 'T2W8L1' and L['title'] == 'Rounding Decimals' and (3, 8) in wk:
                    W['lessons'].remove(L); L['code'] = 'T3W8L1'; L['l'] = 1; wk[(3, 8)]['lessons'].insert(0, L)
                if L['code'] == 'T2W11L2' and L['title'].endswith('Pt. 3'): L['code'] = 'T2W11L3'; L['l'] = 3
if out.get('year', G.get('year')) == 5: fixcodes(out)
# Year 5, Term 3, Weeks 7 and 8: the week page's two columns ran together, so the review list landed in the mental maths list.
# Set them as the guide prints them (Term 3 pages 52 and 57).
if out.get('year') == 5:
    for T in out['terms']:
        for W in T['weeks']:
            if T['term'] == 3 and W['week'] == 7:
                W['mental'] = ['111', '112']
                W['review'] = ['Decimals (AR.Y5.T3.W6): 347, 348', 'Dividing Fractions (AR.Y5.T2.W7): 148', 'Mixed Review: 283',
                               'Prime Factors & Multiples (AR.Y5.T1.W7): Prime Factors Online Practice; Factors and Multiples Online Practice', 'Problem-Solving: 250']
            if T['term'] == 3 and W['week'] == 8:
                W['mental'] = ['30']
                W['review'] = ['Decimals (AR.Y5.T3.W7): 349', 'Dividing Fractions (AR.Y5.T2.W8): 153', 'Fractions (AR.Y5.T1.W8): 287',
                               'Mixed Review: 283 ○ Best Math Game Ever', 'Problem-Solving: 251']
# think-again prompts written for each step from the guide's own questions (kept privately, beside the bought text)
if len(sys.argv) > 3:
    HN = json.load(open(sys.argv[3]))
    for T in out['terms']:
        for W in T['weeks']:
            for L in W['lessons']:
                for i, c in enumerate(L['cards']):
                    if L['code'] + '|' + str(i) in HN: c['hint'] = HN[L['code'] + '|' + str(i)]
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False)
n = sum(len(L['cards']) for T in out['terms'] for W in T['weeks'] for L in W['lessons'])
a = sum(c['ans'] for T in out['terms'] for W in T['weeks'] for L in W['lessons'] for c in L['cards'])
print('lessons', sum(len(W['lessons']) for T in out['terms'] for W in T['weeks']), 'cards', n, 'with answers', a, len(json.dumps(out)) // 1024, 'KB')
