"""Assemble the year: terms -> weeks -> days -> cards. Then encrypt it for the app (private: the site is public)."""
import json, re, os, base64, hashlib
import su_sets
D = json.load(open('/home/claude/bt/parsed.json'))
T = open('/home/claude/bt/ary1.txt').read().replace('ﬁ', 'fi').replace('ﬂ', 'fl').replace('ﬀ', 'ff')
L = T.split('\n')
def clean(s): return re.sub(r'\s+', ' ', s).strip()
WORDN = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'zero': 0, 'ten': 10, 'eleven': 11, 'twelve': 12,
         'thirteen': 13, 'fourteen': 14, 'fifteen': 15, 'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20, 'fifty': 50, 'one hundred': 100}

# --- notes for Mum: the year and each term, as headed paragraphs
def notes_between(a_pat, b_pat, start=0):
    a = next(i for i in range(start, len(L)) if re.search(a_pat, L[i]))
    b = next(i for i in range(a + 1, len(L)) if re.search(b_pat, L[i]))
    out, para = [], []
    for l in L[a + 1:b]:
        if '©2025' in l or not l.strip():
            if para: out.append(['p', clean(' '.join(para))]); para = []
            continue
        s = l.strip()
        if re.match(r'^[A-Z][A-Z0-9 &’\'.,-]{3,}$', s) and len(s) < 50:
            if para: out.append(['p', clean(' '.join(para))]); para = []
            out.append(['h', s.title()]); continue
        if re.match(r'^[●○]', s):
            if para: out.append(['p', clean(' '.join(para))]); para = []
            para = ['• ' + s.lstrip('●○ ')]; continue
        para.append(s)
    if para: out.append(['p', clean(' '.join(para))])
    return out, b
year_notes, _ = notes_between(r'ALL ABOUT THE YEAR', r'SET A PROPER PLATE|ALL ABOUT THE TERM')
term_notes = []; pos = 0
for k in range(3):
    n, pos = notes_between(r'^\s*ALL ABOUT THE TERM\s*$', r'TERM AT A GLANCE', pos)
    term_notes.append(n)

# --- exam weeks: problem suggestions
def exam_cards(term):
    a = [i for i, l in enumerate(L) if re.search(r'ARITHMETIC\. YEAR 1\. TERM %d\. WEEK 12' % term, l)][0]
    b = next((i for i in range(a + 1, len(L)) if re.search(r'ALL ABOUT THE TERM|ALL ABOUT THE YEAR|^\s*• WEEK 1 RESOURCES', L[i])), len(L))
    txt = [l for l in L[a + 1:b] if '©2025' not in l]
    intro, k = [], 0
    while k < len(txt) and not re.match(r'^\s*PROBLEM SUGGESTIONS', txt[k]): intro.append(txt[k]); k += 1
    cards = [{'t': 'mum', 'text': clean(' '.join(intro))}]
    for l in txt[k + 1:]:
        s = l.strip()
        if not s or re.match(r'^(References?|https?:|Wentworth|Hewett|Ray)', s): continue
        m = re.match(r'^(\d{1,2})\.\s+(.*)$', s)
        if m and len(l) - len(l.lstrip()) < 6: cards.append({'t': 'say', 'text': m.group(2), 'head': 1}); continue
        m = re.match(r'^([a-z]{1,4})\.\s+(.*)$', s)
        if m: cards.append({'t': 'raw', 'text': m.group(2)}); continue
        if cards and cards[-1]['t'] == 'raw': cards[-1]['text'] += ' ' + s
    out = []
    for c in cards:
        if c['t'] != 'raw': out.append(c); continue
        s = clean(c['text'])
        src = re.search(r'\((Prgm\.[^)]*)\)', s)
        s = re.sub(r'\s*\(Prgm\.[^)]*\)', '', s)
        qa = re.findall(r'(.*?\?)\s*\(([^()]*)\)', s)
        if qa:
            for q, a in qa:
                cc = {'t': 'think', 'q': q.strip(), 'ans': a.strip()}
                m = re.match(r'^\s*(\d{1,3})(?:\s*¢|\s+[a-zA-Z].*)?$', a)
                if m: cc['a'] = m.group(1)
                if src: cc['src'] = 'P.U.S. ' + src.group(1)
                out.append(cc)
        else:
            out.append({'t': 'think', 'q': s, 'ans': 'Mum checks', **({'src': 'P.U.S. ' + src.group(1)} if src else {})})
    return out

