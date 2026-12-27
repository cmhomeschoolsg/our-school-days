"""Build the January 2027 term books (data/books-2027.js).
Full, unabridged public-domain texts from Project Gutenberg, via the GITenberg mirrors on GitHub:
  The Age of Fable #4925, Understood Betsy #5347, The Little Duke #3048, The Burgess Animal Book #2441,
  Hillyer's A Child's History of the World #67149 (1924 text, 1934 printing).
Usage: python3 tools/term2027/build.py [SRC_DIR]   (downloads the texts into SRC_DIR, default /tmp/src2027)"""
import json, os, re, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = (sys.argv[1] if len(sys.argv) > 1 else '/tmp/src2027').rstrip('/') + '/'
FILES = {
    'The-Age-of-Fable_4925/4925.txt': 'The-Age-of-Fable_4925/4925.txt',
    'Understood-Betsy_5347/5347.txt': '5347.txt',
    'The-Little-Duke--Richard-the-Fearless_3048/3048.txt': '3048.txt',
    'The-Burgess-Animal-Book-for-Children_2441/2441-0.txt': '2441-0.txt',
    'A-Child-s-History-of-the-World_67149/67149-0.txt': '67149-0.txt',
}
os.makedirs(SRC + 'The-Age-of-Fable_4925', exist_ok=True)
for path, name in FILES.items():
    if not os.path.exists(SRC + name):
        urllib.request.urlretrieve('https://raw.githubusercontent.com/GITenberg/' + path.split('/')[0] + '/master/' + path.split('/')[1], SRC + name)

# Reuse the text helpers and the Age of Fable reader from the Year 5 Term 3 build.
code = open(os.path.join(HERE, '..', 'narr5', 'narr5.py'), encoding='utf-8').read()
code = code[:code.index('# ---------- Fabre')]
ns = {'__file__': os.path.join(HERE, '..', 'narr5', 'narr5.py')}
exec(code, ns)
ns['SRC'] = SRC
ns['fable'].__globals__['SRC'] = SRC
paras, prose_blocks, clean, roman_title, fable = ns['paras'], ns['prose_blocks'], ns['clean'], ns['roman_title'], ns['fable']

def words(bl):
    return sum(len((b.get('p') or b.get('verse') or '').split()) for b in bl)

def split_parts(title, blocks, most=1200):
    """Split a long chapter into near-equal parts at paragraph ends, so each reading is short. Nothing is left out."""
    n = max(1, round(words(blocks) / most + 0.25))
    if n == 1:
        return [{'title': title, 'blocks': blocks}]
    goal = words(blocks) / n
    parts, cur, w = [], [], 0
    for b in blocks:
        cur.append(b); w += words([b])
        if len(parts) < n - 1 and w >= goal * (len(parts) + 1) and 'sub' not in b:
            parts.append(cur); cur = []
    if cur: parts.append(cur)
    return [{'title': title + ' (part %d of %d)' % (i + 1, len(parts)), 'blocks': p} for i, p in enumerate(parts)]

def log(*a): print(*a, file=sys.stderr)

