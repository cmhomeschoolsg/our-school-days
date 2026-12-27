"""Build the older girl's Year 5 Term 3 narration books for the app (data/books.js entries).
Full, unabridged public-domain texts from Project Gutenberg (via the GITenberg mirrors).
Books under copyright, or not available here as text, get chapter lists only (read from her own copy)."""
import json, re, sys

SRC = '/tmp/src/'

def clean(t):
    t = t.replace('--', '—').replace('[Footnote:', '[Note:')
    t = re.sub(r'_([^_]+)_', r'\1', t)
    return t

def paras(lines):
    """Split lines into blank-line separated chunks."""
    out, cur = [], []
    for ln in lines:
        if ln.strip() == '':
            if cur: out.append(cur); cur = []
        else:
            cur.append(ln.rstrip())
    if cur: out.append(cur)
    return out

def prose_blocks(lines, drop_illus=False):
    blocks = []
    chunks = paras(lines)
    i = 0
    while i < len(chunks):
        ch = chunks[i]
        txt = ' '.join(l.strip() for l in ch)
        if drop_illus and txt.startswith('[Illustration'):
            # an illustration note may run across lines; skip it (the picture itself is not in the app)
            i += 1; continue
        if all(re.match(r'^\s{3,}\S', l) for l in ch) and len(ch) >= 1 and not (len(ch) == 1 and txt.isupper()):
            ind = min(len(l) - len(l.lstrip()) for l in ch)
            blocks.append({'verse': clean('\n'.join(l[ind:] for l in ch))})
        elif txt.startswith('--') or txt.startswith('—'):
            blocks.append({'by': clean(txt)})
        elif len(ch) <= 2 and txt.upper() == txt and re.search('[A-Z]', txt) and len(txt) < 90:
            blocks.append({'sub': clean(roman_title(txt) if txt.isupper() else txt)})
        else:
            blocks.append({'p': clean(txt)})
        i += 1
    return blocks

SMALL = {'and','of','the','a','an','in','on','to','or','at','by','for','with','from'}
def roman_title(t):
    t = t.strip().rstrip('.')
    w = re.split(r'(\s+|—)', t)
    out = []; first = True
    for x in w:
        if x.strip() in ('', '—'): out.append(x); first = first or x == '—'; continue
        lx = x.lower()
        out.append(lx if (lx in SMALL and not first) else lx[:1].upper() + lx[1:])
        first = False
    return ''.join(out).replace("'S ", "'s ")

# ---------- Bulfinch, The Age of Fable ----------
def fable():
    L = open(SRC + 'The-Age-of-Fable_4925/4925.txt', encoding='latin-1').read().split('\n')
    end = max(i for i, l in enumerate(L) if l.strip() == 'GLOSSARY')
    heads = [i for i, l in enumerate(L[:end]) if re.match(r'^CHAPTER [IVXL]+$', l.strip())]
    items = []
    for n, h in enumerate(heads):
        stop = heads[n + 1] if n + 1 < len(heads) else end
        body = L[h + 1:stop]
        # the title is the first non-blank chunk
        ch = paras(body)
        title = ' '.join(x.strip() for x in ch[0])
        k = 0; seen = 0
        while k < len(body) and seen < 1:
            if body[k].strip(): seen = 1
            k += 1
        while k < len(body) and body[k].strip(): k += 1
        blocks = prose_blocks(body[k:])
        roman = L[h].strip().split()[1]
        t = roman_title(title.replace('--', '—'))
        t = re.sub(r'\s*—\s*', '—', t).replace('Dryope-venus', 'Dryope—Venus').replace('Thisbe Cephalus', 'Thisbe—Cephalus').replace('Lotus-eaters', 'Lotus-Eaters').replace('Gray-maids', 'Gray-Maids')
        items.append({'title': 'Chapter ' + roman + ': ' + t, 'blocks': blocks})
    return {'label': 'Greek Mythology', 'book': 'The Age of Fable', 'author': 'Thomas Bulfinch', 'unit': 'chapter', 'who': 'emma',
            'source': 'The Age of Fable by Thomas Bulfinch (1855), complete and unabridged, from Project Gutenberg eBook #4925. AmblesideOnline’s Asgard to Athens reads chapters 1–14 in Year 5 and chapters 22–26 in Year 6. The book’s own notes are kept, marked [Note: …].',
            'items': items}

