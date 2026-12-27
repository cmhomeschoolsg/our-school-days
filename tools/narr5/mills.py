"""Clean the Internet Archive OCR text of Dorothy Mills, The Book of the Ancient World (1923, 2nd ed.)
into chapters for the older girl's app. Usage: python3 mills.py AncientWorld_djvu.txt out.json
Steps: drop the running heads and page numbers, join paragraphs split across pages, rejoin words
split by line-end hyphens, mend common OCR slips, and mark the sections inside chapters."""
import json, re, sys
from wordfreq import zipf_frequency as zf
TWO = {'of','to','in','is','it','he','we','as','at','by','be','an','or','on','my','me','no','so','up','us','do','go','if','am','ye','oh','lo','ox'}
def real(w):
    lw = w.lower()
    if lw in ('a', 'i', 'o'): return True
    if len(lw) == 2: return lw in TWO
    return len(lw) > 2 and zf(lw, 'en') >= (1.5 if len(lw) >= 6 else 3.0)

raw = open(sys.argv[1], encoding='utf-8').read().replace('\r', '')
L = raw.split('\n')

# ---- 1. the body: from the Preface to the end of the Conclusion (before the chronological chart and index)
start = next(i for i, l in enumerate(L) if l.strip() == 'PREFACE')
concl = max(i for i, l in enumerate(L) if l.strip() == 'CONCLUSION')
end = next(i for i, l in enumerate(L) if i > concl and l.strip() == '213')
contents = next(i for i, l in enumerate(L) if i > start and l.strip() == 'CONTENTS')
intro = next(i for i, l in enumerate(L) if i > contents and l.strip() == 'INTRODUCTION' and any(L[j].strip() == 'PRE-HISTORIC TIMES' for j in range(i, i + 4)))
body = L[start:contents] + [''] * 3 + L[intro:end]

# ---- 1b. strip stray marks at the ends of lines, and drop lines that are picture noise
def line_ok(l):
    t = l.strip()
    if not t: return True
    words = re.findall(r"[A-Za-z]+", t)
    if len(t) > 12 and words:
        good = sum(1 for w in words if real(w))
        if good / len(words) < 0.55: return False
    return True
def tidy(l):
    m = re.match(r'^\s*[t*+†:1-9‘\x27]\s*((?:From|Translated|All|See)\b.*)$', l)
    if m: return '§NOTE§' + re.sub(r'[\s:;.]+$', '.', m.group(1).strip())
    l = re.sub(r'[\s_|~•*¢]+$', '', l); l = re.sub(r'^[\s_|~•*]+', '', l)
    l = re.sub(r'(\w)[-—]+[\s_.:—-]*$', r'\1-', l)          # "larg-—", "sym-.", "in-_" -> one hyphen
    return l
body = [tidy(l) for l in body if (line_ok(l) or re.match(r'^\s*[t*+†:1-9‘\x27]\s*(From|Translated|All|See)\b', l))]
# a footnote line ends its page: move it to a line of its own, kept as a note

# ---- 2. chunks separated by blank lines; remember how many blank lines came before each
chunks, cur, gap, prev_gap = [], [], 0, 0
for l in body:
    if l.strip() == '':
        gap += 1; continue
    if cur and gap:
        chunks.append([cur, prev_gap]); cur = []
    if not cur: prev_gap = gap
    gap = 0; cur.append(l.rstrip())
if cur: chunks.append([cur, prev_gap])

def upper_ratio(t):
    letters = re.sub(r'[^A-Za-z]', '', t)
    return (sum(c.isupper() for c in letters) / len(letters)) if letters else 1.0
def is_head(line):
    t = line.strip()
    if re.fullmatch(r'[ivxlcdm]+|\d+|[IVXL]+', t): return True           # page numbers
    if not re.sub(r'[^A-Za-z]', '', t): return True
    return upper_ratio(t) > 0.8 and len(t) < 60 and (re.search(r'\d', t) or len(t.split()) <= 6)
def known_ratio(t):
    words = re.findall(r"[A-Za-z]+", t)
    if not words: return 0.0
    return sum(1 for w in words if real(w)) / len(words)