# ---------- The older girl: Asgard to Athens Year Six, Term 1 (Bulfinch chapters XXII–XXVI) ----------
A2A6 = [  # (AO week title, the sub-heading the reading starts at)
    ('The Rural Deities and Erisichthon', None),
    ('Gods of Water and Winds', 'The Water Deities'),
    ('Achelous and Hercules', None),
    ('Admetus and Alcestis', 'Admetus and Alcestis'),
    ('Antigone', 'Antigone'),
    ('Orpheus and Eurydice', None),
    ('Aristaeus the Bee-Keeper', 'Aristaeus, the Bee-keeper'),
    ('Who Can Tell the Strangest Story?', 'Amphion'),
    ('Arion and the Pirates', None),
    ('Ibycus: A Greek Whodunit', 'Ibycus'),
    ('Two Stories About Diana', None),
    ('Aurora, Tithonus, and Memnon', 'Aurora and Tithonus'),
]
def a2a6():
    F = fable()
    chs = [it for it in F['items'] if re.match(r'Chapter (XXII|XXIII|XXIV|XXV|XXVI):', it['title'])]
    assert len(chs) == 5, [c['title'] for c in chs]
    # each chapter's blocks, with the chapter number in front
    flat = []
    for c in chs:
        flat.append(('CH', c['title']))
        flat.extend(('B', b) for b in c['blocks'])
    subs = [b.get('sub') for k, b in flat if k == 'B' and 'sub' in b]
    log('Age of Fable sub-headings:', subs)
    starts = []; pos = 0
    for title, sub in A2A6:
        if sub is None:
            i = next(i for i in range(pos, len(flat)) if flat[i][0] == 'CH')
        else:
            i = next(i for i in range(pos, len(flat)) if flat[i][0] == 'B' and (flat[i][1].get('sub') or '').lower() == sub.lower())
        starts.append(i); pos = i + 1
    lessons = []
    for n, (title, _) in enumerate(A2A6):
        a = starts[n]; z = starts[n + 1] if n + 1 < len(starts) else len(flat)
        bl = [b for k, b in flat[a:z] if k == 'B']
        ch = [b for k, b in flat[a:z] if k == 'CH']
        lessons.append({'title': 'Year 6 · %d: %s' % (n + 1, title), 'blocks': ([{'sub': ch[0]}] if ch else []) + bl})
    total = sum(len(c['blocks']) for c in chs)
    assert sum(len([b for b in l['blocks'] if not (b.get('sub') or '').startswith('Chapter ')]) for l in lessons) == total
    # Before Year 6: chapters XV–XXI, which Year 5 (chapters I–XIV) and Year 6 (from XXII) both skip. Mum asked for them first.
    before = []
    for it in F['items']:
        m = re.match(r'Chapter (XV|XVI|XVII|XVIII|XIX|XX|XXI):', it['title'])
        if not m: continue
        bl = []
        for b in it['blocks']:
            if b.get('sub') == 'Chapter Xxix':  # "The story of Circe will be found in CHAPTER XXIX." broken over a page
                bl[-1] = dict(bl[-1], p=bl[-1]['p'].rstrip() + ' Chapter XXIX.'); continue
            bl.append(b)
        before += split_parts('Before Year 6 · ' + it['title'], bl, 1500)
    assert len([x for x in before if '(part 1 ' in x['title'] or 'part' not in x['title']]) == 7
    lessons = before + lessons
    return {'label': 'Greek Mythology', 'book': 'Asgard to Athens · The Age of Fable, chapters XV–XXVI', 'author': 'Thomas Bulfinch', 'unit': 'lesson', 'who': 'emma',
            'source': 'Bulfinch’s own words, complete and unabridged (The Age of Fable, 1855, Project Gutenberg eBook #4925): first chapters XV–XXI (between AmblesideOnline’s Year 5 and Year 6 readings, in readings of about 1,500 words), then chapters XXII–XXVI in the twelve readings of AmblesideOnline’s Year 6 Term 1 schedule. One reading a week, carried on through the year. Nothing is left out here, and AmblesideOnline’s own introductions and questions are not included.',
            'items': lessons}

# ---------- The younger girl: AO Year 2 books ----------
def chapters(fname, enc, head_re, start_after=0, titled_next=False):
    L = open(SRC + fname, encoding=enc).read().split('\n')
    end = next(i for i, l in enumerate(L) if re.search(r'\*\*\*\s*END OF TH', l))
    heads = [i for i, l in enumerate(L[:end]) if i > start_after and re.match(head_re, l.strip())]
    out = []
    for n, h in enumerate(heads):
        stop = heads[n + 1] if n + 1 < len(heads) else end
        body = L[h + 1:stop]
        roman = L[h].strip().split()[1].rstrip('.')
        rest = L[h].strip()[len('CHAPTER ' + roman):].strip()
        title = 'Chapter ' + roman
        if rest:
            title += ': ' + rest
        elif titled_next:
            k = 0
            while not body[k].strip(): k += 1
            t = body[k].strip(); body = body[k + 1:]
            title += ': ' + re.sub(r'^(\W*)(\w)', lambda m: m.group(1) + m.group(2).upper(), roman_title(t))
        bl = [b for b in prose_blocks(body, drop_illus=True) if not re.match(r'^(End of (the )?Project Gutenberg|The End$|Footnotes:$)', (b.get('p') or b.get('sub') or '').strip(), re.I)]
        out.append((title, bl))
    # the author's numbered notes ({1} ...) printed after the last chapter become a reading of their own
    t, bl = out[-1]
    k = next((i for i, b in enumerate(bl) if re.match(r'^\{1\}', b.get('p', ''))), None)
    if k is not None:
        out[-1] = (t, bl[:k])
        out.append(('The author’s notes', bl[k:]))
    return out

def emily_book(label, book, author, source, chs, most):
    items = []
    for t, bl in chs:
        items += split_parts(t, bl, most) if t != 'The author’s notes' else [{'title': t, 'blocks': bl}]
    return {'label': label, 'book': book, 'author': author, 'unit': 'reading', 'who': 'emily', 'source': source, 'items': items}

def burgess():
    L = open(SRC + '2441-0.txt', encoding='utf-8').read().split('\n')
    first = [i for i, l in enumerate(L) if re.match(r'^CHAPTER I\s', l)][1]  # the second one; the first is the contents
    return chapters('2441-0.txt', 'utf-8', r'^CHAPTER [IVXL]+\s', start_after=first - 1)