# ---------- Fabre, The Story-Book of Science ----------
def science():
    L = open(SRC + 'The-Story-book-of-Science_56795/56795-0.txt', encoding='utf-8').read().split('\n')
    end = next(i for i, l in enumerate(L) if 'END OF THIS PROJECT GUTENBERG' in l)
    heads = [i for i, l in enumerate(L[:end]) if re.match(r'^\s+CHAPTER [IVXL]+$', l) and i > 200]
    # footnote texts, to put back right after the paragraph that points to them
    items = []
    for n, h in enumerate(heads):
        stop = heads[n + 1] if n + 1 < len(heads) else end
        body = L[h + 1:stop]
        k = 0
        while not body[k].strip(): k += 1
        title = body[k].strip(); k += 1
        bl = prose_blocks(body[k:], drop_illus=True)
        out = []
        for b in bl:
            if b.get('p', '').startswith('Footnote'):
                b = {'p': '[Note' + b['p'][len('Footnote'):].replace(':', ']', 1)}
            if b.get('sub', '').startswith('Footnote'):
                continue
            out.append(b)
        items.append({'title': roman_title(title), 'blocks': out})
    return {'label': 'Science Guide', 'book': 'The Story-Book of Science', 'author': 'Jean-Henri Fabre', 'unit': 'chapter', 'who': 'emma',
            'source': 'The Story-Book of Science by Jean-Henri Fabre, translated by Florence Constable Bicknell (1917), complete, from Project Gutenberg eBook #56795. The pictures are not in the app.',
            'items': items}

# ---------- Shakespeare, The Merchant of Venice ----------
def merchant():
    L = open(SRC + 'The-Merchant-of-Venice_1515/1515.txt', encoding='latin-1').read().split('\n')
    start = next(i for i, l in enumerate(L) if l.startswith('ACT 1.'))
    end = next(i for i, l in enumerate(L) if l.startswith('End of Project Gutenberg'))
    # find the end of the play text: 'THE END' line
    for i in range(start, end):
        if L[i].strip() in ('THE END', 'THE END.'): end = i; break
    act = ''
    items = []; cur = None
    acts = {'1': 'I', '2': 'II', '3': 'III', '4': 'IV', 'V': 'V', '5': 'V'}
    for i in range(start, end):
        l = L[i]
        m = re.match(r'^ACT (\w+)\.', l)
        if m: act = acts.get(m.group(1), m.group(1)); continue
        m = re.match(r'^SCENE (\w+)\.\s*(.*)$', l)
        if m:
            sc = m.group(1); sc = {'I': '1', 'II': '2'}.get(sc, sc)
            cur = {'title': 'Act ' + act + ', Scene ' + sc + ' · ' + re.sub(r"\b([A-Z]{2,})('S|'s)?", lambda q: q.group(1).title() + ("'s" if q.group(2) else ''), m.group(2).strip().rstrip('.')), 'lines': []}
            items.append(cur); continue
        if cur is not None: cur['lines'].append(l)
    out = []
    for it in items:
        blocks = []
        for ch in paras(it['lines']):
            txt = '\n'.join(x.strip() for x in ch)
            if ch[0].strip().startswith('['):
                blocks.append({'dir': clean(' '.join(x.strip() for x in ch).strip('[]}').strip())})
                continue
            first = ch[0].strip()
            if re.match(r"^[A-Z][A-Za-z' ]+\.$", first) and (first[:-1].upper() == first[:-1] or first.split()[0].isupper()) and len(ch) > 1:
                rest = ch[1:]
                # stage directions inside a speech stay where they are, in brackets
                blocks.append({'sp': first[:-1].title().replace("'S", "'s"), 'lines': clean('\n'.join(x.strip() for x in rest))})
            else:
                blocks.append({'lines': clean(txt)})
        out.append({'title': it['title'], 'blocks': blocks})
    return {'label': 'Shakespeare', 'book': 'The Merchant of Venice', 'author': 'William Shakespeare', 'unit': 'scene', 'who': 'emma',
            'source': 'The Merchant of Venice by William Shakespeare, complete, from Project Gutenberg eBook #1515.',
            'items': out}

