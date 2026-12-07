import json,sys
from collections import Counter
B=json.load(open(sys.argv[1])); real=[]
for code,ex,mi in B:
    if 'start not found' in ex: real.append((code,'START',mi)); continue
    e=Counter(' '.join(ex[6:].split(' | ')).split()); m=Counter(' '.join(mi[8:].split(' | ')).split())
    d1=e-m; d2=m-e
    if d1 or (d2 and sum(d2.values())<15): real.append((code,dict(d1),dict(d2)))
print(len(real))
for r in real: print(r)
