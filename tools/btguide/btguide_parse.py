"""Turn the family's Beauty & Truth AR.Y1 guide (pdftotext -layout) into weeks, days and cards.
Output stays private: it is encrypted before it goes into the app."""
import re, json, sys
T = open('/home/claude/bt/ary1.txt').read().replace('ﬁ', 'fi').replace('ﬂ', 'fl').replace('ﬀ', 'ff').replace(' ', ' ')
lines = T.split('\n')
RUNS = json.load(open('/home/claude/bt/runs.json'))
PDFP = {}
for l in open('/home/claude/bt/pagemap.txt'):
    a, b = l.strip().split('|'); m = re.match(r'Y1\.T(\d) • (\d+)', b)
    if m: PDFP[(int(m.group(1)), int(m.group(2)))] = int(a)
def runs_for(pages):
    rs = []
    for pg in pages:
        n = PDFP.get(pg)
        if n: rs += RUNS.get(str(n), [])
    out = []
    for r in rs:
        r = re.sub(r'^\s*([a-z]{1,4}|\d{1,2})\.\s+', '', r).strip()
        r = re.sub(r'\s+', ' ', r)
        if len(r) > 3: out.append(r)
    return sorted(set(out), key=len, reverse=True)
def mark(s, rs):
    for r in rs:
        if r in s and '⟦' + r not in s:
            s = s.replace(r, '⟦' + r + '⟧', 1); continue
        for piece in re.split(r'(?<=[.!?])\s+', r):
            if len(piece) > 7 and piece in s and '⟦' + piece not in s: s = s.replace(piece, '⟦' + piece + '⟧', 1)
    s = re.sub(r'\b(\w+)⟦(?=\w)', r'⟦\1', s)
    return re.sub(r'⟧(\s*)⟦', r'\1', s)
PAGE = re.compile(r'©2025 Beauty & Truth Math\s+Arithmetic\s*•\s*Y1\.T(\d)\s*•\s*(\d+)')
HEAD = re.compile(r'^\s*•\s*(.+?)\s*•\s*$')
CODE = re.compile(r'^\s*AR\.\s*Y1\.?\s*T(\d)\.\s*W(\d+)\.\s*(L\d+|Review|[A-Za-z][A-Za-z ]+)\s*$')
WKH = re.compile(r'ARITHMETIC\. YEAR 1\. TERM (\d)\. WEEK (\d+)')

# page number of each line (footer comes after the page's text)
page_of = [None] * len(lines); pend = []
for i, l in enumerate(lines):
    pend.append(i); m = PAGE.search(l)
    if m:
        for j in pend: page_of[j] = (int(m.group(1)), int(m.group(2)))
        pend = []

def split2(l, at=None):
    """split a two-column layout line into (left, right)"""
    if at is None:
        m = re.search(r'\S(\s{3,})(\S)', l)
        if not m or m.start(2) < 30: return l.rstrip(), ''
        at = m.start(2)
    return l[:at].rstrip(), l[at:].strip()

# --- find blocks: weeks and lessons
blocks = []
i = 0
while i < len(lines):
    m = WKH.search(lines[i])
    if m: blocks.append(('week', i, int(m.group(1)), int(m.group(2)))); i += 1; continue
    h = HEAD.match(lines[i])
    if h and i + 1 < len(lines):
        for k in (1, 2):
            c = CODE.match(lines[i + k]) if i + k < len(lines) else None
            if c: blocks.append(('lesson', i, int(c.group(1)), int(c.group(2)), c.group(3), h.group(1))); break
    i += 1
ends = [b[1] for b in blocks[1:]] + [len(lines)]
# the term reference sections (problem suggestions etc.) end the last lesson of each term
TERM_END = [i for i, l in enumerate(lines) if re.match(r'^\s*(ALL ABOUT THE TERM|PROBLEM SUGGESTIONS)\s*$', l)]
def body(b, e):
    stop = min([x for x in TERM_END if x > b] + [e])
    out = []
    for l in lines[b:stop]:
        if PAGE.search(l) or '©2025' in l: continue
        out.append(l.replace('\t', '    '))
    return out

