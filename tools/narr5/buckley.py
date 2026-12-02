"""Buckley, Plant Life in Field and Garden (Eyes and No Eyes, Book III; Cassell, 1905), from the Internet Archive
scan (item plantlifeinfield0000arab). Usage: python3 buckley.py buckley_djvu.txt out.json"""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ocrbook import build
TITLES = ["The Shepherd’s Purse", "The Work Done by Leaves", "The Story of a Turnip", "How a Seed Grows", "Making New Seeds", "How Insects Help",
          "Seed-Boxes Which We Eat as Vegetables", "The Cabbage Plant", "How Plants Defend Themselves", "Wild Flowers and Garden Flowers",
          "The Rose Family and Its Fruits", "The Dead-Nettle and the Pea-Flower", "Climbing Plants", "How Plants Store Food", "Underground Vegetables", "How Seeds Travel"]
def norm(t): return re.sub(r'[^a-z]', '', t.lower())
L = open(sys.argv[1], encoding='utf-8').read().replace('\r', '').split('\n')
contents = next(i for i, l in enumerate(L) if l.strip().startswith('CONTENTS'))
pre = next(i for i, l in enumerate(L) if l.strip().startswith('PREFACE'))
pos = contents + 25; heads = []
for t in TITLES:
    k = norm(t)
    h = next(i for i in range(pos, len(L)) if (norm(L[i]) == k and not re.search(r'\d', L[i])) or (norm(L[i]).startswith(k[:12]) and not re.search(r'\d', L[i]) and L[i].strip().isupper()))
    heads.append(h); pos = h + 1
end = len(L)
for i in range(heads[-1], len(L)):
    if re.match(r'^(printed by|a c\+ ee)', L[i].strip().lower()): end = i; break
body = ['§CHAP§', ''] + L[pre + 1:contents]
k = heads[0]
for n, h in enumerate(heads):
    nxt = heads[n + 1] if n + 1 < len(heads) else end
    body += ['', '', '§CHAP§', ''] + L[h + 1:nxt]
