"""Leyden's translation of the Malay Annals (Sejarah Melayu), 1821, with Raffles's introduction.
Text: the Internet Archive scan "malayannals-sejarahmelayu", with its scanning mistakes put right by comparing
three other scans of the same 1821 printing (vote.py: b29336600 Wellcome Library, in.ernet.dli.2015.83132,
india.history.resource.35061).
The book is printed in numbered stories (I-XVI, then a second run I-VIII) and later stories that open with a
large first word but no number. Each story becomes one reading; long stories are cut at a paragraph end into
parts of about 1,500 words, and very short ones join the next.
Usage: python3 leyden.py leyden_fixed.txt out.json"""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ocrbook import build

L = open(sys.argv[1], encoding='utf-8').read().replace('\r', '').split('\n')
intro = next(i for i, l in enumerate(L) if l.strip() == 'INTRODUCTION.')
annals = next(i for i, l in enumerate(L) if re.match(r'^SAJ ?ARAH MALAYU', l.strip()))
a0 = annals - 1
while not L[a0].strip(): a0 -= 1
if L[a0].strip() != 'THE': a0 = annals
end = next(i for i, l in enumerate(L) if i > annals and re.match(r'^-?THE END', l.strip()))

NUM = re.compile(r"^[|'‘\s]*[IVXLl1]{1,6}\s*[.,:]?[\s.,—_-]*$")
# where each story begins: its opening words, found in order (checked against all four scans)
STARTS = ['author of this work commences', 'happened on a time that Raja Se', 'is a country in the land of Andal',
          'Nila Utama, who stayed', 'was a raja of the land of Kling', 'Bitara of Majapahit', 'Adventures of the Champion Badang',
          'Raja of Pasi', 'related that there was a raja of g', 'account of Sultan Malec al Mansur', 'happened in process of time, that a',
          'Raja Secander Shah had reached', 'is a country in the region of', 'related, that there was a raja of the',
          'Raja of Majapahit died without', 'Raja of China heard of the greatness', 'Story of Hang Casturi',
          'is a country in the land of Ma', 'was a Pandita or learned man', 'Story of the Champa Raja', 'Sultan of Pasei, named Zein',
          'Account of Radin Galang', 'Account of the Country of Haru', 'was a raja of Moloco', 'was a raja of Siak',
          'related, that the wife of Sultan', 'related that Merlang', 'related that Sultan Muhammed,', 'related of Raja Zenel',
          'related that the raja of Legor']
def key(t): return re.sub(r'[^a-z]', '', t.lower())
DROPFIX = [(r'^[|\'‘\s.:]*(?:Ir|Iv|dit)\b', 'It'), (r'^[|\'‘\s.:]*Iris\b', 'It is'), (r'^[|\'‘\s.:]*(?:THERE|THere|TuEre|TuEReE|Tuere|Taree|Trere|Thebe|Ture|Tuer(?= is| was))\b', 'There'),
           (r'^[|\'‘\s.:]*(?:Tuer|Tue|Tur|THE)\b', 'The'), (r'^[|\'‘\s.:]*(?:Wuen|WHEN)\b', 'When')]
body = ['§CHAP§', ''] + L[intro + 1:a0] + ['', '']
# slips the scans share, read off the other scans or the page pictures
LINEFIX = [('The story: y of', 'The story of'), ('Of the Raja of Past.', 'Of the Raja of Pasi.'), ('— Tere was', '— There was'), ('raja of Burné re a does the raja', 'raja of Burné enquired, “does the raja')]
seg = L[annals + 1:end]
for a_, b_ in LINEFIX: seg = [l.replace(a_, b_) for l in seg]
# page signatures ("c 2", "Mm 4") and page numbers caught at the end of a page's last line
from wordfreq import zipf_frequency as _zf
SIG = re.compile(r'^[|,#\s]*[A-Za-z]{0,2}\s*[A-Za-z]?\s*\d{1,3}\s*$')
seg = [l for l in seg if not (SIG.match(l) and l.strip())]
def _nexttext(k):
    for j in range(k + 1, min(k + 12, len(seg))):
        t = seg[j].strip()
        if t and not re.fullmatch(r'\d{1,3}', t): return j
    return None
