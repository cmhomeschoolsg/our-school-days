/* Maths, Beauty & Truth way (trial).
   The family's own Beauty & Truth Math guide (Arithmetic, Year 1), with practice from Strayer-Upton.
   The guide is kept locked (data/bt/*.bin, AES-GCM) because this site is public; the family code unlocks it
   on each device. A lesson is a row of cards shown one at a time. On a question she thinks first,
   then answers; she can try again, ask for help, and only then see the answer. */
(function () {
  var A = function () { return window.SDapp; };
  var G = null, KEY = null, LOADING = false, ERR = '';
  var U = { who: 'emily', view: 'home', t: 0, w: 0, d: 0, ci: 0, cs: {}, pages: null };
  function esc(s) { return A().esc(s); }
  function refresh(top) { A().refresh(top); }
  // ---------- unlocking ----------
  function b64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function getBin(url) { return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('missing ' + url); return r.arrayBuffer(); }); }
  function dec(buf) { var u = new Uint8Array(buf); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, KEY, u.slice(12)); }
  function unlock(code) {
    if (LOADING) return; LOADING = true; ERR = ''; refresh();
    fetch('data/bt/salt.txt', { cache: 'no-cache' }).then(function (r) { return r.text(); }).then(function (salt) {
      return crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']).then(function (base) {
        return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(salt.trim()), iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      });
    }).then(function (k) { KEY = k; return getBin('data/bt/guide.bin'); }).then(dec).then(function (plain) {
      G = JSON.parse(new TextDecoder().decode(plain)); try { localStorage.setItem('btcode', code); } catch (e) {}
      LOADING = false; refresh();
    }).catch(function () { LOADING = false; KEY = null; ERR = 'That code did not open it. Check it and try again.'; try { localStorage.removeItem('btcode'); } catch (e) {} refresh(); });
  }
  function lockView() {
    var saved = null; try { saved = localStorage.getItem('btcode'); } catch (e) {}
    if (saved && !LOADING && !ERR) { setTimeout(function () { unlock(saved); }, 0); return '<p class="muted">Opening the guide…</p>'; }
    if (LOADING) return '<p class="muted">Opening the guide…</p>';
    return '<div class="bt-page"><p class="bt-say" style="font-size:18px">This page uses your Beauty & Truth guide, which is kept locked because the app is on the open internet. Type your family code once on this device to open it.</p>' +
      '<input id="bt-code" class="input" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Family code" style="width:100%;font-size:18px;padding:10px;margin:6px 0 10px">' +
      (ERR ? '<p style="color:#c8553d">' + esc(ERR) + '</p>' : '') + '<button class="btn" data-act="bt-unlock">Open the guide</button></div>';
  }
  // ---------- records ----------
  function rec() { var S = A().S(); S.btm = S.btm || {}; S.btm[U.who] = S.btm[U.who] || { done: {}, log: {} }; return S.btm[U.who]; }
  function dayKey(t, w, d) { return 't' + (t + 1) + 'w' + (w + 1) + 'd' + (d + 1); }
  function curWeek() { return G.terms[U.t].weeks[U.w]; }
  function curDay() { return curWeek().days[U.d]; }
  function st(i) { var k = (i == null ? U.ci : i) + ''; return U.cs[k] = U.cs[k] || {}; }
  function log(ok, given) {
    var R = rec(), k = dayKey(U.t, U.w, U.d); R.log[k] = R.log[k] || { d: A().today(), res: {} };
    var r = R.log[k].res[U.ci] = R.log[k].res[U.ci] || [null, []];
    if (given != null) r[1].push(given);
    if (ok != null && r[0] == null) r[0] = ok;
    A().save();
  }
  function bScore(lg) { var r = lg.res || {}, k = Object.keys(r).filter(function (x) { return r[x][0] != null; }); if (!k.length) return ''; var ok = k.filter(function (x) { return r[x][0]; }).length; return ok + ' of ' + k.length + ' right first time'; }
  // ---------- answering ----------
  function isNum(c) { return c.a != null && /^\d+$/.test(c.a); }
  function helpText(c) {
    var a = +c.a;
    if (/\d+\s*[+]\s*\d+/.test(c.q) || /altogether|in all|combined|both|more came|total/i.test(c.q)) return 'Use your sticks, beads or the number chart. Put the two amounts together and count.';
    if (/\d+\s*[-−]\s*\d+/.test(c.q) || /left|remain|still|took|ate|gave|away|fewer|how many more/i.test(c.q)) return 'Show the first amount with your things, take some away, and count what is left.';
    return a > 20 ? 'Start with the tens, then the units.' : 'Count it out with your fingers or things on the table.';
  }
  function feedback(c, s) {
    if (s.done) return '<div class="bt-fb ' + (s.ok ? 'ok' : 'show') + '"><b>' + (s.ok ? (s.tries ? 'Yes! You got there.' : 'Yes!') : 'The answer: ' + esc(c.ans || c.a)) + '</b>' + (s.ok && c.ans && c.ans !== c.a ? '<p>' + esc(c.ans) + '</p>' : '') + (c.why ? '<p>' + esc(c.why) + '</p>' : '') + '</div>';
    if (!s.tries) return '';
    return '<div class="bt-fb no"><b>Not yet. Look again and think.</b>' + (s.help ? '<p>' + esc(helpText(c)) + '</p>' : '') + '</div><div class="btns">' +
      (!s.help ? '<button class="btn ghost small" data-act="bt-hint">A little help</button>' : '') + (s.tries >= 2 ? '<button class="btn ghost small" data-act="bt-show">Show me the answer</button>' : '') + '</div>';
  }
  function tiles(c, s) {
    if (isNum(c)) {
      var a = +c.a;
      if (a <= 20) { var hi = a <= 10 ? 10 : 20, h = ''; for (var i = 0; i <= hi; i++) h += '<button class="bt-tile" data-act="bt-ans" data-v="' + i + '">' + i + '</button>'; return '<div class="bt-tiles">' + h + '</div>'; }
      var v = s.typed || '';
      return '<div class="bt-typed">' + (v ? esc(v) : '&nbsp;') + '</div><div class="bt-tiles bt-pad">' + '1 2 3 4 5 6 7 8 9 ⌫ 0 ✓'.split(' ').map(function (k) { return '<button class="bt-tile" data-act="bt-key" data-v="' + k + '">' + k + '</button>'; }).join('') + '</div>';
    }
    // an answer in words: she says it, then checks it herself
    if (!s.peek) return '<p class="small muted" style="text-align:center">Say your answer to Mum (or write it), then check.</p><div class="btns" style="justify-content:center"><button class="btn" data-act="bt-peek">Check my answer</button></div>';
    return '<div class="bt-fb show"><b>' + esc(c.ans) + '</b>' + (c.why ? '<p>' + esc(c.why) + '</p>' : '') + '</div>' +
      (s.self == null ? '<div class="btns" style="justify-content:center"><button class="btn" data-act="bt-self" data-v="1">✓ I had it</button><button class="btn ghost" data-act="bt-self" data-v="0">✗ Not this time</button></div>' : '<p class="small muted" style="text-align:center">' + (s.self ? 'Well done.' : 'Now you know it.') + '</p>');
  }
  function redo(s) { return (s.ready || s.done || s.peek || s.tries || s.typed || (s.mat && s.mat.length) || s.bdone) ? '<div class="btns bt-redo"><button class="btn ghost small" data-act="bt-redo">↺ Oops, do this one again</button></div>' : ''; }
  function askBlock(c, s) { return askBlock0(c, s) + redo(s); }
  function askBlock0(c, s) {
    if (s.done) return feedback(c, s);
    if (!s.ready) return '<div class="bt-think"><span>🤔</span><p>Think about it first. Use your fingers, or things on the table, if you like.</p><button class="btn" data-act="bt-ready">I have thought. Let me answer</button></div>';
    return tiles(c, s) + (isNum(c) ? feedback(c, s) : '');
  }
  function say(t, big) { return t ? '<p class="bt-say' + (big ? ' head' : '') + '">' + esc(t) + '</p>' : ''; }
  function mumBox(t) { return t ? '<div class="bt-mum"><b>For Mum</b>' + say(t) + '</div>' : ''; }
  function card(c, i) { return mumBox(c.pre) + card0(c, i) + (c.t !== 'think' ? scenes(c.scene, false) : '') + mumBox(c.post); }
  // ---------- pictures of what is on the table ----------
  var COIN = { penny: [19.05, 'penny', '1¢', 'cu'], nickel: [21.21, 'nickel', '5¢', 'ag'], dime: [17.91, 'dime', '10¢', 'ag'], quarter: [24.26, 'quarter', '25¢', 'ag'], half: [30.61, 'half dollar', '50¢', 'ag'], dollar: [26.49, 'dollar coin', '$1', 'au'] };
  function coinSVG(k, label) {
    if (k === 'bill') return '<span class="bt-cn"><svg width="96" height="42" viewBox="0 0 96 42"><rect x="1" y="1" width="94" height="40" rx="3" fill="#cfe0c3" stroke="#5d7a4a" stroke-width="2"/><rect x="6" y="6" width="84" height="30" rx="2" fill="none" stroke="#5d7a4a"/><ellipse cx="48" cy="21" rx="11" ry="12" fill="#a9c39a" stroke="#5d7a4a"/><text x="14" y="17" font-size="9" font-weight="800" fill="#3e5531">1</text><text x="78" y="33" font-size="9" font-weight="800" fill="#3e5531">1</text></svg>' + (label ? '<small>dollar bill<br>$1</small>' : '') + '</span>';
    var C = COIN[k] || COIN.penny, d = Math.round(C[0] * 2.5), r = d / 2, id = 'g' + C[3];
    var stops = C[3] === 'cu' ? ['#e2a172', '#b8683a', '#7e4320'] : C[3] === 'au' ? ['#f3dc8a', '#cfa73e', '#8f6c1c'] : ['#fbfbfb', '#c9c9c9', '#8d8d8d'];
    var svg = '<svg width="' + d + '" height="' + d + '" viewBox="0 0 ' + d + ' ' + d + '"><defs><radialGradient id="' + id + '" cx="38%" cy="35%" r="70%"><stop offset="0" stop-color="' + stops[0] + '"/><stop offset=".65" stop-color="' + stops[1] + '"/><stop offset="1" stop-color="' + stops[2] + '"/></radialGradient></defs>' +
      '<circle cx="' + r + '" cy="' + r + '" r="' + (r - 1) + '" fill="url(#' + id + ')" stroke="' + stops[2] + '" stroke-width="1.5"/>' +
      '<circle cx="' + r + '" cy="' + r + '" r="' + (r - 4) + '" fill="none" stroke="' + stops[2] + '" stroke-opacity=".5" stroke-dasharray="' + (k === 'dime' || k === 'quarter' || k === 'half' ? '1.5 1.5' : '0') + '"/>' +
      '<ellipse cx="' + (r * 1.02) + '" cy="' + (r * 0.95) + '" rx="' + (r * 0.32) + '" ry="' + (r * 0.4) + '" fill="' + stops[2] + '" fill-opacity=".28"/><circle cx="' + (r * 0.98) + '" cy="' + (r * 0.62) + '" r="' + (r * 0.17) + '" fill="' + stops[2] + '" fill-opacity=".28"/></svg>';
    return '<span class="bt-cn">' + svg + (label ? '<small>' + C[1] + '<br>' + C[2] + '</small>' : '') + '</span>';
  }
  function coinGroup(g, arr, label) {
    var all = []; g.forEach(function (x) { for (var i = 0; i < x[1]; i++) all.push(x[0]); });
    var inner = all.map(function (k) { return coinSVG(k, label); }).join('');
    return '<div class="bt-cg ' + (arr || 'row') + (arr === 'tri' && all.length === 3 ? ' tri3' : '') + '">' + inner + '</div>';
  }
  function stick(cls) { return '<i class="bt-st' + (cls || '') + '"></i>'; }
  function scene(s, hideLabels) {
    var h = '';
    if (s.k === 'coins') h = s.g.map(function (g, i) { return '<div class="bt-pile">' + coinGroup(g, (s.arrs && s.arrs[i]) || s.arr, !hideLabels) + (s.tags ? '<b>' + esc(s.tags[i]) + '</b>' : '') + '</div>'; }).join('');
    else if (s.k === 'sticks') {
      var b = '', l = '', l2 = '';
      for (var i = 0; i < (s.b || 0); i++) { var x = ''; for (var j = 0; j < 10; j++) x += stick(' tight'); b += '<span class="bt-bundle">' + x + '<em></em></span>'; }
      for (i = 0; i < (s.s || 0); i++) l += stick(); for (i = 0; i < (s.s2 || 0); i++) l2 += stick();
      h = (b ? '<div class="bt-pile">' + b + '</div>' : '') + (l ? '<div class="bt-pile"><div class="bt-cg row">' + l + '</div></div>' : '') + (l2 ? '<div class="bt-pile"><div class="bt-cg row">' + l2 + '</div></div>' : '');
    } else if (s.k === 'beads') {
      var bb = ''; for (i = 0; i < (s.b || 0); i++) { var y = ''; for (j = 0; j < 10; j++) y += '<i class="bt-bd"></i>'; bb += '<span class="bt-chain">' + y + '</span>'; }
      var lb = ''; for (i = 0; i < (s.n || 0); i++) lb += '<i class="bt-bd"></i>';
      h = (bb ? '<div class="bt-pile">' + bb + '</div>' : '') + (lb ? '<div class="bt-pile"><div class="bt-cg row">' + lb + '</div></div>' : '');
    } else if (s.k === 'counters') { var cc = ''; for (i = 0; i < s.n; i++) cc += '<i class="bt-ct ' + esc(s.c) + '"></i>'; h = '<div class="bt-pile"><div class="bt-cg row">' + cc + '</div></div>'; }
    else if (s.k === 'frame') {
      for (var f = 0; f < (s.n || 1); f++) {
        var fill = (s.fill || [])[f] || [0, 'red'], cells = '';
        for (i = 0; i < 10; i++) cells += '<span>' + (i < fill[0] ? '<i class="bt-ct ' + esc(fill[1]) + '"></i>' : '') + '</span>';
        h += '<div class="bt-pile"><div class="bt-frame ' + (s.dir === 'v' ? 'v' : 'h') + '">' + cells + '</div></div>';
      }
    } else if (s.k === 'cards') h = '<div class="bt-pile"><div class="bt-cg row">' + s.v.map(function (v) { return /^[+−-]$/.test(v) ? '<span class="bt-sign">' + esc(v) + '</span>' : '<span class="bt-ncard">' + esc(v) + '</span>'; }).join('') + '</div></div>';
    return h ? '<div class="bt-scene">' + h + '</div>' : '';
  }
  function scenes(list, hideLabels) { return list && list.length ? '<div class="bt-table"><span class="bt-tlabel">On the table</span>' + list.map(function (s) { return scene(s, hideLabels); }).join('') + '</div>' : ''; }
  // ---------- the mat: she lays coins, sticks, beads or counters out herself ----------
  var MATOFF = null;
  var IVAL = { penny: 1, nickel: 5, dime: 10, quarter: 25, half: 50, dollar: 100, bill: 100, stick: 1, bundle: 10, bead: 1, chain: 10, counter: 1 };
  var BRK = { nickel: [['penny', 5]], dime: [['nickel', 2]], quarter: [['dime', 2], ['nickel', 1]], half: [['quarter', 2]], dollar: [['quarter', 4]], bill: [['quarter', 4]], bundle: [['stick', 10]], chain: [['bead', 10]] };
  var STEP = { penny: 9, nickel: 10, dime: 8.5, quarter: 11, half: 13, dollar: 12, bill: 15, stick: 3.2, bundle: 11, bead: 4, chain: 4.5, counter: 6 };
  var CNAME = { penny: 'penny', nickel: 'nickel', dime: 'dime', quarter: 'quarter', half: 'half dollar', dollar: 'dollar coin', bill: 'dollar bill' };
  function isCoin(k) { return !!CNAME[k]; }
  function itemHTML(k, label) {
    if (isCoin(k)) return coinSVG(k, label);
    var j, x = '';
    if (k === 'stick') x = stick('');
    else if (k === 'bundle') { for (j = 0; j < 10; j++) x += stick(' tight'); x = '<span class="bt-bundle">' + x + '<em></em></span>'; }
    else if (k === 'bead') x = '<i class="bt-bd"></i>';
    else if (k === 'chain') { for (j = 0; j < 10; j++) x += '<i class="bt-bd"></i>'; x = '<span class="bt-chain">' + x + '</span>'; }
    else x = '<i class="bt-ct red"></i>';
    var nm = { stick: 'a stick', bundle: 'ten bundle', bead: 'a bead', chain: 'ten beads', counter: 'a counter' }[k];
    return '<span class="bt-cn bt-mi">' + x + (label ? '<small>' + nm + '</small>' : '') + '</span>';
  }
  function nextSpot(m, k) {
    if (!m.length) return { x: 6, y: k === 'stick' || k === 'bundle' || k === 'chain' ? 28 : 18 };
    var L = m[m.length - 1], x = L.x + Math.max(STEP[L.k], STEP[k]) * (L.k === k ? 1 : 1.4), y = L.y;
    if (x > 94) { x = 6; y = L.y + 30; } if (y > 86) y = 86;
    return { x: x, y: y };
  }
  function layout(items) { var m = []; items.forEach(function (it) { for (var i = 0; i < it[1]; i++) { var p = nextSpot(m, it[0]); m.push({ k: it[0], x: p.x, y: p.y }); } }); return m; }
  function matSum(m) { return (m || []).reduce(function (a, x) { return a + IVAL[x.k]; }, 0); }
  function matOK(b, m) {
    m = m || []; if (!m.length) return false;
    if (b.cnt) { var c = {}; m.forEach(function (x) { c[x.k] = (c[x.k] || 0) + 1; }); var ks = Object.keys(c).concat(Object.keys(b.cnt)); return ks.every(function (k) { return (c[k] || 0) === (b.cnt[k] || 0); }); }
    if (matSum(m) !== b.val || !m.every(function (x) { return b.kinds.indexOf(x.k) >= 0; })) return false;
    if (b.tidy && m.filter(function (x) { return x.k === 'stick' || x.k === 'bead'; }).length >= 10) return 'tidy';
    return true;
  }
  function mspec(c) { return c.grp != null ? c.setup : c.build; }
  function mstate(c, s) {
    if (c.grp == null) return s;
    var g = U.cs['g' + c.grp]; if (!g) g = U.cs['g' + c.grp] = { mat: layout(c.setup.items), matOpen: true };
    return g;
  }
  function upTarget(b, sel) {
    var ks = sel.map(function (x) { return x.k; }), v = matSum(sel);
    if (b.set === 'sticks' || b.set === 'beads') { var one = b.set === 'sticks' ? 'stick' : 'bead', ten = b.set === 'sticks' ? 'bundle' : 'chain'; return sel.length === 10 && ks.every(function (k) { return k === one; }) && b.kinds.indexOf(ten) >= 0 ? ten : null; }
    if (b.set !== 'coins' && !isCoin(ks[0])) return null;
    var big = Math.max.apply(null, ks.map(function (k) { return IVAL[k]; }));
    var t = null; (b.kinds || []).forEach(function (k) { if (isCoin(k) && IVAL[k] === v && IVAL[k] > big) t = k; });
    return t;
  }
  function matBlock(c, s) {
    var b = mspec(c), ms = mstate(c, s), check = b.val != null || b.cnt, set = b.set || 'coins';
    var word = { coins: 'coins', sticks: 'sticks', beads: 'beads', counters: 'counters' }[set];
    if (!check && !ms.matOpen) return '<div class="btns" style="justify-content:center;margin:6px 0"><button class="btn ghost small" data-act="bt-matopen">' + { coins: '🪙', sticks: '🥢', beads: '📿', counters: '🔴' }[set] + ' Use ' + word + ' to help me think</button></div>';
    var m = ms.mat || [], done = ms.bdone, sel = ms.sel || [];
    var h = '<div class="bt-matwrap"><div class="bt-mat' + (done ? ' locked' : '') + '">' + (m.length ? '' : '<span class="bt-mathint">' + (done ? '' : 'Drag ' + word + ' here') + '</span>') +
      m.map(function (x, i) { return '<span class="bt-mc' + (sel.indexOf(i) >= 0 ? ' sel' : '') + '" data-i="' + i + '" style="left:' + x.x + '%;top:' + x.y + '%">' + itemHTML(x.k, false) + '</span>'; }).join('') + '</div>';
    if (!done) {
      if (sel.length) {
        var picked = sel.map(function (i) { return m[i]; }).filter(Boolean), up = picked.length > 1 ? upTarget(b, picked) : null, h2 = '';
        if (picked.length === 1 && BRK[picked[0].k]) h2 += '<button class="btn small" data-act="bt-mbreak">' + (picked[0].k === 'bundle' ? 'Undo the bundle' : picked[0].k === 'chain' ? 'Undo the ten' : 'Change it for smaller coins') + '</button>';
        if (up) h2 += '<button class="btn small" data-act="bt-mup" data-v="' + up + '">' + (up === 'bundle' ? 'Bundle these ten' : up === 'chain' ? 'Make a ten' : 'Change these for one ' + CNAME[up]) + '</button>';
        if (picked.length > 1 && !up) h2 += '<span class="small muted">' + (set === 'coins' ? 'These don’t change for one bigger coin.' : 'Pick exactly ten loose ones to make a ten.') + '</span>';
        h += '<div class="btns bt-selbar">' + h2 + '<button class="btn ghost small" data-act="bt-munsel">Let go</button></div>';
      }
      h += '<div class="bt-tray">' + b.kinds.filter(function (k) { return !(b.tidy && (k === 'bundle' || k === 'chain')); }).map(function (k) { return '<span class="bt-trayc" data-k="' + k + '">' + itemHTML(k, true) + '</span>'; }).join('') + '</div>' +
        '<p class="small muted" style="text-align:center;margin:4px 0">Drag onto the mat, or tap to add. Drag off the mat to take away. Tap things on the mat to pick them, then change them ' + (set === 'coins' ? 'up or down' : 'into a ten, or back') + '.</p>';
    }
    if (check) {
      if (!done) h += '<div class="btns" style="justify-content:center">' + (m.length ? '<button class="btn" data-act="bt-bcheck">I’m done. Check it</button><button class="btn ghost small" data-act="bt-bclear">Clear the mat</button>' : '') + (ms.btries >= 2 ? '<button class="btn ghost small" data-act="bt-bshow">Show me</button>' : '') + '</div>';
      if (ms.tidy && !done) h += '<div class="bt-fb no"><b>The right number! Now make it tidy: ' + (set === 'sticks' ? 'bundle ten sticks together.' : 'make a ten.') + '</b></div>';
      else if (ms.btries && !done) h += '<div class="bt-fb no"><b>Not yet. Look at your ' + word + ' and count again.</b></div>';
      if (done) h += '<div class="bt-fb ' + (ms.bok ? 'ok' : 'show') + '"><b>' + (ms.bok ? 'Yes! That’s right.' : 'Here is one way:') + '</b></div>' + (b.model && !ms.bok ? scenes([b.model], false) : '');
    } else if (!done) h += '<div class="btns" style="justify-content:center"><button class="btn ghost small" data-act="bt-bclear">' + (c.grp != null ? 'Put back what Mum gave me' : 'Clear the mat') + '</button></div>';
    return h + '</div>';
  }
  function matAct(a, v, c, s) {
    var ms = mstate(c, s), b = mspec(c); ms.mat = ms.mat || []; ms.sel = ms.sel || [];
    if (a === 'bt-matopen') ms.matOpen = true;
    else if (a === 'bt-bclear') { ms.mat = c.grp != null ? layout(c.setup.items) : []; ms.sel = []; ms.tidy = false; }
    else if (a === 'bt-munsel') ms.sel = [];
    else if (a === 'bt-mbreak') {
      var it = ms.mat[ms.sel[0]]; if (!it || !BRK[it.k]) return;
      var parts = []; BRK[it.k].forEach(function (p) { for (var i = 0; i < p[1]; i++) parts.push(p[0]); });
      ms.mat.splice(ms.sel[0], 1);
      var stp = STEP[parts[0]] * 0.9; parts.forEach(function (k, i) { ms.mat.push({ k: k, x: Math.max(5, Math.min(95, it.x + (i - (parts.length - 1) / 2) * stp)), y: Math.min(88, it.y + (it.y > 70 ? -14 : 0)) }); });
      ms.sel = [];
    } else if (a === 'bt-mup') {
      var picked = ms.sel.map(function (i) { return ms.mat[i]; }), cx = picked.reduce(function (t, x) { return t + x.x; }, 0) / picked.length, cy = picked.reduce(function (t, x) { return t + x.y; }, 0) / picked.length;
      ms.mat = ms.mat.filter(function (x, i) { return ms.sel.indexOf(i) < 0; }); ms.mat.push({ k: v, x: cx, y: cy }); ms.sel = [];
    } else if (a === 'bt-bcheck') {
      var okb = matOK(b, ms.mat); ms.tidy = okb === 'tidy';
      if (okb === true) { ms.bdone = true; ms.bok = true; } else if (!ms.tidy) ms.btries = (ms.btries || 0) + 1;
      var Rb = rec(), kb = dayKey(U.t, U.w, U.d); Rb.log[kb] = Rb.log[kb] || { d: A().today(), res: {} }; if (Rb.log[kb].res[U.ci + 'b'] == null && !ms.tidy) { Rb.log[kb].res[U.ci + 'b'] = [okb === true, []]; A().save(); }
    } else if (a === 'bt-bshow') { ms.bdone = true; ms.bok = false; }
    refresh();
  }
  function initMat() {
    var wrap = document.querySelector('.bt-matwrap'); if (wrap && wrap._on) return;
    if (MATOFF) { MATOFF(); MATOFF = null; }
    if (!wrap) return; wrap._on = 1;
    var mat = wrap.querySelector('.bt-mat'); if (mat.classList.contains('locked')) return;
    var c = curDay().cards[U.ci], ms = mstate(c, st());
    var drag = null;
    wrap.addEventListener('pointerdown', function (e) {
      var t = e.target.closest('.bt-trayc, .bt-mc'); if (!t) return;
      e.preventDefault();
      var k = t.dataset.k || (ms.mat || [])[+t.dataset.i].k;
      var g = document.createElement('div'); g.className = 'bt-ghost'; g.innerHTML = itemHTML(k, false); document.body.appendChild(g);
      drag = { k: k, i: t.dataset.i != null ? +t.dataset.i : null, g: g, t: t, x0: e.clientX, y0: e.clientY, moved: false };
      g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px'; g.style.display = 'none';
    });
    var move = function (e) { if (!drag) return; e.preventDefault(); if (Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0) > 6) { if (!drag.moved && drag.i != null) drag.t.style.opacity = '.25'; drag.moved = true; drag.g.style.display = ''; } drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px'; };
    var up = function (e) {
      if (!drag) return; var d = drag; drag = null; d.g.remove();
      ms.mat = ms.mat || []; ms.sel = ms.sel || [];
      var r = mat.getBoundingClientRect(), inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      var px = Math.max(5, Math.min(95, (e.clientX - r.left) / r.width * 100)), py = Math.max(12, Math.min(88, (e.clientY - r.top) / r.height * 100));
      if (d.i == null) {
        if (!d.moved) { var p = nextSpot(ms.mat, d.k); ms.mat.push({ k: d.k, x: p.x, y: p.y }); }
        else if (inside) ms.mat.push({ k: d.k, x: px, y: py });
      } else if (!d.moved) { var j = ms.sel.indexOf(d.i); if (j >= 0) ms.sel.splice(j, 1); else ms.sel.push(d.i); }
      else if (inside) { ms.mat[d.i].x = px; ms.mat[d.i].y = py; }
      else { ms.mat.splice(d.i, 1); ms.sel = []; }
      ms.tidy = false;
      refresh();
    };
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    MATOFF = function () { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
  }
  function grpBefore(c, i) {
    if (c.grp == null) return '';
    var cs = curDay().cards, h = '';
    for (var j = c.grp; j < i; j++) { var x = cs[j], sx = U.cs[j + ''] || {}; h += '<div class="bt-prevq"><span>' + esc(x.q) + '</span>' + (sx.done || sx.peek ? '<b>' + esc(x.ans) + '</b>' : '') + '</div>'; }
    return h;
  }
  function card0(c, i) {
    var s = st(i);
    switch (c.t) {
      case 'say': return say(c.text, c.head) + (c.build ? matBlock(c, s) + (s.bdone ? '' : '') : '');
      case 'mum': return '<div class="bt-mum"><b>For Mum</b>' + say(c.text) + '</div>';
      case 'move': return '<div class="bt-move"><b>Wiggle break</b>' + say(c.text) + '</div>';
      case 'think':
        var answered = s.done || s.peek;
        var gate = c.build && (c.build.val != null || c.build.cnt) && !s.bdone, hasMat = c.build || c.grp != null;
        return (c.src ? '<p class="small muted" style="margin:0 0 4px">' + esc(c.src) + '</p>' : '') + grpBefore(c, i) + say(c.q) + (c.grp != null ? '' : scenes(c.scene, !answered)) + (hasMat ? matBlock(c, s) : '') + (gate ? '' : askBlock(c, s)) +
          (answered && c.mumnote ? '<div class="bt-mum small"><b>For Mum, next</b><p>' + esc(c.mumnote) + '</p></div>' : '') + (answered ? scenes(c.sceneAfter, false) : '');
      case 'write': return '<div class="bt-write"><svg viewBox="0 0 100 120" class="bt-numeral"><text x="50" y="100" text-anchor="middle">' + esc(c.n) + '</text></svg><canvas class="bt-trace" width="300" height="360"></canvas></div><p class="small muted" style="text-align:center">Trace the number with your finger. Then write it on your special writing page, no more than three times.</p><div class="btns" style="justify-content:center"><button class="btn ghost small" data-act="bt-clear">Clear my tracing</button></div>';
      case 'stop': return '<div class="bt-stop"><b>A good place to stop</b><p>The lesson is done. If there is time, or on a catch-up day, carry on with some extra practice.</p><div class="btns"><button class="btn ghost" data-act="bt-finish">Stop here, the lesson is done</button></div></div>';
      case 'end': return '<div class="bt-end"><div class="bt-big">★</div>' + say('Well done! That is today’s lesson.') + '</div>';
      case 'act': return '<div class="bt-mum"><b>Review activity</b>' + say(c.name) + '<div class="btns">' + pbtn('Open the instructions', { doc: 'rev', list: [c.page, c.page + 1], title: 'Review Activities & Games: ' + c.name }) + '</div></div>';
    }
    return say(c.text || c.q);
  }
  var BTNQ = [];
  function pbtn(label, P, cls) { BTNQ.push(P); return '<button class="btn ghost small' + (cls || '') + '" data-act="bt-open" data-v="' + (BTNQ.length - 1) + '">' + label + '</button>'; }
  function guideBtn(pdf) { return pdf && pdf.length ? pbtn('📖 Guide page' + (pdf.length > 1 ? 's' : ''), { doc: 'g', list: pdf, title: 'Pages from your guide.' }) : ''; }
  function dayExtras(d) {
    var h = '';
    if (d.rdoc) h += pbtn('📖 Lesson pages', { doc: 'rl', list: d.rdoc, title: 'Rounding Lessons packet (2026 edition).' });
    (d.print || []).forEach(function (p) { h += pbtn('🖨 ' + esc(p.title), { doc: p.doc || 'print', list: p.pages, title: p.title + '. Write on it here with the pens.' }); h += '<button class="btn ghost small" data-act="bt-pin" data-v="' + esc(p.pages.join(',')) + '">' + (pinOf(d) === p.pages.join(',') ? '📌 Take it away from the lesson' : '📌 Keep it under the lesson') + '</button>'; if (p.key && p.key.length) h += pbtn('🔑 Answer key', { doc: p.kdoc || 'key', list: p.key, title: 'Answer key (for Mum): ' + p.title }); });
    if (d.links) h += pbtn('🔗 Links', { links: d.links, title: 'Links in this lesson (videos and readings).' });
    // a lesson that says "Read <a library reading> before..." gets a button straight to that reading
    h += libBtns(JSON.stringify(d));
    return h ? '<div class="btns bt-extras">' + h + '</div>' : '';
  }
  function libBtns(txt) {
    var dtx = libNorm(txt), h = '';
    (G.library || []).forEach(function (L) { if (L[0] === 'print' || L[0] === 'key') return; var tn = libNorm(L[1]).replace(/^the /, ''); if (tn.length > 8 && dtx.indexOf(tn) >= 0) { var list = []; for (var i = 1; i <= L[2]; i++) list.push(i); h += pbtn('📖 ' + esc(L[1]), { doc: L[0], list: list, title: L[1] }); } });
    return h;
  }
  function libNorm(x) { return String(x).toLowerCase().replace(/\\u0026|&amp;|&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  // the day's printable sits under the lesson unless Mum takes it away
  function pinOf(d) { return U.pin != null ? U.pin : (d.print && d.print[0] ? d.print[0].pages.join(',') : ''); }
  function stepAt(cards, i) { for (var j = i; j >= 0; j--) if (cards[j].step) return cards[j].step; return 0; }
  function dayView() {
    var W = curWeek(), d = curDay(), cards = d.cards, c = cards[U.ci];
    BTNQ = [];
    var sn = stepAt(cards, U.ci);
    var h = '<div class="mt-top"><button class="btn ghost small" data-act="bt-back">‹ Week ' + W.week + '</button>' + guideBtn(d.pdf) + '<button class="btn ghost small" data-act="bt-say" aria-label="Read aloud">🔊</button>' + (U.ci ? '<button class="btn ghost small" data-act="bt-restart">' + (U.sure ? 'Tap again to start over' : '↺ Start over') + '</button>' : '') + '</div>' + dayExtras(d);
    h += '<div class="bt-prog">' + cards.map(function (x, j) { return '<i class="' + (j < U.ci ? 'past' : j === U.ci ? 'now' : '') + '"></i>'; }).join('') + '</div>';
    h += '<div class="bt-page"><div class="kicker">Term ' + W.term + ' · Week ' + W.week + ' · Day ' + (U.d + 1) + ' · ' + esc(d.title) + (sn ? ' · Step ' + sn : '') + '</div>' + card(c, U.ci) + '</div>';
    var last = U.ci === cards.length - 1;
    h += '<div class="bt-nav"><button class="btn ghost" data-act="bt-prev"' + (U.ci ? '' : ' disabled') + '>‹ Back</button>' + (last ? '<button class="btn" data-act="bt-finish">Finish</button>' : '<button class="btn" data-act="bt-next">Next ›</button>') + '</div>';
    var pk = pinOf(d), pin = pk && (d.print || []).filter(function (p) { return p.pages.join(',') === pk; })[0];
    if (pin) { h += '<div class="bt-inkwrap bt-pinned"><p class="kicker">' + esc(pin.title) + '</p>' + inkPages(pin.doc || 'print', pin.pages) + '</div>'; loadPages({ doc: pin.doc || 'print', list: pin.pages }); }
    return h;
  }
  function notesHTML(notes) { return notes.map(function (n) { return n[0] === 'h' ? '<h4 style="margin:12px 0 4px">' + esc(n[1]) + '</h4>' : '<p style="margin:0 0 8px">' + esc(n[1]) + '</p>'; }).join(''); }
  function libraryHTML() {
    var h = '<details class="bt-mumbox"><summary><b>For Mum: your guide library</b></summary><div class="bt-revlist">';
    (G.library || []).forEach(function (L) { var list = []; for (var i = 1; i <= L[2]; i++) list.push(i); h += pbtn(esc(L[1]), { doc: L[0], list: list, title: L[1], links: L[0] === 'videos' && G.videoLink ? [[G.videoLink, 'Open the support videos']] : null }); });
    if (G.corrections) h += pbtn('Corrections list', { text: G.corrections, title: 'Arithmetic Year 1 corrections (already applied in this app where they affect Year 1, 2025 edition).' });
    return h + '</div></details>';
  }
  function homeView() {
    BTNQ = [];
    var R = rec(), h = '<p class="small muted">Your Beauty & Truth guide, Arithmetic Year 1, one card at a time, with practice from Strayer-Upton on review days. Mum reads each card aloud (or taps 🔊), and she answers.</p>';
    if (R.pos) { var P = R.pos, W0 = G.terms[P.t] && G.terms[P.t].weeks[P.w], D0 = W0 && W0.days[P.d]; if (D0) h += '<button class="bt-continue" data-act="bt-resume"><b>Continue: Term ' + W0.term + ', Week ' + W0.week + ', Day ' + (P.d + 1) + '</b><span>' + esc(D0.title) + (stepAt(D0.cards, P.ci) ? ' · Step ' + stepAt(D0.cards, P.ci) : '') + '</span></button>'; }
    h += libraryHTML();
    h += '<details class="bt-mumbox"><summary><b>For Mum: about the year</b></summary>' + notesHTML(G.year || []) + '</details>';
    G.terms.forEach(function (T, t) {
      h += '<h3 style="margin:14px 0 6px">Term ' + T.term + '</h3><details class="bt-mumbox"><summary><b>For Mum: about this term</b></summary>' + notesHTML(T.notes || []) + '</details>';
      T.weeks.forEach(function (W, w) {
        var n = W.days.filter(function (d, i) { return R.done[dayKey(t, w, i)]; }).length;
        h += '<button class="bt-wkrow" data-act="bt-week" data-v="' + t + ',' + w + '"><b>Week ' + W.week + ': ' + esc(W.title) + '</b><span>' + n + ' of ' + W.days.length + ' days done</span></button>';
      });
    });
    return h;
  }
  function list(t, xs) { return xs && xs.length && !(xs.length === 1 && /^none$/i.test(xs[0])) ? '<p><b>' + t + '</b></p><ul>' + xs.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; }
  function reviewList(W) {
    if (!W.review || !W.review.length || /^none$/i.test(W.review[0])) return '';
    return '<p><b>Suggested review:</b></p><div class="bt-revlist">' + W.review.map(function (x, i) { var p = (W.reviewp || [])[i]; return p ? pbtn(esc(x), { doc: 'rev', list: [p, p + 1], title: 'Review Activities & Games: ' + x }) : '<span class="bt-revcat">' + esc(x) + '</span>'; }).join('') + '</div>';
  }
  function weekView() {
    BTNQ = [];
    var W = curWeek(), R = rec();
    var h = '<div class="btns"><button class="btn ghost small" data-act="bt-home">‹ All weeks</button>' + guideBtn(W.pdf) + '</div><h3 style="margin:8px 0 4px">Term ' + W.term + ', Week ' + W.week + '</h3>';
    h += '<details class="bt-mumbox" open><summary><b>For Mum: this week</b></summary><p>' + esc(W.overview || '') + '</p>' + list('Needed before beginning:', W.big) + list('Special materials:', W.materials) + (W.prep ? '<p><b>Teacher prep:</b> ' + esc(W.prep) + '</p>' : '') + list('Mental maths ideas:', W.mental) + reviewList(W) + (function (b) { return b ? '<div class="bt-revlist">' + b + '</div>' : ''; })(libBtns(JSON.stringify([W.overview, W.big, W.materials, W.prep]))) + '</details>';
    W.days.forEach(function (d, i) {
      var k = dayKey(U.t, U.w, i), dn = R.done[k], lg = R.log[k], sc = lg ? bScore(lg) : '';
      h += '<button class="bt-day' + (dn ? ' done' : '') + '" data-act="bt-day" data-v="' + i + '"><span class="bt-tick">' + (dn ? '✓' : i + 1) + '</span><span><b>Day ' + (i + 1) + ': ' + esc(d.title) + '</b><small>' + esc(d.aim || '') + (dn ? ' · done ' + esc(dn) + (sc ? ' · ' + sc : '') : '') + '</small></span></button>' + (dn ? '<div class="bt-undone"><button class="btn ghost small" data-act="bt-undone" data-v="' + i + '">Not done yet? Untick</button></div>' : '');
    });
    return h;
  }
  function recordView() {
    var R = rec(), h = '', any = false;
    G.terms.forEach(function (T, t) { T.weeks.forEach(function (W, w) { W.days.forEach(function (d, i) {
      var k = dayKey(t, w, i), lg = R.log[k]; if (!lg) return; any = true;
      var miss = Object.keys(lg.res || {}).filter(function (x) { return lg.res[x][0] === false; }).map(function (x) { var c = d.cards[parseInt(x, 10)]; return c ? (/b$/.test(x) ? 'Laying out coins: ' : '') + (c.q || c.text || '') + (lg.res[x][1].length ? ' (she said ' + lg.res[x][1].join(', ') + ')' : '') : ''; });
      h += '<div class="bt-recrow"><b>Term ' + W.term + ', Week ' + W.week + ', Day ' + (i + 1) + ': ' + esc(d.title) + '</b><small>' + esc(lg.d) + (R.done[k] ? ' · finished' : ' · started') + (bScore(lg) ? ' · ' + bScore(lg) : '') + '</small>' + (miss.length ? '<p class="small">Needed help with:</p><ul class="small">' + miss.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
    }); }); });
    return any ? h : '<p class="muted">Nothing done yet. Each lesson she does will show here, with the questions she needed help with.</p>';
  }
  var PG = {};
  function pfile(doc, n) { return 'data/bt/' + (doc === 'g' ? 'p' : doc + '-') + ('00' + n).slice(-3) + '.bin'; }
  function loadPages(P) {
    P.list.forEach(function (n) {
      var k = P.doc + n; if (PG[k]) return;
      getBin(pfile(P.doc, n)).then(dec).then(function (b) { PG[k] = URL.createObjectURL(new Blob([b], { type: 'image/jpeg' })); var im = document.querySelector('img[data-pg="' + k + '"]'); if (im) { im.style.visibility = ''; im.src = PG[k]; } });
    });
  }
  // ---------- writing on the printables ----------
  // Each printable page keeps a list of steps: ['d', colour, size, x, y, x, y…] is a line, ['c'] is "clear the page".
  // Undo takes off the last step, so a cleared page can always be brought back.
  var INKC = [['Pencil', '#3b3b3b'], ['Red', '#d62828'], ['Blue', '#1d4ed8'], ['Green', '#16803c'], ['Purple', '#7e22ce'], ['Orange', '#ea6a0c'], ['Pink', '#db2777'], ['Brown', '#8a4b1f']];
  var INK = { c: 1, w: 0, er: false, move: false, z: 1, last: '', pen: false };
  var INKW = [0.0045, 0.009], INKER = 0.035;
  function inkDocOK(doc) { return doc === 'print' || doc === 'rl'; }
  function inkOps(k) { var R = rec(); try { return JSON.parse((R.ink || {})[k] || '[]'); } catch (e) { return []; } }
  function inkPut(k, ops) { var R = rec(); R.ink = R.ink || {}; R.ink[k] = JSON.stringify(ops); A().save(); }
  function inkVisible(ops) { var s = 0; for (var i = ops.length - 1; i >= 0; i--) if (ops[i][0] === 'c') { s = i + 1; break; } return ops.slice(s); }
  function inkBar() {
    var h = '<div class="bt-inkbar" role="toolbar" aria-label="Pens">';
    h += INKC.map(function (c, i) { return '<button class="bt-pen' + (!INK.er && INK.c === i ? ' on' : '') + '" data-ink="c" data-v="' + i + '" aria-label="' + c[0] + '" title="' + c[0] + '" style="--pc:' + c[1] + '"></button>'; }).join('');
    h += '<span class="bt-inksep"></span>';
    h += '<button class="bt-inkb' + (INK.w === 0 ? ' on' : '') + '" data-ink="w" data-v="0">Thin</button><button class="bt-inkb' + (INK.w === 1 ? ' on' : '') + '" data-ink="w" data-v="1">Thick</button>';
    h += '<button class="bt-inkb' + (INK.er ? ' on' : '') + '" data-ink="er">Rubber</button>';
    h += '<span class="bt-inksep"></span>';
    h += '<button class="bt-inkb" data-ink="undo">↶ Undo</button><button class="bt-inkb" data-ink="clear">Clear page</button>';
    h += '<span class="bt-inksep"></span>';
    h += '<button class="bt-inkb' + (INK.move ? ' on' : '') + '" data-ink="move">' + (INK.move ? '✋ Moving' : '✋ Move') + '</button>';
    h += '<button class="bt-inkb" data-ink="z">🔍 ' + (INK.z === 1 ? 'Bigger' : INK.z === 1.5 ? 'Bigger still' : 'Back to normal') + '</button>';
    return h + '</div>';
  }
  function inkPages(doc, list) {
    return inkBar() + '<div class="bt-inkzoom"><div class="bt-inkin" style="width:' + (INK.z * 100) + '%">' + list.map(function (n) {
      var k = doc + n; return '<div class="bt-inkpg" data-ink="' + k + '"><img class="bt-gpage" data-pg="' + k + '" alt="Page"' + (PG[k] ? ' src="' + PG[k] + '"' : '') + '><canvas class="bt-ink' + (INK.move ? ' off' : '') + '"></canvas></div>';
    }).join('') + '</div></div><p class="small muted">Her writing is kept. ↶ Undo takes away the last line, and brings back a cleared page.</p>';
  }
  function inkDraw(cv, ops, upto) {
    var x = cv.getContext('2d'), W = cv.width; x.clearRect(0, 0, cv.width, cv.height);
    inkVisible(ops).forEach(function (o) { inkLine(x, W, o, 3); });
  }
  function inkLine(x, W, o, from) {
    var col = o[1], sz = col < 0 ? INKER : INKW[o[2]] || INKW[0];
    x.save(); x.globalCompositeOperation = col < 0 ? 'destination-out' : 'source-over';
    x.strokeStyle = x.fillStyle = col < 0 ? '#000' : INKC[col][1]; x.lineWidth = sz * W; x.lineCap = 'round'; x.lineJoin = 'round';
    var f = W / 2000;
    if (o.length <= 5) { x.beginPath(); x.arc(o[3] * f, o[4] * f, sz * W / 2, 0, 7); x.fill(); }
    else { x.beginPath(); x.moveTo(o[from] * f, o[from + 1] * f); for (var i = from + 2; i < o.length; i += 2) x.lineTo(o[i] * f, o[i + 1] * f); x.stroke(); }
    x.restore();
  }
  function inkSize(pg) {
    var im = pg.querySelector('img'), cv = pg.querySelector('canvas'); if (!im.naturalWidth || !im.clientWidth) return;
    var d = window.devicePixelRatio || 1, w = Math.round(im.clientWidth * d), h = Math.round(im.clientHeight * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    cv.style.width = im.clientWidth + 'px'; cv.style.height = im.clientHeight + 'px';
    inkDraw(cv, inkOps(pg.getAttribute('data-ink')));
  }
  function inkPick(k) { if (k) INK.last = k; var pg = INK.last && document.querySelector('.bt-inkpg[data-ink="' + INK.last + '"]'); return pg || document.querySelector('.bt-inkpg'); }
  function inkTool(t, v) {
    if (t === 'c') { INK.c = +v; INK.er = false; }
    else if (t === 'w') { INK.w = +v; INK.er = false; }
    else if (t === 'er') INK.er = !INK.er;
    else if (t === 'move') INK.move = !INK.move;
    else if (t === 'z') INK.z = INK.z === 1 ? 1.5 : INK.z === 1.5 ? 2 : 1;
    else if (t === 'undo' || t === 'clear') {
      var pg = inkPick(); if (!pg) return; var k = pg.getAttribute('data-ink'), ops = inkOps(k);
      if (t === 'undo') { if (!ops.length) { A().toast('Nothing to undo'); return; } var o = ops.pop(); if (o[0] === 'c') A().toast('Brought back'); }
      else { if (!inkVisible(ops).length) { A().toast('The page is already clear'); return; } ops.push(['c']); A().toast('Cleared. ↶ Undo brings it back.'); }
      inkPut(k, ops); inkDraw(pg.querySelector('canvas'), ops); return;
    }
    var bar = document.querySelector('.bt-inkbar'); if (bar) bar.outerHTML = inkBar();
    var zin = document.querySelector('.bt-inkin'); if (zin) zin.style.width = (INK.z * 100) + '%';
    document.querySelectorAll('canvas.bt-ink').forEach(function (cv) { cv.classList.toggle('off', INK.move); });
    document.querySelectorAll('.bt-inkpg').forEach(inkSize);
  }
  function initInk() {
    var pgs = document.querySelectorAll('.bt-inkpg'); if (!pgs.length) return;
    var box = pgs[0].closest('.bt-inkwrap') || document.querySelector('.sheet-body') || document.body;
    if (!box._ink) { box._ink = 1; box.addEventListener('click', function (e) { var b = e.target.closest('[data-ink]'); if (b && b.tagName === 'BUTTON') { e.stopPropagation(); inkTool(b.getAttribute('data-ink'), b.getAttribute('data-v')); } }); }
    pgs.forEach(function (pg) {
      var im = pg.querySelector('img'), cv = pg.querySelector('canvas'); if (cv._on) return; cv._on = 1;
      var k = pg.getAttribute('data-ink');
      if (im.complete && im.naturalWidth) inkSize(pg); im.addEventListener('load', function () { inkSize(pg); });
      if (window.ResizeObserver) new ResizeObserver(function () { inkSize(pg); }).observe(im);
      var cur = null, ids = {};
      var pos = function (e) { var r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 2000 / r.width), Math.round((e.clientY - r.top) * 2000 / r.width)]; };
      cv.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'pen') INK.pen = true;
        if (INK.pen && e.pointerType === 'touch') return; // resting hand while using an Apple Pencil
        ids[e.pointerId] = 1;
        if (Object.keys(ids).length > 1) { cur = null; inkDraw(cv, inkOps(k)); return; } // two fingers: not writing
        INK.last = k; var p = pos(e); cur = ['d', INK.er ? -1 : INK.c, INK.w, p[0], p[1]];
        try { cv.setPointerCapture(e.pointerId); } catch (er) {}
        inkLine(cv.getContext('2d'), cv.width, cur, 3); e.preventDefault();
      });
      cv.addEventListener('pointermove', function (e) {
        if (!cur || !ids[e.pointerId]) return; var p = pos(e), n = cur.length;
        if (Math.abs(p[0] - cur[n - 2]) + Math.abs(p[1] - cur[n - 1]) < 3) return;
        cur.push(p[0], p[1]); if (cur[1] < 0) inkDraw(cv, inkOps(k).concat([cur])); else inkLine(cv.getContext('2d'), cv.width, cur, cur.length - 4); e.preventDefault();
      });
      var up = function (e) {
        delete ids[e.pointerId]; if (!cur) return; var o = cur; cur = null;
        var ops = inkOps(k); ops.push(o); inkPut(k, ops); inkDraw(cv, ops);
      };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', function (e) { delete ids[e.pointerId]; cur = null; inkDraw(cv, inkOps(k)); });
    });
  }
  function pagesView() {
    var P = U.pages, h = '<div class="btns"><button class="btn ghost small" data-act="bt-pagesclose">‹ Back</button></div><p class="small muted">' + esc(P.title || 'Pages from your guide') + '</p>';
    if (P.links) h += '<ul class="bt-links">' + P.links.map(function (l) { return '<li><a href="' + esc(l[0]) + '" target="_blank" rel="noopener">' + esc(l[1]) + '</a></li>'; }).join('') + '</ul>';
    if (P.text) h += '<div class="bt-mumbox"><p>' + esc(P.text) + '</p></div>';
    if (P.list && inkDocOK(P.doc)) return h + '<div class="bt-inkwrap">' + inkPages(P.doc, P.list) + '</div>';
    (P.list || []).forEach(function (n) { var k = P.doc + n; h += '<img class="bt-gpage" data-pg="' + k + '" alt="Page"' + (PG[k] ? ' src="' + PG[k] + '"' : '') + '>'; });
    return h;
  }
  function openPages(P) { U.pages = P; if (P.list) loadPages(P); refresh(true); }
  function sheet(who) {
    if (who && who !== U.who) { U = { who: who, view: 'home', t: 0, w: 0, d: 0, ci: 0, cs: {}, pages: null }; }
    var title = 'Maths, Beauty & Truth way';
    if (!G) return { title: title, who: U.who, body: lockView() };
    seed();
    var body;
    if (U.pages) body = pagesView();
    else if (U.view === 'day') body = dayView();
    else body = '<div class="seg" role="group" aria-label="Maths"><button data-act="bt-home" aria-pressed="' + (U.view !== 'record') + '">Lessons</button><button data-act="bt-rec" aria-pressed="' + (U.view === 'record') + '">Record</button></div>' + (U.view === 'record' ? recordView() : U.view === 'week' ? weekView() : homeView());
    if (U.view === 'day' && !U.pages) setTimeout(function () { initCard(); initMat(); initInk(); }, 0);
    if (U.pages) setTimeout(initInk, 0);
    return { title: title, who: U.who, body: body };
  }
  function answer(v) {
    var c = curDay().cards[U.ci], s = st();
    if (s.done) return;
    if (String(v) === String(c.a)) { s.done = true; s.ok = true; log(!s.tries && !s.help, v); }
    else { s.tries = (s.tries || 0) + 1; log(null, v); }
    refresh();
  }
  function initCard() {
    var cv = document.querySelector('.bt-trace'); if (!cv || cv._on) return; cv._on = 1;
    var x = cv.getContext('2d'), down = false;
    x.lineWidth = 14; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#c8553d';
    var pos = function (e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    cv.addEventListener('pointerdown', function (e) { down = true; var p = pos(e); x.beginPath(); x.moveTo(p[0], p[1]); cv.setPointerCapture(e.pointerId); e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) { if (!down) return; var p = pos(e); x.lineTo(p[0], p[1]); x.stroke(); e.preventDefault(); });
    cv.addEventListener('pointerup', function () { down = false; });
  }
  function savePos() { var R = rec(); R.pos = { t: U.t, w: U.w, d: U.d, ci: U.ci }; A().save(); }
  function go(ci) { var n = curDay().cards.length; U.ci = Math.max(0, Math.min(n - 1, ci)); savePos(); if (window.speechSynthesis) speechSynthesis.cancel(); refresh(true); }
  // where each child already is in the guide when she starts using this page
  var SEED = { emily: { t: 2, w: 0, d: 0, step: 13, note: 'Moved to Term 3, Week 1, Day 1 (Exploring 100), step 13' } };
  function seed() {
    var R = rec(), s = SEED[U.who]; if (!s || R.seeded === s.note) return;
    G.terms.forEach(function (T, t) { T.weeks.forEach(function (W, w) { W.days.forEach(function (d, i) { if (t < s.t || (t === s.t && (w < s.w || (w === s.w && i < s.d)))) R.done[dayKey(t, w, i)] = R.done[dayKey(t, w, i)] || 'before the app'; }); }); });
    var cards = G.terms[s.t].weeks[s.w].days[s.d].cards, ci = 0; for (var j = 0; j < cards.length; j++) if (cards[j].step === s.step) { ci = j; break; }
    R.pos = { t: s.t, w: s.w, d: s.d, ci: ci }; R.seeded = s.note; A().save();
  }
  function act(a, v) {
    if (a === 'bt-unlock') { var el = document.getElementById('bt-code'); unlock(((el && el.value) || '').trim().toLowerCase()); return; }
    if (!G) return;
    var c = U.view === 'day' && !U.pages ? curDay().cards[U.ci] : null, s = c ? st() : null;
    switch (a) {
      case 'bt-home': U.pages = null; U.view = 'home'; refresh(true); break;
      case 'bt-rec': U.pages = null; U.view = 'record'; refresh(true); break;
      case 'bt-week': U.pages = null; var p = v.split(','); U.t = +p[0]; U.w = +p[1]; U.view = 'week'; refresh(true); break;
      case 'bt-back': U.pages = null; U.view = 'week'; if (window.speechSynthesis) speechSynthesis.cancel(); refresh(true); break;
      case 'bt-day': U.d = +v; U.pin = null; U.cs = {}; U.view = 'day'; var Pp = rec().pos; U.ci = Pp && Pp.t === U.t && Pp.w === U.w && Pp.d === U.d && !rec().done[dayKey(U.t, U.w, U.d)] ? Pp.ci : 0; savePos(); var R = rec(), k = dayKey(U.t, U.w, U.d); R.log[k] = R.log[k] || { d: A().today(), res: {} }; R.log[k].d = A().today(); A().save(); refresh(true); break;
      case 'bt-redo': delete U.cs[U.ci + '']; var Lr = rec().log[dayKey(U.t, U.w, U.d)]; if (Lr && Lr.res) { delete Lr.res[U.ci]; delete Lr.res[U.ci + 'b']; } A().save(); refresh(); break;
      case 'bt-restart': if (!U.sure) { U.sure = true; refresh(); setTimeout(function () { if (U.sure) { U.sure = false; refresh(); } }, 4000); break; }
        U.sure = false; U.cs = {}; var Ls = rec().log[dayKey(U.t, U.w, U.d)]; if (Ls) Ls.res = {}; go(0); break;
      case 'bt-undone': delete rec().done[dayKey(U.t, U.w, +v)]; A().save(); A().toast('Unticked'); refresh(true); break;
      case 'bt-matopen': case 'bt-bclear': case 'bt-munsel': case 'bt-mbreak': case 'bt-mup': case 'bt-bcheck': case 'bt-bshow': if (c) matAct(a, v, c, s); break;
      case 'bt-next': go(U.ci + 1); break;
      case 'bt-prev': go(U.ci - 1); break;
      case 'bt-finish': rec().done[dayKey(U.t, U.w, U.d)] = A().today(); if (A().tick && U.who === 'emily') A().tick('m_math'); else A().save(); U.view = 'week'; A().toast('Lesson done ✓'); refresh(true); break;
      case 'bt-open': openPages(BTNQ[+v]); break;
      case 'bt-pin': U.pin = pinOf(curDay()) === v ? '' : v; refresh(); break;
      case 'bt-resume': U.pin = null; var P = rec().pos; U.t = P.t; U.w = P.w; U.d = P.d; U.ci = P.ci; U.cs = {}; U.view = 'day'; refresh(true); break;
      case 'bt-pagesclose': U.pages = null; refresh(true); break;
      case 'bt-ready': s.ready = true; refresh(); break;
      case 'bt-ans': answer(v); break;
      case 'bt-key':
        if (v === '⌫') s.typed = (s.typed || '').slice(0, -1);
        else if (v === '✓') { if (s.typed) { var t = s.typed; s.typed = ''; answer(t); return; } }
        else if ((s.typed || '').length < 4) s.typed = (s.typed || '') + v;
        refresh(); break;
      case 'bt-hint': s.help = true; refresh(); break;
      case 'bt-show': s.done = true; s.ok = false; log(false); refresh(); break;
      case 'bt-peek': s.peek = true; refresh(); break;
      case 'bt-self': s.self = v === '1'; log(s.self); refresh(); break;
      case 'bt-clear': var cv = document.querySelector('.bt-trace'); if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); break;
      case 'bt-say':
        if (!window.speechSynthesis || !c) break; speechSynthesis.cancel();
        var txt = [c.text, c.q].filter(Boolean).join('. ').replace(/¢/g, ' cents').replace(/−/g, ' minus ');
        var u = new SpeechSynthesisUtterance(txt); u.rate = 0.9; var vv = window.SDsayVoice ? window.SDsayVoice(false) : speechSynthesis.getVoices().filter(function (x) { return /en-GB|en-AU|en-SG/.test(x.lang); })[0]; if (vv) { u.voice = vv; u.lang = vv.lang; } speechSynthesis.speak(u); break;
    }
  }
  window.SDBTM = { sheet: sheet, act: act };
})();
