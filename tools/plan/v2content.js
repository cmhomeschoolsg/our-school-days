// One-off: the simpler "today + this week" plan (Dec 2026). Run with node from the repo root.
global.window = {}; require('../../data/content.js'); var C = window.CONTENT, fs = require('fs');
function find(list, id) { var r; C.lists[list].sections.forEach(function (s) { s.items.forEach(function (it) { if (it.id === id) r = it; }); }); return r; }
function drop(list, ids) { C.lists[list].sections.forEach(function (s) { s.items = s.items.filter(function (it) { return ids.indexOf(it.id) < 0; }); }); }
function insertAfter(list, afterId, items) { C.lists[list].sections.forEach(function (s) { var i = s.items.findIndex(function (it) { return it.id === afterId; }); if (i >= 0) s.items.splice.apply(s.items, [i + 1, 0].concat(items)); }); }

// ---- The older girl ----
var E = C.lists.emma;
// one list: the "with Mom" rows join her own
var own = E.sections[0], mom = E.sections[1];
own.name = '{emma} Daily'; own.items = own.items.concat(mom.items); E.sections = [own];
// handwriting: two perfect lines a day
Object.assign(find('emma', 'e_copy'), { icon: '✒️', label: 'Handwriting · two perfect lines', mins: 5 });
// reading lessons: optional, for fun
Object.assign(find('emma', 'e_reading'), { opt: true, note: 'optional' });
// recitation: English and Chinese on one row
find('emma', 'e_p_recite').row = 'recite'; find('emma', 'e_p_crecite').row = 'recite';
// Chinese stories: one a day, rotating through all five books
C.loops.L_ezhstory.name = '中文故事 · one story a day';
C.loops.L_ezhstory.items = [
  { id: 'le_zhf', label: '中国寓言', icon: '🦊', open: 'book:zhE' },
  { id: 'le_xgw', label: '小古文', icon: '📜', open: 'book:xgwE' },
  { id: 'le_cy', label: '成语故事', icon: '🏮', open: 'book:cyE' },
  { id: 'le_jr', label: '节日故事', icon: '🏮', open: 'book:jrE' },
  { id: 'le_ssj', label: '搜神记', icon: '🏮', open: 'book:ssjE' }];
Object.assign(find('emma', 'e_zhstory'), { icon: '📜', label: '中文故事 · read a story yourself', mins: 10 });
// maths: one Beauty and Truth lesson a day (arithmetic, geometry or algebra), then 10 minutes of mental maths
C.loops.L_emath.name = 'Maths · one lesson a day';
C.loops.L_emath.items.forEach(function (li) { if (/^lm_ar/.test(li.id)) li.open = 'num:emma'; });
Object.assign(find('emma', 'e_p_math'), { icon: '🔢', label: 'Maths lesson', mins: 30 });
Object.assign(find('emma', 'e_mathtr'), { icon: '🧮', label: 'Mental maths', mins: 10 });
// languages: one English and one 华文 a day, from a short weekly list she does in any order
C.loops.L_eeng = { name: 'English · one a day', items: [
  { id: 'll_dp1', label: 'Dictation', icon: '✍️', open: 'dict:emma' },
  { id: 'll_dp2', label: 'Dictation', icon: '✍️', open: 'dict:emma' },
  { id: 'll_gr1', label: 'Grammar', icon: '🔤', open: 'lang:egram' },
  { id: 'll_comp', label: 'Writing', icon: '📝', open: 'lang:ewrite' }] };
C.loops.L_ezh = { name: '华文 · one a day', items: [
  { id: 'll_cdp1', label: '听写', icon: '✍️', open: 'lang:ztx' },
  { id: 'll_cdp2', label: '听写', icon: '✍️', open: 'lang:ztx' },
  { id: 'll_cci', label: '词语', icon: '字', open: 'lang:zci' },
  { id: 'll_ccomp', label: '作文', icon: '📝', open: 'lang:zcomp' },
  { id: 'll_cj', label: '周记', icon: '📔', open: 'lang:zj' }] };
var lang = find('emma', 'e_p_lang');
Object.assign(lang, { id: 'e_p_eng', icon: '🔤', label: 'English', pick: 'L_eeng', n: 1, mins: 15 });
insertAfter('emma', 'e_p_eng', [{ id: 'e_p_zh', icon: '字', label: '华文', pick: 'L_ezh', n: 1, mins: 15 }]);
// read aloud: 10 minutes from one of her books, recorded
insertAfter('emma', 'e_reading', [{ id: 'e_aloud', icon: '🔊', label: 'Read aloud', open: 'aloud:emma', mins: 10 }]);
// weekly jobs that used to be "with Mom"
C.loops.L_emom.name = 'Weekly jobs';
C.loops.L_emom.items = C.loops.L_emom.items.filter(function (li) { return ['le_cdc1', 'le_cdc2', 'le_dc'].indexOf(li.id) < 0; });
Object.assign(find('emma', 'e_p_mom'), { icon: '🗓️', label: 'Weekly jobs' });
drop('emma', ['e_ccopy', 'e_cjournal', 'e_zhfables', 'e_xgw', 'e_math']);
E.loops = ['L_erecite', 'L_ecrecite', 'L_ezhstory', 'L_emath', 'L_eeng', 'L_ezh', 'L_enarr', 'L_emom'];
// order of her day
var order = ['e_poetry', 'e_p_recite', 'e_p_crecite', 'e_copy', 'e_zi', 'e_zhstory', 'e_p_math', 'e_mathtr', 'e_p_eng', 'e_p_zh', 'e_p_narr', 'e_aloud', 'e_creading', 'e_clit', 'e_p_mom', 'e_reading', 'e_piano', 'e_evening', 'e_cevening'];
own.items.sort(function (a, b) { return order.indexOf(a.id) - order.indexOf(b.id); });
if (own.items.some(function (it) { return order.indexOf(it.id) < 0; })) throw new Error('unordered item');

// ---- The younger girl: recitation on one row ----
find('emily', 'm_p_recite').row = 'recite'; find('emily', 'm_p_crecite').row = 'recite';

fs.writeFileSync('data/content.js', 'window.CONTENT = ' + JSON.stringify(C, null, 1).replace(/^ +/gm, '') + ';\n');
console.log(own.items.map(function (i) { return i.id; }).join(' '));
