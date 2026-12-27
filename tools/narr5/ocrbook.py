"""Shared clean-up for books scanned by the Internet Archive (OCR text), used for the older girl's narration books.
build(body_lines, titles, ...) -> chapters. A book's own script cuts out the body and puts a line '§CHAP§'
where each chapter begins; this drops running heads and page numbers, joins paragraphs split across pages,
rejoins words split at line ends, keeps poems as poems, drops picture noise, and mends OCR slips."""
import json, re, sys
from wordfreq import zipf_frequency as zf
TWO = {'of','to','in','is','it','he','we','as','at','by','be','an','or','on','my','me','no','so','up','us','do','go','if','am','ye','oh','lo','ox'}
def real(w):
    lw = w.lower()
    if lw in ('a', 'i', 'o'): return True
    if len(lw) == 2: return lw in TWO
    return len(lw) > 2 and zf(lw, 'en') >= (1.5 if len(lw) >= 6 else 3.0)

CONF = [('i','t'),('f','l'),('J','l'),('fi','ft'),('c','e'),('e','c'),('l','i'),('i','l'),('f','t'),('t','f'),('y','v'),('v','y'),('h','b'),('b','h'),('n','u'),('u','n'),('rn','m'),('m','rn'),('cl','d'),('d','cl'),('li','h'),('ii','u'),('i','j'),('j','i'),('a','o'),('o','a'),('s','a'),('z','s'),('fi','h'),('g','q'),('p','g'),('f','s'),('s','f'),('k','h'),('K','E'),('a','e'),('e','a'),('l','t'),('t','l'),('r','t'),('h','li'),('o','e'),('w','v'),('lh','th'),('tli','th'),('ri','n'),('in','m'),('1','l'),('1','i'),('0','o'),('5','s')]
_fixcache = {}
def ocr_word(w, protect=()):
    """Mend a misread word by the slips scanners make (c/e, l/i, rn/m ...); leave real words, names and listed terms alone."""
    if w in _fixcache: return _fixcache[w]
    core = w
    if not core.isalpha() or len(core) < 3 or core.lower() in protect or zf(core.lower(), 'en') >= 1.5:
        _fixcache[w] = w; return w
    best = None
    for a, b in CONF:
        k = core.find(a)
        while k >= 0:
            cand = core[:k] + b + core[k + len(a):]
            f = zf(cand.lower(), 'en')
            if f >= 2.5 and (best is None or f > best[0]): best = (f, cand)
            k = core.find(a, k + 1)
    # two slips at once (sriake, erveat)
    if best is None:
        for a, b in CONF:
            k = core.find(a)
            while k >= 0:
                c1 = core[:k] + b + core[k + len(a):]
                for a2, b2 in CONF:
                    k2 = c1.find(a2)
                    while k2 >= 0:
                        cand = c1[:k2] + b2 + c1[k2 + len(a2):]
                        f = zf(cand.lower(), 'en')
                        if f >= 3.5 and (best is None or f > best[0]): best = (f, cand)
                        k2 = c1.find(a2, k2 + 1)
                k = core.find(a, k + 1)
    out = best[1] if best else w
    if out != w and w[0].isupper(): out = out[0].upper() + out[1:]
    _fixcache[w] = out
    return out