# picture captions printed beside the text, which the scan read into the sentences; checked against the page layout.
# Lines the scan's text lost were read off the page images (archive.org plantlifeinfield0000arab).
FIXES = [
 ('It may be 1. Soaked Seed. 2. Root appearing. 3. Arched Stem before the Seed-leaves rise up. 4. Gesdlcnves caer with shoots between. 5. Full-grown Beanplant. nearly a week', 'It may be nearly a week'),
 ('as in 1. Flower. 2. Fruit with separate Seed-boxes or Ovaries (0). box cut open to show Seed.', 'as in'),
 ('one single pod _ inside Flower with Anthers (a) high up and sticky knob (%) in the tube. 2. Flowers with Anthers (a) in the tube and knob (k) high up; (0) ovary, 3. Ovary (0) with ovules (ev) and pollen (p) growing down to them.', 'one single pod inside'),
 ('crowded to- PARTS OF A DANDELION. 1. A single Flower: (s) Sepals, gether in one head. (p) Petals, (st) sticky horns, 8 cane (a) Anthers; (0) Ovary. Take a aia flow i 2. Cushion on which the 1eG owers grow. Four Fruits head to ye at you yt are left on it. (s) Sepals, find that each tiny flower (0) Ovary. A 38. Enlarged Fruit with (0) will come away from the Ovary, (s) Sepals.', 'crowded together in one head.\n\nTake a dandelion flower-head to pieces, and you will find that each tiny flower will come away from the'),
 ('if you will look They are shut in for a day or two, and then the 1. Stiff hairs. 2. Anthers or Dust-bags, 3. Useless Ovaries. 4. True Ovaries.', 'if you will look'),
 ('Ina few days the young maroth lh VEGETABLE MARROW FLOWERS. TOW WI ave 1, Flower with Anthers (a) and juicy folds (/). grown bigger. 2. Flower which bears the Marrow (m), with its sticky Stigma (s).', 'In a few days the young marrow will have grown bigger.'),
 ('For WILD PANSY AND GARDEN PANSY. the polyanthus', 'For the polyanthus'),
 ('flowers 1. Hips of the Rose. 2. Raspberry 8.-Blackberry. 4. Strawberry. and fruits', 'flowers and fruits'),
 ('has grown thick and 1, prackserry FLOWER.', 'has grown thick and'), ('fleshy all round them. Cut across, showing the sepa-:: rate Fruits,', 'fleshy all round them.'),
 ('You can see the dried 2. CHERRY FLOWER.', 'You can see the dried'), ('tips of the green sepals Showing the Single Fruit and; Kernel.', 'tips of the green sepals'),
 ('on the top of the apple. 3 apprs In the apple blossom the Cut across, showing the five Seed-boxes.', 'on the top of the apple. In the apple blossom the'),
 ('and the boxes are the apple.', 'and the boxes are what we call the core of the apple.'),
 ('a large knob at the bottom, out of it.', 'a large knob at the bottom, with small roots growing out of it.'), ('wither away and_ the', 'wither away and the'), ('so like a_ stinging', 'so like a stinging'), ('grow up on », stem', 'grow up on the stem'), ('middle j§ of them', 'middle of them'), ('keel with» them', 'keel with them'), ('pollen - grains', 'pollen-grains'), ('flower - stalk', 'flower-stalk'),
 ('has only small A. FLOWER OF THE green flowers', 'has only small green flowers'), ('B. FLOWER cur in. _Dettle has clusters of red or white HALF, blossoms', 'nettle has clusters of red or white blossoms'),
 ('O ptinee of ta, Stem, just above each pair of boxes LL * leaves.', 'stem, just above each pair of leaves.'),
 ('Now look inside an- q other flower. You will BEES IN MEADOW-SAGE. A. Flower cut open to show how the find four stamens grow Anther (qa) swings as the Bee goes in. ing on the crown', 'Now look inside another flower. You will find four stamens growing on the crown'),
 ('PEA-FLOWER AND SECTION. which is empty, and the a. Anthers. 6. Sticky beak. full dust-bag comes down on her back.', 'which is empty, and the full dust-bag comes down on her back.'),
 ('little beetles. Parts of the Flower: s. Sepal. p. Petal. _d. Dust-bags or Anthers, o Ovary or Seed-pod 1. Flea-beet\'e Grub. 2 Beetle flying. (Both much enlarged.)', 'little beetles.'),
 ('since it has no leaves to round the gorse', 'since it has no leaves to make food? It twines round the gorse'),
 ('tiny pink flowers on.™W\\ it. It has no leaves at', 'tiny pink flowers on it. It has no leaves at'), ('A S all. How then', 'all. How then'),
 ('by their tendrils. I think', 'by their tendrils. I think'), ('Sz you will be able', 'you will be able'),
 ('They would be = stifled', 'They would be stifled'), ('That’ is why they climb, now let', 'That is why they climb, now let'), ('‘-us see how', 'us see how'),
 ('call the.seed-boxes', 'call the seed-boxes'), ('If you ean find', 'If you can find'), ('a_ great many', 'a great many'), ('same _ time', 'same time'),
 ('pollen- grains', 'pollen-grains'), ('grow, ’ we find', 'grow, we find'), ('home from. school', 'home from school'), ('bigger “burr,’ which', 'bigger “burr,” which'), ('But Iam not', 'But I am not'),
 ('you canwallflower', 'you can—wallflower'), ('They havea great', 'They have a great'), ('are oftenslerger and', 'are often larger and'), ('right back tili you', 'right back till you'),
 ('fly-paper. Tnen the', 'fly-paper. Then the'), ('Hach of', 'Each of'), ('Karly in May', 'Early in May'), ('harm ina kitchen', 'harm in a kitchen'),
 ('pennyeress', 'penny-cress'), ('pollendust', 'pollen-dust'), ('stingingnettle', 'stinging-nettle'), ('flowerstalk', 'flower-stalk'), ('ikeness', 'likeness'),
 ('In a for tnight they are fat.', 'In a fortnight they are fat.'), ('the grotind,', 'the ground,'),
 ('PEA CLIMBING BY TENDRILS. to be, there is a', 'to be, there is a'),
 ('peeping priwrose anp SOLo-out of the top of the bulb. MONIS SHAE,', 'peeping out of the top of the bulb.'), ('This is what has happened. ““Ovith fore soeed.', 'This is what has happened.'),
 ('floating 1. BURDOCK. 2. WILD GERANIUM, WITH SEED-BOXES (S) CURLED UP. messengers.', 'floating messengers.'),
]
chapters, dropped = build(body, ['Preface'] + ['Lesson %d. %s' % (n, t) for n, t in enumerate(TITLES, 1)])
used = set()
for c in chapters:
    for b in c['blocks']:
        for key in ('p', 'verse'):
            if key in b:
                for a, r in FIXES:
                    if a in b[key]: b[key] = b[key].replace(a, r); used.add(a)
    # a poem-shaped block that is really prose; split blocks the fixes joined; join a paragraph a picture had cut
    sp = []
    for b in c['blocks']:
        if 'p' in b and '\n\n' in b['p']: sp += [{'p': x.strip()} for x in b['p'].split('\n\n')]
        else: sp.append(b)
    nb = []
    for b in sp:
        if 'verse' in b and b['verse'].count('\n') <= 1: b = {'p': b['verse'].replace('\n', ' ')}
        if nb and 'p' in b and 'p' in nb[-1] and not re.search(r'[.!?:”’"]$', nb[-1]['p'].strip()) and re.match(r'^[-a-z]', b['p'].strip()):
            nb[-1]['p'] = (nb[-1]['p'].rstrip() + ' ' + b['p'].lstrip('- ').strip()).replace('- ', '-') if nb[-1]['p'].rstrip().endswith('-') else nb[-1]['p'].rstrip() + ' ' + b['p'].lstrip('- ').strip()
            continue
        nb.append(b)
    c['blocks'] = nb
missing = [a for a, r in FIXES if a not in used]
if missing: print('FIX NOT APPLIED:', missing)
json.dump(chapters, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
json.dump(dropped, open(sys.argv[2] + '.dropped.json', 'w'), ensure_ascii=False, indent=0)
for c in chapters: print(c['title'], len(c['blocks']), sum(len((b.get('p') or b.get('verse') or '').split()) for b in c['blocks']))
