"""Read a Beauty & Truth guide PDF into lines of text with fractions as {n/d} and teacher-only italics as ⟦…⟧.
Also keeps each line's page, left edge, and the links on that page."""
import fitz, json, re, sys
def extract(path):
    d = fitz.open(path); out = []
    for pno, p in enumerate(d):
        spans = []
        for b in p.get_text('dict')['blocks']:
            for l in b.get('lines', []):
                for sp in l['spans']:
                    if not sp['text'].strip(): continue
                    x0, y0, x1, y1 = sp['bbox']
                    spans.append({'t': sp['text'], 'x': x0, 'x1': x1, 'y': y0, 'y1': y1, 's': sp['size'], 'i': bool(sp['flags'] & 2) or 'Italic' in sp['font'], 'b': bool(sp['flags'] & 16) or 'Bold' in sp['font']})
        big = [s for s in spans if s['s'] >= 9.5 or not re.fullmatch(r'\s*[\d,.]+\s*', s['t'])]
        small = [s for s in spans if s not in big]
        # pair small numbers: numerator above denominator at about the same x
        fr = []; used = set()
        small.sort(key=lambda s: (s['y'], s['x']))
        for i, a in enumerate(small):
            if i in used: continue
            for j, b in enumerate(small):
                if j in used or j == i: continue
                if abs(a['x'] - b['x']) < 4 and 6 < b['y'] - a['y'] < 14:
                    used |= {i, j}; fr.append({'t': '{%s/%s}' % (a['t'].strip(), b['t'].strip()), 'x': min(a['x'], b['x']), 'x1': max(a['x1'], b['x1']), 'y': a['y'] + 1, 'y1': b['y1'], 's': 11, 'i': False, 'b': False, 'fr': 1}); break
        for i, a in enumerate(small):
            if i not in used: big.append(a)
        # group into lines by y
        big.sort(key=lambda s: (round(s['y']), s['x']))
        lines = []
        for s in big:
            for L in lines:
                if abs(L['y'] - s['y']) < 4 and s['s'] >= 9.5: L['sp'].append(s); break
            else: lines.append({'y': s['y'], 'sp': [s]})
        for f in fr:
            best = None
            for L in lines:
                if L['y'] - 4 <= f['y'] <= L['y'] + 6 and (best is None or abs(L['y'] - f['y']) < abs(best['y'] - f['y'])): best = L
            if best: best['sp'].append(f)
            else: lines.append({'y': f['y'], 'sp': [f]})
        links = []
        for lk in p.get_links():
            if lk.get('uri'): links.append({'u': lk['uri'], 'r': list(lk['from'])})
        for L in sorted(lines, key=lambda L: L['y']):
            sp = sorted(L['sp'], key=lambda s: s['x'])
            # split two-column lines where there is a big gap
            cols = [[sp[0]]]
            for s in sp[1:]:
                if (s['x'] - cols[-1][-1]['x1'] > 60 or (s['x'] >= 315 and cols[-1][-1]['x1'] < 300 and s['x'] - cols[-1][-1]['x1'] > 12)) and not s.get('fr') and not cols[-1][-1].get('fr'): cols.append([s])
                else: cols[-1].append(s)
            for c in cols:
                txt = ''; prev = None
                for s in c:
                    t = s['t']
                    if s.get('fr') and prev is not None and re.search(r'\d$', txt.rstrip()) and s['x'] - prev['x1'] < 6:
                        m = re.search(r'(\d+)\s*$', txt); txt = txt[:m.start()] + '{' + m.group(1) + ' ' + t[1:]
                    else:
                        if s['i'] and not s.get('fr'): t = '⟦' + t + '⟧'
                        if prev is not None and not txt.endswith(' ') and not t.startswith(' ') and s['x'] - prev['x1'] > 1.5: txt += ' '
                        txt += t
                    prev = s
                txt = re.sub(r'⟧(\s*)⟦', r'\1', txt).replace('ﬁ', 'fi').replace('ﬂ', 'fl').replace('ﬀ', 'ff').replace('​', '')
                lk = [l['u'] for l in links if l['r'][1] - 3 <= L['y'] <= l['r'][3] + 1 and l['r'][0] < c[-1]['x1'] and l['r'][2] > c[0]['x']]
                out.append({'p': pno, 'x': round(c[0]['x']), 'y': round(L['y']), 'size': round(max(s['s'] for s in c), 1), 'bold': all(s['b'] for s in c if not s.get('fr')), 't': txt.strip(), 'links': lk})
    return out
if __name__ == '__main__':
    o = extract(sys.argv[1]); json.dump(o, open(sys.argv[2], 'w'), ensure_ascii=False)
    print(len(o), 'lines')
