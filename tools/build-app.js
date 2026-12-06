// Builds app.js from its parts in src/app/, in file-name order. Edit the parts, then run:  node tools/build-app.js
// The parts are pieces of one program (they share its variables), so each part on its own is not a whole program.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '..', 'src', 'app');
const out = fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort().map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('');
const target = path.join(__dirname, '..', 'app.js');
if (process.argv.includes('--check')) {
  if (fs.readFileSync(target, 'utf8') !== out) { console.error('app.js is not the same as src/app/. Run: node tools/build-app.js'); process.exit(1); }
  console.log('app.js matches src/app/'); process.exit(0);
}
fs.writeFileSync(target, out);
console.log('app.js built from', fs.readdirSync(dir).filter(f => f.endsWith('.js')).length, 'parts');