# ---------- Plutarch, Life of Poplicola (Publicola) ----------
def publicola():
    L = open(SRC + 'Plutarch-s-Lives-Volume-I_14033/14033.txt', encoding='latin-1').read().split('\n')
    a = next(i for i, l in enumerate(L) if l.strip() == 'LIFE OF POPLICOLA.')
    c = next(i for i, l in enumerate(L) if l.strip() == 'COMPARISON OF SOLON AND POPLICOLA.')
    z = next(i for i, l in enumerate(L) if i > c and re.match(r'^LIFE OF [A-Z]+\.$', l.strip()))
    def sections(lines):
        secs = []; cur = None
        for ch in paras(lines):
            t = clean(' '.join(x.strip() for x in ch))
            m = re.match(r'^([IVXL]+)\. ', t)
            if m: cur = [m.group(1), []]; secs.append(cur)
            if cur is None: continue
            cur[1].append({'p': t})
        return secs
    def group(secs, size, name):
        items = []
        for g in range(0, len(secs), size):
            grp = secs[g:g + size]
            rng = grp[0][0] + ('–' + grp[-1][0] if len(grp) > 1 else '')
            items.append({'title': name + ' · sections ' + rng, 'blocks': [b for s in grp for b in s[1]]})
        return items
    life = sections(L[a + 1:c]); comp = sections(L[c + 1:z])
    items = group(life, 2, 'Life of Publicola') + group(comp, 2, 'Comparison of Solon and Publicola')
    return {'label': 'Plutarch', 'book': 'Plutarch’s Life of Publicola', 'author': 'Plutarch', 'unit': 'reading', 'who': 'emma',
            'source': 'Plutarch’s Lives, Volume I, translated by Aubrey Stewart and George Long (1880), from Project Gutenberg eBook #14033. The whole Life (Plutarch spells it Poplicola) and the Comparison with Solon, complete, two numbered sections to a reading.',
            'items': items}

def own(label, book, author, chapters, note):
    return {'label': label, 'book': book, 'author': author, 'unit': 'chapter', 'who': 'emma', 'own': True, 'source': note,
            'items': [{'title': t, 'blocks': []} for t in chapters]}