# Hillyer, A Child's History of the World (1924): Hillyer died 1931, so out of copyright in Singapore. Whole book, one story per reading.
# AmblesideOnline numbers its chapters by the later revised edition (Mum's own copy); AO's Year 2 schedule gives the 1st-edition number beside each.
AO_REVISED = {45: 47, 46: 48, 47: 49, 48: 50, 49: 51, 50: 52, 51: 53, 52: 54, 53: 56, 54: 57, 55: 58, 56: 59, 57: 60, 58: 61}
def hillyer():
    L = open(SRC + '67149-0.txt', encoding='utf-8').read().split('\n')
    start = next(i for i, l in enumerate(L) if 'This page is not for you, boys and girls' in l)
    end = next(i for i, l in enumerate(L) if re.search(r'\*\*\*\s*END OF TH', l))
    heads = [i for i in range(start, end) if re.fullmatch(r'\d{1,2}', L[i].strip()) and not L[i - 1].strip() and not L[i + 1].strip() and L[i + 2].strip()]
    assert [int(L[h]) for h in heads] == list(range(1, 80)), [L[h] for h in heads][:5]
    idx = next(i for i in range(heads[-1], end) if L[i].strip() == 'PRONOUNCING INDEX')
    def bl(lines): return [b for b in prose_blocks(lines, drop_illus=True)]
    items = [{'title': 'For grown-ups: the author’s Preface and Introduction', 'blocks': bl(L[start:heads[0]])}]
    for n, h in enumerate(heads):
        stop = heads[n + 1] if n + 1 < len(heads) else idx
        num = n + 1; title = L[h + 2].strip()
        t = 'Story %d: %s' % (num, title) + (' (chapter %d in your copy)' % AO_REVISED[num] if num in AO_REVISED else '')
        items.append({'title': t, 'blocks': bl(L[h + 3:stop])})
    items.append({'title': 'Pronouncing index', 'blocks': bl(L[idx + 1:end])})
    src = ('A Child’s History of the World by V. M. Hillyer (1924; this printing 1934), complete and unabridged, from Project Gutenberg eBook #67149. '
           'Hillyer died in 1931, so the book is out of copyright in Singapore. Pictures are not included. AmblesideOnline Year 2 reads it from Story 45 '
           '(chapter 47 in the revised edition); where AO gives both numbers, the title shows the chapter number in your own copy.')
    return {'label': 'World History', 'book': 'A Child’s History of the World', 'author': 'V. M. Hillyer', 'unit': 'story', 'who': 'emily', 'source': src, 'items': items}

def own(label, book, author, chapters, note, who):
    return {'label': label, 'book': book, 'author': author, 'unit': 'chapter', 'who': who, 'own': True, 'source': note,
            'items': [{'title': t, 'blocks': []} for t in chapters]}

books = {
    'a2a6E': a2a6(),
    'betsyM': emily_book('Literature', 'Understood Betsy', 'Dorothy Canfield Fisher',
        'Understood Betsy by Dorothy Canfield (1917), complete and unabridged, from Project Gutenberg eBook #5347. Long chapters are split into shorter readings; nothing is left out. AmblesideOnline Year 2 reads it over Terms 1 and 2.',
        chapters('5347.txt', 'latin-1', r'^CHAPTER [IVXL]+$', titled_next=True), 1000),
    'dukeM': emily_book('Biography', 'The Little Duke: Richard the Fearless', 'Charlotte M. Yonge',
        'The Little Duke by Charlotte M. Yonge (1854; Macmillan edition), complete and unabridged, from Project Gutenberg eBook #3048. Long chapters are split into shorter readings; nothing is left out. AmblesideOnline Year 2 reads it over Terms 1 and 2.',
        chapters('3048.txt', 'latin-1', r'^CHAPTER [IVXL]+$'), 1000),
    'hillyerHM': own('History', 'A Child’s History of the World', 'V. M. Hillyer',
        ['Chapter 47', 'Chapter 49', 'Chapter 50', 'Chapter 51', 'Chapter 52', 'Chapter 53'],
        'Read from your own copy. These are the chapters AmblesideOnline Year 2 gives for Term 1 (chapter 47, then 49 to 53). If your edition numbers its chapters differently, tell me its chapter titles and I will change the list.', 'emily'),
    'hillyer24M': hillyer(),
    'burgessM': emily_book('Nature Lore', 'The Burgess Animal Book for Children', 'Thornton W. Burgess',
        'The Burgess Animal Book for Children by Thornton W. Burgess (1920), complete and unabridged, from Project Gutenberg eBook #2441. Long chapters are split into shorter readings; nothing is left out. AmblesideOnline Year 2 reads chapters 1–15 in Term 1.',
        burgess(), 1000),
}
for k, b in books.items():
    log(k, len(b['items']), 'readings', sum(words(it['blocks']) for it in b['items']), 'words')
    for it in b['items'][:3] + b['items'][-2:]:
        log('   ', it['title'], words(it['blocks']))
out = os.path.join(HERE, '..', '..', 'data', 'books-2027.js')
open(out, 'w', encoding='utf-8').write('// January 2027 term books: The older girl’s Asgard to Athens Year 6 Term 1; the younger girl’s AO Year 2 books (built by tools/term2027/build.py)\nwindow.BOOKS = window.BOOKS || {};\nObject.assign(window.BOOKS, ' + json.dumps(books, ensure_ascii=False) + ');\n')
