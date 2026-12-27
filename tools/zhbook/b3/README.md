# 史记故事 · 世说新语 · 千家诗 (the older girl) · 古诗 · 神话故事 (the younger girl)

Five more Chinese books, built like `../b2` (same item shape).

- `sj.py` 史记故事, 12 stories. `ss.py` 世说新语, 12 stories. `qjs.py` 千家诗, 16 poems.
- `gs.py` 古诗, 14 poems. `sh.py` 神话故事, 8 myths (山海经, 淮南子, 韩非子).

## Steps

1. `zh-books3.json` + `zh-books4.json` (merged into `zh-src.json`) hold the Wikisource pages (title, revid, text),
   fetched in the Mac's Claude browser and checked with SHA-256. The 千家诗 pages on Wikisource list titles only,
   so each poem comes from its own page.
2. `python3 make3.py` builds `items_*.json`. Markers (a, b, parts) are written in simplified characters.
   Poems are set one line per line. `fixes` / `fix` record every change to the web text.
3. `python3 put3.py` writes the books into `data/books.js`.
4. `python3 chk.py sj` / `python3 chkb.py sj '为长'` list the pinyin of tricky characters to check by eye.

## In the app

- The older girl: `L_ezhstory` now has 8 books and takes 5 a week (`rot:'zh'`, `rotN.zh = 5`); the five suggested move on each week.
- The younger girl: `L_emweekly` gets 古诗 and 神话故事; its 7 Chinese books also take 5 a week the same way.
- `tools/plan/zhbooks3.js` made those list changes.
