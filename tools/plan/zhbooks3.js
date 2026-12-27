// Adds the new Chinese books (史记故事, 世说新语, 千家诗 for the older girl; 古诗, 神话故事 for the younger girl) to the weekly lists.
// The Chinese stories now take turns: 5 of them a week (rot:'zh', rotN.zh = 5), moving along each week.
const fs = require('fs'); global.window = {}; require('../../data/content.js'); const C = window.CONTENT;
const E = C.loops.L_ezhstory, M = C.loops.L_emweekly;
const add = (L, after, it) => { if (L.items.some(x => x.id === it.id)) return; L.items.splice(L.items.findIndex(x => x.id === after) + 1, 0, it); };
add(E, 'le_ssj', { id: 'le_sj', label: '史记故事 · Stories from the Shiji', icon: '📜', open: 'book:sjE' });
add(E, 'le_sj', { id: 'le_ss', label: '世说新语 · Tales of the Wei and Jin', icon: '🖌️', open: 'book:ssE' });
add(E, 'le_ss', { id: 'le_qjs', label: '千家诗 · Poems', icon: '🌸', open: 'book:qjsE' });
E.items.forEach(x => x.rot = 'zh'); E.rotN = { zh: 5 }; E.name = '中文故事 · one a day, taking turns';
add(M, 'lw_ssj', { id: 'lw_gs', open: 'book:gs', label: '古诗 · Chinese Poems', icon: '🌙', mins: 10 });
add(M, 'lw_gs', { id: 'lw_sh', open: 'book:sh', label: '神话故事 · Chinese Myths', icon: '🐲', mins: 15 });
M.items.forEach(x => { if (['lw_zhfables', 'lw_xgw', 'lw_cy', 'lw_jr', 'lw_ssj', 'lw_gs', 'lw_sh'].includes(x.id)) x.rot = 'zh'; });
M.rotN = { zh: 5 };
fs.writeFileSync('data/content.js', 'window.CONTENT = ' + JSON.stringify(C, null, 1).replace(/^ +/gm, '') + ';\n');
console.log(E.items.map(x => x.id).join(' '), '|', M.items.map(x => x.id + (x.rot ? '*' : '')).join(' '));
