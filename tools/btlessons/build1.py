"""Year 1 only: put each week's lessons in the order of the guide's Suggested Pace, and give every pace day that has no
lesson of its own (practice, shopping, review and catch-up days) a short day page of its own, so the week reads Day 1-5.
A day page holds only the guide's own words: the day's name from the pace, and the week's Suggested Review list (each
activity opens its page of Arithmetic Review Activities & Games). Also adds the spoken versions and think-again prompts
(kept privately, beside the bought text).
python3 build1.py <ar1.json from cards.py> <old btm guide.json, for the review activity pages> <out.json> [private notes.json]"""
import json, re, sys
D = json.load(open(sys.argv[1])); OLD = json.load(open(sys.argv[2]))
def norm(t): return re.sub(r'[^a-z0-9]+', ' ', re.sub(r'\^\{[^}]*\}|/?\s*catch-up|\(printables?\)', '', t.lower())).strip()
def pace_days(pace):
    days = []
    for p in pace:
        m = re.match(r'Day (\d+):\s*(.*)$', p.strip())
        if m: days.append([int(m.group(1)), m.group(2).strip()])
        elif days: days[-1][1] = (days[-1][1].rstrip('/') + ('' if days[-1][1].endswith('/') else ' ') + p.strip()).strip()
    return days
# headings of Arithmetic Review Activities & Games (the family's copy, locked as 5-doc-games-N), page index from 0
GH = json.load(open(sys.argv[2].replace('old_guide.json', 'games_heads.json')))
def gpage(x):
    n = re.sub(r'\^\{\d\}|\(.*?\)|\*.*$', '', x).strip().upper().replace('’', "'")
    if 'EAR TRAINING' in n or n.startswith('EYE'): return 25
    n = re.sub(r'^COUNTING:.*', 'COUNTING', n); n = re.sub(r'\s+WITH\s.*$', '', n).strip()
    for h, p in GH:
        hh = h.replace('’', "'")
        if n == hh or n.rstrip('!?') == hh.rstrip('!?') or (len(hh) > 6 and n.startswith(hh)): return p
    return None
# Lists the guide prints in two or three columns (a-c | d-f | g-i) come out of the page row by row; put them back in order.
def reflow(c):
    subs = c['subs']; st = next((j for j, x in enumerate(subs) if re.search(r'(?:^|\s)[d-j]\.\s', x['t'])), None)
    if st is None: return
    while st > 0 and subs[st - 1]['k'] < subs[st]['k']: st -= 1
    flat = ''
    for x in subs[st:]:
        flat += ' %s. %s' % (x['k'], x['t'])
        for r in x['subs']: flat += ' %s. %s' % (r['k'], r['t'])
    parts = re.split(r'(?:^|\s)([a-j])\.\s', flat); items = {}
    for k, t in zip(parts[1::2], parts[2::2]): items[k] = t.strip()
    new = []
    for k in sorted(items):
        t = re.sub(r'=\s*\((\d+)\)', r'= ⟨\1⟩', items[k]); t = re.sub(r'^(\d+)\s*\((\d+)\)$', r'\1 ⟨\2⟩', t)
        new.append({'k': k, 't': t, 'subs': []})
    c['subs'] = subs[:st] + new
oldw = {(T['term'], W['week']): W for T in OLD['terms'] for W in T['weeks']}
for T in D['terms']:
    for W in T['weeks']:
        for L in W['lessons']:
            for c in L['cards']: reflow(c); c['ans'] = '⟨' in json.dumps(c, ensure_ascii=False)
        days = pace_days(W['pace']); les = list(W['lessons']); used = set(); out = []
        ow = oldw.get((T['term'], W['week']), {})
        W['revlist'] = []   # [[group, [[activity as printed, page index in Review Activities & Games or None], ...]], ...]
        for g in W.get('review', []):
            g = re.sub(r'\s*SPECIAL MATERIALS.*$', '', g).replace('⟦', '').replace('⟧', '')
            g = g.replace('Puzzles 5-61-2 **', 'Puzzles 5-6^{1-2} **')
            parts = [re.sub(r'\s+', ' ', x).strip() for x in g.split('○')]
            W['revlist'].append([parts[0], [[x, gpage(x)] for x in parts[1:]]])
        for n, title in days:
            hit = next((L for L in les if L['code'] not in used and norm(L['title']) and (norm(title) == norm(L['title']) or norm(title).startswith(norm(L['title'])) or norm(L['title']).startswith(norm(title)))), None)
            if hit: used.add(hit['code']); hit['day'] = n; out.append(hit); continue
            code = 'T%dW%dD%d' % (T['term'], W['week'], n)
            sup = re.search(r'\^\{(\d)\}', title)
            out.append({'code': code, 'l': 'D', 'day': n, 'sup': sup.group(1) if sup else None, 'title': re.sub(r'\^\{[^}]*\}', '', title).rstrip('/'), 'optional': False, 'res': '', 'obj': '', 'mat': '', 'note': '', 'prep': '', 'practice': 1,
                        'cards': [{'sec': 'plan', 'n': 1, 't': re.sub(r'\^\{[^}]*\}', '', title).rstrip('/'), 'subs': [], 'links': [], 'ans': False, 'day': 1}]})
        for L in les:   # a review lesson the pace calls just "Review/Catch-Up" takes that day; anything else keeps its place at the end (the exam week)
            if L['code'] in used: continue
            j = next((j for j in range(len(out) - 1, -1, -1) if out[j].get('practice') and L['l'] == 'R' and norm(out[j]['title']) == 'review'), None)
            if j is not None: L['day'] = out[j]['day']; out[j] = L
            else: out.append(L)
        W['lessons'] = out
