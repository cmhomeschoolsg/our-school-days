"""Read a Beauty & Truth guide PDF into lines of text. Fractions become {n/d}, raised numbers ^{n},
teacher-only italics ⟦…⟧, segments drawn with a bar over the letters ‾{AB}, and pictures in the text ⟬name⟭
(saved as page cut-outs to <png folder>/<name>.png). Keeps each line's page, left edge and links."""
import fitz, json, re, sys, os, collections
MATH = {}
for i, c in enumerate('ABCDEFGHIJKLMNOPQRSTUVWXYZ'): MATH[chr(0x1D434 + i)] = c
for i, c in enumerate('abcdefghijklmnopqrstuvwxyz'): MATH[chr(0x1D44E + i)] = c
MATH['ℎ'] = 'h'
def demath(t): return ''.join(MATH.get(ch, ch) for ch in t)
def extract(path, tag, pngdir):
    d = fitz.open(path); out = []
    xcount = collections.Counter()
    for p in d:
        for im in p.get_images(full=True):
            for r in p.get_image_rects(im[0]): xcount[im[0]] += 1
    for pno, p in enumerate(d):
        spans = []
        draws = [x['rect'] for x in p.get_drawings() if x['rect'].height < 1.5 and 4 < x['rect'].width < 90]
        for b in p.get_text('rawdict')['blocks']:
            for l in b.get('lines', []):
                for sp in l['spans']:
                    chars = sp['chars']; txt = ''.join(c['c'] for c in chars)
                    if not txt.strip(): continue
                    base = {'s': sp['size'], 'i': bool(sp['flags'] & 2) or 'Italic' in sp['font'], 'b': bool(sp['flags'] & 16) or 'Bold' in sp['font']}
                    if 'Math' in sp['font']:
                        x0, y0, x1, y1 = sp['bbox']
                        bars = sorted([r for r in draws if y0 - 8 <= r.y0 <= y0 + 3 and r.x0 >= x0 - 3 and r.x1 <= x1 + 3], key=lambda r: r.x0)
                        groups = []; used = set()
                        for r in bars:
                            g = [k for k, c in enumerate(chars) if r.x0 - 2 <= (c['bbox'][0] + c['bbox'][2]) / 2 <= r.x1 + 2]
                            g = [k for k in g if demath(chars[k]['c']).isalpha()]
                            if g: groups.append((g, True)); used |= set(g)
                        run = []
                        for k, c in enumerate(chars):
                            if k in used:
                                if run: groups.append((run, False)); run = []
                                continue
                            if run and c['bbox'][0] - chars[run[-1]]['bbox'][2] > 1.5: groups.append((run, False)); run = []
                            run.append(k)
                        if run: groups.append((run, False))
                        for g, bar in groups:
                            cs = [chars[k] for k in g]; t = demath(''.join(c['c'] for c in cs))
                            spans.append(dict(base, t=('‾{' + t + '}') if bar else t, x=cs[0]['bbox'][0], x1=cs[-1]['bbox'][2], y=y0, y1=y1, i=False))
                        continue
                    x0, y0, x1, y1 = sp['bbox']
                    spans.append(dict(base, t=txt, x=x0, x1=x1, y=y0, y1=y1, cx=[c['bbox'][0] for c in chars]))
        # pictures
        k = 0
        for im in p.get_images(full=True):
            for r in p.get_image_rects(im[0]):
                if r.y0 > 720 or xcount[im[0]] >= 5 or (abs(r.width - r.height) < 3 and 44 < r.width < 62): continue
                pix = fitz.Pixmap(d, im[0])
                if im[1]:
                    try: pix = fitz.Pixmap(pix, fitz.Pixmap(d, im[1]))
                    except Exception: pass
                if pix.n - pix.alpha > 3: pix = fitz.Pixmap(fitz.csRGB, pix)
                # QR codes (for links) are left out: square, about half dark, many small blocks
                if abs(r.width - r.height) < 3 and pix.width > 60:
                    g = fitz.Pixmap(fitz.csGRAY, fitz.Pixmap(pix, 0) if pix.alpha else pix); sm = g.samples
                    dark = sum(1 for v in sm[::7] if v < 100) / max(1, len(sm[::7]))
                    if 0.3 < dark < 0.7: continue
                k += 1; name = '%s-p%d-%d' % (tag, pno, k)
                if pix.width > 900:
                    sc = 900 / pix.width; pix = fitz.Pixmap(pix, int(pix.width * sc), int(pix.height * sc), None)
                pix.save(os.path.join(pngdir, name + '.png'))
                spans.append({'t': '⟬' + ('@' if r.height >= 40 else '') + name + '⟭', 'x': r.x0, 'x1': r.x1, 'y': r.y0 + (0 if r.height >= 40 else r.height / 2 - 6), 'y1': r.y1, 's': 11, 'i': False, 'b': False, 'pic': 1, 'big': r.height >= 40})
        big = [s for s in spans if s.get('pic') or s['s'] >= 9.5 or not re.fullmatch(r'\s*[\d,.]+\s*', s['t'])]
        small = [s for s in spans if s not in big]
        fr = []; used = set()
        small.sort(key=lambda s: (s['y'], s['x']))
        for i, a in enumerate(small):
            if i in used: continue
            for j, b in enumerate(small):
                if j in used or j == i: continue
                if (abs(a['x'] - b['x']) < 4 or abs((a['x'] + a['x1']) / 2 - (b['x'] + b['x1']) / 2) < 3.5) and 6 < b['y'] - a['y'] < 14:
                    used |= {i, j}; fr.append({'t': '{%s/%s}' % (a['t'].strip(), b['t'].strip()), 'x': min(a['x'], b['x']), 'x1': max(a['x1'], b['x1']), 'y': a['y'] + 1, 'y1': b['y1'], 's': 11, 'i': False, 'b': False, 'fr': 1}); break
        for i, a in enumerate(small):
            if i not in used:
                a = dict(a); a['sup'] = 1; a['t'] = '^{' + a['t'].strip() + '}'; big.append(a)
        big.sort(key=lambda s: (round(s['y']), s['x']))
        lines = []
        for s in big:
            if s.get('big'): lines.append({'y': s['y'], 'sp': [s]}); continue
            for L in lines:
                if L['sp'][0].get('big'): continue
                if (abs(L['y'] - s['y']) < 4 and s['s'] >= 9.5) or (s.get('sup') and -2 <= s['y'] - L['y'] <= 6): L['sp'].append(s); break
            else: lines.append({'y': s['y'], 'sp': [s]})
        for f in fr:
            best = None
            for L in lines:
                if L['sp'][0].get('big'): continue
                if L['y'] - 4 <= f['y'] <= L['y'] + 6 and (best is None or abs(L['y'] - f['y']) < abs(best['y'] - f['y'])): best = L
            if best: best['sp'].append(f)
            else: lines.append({'y': f['y'], 'sp': [f]})
        links = [{'u': lk['uri'], 'r': list(lk['from'])} for lk in p.get_links() if lk.get('uri')]
        for L in sorted(lines, key=lambda L: L['y']):
            # a small picture sitting in a gap inside a text span goes into that gap
            for pc in [s for s in L['sp'] if s.get('pic') and not s.get('big')]:
                for s in L['sp']:
                    if s is pc or not s.get('cx') or not (s['x'] < pc['x'] < s['x1']): continue
                    k = next((i for i, cx in enumerate(s['cx']) if cx >= (pc['x'] + pc['x1']) / 2), len(s['cx']))
                    s['t'] = s['t'][:k] + ' ' + pc['t'] + ' ' + s['t'][k:]; s['cx'] = s['cx'][:k] + [pc['x']] * (len(pc['t']) + 2) + s['cx'][k:]
                    L['sp'].remove(pc); break
            sp = sorted(L['sp'], key=lambda s: s['x'])
            cols = [[sp[0]]]
            for s in sp[1:]:
                if (s['x'] - cols[-1][-1]['x1'] > 60 or (s['x'] >= 315 and cols[-1][-1]['x1'] < 300 and s['x'] - cols[-1][-1]['x1'] > 12)) and not s.get('fr') and not cols[-1][-1].get('fr') and not s.get('pic'): cols.append([s])
                else: cols[-1].append(s)
            for c in cols:
                txt = ''; prev = None
                for s in c:
                    t = s['t']
                    if s.get('fr') and prev is not None and re.search(r'\d$', txt.rstrip()) and s['x'] - prev['x1'] < 6:
                        m = re.search(r'(\d+)\s*$', txt); txt = txt[:m.start()] + '{' + m.group(1) + ' ' + t[1:]
                    else:
                        if s['i'] and not s.get('fr') and not s.get('pic'): t = '⟦' + t + '⟧'
                        if s.get('sup'): txt = txt.rstrip()
                        elif prev is not None and not txt.endswith(' ') and not t.startswith(' ') and s['x'] - prev['x1'] > 1.5: txt += ' '
                        txt += t
                    prev = s
                txt = re.sub(r'⟧(\s*)⟦', r'\1', txt).replace('ﬁ', 'fi').replace('ﬂ', 'fl').replace('ﬀ', 'ff').replace('​', '')
                lk = [l['u'] for l in links if l['r'][1] - 3 <= L['y'] <= l['r'][3] + 1 and l['r'][0] < c[-1]['x1'] and l['r'][2] > c[0]['x']]
                out.append({'p': pno, 'x': round(c[0]['x']), 'y': round(L['y']), 'size': round(max(s['s'] for s in c), 1), 'bold': all(s['b'] for s in c if not s.get('fr') and not s.get('pic')), 't': txt.strip(), 'links': lk})
    return out
if __name__ == '__main__':
    os.makedirs(sys.argv[4], exist_ok=True)
    o = extract(sys.argv[1], sys.argv[3], sys.argv[4]); json.dump(o, open(sys.argv[2], 'w'), ensure_ascii=False)
    print(len(o), 'lines', sum('⟬' in l['t'] for l in o), 'pictures')
