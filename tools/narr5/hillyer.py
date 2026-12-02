"""Hillyer, A Child's Geography of the World (1929 first edition), from the Internet Archive scan
(item childsgeographyo0000vmhi_i7n2). Usage: python3 hillyer.py hillyer_djvu.txt out.json"""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ocrbook import build

TITLES = ["The World Through a Spy-Glass", "The World Is Round, for I’ve Been Round It", "The Inside of the World", "The Endless Parade", "The “13” Club",
 "A City Built in a Swamp", "Mary’s Land, Virginia’s State, and Penn’s Woods", "The Empire State", "Yankee Land", "Five Big Puddles", "The Father of Waters",
 "The Fountain of Youth", "The Covered Wagon", "Wonderland", "The ’Est, ’Est West", "The ’Est, ’Est West (continued)", "Next-Door Neighbors", "The War-God’s Country",
 "So Near and Yet So Far", "Pirate Seas", "North South America", "Rubber and Coffee Land", "Silver Land and Sliver Land", "The Bridge Across the Ocean",
 "The Land of the Angles", "The Land of the Angles (continued)", "The Land of the Angles (continued)", "Parlez-vous Français?", "Parlez-vous Français? (continued)",
 "The Land Below the Sea", "Castles in Spain", "Castles in Spain (continued)", "The Land in the Sky", "The Boot Top", "The Gates of Paradise and the Dome of Heaven",
 "The Dead and Alive City", "A Pile of Ashes a Mile High", "“Made in Germany”", "The Great Danes", "Fish, Fiords, Falls, and Forests", "Fish, Fiords, Falls, and Forests (continued)",
 "Where the Sun Shines All Night", "The Bear", "The Bread-Basket", "The “ia” Countries", "The Land of the Gods", "The Land of the New Moon", "The Ship of the Desert",
 "A “Once-Was” Country", "A Land Flowing with Milk and Honey", "The “Exact Spots”", "The Garden of Eden", "The Land of Bedtime Stories", "The Lion and the Sun",
 "Opposite-Feet", "Opposite-Feet (continued)", "The White Elephant", "The Land of Devils", "Dragon Land", "Dragon Land (continued)", "Where the Thermometer Freezes Up",
 "A Giant Sea-Serpent", "Picture Post-Cards", "Man-Made Mountains", "Robber Lands and Desert Sands", "Afraid of the Dark", "Zoo Land", "The End of the Rainbow",
 "Fortune Island", "Cannibal Islands", "Journey’s End"]

def norm(t): return re.sub(r'[^a-z]', '', t.lower().replace('continued', ''))

L = open(sys.argv[1], encoding='utf-8').read().replace('\r', '').split('\n')
intro = next(i for i, l in enumerate(L) if l.strip() == 'INTRODUCTION')
je = max(i for i, l in enumerate(L) if l.strip().startswith('Journey’s End'))
end = next(i for i, l in enumerate(L) if i > je and (l.strip() in ('PRONOUNCING INDEX', 'INDEX') or re.match(r'^(Aar|Abyssinia|Adriatic)\b', l.strip())))
while end > je and not re.search(r'PRONOUNC|INDEX', L[end]) and any(re.match(r'^A[a-z]+.*\d+$', L[k].strip()) for k in range(end - 20, end)): end -= 1
pos = intro; heads = []
for n, t in enumerate(TITLES, 1):
    key = norm(t)[:14]
    if n == 59:      # the scan misreads this heading ("QRALAN LANA"); it stands under the number 59
        h = next(i for i in range(pos + 1, end) if L[i].strip() == '59')
        h = next(i for i in range(h + 1, end) if L[i].strip())
    else:
        cont = '(continued)' in t
        def nxt(i):
            j = i + 1
            while j < end and not L[j].strip(): j += 1
            return L[j] if j < end else ''
        h = next(i for i in range(pos + 1, end) if norm(L[i]).startswith(key) and (n == 5 or not re.search(r'\d', L[i])) and L[i].strip() and not L[i].strip().isupper()
                 and (not cont or 'continued' in L[i] or 'continued' in nxt(i)))
    # the tale's number sits a line or three above (often misread); the title may run on to a second line
    a = h
    for k in range(h - 1, h - 5, -1):
        if L[k].strip() and len(L[k].strip()) <= 4: a = k; break
        if L[k].strip(): break
    b = h + 1
    while b < end and not L[b].strip(): b += 1
    if len(norm(L[h])) < len(norm(t)) and norm(L[b]) and norm(t).endswith(norm(L[b])[-6:]): b += 1
    elif L[b].strip().startswith('(continued'): b += 1
    else: b = h + 1
    heads.append((a, b)); pos = b
body = []
k = intro
for a, b in heads:
    body += L[k:a] + ['', '', '§CHAP§', '', '']; k = b
body += L[k:end]
# the Introduction (to grown-ups) is the first reading
body = ['', '§CHAP§', ''] + body[1:]
WF = {'D1': 'Did', 'ali': 'all', 'Tuis': 'This', 'Tue': 'The'}
chapters, dropped = build(body, ['Introduction (for grown-ups)'] + ['%d. %s' % (n, t) for n, t in enumerate(TITLES, 1)], wordfix=WF)
json.dump(chapters, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
json.dump(dropped, open(sys.argv[2] + '.dropped.json', 'w'), ensure_ascii=False, indent=0)
for c in chapters: print(c['title'], len(c['blocks']), sum(len((b.get('p') or b.get('verse') or '').split()) for b in c['blocks']))
