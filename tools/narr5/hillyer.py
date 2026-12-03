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
# picture captions: the hOCR file gives each printed line's letter height; captions are set in smaller type
# than the text (about 35-42 against 56-58), so lines in small type are taken out
if len(sys.argv) > 3:
    import statistics, collections
    HL = [json.loads(x) for x in open(sys.argv[3])]
    bypg = collections.defaultdict(list)
    for x in HL: bypg[x['pg']].append(x)
    caps = collections.Counter()
    for pg, ls in bypg.items():
        big = [x['xs'] for x in ls if len(x['w']) >= 6]
        if not big: continue
        body_size = statistics.median(big)
        for x in ls:
            if x['xs'] < min(0.8 * body_size, 47): caps[' '.join(w[0] for w in x['w']).strip()] += 1
    keep = []
    for l in L:
        t = re.sub(r'\s+', ' ', l).strip()
        if t and caps.get(t, 0) > 0 and not re.fullmatch(r'[A-Z’“” .\-\d]+', t):   # running heads are dealt with later
            caps[t] -= 1; continue
        keep.append(l)
    print('caption lines taken out:', len(L) - len(keep), file=sys.stderr)
    L = keep
intro = next((i for i, l in enumerate(L) if l.strip() == 'INTRODUCTION'), None)
if intro is None:      # the heading is in small type and was left out; the Introduction opens "This book is for the child who"
    intro = next(i for i, l in enumerate(L) if re.search(r'book is for the child who', l)) - 1
