"""Work out every sum written in the guide's answers and report any side of an '=' that doesn't agree."""
import json, re, sys
from fractions import Fraction as F
def num(s):
    s = re.sub(r'\{\{(.*?)\|(.*?)\}\}', r'((\1)/(\2))', s)
    s = re.sub(r'\{(\d+) (\d+)/(\d+)\}', r'(F("\1")+F("\2")/F("\3"))', s)
    s = re.sub(r'\{([\d.]+)/([\d.]+)\}', r'(F("\1")/F("\2"))', s)
    s = s.replace('÷', '/').replace('×', '*').replace(' x ', ' * ').replace('−', '-').replace(',', '')
    s = re.sub(r'(\d)\s*\(', r'\1*(', s); s = re.sub(r'\)\s*\(', ')*(', s)
    s = re.sub(r'(?<![\w"])(\d+\.\d+|\d+)(?![\w"])', r'F("\1")', s)
    if re.search(r'[A-Za-z]', s.replace('F(', '')): return None
    try:
        v = eval(s, {'F': F}); return v if isinstance(v, (F, int)) else None
    except Exception: return None
bad = 0; n = 0
for js in sys.argv[1:]:
    D = json.load(open(js))
    def walk(c, code):
        global bad, n
        for a in re.findall(r'⟨([^⟩]*)⟩', c['t']):
            for part in re.split(r';|\bor\b|, (?=[\d{])|,? and ', a):
                sides = [x.strip() for x in part.split('=')]
                if len(sides) < 2: continue
                vals = [num(x) for x in sides]
                ok = [v for v in vals if v is not None]
                if len(ok) < 2: continue
                n += 1
                if len(set(ok)) > 1: bad += 1; print(code, '|', part.strip(), '|', [str(v) for v in vals])
        for x in c.get('subs', []): walk(x, code)
    for T in D['terms']:
        for W in T['weeks']:
            for L in W['lessons']:
                for c in L['cards']: walk(c, L['code'])
print('sums checked', n, 'disagree', bad)
