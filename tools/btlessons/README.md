
## Year 1 (the younger girl)

Year 1 is laid out differently: the guide's pace gives five days a week, review days are worksheets, and most lessons end
with two columns of problems (an equation over a word problem). `parse.py` reads these when the year is 1, and
`build1.py` puts the days in the order of the pace, adds a day page for each practice, shopping, review or catch-up day,
and maps the younger girl's ticks from the earlier Year 1 screen (btm.js) to the new lesson codes.

```
python3 extract.py AR.Y1.Bundle-Guide-2026.pdf y1_guide.json gd1y png
python3 parse.py y1_guide.json 1 y1.json
python3 cards.py y1.json ar1.json
python3 build1.py ar1.json old_guide.json ar1_final.json notes1_private.json ovr1_private.json
python3 sheets.py 1 png pr=… key=… ca=… rf=…
python3 fixpics.py ar1_final.json ar1
python3 lock.py ar1_final.json ar1 png sheets1_all.json links1.json
```

`notes1_private.json` holds the think-again prompts and the spoken versions of the teacher notes; `ovr1_private.json`
holds the three coin tables set out again from the page. Both quote the bought guide, so they are kept on Mum's Mac
(Our School Days private), not here.

## Pictures in the right place (8 Dec 2026)

Before `lock.py`, always run `python3 fixpics.py <lessons.json> <ig1|ar5|ar1>`. `extract.py` can put a picture from the
guide on the wrong step when the guide's PDF reuses one picture object (the geometry guide's "line AB" came out as a
picture of line CD). `fixpics.py` lists every move, each checked against the guide's page, and types small line symbols
(↔{AB}) instead of using pictures of them.