# --- days
def norm(s): return re.sub(r'[^a-z0-9]', '', re.sub(r'\(printable\)|/\s*catch-up|catch-up', '', s.lower()))
su_used = {}
def su_cards(term, week, n=6):
    ps = su_sets.pools(term, week); out = []
    k = 0
    while len(out) < n and k < 60:
        p = ps[k % len(ps)]; key = id(p); i = su_used.get(key, 0); su_used[key] = i + 1
        c = dict(p[i % len(p)])
        if c not in out: out.append(c)
        k += 1
    return out

def write_card(title):
    m = re.match(r'^(?:The Number )?(.+)$', title)
    w = m.group(1).strip().lower()
    if w in WORDN and (title.startswith('The Number') or title in ('Zero', 'Ten', 'Fifteen', 'Eighteen', 'Twenty', 'Fifty', 'One Hundred')):
        return {'t': 'write', 'n': str(WORDN[w])}
    return None

terms = []
for term in (1, 2, 3):
    weeks = []
    for W in [w for w in D['weeks'] if w['term'] == term]:
        wk = W['week']
        if wk == 12:
            weeks.append({'term': term, 'week': 12, 'title': 'Term exam', 'overview': 'Exam week. Choose 3 or 4 problems she can do, each using a different idea. Tap through the suggestions and pick.', 'days': [{'title': 'Exam problem suggestions', 'cards': exam_cards(term)}]})
            continue
        Ls = [l for l in D['lessons'] if l['term'] == term and l['week'] == wk]
        used = set(); days = []
        for di, dt in enumerate(W['days']):
            nd = norm(dt); hit = None
            for j, l in enumerate(Ls):
                if j in used: continue
                nl = norm(l['title'])
                if nl and (nl in nd or nd.startswith(nl[:max(6, len(nl) - 3)]) or (nd and nd in nl)):
                    hit = j; break
            if hit is not None:
                used.add(hit); l = Ls[hit]; cards = list(l['cards'])
                wc = write_card(l['title'])
                if wc:
                    at = next((i for i, c in enumerate(cards) if re.search(r'(writing page|special writing|draw (a|the) |write (a|the) )', c.get('text', '') + c.get('q', ''), re.I)), len(cards) - 1)
                    cards.insert(at + 1, wc)
                pre = []
                if l['obj']: pre.append({'t': 'mum', 'text': 'Today: ' + l['obj'] + (' You need: ' + l['mats'] + '.' if l['mats'] and l['mats'] != 'None' else '') + (' ' + l['note'] if l['note'] and 'moving van' not in l['note'] else '')})
                # practice days get a few Strayer-Upton problems at the end
                if re.search(r'practice|review|catch-up', dt, re.I) and not re.search(r'printable', dt, re.I):
                    cards = cards + [{'t': 'stop'}, {'t': 'mum', 'text': 'If there is time, or on a catch-up day: some practice from Strayer-Upton.'}] + su_cards(term, wk)
                days.append({'title': re.sub(r'\s*/\s*Catch-Up', '', dt), 'aim': l['obj'], 'pdf': l['pdf'], 'code': l['code'], 'cards': pre + cards + [{'t': 'end'}]})
            else:
                kind = dt.lower()
                cards = [{'t': 'mum', 'text': 'The guide plans "' + dt + '" for today. ' +
                          ('Finish any lesson from this week that is not done yet. ' if 'catch-up' in kind else '') +
                          ('This uses one of the guide\'s printables. ' if 'printable' in kind else '') +
                          ('Use the review activities the guide suggests this week (from your Forms 1 & 2 Review Activities document): ' + '; '.join(W['review']) + '.' if W['review'] and W['review'] != ['None'] else '')}]
                if re.search(r'shopping', kind): cards.append({'t': 'mum', 'text': 'Shopping: see "Shopping" in your Review Activities document. Let her buy, pay and give change.'})
                if re.search(r'money madness', kind): cards.append({'t': 'mum', 'text': 'Money Madness: see "Money Madness" in your Review Activities document.'})
                cards += [{'t': 'say', 'text': 'Practice time. Think each one through, then answer.'}] + su_cards(term, wk, 8) + [{'t': 'end'}]
                days.append({'title': re.sub(r'\s*/\s*Catch-Up', '', dt), 'aim': 'Review and practice', 'code': 'gen', 'cards': cards})
        left = [l for j, l in enumerate(Ls) if j not in used]
        for l in left:  # a lesson that matched no day title: add it so nothing is lost
            days.append({'title': l['title'], 'aim': l['obj'], 'pdf': l['pdf'], 'code': l['code'], 'cards': l['cards'] + [{'t': 'end'}]})
        weeks.append({'term': term, 'week': wk, 'title': ', '.join(d['title'] for d in days[:3]), 'overview': W['overview'], 'materials': W['materials'], 'mental': W['mental'], 'review': W['review'], 'prep': W['prep'], 'big': W['big'], 'pdf': [W['page']], 'days': days})
    terms.append({'term': term, 'notes': term_notes[term - 1], 'weeks': weeks})