def build(body, titles, protect=(), ocrfix=True, wordfix=None, phrasefix=None, fix=None, sec_re=None, min_words=30, verse=True, names=False, notes=True):
    _cnt = {}
    for _l in body:
        for _w in re.findall(r"[A-Za-z]+", _l): _cnt[_w.lower()] = _cnt.get(_w.lower(), 0) + 1
    protect = set(protect) | {w for w, n in _cnt.items() if n >= 3}
    WORDFIX = dict(wordfix or {}); PHRASEFIX = list(phrasefix or []); EXTRA = list(fix or [])
    # ---- 1b. strip stray marks at the ends of lines, and drop lines that are picture noise
    def line_ok(l):
        t = l.strip()
        if not t: return True
        words = re.findall(r"[A-Za-z]+", t)
        if len(t) > 12 and words:
            good = sum(1 for w in words if real(w) or (names and len(w) > 2 and _cnt.get(w.lower(), 0) >= 3))
            if good / len(words) < 0.55: return False
        return True
    def tidy(l):
        m = re.match(r'^\s*[t*+†:1-9‘\x27]\s*((?:From|Translated|All|See)\b.*)$', l)
        if m and notes: return '§NOTE§' + re.sub(r'[\s:;.]+$', '.', m.group(1).strip())
        l = re.sub(r'[\s_|~•*¢]+$', '', l); l = re.sub(r'^[\s_|~•*]+', '', l)
        l = re.sub(r'(\w)[-—]+[\s_.:—-]*$', r'\1-', l)          # "larg-—", "sym-.", "in-_" -> one hyphen
        return l
    body = [tidy(l) for l in body if (line_ok(l) or (notes and re.match(r'^\s*[t*+†:1-9‘\x27]\s*(From|Translated|All|See)\b', l)))]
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
        return sum(1 for w in words if real(w) or (len(w) > 2 and _cnt.get(w.lower(), 0) >= 3)) / len(words)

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
    SEC_RE = sec_re or re.compile(r'^\b$x')
    PART_NAMES = []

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
        if first == '§CHAP§':
            items.append(('chap', '')); pending_join = False; i += 1; continue
        if False:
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
            items.append(('note', text)); i += 1; continue
        if re.fullmatch(r'[a-z]+[;,.]', text.strip()) and items and items[-1][0] in ('p', 'verse') and items[-1][1].rstrip().endswith('-'):
            items[-1] = (items[-1][0], items[-1][1].rstrip()[:-1] + text.strip()); i += 1; continue
        real_sentence = len(text.split()) >= 5 and re.search(r'[,;.!?:]$', text.strip()) and known_ratio(text) >= 0.5
        if not real_sentence and (known_ratio(text) < ((0.4 if names else 0.8) if len(text.split()) < 10 else (0.4 if names else 0.6)) or (len(text.split()) < 3 and not re.search(r'[.!?,;:][”’"]?$', text) and not (names and known_ratio(text) == 1.0))):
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

    FIX = [(r'\s[©°~¥§]\s', ' '), (r'\s[©°~]', ' '), (r'(?<!\S)‘\s+', ''), (r'\b1n\b', 'in'), (r'[’”]{2,}', '”'), (r'“\*', '“'), (r'\s+([,;:.!?])', r'\1'), (r"‘‘\s*", '“'), (r"\s*’’", '”'), (r'“\s+', '“'),
           (r'(?<=[.!?] )‘(?=(The|Then|They|There|This|That|These|To)\b)', ''), (r'^‘(?=(The|Then|They|There|This|That|These|To)\b)', ''), (r'\s*[»«]\s*$', '')] + EXTRA + [(r'\s{2,}', ' ')]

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

    fixes = {}
    def mend(t):
        t = join_lines(t)
        if ocrfix:
            t = re.sub(r"(?<![\w’'-])[A-Za-z]{3,}(?![\w’'-])", lambda m: ocr_word(m.group(0), protect) if not (m.group(0)[0].isupper() and m.group(0)[1:].islower()) else m.group(0), t)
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


    chapters = []
    for k, t in items:
        if k == 'chap': chapters.append({'title': None, 'blocks': []})
        elif not chapters: continue
        elif k == 'sec': chapters[-1]['blocks'].append({'sub': title_case(t)})
        elif k == 'p': chapters[-1]['blocks'].append({'p': mend(t)})
        elif k == 'verse': chapters[-1]['blocks'].append({'verse': mend_verse(t)})
        elif k == 'by': chapters[-1]['blocks'].append({'by': t.strip()})
        elif k == 'note': chapters[-1]['blocks'].append({'by': 'Note: ' + re.sub(r'\s+', ' ', t).strip()})
    assert len(chapters) == len(titles), (len(chapters), len(titles))
    for c, t in zip(chapters, titles): c['title'] = t
    for c in chapters:
        for bb in c['blocks']:
            for key in ('p', 'verse'):
                if key in bb:
                    for x, r in FIX: bb[key] = re.sub(x, r, bb[key], flags=re.M)
        c['blocks'] = [bb for bb in c['blocks'] if (bb.get('p') or bb.get('verse') or bb.get('sub') or bb.get('by') or '').strip() and not (('p' in bb or 'verse' in bb) and known_ratio(bb.get('p') or bb.get('verse') or '') < 0.6)]
        for bb in c['blocks']:      # a drop-capital first word becomes ordinary
            if 'p' in bb:
                bb['p'] = re.sub(r'^([A-Z])([A-Z]+)\b', lambda m: m.group(1) + m.group(2).lower() if len(m.group(0)) > 1 else m.group(0), bb['p'], count=1); break
        if verse:
            bl = c['blocks']; k = 0
            while k < len(bl):
                j = k
                while j < len(bl) and 'p' in bl[j] and len(bl[j]['p']) <= 170 and re.match(r'^[“‘"]?[A-Z]', bl[j]['p']): j += 1
                if j - k >= 3 and verse == 'runs': bl[k:j] = [{'verse': '\n'.join(x['p'] for x in bl[k:j])}]
                k += 1
            out = []
            for bb in c['blocks']:
                if 'verse' in bb and out and 'verse' in out[-1]: out[-1]['verse'] += '\n' + bb['verse']
                else: out.append(bb)
            for bb in out:
                if 'verse' in bb: bb['verse'] = re.sub(r'\n(?=[a-z])', ' ', re.sub(r'\.,', '.', bb['verse']))
            c['blocks'] = out
    return chapters, DROPPED
