// Example words for each 识字 character, chosen by how often they are really used (Dong Chinese / chinese-lexicon:
// word counts in films and books, HSK levels; definitions from CC-CEDICT), with a short English meaning.
// Run: NODE_PATH=/tmp/lex/node_modules node tools/zi/words.js   (writes data/zi.js words, and data/hz/*.json meanings)
const fs = require('fs'), path = require('path');
const L = require('chinese-lexicon');
const ROOT = path.join(__dirname, '..', '..');
global.window = {}; require(path.join(ROOT, 'data/zi.js')); const Z = window.ZI;
const ALL = new Set(); for (const k in Z.lists) Z.lists[k].lessons.forEach(l => [...(l[2] + l[3])].forEach(c => ALL.add(c)));
const BAD = /^(surname|variant of|old variant|archaic variant|see |used in|\(literary\)|\(archaic\)|\(old\)|\(Tw\)|\(dialect\)|\(slang\)|\(vulgar\)|\(Internet slang\)|\(Buddhism\)|\(Taoism\)|\(Cantonese\)|\(classical\)|\(onom\.\)|abbr\. for|\(abbr\.|name of|\(math\.\)|\(chemistry\)|\(medicine\)|\(TCM\)|\(computing\)|\(physics\)|\(linguistics\)|\(botany\)|\(zoology\)|\(military\)|\(finance\)|\(law\)|\(sports\)|\(geology\)|\(biology\)|\(astronomy\))/i;
const RUDE = /(cuckold|insult|derog|idiot|fool|stupid|moron|crap|bloody|sex|penis|vagina|kill|murder|corpse|whore|prostitut|bastard|fuck|shit|ass\b|damn|drug|opium|gamble|suicide|gay|bitch|fart)/i;
const MONTH = /^(January|February|March|April|May|June|July|August|September|October|November|December|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/;
function rank(e) {
  const s = e.statistics || {}, m = s.movieWordRank || 3e5, b = s.bookWordRank || 3e5;
  let r = Math.sqrt(m * b);   // common in both everyday speech (films) and books
  if (e.simp.length > 2) r *= 2;
  if (s.hskLevel && s.hskLevel <= 3) r /= 3; else if (s.hskLevel && s.hskLevel <= 5) r /= 1.6;
  return r;
}
function gloss(w, e) {
  const es = L.getEntries(w).filter(x => x.simp === w), good = es.find(x => (x.definitions || []).some(d => !/^\(/.test(d) && !/^CL:/.test(d)));
  if (good) e = good;
  const ds0 = (e.definitions || []).filter(d => !/^CL:/.test(d)).map(d => d.replace(/\s*\[[^\]]*\]/g, '').replace(/[\u4e00-\u9fff]+\|/g, '').trim());
  const ds = ds0.map(d => d.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean).map(d => d.length > 40 ? d.slice(0, 38).replace(/\s+\S*$/, '') + '…' : d);
  if (!ds.length) return ds0[0] || '';
  let g = ''; for (const d of ds) { if ((g + '; ' + d).length > 38 && g) break; g = g ? g + '; ' + d : d; } return g;
}
const hex = w => [...w].map(ch => ch.codePointAt(0).toString(16)).join('-');
const words = {}, more = {};
for (const c of ALL) {
  const seen = new Set(), cand = [];
  for (const e of L.allEntries) {
    const w = e.simp; if (!w || w.length < 2 || w.length > 3 || !w.includes(c) || seen.has(w)) continue;
    if (!/^[一-鿿]+$/.test(w) || /^[A-Z]/.test(e.pinyin || '')) continue;
    const defs = (e.definitions || []).filter(d => !/^CL:/.test(d)); if (!defs.length || BAD.test(defs[0]) || defs.some(d => RUDE.test(d))) continue;
    const s = e.statistics || {}; if (!s.movieWordRank && !s.bookWordRank) continue;
    let r = rank(e); if ([...w].some(ch => ch !== c && !ALL.has(ch))) r *= 3;
    seen.add(w); cand.push({ w, r, py: (e.pinyin || '').replace(/\u200b/g, ' '), e });
  }
  cand.sort((a, b) => a.r - b.r);
  more[c] = cand.slice(0, 8).map(x => [x.w, x.py, gloss(x.w, x.e)]);
  words[c] = cand.slice(0, 3).map(x => { const o = [x.w, x.py]; const rec = fs.existsSync(path.join(ROOT, 'data/audio', hex(x.w) + '.mp3')); o.push(rec ? 1 : 0, gloss(x.w, x.e)); return o; });
}
module.exports = { words, L, ALL };
function writeAll() {
  // 1. words in data/zi.js: three common words per character; characters with fewer keep their old ones too
  let n = 0;
  for (const c of ALL) {
    let w = words[c]; const old = Z.words[c] ? (Array.isArray(Z.words[c]) ? Z.words[c] : (Z.words[c].v1 || Z.words[c].v2 || [])) : [];
    if (w.length < 2) old.forEach(o => { if (w.length < 3 && !w.some(x => x[0] === o[0])) { const e = L.getEntries(o[0])[0]; w.push([o[0], o[1], o[2] ? 1 : 0, e ? gloss(o[0], e) : '']); } });
    Z.words[c] = w.map(x => x[2] ? x : [x[0], x[1], 0, x[3]]); n++;
  }
  const src = fs.readFileSync(path.join(ROOT, 'data/zi.js'), 'utf8');
  const head = src.slice(0, src.indexOf('window.ZI ='))
    .replace(/\/\/ Pinyin and example words:[\s\S]*?\n(?=\/\/ Recordings)/, '// Pinyin: word pinyin from CC-CEDICT, single-character pinyin from Unihan (mozillazg/pinyin-data).\n// Example words (since Dec 2026): the three most used words with each character, by word counts in films and books\n// (Dong Chinese chinese-lexicon statistics, github.com/peterolson/chinese-lexicon), with English from CC-CEDICT.\n');
  fs.writeFileSync(path.join(ROOT, 'data/zi.js'), head + 'window.ZI = ' + JSON.stringify(Z) + ';\n');
  // 2. per-character meaning, readings, traditional form and how it was formed (Dong Chinese) in data/hz/<code>.json
  let m = 0;
  for (const c of ALL) {
    const f = path.join(ROOT, 'data/hz', c.codePointAt(0).toString(16) + '.json'); if (!fs.existsSync(f)) continue;
    const d = JSON.parse(fs.readFileSync(f, 'utf8')), es = L.getEntries(c).filter(x => x.simp === c);
    const rd = []; es.forEach(e => { if (/^[A-Z]/.test(e.pinyin)) return; const ds = (e.definitions || []).filter(x => !/^CL:|^(old )?variant of|^surname/.test(x)).map(x => x.replace(/\s*\[[^\]]*\]/g, '').replace(/[\u4e00-\u9fff]+\|/g, '')); if (ds.length) rd.push([e.pinyin, ds.slice(0, 8).join('; ')]); });
    d.rd = rd; const e0 = es[0];
    if (e0 && e0.trad && e0.trad !== c) d.trad = e0.trad; else delete d.trad;
    const et = e0 && (e0.simpEtymology || e0.tradEtymology);
    if (et && et.notes) { d.dong = { n: et.notes.replace(/\s+/g, ' ').trim(), c: (et.components || []).map(x => [x.char, x.type, (x.definition || '').replace(/;.*$/, ''), x.pinyin || '']) }; m++; } else delete d.dong;
    d.more = more[c];
    fs.writeFileSync(f, JSON.stringify(d));
  }
  console.log('words for', n, 'characters; how-it-was-formed notes for', m);
}
if (process.argv[2] === 'write') writeAll();
if (require.main === module) {
  const show = process.argv[2]; if (show && show !== 'write') { for (const c of show) console.log(c, JSON.stringify(words[c]), '| old:', JSON.stringify(Z.words[c])); process.exit(0); }
}
