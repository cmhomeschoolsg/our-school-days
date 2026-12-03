"""Put right scanning mistakes in one OCR text by comparing it with other OCR texts of the same printed book
(different scans of the same 1821 edition). Each doubtful word in the base text is replaced only when the
other scans agree on a word that is a real word or a name used often in the book.
Usage: python3 vote.py base.txt other1.txt [other2.txt ...] > fixed.txt   (log of changes to stderr)"""
import re, sys, difflib
from collections import Counter
from wordfreq import zipf_frequency as zf

def core(tok): return re.sub(r"^[^A-Za-z0-9]+|[^A-Za-z0-9]+$", '', tok)
def norm(tok): return core(tok).lower().replace('’', "'")

base = open(sys.argv[1], encoding='utf-8').read()
others = [open(f, encoding='utf-8').read() for f in sys.argv[2:]]
# join words broken at line ends before comparing
def unhyph(t): return re.sub(r'(\w)- *\n\s*(\w)', r'\1\2', t)
base = unhyph(base)
btoks = [(m.start(), m.end(), m.group()) for m in re.finditer(r'\S+', base)]
cnt = Counter()
for t in [base] + others:
    for w in re.findall(r"[A-Za-z]+", unhyph(t)): cnt[w.lower()] += 1
def good(w):
    c = core(w)
    if not c: return True
    if re.search(r'\d', c): return False
    if re.search(r'[a-z][A-Z]', c) and not re.match(r"^(Mac|Mc)", c): return False
    lw = c.lower()
    parts = re.split(r"[-’']", lw)
    return all(p == '' or zf(p, 'en') >= 2.5 or cnt[p] >= 8 for p in parts)

B = [norm(t[2]) for t in btoks]
votes = [dict() for _ in btoks]          # index -> list of candidate replacements (strings)
for o in others:
    otoks = re.findall(r'\S+', unhyph(o))
    O = [norm(t) for t in otoks]
    sm = difflib.SequenceMatcher(None, B, O, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            for k in range(i2 - i1): votes[i1 + k].setdefault('src', []).append(otoks[j1 + k])
        elif tag == 'insert' and j2 - j1 <= 3:
            votes[i1].setdefault('ins', []).append(' '.join(otoks[j1:j2]))
        elif tag == 'replace':
            if i2 - i1 == j2 - j1:
                for k in range(i2 - i1): votes[i1 + k].setdefault('src', []).append(otoks[j1 + k])
            elif i2 - i1 == 1 and j2 - j1 == 2:
                votes[i1].setdefault('src', []).append(otoks[j1] + ' ' + otoks[j1 + 1])
            elif i2 - i1 == 2 and j2 - j1 == 1:
                if B[i1] + B[i1 + 1] == O[j1]:          # a word the base scan split in two: "Pan den"
                    votes[i1].setdefault('join', []).append(1)
                else:
                    votes[i1].setdefault('src', []).append(otoks[j1]); votes[i1 + 1].setdefault('src', []).append('§DEL§')

out = []; pos = 0; changes = 0; skip = set()
for k, (s, e, tok) in enumerate(btoks):
    if k in skip: pos = e; continue
    ins = Counter(votes[k].get('ins', []))
    if ins:
        it_, n_ = ins.most_common(1)[0]
        if n_ >= 2 and all(good(x) for x in it_.split()) and re.search(r'[A-Za-z]', it_):
            out.append(base[pos:s]); out.append(it_ + ' '); pos = s
            print('+ %s (before %s)' % (it_, tok), file=sys.stderr); changes += 1
    if len(votes[k].get('join', [])) >= 2 and k + 1 < len(btoks) and '\n' not in base[e:btoks[k + 1][0]]:
        out.append(base[pos:s]); pos = btoks[k + 1][1]; skip.add(k + 1)
        new = re.sub(r'_', '', tok + btoks[k + 1][2])
        a_, b_ = core(tok).replace('_', ''), core(btoks[k + 1][2])
        if not good(new) or (zf(a_.lower(), 'en') >= 3 and zf(b_.lower(), 'en') >= 3 and zf(core(new).lower(), 'en') < 4.5):
            out.append(tok); pos = e; skip.discard(k + 1); continue
        print('%s %s -> %s' % (tok, btoks[k + 1][2], new), file=sys.stderr); changes += 1
        out.append(new); continue
    out.append(base[pos:s]); pos = e
    cands = votes[k].get('src', [])
    if core(tok) in ('Amas', 'Lipo', 'rajas', 'gage', 'Malacas') or re.search(r'[-~]$', tok): out.append(tok); continue
    # punctuation the base scan lost, when two other scans agree on it: "come" -> "come?”"
    pc = Counter(c for c in cands if norm(c) == norm(tok) and c != tok)
    if pc and re.fullmatch(r'[A-Za-z]+', tok):
        c_, n_ = pc.most_common(1)[0]
        if n_ >= 2 and re.fullmatch(r'[“‘"(]?[A-Za-z]+[.,;:!?”’"\)]{0,3}', c_) and core(c_) == core(tok):
            print('%s -> %s' % (tok, c_), file=sys.stderr); changes += 1; out.append(c_); continue
    if good(tok) or not cands:
        # a real word can still be a misreading (e.g. "tbe"); only swap when every other scan agrees
        if cands and len(cands) >= 2 and len(set(norm(c) for c in cands)) == 1 and norm(cands[0]) != norm(tok) \
           and all(good(x) for x in cands[0].split()) and cands[0] != '§DEL§' and zf(norm(tok), 'en') < 3.5:
            new = cands[0]
        else:
            out.append(tok); continue
    else:
        c = Counter(x for x in cands if x == '§DEL§' or all(good(y) for y in x.split()))
        if not c: out.append(tok); continue
        new, n = c.most_common(1)[0]
        if n < 1 or (len(cands) >= 2 and n < 2 and len(c) > 1): out.append(tok); continue
    if new == '§DEL§':
        if re.search(r'[A-Za-z]{2}', tok): out.append(tok); continue
        new = ''
    else:
        a, b = norm(tok), norm(new).replace(' ', '')
        if re.fullmatch(r'[\d.,;:]+', core(tok) or 'x') or (not a and not re.fullmatch(r'[_|.,:;~]+', tok)) or (a and difflib.SequenceMatcher(None, a, b).ratio() < 0.6) or re.search(r'[_~]', new):
            out.append(tok); continue
    # keep the base token's surrounding punctuation if the other scan lost it
    lead = re.match(r'^[^A-Za-z0-9]*', tok).group(); trail = re.search(r'[^A-Za-z0-9]*$', tok).group()
    nc = core(new) if ' ' not in new else new
    if ' ' not in new and core(tok): new = lead + nc + trail
    print('%s -> %s' % (tok, new), file=sys.stderr); changes += 1
    out.append(new)
out.append(base[pos:])
sys.stdout.write(''.join(out))
print('changes', changes, file=sys.stderr)
