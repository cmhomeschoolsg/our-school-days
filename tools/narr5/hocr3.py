"""Turn an Internet Archive hOCR file into plain text like the archive's _djvu.txt, leaving out picture
captions, running heads and picture noise. Used for Hillyer's Child's Geography of the World, whose pictures
sit inside the text with captions beside and under them.
Usage: python3 hocr3.py book_hocr.html out.txt
How a caption is told from the text:
- captions and running heads are printed in smaller type: a line whose letters are clearly smaller than the
  page's text is left out;
- where a caption sits level with a line of text, the scan reads both as one line with a wide gap between
  them; the line is cut at the gap and only the part that carries on the text column above is kept;
- words from inside the drawings come out as nonsense with low confidence and are left out."""
import re, sys, html, statistics as st

src = open(sys.argv[1], encoding='utf-8').read()
PAGE = re.compile(r'<div class=["\']ocr_page["\'][^>]*>')
LINE = re.compile(r'<span class=["\']ocr_(?:line|textfloat|header|caption)["\'][^>]*title=["\']bbox (\d+) (\d+) (\d+) (\d+)[^"\']*?x_size ([\d.]+)[^"\']*["\']>(.*?)</span>\s*(?=<span class=["\']ocr_(?:line|textfloat|header|caption)|</p>)', re.S)
WORD = re.compile(r'<span class=["\']ocrx_word["\'][^>]*title=["\']bbox (\d+) (\d+) (\d+) (\d+); x_wconf (\d+)[^"\']*["\']>(.*?)</span>', re.S)
starts = [m.start() for m in PAGE.finditer(src)] + [len(src)]
out = []; LOG = []

