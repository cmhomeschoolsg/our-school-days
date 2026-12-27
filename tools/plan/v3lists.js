// v3: no Together list. Each girl has one list in four parts of the day: Morning, Lessons, Afternoon, Evening.
// Charlotte Mason: lessons in the morning; handwork, drawing and practising in the afternoon; evenings free.
// Together jobs and loops are copied for each girl with their own ids (e…/m… prefixes), so ticks stay separate.
// app.js migrates old ticks (t_…, lr_…, ls_…, lc_…, lk_…) to both girls once (S.mig3).
const fs = require('fs'); global.window = {}; require('../../data/content.js'); const C = window.CONTENT;
const T = C.lists.together, E = C.lists.emma, M = C.lists.emily;
const all = l => l.sections.flatMap(s => s.items);
const get = (l, id) => { const x = all(l).find(i => i.id === id); if (!x) throw id; return JSON.parse(JSON.stringify(x)); };
const tget = id => get(T, id);
const copyLoop = (lk, p, name) => { const L = JSON.parse(JSON.stringify(C.loops[lk])); L.items.forEach(i => i.id = p + i.id); if (name) L.name = name; return L; };
for (const [p, w] of [['e', 'E'], ['m', 'M']]) {
  C.loops['L_' + p + 'rhythm'] = copyLoop('L_rhythm', p, 'Rhythm');
  C.loops['L_' + p + 'sing'] = copyLoop('L_sing', p, 'Singing');
  C.loops['L_' + p + 'creative'] = copyLoop('L_creative', p, 'Creative · two a day');
  C.loops['L_' + p + 'extra'] = copyLoop('L_kmom', p, 'Malay, object lesson, physical geography · one a day');
}
const morning = p => [
  Object.assign(tget('t_stretch'), { id: p + '_stretch' }),
  Object.assign(tget('t_p_rhythm'), { id: p + '_p_rhythm', pick: 'L_' + p + 'rhythm', label: 'Rhythm' }),
  Object.assign(tget('t_p_sing'), { id: p + '_p_sing', pick: 'L_' + p + 'sing', label: 'Singing' }),
  Object.assign(tget('t_verse'), { id: p + '_verse' }),
  Object.assign(tget('t_bible'), { id: p + '_bible' }),
];
const afternoon = p => [
  Object.assign(tget('t_p_creative'), { id: p + '_p_creative', pick: 'L_' + p + 'creative', label: 'Creative' }),
  { id: p + '_p_extra', pick: 'L_' + p + 'extra', n: 1, label: 'Malay / Object lesson / Physical geography', icon: '🌋' },
];
const evening = (l, a, b) => { const x = get(l, a), y = get(l, b); return Object.assign(x, { label: 'Evening reading', note: [x.note, y.note].filter(Boolean).join(' · ').replace(/ · no narration(?= · )/, '') }); };

// ----- The older girl -----
const ezh = C.loops.L_ezh, emom = C.loops.L_emom;
['le_oral', 'le_listen'].forEach(id => { const i = emom.items.find(x => x.id === id); if (i && !ezh.items.some(x => x.id === id)) ezh.items.push(i); });
ezh.name = '华文 · two a day';
const ezhRow = Object.assign(get(E, 'e_p_zh'), { n: 2 });
E.sections = [
  { name: 'Morning', items: [...morning('e'), get(E, 'e_poetry')] },
  { name: 'Lessons', items: ['e_p_recite', 'e_p_crecite', 'e_copy', 'e_zi', 'e_p_math', 'e_mathtr', 'e_p_eng'].map(id => get(E, id)).concat([ezhRow], ['e_p_narr', 'e_zhstory', 'e_aloud', 'e_reading'].map(id => get(E, id))) },
  { name: 'Afternoon', items: [...afternoon('e'), get(E, 'e_piano')] },
  { name: 'Evening', items: [evening(E, 'e_evening', 'e_cevening')] },
];
delete C.loops.L_emom;
E.loops = ['L_erhythm', 'L_esing', 'L_erecite', 'L_ecrecite', 'L_emath', 'L_eeng', 'L_ezh', 'L_enarr', 'L_ezhstory', 'L_ecreative', 'L_eextra'];

// ----- The younger girl -----
const W = C.loops.L_emweekly;
const zhIds = ['lw_zhfables', 'lw_xgw', 'lw_cy', 'lw_jr', 'lw_ssj', 'lw_gs', 'lw_sh'];
C.loops.L_mzhstory = { name: '中文故事 · one a day', items: zhIds.map(id => W.items.find(i => i.id === id)).concat([W.items.find(i => i.id === 'lw_news')]), rotN: { zh: 4 } };
const rd = C.loops.L_read.items.map(i => Object.assign(JSON.parse(JSON.stringify(i)), { id: 'm' + i.id }));
C.loops.L_mnarr = { name: 'Narration · two a day', items: W.items.filter(i => !zhIds.includes(i.id) && i.id !== 'lw_news').map(i => { const x = Object.assign({}, i); delete x.rot; return x; }).concat(rd) };
delete C.loops.L_emweekly;
M.sections = [
  { name: 'Morning', items: [...morning('m'), get(M, 'm_poetry'), get(M, 'm_cpoetry')] },
  { name: 'Lessons', items: ['m_copy', 'm_ccopy', 'm_zi', 'm_math', 'm_mathp', 'm_reading', 'm_p_recite', 'm_p_crecite'].map(id => get(M, id)).concat([
    { id: 'm_p_zhstory', pick: 'L_mzhstory', n: 1, label: '中文故事', icon: '🏮', mins: 15 },
    { id: 'm_p_narr', pick: 'L_mnarr', n: 2, label: 'Narration', icon: '🗣️', mins: 15 }]) },
  { name: 'Afternoon', items: [...afternoon('m'), get(M, 'm_piano')] },
  { name: 'Evening', items: [evening(M, 'm_evening', 'm_cevening')] },
];
M.loops = ['L_mrhythm', 'L_msing', 'L_mrecite', 'L_mcrecite', 'L_mzhstory', 'L_mnarr', 'L_mcreative', 'L_mextra'];

// ----- Together goes -----
delete C.lists.together;
['L_rhythm', 'L_sing', 'L_creative', 'L_kmom', 'L_read'].forEach(k => delete C.loops[k]);
fs.writeFileSync('data/content.js', 'window.CONTENT = ' + JSON.stringify(C, null, 1).replace(/^ +/gm, '') + ';\n');
for (const l of [E, M]) { console.log('==', l.name); l.sections.forEach(s => console.log(' ', s.name + ':', s.items.map(i => i.label + (i.n ? '×' + i.n : '')).join(' | '))); }
console.log(C.loops.L_mnarr.items.map(i => i.label).join(' | '));
console.log(C.loops.L_ezh.items.map(i => i.label).join(' | '));
console.log(C.lists.emily.sections[3].items[0].note, '/', C.lists.emma.sections[3].items[0].note);
