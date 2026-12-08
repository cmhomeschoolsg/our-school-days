"""Holden, The Sciences (Ginn 1902), Books II-IV (Physics, Chemistry, Meteorology, pp. 73-184), from the
Internet Archive scan sciencesreadingb00holdrich (its _djvu.txt OCR file).
Usage: python3 holden.py sciencesreadingb00holdrich_djvu.txt holden.json
Writes the readings as paragraphs ({p}), with the pictures' captions and the footnotes kept where they stand ({cap}).
The pictures themselves are not in the app (the scan's page images cannot be reached from the build machine)."""
import json, re, sys
from wordfreq import zipf_frequency as zf

SRC = open(sys.argv[1], encoding='utf-8').read().replace('\r', '').split('\n')
a = next(i for i, l in enumerate(SRC) if re.fullmatch(r'\s*BOOK\s+II\s*', l))
b = next(i for i, l in enumerate(SRC) if re.fullmatch(r'\s*BOOK\s+V\s*', l))
L = [re.sub(r'\s+', ' ', l).strip() for l in SRC[a + 1:b]]

# ---- 1. scanning slips put right before anything else (read against the sense of the passage)
LINEFIX = {
}
L = [LINEFIX.get(l, l) for l in L]

SPEAK = r'(?:Tom|Mary|Agnes|Fred|Jack|Eleanor|Uncle John|Father|Mother)'
def num(t):
    t = t.replace('l', '1').replace('I', '1').replace('i', '1').replace('o', '0').replace('O', '0').replace(' ', '')
    return int(t) if re.fullmatch(r'\d{2,3}', t) else None
HEAD = re.compile(r'^(?:(\S{2,5}) )?(THE SCIENCES|PHYSICS|CHEMISTRY|METEOROLOGY)(?: ?— ?APPENDIX)?(?: (\S{1,3}(?: \S{1,2})?))?$')
STAMP = {'UNIVERSITY', 'OF', 'CALIFORNIA', 'LIBRARY', 'OF THE', 'UNIVERSITY OF CALIFORNIA'}

# ---- 2. chunks (runs of lines between blank lines), with the page each starts on
chunks, cur, page, appx = [], [], 73, False
def flush():
    global cur
    if cur: chunks.append((page, cur, appx))
    cur = []
for l in L:
    if not l:
        flush(); continue
    if l == 'APPENDIX': flush(); appx = True; continue
    if l == 'BOOK III': flush(); appx = False; continue
    m = HEAD.match(l)
    n = num(l) if len(l) <= 6 else None
    if m and (m.group(1) is None or num(m.group(1))) and (m.group(3) is None or num(m.group(3))):
        flush()
        pn = num(m.group(1) or m.group(3) or '')
        if pn: page = pn
        continue
    if n and 70 < n < 190 and abs(n - page) <= 3:
        flush(); page = n; continue
    if l.startswith('THE SCIENCE THAT') or l.startswith('THE SCIENCE’ OF') or l.startswith("THE SCIENCE' OF"): flush(); continue
    if l in STAMP or l in ('BOOK III', 'BOOK IV', 'CHEMISTRY', 'METEOROLOGY'): flush(); continue
    cur.append(l)
flush()

def is_fig(l): return re.match(r'^F[Il1]G[.:,\-]? ?[\dion ]+', l)
def long_(l): return len(l) > 70
def caption_like(ls):
    if sum(long_(x) for x in ls) * 2 >= len(ls) and long_(ls[0]): return True
    return False

