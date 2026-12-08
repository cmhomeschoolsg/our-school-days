"""Pictures of what Mum lays on the table: read the guide's own set-up sentences and turn the
objects and counts they name into a scene the app can draw. Only exact counts are drawn."""
import re, json
NUM = {'a': 1, 'an': 1, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
       'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15, 'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20}
N = r'(\d{1,2}|a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)'
COIN = r'(penny|pennies|nickels?|dimes?|quarters?|half[- ]dollars?|dollar coins?|dollar bills?|one[- ]dollar bills?)'
CKEY = lambda w: 'penny' if w.startswith('penn') else 'nickel' if w.startswith('nickel') else 'dime' if w.startswith('dime') else 'quarter' if w.startswith('quarter') else 'half' if w.startswith('half') else 'bill' if 'bill' in w else 'dollar'
SETUP = re.compile(r"\b(lay|lays|place|put|hand|give|show|hold up|set out|set|line up|arrange|here is|here are|here’s|here's|take out|grab|you have|i have|i’ve got|i've got|now i have|now you have|start with|starting with)\b", re.I)
def num(w): return int(w) if w.isdigit() else NUM.get(w.lower())

def coin_groups(s):
    """'Lay a quarter next to the two dimes and nickel on the right' -> [[quarter 1], [dime 2, nickel 1]]"""
    segs = re.split(r'\s+(?:next to|beside|to the (?:left|right) of)\s+', s, flags=re.I)
    groups = []
    for seg in segs:
        g = []
        for m in re.finditer(r'(?:\b' + N + r'\s+(?:more\s+|new\s+|shiny\s+)?)?' + COIN + r'\b', seg, re.I):
            n = num(m.group(1)) if m.group(1) else None
            w = m.group(2).lower()
            plural = w.endswith('s') and not w.endswith('ss') or w == 'pennies'
            if n is None:
                prev = seg[:m.start()].rstrip().lower()
                if not plural and (re.search(r'(\band|\bthe|,)$', prev) or not prev.strip()): n = 1   # "the two dimes and nickel"
                else: continue
            g.append([CKEY(w), n])
        if g: groups.append(g)
    return groups

def arrangement(s):
    if re.search(r'triang', s, re.I): return 'tri'
    if re.search(r'vertical', s, re.I): return 'col'
    if re.search(r'square arrangement|in a square', s, re.I): return 'sq'
    return 'row'

