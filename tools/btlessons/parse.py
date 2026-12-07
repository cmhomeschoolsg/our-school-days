"""Beauty & Truth Arithmetic guide (Years 2-6 layout) -> terms, weeks, lessons, numbered steps."""
import json, re, sys
L = json.load(open(sys.argv[1])); Y = sys.argv[2]
FOOT = re.compile(r'Beauty & Truth Math$|^(Arithmetic|Intro to Geometry|Intro to Algebra|Elementary \w+)\s*•\s*Y?\d|^©')
L = [l for l in L if not FOOT.search(l['t']) and l['y'] < 725]
PFX = sys.argv[4] if len(sys.argv) > 4 else 'AR'
WK = re.compile(r'ARITHMETIC\. YEAR %s\. TERM (\d)\. WEEK (\d+)' % Y)
LC = re.compile(r'%s\. ?Y%s\. ?T(\d)\. ?W(\d+)(?:\. ?L(\d+))?(\s*\[OPTIONAL\])?' % (PFX, Y))
HEADS = ['STREAM', 'RESOURCES USED', 'OBJECTIVES', 'SPECIAL MATERIALS NEEDED', 'SPECIAL NOTE', 'TEACHER PREP', 'THE PLAN', 'STUDENT RESPONSE', 'REVIEW ACTIVITIES',
         'OVERVIEW', 'SUGGESTED PACE', 'MENTAL MATH IDEAS', 'SUGGESTED REVIEW', 'BIG IDEAS NEEDED BEFORE BEGINNING', 'ONGOING REFERENCE PAGES', 'SPECIAL MATERIALS NEEDED SUGGESTED REVIEW', 'TERM REFERENCE PAGES', 'BIG IDEAS TO BE REVIEWED']
STOP = re.compile(r'^(ALL ABOUT THE TERM|PROBLEM SUGGESTIONS|TABLE OF CONTENTS|• TERM EXAM •|TERM AT A GLANCE|MATERIALS NEEDED)$')
# blocks
marks = []
for i, l in enumerate(L):
    m = WK.search(l['t'])
    if m: marks.append(('week', i, int(m.group(1)), int(m.group(2)))); continue
    m = LC.fullmatch(l['t'].strip())
    if m:
        title = L[i - 1]['t'].strip(' •') if i and L[i - 1]['t'].startswith('•') else ''
        marks.append(('lesson', i, int(m.group(1)), int(m.group(2)), int(m.group(3) or 1), title, bool(m.group(4))))
    if STOP.match(l['t'].strip()): marks.append(('stop', i))
def sections(a, b):
    """two columns at the top of each page (left x<300, right x>=300); full-width text below follows the last heading"""
    out = {}; cur = {0: None, 1: None}; last = None
    for l in L[a:b]:
        t = l['t'].strip(); col = 1 if l['x'] >= 300 else 0
        if t.startswith('•') and t.endswith('•'): continue
        if t in HEADS:
            cur[col] = t; last = t; out.setdefault(t, [])
            if t in ('THE PLAN', 'STUDENT RESPONSE', 'SPECIAL NOTE', 'TEACHER PREP', 'OVERVIEW', 'REVIEW ACTIVITIES'): cur[1] = None
            continue
        h = cur[col] if (col == 1 and cur[1]) else (cur[0] if col == 0 else last)
        if h: out[h].append(l)
    return out
NUM = re.compile(r'^(\d{1,2})\.\s+(.*)$'); SUB = re.compile(r'^([a-z])\.\s+(.*)$'); ROM = re.compile(r'^((?:i|ii|iii|iv|v|vi|vii|viii|ix|x))\.\s+(.*)$')
def join(a, b):
    if not a: return b
    if a.endswith('-') and not a.endswith(' -'): return a[:-1] + b
    return a + ' ' + b