HILLYER = ["The World Through a Spy Glass", "The World is Round, for I've Been Round It", "The Inside of the World", "The Endless Parade", "The 13 Club", "A City Built in a Swamp", "Mary's Land, Virginia's State, and Penn's Woods", "The Empire State", "Yankee Land", "Five Big Puddles", "The Father of Waters", "The Fountain of Youth", "The Covered Wagon", "Wonderland", "The 'Est, 'Est, West", "The 'Est, 'Est, West (continued)", "Next-Door Neighbors", "The War-God's Country", "So Near and Yet So Far", "Pirate Seas", "North South America", "Rubber and Coffee Land", "Silver Land and Sliver Land", "The Bridge Across the Ocean", "The Land of the Angles", "The Land of the Angles (continued)", "The Englishman's Neighbors", "Parlez-vous Français?", "Parlez-vous Français? (continued)", "The Land Below the Sea", "Castles in Spain", "Castles in Spain (continued)", "The Land in the Sky", "The Boot Top", "The Gates of Paradise and the Dome of Heaven", "The Dead and Alive City", "A Pile of Ashes a Mile High", "Wars and Fairy-Tales", "The Great Danes", "Fish, Fiords, Falls, and Forests", "Fish, Fiords, Falls, and Forests (continued)", "Where the Sun Shines All Night", "The Bear", "The Bread-Basket", "The Iron Curtain Countries", "The Land of the Gods", "The Land of the New Moon", "The Ship of the Desert", "A 'Once-Was' Country", "A Land Flowing With Milk and Honey", "The 'Exact Spots'", "The Garden of Eden", "The Land of Bedtime Stories", "The Lion and the Sun", "Opposite-Feet", "Opposite-Feet (continued)", "The White Elephant", "The Land of Devils", "Dragon Land", "Dragon Land (continued)", "Where the Thermometer Freezes Up", "A Giant Sea-Serpent", "Picture Post-Cards", "Man-Made Mountains", "Robber Lands and Desert Sands", "Afraid of the Dark", "Zoo Land", "The End of the Rainbow", "Fortune Island", "Cannibal Islands", "Journey's End"]
A2A = ['Introductory Chapter (First Part)', 'Introductory Chapter (Second Part)', 'Introductory Chapter (Third Part)', 'Earth, Man, and a Gift', 'Pandora, and the Golden Age', 'Prometheus and Deucalion', 'Apollo and Daphne', 'Pyramus and Thisbe', 'Cephalus and Procris', 'Juno and Her Rivals', 'Diana and Actaeon', 'Latona and the Rustics', 'Phaeton (First Part)', 'Phaeton (Second Part)', 'Phaeton (Third Part)', 'Midas', 'Baucis and Philemon', 'Proserpine (First Part)', 'Proserpine (Second Part)', 'Glaucus and Scylla', 'Pygmalion', 'Venus and Adonis', 'Ceyx and Halcyone (First Half)', 'Ceyx and Halcyone (Second Half)', 'Vertumnus and Pomona', 'Cupid and Psyche (First Half)', 'Cupid and Psyche (Second Half)', 'Cadmus', 'The Myrmidons', 'Three Stories of Love in Vain', 'Two Short Stories About Love', 'Minerva and Arachne', 'The Sad Story of Niobe', 'Special Lesson: Statues of the Gods']
MILLS = ["The Land of Egypt", "Earliest Egypt", "Egyptian Buildings", "Egyptian Books and Writing", "Life in Town and Country", "Children in Ancient Egypt", "The Pharaoh", "The Egyptian Gods and Heaven", "The Land of Mesopotamia", "The Story of Assyria", "Cuneiform Writing", "The Story of Babylonia", "Life in Ancient Babylon", "The Gods of Ancient Babylon", "The Land of Palestine", "The Bible", "The Patriarchs", "Moses and the Exodus from Egypt", "The Making of the Hebrew Nation", "The United Kingdom of Israel", "The Divided Kingdom", "The Hebrew Prophets", "From the Captivity to the Destruction of Jerusalem", "The Land of the Hittites", "The Hittite People and Their Cities", "The Hittites and Their Neighbors", "The People of Ancient Persia", "The Story of the Behistun Rock", "The Story of Cyrus", "The Great Kings of Persia", "The Land and People of Phoenicia", "Phoenician Cities and Industries", "Phoenician Sailors and Traders", "Phoenician Colonies", "What We Owe to Phoenicia"]
BUCKLEY = ["The Shepherd's Purse", "The Work Done by Leaves", "The Story of a Turnip", "How a Seed Grows", "Making New Seeds", "How Insects Help", "Seed-Boxes Which We Eat as Vegetables", "The Cabbage Plant", "How Plants Defend Themselves", "Wild Flowers and Garden Flowers", "The Rose Family and its Fruits", "The Dead-Nettle and the Pea-Flower", "Climbing Plants", "How Plants Store Food", "Underground Vegetables", "How Seeds Travel"]

