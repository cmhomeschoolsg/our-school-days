"""Read an Internet Archive hOCR file into lines: page, bbox, size, word confidences, text. Writes JSON lines."""
import re, sys, json, html
src = open(sys.argv[1], encoding='utf-8').read()
out = open(sys.argv[2], 'w')
for pm in re.finditer(r'<div class=.ocr_page.[^>]*id=.page_(\d+).*?(?=<div class=.ocr_page|\Z)', src, re.S):
    page = int(pm.group(1)); ptxt = pm.group(0)
    for lm in re.finditer(r'class=.ocr_line. [^>]*title="bbox (\d+) (\d+) (\d+) (\d+)[^"]*?x_size ([\d.]+)[^"]*">(.*?)</span>\s*(?=<span class=.ocr_line|</p>)', ptxt, re.S):
        ws = re.findall(r'title="bbox (\d+) (\d+) (\d+) (\d+); x_wconf (\d+)(?:; x_fsize (\d+))?"[^>]*>([^<]*)<', lm.group(6))
        if not ws: continue
        out.write(json.dumps({'pg': page, 'b': [int(lm.group(i)) for i in range(1, 5)], 'xs': float(lm.group(5)),
            'w': [[html.unescape(w[6]), int(w[4]), int(w[5] or 0), int(w[0]), int(w[2])] for w in ws]}, ensure_ascii=False) + '\n')