# ---- 3. sort each chunk into body text, figure titles, captions, footnotes
items = []      # (kind, page, text)   kind: body / cap / note
for k, (pg, ls, ax) in enumerate(chunks):
    body, i = [], 0
    while i < len(ls):
        l = ls[i]
        if is_fig(l):
            t = re.sub(r'^F[Il1]G[.:,\-]? ?((?:[\dion] ?)+)\.?(?= |$)', lambda m: 'Fig. ' + m.group(1).replace(' ', '').replace('i', '1').replace('o', '0').replace('n', '1') + '.', l)
            j = i + 1
            while j < len(ls) and ls[j].isupper() and len(ls[j]) < 60: t += ' ' + ls[j]; j += 1
            if body: items.append(('body', pg, body)); body = []
            items.append(('fig', pg, [t])); i = j; continue
        if re.match(r'^[12] [A-Z(]', l) and (long_(l) or i == len(ls) - 1 or (i + 1 < len(ls) and long_(ls[i + 1]))):
            if body: items.append(('body', pg, body)); body = []
            items.append(('note', pg, ls[i:])); i = len(ls); continue
        body.append(l); i += 1
    if body:
        kind = 'cap' if (caption_like(body) and not ax) else 'body'
        items.append((kind, pg, body))

# a short chunk just under a figure title, in capitals or not starting like the text, is that figure's caption
out = []
for k, (kind, pg, ls) in enumerate(items):
    if kind == 'body' and out and out[-1][0] == 'fig':
        first = ls[0]
        if (first[0].isupper() and not re.match(SPEAK + r'\.', first) and not re.match(r'^[A-Z][^.—]{2,70}\. ?— ', first)
                and max(len(x) for x in ls) < 50 and re.search(r'[.)]$', ls[-1])) or all(x.isupper() for x in ls):
            kind = 'cap'
    out.append((kind, pg, ls))
items = out

# ---- 4. join lines into text
def joinlines(ls):
    t = ''
    for l in ls:
        if not t: t = l; continue
        m = re.search(r'(\w+)-$', t)
        if m:
            w2 = re.match(r'[\w’\']+', l)
            whole = m.group(1) + (w2.group(0) if w2 else '')
            if w2 and (zf(whole.lower(), 'en') >= 2.0 or zf(m.group(1).lower(), 'en') < 2.0 or zf(w2.group(0).lower(), 'en') < 2.0):
                t = t[:-1] + l
            else: t = t + l
        else: t = t + ' ' + l
    return t

# ---- 5. paragraphs: a chunk carries on the paragraph before it unless it clearly starts a new one
def starts_new(t):
    return bool(re.match(r'^["“]|^' + SPEAK + r'\.|^[A-Z][^.—]{2,80}\.\s?[12]?\s?— ?', t))
paras = []      # [kind, page, text]
for kind, pg, ls in items:
    t = joinlines(ls)
    if kind == 'body':
        prev = next((p for p in reversed(paras) if p[0] == 'body'), None)
        ended = prev and re.search(r'[.!?:]["”’\']?\s*\)?[12]?$', prev[2])
        if prev and (not ended or t[:1].islower() or (not starts_new(t) and not ended)):
            # carry on across the picture / page break
            idx = paras.index(prev)
            pt = prev[2]
            if re.search(r'\w-$', pt):
                w1 = re.search(r'(\w+)-$', pt).group(1); w2 = re.match(r'[\w’\']+', t)
                pt = pt[:-1] + t if (w2 and zf((w1 + w2.group(0)).lower(), 'en') >= 2.0) else pt + t
            else: pt = pt + ' ' + t
            prev[2] = pt
            # captions and notes that fell inside the paragraph go after it
            paras.append(paras.pop(idx)) if False else None
            continue
    paras.append([kind, pg, t])

# a figure title and its caption go together
merged = []
for kind, pg, t in paras:
    if kind == 'cap' and merged and merged[-1][0] == 'fig' and not merged[-1][3]:
        merged[-1][2] += ' ' + t; merged[-1][3] = True; continue
    if kind == 'cap' and merged and merged[-1][0] == 'cap':
        merged[-1][2] += ' ' + t; continue
    merged.append([kind, pg, t, False])
paras = merged

