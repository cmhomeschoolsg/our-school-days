"""Every word of each lesson in the app must be in the guide, in order, and no guide words may be missing."""
import json, re, sys, fitz, difflib
src, data, pfx = sys.argv[1], sys.argv[2], sys.argv[3]
D = json.load(open(data)); doc = fitz.open(src)
full = '\n'.join(p.get_text() for p in doc)
def words(t):
    t = re.sub(r'⟬[^⟭]*⟭', ' ', t); t = re.sub(r'‾\{([^}]*)\}', r'\1', t); t = re.sub(r'\^\{([^}]*)\}', r'\1', t); t = re.sub(r'\{\{(.*?)\|(.*?)\}\}', r'\1 \2', t); t = re.sub(r'[⟦⟧⟪⟫⟨⟩]', ' ', t); t = ''.join({chr(0x1D434+i): c for i, c in enumerate('ABCDEFGHIJKLMNOPQRSTUVWXYZ')}.get(ch, ch) for ch in t); t = re.sub(r'\{(\d+) (\d+)/(\d+)\}', r'\1 \2 \3', t); t = re.sub(r'\{([\d.,]+)/([\d.,]+)\}', r'\1 \2', t)
    t = t.replace('ﬁ', 'fi').replace('ﬂ', 'fl').replace('ﬀ', 'ff')
    t = re.sub(r'(?:©)?\s*2026 Beauty & Truth Math\s*(?:Arithmetic|Intro to Geometry)\s*•\s*Y\d(?:\.T\d)?\s*•\s*\d+', ' ', t)
    w = re.findall(r"[A-Za-z]+|\d+", t)
    return [x for x in w if not re.fullmatch(r'[a-z]|i{1,3}|iv|vi{0,3}|ix|x|STUDENT|RESPONSE|THE|PLAN', x)]
def gwords(t):
    # guide words in order, with list markers at line starts removed
    t = re.sub(r'(?m)^\s*(\d{1,2}|[a-z]|i{1,3}|iv|vi{0,3}|ix|x)\.\s', ' ', t)
    return words(t)
gw = gwords(full); gs = ' '.join(gw)
bad = []; tot = 0; miss_total = 0
for T in D['terms']:
    for W in T['weeks']:
        for L in W['lessons']:
            app = []
            for c in L['cards']:
                app += words(c['t'])
                for x in c['subs']:
                    app += words(x['t'])
                    for r in x['subs']: app += words(r['t'])
            tot += len(app)
            # find the guide stretch for this lesson: from first 8 app words
            key = ' '.join(app[:8]); i = gs.find(key)
            if i < 0: bad.append((L['code'], 'start not found', key)); continue
            seg = gs[i:i + len(' '.join(app)) * 2].split(' ')
            sm = difflib.SequenceMatcher(None, app, seg, autojunk=False)
            extra = []; missing = []
            last = 0
            for op, a1, a2, b1, b2 in sm.get_opcodes():
                if op in ('replace', 'delete'): extra.append(' '.join(app[a1:a2]))
                mb = sm.get_matching_blocks()
                if op in ('replace', 'insert') and len(mb) > 1 and b2 <= mb[-2].b + mb[-2].size: missing.append(' '.join(seg[b1:b2]))
            if extra or missing: bad.append((L['code'], 'extra:' + ' | '.join(extra)[:300], 'missing:' + ' | '.join(missing)[:400])); miss_total += sum(len(m.split()) for m in missing)
print('words checked', tot, 'lessons with differences', len(bad), 'missing words', miss_total)
json.dump(bad, open(sys.argv[4], 'w'), ensure_ascii=False, indent=0)
for b in bad[:25]: print(b)
