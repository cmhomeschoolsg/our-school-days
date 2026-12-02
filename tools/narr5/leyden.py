"""Leyden's translation of the Malay Annals (Sejarah Melayu), 1821, with Raffles's introduction, from the
Internet Archive scan (item india.history.resource.35061). The Annals have no chapters in this translation,
so the text is cut into readings of about 1,200 words, always at the end of a paragraph.
Usage: python3 leyden.py leyden_djvu.txt out.json"""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ocrbook import build
L = open(sys.argv[1], encoding='utf-8').read().replace('\r', '').split('\n')
intro = next(i for i, l in enumerate(L) if l.strip() == 'INTRODUCTION.')
annals = next(i for i, l in enumerate(L) if l.strip() == 'SAJARAH MALAYU.')
# the heading "THE" sits just above
a0 = annals - 1
while not L[a0].strip(): a0 -= 1
end = next(i for i, l in enumerate(L) if i > annals and re.match(r'^-?THE END', l.strip()))
body = ['§CHAP§', ''] + L[intro + 1:a0] + ['', '', '§CHAP§', ''] + L[annals + 1:end]
WF = {'Aud': 'And', 'bchoved': 'behoved', 'latcly': 'lately', 'Gus': 'Gus'}
chs, dropped = build(body, ['Introduction by Sir Stamford Raffles', 'The Malay Annals'], wordfix=WF)
def parts(blocks, size=1200):
    out, cur, n = [], [], 0
    for b in blocks:
        cur.append(b); n += len((b.get('p') or b.get('verse') or '').split())
        if n >= size and ('p' in b): out.append(cur); cur, n = [], 0
    if cur:
        if out and n < size / 3: out[-1] += cur
        else: out.append(cur)
    return out
items = []
ip = parts(chs[0]['blocks'], 1500)
for k, p in enumerate(ip, 1): items.append({'title': 'Introduction by Raffles · part %d of %d' % (k, len(ip)), 'blocks': p})
ap = parts(chs[1]['blocks'])
for k, p in enumerate(ap, 1):
    first = (p[0].get('p') or '')[:60]
    items.append({'title': 'Reading %d of %d' % (k, len(ap)), 'blocks': p})
json.dump(items, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
json.dump(dropped, open(sys.argv[2] + '.dropped.json', 'w'), ensure_ascii=False, indent=0)
print(len(items), 'readings;', sum(len((b.get('p') or b.get('verse') or '').split()) for it in items for b in it['blocks']), 'words')
