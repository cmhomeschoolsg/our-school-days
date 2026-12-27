# 时事 · monthly news for both girls

`data/news.js` is built from the files in this folder. Edit the `.py` files, then run `python3 build.py`.

- `bank.py`: the topic bank (12 categories, from PSLE oral and composition themes).
- `guide.py`: how to answer, for the older girl, the younger girl and Mum (shown on every news page).
- `mYYYY_MM.py`: one file per month, four (or five) weeks, one story a week.
- `build.py`: adds pinyin, checks the older girl's characters against the 2015 《欢乐伙伴》 P1–P6 list, writes `data/news.js`.

In the app, the news opens from the older girl's "Weekly with Mom" loop (`news:emma`) and the younger girl's weekly loop (`news:emily`).
A week shows from its `from` date. The page opens the earliest of the last four weeks not yet marked done.

## Writing a new month (the scheduled task follows this)

1. **Find the stories.** Search the news of the past month (联合早报 free pages, 8world, xinjiapo.news, CNA, Straits Times, Mothership, NEA/MOE/MSF press releases, SCCC for festivals). Read each report itself, not just the search snippet.
2. **Pick by what an exam would most likely ask.** PSLE oral talk and composition come back to: kindness and helping, the elderly, civic-mindedness, the environment, family, friendship and school, health, safety, racial harmony and the nation, Chinese festivals, science, nature. Prefer a story about ordinary people, especially young people, that a child can have a view on and link to her own life. Avoid crime, deaths, accidents with injuries described, politics, scandals.
3. **Rotate the categories.** For each week, take the most pressing story. If its category was used last month (see `log` in data/news.js, or the previous month file), skip it and take the next best story. Never use a category twice in one month. Note the month's categories at the top of the file.
4. **Week dates.** One week per Tuesday of the month (`from` = that Tuesday). A festival story goes in the week of the festival.
5. **Write two levels from the facts in the reports only. Nothing added.**
   - The older girl (P5 standard Chinese, PSLE 2028): 200–320 characters, 3 short paragraphs, plain newspaper style: what happened, who, where, when, why it matters. Run `build.py`; every off-list character in the text must be in a word in `words` (word, pinyin, short English meaning).
   - The younger girl (P1–P2): 50–80 characters, 3 short lines, simple sentences, pinyin is added by the build.
6. **Questions.** The older girl: 4 questions: 2 CM (`'s':'cm'`: tell, picture, think about the story; feelings and reasons of the people in it) then 2 PSLE-oral style (`'s':'moe'`: her own life; her view with reasons; what she would do). The younger girl: 2 (1 cm, 1 moe). Do not reuse a question's wording from earlier months. Every question has 3 hints, from small to big: (1) the question in easier words, (2) a clue question pointing back at the story or her life, (3) a sentence start. Hints never give the answer.
7. **Sources.** List every report used, with title, site, date and link.
8. **Check.** `python3 build.py`; read the pinyin lines it prints for words with more than one reading and add fixes to `FIX` in build.py. Test the page in headless Chrome with the date set inside the new month. Bump `CACHE` in `sw.js`. Commit and push to main.