nb = []; k = 0
while k < len(body):
    l = body[k]
    if l.startswith('§NOTE§'):
        while k + 1 < len(body) and body[k + 1].strip() and not re.fullmatch(r'[\divxl ]+', body[k + 1].strip()) and not re.search(r'\d\s*$', body[k + 1]): k += 1; l += ' ' + body[k].strip()
        nb += ['', '', l, '', '']
    elif re.match(r'^-[a-z]', l.strip()):
        while nb and not nb[-1].strip(): nb.pop()
        nb[-1] = nb[-1].rstrip() + ' ' + l.strip()[1:]
    else: nb.append(l)
    k += 1
body = nb
chunks, cur, gap, prev_gap = [], [], 0, 0
for l in body:
    if l.strip() == '':
        gap += 1; continue
    if cur and gap:
        chunks.append([cur, prev_gap]); cur = []
    if not cur: prev_gap = gap
    gap = 0; cur.append(l.rstrip())
if cur: chunks.append([cur, prev_gap])

HEAD_RE = re.compile(r'^CHAPTER\s+[IVXLJ1li\]]+\s*\.?\s*$')
SEC_RE = re.compile(r'^[IVXlv1\[{]+\.\s*[—-]?\s*[A-Z][A-Z ]')
PART_NAMES = ['THE EGYPTIANS', 'THE ASSYRIANS', 'THE HEBREWS', 'THE HITTITES', 'THE PERSIANS', 'THE PH']

