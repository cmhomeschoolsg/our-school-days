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
def put(name, b): open(os.path.join(OUT, name + '.bin'), 'wb').write(enc(b))
work = sys.argv[1]
SECNAMES = {}
papers = []
for f in sorted(glob.glob(os.path.join(work, '*.json'))):
    J = json.load(open(f)); P = J['paper']
    pid = '%s-%s-%d-%s' % (P['subj'], P['sc'], P['y'], P['lvl'])
    secs = [{'id': sec, 'label': name} for name, sec, *_ in P['parts']]
    items, ans, kp = [], {}, {}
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
    put(pid, json.dumps({'a': ans, 'kp': kp}, ensure_ascii=False).encode())
    papers.append({'id': pid, 'subj': P['subj'], 'sc': P['sc'], 'y': P['y'], 'x': P['x'], 'lvl': P['lvl'], 'secs': secs, 'items': items})
    print(pid, len(items), 'questions')
json.dump({'papers': papers}, open(os.path.join(ROOT, 'tools', 'psle', 'bank.json'), 'w'), ensure_ascii=False, indent=0)