# a known slip in the guide: Sylvia's white roses (7 - 2 - 2 = 3)
for t in terms:
    for w in t['weeks']:
        for d in w['days']:
            for c in d['cards']:
                if c.get('t') == 'think' and c.get('q', '').startswith('Sylvia has seven roses'):
                    c['a'] = '3'; c['ans'] = '3 white roses'; c['mumnote'] = 'The guide prints the answer as 2; it is 3, since 7 − 2 − 2 = 3.'

# pdf page numbers of each week's resources page (week header) -> map term/page to pdf index
PDFP = {}
for l in open('/home/claude/bt/pagemap.txt'):
    a, b = l.strip().split('|'); m = re.match(r'Y1\.T(\d) • (\d+)', b)
    if m: PDFP[(int(m.group(1)), int(m.group(2)))] = int(a)
for t in terms:
    for w in t['weeks']:
        if w.get('pdf'): w['pdf'] = [PDFP.get((t['term'], p)) for p in w['pdf'] if PDFP.get((t['term'], p))]

# notes for Mum ride along on the card they belong to, so she sees them as she reads that card
def fold(cards):
    out, pend, pstep = [], [], None
    for c in cards:
        if c['t'] == 'mum':
            pend.append(c['text'])
            if c.get('step') and pstep is None: pstep = c['step']
            continue
        if pend and c['t'] in ('say', 'think', 'move', 'write', 'end', 'stop'):
            c = dict(c); c['pre'] = ' '.join(pend + ([c['pre']] if c.get('pre') else [])); pend = []
            if pstep is not None and 'step' not in c: c['step'] = pstep
            pstep = None
        out.append(c)
    if pend:
        if out: out[-1] = dict(out[-1]); out[-1]['post'] = ' '.join(pend)
        else: out.append({'t': 'mum', 'text': ' '.join(pend)})
    return out
for t in terms:
    for w in t['weeks']:
        for d in w['days']: d['cards'] = fold(d['cards'])
# ---- the publisher's corrections list (2025 edition): Pig Dice Game added to these weeks' review
for t_ in terms:
    for w in t_['weeks']:
        if t_['term'] == 3 and w['week'] in (4, 7, 9, 10) and w.get('review') is not None and not any('Pig Dice' in x for x in w['review']):
            w['review'] = w['review'] + ['Pig Dice Game']
# ---- printables and answer keys, by lesson code
import subprocess
def titles(pdf, n):
    out = []
    for i in range(1, n + 1):
        tx = subprocess.run(['pdftotext', '-f', str(i), '-l', str(i), '-layout', pdf, '-'], capture_output=True, text=True).stdout.replace('\u200b', '')
        m = re.search(r'•\s*(.+?)\s*•', tx); c = re.search(r'AR\.\s*Y1\.?\s*T(\d)\.\s*W(\d+)\.\s*(L\d+|Review)', tx)
        if m and c: out.append((i, clean(m.group(1)), int(c.group(1)), int(c.group(2)), c.group(3)))
    return out
