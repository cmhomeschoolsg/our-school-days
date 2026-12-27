"""Lock the PSLE question bank with the family code.
   python3 bank.py <work folder>          (the family code is read from the PSCODE environment variable; never saved)
The work folder (kept on Mum's Mac, never in this repository) holds, for each paper, <paper>.json from make.py, the
question pictures it names, and the paper's PDF in pdf/.  Writes:
   data/psle/<paper id>.bin          the answers ({a: {question id: {a: answers}}, kp: {question id: [answer pages]}})
   data/psle/<picture>.bin           each question's picture
   data/psle/<paper id>-k<page>.bin  each page of the school's answer key (for Mum)
   tools/psle/bank.json              what is public: each question's topic, kind and marks (build.py puts it in data/psle.js)
"""
import sys, os, json, glob, base64, subprocess, tempfile
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(ROOT, 'data', 'psle'); os.makedirs(OUT, exist_ok=True)
code = os.environ['PSCODE'].strip()
salt = base64.b64decode(open(os.path.join(ROOT, 'data', 'bt', 'salt.txt')).read().strip())
A = AESGCM(PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=200000).derive(code.encode()))
def enc(b): iv = os.urandom(12); return iv + A.encrypt(iv, b, None)
def put(name, b):
    # keep an existing file when what it holds has not changed, so a rebuild does not rewrite every file
    f = os.path.join(OUT, name + '.bin')
    if os.path.exists(f):
        old = open(f, 'rb').read()
        try:
            if A.decrypt(old[:12], old[12:], None) == b: return
        except Exception: pass
    open(f, 'wb').write(enc(b))
work = sys.argv[1]
SECNAMES = {}
papers = []
for f in sorted(glob.glob(os.path.join(work, '*.json'))):
    J = json.load(open(f)); P = J['paper']
    pid = '%s-%s-%d-%s' % (P['subj'], P['sc'], P['y'], P['lvl'])
    secs = [{'id': sec, 'label': name} for name, sec, *_ in P['parts']]
    items, ans, kp, ex = [], {}, {}, {}
    # explanations (why the answer is right), kept with the answers: ex/<paper>.json = {"sec-n": {"t": [lines], "by": "claude"|"key"}}
    exf = os.path.join(work, 'ex', os.path.splitext(P['pdf'])[0] + '.json')
    EX = json.load(open(exf)) if os.path.exists(exf) else {}
    # help steps for each question, opened one at a time (guiding questions, never the answer):
    # hs/<paper>.json = {"sec-n": [steps]} or {"sec-n": [[part label, [steps]], ...]} for questions with several parts
    hsf = os.path.join(work, 'hs', os.path.splitext(P['pdf'])[0] + '.json')
    HS = json.load(open(hsf)) if os.path.exists(hsf) else {}
    hs = {}
    # the words of each Chinese question picture (instructions, questions, choices), shown with pinyin under the picture:
    # rd/<paper>.json = {"sec-n": [lines]} from rdconv.py ('# ' instruction, {word} = no pinyin, [word] = underlined)
    rdf = os.path.join(work, 'rd', os.path.splitext(P['pdf'])[0] + '.json')
    RD = json.load(open(rdf)) if os.path.exists(rdf) else {}
    rd = {}
    for it in J['items']:
        img = it['img'][:-4]
        put(img, open(os.path.join(work, it['img']), 'rb').read())
        a = it['a']
        np_ = 1 if it['k'] == 'mcq' else max(1, len(a)) if isinstance(a, list) else 1
        pub = {'id': it['id'], 'sec': it['sec'], 'n': it['n'], 't': it['t'], 'k': it['k'], 'm': it['m'], 'np': np_, 'img': img}
        for extra in ('h', 'g', 'pl', 'paper'):
            if it.get(extra): pub[extra] = it[extra]
        items.append(pub)
        ans[it['id']] = {'a': a}
        e = EX.get('%s-%s' % (it['sec'], it['n']))
        if e: ex[it['id']] = e
        h = HS.get('%s-%s' % (it['sec'], it['n']))
        if h: hs[it['id']] = h
        r = RD.get('%s-%s' % (it['sec'], it['n']))
        if r: rd[it['id']] = r
        kp[it['id']] = it['kp'] if isinstance(it['kp'], list) else [it['kp']]
    # the answer key pages, for Mum
    pdf = os.path.join(work, 'pdf', P['pdf'])
    with tempfile.TemporaryDirectory() as td:
        for n in sorted(set(P['keypages'])):
            subprocess.run(['pdftoppm', '-r', '110', '-gray', '-png', '-f', str(n), '-l', str(n), pdf, td + '/k'], check=True)
            src = glob.glob(td + '/k-*.png')[0]
            im = Image.open(src).convert('L').convert('P', palette=Image.ADAPTIVE, colors=16)
            out = td + '/o.png'; im.save(out, optimize=True); os.remove(src)
            put('%s-k%d' % (pid, n), open(out, 'rb').read())
    put(pid, json.dumps(dict({'a': ans, 'kp': kp, 'ex': ex, 'hs': hs}, **({'rd': rd} if rd else {})), ensure_ascii=False).encode())
    papers.append({'id': pid, 'subj': P['subj'], 'sc': P['sc'], 'y': P['y'], 'x': P['x'], 'lvl': P['lvl'], 'secs': secs, 'items': items})
    print(pid, len(items), 'questions,', len(ex), 'explained,', len(hs), 'with help steps')
json.dump({'papers': papers}, open(os.path.join(ROOT, 'tools', 'psle', 'bank.json'), 'w'), ensure_ascii=False, indent=0)