def scenes_for(text, spoken=False):
    out = []
    for sent in re.split(r'(?<=[.!?])\s+', text):
        if not SETUP.search(sent): continue
        # words to the child asking her to lay things out: that is her job, so no picture of it
        if spoken and re.search(r"\b(show me|grab|start with|starting with|beginning with|lay (them )?down|lay out|count out|hand me|arrange|you will start)\b", sent, re.I): continue
        if re.match(r'\s*(Today:|The guide plans|Rounding lesson)', sent) or re.search(r"\b(if|at a time|every|each|instead|would|could|pretend|imagine|suppose|for your ten bundles|next|table below|slash|draw|pattern)\b", sent, re.I) or re.search(r'\bon (the )?\d|\bon [A-Z][a-z]+ \d', sent): continue
        if re.search(r'\?$', sent.strip()) and re.match(r'\s*(What|Why|How|Which|Do|Does|Can|Could|Is|Are|Where|When)\b', sent): continue
        if re.search(r'\bhow many\b|\?$', sent, re.I) and not re.search(r'\b(here is|here are|i have|you have)\b', sent, re.I): continue
        lr = re.split(r'\s+and\s+(?=[^,]*\bon the (?:left|right)\b)', sent) if re.search(r'on the (left|right)', sent) else [sent]
        if len(lr) == 2 and all(re.search(r'on the (left|right)', x) for x in lr):
            parts = sorted(lr, key=lambda x: 0 if re.search(r'on the left', x) else 1)
            cg = [g for x in parts for g in coin_groups(x)]
            arrs = [arrangement(x) for x in parts]
        else:
            cg = coin_groups(sent); arrs = None
        if cg and sum(n for g in cg for _, n in g) <= 30:
            sc = {'k': 'coins', 'g': cg, 'arr': arrangement(sent)}
            if arrs and len(arrs) == len(cg): sc['arrs'] = arrs
            out.append(sc)
        beady = re.search(r'\bbeads?\b', sent, re.I)
        m = re.search(r'\b' + N + r'\s+(?:more\s+)?ten[- ]bundles?\b', sent, re.I) or re.search(r'\b(?!ten\b)' + N + r'\s+(?:more\s+)?bundles?\b', sent, re.I)
        b = num(m.group(1)) if m else 0
        lr = re.search(r'\b' + N + r'\s+(?:popsicle\s+)?sticks?\s+on the left and\s+' + N + r'\s+on the right', sent, re.I)
        if lr: out.append({'k': 'sticks', 'b': 0, 's': num(lr.group(1)), 's2': num(lr.group(2))})
        elif not re.search(r'\b' + N + r'\s+and\s+' + N + r'\s+(?:popsicle\s+)?sticks', sent, re.I):
            m2 = re.search(r'\b' + N + r'\s+(?:more\s+|single\s+|loose\s+|individual\s+|remaining\s+)?(?:popsicle\s+)?sticks?\b', sent, re.I)
            st = num(m2.group(1)) if m2 and (m2.group(0).lower().find('popsicle') >= 0 or re.search(r'popsicle|bundle', sent, re.I)) else 0
            if (b or st) and b <= 10 and (st or 0) <= 20 and not beady: out.append({'k': 'sticks', 'b': b, 's': st or 0})
        for m in re.finditer(r'\b' + N + r'\s+(red|yellow|blue|green)?\s*counters?\b', sent, re.I):
            n = num(m.group(1))
            if n and n <= 20: out.append({'k': 'counters', 'n': n, 'c': (m.group(2) or 'red').lower()})
        m = re.search(r'\b(?!a\b|an\b)' + N + r'\s+beads?\b', sent, re.I)
        if beady and (m or b):
            nb = num(m.group(1)) if m else 0
            if nb <= 20: out.append({'k': 'beads', 'n': nb, 'b': b})
        if re.search(r'ten[- ]frame', sent, re.I) and re.search(r'\b(hand|lay|place|put|give)\b', sent, re.I):
            fills = [[num(m.group(1)), (m.group(2) or 'red').lower()] for m in re.finditer(r'\b' + N + r'\s+(red|yellow)?\s*counters?\b', sent, re.I)]
            out = [o for o in out if o['k'] != 'counters']
            out.append({'k': 'frame', 'dir': 'v' if re.search(r'vertical', sent, re.I) else 'h', 'fill': fills, 'n': max(1, len(fills)) if re.search(r'two ten frames|top ten frame|bottom', sent, re.I) or len(fills) > 1 else 1})
        me = re.search(r'\bnumber cards\s+(\d{1,3})\s*([+\-−])\s*(\d{1,3})', sent, re.I)
        if me: out.append({'k': 'cards', 'v': [me.group(1), me.group(2).replace('-', '−'), me.group(3)]})
        else:
            for m in re.finditer(r'(?<![\d-])(?:the\s+)?["“‘\']?(\d{1,3})["”’\']?\s+(?:number\s+)?card\b(?!\s+piles)', sent, re.I):
                out.append({'k': 'cards', 'v': [m.group(1)]})
    # merge the same kinds of scene in one card: keep the first of each kind
    seen, res = set(), []
    for s in out:
        if s['k'] not in seen: seen.add(s['k']); res.append(s)
    return res[:3]

def add_scenes(G):
    n = 0
    for t in G['terms']:
        for w in t['weeks']:
            for d in w['days']:
                for c in d['cards']:
                    txt = ' '.join(x for x in (c.get('pre', ''), c.get('mumnote', ''), c.get('text', '') if c['t'] in ('say', 'move') else '', c.get('q', '') if c['t'] == 'think' else '') if x)
                    sc = scenes_for(txt)
                    if sc: c['scene'] = sc; n += 1
    return n

if __name__ == '__main__':
    # our own test sentences (never the guide's words: bought text stays off GitHub)
    tests = ['Put one quarter beside two dimes and a nickel.', 'Lay down three pennies.', 'Lay down two pennies in a row.',
             'Give her a penny, a nickel, a dime and a quarter.', 'You have two popsicle sticks.', 'Lay out 2 bundles and 5 single popsicle sticks.',
             'Fill the top row with red counters.', 'Put 5 red counters and 2 yellow counters on the table.', 'Hold up the 4 number card.', 'How many pennies make a dime?', 'Here are three dimes.']
    for s in tests: print(s, '->', scenes_for(s))

# ---------- the child lays the coins herself: a coin mat she drags coins onto ----------
VAL = {'penny': 1, 'nickel': 5, 'dime': 10, 'quarter': 25, 'half': 50, 'dollar': 100, 'bill': 100}
WORDN = dict(NUM, **{'twenty-five': 25, 'thirty': 30, 'forty': 40, 'fifty': 50, 'seventy-five': 75, 'one hundred': 100, 'a hundred': 100, 'hundred': 100})
CHILD = re.compile(r"\b(pay me|show me|lay (down|out|them)|grab|count out|make|put|place|use|using)\b", re.I)
def kinds_known(term):
    return ['penny', 'nickel', 'dime'] + (['quarter'] if term >= 2 else []) + (['half', 'dollar'] if term >= 3 else [])
