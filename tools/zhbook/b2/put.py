# Puts items_cy.json, items_jr.json, items_ssj.json into window.BOOKS in data/books.js (run after make.py).
import json
P = '../../../data/books.js'
SRC = '原文出自维基文库（zh.wikisource.org）所收的各部古书，按通行写法转为简体字。白话译文和英文说明是Claude根据原文写的，不是出版的译本。'
META = {
    'cy':  dict(label='成语故事', book='成语故事', unit='篇', source=SRC),
    'jr':  dict(label='节日故事', book='节日故事', unit='篇', source=SRC + '故事按一年里节日的先后排列。'),
    'ssj': dict(label='搜神记', book='《搜神记》故事', unit='篇', source='原文出自维基文库（zh.wikisource.org）所收的晋代干宝《搜神记》，个别错字据同一网站所收的四库全书本改正，按通行写法转为简体字。白话译文和英文说明是Claude根据原文写的，不是出版的译本。'),
}
s = open(P, encoding='utf-8').read()
pre = 'window.BOOKS = '; assert s.startswith(pre)
body = s[len(pre):].rstrip(); assert body.endswith(';')
B = json.loads(body[:-1])
for k, m in META.items():
    B[k] = dict(m, items=json.load(open('items_' + k + '.json')))
open(P, 'w', encoding='utf-8').write(pre + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + ';' + s[len(pre) + len(body):])
print({k: len(B[k]['items']) for k in META})
