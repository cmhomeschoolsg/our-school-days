"""Encrypt the guide text and page pictures so only someone with the family's code can read them.
AES-256-GCM, key from PBKDF2-SHA256 (200,000 rounds). The app does the same with WebCrypto."""
import json, os, base64, sys, glob
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
CODE = open('/home/claude/bt/CODE').read().strip()
OUT = '/home/claude/our-school-days/data/bt'
os.makedirs(OUT, exist_ok=True)
salt_f = '/home/claude/bt/SALT'
if os.path.exists(salt_f): salt = open(salt_f, 'rb').read()
else: salt = os.urandom(16); open(salt_f, 'wb').write(salt)
key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=200000).derive(CODE.encode())
A = AESGCM(key)
def enc(b):
    iv = os.urandom(12); return iv + A.encrypt(iv, b, None)
data = open('/home/claude/bt/btguide.json', 'rb').read()
open(OUT + '/guide.bin', 'wb').write(enc(data))
open(OUT + '/salt.txt', 'w').write(base64.b64encode(salt).decode())
if '--pages' in sys.argv:
    for f in sorted(glob.glob('/home/claude/bt/pg/g-*.jpg')):
        n = int(f.split('-')[-1].split('.')[0])
        open(OUT + '/p%03d.bin' % n, 'wb').write(enc(open(f, 'rb').read()))
if '--docs' in sys.argv:
    for f in sorted(glob.glob('/home/claude/bt2/img/*.jpg')):
        b = os.path.basename(f)[:-4]; doc, n = b.rsplit('-', 1)
        open(OUT + '/%s-%03d.bin' % (doc, int(n)), 'wb').write(enc(open(f, 'rb').read()))
print('ok', len(data) // 1024, 'KB guide;', len(glob.glob(OUT + '/p*.bin')), 'pages')
