"""Turn the family's Beauty & Truth printables (bought; kept locked) into page pictures and an index of which lesson uses which page.
python3 sheets.py <year tag e.g. 5 or ig1> <outdir> <pdf kind=path>...   kinds: pr (printables), key (printable answer keys), ca (cut-apart cards), rf (reference pages)
Writes <outdir>/<tag>-<kind>-<page>.png and <outdir>/sheets-<tag>.json."""
import sys, re, json, os, hashlib, fitz
tag, out = sys.argv[1], sys.argv[2]
SKIP = re.compile(r'^(TERM \d ●|PRINTABLES|CARDSTOCK PRINTABLES|PRINTABLES ANSWER KEYS|REFERENCE PAGES RESOURCE|INSTRUCTIONS|ARITHMETIC YEAR|INTRO TO GEOMETRY, YEAR \d PRINTABLES|OVERVIEW|STUDENT REFERENCE PAGES|TEACHER REFERENCE PAGES)')
def codes(lab):
    """'AR. Y5. T3. W5. L1., L4., & W7. L1.' -> ['T3W5L1','T3W5L4','T3W7L1']; 'W2. REVIEW' -> ['T3W2R']; IG weeks -> IGTxWyL1"""
    ig = lab.strip().startswith('IG') or tag.lower().startswith('ig')
    lab = re.sub(r'\s+', '', lab).replace('AR.', '').replace('IG.', '').replace('Review', 'REVIEW')
    m = re.search(r'T(\d+)\.?', lab); 
    if not m: return []
    t = m.group(1); rest = lab[m.end():]; outc = []; w = None
    for tok in re.finditer(r'W(\d+)|L(\d+)|&?(\d+)(?=$|[^\d.])|REVIEW', rest):
        if tok.group(1): w = tok.group(1); continue
        if tok.group(0) == 'REVIEW': outc.append('T%sW%sR' % (t, w)); continue
        l = tok.group(2) or tok.group(3)
        if w and l: outc.append('T%sW%sL%s' % (t, w, l))
    if ig: outc = outc or (['T%sW%sL1' % (t, w)] if w else []); outc = ['IG' + c for c in outc]
    if not outc and w: outc = ['T%sW%sL1' % (t, w)] if ig else []
    return outc
idx = []; byt = {}; seen = set()
def lab_split(t):
    m = re.match(r'•\s*(.*?)\s*•\s*((?:IG|AR)?\.?\s*Y\d+\.?\s.*?)(?=©|\s(?:(?!Review)[A-Z][a-z]|\(|\d+\)|[A-Z]{2,}\s[A-Z]{2,})|(?<![&,])\s(?=\d)|$)', t)
    return (m.group(1), codes(m.group(2))) if m else (t[:60], [])
for arg in sys.argv[3:]:
    kind, path = arg.split('=', 1)
    d = fitz.open(path); last = None
    for i, p in enumerate(d):
        t = re.sub(r'\s+', ' ', p.get_text().replace('\u200b', '')).strip()
        if not t or SKIP.match(t): last = None; continue
        h = hashlib.md5(re.sub(r'©.*$', '', t).encode() + (b'' if kind in ('rf', 'ca') else p.get_pixmap(dpi=20).samples)).hexdigest()
        if t.startswith('•'): title, cl = lab_split(t); new = True
        else:
            m = re.match(r'^([A-Z][A-Z0-9 ,&’\'()\-:]{3,}?)(?=\s+(?:[A-Z]?[a-z]|\d)|\s*©|$)', t)
            title = m.group(1).strip().title() if m else (last['title'] if last else t[:40]); cl = []
            new = bool(m) and not (last is not None and title.split()[:2] == last['title'].split()[:2]) and not (last is not None and kind in ('pr', 'key') and (kind == 'pr' or re.match(r'(Section|\w+ Family)', title)))
            if title.startswith('Equivalent Fractions'): title = 'Equivalent Fractions'
        if h in seen: continue
        seen.add(h)
        title = title.replace(' Answer Keys', '').replace(' Answer Key', '').strip()
        if kind in ('rf', 'ca') and title in byt and byt[title]['kind'] == kind and new: last = byt[title]; continue   # same page again for another term
        name = '%s-%s-%d' % (tag, kind, i)
        pix = p.get_pixmap(dpi=110)
        if pix.width > 1100: pix = p.get_pixmap(dpi=int(110 * 1100 / pix.width))
        pix.save(os.path.join(out, name + '.png'))
        if new or last is None:
            last = {'id': name, 'kind': kind, 'title': title, 'codes': cl, 'pages': [name]}; idx.append(last); byt.setdefault(title, last)
        else: last['pages'].append(name); last['codes'] = sorted(set(last['codes'] + cl))
# each answer key goes with the printable of the same title and lessons
for k in [e for e in idx if e['kind'] == 'key']:
    for e in idx:
        if e['kind'] != 'key' and (e['title'].lower().rstrip('s') == k['title'].lower().rstrip('s') or (set(e['codes']) & set(k['codes']) and e['title'].split(':')[0].lower() in k['title'].lower())):
            e.setdefault('keys', []).extend(k['pages'])
json.dump(idx, open(os.path.join(out, 'sheets-%s.json' % tag), 'w'), ensure_ascii=False, indent=0)
print(len(idx), 'sheets'); [print(e['id'], '|', e['title'], e['codes'], len(e['pages']), e.get('keys', '')) for e in idx]
