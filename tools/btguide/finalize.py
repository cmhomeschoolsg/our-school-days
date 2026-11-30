"""Last step before locking: pictures of what is on the table."""
import json, sys
sys.path.insert(0, '/home/claude/build')
from scenes import scenes_for, build_for, build_model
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
                    md = build_model(b)
                    if md: b['model'] = {'k': 'coins', 'g': md, 'arr': 'row'}
                    c['build'] = b; nb[0] += 1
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
json.dump(G, open('/home/claude/bt/btguide.json', 'w'), ensure_ascii=False)
print(n, 'pictures,', nb[0], 'coin mats')
