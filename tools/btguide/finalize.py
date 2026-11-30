"""Last step before locking: pictures of what is on the table."""
import json, sys
sys.path.insert(0, '/home/claude/build')
from scenes import scenes_for, build_for, build_model, build_other
nb = [0]
G = json.load(open('/home/claude/bt/btguide.json'))
n = 0
for t in G['terms']:
    for w in t['weeks']:
        for d in w['days']:
            for c in d['cards']:
                c.pop('scene', None); c.pop('sceneAfter', None)
                c.pop('build', None)
                spoken = c.get('text', '') if c['t'] == 'say' else c.get('q', '') if c['t'] == 'think' else ''
                b = build_for(spoken, t['term']) if spoken else None
                if b:
                    b['set'] = 'coins'
                    md = build_model(b)
                    if md: b['model'] = {'k': 'coins', 'g': md, 'arr': 'row'}
                else:
                    b = build_other(spoken, t['term'], w['week']) if spoken else None
                if b: c['build'] = b; nb[0] += 1
                sc = scenes_for(c.get('pre', '')) + ([] if b else scenes_for(spoken, spoken=True))
                if sc: c['scene'] = sc; n += 1
                if c.get('mumnote'):
                    sa = scenes_for(c['mumnote'])
                    if sa: c['sceneAfter'] = sa; n += 1
# hand-drawn scenes where the words alone are not enough
def card(term, week, day, step=None, q=None):
    d = [w for w in G['terms'][term - 1]['weeks'] if w['week'] == week][0]['days'][day - 1]
    for c in d['cards']:
        if (step and c.get('step') == step) or (q and q in (c.get('q') or c.get('text') or '')): return c
    raise SystemExit('override not found %s %s %s %s' % (term, week, day, step or q))
c = card(2, 3, 1, q='So, all three of these piles')   # The Quarter: Mum lays the quarter beside the other two piles
c.pop('sceneAfter', None); c['scene'] = [{'k': 'coins', 'g': [[['nickel', 5]], [['dime', 2], ['penny', 5]], [['quarter', 1]]], 'arr': 'row', 'tags': ['25¢', '25¢', '25¢']}]
c = card(2, 3, 1, q='Using dimes and pennies, show me twenty-five cents')
c.pop('scene', None)
# ---- questions about the same things on the table share one page and one mat
NAMEQ = __import__('re').compile(r"\b(name|names|order|what coin|which coin|what is this coin|called)\b", __import__('re').I)
ng = 0
def setup_of(sc):
    items = []
    for x in sc:
        if x['k'] == 'coins': items += [[k, n] for g in x['g'] for k, n in g]
        elif x['k'] == 'sticks': items += [['bundle', x.get('b', 0)], ['stick', x.get('s', 0) + x.get('s2', 0)]]
        elif x['k'] == 'beads': items += [['chain', x.get('b', 0)], ['bead', x.get('n', 0)]]
        elif x['k'] == 'counters': items += [['counter', x['n']]]
        else: return None
    items = [i for i in items if i[1]]
    sets = {('coins' if k not in ('stick', 'bundle', 'bead', 'chain', 'counter') else 'sticks' if k in ('stick', 'bundle') else 'beads' if k in ('bead', 'chain') else 'counters') for k, _ in items}
    return (sets.pop(), items) if len(sets) == 1 and items else None
for t in G['terms']:
    for w in t['weeks']:
        for d in w['days']:
            cs = d['cards']; i = 0
            while i < len(cs):
                c = cs[i]
                su = setup_of(c['scene']) if c['t'] == 'think' and c.get('scene') and c.get('pre') else None
                if not su: i += 1; continue
                j = i + 1
                while j < len(cs) and cs[j]['t'] == 'think' and not cs[j].get('pre') and not cs[j].get('step') and not cs[j].get('scene'): j += 1
                grp = cs[i:j]
                if any(NAMEQ.search(x['q']) for x in grp) or any(x.get('build', {}).get('val') is not None or x.get('build', {}).get('cnt') for x in grp): i = j; continue
                st, items = su
                bundles = t['term'] > 1 or w['week'] >= 7
                kinds = ['penny', 'nickel', 'dime'] + (['quarter'] if t['term'] >= 2 else []) + (['half', 'dollar'] if t['term'] >= 3 else []) if st == 'coins' else {'sticks': ['stick'] + (['bundle'] if bundles else []), 'beads': ['bead'] + (['chain'] if bundles else []), 'counters': ['counter']}[st]
                for x in grp:
                    x['grp'] = i; x['setup'] = {'set': st, 'items': items, 'kinds': kinds}; x.pop('build', None)
                ng += 1; i = j
print(ng, 'shared pages')
json.dump(G, open('/home/claude/bt/btguide.json', 'w'), ensure_ascii=False)
print(n, 'pictures,', nb[0], 'coin mats')
