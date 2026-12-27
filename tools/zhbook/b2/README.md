# 成语故事 · 节日故事 · 搜神记

Three more Chinese books, built the same way as 小古文 (`BOOKS.xgw`), with the same item shape:
title, py, src, ctx, orig, bai, notes, norm, fix, page, revid, en.

- `cy.py`: 成语故事, 21 stories (孟子, 战国策, 左传, 史记, 说苑, 后汉书, 三国志, 世说新语, 历代名画记). Shortest first.
- `jr.py`: 节日故事, 10 stories in the order of the year (春节, 寒食/清明, 端午, 七夕, 中秋, 重阳).
- `ssj.py`: 《搜神记》, 12 stories. Shortest first.

## Steps

1. `zh-books2.json` holds the exact passages from zh.wikisource.org (page title, revid, text). They were
   fetched in the Mac's Claude browser and checked byte for byte with SHA-256 before use.
2. `python3 make.py` builds `items_cy.json`, `items_jr.json`, `items_ssj.json`.
   It reuses `clean()` from `../ex.py` and the pinyin helpers in `../py.py` and `../ov.py`.
   It stops with a list if a note word or a pinyin fix does not match the text.
3. `python3 put.py` writes the three books into `data/books.js`.

## Wiring in the app

- `app.js`: `cy`, `jr`, `ssj` get a copy for the older girl (`cyE`, `jrE`, `ssjE`) and are marked as Chinese books.
- `data/content.js`: The younger girl hears them in her Weekly with Mom loop (`lw_cy`, `lw_jr`, `lw_ssj`).
  The older girl has one daily row, `e_zhstory`, that picks one story a day from the new loop `L_ezhstory`.
