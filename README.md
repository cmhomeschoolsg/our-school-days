# Our School Days

Our family homeschool day planner, for both girls. Notes From Another Mother.

It runs on the iPads with no internet once it has been opened, and saves the girls' ticks to Mum's account so every iPad agrees.

## Where things are

| What | Where |
|---|---|
| The lists, poems, songs, Bible and term plans | `data/content.js` |
| The books with their full text | `data/books.js` (both girls), `data/books-y5.js` (the older girl's Year 5 books), `data/books-2027.js` (January 2027 term books) |
| Chinese characters, 作文, oral, listening, news, grammar | `data/zi.js`, `data/zuowen.js`, `data/oral.js`, `data/listen.js`, `data/news.js`, `data/grammar.js` |
| End-of-term exam questions (word for word from PNEU exam papers, matched to our chapters and Bible lessons) | `data/exams.js` |
| Maths lessons and questions | `lessons.js`, `math.js`, `number.js`, `btm.js` (Beauty & Truth lessons), `btp.js` (Beauty & Truth placement check, and the older girl's lessons: the guide's step on the left; the book page, printable sheet, board or photo on the right) |
| Beauty & Truth, locked with the family code | `data/bt/` (made by `tools/btguide/`, `tools/btplace/` and `tools/btlessons/`: extract → parse → cards → sheets (printables), isw (student work), ours (our own sheets where an outside page can't open) → lock) |
| Hall & Stevens, Lessons in Experimental and Practical Geometry (1911, out of copyright), page pictures | `img/hs/` |
| The program itself | `src/app/` (built into `app.js`) |
| Saving and syncing ticks | `sync.js` |
| Working offline | `sw.js` |
| How each book was made from its source (and the sources) | `tools/` |

## The program, in parts

`app.js` is built from the parts in `src/app/`, joined in file-name order:

| Part | What it does |
|---|---|
| 01-core | saved state, Undo after each tap, the school calendar, the girls' daily and weekly lists |
| 02-sheets | the page that opens when a job is tapped; ‹ Back to the page it was opened from (a pile of pages, also the iPad's swipe from the left edge and a phone's back button) |
| 02b-read-aloud | 🔊 read to me on the younger girl's pages: the iPad's own voice, Chinese and English, tap any words to hear them |
| 02c-bookmark | 🔖 on every page (tap where you stopped, tap again to take it away, goes back to it) and the tick lists for subjects that go in order (tick, untick, done up to here, go) |
| 02e-pinyin | 拼音 over every Chinese instruction, question, button and heading, added by itself when a page opens; `data-nopy` on any part keeps it bare |
| 03-bible-smyth | Bible readings, Smyth's references, place markers |
| 04-copywork-dictation | copywork and prepared dictation |
| 05-narration-recordings | narrations and recordings kept over time |
| 06-lesson-sheets-videos-stretch | handicrafts, Book of Centuries, videos, stretches, readings |
| 07-pins-sync | PINs and the link to syncing |
| 08-whole-books | reading the books in the app, read-aloud |
| 09-english-chinese | grammar, 作文, oral, listening, comprehension |
| 09b-listen-q | 听力: the real papers' questions typed under each recording, tap an answer, 交卷 for the mark; locked with the family code (`tools/listen/lock.py`) |
| 10-my-books | books Mum adds herself |
| 11-news-scripture | 时事 and Scripture memory |
| 11b-esv | the ESV for memory verses and the Bible pieces in recitation: fetched on each iPad from Crossway's free ESV API with Mum's own key (Grown-ups › ESV, never in this code), at most 450 verses kept on an iPad, the KJV when offline or with no key |
| 12-loops-settings | loops and settings |
| 13-reading-lessons | The younger girl's reading lessons |
| 14-shizi | 识字: characters, strokes, flash cards |
| 15-number | The younger girl's number lessons; the weekly "Maths topic" (MOE topics Beauty & Truth leaves out or teaches late) |
| 16-maths-trainer | facts, daily practice, PSLE heuristics |
| 16b-long-division | The older girl's four long-division lessons (dividing by two- and three-digit numbers) she does on her own, Beauty & Truth's method (estimate, table of the divisor, Divide-Multiply-Subtract-Compare-Bring down): a worked example a step at a time, sums worked on paper with only the answer typed, one hint each, answers for Mum behind her PIN; a review of three sums every 4th week after |
| 17-btm-book | the maths book: weeks, lessons, record and report |
| 17b-work-exams | Their work (Mum looks over, notes, ⭐), the report with its appendix, end-of-term exams |
| 18-events-actions | what every button does |

The parts share one set of variables, so they only work joined together.

## Names and search engines

This code is public, so the girls' names are not written in it. In text and comments, write "the older girl" and "the younger girl". In `src/app/`, use `NM.emma` and `NM.emily` where the screen should show a name; in `data/content.js`, use `{emma}` and `{emily}`. The small-letter ids `emma` and `emily` must stay exactly as they are: every saved tick is stored under them, and changing them would lose the girls' progress.

`index.html` and `malay.html` carry a `robots` line asking search engines and AI crawlers not to list or copy the page. It is a request, not a lock. (A `robots.txt` in this folder would do nothing: crawlers only read the one at the top of the web address.)

## Making a change

1. Edit the part in `src/app/` (or the data file).
2. `node tools/build-app.js` to rebuild `app.js`. It also changes the `CACHE` name in `sw.js` whenever anything the iPads save has changed, so they fetch the new version.
3. `python3 tools/check/check.py` opens every screen for both girls and Mum and reports any error.
   `python3 tools/check/check.py --deep` also presses the buttons inside each screen (about 3 minutes).

GitHub runs the same check by itself on every change (see `.github/workflows/check.yml`); a red cross on a change means a screen broke or step 2 was missed. To run the slower `--deep` check there, open Actions, pick "Check every screen" and press "Run workflow" with deep ticked.