DROPPED = []
items = []      # ('chap', raw title) / ('sec', text) / ('p', text) / ('verse', text) / ('by', text)
pending_join = False
i = 0
while i < len(chunks):
    lines, g = chunks[i]
    if len(lines) > 1 and is_head(lines[0]) and SEC_RE.match(lines[1].strip()) and not HEAD_RE.match(lines[0].strip()):
        lines = lines[1:]; chunks[i] = [lines, g]
    first = lines[0].strip()
    if first.startswith('§NOTE§'):
        note = ' '.join(x.replace('§NOTE§', '') for x in lines).strip()
        items.append(('note', note)); i += 1; continue
    if HEAD_RE.match(first) or first in ('PREFACE', 'INTRODUCTION', 'CONCLUSION'):
        title = [first] if not HEAD_RE.match(first) else []
        rest = lines[1:]
        # the title runs on over the next chunks while they are capitals
        while True:
            while rest and (upper_ratio(rest[0]) > 0.7 or not re.sub(r'[^A-Za-z]', '', rest[0])) and not SEC_RE.match(rest[0].strip()) and len(rest[0].strip()) < 70:
                if re.sub(r'[^A-Za-z]', '', rest[0]): title.append(rest[0].strip())
                rest = rest[1:]
            if rest or i + 1 >= len(chunks): break
            nxt = chunks[i + 1][0]
            if all((upper_ratio(x) > 0.7 or not re.sub(r'[^A-Za-z]', '', x)) and len(x.strip()) < 70 and not SEC_RE.match(x.strip()) for x in nxt) and len(' '.join(title)) < 60:
                i += 1; rest = list(nxt); continue
            break
        items.append(('chap', ' '.join(title))); pending_join = False
        if rest: chunks[i] = [rest, 0]; continue
        i += 1; continue
    if SEC_RE.match(first) and upper_ratio(first) > 0.7:
        sec = [first]; rest = lines[1:]
        while rest and upper_ratio(rest[0]) > 0.7 and len(rest[0].strip()) < 50: sec.append(rest[0].strip()); rest = rest[1:]
        items.append(('sec', ' '.join(sec))); pending_join = False
        if rest: chunks[i] = [rest, 0]; continue
        i += 1; continue
    if upper_ratio(first) > 0.8 and len(lines) <= 2 and any(first.startswith(p) for p in PART_NAMES):
        i += 1; continue           # part title pages
    if len(lines) <= 2 and all(is_head(x) for x in lines):
        i += 1; continue           # running heads, page numbers
    # running head at the top of a page, page number at the bottom
    if g >= 2 and len(lines) > 1 and is_head(lines[0]): lines = lines[1:]
    while len(lines) > 1 and is_head(lines[-1]) and len(lines[-1].strip()) < 40: lines = lines[:-1]
    text = ' '.join(lines)
    if re.match(r'^From [A-Z][^:]{2,40}: ', text):
        items.append(('note', text.replace('Hitistes', 'Hittites'))); i += 1; continue
    if re.fullmatch(r'[a-z]+[;,.]', text.strip()) and items and items[-1][0] in ('p', 'verse') and items[-1][1].rstrip().endswith('-'):
        items[-1] = (items[-1][0], items[-1][1].rstrip()[:-1] + text.strip()); i += 1; continue
    real_sentence = len(text.split()) >= 5 and re.search(r'[,;.!?:]$', text.strip()) and known_ratio(text) >= 0.5
    if not real_sentence and (known_ratio(text) < (0.8 if len(text.split()) < 10 else 0.6) or (len(text.split()) < 3 and not re.search(r'[.!?,;:]$', text))):
        DROPPED.append(text); i += 1; continue           # map labels, picture noise
    def starts_up(l): return bool(re.match(r'^[“‘"(]?[A-Z]', l.strip()))
    up = sum(starts_up(x) for x in lines) / len(lines)
    wrapped = any(len(x.strip()) >= 44 and not re.search(r'[,;:.!?”’)]$', x.strip()) for x in (lines if len(lines) <= 3 else lines[:-1]))
    verse_like = len(lines) >= 2 and not (len(lines) <= 3 and wrapped) and ((up >= 0.6 and max(len(x.strip()) for x in lines) < 72 and not wrapped) or (up >= 0.85 and len(lines) >= 3))
    prev = items[-1] if items else None
    ctx_verse = prev and (prev[0] == 'verse' or (prev[0] == 'p' and prev[1].rstrip().endswith(':')))
    # attribution under a poem ("SOPHOCLES: Antigone.")
    if prev and prev[0] == 'verse' and len(lines) == 2 and len(first) < 72 and upper_ratio(lines[1].split(':')[0]) > 0.7 and len(lines[1]) < 60:
        items[-1] = ('verse', prev[1] + '\n' + first); items.append(('by', lines[1].strip())); i += 1; continue
    if prev and prev[0] == 'verse' and len(lines) == 1 and upper_ratio(first.split(':')[0]) > 0.7 and len(first) < 60 and ':' in first:
        items.append(('by', first)); i += 1; continue
    if len(lines) == 1:
        nxt_verse = False
        if i + 1 < len(chunks):
            nl = chunks[i + 1][0]
            nxt_verse = len(nl) >= 1 and sum(starts_up(x) for x in nl) / len(nl) >= 0.6 and max(len(x.strip()) for x in nl) < 72
        is_verse = (ctx_verse and len(first) < 72 and not first.endswith('-')) or (not (prev and prev[0] == 'p' and pending_join) and len(first) < 48 and starts_up(first) and nxt_verse and not re.search(r'[.]$', first))
    else:
        is_verse = verse_like and (ctx_verse or not (prev and prev[0] == 'p' and pending_join and g >= 2))
        if is_verse and not ctx_verse and up < 0.85 and sum(len(x.strip()) >= 44 for x in lines) / len(lines) > 0.7: is_verse = False
    if is_verse:
        txt = '\n'.join(x.strip() for x in lines)
        if prev and prev[0] == 'verse': items[-1] = ('verse', prev[1] + '\n' + txt)
        else: items.append(('verse', txt))
        pending_join = False; i += 1; continue
    if prev and prev[0] == 'note' and len(items) > 1 and items[-2][0] == 'p' and pending_join:
        note = items.pop(); items[-1] = ('p', items[-1][1] + '\n' + '\n'.join(lines)); items.append(note)
    elif prev and prev[0] == 'p' and pending_join and (g >= 2 or len(prev[1].split('\n')) == 1 or re.match(r'^[a-z]', first)):
        items[-1] = ('p', prev[1] + '\n' + '\n'.join(lines))
    else:
        items.append(('p', '\n'.join(lines)))
    last = lines[-1].strip()
    pending_join = not (re.search(r'[.?!:”’"]\s*$', last) and len(last) < 44)
    i += 1

