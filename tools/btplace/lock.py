"""Lock the placement check with the family code (same salt and key as the guide in data/bt/).
python3 lock.py <json> ; the code is read from /home/claude/bt/CODE, never stored in the repository."""
import sys, os, base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'bt')
code = open(os.environ.get('BTCODE_FILE', '/home/claude/bt/CODE')).read().strip()
salt = base64.b64decode(open(os.path.join(OUT, 'salt.txt')).read().strip())
key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=200000).derive(code.encode())
iv = os.urandom(12)
data = open(sys.argv[1], 'rb').read()
open(os.path.join(OUT, 'place.bin'), 'wb').write(iv + AESGCM(key).encrypt(iv, data, None))
print('locked', len(data) // 1024, 'KB')