# The younger girl's ticks from the earlier Year 1 screen: its day keys (t1w1d1…) to this guide's codes, matched by title within the week
D['old'] = {}
neww = {(T['term'], W['week']): W for T in D['terms'] for W in T['weeks']}
for t, T0 in enumerate(OLD['terms']):
    for w, W0 in enumerate(T0['weeks']):
        NW = neww.get((T0['term'], W0['week'])); used = set()
        if not NW: continue
        for d, d0 in enumerate(W0['days']):
            k = 't%dw%dd%d' % (t + 1, w + 1, d + 1); tt = norm(re.sub(r'\(rounding\)', '', d0.get('title', '')))
            if W0['week'] == 12: D['old'][k] = 'T%dW12E' % T0['term']; continue
            hit = next((L for L in NW['lessons'] if L['code'] not in used and norm(L['title']) == tt), None) or \
                  next((L for L in NW['lessons'] if L['code'] not in used and norm(L['title']) and (norm(L['title']).startswith(tt) or tt.startswith(norm(L['title'])))), None)
            if hit: used.add(hit['code']); D['old'][k] = hit['code']
print('old days mapped', len(D['old']), 'of', sum(len(W0['days']) for T0 in OLD['terms'] for W0 in T0['weeks']))
# Steps whose layout the page reading can't follow (coin tables in three columns), set out again from the page
# (kept privately, beside the bought text), and one misprint in the 2026 guide.
if len(sys.argv) > 5:
    O = json.load(open(sys.argv[5]))
    allc = {L['code']: L['cards'] for T in D['terms'] for W in T['weeks'] for L in W['lessons']}
    for k, v in O.items():
        code, i = k.split('|'); c = allc[code][int(i)]
        c['t'] = v['t']; c['subs'] = v['subs']; c['ans'] = '⟨' in json.dumps(c, ensure_ascii=False)
    # T1W7L3 step 11b asks how many units are in twelve; the guide prints (1), but its own next question says "the two units"
    c = allc['T1W7L3'][10]; b = c['subs'][1]
    assert 'How many units are there? ⟨1⟩' in b['t']; b['t'] = b['t'].replace('How many units are there? ⟨1⟩', 'How many units are there? ⟨2⟩')
# T1W11 Mixed Review Practice: the guide prints the beavers' equation as 2 - 2 = 20 (22 beavers, 2 go home)
for T in D['terms']:
    for W in T['weeks']:
        for L in W['lessons']:
            for c in L['cards']:
                for x in c['subs']:
                    if '22 beavers' in x['t']: x['t'] = x['t'].replace('Write it as numbers: 2 - 2 = ⟨20⟩', 'Write it as numbers: 22 - 2 = ⟨20⟩')
# The Dot Exercise review day is a page of dot squares and questions from Wentworth & Smith (1893); show that part of the page
for T in D['terms']:
    for W in T['weeks']:
        for L in W['lessons']:
            if L['code'] == 'T3W3R' and L['cards'] and '⟬' not in L['cards'][0]['t']: L['cards'][0]['t'] += ' ⟬@gd1y-p225-dots⟭'
# every "Write it as numbers" sum, worked out by computer, and its word problem's answer the same number
bad = 0
for T in D['terms']:
    for W in T['weeks']:
        for L in W['lessons']:
            for c in L['cards']:
                for x in c['subs']:
                    m = re.search(r'⟨([^⟩]*)⟩ Write it as numbers: (.*?) = ⟨(\d+)⟩', x['t'])
                    if not m: continue
                    v = eval(m.group(2).replace('−', '-')); n = re.match(r'\$?(\d+)', m.group(1).replace(',', ''))
                    if v != int(m.group(3)) or (n and int(n.group(1)) != v): bad += 1; print('CHECK', L['code'], x['t'][:160])
print('sums checked, differences:', bad)
if len(sys.argv) > 4:
    N = json.load(open(sys.argv[4]))
    for T in D['terms']:
        for W in T['weeks']:
            for L in W['lessons']:
                for i, c in enumerate(L['cards']):
                    k = L['code'] + '|' + str(i)
                    if k in N.get('hint', {}): c['hint'] = N['hint'][k]
                    if k in N.get('say', {}): c['say'] = N['say'][k]
json.dump(D, open(sys.argv[3], 'w'), ensure_ascii=False)
print('lessons', sum(len(W['lessons']) for T in D['terms'] for W in T['weeks']), 'day pages', sum(1 for T in D['terms'] for W in T['weeks'] for L in W['lessons'] if L.get('practice')))
for T in D['terms']:
    for W in T['weeks']: pass  # print(T['term'], W['week'], ' | '.join('%s %s' % (L['code'][-3:], L['title'][:24]) for L in W['lessons']))