def steps(lines):
    """numbered steps with their lettered and roman sub-items; text keeps ⟦teacher⟧ and {n/d}"""
    out = []; cur = None; sub = None; rom = None; links = []
    for l in lines:
        t = l['t'].strip(); it = t.startswith('⟦'); t0 = t[1:] if it else t; m = NUM.match(t0)
        if m and (l['x'] < 100 or (l['x'] < 115 and (cur is None or int(m.group(1)) == cur['n'] + 1))):
            body = ('⟦' if it else '') + m.group(2)
            cur = {'n': int(m.group(1)), 't': body, 'subs': [], 'links': list(l['links'])}; out.append(cur); sub = rom = None; continue
        m = SUB.match(t0)
        if m and cur and 110 < l['x'] < 140:
            sub = {'k': m.group(1), 't': ('⟦' if it else '') + m.group(2), 'subs': []}; cur['subs'].append(sub); rom = None; cur['links'] += l['links']; continue
        m = NUM.match(t)
        if False:
            cur = {'n': int(m.group(1)), 't': m.group(2), 'subs': [], 'links': list(l['links'])}; out.append(cur); sub = rom = None; continue
        m = SUB.match(t)
        if m and cur and 110 < l['x'] < 140:
            sub = {'k': m.group(1), 't': m.group(2), 'subs': []}; cur['subs'].append(sub); rom = None; cur['links'] += l['links']; continue
        m = ROM.match(t)
        if m and sub and l['x'] >= 140:
            rom = {'k': m.group(1), 't': m.group(2)}; sub['subs'].append(rom); cur['links'] += l['links']; continue
        if cur is None:
            out.append({'n': 0, 't': t, 'subs': [], 'links': list(l['links'])}); cur = out[-1]; continue
        tgt = rom or sub or cur; tgt['t'] = join(tgt['t'], t); cur['links'] += l['links']
    for s in out:
        s['links'] = list(dict.fromkeys(s['links']))
        s['t'] = re.sub(r'⟧(\s*)⟦', r'\1', s['t'])
        for x in s['subs']:
            x['t'] = re.sub(r'⟧(\s*)⟦', r'\1', x['t'])
            for r in x['subs']: r['t'] = re.sub(r'⟧(\s*)⟦', r'\1', r['t'])
    return out
def flat(lines): 
    t = ''
    for l in lines: t = join(t, l['t'].strip())
    return re.sub(r'⟧(\s*)⟦', r'\1', t)
def items(lines):
    """bulleted lists (● item) in the week pages"""
    out = []
    for l in lines:
        for part in re.split(r'\s*●\s*', l['t']):
            part = part.strip()
            if not part: continue
            if l['t'].lstrip().startswith('●') or not out: out.append(part)
            else: out[-1] = join(out[-1], part)
    return out
terms = {}
for k, mk in enumerate(marks):
    if mk[0] == 'stop': continue
    end = next((m[1] for m in marks[k + 1:]), len(L))
    S = sections(mk[1] + 1, end)
    if mk[0] == 'week':
        T = terms.setdefault(mk[2], {'term': mk[2], 'weeks': {}})
        W = T['weeks'].setdefault(mk[3], {'week': mk[3], 'lessons': []})
        W['overview'] = flat(S.get('OVERVIEW', [])); W['pace'] = [l['t'] for l in S.get('SUGGESTED PACE', [])]
        W['mental'] = flat(S.get('MENTAL MATH IDEAS', [])); W['review'] = items(S.get('SUGGESTED REVIEW', [])); W['materials'] = items(S.get('SPECIAL MATERIALS NEEDED', []))
        W['reviewacts'] = items(S.get('REVIEW ACTIVITIES', [])); W['bigideas'] = items(S.get('BIG IDEAS NEEDED BEFORE BEGINNING', []) + S.get('BIG IDEAS TO BE REVIEWED', []))
        W['refpages'] = items(S.get('ONGOING REFERENCE PAGES', []) + S.get('TERM REFERENCE PAGES', []))
        W['links'] = list(dict.fromkeys(u for l in L[mk[1]:end] for u in l['links']))
    else:
        T = terms.setdefault(mk[2], {'term': mk[2], 'weeks': {}})
        W = T['weeks'].setdefault(mk[3], {'week': mk[3], 'lessons': []})
        W['lessons'].append({'code': ('' if PFX == 'AR' else PFX) + 'T%dW%dL%d' % (mk[2], mk[3], mk[4]), 'l': mk[4], 'title': mk[5], 'optional': mk[6],
            'res': flat(S.get('RESOURCES USED', [])), 'obj': flat(S.get('OBJECTIVES', [])), 'mat': flat(S.get('SPECIAL MATERIALS NEEDED', [])),
            'note': flat(S.get('SPECIAL NOTE', [])), 'prep': flat(S.get('TEACHER PREP', [])),
            'plan': steps(S.get('THE PLAN', [])), 'resp': steps(S.get('STUDENT RESPONSE', [])), 'acts': steps(S.get('REVIEW ACTIVITIES', []))})
out = {'year': int(Y), 'terms': [{'term': t, 'weeks': [terms[t]['weeks'][w] for w in sorted(terms[t]['weeks'])]} for t in sorted(terms)]}
json.dump(out, open(sys.argv[3], 'w'), ensure_ascii=False, indent=1)
for T in out['terms']: print('term', T['term'], [(W['week'], len(W['lessons'])) for W in T['weeks']])