def clean(s): return re.sub(r'\s+', ' ', s).strip()

def week_meta(bl):
    txt = '\n'.join(bl)
    def sect(name, stops):
        m = re.search(name + r'\s*\n(.*?)(?=\n\s*(' + '|'.join(stops) + r')\b|\Z)', txt, re.S)
        return m.group(1) if m else ''
    ov = clean(sect('OVERVIEW', ['BIG IDEAS', 'SUGGESTED PACE']))
    # two-column part: pace | review (or mental maths)
    left, right, rhead = [], [], ''
    on = False
    for l in bl:
        if re.match(r'^\s*SUGGESTED PACE', l): on = True; rhead = split2(l)[1]; continue
        if on and re.match(r'^\s*(TEACHER PREP|$)', l) and False: pass
        if on:
            a, b = split2(l, 48) if len(l) > 48 else (l.rstrip(), '')
            left.append(a); right.append(b)
    L = '\n'.join(left)
    days = []
    for m in re.finditer(r'Day (\d): (.*?)(?=\n\s*Day \d:|\n\s*\n|\n\s*SPECIAL|\Z)', L, re.S): days.append(clean(m.group(2)))
    mats = [clean(x) for x in re.findall(r'●\s*(.*?)(?=\n\s*●|\n\s*\n|\Z)', L.split('SPECIAL MATERIALS NEEDED')[-1], re.S)] if 'SPECIAL MATERIALS NEEDED' in L else []
    R = rhead + '\n' + '\n'.join(right)
    segs = re.split(r'(SUGGESTED REVIEW|MENTAL MATH IDEAS)', R)
    mental, review = [], []
    for h2, body2 in zip(segs[1::2], segs[2::2]):
        body2 = re.split(r'\n\s*(SPECIAL MATERIALS|TEACHER PREP)', body2)[0]
        its = [clean(x).lstrip('●○ ').strip() for x in re.split(r'\n(?=\s*[●○])', body2) if clean(x)]
        (mental if h2.startswith('MENTAL') else review).extend(x for x in its if x)
    prep = clean(sect('TEACHER PREP', ['SPECIAL', 'SUGGESTED', 'BIG IDEAS', '•']))
    big = [clean(x) for x in re.findall(r'●\s*(.*?)(?=\n\s*●|\n\s*\n|\Z)', sect(r'BIG IDEAS (?:NEEDED BEFORE BEGINNING|TO BE REVIEWED)', ['SUGGESTED', 'SPECIAL', 'TEACHER']), re.S)]
    note = clean(sect('Note:', ['BIG IDEAS', 'SUGGESTED'])) if 'Note:' in txt else ''
    return {'overview': ov + (' ' + note if note else ''), 'days': days, 'materials': mats, 'mental': mental, 'review': review, 'prep': prep, 'big': big}

# ---------------- lesson body -> items
NUMI = re.compile(r'^(\s*)(\d{1,2})\.\s+(.*)$')
SUBI = re.compile(r'^(\s*)([a-z]|i{1,3}|iv|v|vi{0,3}|ix|x)\.\s+(.*)$')
def lesson_parse(bl):
    txt = '\n'.join(bl)
    # header two-column: objectives | materials
    obj, mats = [], []
    on = None
    for l in bl:
        if re.match(r'^\s*OBJECTIVES', l): on = 'o'; continue
        if on == 'o':
            if re.match(r'^\s*(SPECIAL NOTE|THE PLAN|Instructions:)', l) or (not l.strip() and obj and mats and False): break
            if not l.strip():
                if obj: on = 'done'
                continue
            a, b = split2(l, 49) if len(l) > 49 else (l, '')
            obj.append(a.strip()); mats.append(b)
    note = ''
    m = re.search(r'SPECIAL NOTE\s*\n(.*?)\n\s*\n', txt, re.S)
    if m: note = clean(m.group(1))
    m = re.search(r'Special Materials Needed:(.*?)\n(?=\s*Instructions:|\s*\d+\.)', txt, re.S)
    if m and not any(mats): mats = [m.group(1)]
    instr = ''
    m = re.search(r'Instructions:(.*?)(?=\n\s*1\.)', txt, re.S)
    if m: instr = clean(m.group(1))
    # the plan
    start = None
    for k, l in enumerate(bl):
        if re.match(r'^\s*THE PLAN\s*$', l): start = k + 1; break
        if re.match(r'^\s*(Instructions:|Special Materials Needed:)', l) and start is None:
            j = k
            while j < len(bl) and not re.match(r'^\s*Instructions:', bl[j]): j += 1
            if j < len(bl): start = j; break
    if start is None:
        k = next((i + 1 for i, l in enumerate(bl) if CODE.match(l)), 0)
        while k < len(bl):
            l = bl[k]
            if not l.strip() or HEAD.match(l): k += 1; continue
            if re.match(r'^\s*Materials:', l):
                k += 1
                while k < len(bl) and bl[k].strip(): k += 1
                continue
            start = k; break
    plan = bl[start:] if start is not None else []
    if plan: plan = [re.sub(r'^\s*Instructions:\s*', '', plan[0])] + plan[1:]
    return {'obj': clean(' '.join(obj)), 'mats': clean(' '.join(mats)), 'note': note, 'instr': '', 'plan': plan}

