"""Turn an Internet Archive hOCR file into plain text like the archive's _djvu.txt, but leaving out
picture captions and picture noise, using where each word sits on the page.
Usage: python3 hocr2txt.py book_hocr.html out.txt
- a page's main text column is found from its full-width lines;
- where the text runs beside a picture (a narrow stretch of lines), words beyond the narrow column are captions;
- small blocks set apart from the text column (captions under pictures) are dropped;
- a line indented from the column's left edge starts a new paragraph."""
import re, sys, html, statistics as st

src = open(sys.argv[1], encoding='utf-8').read()
WORD = re.compile(r'<span class=["\']ocrx_word["\'][^>]*title=["\']bbox (\d+) (\d+) (\d+) (\d+); x_wconf (\d+)[^"\']*["\']>(.*?)</span>', re.S)
LINE = re.compile(r'<span class=["\']ocr_line["\'][^>]*title=["\']bbox (\d+) (\d+) (\d+) (\d+)[^"\']*["\']>(.*?)</span>\s*(?=<span class=["\']ocr_line|</p>)', re.S)
BLOCK = re.compile(r'<div class=["\']ocr_carea["\'][^>]*title=["\']bbox (\d+) (\d+) (\d+) (\d+)["\']>(.*?)</div>', re.S)
PAGE = re.compile(r'<div class=["\']ocr_page["\'][^>]*title=["\'][^"\']*bbox 0 0 (\d+) (\d+)[^"\']*["\']>')

pages = [m.start() for m in PAGE.finditer(src)] + [len(src)]
out = []
LOG = []
for pi in range(len(pages) - 1):
    ptext = src[pages[pi]:pages[pi + 1]]
    pw = int(PAGE.match(ptext).group(1))
    blocks = []
    for b in BLOCK.finditer(ptext):
        lines = []
        for l in LINE.finditer(b.group(5)):
            ws = [(int(w[0]), int(w[2]), int(w[4]), html.unescape(re.sub(r'<[^>]+>', '', w[5]))) for w in WORD.findall(l.group(5))]
            ws = [w for w in ws if w[3].strip()]
            if ws: lines.append({'x0': int(l.group(1)), 'y0': int(l.group(2)), 'x1': int(l.group(3)), 'y1': int(l.group(4)), 'w': ws})
        if lines: blocks.append({'x0': int(b.group(1)), 'x1': int(b.group(3)), 'lines': lines})
    if not blocks:
        out.append(''); out.append(''); continue
    all_lines = [l for b in blocks for l in b['lines']]
    # the text column: where most lines start, and where full lines end
    lefts = sorted(l['x0'] for l in all_lines if len(l['w']) >= 4)
    rights = sorted(l['x1'] for l in all_lines if len(l['w']) >= 6)
    if not lefts or not rights:
        for l in all_lines: out.append(' '.join(w[3] for w in l['w']))
        out.append(''); out.append(''); continue
    col_l = st.median(lefts); col_r = rights[int(len(rights) * 0.85)] if len(rights) > 2 else max(rights)
    page_lines = []
    for b in blocks:
        ls = b['lines']
        # a short block standing off the column's left edge is a caption under a picture
        if len(ls) <= 3 and b['x0'] > col_l + 90 and not any(len(l['w']) >= 9 for l in ls):
            continue
        for l in ls: page_lines.append(l)
    page_lines.sort(key=lambda l: l['y0'])
    # right edge of each line counting only well-read words
    def good_right(l):
        xs = [w[1] for w in l['w'] if w[2] >= 60]
        return max(xs) if xs else l['x1']
    narrow = [good_right(l) < col_l + (col_r - col_l) * 0.78 for l in page_lines]
    def good_left(l):
        xs = [w[0] for w in l['w'] if w[2] >= 60]
        return min(xs) if xs else l['x0']
    n = len(page_lines)
    # column lines: narrow, and justified to the same right edge as another narrow line close by
    col = [False] * n
    for i in range(n):
        if not narrow[i]: continue
        for j in range(max(0, i - 3), min(n, i + 4)):
            if j != i and narrow[j] and abs(good_right(page_lines[j]) - good_right(page_lines[i])) <= 40 and abs(good_left(page_lines[j]) - good_left(page_lines[i])) <= 40:
                col[i] = True; break
    for i, l in enumerate(page_lines):
        ws = [w for w in l['w'] if re.search(r'[A-Za-z0-9]', w[3])]
        if not ws: continue
        near = [j for j in range(max(0, i - 2), min(n, i + 3)) if j != i and col[j]]
        if near and not col[i]:
            nr = st.median([good_right(page_lines[j]) for j in near]); nl = st.median([good_left(page_lines[j]) for j in near])
            inside = [w for w in ws if w[0] >= nl - 40 and w[1] <= nr + 40]
            outside = [w for w in ws if not (w[0] >= nl - 40 and w[1] <= nr + 40)]
            full = ws[0][0] <= col_l + 30 and ws[-1][1] >= col_r - 40
            prev_col = i > 0 and col[i - 1]; next_col = i + 1 < n and col[i + 1]
            if outside and inside and (not full or (prev_col and next_col)):
                LOG.append('CUT  | ' + ' '.join(w[3] for w in inside) + '  ‖  ' + ' '.join(w[3] for w in outside))
                ws = inside
            elif outside and not inside:
                LOG.append('DROP | ' + ' '.join(w[3] for w in ws)); continue
            elif outside:
                LOG.append('KEEP | ' + ' '.join(w[3] for w in ws))
        elif col[i]:
            nr = good_right(l); nl = good_left(l)
            ws2 = [w for w in ws if w[0] >= nl - 40 and w[1] <= nr + 40]
            if len(ws2) < len(ws): LOG.append('TRIM | ' + ' '.join(w[3] for w in ws2) + '  ‖  ' + ' '.join(w[3] for w in ws if w not in ws2))
            ws = ws2
        if not ws: continue
        text = ' '.join(w[3] for w in ws)
        if l['x0'] > col_l + 35 and len(ws) >= 3 and out and out[-1] != '':
            out.append('')          # an indented line begins a paragraph
        out.append(text)
    out.append(''); out.append('')
open(sys.argv[2], 'w', encoding='utf-8').write('\n'.join(out))
print(len(out), 'lines')
open(sys.argv[2] + '.log', 'w', encoding='utf-8').write('\n'.join(LOG))