# ---- 6. tidy the type
WORDFIX = {}
PHRASEFIX = []
def tidy(t):
    t = re.sub(r'(?<=[a-z,.;])[12](?=[\s,.;:—]|$)', '', t)                    # footnote marks
    t = re.sub(r' ([;:?!])', r'\1', t)
    t = re.sub(r'\b(is|ca|do|does|did|was|were|have|has|had|could|would|should|wo|are|need|must) n[\'’]t\b', lambda m: m.group(1) + 'n’t', t)
    t = re.sub(r"(\w) [\'’](s|ve|ll|re|d|m)\b", r'\1’\2', t)
    t = re.sub(r"(\w)\'(\w)", r'\1’\2', t)
    t = re.sub(r'\s*—\s*-?\s*', '—', t)
    t = re.sub(r'"\s+', '"', t) if t.startswith('"') else t
    for a, b in PHRASEFIX: t = t.replace(a, b)
    t = re.sub(r"[A-Za-z]+", lambda m: WORDFIX.get(m.group(0), m.group(0)), t)
    # straight double quotes to curly ones: by the letters on each side, else taking turns
    o, open_ = [], False
    for i, ch in enumerate(t):
        if ch == '"':
            pv = t[i - 1] if i else ' '; nx = t[i + 1] if i + 1 < len(t) else ' '
            if pv in ' (—' and nx.isalnum(): q = '“'
            elif pv.isalnum() or pv in '.,;:!?’)' and nx in ' ,.;:—)': q = '”'
            else: q = '”' if open_ else '“'
            open_ = q == '“'; o.append(q)
        else: o.append(ch)
    t = ''.join(o)
    t = re.sub(r'“ ', '“', t); t = re.sub(r' ”', '”', t)
    t = re.sub(r"(^|[\s(—])'", r'\1‘', t); t = t.replace("'", '’')
    t = re.sub(r'  +', ' ', t).strip()
    return t
for p in paras: p[2] = tidy(p[2])
SPLIT = re.compile(r'(?<=[.?!”])\s+(?=(?:' + SPEAK + r')\. [A-Z“]|[A-Z][A-Za-z ,;’\']{3,80}\.—)')
np_ = []
for k, pg, t, f in paras:
    if k == 'body':
        for part in SPLIT.split(t): np_.append([k, pg, part, f])
    elif k == 'note': np_.append([k, pg, 'Note: ' + re.sub(r'^[12] ', '', t), f])
    else: np_.append([k, pg, t, f])
paras = np_

# ---- 7. what the scan mixed up, put right by hand (see holden_fixes.py)
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from holden_fixes import FIX
for p in paras:
    p[2] = re.sub(r'\b1 ?\d ?\d THE SCIENCES |\b(?:PHYSICS|CHEMISTRY|METEOROLOGY) 1 ?\d ?\d ', '', p[2])
    p[2] = re.sub(r'\bNo\. i\b', 'No. 1', p[2])
    p[2] = re.sub(r'(\w)”said\b', r'\1,” said', p[2]).replace(',,”', ',”')
    p[2] = re.sub(r'\b(Have|Is|Are|Was|Do|Does|Did|Could|Would|Should|Ca|Wo) n’t\b', lambda m: m.group(1) + 'n’t', p[2])
used = set(); out = []
for k, pg, t, f in paras:
    for a, b in FIX:
        if b == '':
            if t.strip() == a: t = ''; used.add(a)
        elif a in t: t = t.replace(a, b); used.add(a)
    for part in t.split('\n\n'):
        part = part.strip(); kk = k
        m = re.match(r'^\[\[(cap|pre|note|body|fig|join)\]\]\s*', part)
        if m: kk = m.group(1); part = part[m.end():]
        if not part: continue
        if kk == 'join': out[-1][2] += ' ' + part; continue
        if kk == 'fig' and re.fullmatch(r'Fig\. \d+\.?', part): continue      # a picture with no words under it
        out.append([kk, pg, part, f])
paras = out
for a, _ in FIX:
    if a not in used: print('FIX NOT USED:', a[:60], file=sys.stderr)
json.dump([[k, pg, t] for k, pg, t, _ in paras], open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
print(len(paras), 'paragraphs', file=sys.stderr)
