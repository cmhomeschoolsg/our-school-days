"""Lock a year's lesson data and its Strayer-Upton pages with the family code (same salt as the guide).
python3 lock.py <lessons.json> <name e.g. ar5> <png folder> [sheets.json]  ; the code is read from /home/claude/bt/CODE."""
import sys, os, base64, json, glob
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'bt')
code = open(os.environ.get('BTCODE_FILE', '/home/claude/bt/CODE')).read().strip()
salt = base64.b64decode(open(os.path.join(OUT, 'salt.txt')).read().strip())
A = AESGCM(PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=200000).derive(code.encode()))
def enc(b): iv = os.urandom(12); return iv + A.encrypt(iv, b, None)
D = json.load(open(sys.argv[1])); name = sys.argv[2]; png = sys.argv[3]
if len(sys.argv) > 4: D['sheets'] = json.load(open(sys.argv[4]))
if len(sys.argv) > 5: D['links'] = json.load(open(sys.argv[5]))   # what each outside link is (video or website), for the notes shown in its place
if len(sys.argv) > 6: D['isw'] = json.load(open(sys.argv[6]))   # Beauty & Truth's own student version of each lesson's work (isw.py)   # the printables index (sheets.py); its pictures must be in the png folder
D['pages'] = sorted(int(os.path.basename(f)[5:-4]) for f in glob.glob(png + '/su2p-*.png'))
D['answers'] = sorted(int(os.path.basename(f)[5:-4]) for f in glob.glob(png + '/su2a-*.png'))
open(os.path.join(OUT, name + '.bin'), 'wb').write(enc(json.dumps(D, ensure_ascii=False).encode()))
n = 0
for f in glob.glob(png + '/*.png'):
    open(os.path.join(OUT, os.path.basename(f)[:-4] + '.bin'), 'wb').write(enc(open(f, 'rb').read())); n += 1
print('locked', name, len(D['pages']), 'pages,', len(D['answers']), 'answer pages,', n, 'pictures')