def is_twocol_problems(chunk):
    n = sum(1 for l in chunk if re.search(r'\S\s{6,}\S', l))
    return n >= 3 and any(re.search(r'\(\s*[^)]*\)', l) for l in chunk)

def unzip_cols(plan):
    """two columns of lettered sub-items side by side: put the right column after the left one"""
    out, right = [], []
    for l in plan:
        m = re.search(r'\S(\s{6,})((?:[a-z]{1,3}|\d{1,2})\.\s+\S.*)$', l)
        if m and not re.match(r'^\s*\d[\d\s+\-−=]*=\s*\d', l):
            out.append(l[:m.start(1) + 1]); right.append(' ' * (len(l) - len(l.lstrip())) + m.group(2)); continue
        if right: out += right; right = []
        out.append(l)
    return out + right
def chunks(l):
    return [(m.start(), m.group()) for m in re.finditer(r'\S+(?: \S+)*(?: {1,2}\S+(?: \S+)*)*', l)]
def items_from_plan(plan):
    """returns list of (level, text) items; two-column problem sheets become ('prob', eq, story)"""
    plan = unzip_cols(plan)
    items = []; cur = None
    k = 0
    while k < len(plan):
        l = plan[k]
        # a table: column headers that are questions, then rows whose answers are in (brackets)
        nx = next((x for x in plan[k + 1:k + 3] if x.strip()), '')
        if not NUMI.match(l) and len(chunks(l)) >= 3 and ((l + nx).count('?') >= 2 or re.match(r'^\s*Start with\s{3,}Owe\s{3,}End with\s*$', l)):
            j = k; head = []
            while j < len(plan) and plan[j].strip(): head.append(plan[j]); j += 1
            cols = [c[0] + len(c[1]) / 2 for c in chunks(head[0])]
            def col_of(c):
                mid = c[0] + len(c[1]) / 2
                return min(range(len(cols)), key=lambda i: abs(mid - cols[i]))
            hd = [''] * len(cols)
            for x in head:
                for c in chunks(x): hd[col_of(c)] += ' ' + c[1]
            rows = []; cur_r = None; foot = []
            while j < len(plan) and not NUMI.match(plan[j]) and not re.match(r'^\s*(©|•|AR\.)', plan[j]):
                x = plan[j]
                if not x.strip():
                    cur_r = None
                elif re.match(r'^\*', x.strip()) or (foot and not re.search(r'\s{6,}', x.strip())):
                    if re.match(r'^\*', x.strip()): foot.append([len(rows), x.strip().lstrip('*')])
                    else: foot[-1][1] += ' ' + x.strip()
                else:
                    if cur_r is None: cur_r = [''] * len(cols); rows.append(cur_r)
                    for c in chunks(x): cur_r[col_of(c)] += ' ' + c[1]
                j += 1
            items.append(('table', [clean(h) for h in hd], [[clean(c) for c in r] for r in rows], foot))
            k = j; cur = None; continue
        # a problem sheet: lines with an equation at the left start and a second column
        if re.match(r'^\s*\d[\d\s+\-−×÷=¢$]*=\s*\d', l) and re.search(r'\S\s{6,}\S', l):
            j = k; sheet = []
            while j < len(plan) and not NUMI.match(plan[j]) and not re.match(r'^\s*References?\s*$', plan[j]):
                sheet.append(plan[j]); j += 1
            # split columns at the start of the right equation in the first line
            at = re.search(r'\S(\s{6,})(\S)', l).start(2)
            Lc, Rc = [], []
            for x in sheet:
                if not x.strip(): Lc.append(''); Rc.append(''); continue
                lead = len(x) - len(x.lstrip())
                if lead >= at - 8: Lc.append(''); Rc.append(x.strip()); continue
                best = None
                for g in re.finditer(r'\S(\s{2,})(?=\S)', x):
                    e = g.end()
                    if abs(e - at) <= 12 and (best is None or abs(e - at) < abs(best - at)): best = e
                if best is None: Lc.append(x.strip()); Rc.append('')
                else: Lc.append(x[:best].strip()); Rc.append(x[best:].strip())
            for col in (Lc, Rc):
                buf = []
                for x in col + ['']:
                    if re.match(r'^\s*\d[\d\s+\-−×÷=]*=\s*\d+\s*$', x.strip() and x or '#'):
                        if buf: items.append(('prob', buf)); buf = []
                        buf = [x.strip()]
                    elif x.strip(): buf.append(x.strip())
                    elif buf and len(buf) > 1 and buf[-1].endswith(')'): items.append(('prob', buf)); buf = []
                if buf: items.append(('prob', buf))
            k = j; cur = None; continue
        if re.match(r'^\s*References?\s*$', l): break
        m = NUMI.match(l)
        if m and len(m.group(1)) < 8:
            cur = [0, m.group(3).strip(), int(m.group(2))]; items.append(cur); k += 1; continue
        m = SUBI.match(l)
        if m and cur is not None:
            lvl = 1 if not re.match(r'i{1,3}|iv|vi{0,3}|ix|x', m.group(2)) or len(m.group(1)) < 14 else 2
            if m.group(2) == 'i' and len(m.group(1)) < 14: lvl = 1
            cur = [lvl, m.group(3).strip()]; items.append(cur); k += 1; continue
        if re.match(r'^\s*[●○]\s+', l):
            cur = [1, re.sub(r'^\s*[●○]\s+', '', l).strip()]; items.append(cur); k += 1; continue
        if re.match(r'^\s*Bonus Challenge Questions\s*$', l):
            cur = [0, l.strip() + ':']; items.append(cur); cur = None; k += 1; continue
        if re.match(r'^\s*[A-Z][A-Za-z0-9 &’\']{2,30}:\s', l) and (cur is None or cur[0] == 0 and len(l) - len(l.lstrip()) < 4):
            cur = [0, l.strip()]; items.append(cur); k += 1; continue
        if l.strip() and cur is not None:
            cur[1] += ' ' + l.strip()
        elif l.strip() and cur is None:
            cur = [0, l.strip()]; items.append(cur)
        k += 1
    return items

