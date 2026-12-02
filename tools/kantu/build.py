import json, os
from sets import SETS
D = '../../img/kantu'; os.makedirs(D, exist_ok=True)
out = {}
for k, v in SETS.items():
    for i, p in enumerate(v['panels']): open(f'{D}/{k}{i+1}.svg', 'w').write(p)
    out[k] = dict(title=v['title'], words=v['words'], what=v['what'], n=len(v['panels']))
open('../../data/kantu.js', 'w').write('window.KANTU = ' + json.dumps(out, ensure_ascii=False) + ';\n')
print(sorted(os.listdir(D))[:3], len(os.listdir(D)))
