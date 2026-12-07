import json, re, sys
def pages_in(t):
    """book page numbers mentioned: p. 12, pp. 12, 13, pages 12 and 13, page 12, pp. 1-60 (ranges kept short)"""
    out = []
    for m in re.finditer(r'\b(?:pp?\.|pages?)\s*((?:\d+\s*(?:[-–]\s*\d+)?(?:\s*(?:,|and|&)\s*)?)+)', t):
        for a, b in re.findall(r'(\d+)(?:\s*[-–]\s*(\d+))?', m.group(1)):
            a = int(a); b = int(b) if b else a
            if b - a <= 12: out += list(range(a, b + 1))
    return out
if __name__ == '__main__':
    G = json.load(open(sys.argv[1])); P = set()
    for T in G['terms']:
        for W in T['weeks']:
            for x in W['review']:
                m = re.search(r':\s*([\d,\s\-–&and]+)$', x)
                if m: P |= set(pages_in('pp. ' + m.group(1)))
            P |= set(int(n) for n in re.findall(r'\d+', W['mental']))
            for L in W['lessons']:
                txt = json.dumps(L, ensure_ascii=False)
                P |= set(pages_in(txt))
    P = sorted(p for p in P if 1 <= p <= 500)
    print(len(P), P[:40], P[-10:])
    json.dump(P, open(sys.argv[2], 'w'))