# ---------------- items -> cards
STUD = re.compile(r"\b(the|your|each|a|this) students?(’s|'s)?\b|\bhave (him|her|them)\b|\b(ask|tell|show|help|let) (him|her|them)\b", re.I)
MOVE = re.compile(r"(take a (quick )?break|stand up|jump|hop|spin around|jumping jacks|wiggle|march|skip around|stretch)", re.I)
def sentences(s):
    out, on = [], False
    for x in sentences0(s):
        if on: x = '⟦' + x
        for ch in x:
            if ch == '⟦': on = True
            elif ch == '⟧': on = False
        if on: x = x + '⟧'
        out.append(x)
    return out
def sentences0(s): return [x for x in re.split(r'(?<=[.!?⟧])\s+(?=[A-Z“"(⟦])|(?<=[.!?])\s*(?=⟦)|(?<=⟧)\s*(?=[A-Z“"])', s) if x.strip()]
DIRECT = re.compile(r"^(Hold up|Lay |Hand |Give the|Give him|Give her|Place |Set out|Set up|Shuffle|Allow |Ask the|Let the|Help the|Model |Demonstrate|Show the|Display|Read the|Read aloud|Cover |Remove |Spread |Arrange|Gather|Continue |Choose |Select |Hide |Reveal|Before |After the student|Repeat |Prepare|Put the|Put out|Write .* on the board|Draw .* (for|on) the|At the top of the student|Turn to page|Have |Encourage|Review the|Check |Note:|Optional)")
USE_IT = [True]
def ismum(x):
    if USE_IT[0]:
        br = re.search(r'[⟦⟧]', x)
        on = bool(br) and br.group() == '⟧'; inside = plain = 0
        for ch in x:
            if ch == '⟦': on = True
            elif ch == '⟧': on = False
            elif ch.isalnum():
                if on: inside += 1
                else: plain += 1
        if inside > plain: return True
        return bool(STUD.search(x) and not re.search(r'\byou\b', x, re.I)) or bool(re.match(r'\W*(Special )?Note:', x))
    return bool(STUD.search(x) or DIRECT.match(x))