def _log(*a): print(*a, file=sys.stderr)

def a2a_lessons():
    F = fable()

    def norm(t): return re.sub(r'[^a-z ]', '', re.sub(r'\s+', ' ', t.replace('—', ' ').lower()))
    STARTS = [(1,"The religions of ancient Greece and Rome are"),(2,"The Dawn, the Sun, and the Moon were"),(3,"Jupiter was king of gods and men"),
     (4,"Before earth and sea and heaven were created"),(5,"Woman was not yet made"),(6,"Jupiter, seeing this state of things, burned with"),
     (7,"The slime with which the earth was covered"),(8,"Pyramus was the handsomest youth"),(9,"Cephalus was a beautiful youth"),
     (10,"Juno one day perceived it suddenly grow dark"),(11,"Thus in two instances we have seen Juno's"),(12,"Some thought the goddess"),
     (13,"Phaeton was the son of Apollo"),(14,"So, having resisted as long as he could"),(15,"The clouds begin to smoke"),
     (16,"Bacchus, on a certain occasion, found his old schoolmaster"),(17,"On a certain hill in Phrygia stands"),
     (18,"When Jupiter and his brothers had defeated the"),(19,"Ceres continued her search for her daughter"),(20,"Glaucus was a fisherman"),
     (21,"Pygmalion saw so much to blame in women"),(22,"Venus, playing one day with her boy Cupid"),(23,"Ceyx was king of Thessaly"),
     (24,"The goddess, at length, could not bear"),(25,"The Hamadryads were Wood-nymphs"),(26,"A certain king and queen had three daughters"),
     (27,"Psyche resisted these persuasions"),(28,"Jupiter, under the disguise of a bull"),(29,"The Myrmidons were the soldiers of Achilles"),
     (30,"Minos, king of Crete, made war upon Megara"),(31,"Clytie was a water-nymph"),(32,"Minerva, the goddess of wisdom, was the daughter"),
     (33,"The fate of Arachne was noised abroad")]
    # flatten chapters I-XIV, remembering where each block came from
    flat = []
    for ci, it in enumerate(F['items'][:14]):
        for b in it['blocks']: flat.append(b)
    pos = {}
    for n, s in STARTS:
        key = norm(s)
        hits = [i for i, b in enumerate(flat) if norm(b.get('p') or b.get('verse') or b.get('sub') or '').find(key) >= 0]
        if not hits: _log('MISSING', n, s); continue
        i = hits[0]; t = flat[i].get('p') or ''
        k = norm(t).find(key)
        if k > 0:  # the lesson starts inside this paragraph: split it at that sentence
            raw = t; words = s.split()[0]
            j = raw.find(s[:15]) if raw.find(s[:15]) >= 0 else None
            _log('SPLIT inside paragraph', n, repr(raw[:80]), j)
            if j is not None:
                flat[i:i+1] = [{'p': raw[:j].strip()}, {'p': raw[j:].strip()}]; i += 1
                for kk in pos: 
                    if pos[kk] >= i: pos[kk] += 1
        pos[n] = i
    order = sorted(pos.items(), key=lambda x: x[1])
    assert [n for n, _ in order] == sorted(pos), order
    lessons = []
    for idx, (n, i) in enumerate(order):
        j = order[idx + 1][1] if idx + 1 < len(order) else len(flat)
        bl = flat[i:j]
        # a sub-heading that opens the next lesson belongs to the next lesson
        while bl and 'sub' in bl[-1] and idx + 1 < len(order): bl = bl[:-1]; 
        lessons.append({'title': 'Lesson %d: %s' % (n, A2A[n - 1]), 'blocks': bl})
    # move trailing sub headings: if next lesson's start was preceded by a sub, prepend it
    for idx in range(1, len(lessons)):
        i = order[idx][1]
        if i > 0 and 'sub' in flat[i - 1] and flat[i - 1] not in lessons[idx]['blocks']:
            lessons[idx]['blocks'].insert(0, flat[i - 1])
    # Lesson 34: the section on statues in chapter XXXV, whole
    ch35 = next(it for it in F['items'] if it['title'].startswith('Chapter XXXV:'))
    bl = ch35['blocks']; a = next(i for i, b in enumerate(bl) if norm(b.get('p', '')).startswith(norm('To adequately represent')))
    z = next(i for i, b in enumerate(bl) if i > a and b.get('sub') == 'The Poets of Mythology')
    _log('statues section', a, z, [b.get('sub') for b in bl if 'sub' in b])
    lessons.append({'title': 'Lesson 34: ' + A2A[33], 'blocks': ([bl[a - 1]] if a and 'sub' in bl[a - 1] else []) + bl[a:z]})
    tot = sum(len(it['blocks']) for it in F['items'][:14]); used = sum(len(l['blocks']) for l in lessons[:33])
    _log('blocks in ch I-XIV', tot, 'used', used, '(+ split paragraphs)')
    for l in lessons: _log(l['title'], len(l['blocks']), '|', (l['blocks'][0].get('p') or l['blocks'][0].get('sub') or l['blocks'][0].get('verse'))[:50])

    # Leave out only what Asgard to Athens leaves out for content (its "[omission for content]" notes);
    # passages it shortens only for length stay in full.
    def txt(b): return b.get('p') or b.get('verse') or b.get('sub') or ''
    def setx(b, t):
        k = 'p' if 'p' in b else 'verse' if 'verse' in b else 'sub'; b[k] = t
    def cut(n, after, before=None, before_sub=None):
        bl = lessons[n - 1]['blocks']
        i = next(k for k, b in enumerate(bl) if after in txt(b))
        t = txt(bl[i]); a = t.index(after) + len(after)
        if before_sub:
            j = next(k for k, b in enumerate(bl) if k > i and b.get('sub') == before_sub); tail = bl[j:]
        elif before and before in t[a:]:
            r = t[t.index(before, a):]; tb = dict(bl[i]); setx(tb, r[:1].upper() + r[1:]); tail = [tb] + bl[i + 1:]
        elif before:
            j = next(k for k, b in enumerate(bl) if k > i and before in txt(b))
            tb = dict(bl[j]); tt = txt(tb); setx(tb, tt[tt.index(before):]); tail = [tb] + bl[j + 1:]
        else:
            tail = []
        head = dict(bl[i]); setx(head, t[:a])
        lessons[n - 1]['blocks'] = bl[:i] + [head, {'dir': 'A part is left out here'}] + tail
        _log('cut', n, after[-30:], '->', (before or before_sub or 'end'))
    cut(15, 'He dashed forward he knew not whither.', 'the Libyan desert was dried up')
    cut(20, 'terror to mariners.')
    cut(21, 'received its name.')
    cut(22, 'prodigious strength!', 'Having given him this warning')
    bl = lessons[21]['blocks']; h = next(k for k, b in enumerate(bl) if b.get('sub') == 'Apollo and Hyacinthus')
    lessons[21]['blocks'] = bl[:h] + [{'dir': 'A part is left out here'}]
    cut(24, 'to his grandchildren.', 'Milton')
    cut(25, 'feast your eyes on the spectacle.', 'The mournful funeral passed')
    cut(33, 'made her breathe again.')
    cut(34, 'The air around with beauty;', before_sub='The Apollo Belvedere')
    return lessons