UP = '/mnt/user-data/uploads/'
PR = titles(UP + 'd73a21ed-AR.Y1.Bundle_Printables.pdf', 44); KY = titles(UP + '27fe372e-AR.Y1.Bundle_Printables_Answer_Keys.pdf', 27)
for (pg, title, tt, ww, code) in PR:
    T_ = terms[tt - 1]; W_ = [w for w in T_['weeks'] if w['week'] == ww][0]
    cand = [d for d in W_['days'] if d.get('code') == code] or [d for d in W_['days'] if norm(title)[:8] in norm(d['title'])] or ([d for d in W_['days'] if d.get('code') == 'gen'] if code == 'Review' else ([W_['days'][int(code[1:]) - 1]] if code.startswith('L') and int(code[1:]) <= len(W_['days']) else []))
    if not cand: print('no day for printable', pg, title, tt, ww, code); continue
    d = cand[0]; d.setdefault('print', [])
    keys = [k[0] for k in KY if k[2] == tt and k[3] == ww and k[4] == code and (k[1].replace(' Answer Key', '') == title)]
    ex = [x for x in d['print'] if x['title'] == title]
    if ex: ex[0]['pages'].append(pg); ex[0]['key'] = sorted(set(ex[0]['key'] + keys))
    else: d['print'].append({'title': title, 'pages': [pg], 'key': keys})
# ---- review activities: where each one is in the Review Activities & Games document
RH = json.load(open('/home/claude/bt2/revheads.json'))
def rnorm(s): return re.sub(r'[^a-z]', '', s.lower().replace('’', "'").split('(')[0])
RHN = {rnorm(k): v for k, v in RH.items()}
CATS = {rnorm(x) for x in ['Addition & Subtraction', 'Analysis', 'Geometry', 'Measurement', 'Mixed Review', 'Money', 'Multiplication & Division', 'Number Relationships']}
def find_act(name):
    n = rnorm(name)
    if n in RHN: return RHN[n]
    for k, v in RHN.items():
        if len(n) > 5 and (k.startswith(n) or n.startswith(k)): return v
    return None
for t_ in terms:
    for w in t_['weeks']:
        w['reviewp'] = [None if rnorm(x) in CATS else find_act(x) for x in (w.get('review') or [])]
        for d in w['days']:
            if d.get('code') == 'gen' and w.get('review'):
                acts = [{'t': 'act', 'name': x, 'page': p} for x, p in zip(w['review'], w['reviewp']) if p and rnorm(x) not in CATS]
                if acts: d['cards'] = d['cards'][:1] + acts + d['cards'][1:]
# ---- links in the guide pages (support videos, readings)
GL = json.load(open('/home/claude/bt2/guidelinks.json'))
for t_ in terms:
    for w in t_['weeks']:
        for d in w['days']:
            ls = []
            for pg in d.get('pdf') or []:
                for u, lab in GL.get(str(pg), []):
                    if 'fsymbols' in u or not lab or lab in ('•',): continue
                    if [u, lab] not in ls: ls.append([u, lab])
            if ls: d['links'] = ls
corr = subprocess.run(['pandoc', UP + '5e50e6d1-Arithmetic_Year_1_Corrections.docx', '-t', 'plain'], capture_output=True, text=True).stdout
LIB = [['cm', 'A Charlotte Mason Math Education', 7], ['prog', 'The Arithmetic Progression', 14], ['about', 'All About the Arithmetic Guides', 6], ['rev', 'Arithmetic Review Activities & Games', 34],
       ['addsub', 'All About Adding & Subtracting', 1], ['addtab', 'The Addition Tables & Flashcards', 3], ['nline', 'Number Line Instructions', 1], ['videos', 'Support Videos List', 1],
       ['print', 'Year 1 Printables', 44], ['key', 'Printables Answer Keys', 27]]
out = {'title': 'Arithmetic, Year 1', 'year': year_notes, 'terms': terms, 'library': LIB, 'videoLink': 'https://bandtmath.qrd.by/2p3qx6', 'corrections': clean(corr)[:4000]}
json.dump(out, open('/home/claude/bt/btguide.json', 'w'), ensure_ascii=False)
nd = sum(len(w['days']) for t in terms for w in t['weeks']); nc = sum(len(d['cards']) for t in terms for w in t['weeks'] for d in w['days'])
print(nd, 'days', nc, 'cards', len(json.dumps(out)) // 1024, 'KB')
for t in terms:
    for w in t['weeks']: print(t['term'], w['week'], [d['title'][:18] + ('*' if not d.get('pdf') else '') for d in w['days']])
