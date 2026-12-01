# Puts items_sj/ss/qjs/gs/sh.json into window.BOOKS in data/books.js (run after make3.py).
import json
P = '../../../data/books.js'
END = '白话译文和英文说明是Claude根据原文写的，不是出版的译本。'
SRC = '原文出自维基文库（zh.wikisource.org）所收的古书，按通行写法转为简体字。' + END
POEM = '诗出自维基文库（zh.wikisource.org）上每首诗自己的页面，按通行写法转为简体字，标点个别处按通行的本子补上。' + END
META = {
    'sj':  dict(label='史记故事', book='《史记》故事', unit='篇', source='原文出自维基文库（zh.wikisource.org）所收的司马迁《史记》，按通行写法转为简体字。' + END),
    'ss':  dict(label='世说新语', book='《世说新语》故事', unit='篇', source='原文出自维基文库（zh.wikisource.org）所收的刘义庆《世说新语》，按通行写法转为简体字。' + END),
    'qjs': dict(label='千家诗', book='《千家诗》选读', unit='首', source=POEM + '这些诗都收在《千家诗》里。'),
    'gs':  dict(label='古诗', book='古诗', unit='首', source=POEM),
    'sh':  dict(label='神话故事', book='神话故事', unit='篇', source='原文出自维基文库（zh.wikisource.org）所收的《山海经》《淮南子》《韩非子》，按通行写法转为简体字。' + END),
}
s = open(P, encoding='utf-8').read()
pre = 'window.BOOKS = '; assert s.startswith(pre)
body = s[len(pre):].rstrip(); assert body.endswith(';')
B = json.loads(body[:-1])
for k, m in META.items():
    B[k] = dict(m, items=json.load(open('items_' + k + '.json')))
open(P, 'w', encoding='utf-8').write(pre + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + ';' + s[len(pre) + len(body):])
print({k: len(B[k]['items']) for k in META})
