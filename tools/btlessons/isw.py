"""Cut Beauty & Truth's own 'Independent Student Work' pages (the student's part of each lesson, written to the child)
into one picture per lesson.  python3 isw.py <pdf> <tag e.g. 5 or ig1> <outdir>  -> <outdir>/isw-<tag>.json and pictures."""
import sys, re, json, os, fitz
pdf, tag, out = sys.argv[1], sys.argv[2], sys.argv[3]
d = fitz.open(pdf); ig = tag.lower().startswith('ig')
heads = []   # (page, y0, code)
term = None
for pno, p in enumerate(d):
    t = p.get_text()
    m = re.search(r'YEAR \d\. TERM (\d)', t)
    if m: term = m.group(1)
    if not term: continue
    for b in p.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            s = ''.join(sp['text'] for sp in l['spans']).strip()
            m2 = re.match(r'^W(\d+)\s*(?:\.\s*(?:L\s*(\d+)|(REVIEW)))?\.?\s*•', s)
            if m2:
                code = ('IG' if ig else '') + 'T%sW%s' % (term, m2.group(1)) + ('R' if m2.group(3) else 'L%s' % (m2.group(2) or '1'))
                heads.append((pno, l['bbox'][1] - 4, code))
idx = {}
for k, (pno, y, code) in enumerate(heads):
    nxt = heads[k + 1] if k + 1 < len(heads) else None
    parts = []
    pg = pno
    while True:
        p = d[pg]; foot = p.rect.height - 40
        top = y if pg == pno else 60
        bot = nxt[1] if (nxt and nxt[0] == pg) else foot
        if bot - top > 20: parts.append((pg, top, bot))
        if not nxt or nxt[0] == pg or pg + 1 >= len(d): break
        pg += 1
        if not re.search(r'TERM \d', d[pg].get_text()[:200]) and nxt[0] != pg: pass
    names = []
    for j, (pg, top, bot) in enumerate(parts):
        p = d[pg]; clip = fitz.Rect(30, top, p.rect.width - 30, bot)
        pix = p.get_pixmap(clip=clip, dpi=130)
        name = 'isw%s-%s-%d' % (tag, code, j); pix.save(os.path.join(out, name + '.png')); names.append([name, pix.width, pix.height])
    idx.setdefault(code, []).extend(names)
json.dump(idx, open(os.path.join(out, 'isw-%s.json' % tag), 'w'))
print(len(idx), 'lessons', sum(len(v) for v in idx.values()), 'pictures')
