/* Maths, Beauty & Truth: the placement check.
   Beauty & Truth has no placement test, so this uses the real problems from each term's exam suggestions in the
   family's own guides (P.U.S. programme questions, B&T's own questions, and the Strayer-Upton pages they name).
   It is kept locked (data/bt/place.bin, same family code as the guide) because the site is public.
   She works on paper or on the board, Mum marks each problem, and the check moves a term up or down until it
   finds the first term she has not yet got: that is where she starts.
   Pass rule (ours, not B&T's): no problem "not yet", and at most one small slip. */
(function () {
  var A = function () { return window.SDapp; };
  var D = null, KEY = null, LOADING = false, ERR = '';
  var U = { who: 'emma', view: 'home', mum: 0, open: {}, sure: '', tick: null };
  var FIRST = { emma: 'y5t1' }; // where each girl's first check starts (Mum can change it)
  function esc(s) { return A().esc(s); }
  // Mum's view stays open for 30 minutes after she last used it, then needs the PIN again
  function isMum() { return U.mum && Date.now() - U.mum < 30 * 60000; }
  function refresh(top) { A().refresh(top); }
  // ---------- unlocking (the same family code as the guide) ----------
  function b64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function unlock(code) {
    if (LOADING) return; LOADING = true; ERR = ''; refresh();
    fetch('data/bt/salt.txt', { cache: 'no-cache' }).then(function (r) { return r.text(); }).then(function (salt) {
      return crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']).then(function (base) {
        return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(salt.trim()), iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      });
    }).then(function (k) { KEY = k; return fetch('data/bt/place.bin', { cache: 'no-cache' }); }).then(function (r) { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); })
      .then(function (buf) { var u = new Uint8Array(buf); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, KEY, u.slice(12)); })
      .then(function (plain) {
        D = JSON.parse(new TextDecoder().decode(plain)); D.terms.forEach(function (T) { T.id = 'y' + T.y + 't' + T.t; });
        try { localStorage.setItem('btcode', code); } catch (e) {}
        LOADING = false; refresh();
      }).catch(function () { LOADING = false; KEY = null; ERR = 'That code did not open it. Check it and try again.'; try { localStorage.removeItem('btcode'); } catch (e) {} refresh(); });
  }
  function lockView() {
    var saved = null; try { saved = localStorage.getItem('btcode'); } catch (e) {}
    if (saved && !LOADING && !ERR) { setTimeout(function () { unlock(saved); }, 0); return '<p class="muted">Opening…</p>'; }
    if (LOADING) return '<p class="muted">Opening…</p>';
    return '<div class="bt-page"><p class="bt-say" style="font-size:18px">This page uses your Beauty & Truth guides, which are kept locked because the app is on the open internet. Type your family code once on this device to open it.</p>' +
      '<input id="bp-code" class="input" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Family code" style="width:100%;font-size:18px;padding:10px;margin:6px 0 10px">' +
      (ERR ? '<p style="color:#c8553d">' + esc(ERR) + '</p>' : '') + '<button class="btn" data-act="bp-unlock">Open</button></div>';
  }
  // ---------- small helpers ----------
  // {3/4} and {2 1/2} are drawn as fractions
  function fr(s) {
    return esc(s).replace(/\{(\d+ )?([\d.,]+)\/([\d.,]+)\}/g, function (m, w, n, d) {
      return (w ? '<span class="bp-w">' + w.trim() + '</span>' : '') + '<span class="bp-fr"><span>' + n + '</span><span>' + d + '</span></span>';
    });
  }
  function term(id) { for (var i = 0; i < D.terms.length; i++) if (D.terms[i].id === id) return D.terms[i]; return null; }
  function idx(id) { for (var i = 0; i < D.terms.length; i++) if (D.terms[i].id === id) return i; return -1; }
  function name(id) { var m = /^y(\d+)t(\d+)$/.exec(id || ''); return m ? 'Year ' + m[1] + ', Term ' + m[2] : ''; }
  function rec() { var S = A().S(); S.btp = S.btp || {}; S.btp[U.who] = S.btp[U.who] || { runs: [], ink: {}, ph: {} }; var R = S.btp[U.who]; R.ink = R.ink || {}; R.ph = R.ph || {}; return R; }
  function run() { var R = rec(); return R.runs.length ? R.runs[R.runs.length - 1] : null; }
  function active() { var r = run(); return r && !r.place ? r : null; }
  function probs(T) { var out = []; T.ideas.forEach(function (I, i) { I.probs.forEach(function (p, j) { out.push({ k: i + '-' + j, p: p, idea: I.name }); }); }); return out; }
  function wk(r, tid, k) { return r.id + '|' + tid + '|' + k; }
  // ---------- the board: one per problem; strokes kept as ['d', colour, x, y, x, y…] on a 2000-wide page ----------
  var INKC = ['#2b2b2b', '#d62828', '#1d4ed8'], PEN = { c: 0, er: false };
  function inkOps(k) { try { return JSON.parse(rec().ink[k] || '[]'); } catch (e) { return []; } }
  function inkPut(k, ops) { rec().ink[k] = JSON.stringify(ops); A().save(); }
  function inkVisible(ops) { var s = 0; for (var i = ops.length - 1; i >= 0; i--) if (ops[i][0] === 'c') { s = i + 1; break; } return ops.slice(s); }
  function inkLine(x, W, o, from) {
    var er = o[1] < 0, f = W / 2000; x.save(); x.globalCompositeOperation = er ? 'destination-out' : 'source-over';
    x.strokeStyle = x.fillStyle = er ? '#000' : INKC[o[1]] || INKC[0]; x.lineWidth = (er ? 40 : 7) * f; x.lineCap = 'round'; x.lineJoin = 'round';
    if (o.length <= 4) { x.beginPath(); x.arc(o[2] * f, o[3] * f, x.lineWidth / 2, 0, 7); x.fill(); }
    else { x.beginPath(); x.moveTo(o[from] * f, o[from + 1] * f); for (var i = from + 2; i < o.length; i += 2) x.lineTo(o[i] * f, o[i + 1] * f); x.stroke(); }
    x.restore();
  }
  function inkDraw(cv, ops) { var x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); inkVisible(ops).forEach(function (o) { inkLine(x, cv.width, o, 2); }); }
  function board(k, ro) {
    var has = inkVisible(inkOps(k)).length;
    if (ro) return has ? '<div class="bp-board ro"><canvas data-bpk="' + esc(k) + '" data-ro="1"></canvas></div>' : '';
    if (!U.open[k]) return '<button class="btn ghost small" data-act="bp-board" data-v="' + esc(k) + '">✏️ ' + (has ? 'Open my board' : 'Work it on the board') + '</button>';
    return '<div class="bp-tools"><button class="bt-pen' + (!PEN.er && PEN.c === 0 ? ' on' : '') + '" style="--pc:#2b2b2b" data-act="bp-pen" data-v="0" aria-label="Pencil"></button><button class="bt-pen' + (!PEN.er && PEN.c === 1 ? ' on' : '') + '" style="--pc:#d62828" data-act="bp-pen" data-v="1" aria-label="Red"></button><button class="bt-pen' + (!PEN.er && PEN.c === 2 ? ' on' : '') + '" style="--pc:#1d4ed8" data-act="bp-pen" data-v="2" aria-label="Blue"></button>' +
      '<button class="bt-inkb' + (PEN.er ? ' on' : '') + '" data-act="bp-pen" data-v="er">Rubber</button><button class="bt-inkb" data-act="bp-undo" data-v="' + esc(k) + '">↶ Undo</button><button class="bt-inkb" data-act="bp-clear" data-v="' + esc(k) + '">Clear</button><button class="bt-inkb" data-act="bp-board" data-v="' + esc(k) + '">Close the board</button></div>' +
      '<div class="bp-board"><canvas data-bpk="' + esc(k) + '"></canvas></div>';
  }
  function initBoards() {
    document.querySelectorAll('canvas[data-bpk]').forEach(function (cv) {
      if (cv._on) return; cv._on = 1;
      var k = cv.getAttribute('data-bpk'), ro = cv.getAttribute('data-ro');
      var size = function () { var d = window.devicePixelRatio || 1, w = Math.round(cv.clientWidth * d); if (!w) return; if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * 0.6); } inkDraw(cv, inkOps(k)); };
      size(); if (window.ResizeObserver) new ResizeObserver(size).observe(cv);
      if (ro) return;
      var cur = null, pen = false;
      var pos = function (e) { var r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 2000 / r.width), Math.round((e.clientY - r.top) * 2000 / r.width)]; };
      cv.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'pen') pen = true; if (pen && e.pointerType === 'touch') return;
        var p = pos(e); cur = ['d', PEN.er ? -1 : PEN.c, p[0], p[1]]; try { cv.setPointerCapture(e.pointerId); } catch (er) {}
        inkLine(cv.getContext('2d'), cv.width, cur, 2); e.preventDefault();
      });
      cv.addEventListener('pointermove', function (e) {
        if (!cur) return; var p = pos(e), n = cur.length; if (Math.abs(p[0] - cur[n - 2]) + Math.abs(p[1] - cur[n - 1]) < 4) return;
        cur.push(p[0], p[1]); if (cur[1] < 0) inkDraw(cv, inkOps(k).concat([cur])); else inkLine(cv.getContext('2d'), cv.width, cur, cur.length - 4); e.preventDefault();
      });
      var up = function () { if (!cur) return; var ops = inkOps(k); ops.push(cur); cur = null; inkPut(k, ops); inkDraw(cv, ops); };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', function () { cur = null; inkDraw(cv, inkOps(k)); });
    });
  }
  // ---------- photos of her paper: shrunk, kept on this tablet, sent to the others like other photos ----------
  var PH = {};
  function phKey(k) { return 'btph_' + U.who + '_' + k.replace(/[^a-z0-9]/gi, '_'); }
  function photo(k, ro) {
    var ent = rec().ph[k], key = phKey(k), h = '';
    if (ent) {
      if (PH[key] === undefined) { PH[key] = null; A().getFile(key, ent).then(function (b) { PH[key] = b ? URL.createObjectURL(b) : false; refresh(); }); }
      h += PH[key] ? '<img class="bp-photo" src="' + PH[key] + '" alt="Photo of her working" data-act="zoompic">' : PH[key] === false ? '<p class="small muted">The photo is on another tablet.</p>' : '';
    }
    if (!ro) h += '<label class="btn ghost small" style="cursor:pointer">📷 ' + (ent ? 'Take the photo again' : 'Photo of my working') + '<input type="file" class="bp-phin" data-k="' + esc(k) + '" accept="image/*" capture="environment" style="display:none"></label>';
    return h;
  }
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el.classList || !el.classList.contains('bp-phin') || !el.files || !el.files[0]) return;
    var k = el.getAttribute('data-k'), key = phKey(k);
    A().shrinkPhoto(el.files[0]).then(function (b) {
      var R = rec(); R.ph[k] = { t: Date.now() }; A().save();
      A().putFile(key, b, ['btp', U.who, 'ph', k]).then(function () { PH[key] = URL.createObjectURL(b); A().toast('Photo kept'); refresh(); });
    });
  });
  // ---------- moving through the check ----------
  // After Mum marks a term: passed, go up a term (unless the one above was already not passed); not passed, go down a term
  // (unless the one below was passed, or there is nothing below). The place is the first term she has not got yet.
  function step(r) {
    var res = r.res[r.cur], i = idx(r.cur);
    if (res.pass) {
      var nx = D.terms[i + 1];
      if (!nx) { r.place = 'done'; return; }
      if (r.res[nx.id] && r.res[nx.id].marked && !r.res[nx.id].pass) { r.place = nx.id; return; }
      r.cur = nx.id;
    } else {
      var pv = D.terms[i - 1];
      if (!pv) { r.place = r.cur; return; }
      if (r.res[pv.id] && r.res[pv.id].pass) { r.place = r.cur; return; }
      r.cur = pv.id;
    }
  }
  function marks(r, tid) { var x = r.res[tid] = r.res[tid] || { m: {} }; x.m = x.m || {}; return x; }
  function judge(T, m) {
    var ps = probs(T), all = ps.every(function (q) { return m[q.k]; }), no = ps.filter(function (q) { return m[q.k] === 'x'; }).length, sl = ps.filter(function (q) { return m[q.k] === 's'; }).length;
    return { all: all, pass: no === 0 && sl <= 1, no: no, sl: sl };
  }
  // ---------- views ----------
  function resultText(r) {
    if (r.place === 'done') return 'She has got every term up to the end of Year 6.';
    if (r.place === 'stopped') return 'Stopped before the end.';
    return 'Start at ' + name(r.place) + '.';
  }
  function homeView() {
    var R = rec(), r = run(), h = '';
    h += '<div class="bt-page" style="min-height:0;margin:0 0 12px"><h3 style="margin:0 0 6px">Placement check</h3><p style="margin:0 0 10px">A few real problems from one term of Beauty & Truth. Work each one on paper or on the board, and show all your working. There is no time limit, and no hints: just do your best thinking. When you have done them all, call Mum.</p>';
    var a = active();
    if (a) {
      var ra = a.res[a.cur] || {};
      h += ra.ready && !ra.marked ? '<p class="bp-wait">Done! Mum will mark ' + name(a.cur) + ' next.</p>' : '';
      h += '<button class="bt-continue" data-act="bp-go"><b>' + (ra.ready ? 'Look at my check' : 'Go to my check') + ': ' + name(a.cur) + '</b><span>' + probs(term(a.cur)).length + ' problems</span></button>';
    } else if (r && r.place) {
      h += '<p class="bp-wait"><b>' + esc(resultText(r)) + '</b><br><span class="small">Checked ' + esc(r.done || '') + '</span></p>';
    } else h += '<p class="small muted">Mum starts the check.</p>';
    h += '</div>';
    h += mumBox();
    return h;
  }
  function mumBox() {
    var R = rec(), a = active(), r = run();
    var h = '<details class="bt-mumbox"' + (isMum() ? ' open' : '') + '><summary><b>For Mum</b></summary>';
    if (!isMum()) return h + '<p class="small">Marking, answers and starting a check are here, behind your PIN.</p><button class="btn small" data-act="bp-mum">Open with my PIN</button></details>';
    var first = (R.first || FIRST[U.who] || D.terms[0].id);
    h += '<p class="small" style="margin:6px 0">The check starts at one term. If she gets it, it moves up a term; if not, down a term. It stops at the first term she has not got yet, and that is where she starts. Pass: nothing marked “not yet”, and at most one small slip (our rule; Beauty & Truth has no placement test).</p>';
    h += '<p style="margin:8px 0 4px"><b>Start the check at</b></p><select class="input" data-bpsel="first" style="font-size:16px;padding:6px">' + D.terms.map(function (T) { return '<option value="' + T.id + '"' + (T.id === first ? ' selected' : '') + '>' + name(T.id) + '</option>'; }).join('') + '</select>';
    h += '<div class="btns" style="margin-top:8px">' + (a ? '<button class="btn small" data-act="bp-mark">Mark ' + name(a.cur) + '</button>' : '') +
      '<button class="btn ghost small" data-act="bp-new">' + (U.sure === 'new' ? 'Tap again to start a new check' : a ? 'Start again from the beginning' : 'Start a check') + '</button></div>';
    if (R.runs.length) {
      h += '<p style="margin:12px 0 4px"><b>Past checks</b></p>';
      R.runs.slice().reverse().forEach(function (x) {
        var line = Object.keys(x.res).filter(function (t) { return x.res[t].marked; }).sort(function (p, q) { return idx(p) - idx(q); }).map(function (t) { return name(t) + (x.res[t].pass ? ' ✓' : ' ✗'); }).join(' · ');
        h += '<div class="bt-recrow"><b>' + esc(x.id) + '</b>' + (x.place ? ': ' + esc(resultText(x)) : ' (still going: ' + name(x.cur) + ')') + '<small>' + esc(line || 'Nothing marked yet') + '</small></div>';
      });
    }
    return h + '<p style="margin:10px 0 0"><button class="btn ghost small" data-act="bp-lock">Lock the Mum part</button></p></details>';
  }
  function checkView(mark) {
    var r = active(); if (!r) { U.view = 'home'; return homeView(); }
    var T = term(r.cur), x = marks(r, T.id), n = 0, h = '<div class="btns"><button class="btn ghost small" data-act="bp-home">‹ Back</button></div>';
    h += '<h3 style="margin:6px 0 2px">' + (mark ? 'Marking: ' : 'Placement check: ') + name(T.id) + '</h3>';
    if (!mark) h += '<p class="small muted" style="margin:0 0 10px">Show all your working, on paper or on the board. Label your answers. Take a photo of your paper when you finish each one.</p>';
    else h += '<p class="small muted" style="margin:0 0 10px">Mark each one. ✓ right, ½ a small slip (right idea, a small mistake), ✗ not yet. You can talk her through a problem afterwards, but mark what she did on her own.' + (T.note ? ' ' + esc(T.note) : '') + '</p>';
    T.ideas.forEach(function (I, i) {
      h += '<h4 class="bp-idea">' + esc(I.name) + '</h4>';
      I.probs.forEach(function (p, j) {
        n++; var k = i + '-' + j, w = wk(r, T.id, k), m = x.m[k];
        h += '<div class="bt-page bp-prob"><p class="bp-q"><b>' + n + '.</b> ' + fr(p.q) + '</p>';
        if (mark || isMum()) {
          h += '<div class="bt-mum small"><b>Answer</b><p>' + fr(p.a) + '</p>' + (p.note ? '<p>' + esc(p.note) + '</p>' : '') + '<p class="muted">' + esc(p.src) + (p.by === 'ours' ? ' · answer worked out by us and checked twice' : p.by === 'guide' ? ' · answer from the Beauty & Truth guide' : ' · answer from Beauty & Truth’s answer key') + '</p></div>';
        }
        if (mark) {
          h += board(w, true) + photo(w, true);
          if (!inkVisible(inkOps(w)).length && !rec().ph[w]) h += '<p class="small muted">No working kept in the app (it may be on paper).</p>';
          h += '<div class="bp-marks">' + [['r', '✓ Right'], ['s', '½ Small slip'], ['x', '✗ Not yet']].map(function (b) { return '<button class="bp-m' + (m === b[0] ? ' on ' + b[0] : '') + '" data-act="bp-m" data-v="' + k + ',' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>';
        } else h += '<div class="bp-work">' + board(w) + ' ' + photo(w) + '</div>';
        h += '</div>';
      });
    });
    if (mark) {
      var j = judge(T, x.m);
      h += '<div class="bt-page"><p>' + (j.all ? (j.pass ? '<b>Passed.</b> ' : '<b>Not passed yet.</b> ') + (j.no ? j.no + ' not yet. ' : '') + (j.sl ? j.sl + ' small slip' + (j.sl > 1 ? 's' : '') + '.' : '') : 'Mark every problem to finish.') + '</p>' +
        '<button class="btn" data-act="bp-save"' + (j.all ? '' : ' disabled') + '>Save the marks and go on</button></div>';
    } else if (!x.ready) h += '<div class="bt-end"><button class="btn" data-act="bp-ready">I have finished. Call Mum</button></div>';
    else h += '<p class="bp-wait">Done! Mum will mark this.</p>';
    return h;
  }
  function sheet(who, tickId) {
    if (who && who !== U.who) U = { who: who, view: 'home', mum: 0, open: {}, sure: '', tick: null };
    if (tickId) U.tick = tickId;
    if (U.view === 'mark' && !isMum()) U.view = 'home';
    var title = 'Maths, Beauty & Truth';
    if (!D) return { title: title, who: U.who, body: lockView() };
    var body = U.view === 'check' ? checkView(false) : U.view === 'mark' ? checkView(true) : homeView();
    setTimeout(initBoards, 0);
    return { title: title, who: U.who, body: body };
  }
  function mumThen(f) {
    if (isMum()) { U.mum = Date.now(); f(); return; }
    var who = U.who, go = function () { U.mum = Date.now(); f(); A().openSheet('btp:' + who); };
    if (A().hasPin('mum')) A().askPin('mum', go); else go();
  }
  function act(a, v) {
    if (a === 'bp-unlock') { var el = document.getElementById('bp-code'); unlock(((el && el.value) || '').trim().toLowerCase()); return; }
    if (!D) return;
    var r = active(); if (isMum()) U.mum = Date.now();
    switch (a) {
      case 'bp-home': U.view = 'home'; refresh(true); break;
      case 'bp-go': U.view = 'check'; refresh(true); break;
      case 'bp-mum': mumThen(function () {}); break;
      case 'bp-lock': U.mum = 0; if (U.view === 'mark') U.view = 'home'; refresh(true); break;
      case 'bp-mark': mumThen(function () { U.view = 'mark'; }); refresh(true); break;
      case 'bp-new':
        if (U.sure !== 'new') { U.sure = 'new'; refresh(); setTimeout(function () { if (U.sure === 'new') { U.sure = ''; refresh(); } }, 4000); break; }
        U.sure = ''; var R = rec(), sel = document.querySelector('[data-bpsel="first"]'), first = (sel && sel.value) || R.first || FIRST[U.who] || D.terms[0].id;
        R.first = first; if (r) { r.place = 'stopped'; r.done = A().today(); }
        R.runs.push({ id: A().today() + (R.runs.some(function (x) { return x.id.indexOf(A().today()) === 0; }) ? ' (' + (R.runs.length + 1) + ')' : ''), start: first, cur: first, res: {} });
        A().save(); A().toast('Check started at ' + name(first)); refresh(); break;
      case 'bp-board': U.open[v] = !U.open[v]; refresh(); break;
      case 'bp-pen': if (v === 'er') PEN.er = !PEN.er; else { PEN.c = +v; PEN.er = false; } refresh(); break;
      case 'bp-undo': var o = inkOps(v); if (!o.length) { A().toast('Nothing to undo'); break; } o.pop(); inkPut(v, o); refresh(); break;
      case 'bp-clear': var o2 = inkOps(v); if (!inkVisible(o2).length) break; o2.push(['c']); inkPut(v, o2); A().toast('Cleared. ↶ Undo brings it back.'); refresh(); break;
      case 'bp-ready': if (!r) break; marks(r, r.cur).ready = A().today(); if (U.tick) A().tick(U.tick); else A().save(); A().toast('Well done. Now call Mum.'); U.view = 'home'; refresh(true); break;
      case 'bp-m': if (!r || !isMum()) break; var p = v.split(','), x = marks(r, r.cur); x.m[p[0]] = x.m[p[0]] === p[1] ? undefined : p[1]; if (!x.m[p[0]]) delete x.m[p[0]]; A().save(); refresh(); break;
      case 'bp-save':
        if (!r || !isMum()) break; var T = term(r.cur), xm = marks(r, r.cur), j = judge(T, xm.m); if (!j.all) break;
        xm.marked = A().today(); xm.pass = j.pass; var was = r.cur; step(r);
        if (r.place) { r.done = A().today(); A().toast(resultText(r)); U.view = 'home'; }
        else { A().toast(name(was) + (j.pass ? ' passed. Next: ' : ' not yet. Next: ') + name(r.cur)); U.view = 'home'; }
        A().save(); refresh(true); break;
    }
  }
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el.getAttribute || el.getAttribute('data-bpsel') !== 'first' || !D) return;
    rec().first = el.value; A().save();
  });
  window.SDBTP = { sheet: sheet, act: act };
})();