def seq(s):
    out = []
    for x in sentences(s):
        k = 'mum' if ismum(x) else 'say'
        if out and out[-1]['t'] == k: out[-1]['text'] += ' ' + x
        else: out.append({'t': k, 'text': x})
    return out
def psplit(s):
    """split text into plain runs and top-level (bracketed) groups; brackets may nest"""
    out, buf, depth, start = [], '', 0, 0
    for i, ch in enumerate(s):
        if ch == '(':
            if depth == 0: out.append(buf); buf = ''; start = i
            depth += 1; buf += ch
        elif ch == ')' and depth:
            depth -= 1; buf += ch
            if depth == 0:
                if len(buf) <= 200: out.append(buf)
                else: out[-1] += buf
                buf = ''
        else: buf += ch
    out.append(buf)
    return [x for x in out if x != '']
def num_answer(a):
    m = re.match(r'^\s*(\d{1,3}(?:,\d{3})?)(?:\s*¢|\s+[a-zA-Z].*)?\s*$', a)
    if m and not re.search(r'\d+\s*[-–,]\s*\d', a) and len(re.findall(r'\d+', a.replace(',', ''))) == 1 and not re.search(r'\b(and|or|tens?|units?)\b.*\b(one|two|three|four|five|six|seven|eight|nine)\b', a, re.I): return m.group(1).replace(',', '')
    return None