def vnum(w):
    w = w.lower().strip()
    return int(w) if w.isdigit() else WORDN.get(w)
def build_for(spoken, term):
    """None, or {'kinds': [...], 'val': cents} / {'kinds', 'cnt': {coin: n}} / {'kinds'} (a free mat)"""
    if not re.search(COIN, spoken, re.I) and not re.search(r'\bcents?\b|¢', spoken): return None
    if not CHILD.search(spoken) and not re.search(r'\bhow many\b', spoken, re.I): return None
    if re.search(r'\bI (will |’ll |\'ll )?(lay|put|place)|number chart|square|\bon (the|every|each)\b|bowl|bank|notebook|close your eyes', spoken, re.I): return None
    known = kinds_known(term)
    if '?' in spoken: return {'kinds': known}   # a question she answers in numbers: coins to help her think
    m = re.search(r'show me how many ' + COIN + r'\s+(?:equal|make)s?\s+' + N + r'\s+' + COIN, spoken, re.I)
    if m:
        k = CKEY(m.group(1).lower()); return {'kinds': [k], 'val': num(m.group(2)) * VAL[CKEY(m.group(3).lower())]}
    us = re.search(r'\busing ([a-z ,]+?),', spoken, re.I)
    kinds = [CKEY(w.lower()) for w in re.findall(COIN, us.group(1), re.I)] if us else []
    m = re.search(r'\b(?:show me|make)\s+([a-z-]+(?: hundred)?|\d{1,3})\s*(?:cents|¢)', spoken, re.I)
    if m and vnum(m.group(1)):
        return {'kinds': kinds or known, 'val': vnum(m.group(1))}
    m = re.search(r'\b(?:lay down|grab|count out|lay out)\s+' + N + r'\s+' + COIN, spoken, re.I)
    if m and num(m.group(1)) and m.group(1).lower() not in ('a', 'an'):
        k = CKEY(m.group(2).lower()); return {'kinds': [k] + [x for x in known if x != k], 'cnt': {k: num(m.group(1))}}
    return {'kinds': known}
def build_model(b):
    if 'cnt' in b: return [[[k, n] for k, n in b['cnt'].items()]]
    if 'val' not in b: return None
    left, g = b['val'], []
    for k in sorted(b['kinds'], key=lambda k: -VAL[k]):
        n = left // VAL[k]
        if n: g.append([k, n]); left -= n * VAL[k]
    return [g] if left == 0 else None

# ---------- sticks, beads and counters: she lays them out and bundles ten herself ----------
TENS = {'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50, 'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90}
def wnum(w):
    w = w.lower().strip()
    if w.isdigit(): return int(w)
    if w in NUM: return NUM[w]
    if w in TENS: return TENS[w]
    m = re.match(r'(\w+)-(\w+)$', w)
    if m and m.group(1) in TENS and m.group(2) in NUM and NUM[m.group(2)] < 10: return TENS[m.group(1)] + NUM[m.group(2)]
    if w in ('one hundred', 'a hundred', 'hundred'): return 100
    return None
WN = r'(\d{1,3}|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:-(?:one|two|three|four|five|six|seven|eight|nine))?|one hundred|a hundred|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)'
THING = r'(popsicle sticks?|sticks|beads?|counters?)'
def tset(w): w = w.lower(); return 'sticks' if 'stick' in w else 'beads' if 'bead' in w else 'counters'
def set_kinds(st, bundles): return {'sticks': ['stick'] + (['bundle'] if bundles else []), 'beads': ['bead'] + (['chain'] if bundles else []), 'counters': ['counter']}[st]
def build_other(spoken, term, week):
    m0 = re.search(THING, spoken, re.I)
    if not m0: return None
    if re.search(r'\bI (will |’ll |\'ll )?(lay|put|place)|close your eyes|number line|sticky|ten frame|number chart', spoken, re.I): return None
    bundles = term > 1 or week >= 7
    st = tset(m0.group(1))
    m = re.search(r'\b(?:show me|grab|count out|start with|lay down)\s+(?:the\s+)?' + WN + r'\s+(?:more\s+)?' + THING, spoken, re.I)
    if m and wnum(m.group(1)) and '?' not in spoken:
        st = tset(m.group(2)); v = wnum(m.group(1))
        return {'set': st, 'kinds': set_kinds(st, bundles), 'val': v, 'tidy': bundles and st != 'counters'}
    if '?' in spoken or re.search(r'\bshow me\b', spoken, re.I):
        return {'set': st, 'kinds': set_kinds(st, bundles)}
    return None