for k, l in enumerate(seg):
    m = re.search(r'(\S+?)\s*(?:[A-Z0]|[a-z]{0,1}\s)?\s?(\d{1,3})\s*$', l)
    if not m or re.fullmatch(r'\d+', m.group(1)) or re.search(r'\d{3}\s*$', l) and re.search(r'\s\d{3}\s*$', l) and _zf(m.group(1).lower(), 'en') > 3: continue
    j = _nexttext(k)
    nxt = seg[j].strip() if j is not None else ''
    head = l[:m.start(1)]
    word = re.sub(r'[^A-Za-z]+$', '', m.group(1))
    nw = re.match(r'[a-z]+', nxt)
    fixed = None
    if nw:                                   # a word broken over the page: "conse" + "quence"
        for cut in range(len(word), 0, -1):
            cand = word[:cut] + nw.group(0)
            if _zf(cand.lower(), 'en') >= 2.5:
                fixed = head + word[:cut] + '-'; break
    if fixed is None and m.group(2) in ('2', '4') and _zf(word.lower(), 'en') >= 4 and len(m.group(0).split()) <= 3:
        fixed = head + m.group(1) + ' a'      # "make you 2 present" -> "make you a present"
    if fixed is not None: seg[k] = fixed
# footnotes: a block at the foot of a page that starts with *; it becomes a note under the text
PAGE = re.compile(r'^\s*(\d{1,3}|[A-Za-z]{1,2} ?\d)\s*$')
k = 0
while k < len(seg):
    if re.match(r'^\s*\*+\s*[A-Z]', seg[k]) and (k == 0 or not seg[k - 1].strip()):
        j = k
        while j < len(seg) and seg[j].strip(): j += 1
        n_ = j
        while n_ < len(seg) and not seg[n_].strip(): n_ += 1
        if (n_ >= len(seg) or PAGE.match(seg[n_])) and not re.search(r'[“”]', seg[k]) and j - k <= 6:
            seg[k:j] = ['§NOTE§' + re.sub(r'^\s*\*+\s*', '', seg[k])] + ['§NOTE§' + x for x in seg[k + 1:j]]
        k = j
    k += 1
seg = [l for l in seg if not (NUM.match(l.strip()) and l.strip() and not re.fullmatch(r'[1l.\s]+', l.strip()))]
pos = 0; cuts = []
for st in STARTS:
    ks = key(st)
    for k in range(pos, len(seg)):
        if ks in key(seg[k] + seg[k + 1] if k + 1 < len(seg) else seg[k]) and (ks[:12] in key(seg[k])):
            cuts.append(k); pos = k + 1; break
    else: raise SystemExit('story start not found: ' + st)
out = []
for k, l in enumerate(seg):
    if k in cuts:
        out += ['', '§CHAP§', '']
        for x, r in DROPFIX:
            l2 = re.sub(x, r, l)
            if l2 != l: l = l2; break
    out.append(l)
body += out
nchap = body.count('§CHAP§')
chs, dropped = build(body, ['Introduction'] + ['s%d' % i for i in range(1, nchap)], names=True, notes=False)

# last clean-up of slips the scans share
from wordfreq import zipf_frequency as zf
from collections import Counter
_all = ' '.join(b.get('p') or b.get('verse') or '' for c in chs for b in c['blocks'])
CNT = Counter(w.lower() for w in re.findall(r"[A-Za-z]+", _all))
def ok(w): return zf(w.lower(), 'en') >= 2.5 or CNT[w.lower()] >= 3
def mendword(m):
    w = m.group(0)
    if ok(w) or len(w) < 5: return w
    d = re.sub(r'(\w{2,4})\1$', r'\1', w)                 # "announcedced"
    if d != w and ok(d): return d
    for i in range(2, len(w) - 1):                         # "whenthe", "nameof"
        a, b = w[:i], w[i:]
        if zf(a.lower(), 'en') >= 3.5 and zf(b.lower(), 'en') >= 3.5 and (len(a) > 1 or a in 'aAI') and len(b) > 1: return a + ' ' + b
    return w