je = max(i for i, l in enumerate(L) if l.strip().startswith('Journey’s End'))
end = next(i for i, l in enumerate(L) if i > je and (l.strip() in ('PRONOUNCING INDEX', 'INDEX') or re.match(r'^(Aar|Abyssinia|Adriatic)\b', l.strip())))
while end > je and not re.search(r'PRONOUNC|INDEX', L[end]) and any(re.match(r'^A[a-z]+.*\d+$', L[k].strip()) for k in range(end - 20, end)): end -= 1
def numabove(i):
    for k in range(i - 1, max(0, i - 5), -1):
        if L[k].strip(): return len(L[k].strip()) <= 3
    return False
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
        h = next(i for i in range(pos + 1, end) if norm(L[i]).startswith(key) and (n == 5 or not re.search(r'\d', L[i])) and L[i].strip() and (not L[i].strip().isupper() or numabove(i))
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
chapters, dropped = build(body, ['Introduction (for grown-ups)'] + ['%d. %s' % (n, t) for n, t in enumerate(TITLES, 1)], wordfix=WF, names=True, notes=False)
# ---- scanning slips put right. Passages where a picture's caption ran into the text, or a line was lost,
# were read off the page pictures (archive.org childsgeographyo0000vmhi_i7n2).
FIXES = [
 ('for Coloshuge. It was', 'for Colossus means huge. It was'),
 ('a sailor’s HTB right', 'a sailor’s hornpipe right'),
 ('you can they dance with castanets SECC from the car window', 'you can see from the car window'),
 ('in the Gomorrah, were by the in wie, aueyeh te ‘er Dead Sea.', 'in the World, Sodom and Gomorrah, were by the Dead Sea.'),
 ('jump overboard from long Many pearl-divers lose their _ lives', 'jump overboard from small boatses.” Many pearl-divers lose their lives'),
 ('heavy I stones', 'heavy stones'),
 ('This pagoda is gon Pagoda. It looks like a giant ice-cream down and is nearly high as the Washingington Monument.',
  'This pagoda is called the Schwe Dagon Pagoda. It looks like a giant ice-cream cone turned upside down and is nearly as high as the Washington Monument.'),
 ('the more beautiful she was GenTLeman supposed to be. “ee*) When girls grew up they were walk, and could not run at all',
  'the more beautiful she was supposed to be. When girls grew up they were hardly able to walk, and could not run at all'),
 ('bandaged __ tight', 'bandaged tight'), ('a_ girl’s', 'a girl’s'),
 ("sometimes as we do, but He wouldn't think of using Often they use a bird to father and grandfather never Catch their fish for them bird ecalled a cormorant.",
  'sometimes as we do, but often they use a bird to catch their fish for them—a bird called a cormorant.'),
 ('countries along the he wrote ‘““Home, “There is an Arab bandit,” said Sweet Home.”', 'countries along the Mediterranean. I don’t wonder that he wrote “Home, Sweet Home.”'),
 ('great |f changes. They have |f built', 'great changes. They have built'), ('They |! have put', 'They have put'), ('built a JENNI and golf club', 'built a tennis and golf club'),
 ('one stroke at 4:30, two at 5, and than eight strokes', 'one stroke at 4:30, two at 5, and so on—never more than eight strokes'),
 ('soa woman now owns it—the They Queen.', 'so a woman now owns it—the Queen.'),
 ('the Episco- CATHEDRAL pal Church is called the Church of England. spire in England Two', 'the Episcopal Church is called the Church of England. Two'),
 ('When the _ kings of Scotland were crowned they used large stone for aseat.', 'When the kings of Scotland were crowned they used a large stone for a seat.'),
 ("Tomb of the Un- ' known Soldier", 'Tomb of the Unknown Soldier'), ('called the\\ Tomb', 'called the Tomb'),
 ('so much ponchos like the United States', 'so much like the United States'),
 ('In this Mack pocaiea Rie yoneleeed e square there are', 'In this square there are'),
 ('They are™ “&"P3¥ the stiff hairs', 'They are the stiff hairs'),
 ('New Y ork', 'New York'), ('E;jphesus', 'Ephesus'), ('jphesus', 'Ephesus'), ('W ueEn-I-was-a-zoy', 'When-I-was-a-boy'),
 ('a yed sun', 'a red sun'), ('twm-tums', 'tom-toms'), ('J anuary', 'January'), ('“J apan”', '“Japan”'),
 ('Beuzs and Battle-fields', 'Bells and Battle-fields'),
 ('Homer Work, NOTES, Map Strupiss, Suggestions to Teachers, Heurs, Directions, Questions, RE- LESSONS, Picture Struptrss, etc.',
  'Home Work, NOTES, Map Studies, Suggestions to Teachers, Helps, Directions, Questions, Reviews, Problems, Exercises, Recitations, LESSONS, Picture Studies, etc.'),
 ('ornamental than our lannese think', 'ornamental than our lanterns, and the Japanese think'),
 ('out of two \\#/| commonplace things right at Ne eanots: hand', 'out of two commonplace things right at hand'),
 ('coryp ner', 'corner'), ('stone mines BHE LEANING BOweR which are cut', 'stone mines, called quarries, from which are cut'),
 ('Columbus blah. was trying to reach by go- CALCUEWA ing the other way', 'Columbus was trying to reach by going the other way'),
 ('EUROPA +o People', 'People'), ('on other i| 4 it islands', 'on other islands'), ('At- Jantic', 'Atlantic'), ('Kobh-inoor', 'Koh-i-noor'),
 ('Epis copalians', 'Episcopalians'), ('Pearl]?', 'Pearl?'), ('on warm. moonlight snights sing', 'on warm moonlight nights sing'),
 ('I saw;\\ strange', 'I saw strange'), ('H{AvE', 'Have'), ('sounded “‘ismus.”', 'sounded “ismus.”'), ('children had beer playing', 'children had been playing'),
 # Tale 59 opens with lines printed downwards, Chinese fashion, which the scan could not read; read off the page picture
 ('we do. Their first name comes after their last', 'Cups and saucers, plates and platters we call “china” because they were first made in China. But China doesn’t call itself “China.” It calls itself “The Flowery Land,” which is much prettier but not very true. China is on the opposite side of the World from us and its people do many things opposite from the way we do. Their first name comes after their last'),
 ('are two names printed in large letters across my map', 'N-A-M-E-R-I-C-A and S-A-M-E-R-I-C-A are two names printed in large letters across my map'), ('[I will', 'I will'), ('drinix its', 'drink its'),
]
WORDFIX = {'Atlantie': 'Atlantic', 'Ancther': 'Another', 'Anp': 'And', 'Birps': 'Birds', 'Herz': 'Here', 'Ffowever': 'However', 'Hfall': 'Hall',
 'Ilittle': 'little', 'Ingland': 'England', 'Itasea': 'Itasca', 'Ltalian': 'Italian', 'Lowa': 'Iowa', 'Missourl': 'Missouri', 'Mosr': 'Most',
 'Seandinavian': 'Scandinavian', 'Tguanas': 'Iguanas', 'Gulanas': 'Guianas', 'Hiralda': 'Giralda', 'Oid': 'Old', 'orape': 'grape', 'persom': 'person',
 'propucts': 'products', 'rmging': 'ringing', 'roeck': 'rock', 'schoo': 'school', 'supposg': 'suppose', 'tey': 'they', 'thuiuderbolts': 'thunderbolts',
 'tuo': 'two', 'wnder': 'under', 'wnhealthful': 'unhealthful', 'xnow': 'know', 'yeaxs': 'years', 'mmense': 'immense', 'mowth': 'mouth',
 'frimge': 'fringe', 'iand': 'and', 'hbut': 'but', 'lke': 'like', 'aii': 'all', 'Aone': 'Along', 'AXsop': 'Æsop', 'Ausop': 'Æsop', 'EKsop': 'Æsop',
 'EKuphrates': 'Euphrates', 'EKurope': 'Europe', 'FEuurope': 'Europe', 'HaAveE': 'Have', 'HiAvE': 'Have', 'TueEre': 'There', 'Wuewn': 'When',
 'Wuen': 'When', 'WueEn': 'When', 'Tuis': 'This', 'Tue': 'The', 'Jook': 'look', 'Kobh': 'Koh', 'Lilanfairpwll': 'Llanfairpwll', 'Rubdiyat': 'Rubáiyát',
 'Japaneseare': 'Japanese are', 'Theyeven': 'They even', 'Dogeand': 'Doge and', 'Popocatepetland': 'Popocatepetl and', 'churchsteeple': 'church steeple',
 'cocoanutpalm': 'cocoanut palm', 'dressedas': 'dressed as', 'mulberrytree': 'mulberry tree', 'mulberrytrees': 'mulberry trees', 'pinetreessand': 'pine trees and',
 'runon': 'run on', 'seaserpent': 'sea-serpent', 'stammeringthey': 'stammering they', 'ornamenton': 'ornament on', 'aseat': 'a seat', 'ablack': 'a black',
 'soa': 'so a', 'upa': 'up a', 'clockmidday': 'o’clock midday', 'vaporevaporating': 'vapor—evaporating', 'IT': 'I', 'Deecatur': 'Decatur', 'Dw': 'Did', 'Dip': 'Did', 'TuE': 'The', 'SoutH': 'South', 'Aut': 'All', 'Ir': 'It', 'oncE': 'once', 'TINKER': 'Tinker', 'zs': 'is', 'ean': 'can', 'ery': 'cry', 'ete': 'etc'}
from wordfreq import zipf_frequency as _zf
def _word(m):
    w = m.group(0)
    if w in WORDFIX: return WORDFIX[w]
    # E read as K at the start of a word: Kgypt, Kngland, Kmperor, Kight, Kven, Kast
    if len(w) > 2 and w[0] == 'K' and _zf(w.lower(), 'en') < 2.0 and _zf(('e' + w[1:]).lower(), 'en') >= 2.5: return 'E' + w[1:]
    return w
def mend(t):
    for a, b in FIXES: t = t.replace(a, b)
    # the first word of a tale is printed in capitals: "A MAN may", "‘You’vE heard", "T suppose"
    t = re.sub(r'^A (MAN|LAND|PILE)\b', lambda m: 'A ' + m.group(1).lower(), t)
    t = re.sub(r'^‘You’vE\b', 'You’ve', t); t = re.sub(r'^T suppose', 'I suppose', t); t = re.sub(r'^Nor so many', 'Not so many', t)
    t = re.sub(r"[A-Za-z]+", _word, t)
    t = re.sub(r'(?<=\s)[_|\\¥={}#/\[\]]+(?=\s)|(?<=\w)_(?=\s)|\s_(?=\w)', '', t)      # stray marks from the drawings
    t = re.sub(r'(?<=\s)[|¥={}\[\]]+(?=\w)|(?<=\w)[|¥{}\]]+(?=[\s,.?])', '', t)
    t = t.replace(' es = salt?', ' salt?').replace('which }/f the', 'which the')
    t = re.sub(r'  +', ' ', t)
    return t
used = set()
for c in chapters:
    for b in c['blocks']:
        for k in ('p', 'verse'):
            if k in b:
                for a, _ in FIXES:
                    if a in b[k]: used.add(a)
                b[k] = mend(b[k])
miss = [a for a, _ in FIXES if a not in used]
if miss: print('FIX NOT USED:', miss, file=sys.stderr)
json.dump(chapters, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
json.dump(dropped, open(sys.argv[2] + '.dropped.json', 'w'), ensure_ascii=False, indent=0)
for c in chapters: print(c['title'], len(c['blocks']), sum(len((b.get('p') or b.get('verse') or '').split()) for b in c['blocks']))
