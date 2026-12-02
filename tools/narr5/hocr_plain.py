"""hOCR -> plain text in the archive's _djvu.txt layout (lines; blank line between paragraphs; two between pages),
leaving out words the scanner itself was unsure of (confidence under 45) unless they are real words read with some confidence.
Usage: python3 hocr_plain.py book_hocr.html out.txt"""
import re, sys, html
from wordfreq import zipf_frequency as zf
src = open(sys.argv[1], encoding='utf-8').read()
out = []
for page in re.split(r'<div class=["\']ocr_page["\']', src)[1:]:
    for par in re.split(r'<p class=["\']ocr_par["\']', page)[1:]:
        for line in re.split(r'<span class=["\']ocr_line["\']', par)[1:]:
            ws = re.findall(r'x_wconf (\d+)[^>]*>(.*?)</span>', line, re.S)
            keep = []
            for c, w in ws:
                w = html.unescape(re.sub(r'<[^>]+>', '', w)).strip()
                if not w: continue
                c = int(c); core = re.sub(r"[^A-Za-z]", '', w).lower()
                if c >= 45 or (c >= 15 and core and zf(core, 'en') >= 3.0 and len(core) > 2) or re.fullmatch(r'\d+', w): keep.append(w)
            if keep: out.append(' '.join(keep))
        out.append('')
    out.append(''); out.append('')
open(sys.argv[2], 'w', encoding='utf-8').write('\n'.join(out))