# ---- 4. join lines, mend hyphens and OCR slips
vocab = {}
for k, t in items:
    for w in re.findall(r"[A-Za-z]+", t): vocab[w.lower()] = vocab.get(w.lower(), 0) + 1

def known(w):
    w = w.lower(); return zf(w, 'en') >= 2.5 or vocab.get(w, 0) >= 3

def join_lines(t):
    out = ''
    for ln in t.split('\n'):
        ln = ln.strip()
        if not out: out = ln; continue
        m = re.search(r'([A-Za-z]+)-$', out)
        b = re.match(r'[a-z]+', ln)
        if m and b:
            a, bb = m.group(1), b.group(0)
            if known(a + bb) or not (zf(a.lower(), 'en') >= 3.5 and zf(bb, 'en') >= 3.5):
                out = out[:-1] + ln; continue          # a word broken at the end of a line
            out = out + ln; continue                   # a real hyphen (dwelling-places)
        out = out + ' ' + ln
    return out

def drop_noise(t):
    """Remove runs of three or more scanning-noise tokens; single rare words and names stay."""
    toks = t.split(' ')
    good = []
    for w in toks:
        core = re.sub(r"[^A-Za-z]", '', w)
        good.append(bool(re.fullmatch(r'[\d,.()–-]+|[A-Z]\.[A-Za-z]\.,?', w)) or (bool(core) and (real(core) or (len(core) > 3 and re.search(r'[aeiou]', core.lower()) and core[1:].islower()))))
    keep = [True] * len(toks); k = 0
    while k < len(toks):
        if not good[k]:
            j = k
            while j < len(toks) and (not good[j] or (j + 1 < len(toks) and not good[j + 1] and len(re.sub(r'[^A-Za-z]', '', toks[j])) <= 2)): j += 1
            if j - k >= 3:
                for q in range(k, j): keep[q] = False
            k = j
        else: k += 1
    return ' '.join(w for w, kp in zip(toks, keep) if kp)

FIX = [(r'°\s*‘', '“'), (r'for ° political', 'for a political'), (r'\s[©°~¥§]\s', ' '), (r'\s[©°~]', ' '), (r'(?<!\S)‘\s+', ''), (r'\bLittle s known', 'Little is known'), (r'\b1n\b', 'in'), (r'\b2f\b', 'of'), (r'add1-? ?tion', 'addition'),
       (r'members of - Aisin.*?ees the Jewish', 'members of the Jewish'), (r'work of\. bringing', 'work of bringing'),  (r'[’”]{2,}', '”'), (r'“\*', '“'), (r'\s+([,;:.!?])', r'\1'), (r"‘‘\s*", '“'), (r"\s*’’", '”'), (r'“\s+', '“'),
       (r'(?<=[.!?] )‘(?=(The|Then|They|There|This|That|These|To)\b)', ''),
       (r'^‘(?=(The|Then|They|There|This|That|These|To)\b)', ''),
       (r'\bkelp\b', 'help'), (r'\ban E[- ]+egyptian', 'an Egyptian'), (r'\s*[»«]\s*$', ''), (r'\s+many - LATER.*$', ''), (r'(perish\.) (And so we must leave)', r'\1\n\n\2'), (r's\*rom', 'From'), (r'\bmot be\b', 'not be'), (r'\s{2,}', ' ')]

def split_runon(w):
    if zf(w, 'en') >= 2.0 or vocab.get(w, 0) >= 2 or len(w) < 4 or not w.isalpha(): return w
    best = None
    for k in range(1, len(w)):
        a, b = w[:k], w[k:]
        fa, fb = (7.0 if a == 'a' else zf(a, 'en')), zf(b, 'en')
        if (len(a) > 1 or a == 'a') and len(b) > 1 and max(fa, fb) >= 6.0 and min(fa, fb) >= 3.5:
            s = zf(a, 'en') + zf(b, 'en')
            if not best or s > best[0]: best = (s, a + ' ' + b)
    return best[1] if best else w

