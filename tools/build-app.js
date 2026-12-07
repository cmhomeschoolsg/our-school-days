// Builds app.js from its parts in src/app/, in file-name order, then sets the CACHE name in sw.js. Edit the parts, then run:  node tools/build-app.js
// The parts are pieces of one program (they share its variables), so each part on its own is not a whole program.
// The CACHE name is made from the contents of every file the iPads save (the CORE list in sw.js), so it changes
// whenever any of them changes (app.js, a data file, a picture) and stays the same when nothing did.
//   node tools/build-app.js --check   only checks that app.js and the CACHE name are up to date (the automatic check runs this).
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const dir = path.join(root, 'src', 'app');
const parts = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort();
const out = parts.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('');
const target = path.join(root, 'app.js');
const swPath = path.join(root, 'sw.js');
const CACHE_LINE = /^var CACHE = '[^']*';$/m;

// The CACHE name for a given app.js: a fingerprint of every file in sw.js's CORE list.
function cacheName(appJs) {
  const sw = fs.readFileSync(swPath, 'utf8');
  const box = { self: { addEventListener() {} } };
  vm.runInNewContext(sw, box);
  const hash = crypto.createHash('sha256');
  for (const u of box.CORE) {
    const rel = u === './' ? 'index.html' : u;
    const file = path.join(root, rel);
    hash.update(rel + '\0');
    if (rel === 'app.js') hash.update(appJs);
    else if (fs.existsSync(file)) hash.update(fs.readFileSync(file));
    else hash.update('(missing)');
    hash.update('\0');
  }
  return 'schooldays-' + hash.digest('hex').slice(0, 10);
}

const sw = fs.readFileSync(swPath, 'utf8');
if (!CACHE_LINE.test(sw)) { console.error("sw.js has no line like  var CACHE = '...';"); process.exit(1); }
const name = cacheName(out);
const swNew = sw.replace(CACHE_LINE, "var CACHE = '" + name + "';");

if (process.argv.includes('--check')) {
  let bad = false;
  if (fs.readFileSync(target, 'utf8') !== out) { console.error('app.js is not the same as src/app/. Run: node tools/build-app.js'); bad = true; }
  if (sw !== swNew) { console.error('The CACHE name in sw.js is out of date, so the iPads would not fetch the new version. Run: node tools/build-app.js'); bad = true; }
  if (bad) process.exit(1);
  console.log('app.js matches src/app/ and sw.js has the right CACHE name (' + name + ')'); process.exit(0);
}
fs.writeFileSync(target, out);
const changed = sw !== swNew;
if (changed) fs.writeFileSync(swPath, swNew);
console.log('app.js built from', parts.length, 'parts; sw.js CACHE', changed ? 'changed to ' + name : 'already ' + name + ' (nothing the iPads save has changed)');