def make_cards(items, page):
    cards = []
    for it in items:
        n0 = len(cards)
        if it[0] not in ('prob', 'table') and len(it) > 2: STEPQ.append((n0, it[2]))
        if it[0] == 'table':
            hd, rows, foot = it[1], it[2], it[3]
            if hd[:3] == ['Start with', 'Owe', 'End with']:
                # the guide's own pattern from the step above: how much is this? you owe me..., how much do you still have?
                for r in rows:
                    m0 = re.match(r'(.*?)\(\s*([^()]*?)\s*\)', r[0]); m2 = re.match(r'(.*?)\(\s*([^()]*?)\s*\)', r[2])
                    if not (m0 and m2): continue
                    give = m0.group(1).strip(); owe = r[1].strip(); end = m2.group(1).strip()
                    cards.append({'t': 'think', 'q': 'How many cents is this?', 'ans': m0.group(2), 'a': num_answer(m0.group(2)), 'pre': 'Hand the student ' + give.lower().replace('&', 'and') + '.'})
                    cards.append({'t': 'think', 'q': 'You owe me ' + owe + '. Go ahead and pay me the ' + owe + '. How much money do you still have?', 'ans': m2.group(2) + ' (' + end.lower().replace('&', 'and') + ')', 'a': num_answer(m2.group(2))})
                for c in cards:
                    if c.get('a') is None: c.pop('a', None)
                continue
            for ri, r in enumerate(rows):
                first = True
                for ci in range(1, len(hd)):
                    a = r[ci].strip()
                    if not (a.startswith('(') and a.endswith(')')): continue
                    a = a[1:-1].strip(); q = hd[ci]
                    c = {'t': 'think', 'q': q, 'ans': a}
                    n = num_answer(a)
                    if n: c['a'] = n
                    if first:
                        what = re.sub(r':$', '', hd[0]) + ' ' + r[0].rstrip('*').strip()
                        c['pre'] = ' '.join([what.strip() + '.'] + [ft for fi, ft in foot if fi == ri + 1]); first = False
                    cards.append(c)
            continue
        if it[0] == 'prob':
            buf = it[1]; eqn = buf[0] if re.search(r'=', buf[0]) else ''
            story = ' '.join(buf[1:] if eqn else buf)
            m = re.search(r'\(([^()]*)\)\s*$', story)
            if not m: continue
            q = story[:m.start()].strip(); a = m.group(1).strip()
            c = {'t': 'think', 'q': q, 'ans': a}
            n = num_answer(a)
            if n: c['a'] = n
            if eqn: c['why'] = eqn
            cards.append(c); continue
        lvl, s = it[0], it[1]
        s = clean(s)
        if not s: continue
        # questions with answers in brackets: split into question cards; stage notes become notes for Mum
        s = re.sub(r'•\s*[A-Z][A-Z ]{3,}\s*•', '', s)
        s = re.sub(r'\((or [^()]{1,40})\)', r'⦅\1⦆', s)
        # a bracket inside Mum's own (italic) words is part of her note, not an answer
        s = re.sub(r'⟦[^⟦⟧]*⟧', lambda m: re.sub(r'\(([^()]*)\)', r'⦅\1⦆', m.group()), s)
        parts = psplit(s)
        if len(parts) > 1:
            ev = []; q = ''; pend = []
            for p in parts:
                if p.startswith('(') and p.endswith(')'):
                    inner = p[1:-1].strip()
                    qs = q.strip()
                    note = ('⟦' in p and len(re.sub(r'⟦[^⟧]*⟧', '', inner)) < 4) or re.match(r'(?i)(see |the students?|this is |note|optional|e\.g\.|as needed|if |for example|students?|or |prgm|page|as shown|such as|printable|shown|answers? (may|will) vary|i\.e\.)', inner) and not re.match(r'\d', inner)
                    if not note and not qs.endswith('?') and re.match(r'[a-z]', inner) and re.match(r'(gesture|point|tap|hold|show|draw|write|lay|place|hand|touch|clap|count|wait|pause|nod|hide|cover|move|put|give|pick|slide|flip|turn|use|have|let|ask|say|read|demonstrate|model)\b', inner): note = True
                    if not qs and ev and ev[-1][0] == 'qa' and not note:
                        # a second bracket straight after an answer: part of that answer
                        ev[-1][2] += ' (' + inner + ')'; continue
                    if note and qs and not re.search(r'[.!?:]$', qs):
                        pend.append(['note', inner]); continue   # mid-sentence: keep the sentence whole
                    if note or not qs:
                        if qs: ev.append(['t', qs]); ev.extend(pend); pend = []
                        ev.append(['note', inner]); q = ''; continue
                    ev.append(['qa', qs, inner]); ev.extend(pend); pend = []; q = ''
                else: q += p
            if q.strip(): ev.append(['t', q.strip()])
            ev.extend(pend)
            for j, e in enumerate(ev):
                if e[0] == 'note': cards.append({'t': 'mum', 'text': e[1][0].upper() + e[1][1:]}); continue
                if e[0] == 't':
                    prev = cards[-1] if cards else None
                    if j > 0 and ev[j - 1][0] == 'qa' and prev and prev['t'] == 'think':
                        # the guide's order: what Mum says straight after the answer, then Mum's own step,
                        # then anything she says after that step (a new card, so it comes after the step)
                        ts = sentences(e[1]); k0 = next((i for i, x in enumerate(ts) if ismum(x)), len(ts))
                        w = ts[:k0]; rest = ts[k0:]
                        if w: prev['why'] = ' '.join(w)
                        if rest and not any(not ismum(x) for x in rest): prev['mumnote'] = ' '.join(rest)
                        elif rest: cards.extend(seq(' '.join(rest)))
                    else: cards.extend(seq(e[1]))
                    continue
                qq, aa = e[1], e[2]
                ss = sentences(qq); ask = ss[-1] if ss else qq
                pre = ss[:-1]; story = []
                while pre and not ismum(pre[-1]) and len(' '.join(story + [pre[-1]])) < 300:
                    story.insert(0, pre.pop())
                if pre: cards.extend(seq(' '.join(pre)))
                if story: ask = ' '.join(story + [ask])
                if (ismum(ask) or re.match(r'\W*[A-Z][A-Za-z ]{2,25}:', ask)) and not ask.endswith('?'):
                    cards.append({'t': 'mum', 'text': ask + ' (' + aa + ')'}); continue
                c = {'t': 'think', 'q': ask, 'ans': aa}
                n = num_answer(aa)
                if n and ask.count('?') < 2: c['a'] = n
                cards.append(c)
            continue
        if MOVE.search(s) and len(s) < 400 and not STUD.search(s): cards.append({'t': 'move', 'text': s}); continue
        cards.extend(seq(s))
    for c in cards:
        if c['t'] == 'think' and not re.sub(r'[⟦⟧\s]', '', c['q']):
            a = c.get('ans', ''); c.clear(); c.update({'t': 'mum', 'text': a})
    return [c for c in cards if c.get('t') != 'mum' or c.get('text')]