WORDFIX = {'AXgean': 'Aegean', 'Agean': 'Aegean', 'Aigean': 'Aegean', 'A’gean': 'Aegean', 'Egean': 'Aegean', '7Egean': 'Aegean', '#gean': 'Aegean', 'fgean': 'Aegean',
 'Phcenicia': 'Phoenicia', 'Phcenician': 'Phoenician', 'Phcenicians': 'Phoenicians', 'Phecenicians': 'Phoenicians', 'Phgnicia': 'Phoenicia', 'Phenicia': 'Phoenicia', 'Phenician': 'Phoenician', 'Phgenician': 'Phoenician', 'Phcenicias': 'Phoenicias',
 'Chaldzans': 'Chaldaeans', 'archzologists': 'archaeologists', 'Hehrews': 'Hebrews', 'Hgyptians': 'Egyptians', 'Andin': 'And in', 'Asarulein': 'As a rule in',
 'Butin': 'But in', 'Butthe': 'But the', 'Buythe': 'But the', 'Inorder': 'In order', 'Jands': 'lands', 'Leaderin': 'Leader in', 'Muiulk': 'Milk', 'Nowif': 'Now if',
 'Rume': 'Rome', 'Selieved': 'believed', 'Shey': 'They', 'Suunerians': 'Sumerians', 'Thebeskept': 'Thebes kept', 'Theboys': 'The boys', 'Bields': 'Fields',
 'aclumsy': 'a clumsy', 'agirdle': 'a girdle', 'animalforms': 'animal forms', 'aswehavetoday': 'as we have today', 'becarne': 'became', 'becomé': 'become',
 'besiegedit': 'besieged it', 'buiiding': 'building', 'clavesin': 'slaves in', 'coula': 'could', 'disorganzied': 'disorganized', 'empioyed': 'employed',
 'eradually': 'gradually', 'ereat': 'great', 'failen': 'fallen', 'fewish': 'Jewish', 'foralmosteverything': 'for almost everything', 'guarc': 'guard',
 'hasthisname': 'has this name', 'himinthe': 'him in the', 'hirn': 'him', 'iearned': 'learned', 'ieft': 'left', 'ietters': 'letters', 'inatemple': 'in a temple',
 'intoamummy': 'into a mummy', 'jarge': 'large', 'jarsand': 'jars and', 'kved': 'lived', 'lJived': 'lived', 'likea': 'like a', 'godin': 'god in', 'madeforthem': 'made for them',
 'marveis': 'marvels', 'mghteousness': 'righteousness', 'nelmets': 'helmets', 'nuw': 'now', 'onhisway': 'on his way', 'papyrusrolls': 'papyrus rolls',
 'pentlemen': 'gentlemen', 'peopie': 'people', 'platfurms': 'platforms', 'g@rostrated': 'prostrated', 'tcok': 'took', 'thev': 'they', 'thingg': 'things',
 'traininy': 'training', 'treate': 'treated', 'triendly': 'friendly', 'valiey': 'valley', 'worid': 'world', 'sucha': 'such a', 'asit': 'as it', 'hishome': 'his home',
 'agod': 'a god', 'aname': 'a name', 'anation': 'a nation', 'aslave': 'a slave', 'acalendar': 'a calendar', 'battleand': 'battle and', 'haveled': 'have led',
 'hiscountry': 'his country', 'hisglory': 'his glory', 'madeit': 'made it', 'theirarmy': 'their army', 'toeach': 'to each', 'tosee': 'to see',
 'Maccabzus': 'Maccabaeus', 'Babyjonians': 'Babylonians', 'Hesrews': 'Hebrews', 'Meditertanean': 'Mediterranean', 'arighteous': 'a righteous', 'papyris': 'papyrus',
 'ilat': 'flat', 'leit': 'left', 'pther': 'other', 'Isasah': 'Isaiah', 'Maccabzeus': 'Maccabaeus', 'Maccabeus': 'Maccabaeus', 'Maccabzeus': 'Maccabaeus'}