def mend(t):
    t = re.sub(r'(^|(?<=[\s(—-]))[«*<¢>]+\s*[“‘"]*\s*|(^|(?<=[\s(—-]))[“‘"]+[«¢*]+\s*', '“', t)   # opening quote marks read as « * < ¢
    t = re.sub(r'\s*[>»]\s*(?=[”’])', '', t)
    t = re.sub(r'\s[|}{]+(?=\s|$)', '', t)
    t = re.sub(r'(?<=\s)\[(?=\s)', 'I', t)
    t = re.sub(r'\b\[(?=[a-z])', 'I', t)
    t = re.sub(r'\s2\??(?=[”’])', '?', t)                              # "?" read as 2
    t = re.sub(r'(?<=[\s“])1(?=[\s!,])', 'I', t)                        # "I" read as 1
    t = re.sub(r'(?<=[a-z,] )[24](?= [a-z])', 'a', t)                   # "a" read as 2 or 4
    t = re.sub(r'(\w)_+\s*(\w)', r'\1\2', t)
    t = re.sub(r'‘6 ', '“', t); t = re.sub(r'\b40 His\b', 'to His', t)
    t = re.sub(r'(?<=[.:;,]) [a-zA-Z] \d (?=[A-Z])', ' ', t)             # page signature inside a paragraph
    t = re.sub(r'‘(?=[a-z])', '', t)                                    # stray quote before a word
    t = re.sub(r'(?<=[a-z]{2}[a-rt-z])’(?=[\s,;.])', '', t)            # stray quote after a word (not a plural possessive)
    t = re.sub(r'\s[-_.:]\s(?=[a-z])', ' ', t)                          # "the - thunder"
    t = re.sub(r'(?<=[a-z]{2})[.:] (?=[a-z])', ' ', t)                    # "like. the" (a speck read as a stop)
    t = re.sub(r'([;,:])[;,:]+', r'\1', t); t = re.sub(r'\s-(?=[a-z])', ' ', t); t = re.sub(r'“[.,] ?', '“', t)
    t = re.sub(r'\bifa\b', 'if a', t); t = t.replace('an- " noun ce', 'announce')
    t = re.sub(r'\bona\b', 'on a', t); t = re.sub(r'\bina\b', 'in a', t)
    t = re.sub(r'[A-Za-z]+', mendword, t)
    def _join(m):
        a, b = m.group(1), m.group(2); j = a + b
        if len(a) >= 2 and len(b) >= 2 and ((zf(j.lower(), 'en') >= 2.0 and min(zf(a.lower(), 'en'), zf(b.lower(), 'en')) < 3.0) or (CNT[j.lower()] >= 5 and not (ok(a) and ok(b)))):
            return j
        return m.group(0)
    t = re.sub(r'\b([A-Za-z]+) ([a-z]+)\b', _join, t)
    return re.sub(r'  +', ' ', t)
for c in chs:
    for b in c['blocks']:
        for k_ in ('p', 'verse'):
            if k_ in b: b[k_] = mend(b[k_])

def words(b): return len((b.get('p') or b.get('verse') or '').split())
def parts(blocks, size=1500):
    total = sum(words(b) for b in blocks)
    n = max(1, round(total / size))
    if n == 1: return [blocks]
    cum, w = [], 0
    for b in blocks: w += words(b); cum.append(w)
    cuts = []
    for j in range(1, n):
        goal = total * j / n
        best = min((i for i in range(len(blocks) - 1) if 'p' in blocks[i] and 'p' in blocks[i + 1] and (not cuts or i > cuts[-1])), key=lambda i: abs(cum[i] - goal))
        cuts.append(best)
    res, last = [], 0
    for c in cuts: res.append(blocks[last:c + 1]); last = c + 1
    res.append(blocks[last:])
    return res

def name_of(blocks):
    t = re.sub(r'\s+', ' ', (blocks[0].get('p') or blocks[0].get('verse') or '')).strip()
    m = re.match(r'^((?:The Story|Account|Of the|The account)[^.]{3,60})\. ?[—-]+ ?(.*)$', t)
    if m:                                           # printed title run into the first paragraph
        return m.group(1), [{'p': m.group(2)}] + blocks[1:]
    if len(blocks) > 1 and 'verse' in blocks[0] and len(t.split()) <= 12: return t.rstrip('.'), blocks[1:]
    first = re.split(r'(?<=[.!?])\s', t)[0]
    if len(first.split()) <= 9 and first.endswith('.') and first[:1].isupper() and len(blocks) > 1 and len(t.split()) <= 12:
        return first.rstrip('.'), blocks[1:]        # the story has a printed title line
    ws = t.split()[:9]
    return ' '.join(ws).rstrip(',;:') + '…', blocks

# join a story under 400 words onto the next
stories = [c['blocks'] for c in chs[1:] if c['blocks']]
merged = []
for b in stories:
    if merged and sum(words(x) for x in merged[-1]) < 400: merged[-1] += b
    else: merged.append(b)

items = []
ip = parts(chs[0]['blocks'], 1500)
for k, p in enumerate(ip, 1): items.append({'title': 'Introduction by Sir Stamford Raffles' + ('' if len(ip) == 1 else ' · part %d of %d' % (k, len(ip))), 'blocks': p})
sn = 0
for b in merged:
    sn += 1
    title, b2 = name_of(b)
    ps = parts(b2)
    for k, p in enumerate(ps, 1):
        items.append({'title': 'Story %d · %s%s' % (sn, title, '' if len(ps) == 1 else ' (part %d of %d)' % (k, len(ps))), 'blocks': p})
json.dump(items, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
json.dump(dropped, open(sys.argv[2] + '.dropped.json', 'w'), ensure_ascii=False, indent=0)
for it in items: print(sum(words(b) for b in it['blocks']), it['title'][:110])
print(len(items), 'readings;', sum(words(b) for it in items for b in it['blocks']), 'words')