def text(ws): return ' '.join(w['t'] for w in ws)
for pi in range(len(starts) - 1):
    p = src[starts[pi]:starts[pi + 1]]
    lines = []
    for m in LINE.finditer(p):
        ws = [{'x0': int(w[0]), 'x1': int(w[2]), 'h': int(w[3]) - int(w[1]), 'c': int(w[4]), 't': html.unescape(re.sub(r'<[^>]+>', '', w[5])).strip()} for w in WORD.findall(m.group(6))]
        ws = [w for w in ws if w['t']]
        if ws: lines.append({'x0': int(m.group(1)), 'y0': int(m.group(2)), 'x1': int(m.group(3)), 'y1': int(m.group(4)), 'xs': float(m.group(5)), 'w': ws})
    lines.sort(key=lambda l: (l['y0'], l['x0']))
    big = [l['xs'] for l in lines if len(l['w']) >= 6 and l['xs'] >= 45]
    if len(big) < 3:                       # title pages, picture pages, maps: keep only plainly readable lines
        for l in lines:
            if st.mean(w['c'] for w in l['w']) >= 70: out.append(text(l['w']))
        out += ['', '']; continue
    body = st.median(big)
    def asc(t): return bool(re.search(r'[bdfhklt]|[A-Z]', t)) and not re.search(r'[gjpqy,;]', t)
    hs = [w['h'] for l in lines if len(l['w']) >= 6 and l['xs'] >= 0.9 * body for w in l['w'] if re.fullmatch(r'[A-Za-z]+[.]?', w['t']) and asc(w['t'])]
    wh = st.median(hs) if hs else body
    lefts = sorted(l['x0'] for l in lines if len(l['w']) >= 6 and abs(l['xs'] - body) < 0.15 * body)
    rights = sorted(l['x1'] for l in lines if len(l['w']) >= 6 and abs(l['xs'] - body) < 0.15 * body)
    col_l = lefts[len(lefts) // 4]; col_r = rights[int(len(rights) * 0.8)]
    kept = []
    for li, l in enumerate(lines):
        t_ = text(l['w']); letters = re.sub(r'[^A-Za-z]', '', t_)
        if li <= 1 and l['y0'] < 300 and l['xs'] < 0.95 * (st.median(big) if big else 99) and letters and sum(c.isupper() for c in letters) / len(letters) > 0.75 and len(l['w']) <= 10:
            LOG.append('head   p%d: %s' % (pi, t_)); continue
        if l['xs'] < min(0.8 * body, 47):
            # a caption and a line of text read as one line: keep the words at the start that are in text-size type
            # and sit at the text column's left edge
            def xonly(t): return not re.search(r'[bdfhkltgjpqyA-Z0-9]', t)
            def tall(w): return not xonly(w['t']) and w['h'] >= 0.85 * wh
            pre = []
            for w in l['w']:
                if tall(w) or xonly(w['t']): pre.append(w)
                else: break
            while pre and xonly(pre[-1]['t']): pre.pop()
            if sum(tall(w) for w in pre) < 2: pre = []
            prev = kept[-1] if kept else None
            if not pre:              # or the words at the end, reaching the column's right edge
                suf = []
                for w in reversed(l['w']):
                    if tall(w) or xonly(w['t']): suf.insert(0, w)
                    else: break
                while suf and xonly(suf[0]['t']): suf.pop(0)
                if sum(tall(w) for w in suf) >= 2 and len(suf) < len(l['w']) and (abs(suf[-1]['x1'] - col_r) < 40 or (prev and abs(suf[-1]['x1'] - prev['x1']) < 40)) and prev and l['y0'] - prev['y1'] < 1.6 * body:
                    LOG.append('small  p%d: %s  [kept: %s]' % (pi, text(l['w'][:len(l['w']) - len(suf)]), text(suf)))
                    kept.append({'x0': suf[0]['x0'], 'x1': suf[-1]['x1'], 'y0': l['y0'], 'y1': l['y1'], 'xs': body, 'w': suf}); continue
            if len(pre) >= 2 and (abs(pre[0]['x0'] - col_l) < 40 or (prev and abs(pre[0]['x0'] - prev['x0']) < 40)) and prev and l['y0'] - prev['y1'] < 1.6 * body:
                LOG.append('small  p%d: %s  [kept: %s]' % (pi, text(l['w'][len(pre):]), text(pre)))
                kept.append({'x0': pre[0]['x0'], 'x1': pre[-1]['x1'], 'y0': l['y0'], 'y1': l['y1'], 'xs': body, 'w': pre}); continue
            LOG.append('small  p%d: %s' % (pi, text(l['w']))); continue
        # a caption level with a line of text beside a picture: the text column above is narrower than the page;
        # the line is cut where its words meet that column's edge, and the side under the picture is dropped
        prev = kept[-1] if kept else None
        if prev and l['y0'] - prev['y1'] < 1.6 * body and len(l['w']) >= 2:
            ws_ = l['w']
            def gaps(a): return [a[i + 1]['x0'] - a[i]['x1'] for i in range(len(a) - 1)]
            cut = None
            pp = kept[-2] if len(kept) > 1 else None
            run_l = pp and prev['x0'] > col_l + 100 and abs(pp['x0'] - prev['x0']) < 30 and prev['y0'] - pp['y1'] < 1.6 * body
            run_r = pp and prev['x1'] < col_r - 100 and abs(pp['x1'] - prev['x1']) < 30 and prev['y0'] - pp['y1'] < 1.6 * body
            if run_l and ws_[0]['x0'] < prev['x0'] - 100:            # picture on the left
                for k in range(1, len(ws_)):
                    if abs(ws_[k]['x0'] - prev['x0']) < 30: cut = ('L', k); break
            elif run_r and ws_[-1]['x1'] > prev['x1'] + 100:        # picture on the right
                for k in range(len(ws_) - 1, 0, -1):
                    if abs(ws_[k - 1]['x1'] - prev['x1']) < 30: cut = ('R', k); break
            if cut:
                side, k = cut
                lg, rg = gaps(ws_[:k]), gaps(ws_[k:])
                g = ws_[k]['x0'] - ws_[k - 1]['x1']
                ml = st.median(lg) if lg else g; mr = st.median(rg) if rg else g
                if abs(ml - mr) >= 6 or g >= 1.4 * max(ml, mr) or not lg or not rg:
                    keep_ws = ws_[k:] if side == 'L' else ws_[:k]
                    drop_ws = ws_[:k] if side == 'L' else ws_[k:]
                    LOG.append('caption p%d: %s  [kept: %s]' % (pi, text(drop_ws), text(keep_ws)))
                    if not keep_ws: continue
                    l = dict(l, w=keep_ws)
        # cut at wide gaps
        prevk = kept[-1] if kept else None
        spans_local = prevk is not None and l['y0'] - prevk['y1'] < 1.6 * body and abs(l['w'][0]['x0'] - prevk['x0']) < 0.8 * body + 10 and abs(l['w'][-1]['x1'] - prevk['x1']) < 40
        segs = [[l['w'][0]]]
        allg = [l['w'][i + 1]['x0'] - l['w'][i]['x1'] for i in range(len(l['w']) - 1)]
        for i, w in enumerate(l['w'][1:]):
            g = allg[i]; others = allg[:i] + allg[i + 1:]
            typical = st.median(others) if others else 20
            spans = abs(l['w'][0]['x0'] - col_l) < 40 + 0.8 * body and abs(l['w'][-1]['x1'] - col_r) < 40
            if not spans and not spans_local and g > max(60, body, 3 * typical, 2.5 * body if len(l['w']) <= 6 else 0) and l['xs'] < 1.1 * body: segs.append([w])
            else: segs[-1].append(w)
        if len(segs) > 1:
            prev = kept[-1] if kept else None
            near_prev = prev and l['y0'] - prev['y1'] < 3 * body
            def score(sg):
                sc = sum(1 for w in sg if w['c'] >= 70 and re.search(r'[A-Za-z]{2}', w['t']))
                for ref in ([prev['x0']] if near_prev else []) + [col_l]:
                    if abs(sg[0]['x0'] - ref) < 30: sc += 3; break
                for ref in ([prev['x1']] if near_prev else []) + [col_r]:
                    if abs(sg[-1]['x1'] - ref) < 30: sc += 3; break
                return sc
            best = max(segs, key=score)
            for s in segs:
                if s is not best: LOG.append('beside p%d: %s  [kept: %s]' % (pi, text(s), text(best)))
            ws = best
        else:
            ws = segs[0]
        if st.mean(w['c'] for w in ws) < 45 and not any(w['c'] >= 85 and re.search(r'[a-z]{3}', w['t']) for w in ws) and not (spans_local and sum(bool(re.fullmatch(r'[A-Za-z’\'-]+[.,;:]?', w['t'])) for w in ws) >= len(ws) / 2):
            LOG.append('noise  p%d: %s' % (pi, text(ws))); continue
        kept.append({'x0': ws[0]['x0'], 'x1': ws[-1]['x1'], 'y0': l['y0'], 'y1': l['y1'], 'xs': l['xs'], 'w': ws})
    # paragraphs: a new one starts where the line before ends a sentence and either stops short of the column's
    # right edge or this line is indented; big type (titles) stands alone
    for k, l in enumerate(kept):
        near = [x for x in kept[max(0, k - 2):k + 3] if x is not l and abs(x['y0'] - l['y0']) < 4 * body]
        left = min([x['x0'] for x in near] + [l['x0']]); right = max([x['x1'] for x in near] + [l['x1']])
        prev = kept[k - 1] if k else None
        if prev is None: newpar = True
        else:
            ends = re.search(r'[.!?:;”"’)]$', text(prev['w'])) is not None
            short = prev['x1'] < right - 1.5 * body
            indent = l['x0'] - left > 0.6 * body
            caps_ = re.match(r'^[“"‘(]?[A-Z0-9]', text(l['w'])) is not None
            newpar = (ends and (short or indent) and caps_) or l['xs'] > 1.25 * body or prev['xs'] > 1.25 * body
        if newpar and out and out[-1] != '': out.append('')
        out.append(text(l['w']))
    out += ['', '']
open(sys.argv[2], 'w').write('\n'.join(out) + '\n')
open(sys.argv[2] + '.log', 'w').write('\n'.join(LOG) + '\n')
print(len(out), 'lines;', len(LOG), 'left out', file=sys.stderr)