STEPQ = []
weeks = {}
lessons = []
for bi, b in enumerate(blocks):
    bl = body(b[1], ends[bi]); pg = page_of[b[1]]
    if b[0] == 'week':
        weeks[(b[2], b[3])] = dict(week_meta(bl), term=b[2], week=b[3], page=pg[1] if pg else None)
    else:
        L = lesson_parse(bl)
        items = items_from_plan(L['plan'])
        pages = sorted(set(page_of[j] for j in range(b[1], ends[bi]) if page_of[j]))
        rs = runs_for(pages); USE_IT[0] = bool(rs)
        items = [it if it[0] in ('prob', 'table') else [it[0], mark(clean(it[1]), rs)] + it[2:] for it in items]
        STEPQ.clear(); cards = make_cards(items, pg)
        for n0, sn in STEPQ:
            if n0 < len(cards) and 'step' not in cards[n0]: cards[n0]['step'] = sn
        for c in cards:
            for k in ('text', 'q', 'ans', 'why', 'mumnote'):
                if k in c: c[k] = c[k].replace('⦅', '(').replace('⦆', ')')
                if k in c: c[k] = re.sub(r'\s+([,.!?])', r'\1', c[k].replace('⟦', '').replace('⟧', '')).strip()
        if len(cards) < 3:
            raw = clean(' '.join(x.strip() for x in L['plan'] if x.strip() and not re.match(r'^\s*(References?|https?:|Wentworth)', x.strip())))
            if raw and not any(raw[:40] in (c.get('text', '') + c.get('q', '')) for c in cards): cards = [{'t': 'mum', 'text': raw}] + cards
        lessons.append({'term': b[2], 'week': b[3], 'code': b[4], 'title': b[5], 'page': pg[1] if pg else None, 'obj': L['obj'], 'mats': L['mats'], 'note': L['note'], 'instr': L['instr'], 'code': b[4], 'cards': cards, 'pages': [p[1] for p in pages], 'pdf': [PDFP[p] for p in pages if p in PDFP]})

json.dump({'weeks': [weeks[k] for k in sorted(weeks)], 'lessons': lessons}, open('/home/claude/bt/parsed.json', 'w'), ensure_ascii=False, indent=1)
print(len(weeks), 'weeks', len(lessons), 'lessons', sum(len(l['cards']) for l in lessons), 'cards')
print('empty lessons:', [(l['term'], l['week'], l['code'], l['title']) for l in lessons if len(l['cards']) < 3])