PHRASEFIX = [(r'sud:?\s*denly', 'suddenly'), (r'thou[-\s]+gands', 'thousands'), (r'hon\.\s*oured', 'honoured'), (r'\bkin gdom', 'kingdom'), (r'\bve getables', 'vegetables'), (r'\bstren gthening', 'strengthening'),
 (r'hierogly[-\s]+phics', 'hieroglyphics'), (r'Egyp[-\s]+tian', 'Egyptian'), (r'\bN ineveh', 'Nineveh'), (r'\bN othing', 'Nothing'), (r'Baby-jonians', 'Babylonians'),
 (r'He-srews', 'Hebrews'), (r'Mediter-tanean', 'Mediterranean'), (r'em-broideries', 'embroideries'), (r'rever-ently', 'reverently'), (r'com-muning', 'communing'),
 (r'papy-ris', 'papyrus'), (r'aright-eous', 'a righteous'), (r'Be-sieger', 'Besieger'), (r'dis-loyal', 'disloyal'), (r'be-caus', 'becaus'), (r'watch-ful', 'watchful'),
 (r'esi-ed her', 'esi-edher'), (r'Macca-bzeus', 'Maccabaeus'), (r'in-_?\s*dustries', 'industries'), (r'sym-\.?\s*bols', 'symbols')]
fixes = {}
def mend(t):
    t = join_lines(t)
    for a, b in PHRASEFIX: t = re.sub(a, b, t)
    t = re.sub(r"[\w@#’]+", lambda m: WORDFIX.get(m.group(0), m.group(0)), t)
    t = drop_noise(t)
    for a, b in FIX: t = re.sub(a, b, t, flags=re.M)
    def rw(m):
        w = m.group(0); s = split_runon(w)
        if s != w: fixes[w] = s
        return s
    for a, b in PHRASEFIX: t = re.sub(a, b, t)
    t = re.sub(r"[\w@#’]+", lambda m: WORDFIX.get(m.group(0), m.group(0)), t)
    return t.strip()

def mend_verse(t):
    out = []
    for ln in t.split('\n'):
        x = ln.strip()
        for a, b in FIX: x = re.sub(a, b, x)
        x = re.sub(r"[\w@#’]+", lambda m: WORDFIX.get(m.group(0), m.group(0)), x)
        out.append(x)
    return '\n'.join(out)

def title_case(t):
    t = re.sub(r'^[IVXLlv1\[{]+\.\s*[—-]?\s*', '', t.strip())
    small = {'and', 'of', 'the', 'to', 'in', 'from', 'with', 'a', 'an', 'their', 'about'}
    ws = re.sub(r'\s+', ' ', t).lower().split(' ')
    ws = [w if (w in small and k) else w[:1].upper() + w[1:] for k, w in enumerate(ws)]
    return ' '.join(ws).replace('Phcenicia', 'Phœnicia').replace('Phœnicia', 'Phoenicia')

sys.path.insert(0, __import__('os').path.dirname(__file__))
TITLES = ['Preface', 'Introduction: Pre-historic Times'] + ['Chapter %d: %s' % (k + 1, t) for k, t in enumerate(json.load(open(__import__('os').path.join(__import__('os').path.dirname(__file__), 'mills_titles.json'))))] + ['Conclusion']
raw_titles = []
chapters = []
for k, t in items:
    if k == 'chap':
        raw_titles.append(t); chapters.append({'title': None, 'blocks': []})
    elif not chapters: continue
    elif k == 'sec': chapters[-1]['blocks'].append({'sub': title_case(t)})
    elif k == 'p': chapters[-1]['blocks'].append({'p': mend(t)})
    elif k == 'verse': chapters[-1]['blocks'].append({'verse': mend_verse(t)})
    elif k == 'by': chapters[-1]['blocks'].append({'by': t.strip()})
    elif k == 'note': chapters[-1]['blocks'].append({'by': 'Note: ' + re.sub(r'\s+', ' ', t).strip()})
# a heading with no real text under it (the map page before the Introduction) is not a chapter
keep = [k for k, c in enumerate(chapters) if sum(len(b.get('p', '').split()) for b in c['blocks']) > 30]
chapters = [chapters[k] for k in keep]; raw_titles = [raw_titles[k] for k in keep]
# a first section heading printed with the chapter title ("EGYPTIAN BUILDINGS I.—THE TOMBS")
for c, r in zip(chapters, raw_titles):
    m = re.search(r'\b[I1l]\.\s*[—-]?\s*([A-Z].*)$', r)
    if m: c['blocks'].insert(0, {'sub': title_case(m.group(1))})
