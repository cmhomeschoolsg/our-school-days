"""Lock the typed questions of the real 听力 papers with the family code.
   python3 tools/listen/lock.py <questions.json>     (the family code is read from the PSCODE environment variable; never saved)
<questions.json> is kept off GitHub (the papers belong to SEAB and the schools): Mum's Mac, psle-papers/build/listen/,
and the project folder psle-build/listen/. It looks like
   {"<YouTube video id>": {"by": "key|school|maomao|claude|none", "src": "where the questions and answers come from",
                           "m": 2, "q": [{"t": "question", "o": ["choice 1", "choice 2", "choice 3"], "a": 0}]}}
("a" counts from 0; leave it out, with "by": "none", when there is no key).  Writes:
   data/psle/zhli-<video id>.bin   the questions, choices and answers, locked
   tools/listen/locked.json        what is public: how many questions, where the answers come from (listen.py puts it in data/listen.js)
Then run python3 tools/listen/listen.py and node tools/build-app.js.
"""
import sys, os, json, base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(ROOT, 'data', 'psle'); os.makedirs(OUT, exist_ok=True)
code = os.environ['PSCODE'].strip()
salt = base64.b64decode(open(os.path.join(ROOT, 'data', 'bt', 'salt.txt')).read().strip())
A = AESGCM(PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=200000).derive(code.encode()))
def put(name, b):
    f = os.path.join(OUT, name + '.bin')
    if os.path.exists(f):
        old = open(f, 'rb').read()
        try:
            if A.decrypt(old[:12], old[12:], None) == b: return
        except Exception: pass
    iv = os.urandom(12); open(f, 'wb').write(iv + A.encrypt(iv, b, None))
Q = json.load(open(sys.argv[1], encoding='utf-8'))
pub = {}
for vid, P in Q.items():
    assert P['by'] in ('key', 'school', 'maomao', 'claude', 'none'), vid
    for k, q in enumerate(P['q']):
        assert q.get('t') is not None and len(q['o']) >= 2, (vid, k)
        if P['by'] != 'none': assert isinstance(q.get('a'), int) and 0 <= q['a'] < len(q['o']), (vid, k)
    put('zhli-' + vid, json.dumps(P, ensure_ascii=False).encode())
    pub[vid] = {'n': len(P['q']), 'by': P['by']}
    print(vid, len(P['q']), 'questions, answers:', P['by'])
json.dump(pub, open(os.path.join(ROOT, 'tools', 'listen', 'locked.json'), 'w'), ensure_ascii=False, indent=0)