books = {
    'a2aE': {'label': 'Greek Mythology', 'book': 'Asgard to Athens · Year Five: The Age of Fable', 'author': 'Thomas Bulfinch', 'unit': 'lesson', 'who': 'emma',
             'source': 'Bulfinch’s own words, complete and unabridged (The Age of Fable, 1855, Project Gutenberg eBook #4925), divided into the 34 Year Five lessons of AmblesideOnline’s Asgard to Athens. Passages Asgard to Athens leaves out for content are left out here too, marked [A part is left out here]; passages it shortens only for length are here in full. AmblesideOnline’s own introductions and questions are not included.',
             'items': a2a_lessons()},
    'millsE': {'label': 'Ancient History', 'book': 'The Book of the Ancient World', 'author': 'Dorothy Mills', 'unit': 'chapter', 'who': 'emma',
               'source': 'The Book of the Ancient World for Younger Readers by Dorothy Mills (G. P. Putnam’s Sons, 1923, second edition), complete. Text from the Internet Archive scan (University of Victoria Libraries, item “ancientworld”), with the scanning mistakes put right. The pictures and maps are not in the app.',
               'items': json.load(open(__import__('os').path.join(__import__('os').path.dirname(__file__), 'mills.json')))},
    'sciE': science(),
    'merchantE': merchant(),
    'publicolaE': publicola(),
    'hillyerE': {'label': 'Geography', 'book': 'A Child’s Geography of the World', 'author': 'V. M. Hillyer', 'unit': 'tale', 'who': 'emma',
                 'source': 'A Child’s Geography of the World by V. M. Hillyer (The Century Co., copyright 1929; the scan is of the eighth printing), complete: the Introduction and all 71 tales. Text from the Internet Archive scan (item “childsgeographyo0000vmhi_i7n2”). The pictures and their captions are not in the app; where a caption had run into the text, or a line was lost, the page pictures were read to put it right. After each tale, find the places on the map.',
                 'items': json.load(open(__import__('os').path.join(__import__('os').path.dirname(__file__), 'hillyer.json')))},
    'buckleyE': {'label': 'Nature Lore', 'book': 'Plant Life in Field and Garden', 'author': 'Arabella B. Buckley', 'unit': 'lesson', 'who': 'emma',
                 'source': 'Plant Life in Field and Garden by Arabella B. Buckley (Eyes and No Eyes, Book III; Cassell & Company), complete. Text from the Internet Archive scan (item “plantlifeinfield0000arab”), with the scanning mistakes put right against the page pictures. The coloured pictures and their labels are not in the app.',
                 'items': json.load(open(__import__('os').path.join(__import__('os').path.dirname(__file__), 'buckley.json')))},
    'sejarahE': {'label': 'Singapore History', 'book': 'Malay Annals (Sejarah Melayu · The Genealogy of Kings)', 'author': 'Tun Seri Lanang, translated by John Leyden', 'unit': 'reading', 'who': 'emma',
                 'source': 'Malay Annals, translated from the Malay language by the late Dr. John Leyden, with an introduction by Sir Thomas Stamford Raffles (London, 1821), complete. Text from the Internet Archive scans of the 1821 book, checked word by word against four different scans to put the scanning mistakes right. Leyden spells the Malay names in the old British way (Malaca for Melaka, Singhapura for Singapura). The book’s long stories are split into readings of about 1,500 words. Pick where you are and tick as you go.',
                 'items': json.load(open(__import__('os').path.join(__import__('os').path.dirname(__file__), 'leyden.json')))},
    'epsteinE': own('Science Special Study', 'The First Book of Electricity', 'Sam and Beryl Epstein', [],
                    'Read from your own copy, with Sabbath Mood’s electricity lessons. Mark the page where you stop.'),
}
json.dump(books, open('/home/claude/build/narr5.json', 'w'), ensure_ascii=False)
for k, b in books.items():
    w = sum(len((x.get('p') or x.get('verse') or x.get('lines') or '').split()) for it in b['items'] for x in it['blocks'])
    print(k, len(b['items']), 'items', w, 'words')
    for it in b['items'][:3] + b['items'][-2:]:
        print('   ', it['title'], len(it['blocks']))