print('\n'.join('%-60s | %s' % (r, c) for r, c in zip(raw_titles, TITLES)))
assert len(chapters) == len(TITLES), (len(chapters), len(TITLES))
for c, t in zip(chapters, TITLES): c['title'] = t
for c in chapters:
    for b in c['blocks']:
        for key in ('p', 'verse'):
            if key in b:
                for a, r in FIX: b[key] = re.sub(a, r, b[key], flags=re.M)
    nb2 = []
    for b in c['blocks']:          # a paragraph break the page hid ("perish. And so we must leave ...")
        if 'p' in b and '\n\n' in b['p']: nb2 += [{'p': x.strip()} for x in b['p'].split('\n\n')]
        else: nb2.append(b)
    c['blocks'] = nb2
    c['blocks'] = [b for b in c['blocks'] if (b.get('p') or b.get('verse') or '').strip() not in ('SiN FE ora) tery (Seen Be > a HE Ree', '; i he =', 'oh,', 'a, Be a 2') and 'Longitude East' not in (b.get('p') or '') and not (('p' in b or 'verse' in b) and known_ratio(b.get('p') or b.get('verse') or '') < 0.6)]
# a drop-capital first word in a chapter (EGyPT, THIS) becomes ordinary
for c in chapters:
    for b in c['blocks']:
        if 'p' in b:
            b['p'] = re.sub(r'^([A-Z][A-Za-z]{1,})\b', lambda m: m.group(1)[0] + m.group(1)[1:].lower() if m.group(1)[1:].upper() == m.group(1)[1:].replace('y', 'Y') or not m.group(1)[1:].islower() else m.group(1), b['p'], count=1)
            break
pre = chapters[0]['blocks']
k = next(n for n, b in enumerate(pre) if 'DorotHy' in (b.get('verse') or b.get('p') or ''))
chapters[0]['blocks'] = pre[:k] + [{'by': 'Dorothy Mills, New York.'}]
for c in chapters:
    bl = c['blocks']; k = 0
    while k < len(bl):           # three or more short lines in a row are lines of a poem
        j = k
        while j < len(bl) and 'p' in bl[j] and len(bl[j]['p']) <= 170 and re.match(r'^[“‘"]?[A-Z]', bl[j]['p']): j += 1
        if j - k >= 3:
            bl[k:j] = [{'verse': '\n'.join(b['p'] for b in bl[k:j])}]
        k += 1
    out = []
    for b in c['blocks']:
        if 'verse' in b and out and 'verse' in out[-1]: out[-1]['verse'] += '\n' + b['verse']
        elif 'p' in b and out and 'verse' in out[-1] and (len(b['p']) <= 80 or (len(b['p']) <= 170 and re.search(r'[,;:]$', b['p']))):
            out[-1]['verse'] += '\n' + b['p']          # a last line of a poem, cut off by a page
        else: out.append(b)
    # a poem line just before a poem
    k = 0
    while k < len(out) - 1:
        if 'p' in out[k] and 'verse' in out[k + 1] and len(out[k]['p']) <= 170 and not re.search(r'[.!?:]$', out[k]['p']) and re.match(r'^[A-Z]', out[k]['p']):
            out[k + 1]['verse'] = out[k]['p'] + '\n' + out[k + 1]['verse']; del out[k]; continue
        k += 1
    for b in out:          # in a poem, a line beginning with a small letter carries on the line above
        if 'verse' in b: b['verse'] = re.sub(r'\n(?=[a-z])', ' ', re.sub(r'\.,', '.', b['verse']))
    c['blocks'] = out
json.dump(DROPPED, open(sys.argv[2] + '.dropped.json', 'w'), ensure_ascii=False, indent=0)
json.dump(chapters, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
print(len(chapters), 'chapters'); [print(' ', c['title'], len(c['blocks']), sum(len(b.get('p', '').split()) for b in c['blocks'])) for c in chapters]
print('run-on words split:', len(fixes)); print(sorted(fixes.items())[:400])
