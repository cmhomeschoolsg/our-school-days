/* Maths, Beauty & Truth: the placement check.
   Beauty & Truth has no placement test, so this uses the real problems from each term's exam suggestions in the
   family's own guides (P.U.S. programme questions, B&T's own questions, and the Strayer-Upton pages they name).
   It is kept locked (data/bt/place.bin, same family code as the guide) because the site is public.
   She works on paper or on the board and types her answer; where the answer is a number the app marks it right or
   wrong at once (one try). Mum looks over the marks, marks the rest, and the check moves a term up or down until it
   finds the first term she has not yet got: that is where she starts.
   Pass rule (ours, not B&T's): no problem "not yet", and at most one small slip. */
(function () {
  var A = function () { return window.SDapp; };
  var D = null, KEY = null, LOADING = false, ERR = '';
  var U = { who: 'emma', view: 'home', mum: 0, open: {}, sure: '', tick: null };
  var FIRST = { emma: 'y4' }; // where each girl's first check starts (Mum can change it): the end of Year 4, so a pass means ready for Year 5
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
        D = JSON.parse(new TextDecoder().decode(plain)); D.terms.forEach(function (T) { T.id = 'y' + T.y + 't' + T.t; }); D.years = D.years || []; D.years.forEach(function (Y) { Y.id = 'y' + Y.y; Y.year = 1; });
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
  // {3/4} and {2 1/2} are drawn as fractions; {{a|b}} is a fraction with working in it; ^{2} is raised; ⟬name⟭ is a picture from the guide
  function fr(s) {
    var h = esc(s).replace(/\{(\d+ )?([\d.,]+)\/([\d.,]+)\}/g, function (m, w, n, d) {
      return (w ? '<span class="bp-w">' + w.trim() + '</span>' : '') + '<span class="bp-fr"><span>' + n + '</span><span>' + d + '</span></span>';
    });
    h = h.replace(/‾\{([^}]*)\}/g, '<span class="g-seg">$1</span>');
    h = h.replace(/↔\{([^}]*)\}/g, '<span class="g-line">$1</span>');   // a line's name, with a double arrow over the letters
    h = h.replace(/\{\{(.*?)\|(.*?)\}\}/g, '<span class="bp-fr"><span>$1</span><span>$2</span></span>').replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>');
    return h.replace(/⟬(@?)([\w-]+)⟭/g, function (m, big, n) { var u = img(n); return u ? '<img class="' + (big ? 'bl-gd' : 'bl-gdi') + '" src="' + u + '" alt="From the guide">' : '<span class="muted">(picture)</span>'; });
  }
  // a whole-year check has the id 'y4'; it sorts with the end of that year
  function isYear(id) { return /^y\d+$/.test(id || ''); }
  function term(id) { var L = isYear(id) ? D.years || [] : D.terms; for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function idx(id) { if (isYear(id)) { var e = -1; D.terms.forEach(function (T, i) { if (T.y === +id.slice(1)) e = i; }); return e; } for (var i = 0; i < D.terms.length; i++) if (D.terms[i].id === id) return i; return -1; }
  function name(id) { var m = /^y(\d+)t(\d+)$/.exec(id || ''); if (m) return 'Year ' + m[1] + ', Term ' + m[2]; m = /^y(\d+)$/.exec(id || ''); return m ? 'Year ' + m[1] + ' check' : ''; }
  function firstFor(who) { var f = FIRST[who]; return f && term(f) ? f : f === 'y4' && term('y4t3') ? 'y4t3' : D.terms[0].id; }
  function startOpts(sel) { return D.years.concat(D.terms).map(function (T) { return '<option value="' + T.id + '"' + (T.id === sel ? ' selected' : '') + '>' + name(T.id) + (T.year ? ' (whole year)' : '') + '</option>'; }).join(''); }
  function rec() { var S = A().S(); S.btp = S.btp || {}; S.btp[U.who] = S.btp[U.who] || { runs: [], ink: {}, ph: {} }; var R = S.btp[U.who]; R.ink = R.ink || {}; R.ph = R.ph || {};
    // 8 Dec 2026: Emma's check moved from Year 5 Term 1 to Year 4 Term 3 (end of Year 4). Once: an old saved start and a first
    // check that has nothing answered yet move with it. A check she has answered in is left exactly as it is.
    if (U.who === 'emma' && !R.y4t3) {
      R.y4t3 = 1; if (R.first === 'y5t1') R.first = 'y4t3';
      var r0 = R.runs.length === 1 ? R.runs[0] : null;
      if (r0 && !r0.place && !r0.redo && r0.start === 'y5t1' && r0.cur === 'y5t1' && emptyRun(r0)) { r0.start = r0.cur = 'y4t3'; r0.res = {}; }
      A().save();
    }
    if (U.who === 'emma' && !R.yr4 && D && term('y4')) {
      R.yr4 = 1; if (R.first === 'y4t3') R.first = 'y4';
      var r1 = R.runs.length === 1 ? R.runs[0] : null;
      if (r1 && !r1.place && !r1.redo && r1.start === 'y4t3' && r1.cur === 'y4t3' && emptyRun(r1)) { r1.start = r1.cur = 'y4'; r1.res = {}; }
      A().save();
    }
    return R; }
  function run() { var R = rec(); return R.runs.length ? R.runs[R.runs.length - 1] : null; }
  function active() { var r = run(); return r && !r.place ? r : null; }
  function inRun(r, T, i) { return !(r && r.only) || (r.only[T.id] || []).indexOf(i) >= 0; }
  function probs(T, r) { var out = []; T.ideas.forEach(function (I, i) { if (!inRun(r, T, i)) return; I.probs.forEach(function (p, j) { out.push({ k: i + '-' + j, p: p, idea: I.name, i: i, must: !!I.must }); }); }); return out; }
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
  function board(k, ro, bg, ar) {
    var has = inkVisible(inkOps(k)).length, st = bg ? ' style="background:#fff url(' + bg + ') 0 0/100% 100% no-repeat"' : '', da = ar ? ' data-ar="' + ar + '"' : '';
    if (ro) return has ? '<div class="bp-board ro"><canvas data-bpk="' + esc(k) + '" data-ro="1"></canvas></div>' : '';
    if (!U.open[k]) return '<button class="btn ghost small" data-act="bp-board" data-v="' + esc(k) + '">✏️ ' + (has ? 'Open my board' : 'Work it on the board') + '</button>';
    return '<div class="bp-tools"><button class="bt-pen' + (!PEN.er && PEN.c === 0 ? ' on' : '') + '" style="--pc:#2b2b2b" data-act="bp-pen" data-v="0" aria-label="Pencil"></button><button class="bt-pen' + (!PEN.er && PEN.c === 1 ? ' on' : '') + '" style="--pc:#d62828" data-act="bp-pen" data-v="1" aria-label="Red"></button><button class="bt-pen' + (!PEN.er && PEN.c === 2 ? ' on' : '') + '" style="--pc:#1d4ed8" data-act="bp-pen" data-v="2" aria-label="Blue"></button>' +
      '<button class="bt-inkb' + (PEN.er ? ' on' : '') + '" data-act="bp-pen" data-v="er">Rubber</button><button class="bt-inkb" data-act="bp-undo" data-v="' + esc(k) + '">↶ Undo</button><button class="bt-inkb" data-act="bp-clear" data-v="' + esc(k) + '">Clear</button><button class="bt-inkb" data-act="bp-board" data-v="' + esc(k) + '">Close the board</button></div>' +
      '<div class="bp-board"' + st + '><canvas data-bpk="' + esc(k) + '"' + da + (bg ? ' data-bg="1"' : '') + ' style="aspect-ratio:' + (1 / (ar || 0.6)) + '"></canvas></div>';
  }
  // 8 Dec 2026 (Mum: scrolling the sheet drew on it; she wants it as the iPad works). One finger or the Apple Pencil
  // writes; two fingers scroll the page, and a stroke the first finger had started is taken back. Once the pencil has
  // been used, a resting hand never writes (one finger does nothing, two still scroll).
  function scroller(el) {
    for (var p = el.parentElement; p; p = p.parentElement) { var o = getComputedStyle(p).overflowY; if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight) return p; }
    return document.scrollingElement || document.documentElement;
  }
  function initBoards() {
    document.querySelectorAll('canvas[data-bpk]').forEach(function (cv) {
      if (cv._on) return; cv._on = 1;
      var k = cv.getAttribute('data-bpk'), ro = cv.getAttribute('data-ro');
      var ar = +(cv.getAttribute('data-ar') || 0.6); cv.style.aspectRatio = String(1 / ar);
      var size = function () { var d = window.devicePixelRatio || 1, w = Math.round(cv.clientWidth * d); if (!w) return; if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * ar); } inkDraw(cv, inkOps(k)); };
      size(); if (window.ResizeObserver) new ResizeObserver(size).observe(cv);
      if (ro) return;
      var cur = null, pen = false, T = {}, nT = 0, two = null, sc = null;
      cv.style.touchAction = 'none';
      var pos = function (e) { var r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 2000 / r.width), Math.round((e.clientY - r.top) * 2000 / r.width)]; };
      var mid = function () { var x = 0, y = 0, n = 0; for (var id in T) { x += T[id][0]; y += T[id][1]; n++; } return [x / n, y / n]; };
      cv.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'pen') pen = true;
        if (e.pointerType === 'touch') {
          if (!T[e.pointerId]) nT++; T[e.pointerId] = [e.clientX, e.clientY]; e.preventDefault();
          if (nT >= 2) {   // two fingers: scroll, and take back what the first finger began to draw
            if (cur && cur.touch) { cur = null; inkDraw(cv, inkOps(k)); later(); }
            two = mid(); sc = scroller(cv); return;
          }
          if (pen || two) return;
        }
        window.SDdrawing = 1; var p = pos(e); cur = ['d', PEN.er ? -1 : PEN.c, p[0], p[1]]; if (e.pointerType === 'touch') cur.touch = 1;
        try { cv.setPointerCapture(e.pointerId); } catch (er) {}
        inkLine(cv.getContext('2d'), cv.width, cur, 2); e.preventDefault();
      });
      cv.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch' && T[e.pointerId]) {
          T[e.pointerId] = [e.clientX, e.clientY];
          if (two) { var m = mid(); sc.scrollTop -= m[1] - two[1]; sc.scrollLeft -= m[0] - two[0]; two = m; e.preventDefault(); return; }
        }
        if (!cur) return; var p = pos(e), n = cur.length; if (Math.abs(p[0] - cur[n - 2]) + Math.abs(p[1] - cur[n - 1]) < 4) return;
        cur.push(p[0], p[1]); if (cur[1] < 0) inkDraw(cv, inkOps(k).concat([cur])); else inkLine(cv.getContext('2d'), cv.width, cur, cur.length - 4); e.preventDefault();
      });
      var lift = function (e) { if (e.pointerType === 'touch' && T[e.pointerId]) { delete T[e.pointerId]; nT--; if (!nT) two = null; } };
      // while she is writing, a sync from another iPad waits until she lifts the pen (it used to redraw the page mid-stroke)
      var later = function () { window.SDdrawing = 0; if (window.SDredrawWanted) { window.SDredrawWanted = 0; setTimeout(function () { if (window.SD) window.SD.redraw(); }, 0); } };
      var up = function (e) { lift(e); if (!cur) return; var ops = inkOps(k); delete cur.touch; ops.push(cur); cur = null; inkPut(k, ops); inkDraw(cv, ops); later(); };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', function (e) { lift(e); if (!cur) return; cur = null; inkDraw(cv, inkOps(k)); later(); });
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
    if (r.redo) { var o = r.order || [], n = o.indexOf(r.cur) + 1; if (n < o.length) r.cur = o[n]; else r.place = 'redo'; return; }
    if (isYear(r.cur)) {
      // Passed: start the next year. Not passed: if one or two must-know topics are "not yet", reteach those first and still start
      // the next year; if more, go back into the year, to the earliest term a missed must-know topic comes from.
      var Y = term(r.cur), m = r.res[r.cur].m || {}, gaps = [], nxt = 'y' + (Y.y + 1) + 't1';
      Y.ideas.forEach(function (I, i) { if (I.must && I.probs.some(function (p, j) { return m[i + '-' + j] === 'x'; })) gaps.push(I); });
      r.gaps = gaps.length;
      if (gaps.length <= 2) { r.place = idx(nxt) >= 0 ? nxt : 'done'; return; }
      var first = null; gaps.forEach(function (I) { I.probs.forEach(function (p) { if (p.from && idx(p.from) >= 0 && (!first || idx(p.from) < idx(first))) first = p.from; }); });
      r.place = first || 'y' + Y.y + 't1'; return;
    }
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
  // ---------- her typed answer: the app marks it when the answer is one number; anything else Mum marks ----------
  function nums(t) { return String(t).replace(/,(?=\d{3})/g, '').match(/-?\d+\s+\d+\/\d+|-?\d*\.?\d+\/\d*\.?\d+|-?\d*\.\d+|-?\d+/g) || []; }
  function oneNum(t) { var v = numVal(t); if (v != null) return v; var n = nums(t); return n.length === 1 ? numVal(n[0]) : null; }
  function autoAns(p) { return oneNum(ansText(String(p.a).replace(/⟬[^⟭]*⟭/g, ' ').replace(/⟦[^⟧]*⟧/g, ' ').replace(/[⟪⟫]/g, ''))); }
  function sameNum(a, b) { return Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b)); }
  // Every answer she types, every change and every mark Mum gives is kept in x.log, so nothing is lost.
  function now() { var d = new Date(); return A().today() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function logIt(x, e) { x.log = x.log || []; e.at = now(); x.log.push(e); }
  function ansBox(p, k, x, ro) {
    var an = (x.ans || {})[k];
    if (an && an.chg) return '<p style="margin:10px 0 0">Your answer: <b>' + esc(an.v) + '</b> <span class="small muted">You changed this one, so Mum will mark it.</span></p>' + (ro ? '' : '<button class="btn ghost small" data-act="bp-ansundo" data-v="' + esc(k) + '">↶ Change my answer</button>');
    if (an) return '<p style="margin:10px 0 0">Your answer: <b>' + esc(an.v) + '</b> ' + (an.a === 'r' ? '<span class="bp-m on r" style="padding:3px 10px">✓ Right</span>' : an.a === 'x' ? '<span class="bp-m on x" style="padding:3px 10px">✗ Not right</span>' : '<span class="small muted">Mum will mark this one.</span>') + '</p>' + (ro ? '' : '<button class="btn ghost small" data-act="bp-ansundo" data-v="' + esc(k) + '">↶ Typed it wrong? Change my answer</button>');
    if (ro) return '';
    var auto = autoAns(p) != null;
    return '<div class="bl-in"><input id="bp-ans-' + esc(k) + '" value="' + esc((U.draft || {})[k] || '') + '" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Your answer"><button class="btn" data-act="bp-chk" data-v="' + esc(k) + '">' + (auto ? 'Check' : 'Keep my answer') + '</button></div>' +
      '<p class="small muted" style="margin:0">' + (auto ? 'One try, so check your working first.' : 'Mum will mark this one.') + '</p>';
  }
  function logHTML(x, k) {
    var l = (x.log || []).filter(function (e) { return e.k === k && e.e !== 'Mum'; }); if (l.length < 2) return '';
    return '<p class="small muted" style="margin:0 0 6px">Everything she typed: ' + l.map(function (e) { return esc(e.at.slice(11)) + ' ' + (e.e === 'taken back' ? 'took back ' : '') + '<b>' + esc(e.v) + '</b>' + (e.a && e.e !== 'taken back' ? ' (' + (e.a === 'r' ? '✓' : '✗') + ')' : ''); }).join(' → ') + '</p>';
  }
  // the answer key for Mum: the answer, the source's own working where it gives any (p.how), notes and where it comes from
  function keyHTML(p) {
    var h = '<div class="bt-mum small"><b>Answer</b><p>' + fr(p.a) + '</p>' + (p.note ? '<p>' + esc(p.note) + '</p>' : '') + '<p class="muted">' + esc(p.src) + (p.by === 'ours' ? ' · answer worked out by us and checked twice' : p.by === 'claude' ? ' · answer worked out by Claude and checked again by computer (no answer key for this year)' : p.by === 'guide' ? ' · answer from the Beauty & Truth guide' : p.by === 'su' ? ' · answer from Strayer-Upton’s answer pages' : ' · answer from Beauty & Truth’s answer key') + '</p></div>';
    if (p.how) { var hw = '<b>Working, as the source gives it</b><p>' + fr(p.how).replace(/\n/g, '<br>') + '</p>', at = h.indexOf('</p>') + 4; h = h.slice(0, at) + hw + h.slice(at); }
    return h;
  }
  function emptyRun(x) { return !Object.keys(x.res).some(function (t) { var y = x.res[t]; return y.marked || y.ready || Object.keys(y.ans || {}).length || Object.keys(y.m || {}).length || (y.log || []).length; }); }
  function judge(T, m, r) {
    var ps = probs(T, r), all = ps.every(function (q) { return m[q.k]; }), no = ps.filter(function (q) { return m[q.k] === 'x'; }).length, sl = ps.filter(function (q) { return m[q.k] === 's'; }).length;
    if (T.year) {   // whole year (ours, agreed with Mum 9 Dec 2026): nothing "not yet" on a must-know topic, at most two "not yet" on the others
      var mx = ps.filter(function (q) { return q.must && m[q.k] === 'x'; }).length;
      return { all: all, pass: mx === 0 && no - mx <= 2, no: no, sl: sl, mx: mx };
    }
    return { all: all, pass: no === 0 && sl <= 1, no: no, sl: sl };
  }
  // ---------- the score, the move up or down, and the topics to revise ----------
  // A term is scored as soon as every problem has a mark (the app's own, or Mum's for answers it can't mark).
  function score(r, tid) {
    var T = term(tid), x = r.res[tid] || {}, m = x.m || {}, ps = probs(T, r), out = { n: ps.length, r: 0, s: 0, x: 0, rev: [] };
    if (x.marked) { ps = ps.filter(function (q) { return m[q.k]; }); out.n = ps.length; }   // a problem added after the term was marked doesn't count against it
    ps.forEach(function (q) { var v = m[q.k]; if (v === 'r') out.r++; else if (v === 's' || v === 'x') { out[v]++; if (out.rev.indexOf(q.idea) < 0) out.rev.push(q.idea); } });
    return out;
  }
  function finishTerm(r) {
    var T = term(r.cur), x = marks(r, T.id), j = judge(T, x.m, r); if (!j.all) return null;
    x.marked = A().today(); x.pass = j.pass; r.hist = r.hist || []; r.hist.push(r.cur);
    var was = r.cur; step(r); if (r.place) r.done = A().today();
    return { was: was, pass: j.pass, sc: score(r, was) };
  }
  function moveText(f, r) {
    var t = name(f.was) + ': ' + f.sc.r + ' of ' + f.sc.n + ' right. ';
    if (r.place) return t + resultText(r);
    if (r.redo) return t + 'Next: ' + name(r.cur) + '.';
    return t + (f.pass ? 'Passed. Moving up to ' : 'Not yet. Moving down to ') + name(r.cur) + '.';
  }
  function scoreCard(r) {
    var ts = Object.keys(r.res).filter(function (t) { return r.res[t].marked; }).sort(function (p, q) { return idx(p) - idx(q); });
    if (!ts.length) return '';
    var h = '<div class="bt-page" style="min-height:0;margin:0 0 12px"><h3 style="margin:0 0 6px">' + (r.redo ? 'Checked again: scores' : 'Scores') + '</h3>', all = [];
    ts.forEach(function (t) {
      var sc = score(r, t), ok = r.res[t].pass;
      h += '<p style="margin:6px 0"><b>' + name(t) + ': ' + sc.r + ' of ' + sc.n + ' right</b>' + (sc.s ? ', ' + sc.s + ' small slip' + (sc.s > 1 ? 's' : '') : '') + (r.redo ? '' : ' <span class="bp-m on ' + (ok ? 'r' : 'x') + '" style="padding:2px 8px;font-size:14px">' + (ok ? '✓ Passed' : 'Not yet') + '</span>') + '</p>';
      if (sc.rev.length && !r.place) h += '<p class="small" style="margin:0 0 6px 12px">Topics to look at: ' + esc(sc.rev.join('; ')) + '</p>';
      sc.rev.forEach(function (x) { if (all.indexOf(x) < 0) all.push(x); });
    });
    if (r.place) h += r.redo ? '' : '<p class="bp-wait" style="margin:10px 0 0"><b>' + esc(resultText(r)) + '</b></p>';
    else if (r.redo) h += '<p class="small muted" style="margin:8px 0 0">Next: ' + name(r.cur) + '</p>';
    else h += '<p class="small muted" style="margin:8px 0 0">Next: ' + name(r.cur) + (idx(r.cur) > idx(ts[ts.length - 1]) ? ' (up a term)' : ' (down a term)') + '</p>';
    return h + '</div>';
  }
  // ---------- what the check shows: topic by topic, from fixed rules (no AI) ----------
  // For each topic in each marked term: Good = every problem right; More practice = only small slips;
  // Teach carefully = a "not yet" in the term where she starts (or, when checking again, still not right);
  // Not taught yet = a "not yet" in a term above where she starts (expected). Agreed with Mum, Dec 2026.
  function advice(r) {
    var out = [];
    if (!r || r.place === 'stopped') return out;
    Object.keys(r.res).filter(function (t) { return r.res[t].marked && term(t); }).sort(function (p, q) { return idx(p) - idx(q); }).forEach(function (tid) {
      var T = term(tid), m = r.res[tid].m || {};
      T.ideas.forEach(function (I, i) {
        if (!inRun(r, T, i)) return;
        var c = { r: 0, s: 0, x: 0 }; I.probs.forEach(function (p, j) { var v = m[i + '-' + j]; if (c[v] != null) c[v]++; });
        var n = c.r + c.s + c.x; if (!n) return;
        var cat = T.year && c.x ? (I.must ? 'teach' : 'catchup') : c.x ? (!r.redo && r.place && r.place !== 'done' && r.place !== 'redo' && idx(tid) > idx(r.place) ? 'later' : 'teach') : c.s ? 'practice' : 'good';
        out.push({ tid: tid, i: i, name: I.name, must: !!I.must, why: I.why || '', cat: cat, c: c, n: n, les: I.les || [], su: I.su || [] });
      });
    });
    return out;
  }
  function lastPlaced() { var R = rec(); for (var i = R.runs.length - 1; i >= 0; i--) { var x = R.runs[i]; if (!x.redo && x.place && x.place !== 'stopped') return x; } return null; }
  // lesson codes such as "AR. Y5. T1. W2. L1" shown as "Year 5, Term 1: Week 2 Lesson 1, …"
  function lesText(les) {
    return les.map(function (c) { var m = /(IG|AR)?\.?\s*Y\s*(\d+)\.?\s*T\s*(\d+)\.?\s*(?:W\s*(\d+)\.?\s*)?L\s*(\w+)/.exec(c); return m ? (m[1] === 'IG' ? 'Geometry ' : '') + 'Y' + m[2] + ' T' + m[3] + (m[4] ? ' Wk ' + m[4] : '') + ' L' + m[5] : c; }).join(', ');
  }
  function suText(su) { return su.map(function (x) { return 'Strayer-Upton Book ' + x.b + ', p. ' + (x.p || []).join(', '); }).join('; '); }
  // where she is now in her own lessons (the lesson open or the last one done), as a term id
  function lessonTerm() {
    var L = lrec(), codes = Object.keys(L.done || {}).filter(function (c) { return /^AR/.test(c); }), m, best = null;
    if (L.pos && /^AR/.test(L.pos.code)) codes.push(L.pos.code);
    codes.forEach(function (c) { m = /Y\s*(\d+)\.?\s*T\s*(\d+)/.exec(c); if (m) { var id = 'y' + m[1] + 't' + m[2]; if (idx(id) >= 0 && (!best || idx(id) > idx(best))) best = id; } });
    if (L.pos && /^AR/.test(L.pos.code)) { m = /Y\s*(\d+)\.?\s*T\s*(\d+)/.exec(L.pos.code); if (m && idx('y' + m[1] + 't' + m[2]) >= 0) best = 'y' + m[1] + 't' + m[2]; }
    return best;
  }
  function whereNext(rp, mum) {
    var cur = lessonTerm(), pl = rp.place, h = '';
    var pi = pl === 'done' ? D.terms.length : idx(pl), ci = cur ? idx(cur) : -1;
    if (!cur) h = pl === 'done' ? 'Move ahead: she has passed every term to the end of Year 6.' : 'Start her lessons at ' + name(pl) + '.';
    else if (pi > ci) h = 'Move ahead: ' + (pl === 'done' ? 'she has passed every term to the end of Year 6' : 'she can go on to ' + name(pl)) + '. (Her lessons are at ' + name(cur) + ' now.)';
    else if (pi === ci) h = 'Stay: carry on in ' + name(cur) + ', where her lessons are now.';
    else h = 'Go back to ' + name(pl) + '. (Her lessons are at ' + name(cur) + ' now.)';
    if (isYear(rp.start) && !rp.redo) {
      var Yy = +rp.start.slice(1);
      h = rp.res[rp.start] && rp.res[rp.start].pass ? 'Ready for Year ' + (Yy + 1) + '. ' + h : rp.gaps && rp.gaps <= 2 ? 'Nearly ready for Year ' + (Yy + 1) + ': reteach the must-know topics below first. ' + h : 'Not ready for Year ' + (Yy + 1) + ' yet: too many must-know topics need teaching. ' + h;
    }
    var out = '<p class="bp-wait" style="margin:0 0 10px"><b>' + esc(h) + '</b></p>';
    if (mum && lrec().posBack) out += '<p style="margin:0 0 10px"><button class="btn ghost small" data-act="bp-lback">↶ Undo: put her lessons back where they were</button></p>';
    if (mum && pl !== 'done' && pl !== cur) {
      var Dl = lessonsData(), m = /^y(\d+)t/.exec(pl);
      if (Dl && m && +m[1] === +Dl.year && lessonTerm() !== pl) out += '<p style="margin:0 0 10px"><button class="btn small" data-act="bp-lmove" data-v="' + pl + '">Move her lessons to the start of ' + name(pl) + '</button> <span class="small muted">Her ticks are kept.</span></p>';
      else if (m) out += '<p class="small" style="margin:0 0 10px">Year ' + m[1] + ' lessons are not in the app yet. Ask Claude to add them (the guide is on your Mac).</p>';
    }
    return out;
  }
  var CATS = [
    ['good', 'Good', 'Every problem on this topic was right.'],
    ['practice', 'More practice', 'Only small slips. A few short problems each day from the pages below, then go on.'],
    ['teach', 'Teach carefully', 'A problem marked “not yet”. Go slowly through these lessons; the check-again button below re-checks them once the lessons are done.'],
    ['catchup', 'Catch up as she goes', 'Not yet, but not a must-know topic: the next year reviews it, so she can go on and catch up when it comes.'],
    ['later', 'Not taught yet', 'From a term above where she starts, so this is expected. Her lessons will teach it.']
  ];
  function adviceCard(r) {
    if (!r.place || r.place === 'stopped') return '';
    var ad = advice(r); if (!ad.length) return '';
    var mum = isMum(), h = '<div class="bt-page" style="min-height:0;margin:0 0 12px"><h3 style="margin:0 0 8px">What the check shows</h3>';
    if (!mum) {
      var good = ad.filter(function (e) { return e.cat === 'good'; }), work = ad.filter(function (e) { return e.cat === 'teach' || e.cat === 'practice' || e.cat === 'catchup'; });
      var nm = function (l) { var o = []; l.forEach(function (e) { if (o.indexOf(e.name) < 0) o.push(e.name); }); return esc(o.join('; ')); };
      if (good.length) h += '<p style="margin:0 0 8px"><b>What you know well:</b> ' + nm(good) + '</p>';
      if (work.length) h += '<p style="margin:0 0 8px"><b>What we’ll work on:</b> ' + nm(work) + '</p>';
      return h + '</div>';
    }
    var rp = r.redo ? lastPlaced() : r;
    if (rp) h += whereNext(rp, true);
    if (r.redo) h += '<p class="small muted" style="margin:0 0 8px">These are the results of checking again (' + esc(r.id) + '). “Teach carefully” here means still not right.</p>';
    CATS.forEach(function (C) {
      var l = ad.filter(function (e) { return e.cat === C[0]; }); if (!l.length) return;
      var yr = term(r.cur) && term(r.cur).year || isYear(l[0].tid);
      h += '<h4 class="bp-idea" style="margin:12px 0 2px">' + C[1] + '</h4><p class="small muted" style="margin:0 0 4px">' + (yr && C[0] === 'teach' ? 'A must-know topic marked “not yet”. Reteach these lessons before going on; the check-again button below re-checks them afterwards.' : C[2]) + '</p>';
      l.forEach(function (e) {
        h += '<div class="bt-recrow" style="padding:6px 0"><b>' + esc(e.name) + '</b> <span class="small muted">' + name(e.tid) + ' · ' + e.c.r + ' of ' + e.n + ' right' + (e.c.s ? ', ' + e.c.s + ' slip' + (e.c.s > 1 ? 's' : '') : '') + '</span>';
        if (e.must) h += '<small>Must-know: ' + esc(e.why || 'the next year builds on it') + '</small>';
        if ((C[0] === 'teach' || C[0] === 'later' || C[0] === 'catchup') && e.les.length) h += '<small>Lessons: ' + esc(lesText(e.les)) + '</small>';
        if ((C[0] === 'practice' || C[0] === 'teach') && e.su.length) h += '<small>Practice: ' + esc(suText(e.su)) + '</small>';
        h += '</div>';
      });
    });
    h += '<p class="small muted" style="margin:10px 0 0">Most topics have only one to three problems, so this is a rough guide. You can change any mark with “Undo the last move” below.</p>';
    if (!active() && r === run() && ad.some(function (e) { return e.cat === 'teach' || e.cat === 'practice' || e.cat === 'catchup'; }))
      h += '<p style="margin:10px 0 0"><button class="btn ghost small" data-act="bp-redo">Check these topics again</button> <span class="small muted">Only the “more practice” and “teach carefully” topics, with the same problems. Best once those lessons are done.</span></p>';
    return h + '</div>';
  }
  // ---------- views ----------
  function resultText(r) {
    if (r.place === 'done') return 'Every term up to the end of Year 6 is passed.';
    if (r.place === 'stopped') return 'Stopped before the end.';
    if (r.place === 'redo') return 'Checked again.';
    return 'Start at ' + name(r.place) + '.';
  }
  function homeView() {
    var R = rec(), r = run(), h = '';
    if (U.who === 'emily') { var Dl1 = lessonsData(); if (Dl1) migrate(Dl1); return (Dl1 ? lessonsHome(Dl1) : '<p class="muted">Opening the lessons…</p>') + mumBox(); }
    h += '<div class="bt-page" style="min-height:0;margin:0 0 12px"><h3 style="margin:0 0 6px">Placement check</h3><p style="margin:0 0 10px">A few real problems from one term of Beauty & Truth. Work each one on paper or on the board, and show all your working. Then type your answer and tap Check: the app tells you if it is right. There is no time limit, and no hints: just do your best thinking. When you finish, the app scores it and tells you whether you go up or down a term, and what to revise.</p>';
    var a = active();
    if (a) {
      var ra = a.res[a.cur] || {};
      h += ra.ready && !ra.marked ? '<p class="bp-wait">Done! Mum will mark the answers the app could not mark, then you will see your score.</p>' : '';
      h += '<button class="bt-continue" data-act="bp-go"><b>' + (ra.ready ? 'Look at my check' : 'Go to my check') + ': ' + name(a.cur) + (a.redo ? ' (checking again)' : '') + '</b><span>' + probs(term(a.cur), a).length + (probs(term(a.cur), a).length === 1 ? ' problem' : ' problems') + '</span></button>';
    } else if (r && r.place) {
      h += '<p class="small muted" style="margin:0">Checked ' + esc(r.done || '') + '</p>';
    } else { var f0 = rec().first || firstFor(U.who); if (!term(f0)) f0 = firstFor(U.who); h += '<button class="bt-continue" data-act="bp-start"><b>Start my check: ' + name(f0) + '</b><span>' + probs(term(f0)).length + ' problems</span></button>'; }
    h += '</div>';
    var shown = r && r.redo && !r.place ? lastPlaced() : r;   // while checking again, the last placement's results stay in view
    if (shown) h += scoreCard(shown) + adviceCard(shown);
    var Dl = lessonsData();
    if (lkey()) h += Dl ? lessonsHome(Dl) : '<p class="muted">Opening the lessons…</p>';
    h += mumBox();
    return h;
  }
  function mumBox() {
    var R = rec(), a = active(), r = run();
    var h = '<details class="bt-mumbox"' + (isMum() ? ' open' : '') + '><summary><b>For Mum</b></summary>';
    if (!isMum()) return h + '<p class="small">Marking, answers and starting a check are here, behind your PIN.</p><button class="btn small" data-act="bp-mum">Open with my PIN</button></details>';
    var first = (R.first || firstFor(U.who));
    h += '<p class="small" style="margin:6px 0">The check starts at one term. When every problem has a mark, the app scores it: if she gets it, it moves up a term; if not, down a term. A wrong answer the app marked may only be a small slip: use “Undo the last move” to change it. It stops at the first term she has not got yet, and that is where she starts. Pass: nothing marked “not yet”, and at most one small slip (our rule; Beauty & Truth has no placement test).</p>';
    h += '<p style="margin:8px 0 4px"><b>Start the check at</b></p><select class="input" data-bpsel="first" style="font-size:16px;padding:6px">' + startOpts(first) + '</select>';
    h += '<div class="btns" style="margin-top:8px">' + (a ? '<button class="btn small" data-act="bp-mark">Mark ' + name(a.cur) + '</button>' : '') +
      (r && r.hist && r.hist.length && r.place !== 'stopped' ? '<button class="btn ghost small" data-act="bp-unmove">' + (U.sure === 'unmove' ? 'Tap again to undo' : 'Undo the last move (' + name(r.hist[r.hist.length - 1]) + ') and change its marks') + '</button>' : '') +
      (a && emptyRun(a) && R.runs.length > 1 ? '<button class="btn ghost small" data-act="bp-cancel">↶ Cancel this new check (nothing answered yet)</button>' : '') +
      '<button class="btn ghost small" data-act="bp-new">' + (U.sure === 'new' ? 'Tap again to start a new check' : a ? 'Start again from the beginning' : 'Start a check') + '</button></div>';
    if (R.runs.length) {
      h += '<p style="margin:12px 0 4px"><b>Past checks</b></p>';
      R.runs.slice().reverse().forEach(function (x) {
        var ri = R.runs.indexOf(x), line = Object.keys(x.res).filter(function (t) { return term(t); }).sort(function (p, q) { return idx(p) - idx(q); }).map(function (t) { var sx = score(x, t); return '<button class="btn ghost small" data-act="bp-rev" data-v="' + ri + ',' + t + '">' + name(t) + (!x.res[t].marked ? ' (not marked yet)' : x.redo ? ' ' + sx.r + '/' + sx.n : x.res[t].pass ? ' ✓' : ' ✗') + '</button>'; }).join(' ');
        h += '<div class="bt-recrow"><b>' + esc(x.id) + (x.redo ? ' (checking again)' : '') + '</b>' + (x.place ? ': ' + esc(resultText(x)) : ' (still going: ' + name(x.cur) + ')') + '<small>' + (line ? 'Tap a term to see the problems, her answers and the answer key: ' + line : 'Nothing answered yet') + '</small></div>';
      });
    }
    h += '<p style="margin:12px 0 4px"><b>Problems and answers for any check</b></p><select class="input" data-bpsel="rev" style="font-size:16px;padding:6px">' + startOpts(first) + '</select> <button class="btn ghost small" data-act="bp-revsel">Show</button>';
    return h + '<p style="margin:10px 0 0"><button class="btn ghost small" data-act="bp-lock">Lock the Mum part</button></p></details>';
  }
  function checkView(mark) {
    var r = active(); if (!r) { U.view = 'home'; return homeView(); }
    var T = term(r.cur), x = marks(r, T.id), n = 0, h = '<div class="btns"><button class="btn ghost small" data-act="bp-home">‹ Back</button></div>';
    h += '<h3 style="margin:6px 0 2px">' + (mark ? 'Marking: ' : r.redo ? 'Checking again: ' : 'Placement check: ') + name(T.id) + '</h3>';
    if (!mark) h += '<p class="small muted" style="margin:0 0 10px">Show all your working, on paper or on the board. Then type your answer in the box and tap Check. Take a photo of your paper when you finish each one.' + (T.year ? ' This is the whole year, so you can stop any time and carry on tomorrow: your answers are kept.' : '') + '</p>';
    else h += '<p class="small muted" style="margin:0 0 10px">Mark each one. ✓ right, ½ a small slip (right idea, a small mistake), ✗ not yet. Where she typed a number, the app has marked it already: look at her working and change any mark you want (a ✗ may only be a small slip). You can talk her through a problem afterwards, but mark what she did on her own.' + (T.note ? ' ' + esc(T.note) : '') + '</p>';
    T.ideas.forEach(function (I, i) {
      if (!inRun(r, T, i)) return;
      h += '<h4 class="bp-idea">' + esc(I.name) + '</h4>';
      I.probs.forEach(function (p, j) {
        n++; var k = i + '-' + j, w = wk(r, T.id, k), m = x.m[k];
        h += '<div class="bt-page bp-prob"><p class="bp-q"><b>' + n + '.</b> ' + fr(p.q) + '</p>';
        if (mark || isMum()) {
          h += keyHTML(p);
        }
        if (mark) {
          var an = (x.ans || {})[k];
          h += an ? '<p class="small" style="margin:6px 0">Her answer: <b>' + esc(an.v) + '</b>' + (an.chg ? ' (changed: please mark it yourself' + (an.a ? '; the app would say ' + (an.a === 'r' ? '✓' : '✗') : '') + ')' : an.a ? ' (the app marked it ' + (an.a === 'r' ? '✓' : '✗') + ')' : '') + '</p>' : '<p class="small muted" style="margin:6px 0">No answer typed.</p>';
          h += logHTML(x, k);
          h += board(w, true) + photo(w, true);
          if (!inkVisible(inkOps(w)).length && !rec().ph[w]) h += '<p class="small muted">No working kept in the app (it may be on paper).</p>';
          h += '<div class="bp-marks">' + [['r', '✓ Right'], ['s', '½ Small slip'], ['x', '✗ Not yet']].map(function (b) { return '<button class="bp-m' + (m === b[0] ? ' on ' + b[0] : '') + '" data-act="bp-m" data-v="' + k + ',' + b[0] + '">' + b[1] + '</button>'; }).join('') + '</div>';
        } else h += '<div class="bp-work">' + board(w) + ' ' + photo(w) + '</div>' + ansBox(p, k, x, !!x.ready);
        h += '</div>';
      });
    });
    if (mark) {
      var j = judge(T, x.m, r);
      h += '<div class="bt-page"><p>' + (j.all ? (j.pass ? '<b>Passed.</b> ' : '<b>Not passed yet.</b> ') + (j.no ? j.no + ' not yet. ' : '') + (j.sl ? j.sl + ' small slip' + (j.sl > 1 ? 's' : '') + '.' : '') : 'Mark every problem to finish.') + '</p>' +
        '<button class="btn" data-act="bp-save"' + (j.all ? '' : ' disabled') + '>Save the marks and go on</button></div>';
    } else if (!x.ready) h += '<div class="bt-end"><button class="btn" data-act="bp-ready">I have finished. Call Mum</button></div>';
    else h += '<p class="bp-wait">Done! Mum will mark this.</p>' + (x.marked ? '' : '<button class="btn ghost small" data-act="bp-unready">↶ I’m not finished yet</button>');
    return h;
  }
  // ---------- Mum: the problems, answers and working for any term, with what she typed and how it was marked ----------
  function reviewView() {
    if (!isMum()) { U.view = 'home'; return homeView(); }
    var R = rec(), rv = U.rv || {}, x0 = rv.run >= 0 ? R.runs[rv.run] : null, T = term(rv.tid); if (!T) { U.view = 'home'; return homeView(); }
    var x = x0 ? (x0.res[T.id] || { m: {} }) : null, Dl = lessonsData(), n = 0;
    var h = '<div class="btns"><button class="btn ghost small" data-act="bp-home">‹ Back</button></div><h3 style="margin:6px 0 2px">Problems and answers: ' + name(T.id) + '</h3>';
    h += '<p class="small muted" style="margin:0 0 10px">' + (x0 ? 'Her check of ' + esc(x0.id) + (x0.redo ? ' (checking again)' : '') + ': what she typed, her marks, and the answer key. ' : 'The answer key for this term. ') + 'Answers come from Beauty & Truth’s answer keys, the guides or Strayer-Upton’s answer pages, as each one says.' + (T.note ? ' ' + esc(T.note) : '') + '</p>';
    T.ideas.forEach(function (I, i) {
      if (x0 && !inRun(x0, T, i)) return;
      h += '<h4 class="bp-idea">' + esc(I.name) + '</h4>';
      if (I.les && I.les.length) {
        var open = Dl ? I.les.filter(function (c) { return findL(Dl, c); }) : [];
        h += '<p class="small" style="margin:0 0 6px">Taught in: ' + esc(lesText(I.les)) + (open.length ? ' ' + open.map(function (c) { return '<button class="btn ghost small" data-act="bp-lopen" data-v="' + esc(c) + '">Open ' + esc(lesText([c])) + '</button>'; }).join(' ') : '') + '</p>';
      }
      I.probs.forEach(function (p, j) {
        n++; var k = i + '-' + j;
        h += '<div class="bt-page bp-prob"><p class="bp-q"><b>' + n + '.</b> ' + fr(p.q) + '</p>' + keyHTML(p);
        if (x) {
          var an = (x.ans || {})[k], mk = (x.m || {})[k], w = wk(x0, T.id, k);
          h += an ? '<p class="small" style="margin:6px 0">Her answer: <b>' + esc(an.v) + '</b></p>' : '<p class="small muted" style="margin:6px 0">No answer typed.</p>';
          h += logHTML(x, k);
          h += mk ? '<p class="small" style="margin:0 0 6px">Mark: <span class="bp-m on ' + mk + '" style="padding:2px 8px">' + (mk === 'r' ? '✓ Right' : mk === 's' ? '½ Small slip' : '✗ Not yet') + '</span></p>' : '';
          h += board(w, true) + photo(w, true);
        }
        h += '</div>';
      });
    });
    return h;
  }
  // ======================= Emma's lessons: Beauty & Truth, Arithmetic Year 5 =======================
  // One numbered step of the guide per screen, whole. The guide's answers stay hidden until she has shown her
  // working (on the board or in a photo) and taps Check. Mum's view (PIN) shows the teacher notes and answers.
  var LES = { who: { emma: 'ar5', emily: 'ar1' }, geo: { emma: 'ig1' } }, LD = {}, LDL = {}, IMG = {};
  // Hall & Stevens, Lessons in Experimental and Practical Geometry (1911): out of copyright, kept as page pictures in img/hs/
  var HSCH = { I: 1, II: 6, III: 11, IV: 14, V: 19, VI: 28, VII: 33, VIII: 41, IX: 48, X: 55, XI: 63, XII: 69, XIII: 79, XIV: 86 }, HSN = 103;
  // the guide's page numbers come from a different printing; checked page by page against this 1911 Macmillan printing
  var HSMAP = { 8: 6, 11: 8, 19: 14, 23: 17, 24: 18, 26: 19, 27: 20, 29: 21, 30: 22, 32: 23, 33: 24, 34: 26, 44: 33, 45: 34, 46: 34 };
  function lkey() { return LES.who[U.who] || null; }
  function lname(L, geo) { return geo || /^IG/.test(L.code) ? 'Geometry' : L.day ? 'Day ' + L.day : L.l === 'E' ? 'Exam week' : 'Lesson ' + L.l; }
  function Y1() { return U.who === 'emily'; }
  // Emily's ticks from the earlier Year 1 screen (one card at a time) carry over: each day she finished there is ticked here.
  // The old record is left as it was.
  function migrate(Dl) {
    var S = A().S(), old = S.btm && S.btm.emily, R = lrec();
    if (!old || R.from1) return;
    var map = Dl.old || {}, n = 0;
    Object.keys(old.done || {}).forEach(function (k) { var c = map[k]; if (c && !R.done[c]) { R.done[c] = old.done[k]; n++; } });
    var P0 = old.pos, k0 = P0 ? 't' + (P0.t + 1) + 'w' + (P0.w + 1) + 'd' + (P0.d + 1) : null;
    if (k0 && map[k0] && !R.pos) R.pos = { code: map[k0], ci: 0 };
    R.from1 = A().today() + ' (' + n + ' days)'; A().save();
  }
  function geoData() { var k = LES.geo[U.who]; return k ? lessonsData(k) : null; }
  function lessonsData(kk) {
    var k = kk || lkey(); if (!k || !KEY) return null; if (LD[k]) return LD[k];
    if (!LDL[k]) {
      LDL[k] = 1;
      fetch('data/bt/' + k + '.bin', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); })
        .then(function (buf) { var u = new Uint8Array(buf); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, KEY, u.slice(12)); })
        .then(function (p) { LD[k] = JSON.parse(new TextDecoder().decode(p)); refresh(); }).catch(function () { LDL[k] = 0; });
    }
    return null;
  }
  function img(name) {
    if (IMG[name] !== undefined) return IMG[name];
    IMG[name] = null;
    fetch('data/bt/' + name + '.bin', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); })
      .then(function (buf) { var u = new Uint8Array(buf); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, KEY, u.slice(12)); })
      .then(function (p) { IMG[name] = URL.createObjectURL(new Blob([p], { type: 'image/png' })); refresh(); }, function () { IMG[name] = false; refresh(); });
    return null;
  }
  function lrec() { var R = rec(); R.les = R.les || { done: {}, pos: null, st: {} }; R.les.st = R.les.st || {}; return R.les; }
  function allLessons(Dl) { var out = []; Dl.terms.forEach(function (T, t) { T.weeks.forEach(function (W, w) { W.lessons.forEach(function (L, l) { out.push({ t: t, w: w, l: l, L: L, T: T, W: W }); }); }); }); return out; }
  function findL(Dl, code) { if (/^IG/.test(code)) { var Gd = geoData(); if (!Gd) return null; Dl = Gd; } var a = allLessons(Dl); for (var i = 0; i < a.length; i++) if (a[i].L.code === code) { a[i].geo = /^IG/.test(code); a[i].D = Dl; return a[i]; } return null; }
  // text of the guide: {n/d}, ⟦for Mum⟧, ⟪italics⟫, ⟨answers⟩, and page numbers of Strayer-Upton as buttons
  function rt(t, show, pages) {
    var mum = isMum(), h = fr(t);
    h = h.replace(/⟦([^⟧]*)⟧\s*([.,;:](?=\s|$))?/g, function (m, x, p) { return '<span class="bl-note">' + x + (p || '') + '</span>'; });   // the guide's notes for the teacher: shown to everyone, in grey
    h = h.replace(/⟪([^⟫]*)⟫/g, '<i>$1</i>');
    h = h.replace(/⟨([^⟩]*)⟩/g, function (m, x) { var i = BL.n++; return ' ' + blankHTML(i, x, mum || show); });
    if (pages === 'hs') {
      h = h.replace(/\b(pp?\.|pages?)(\s*)((?:\d+(?:\s*[-–]\s*\d+)?(?:\s*(?:,|and|&amp;)\s*)?)+)/g, function (m, w, sp, nums) { return w + sp + nums.replace(/\d+/g, function (n) { return HSMAP[+n] ? '<button class="bl-pg" data-act="bp-hspg" data-v="' + HSMAP[+n] + ',' + n + '">' + n + '</button>' : n; }); });
      h = h.replace(/\bCh\.\s*([IVX]+)\b/g, function (m, c) { return HSCH[c] ? '<button class="bl-pg" data-act="bp-hspg" data-v="' + HSCH[c] + '">Ch. ' + c + '</button>' : m; });
    } else if (pages) h = h.replace(/\b(pp?\.|pages?)(\s*)((?:\d+(?:\s*[-–]\s*\d+)?(?:\s*(?:,|and|&amp;)\s*)?)+)/g, function (m, w, sp, nums) {
      return w + sp + nums.replace(/\d+/g, function (n) { return pages.indexOf(+n) >= 0 ? '<button class="bl-pg" data-act="bp-supg" data-v="' + n + '">' + n + '</button>' : n; });
    });
    return refsHTML(h);
  }
  // ---------- answers: each (answer) in the guide is a blank she fills in herself ----------
  // A number answer: she types hers and the app compares. A spoken or written answer: she says or writes hers, then looks.
  // A different answer gets a think-again prompt first; the guide's answer shows only after a second try.
  var BL = { n: 0, s: null, c: null };
  function ansText(x) { return x.replace(/↔\{([^}]*)\}/g, '$1').replace(/\{(\d+) ([\d.]+)\/([\d.]+)\}/g, '$1 $2/$3').replace(/\{\{(.*?)\|(.*?)\}\}/g, '($1)/($2)').replace(/\{([^}]*)\}/g, '$1').replace(/\^\{([^}]*)\}/g, '^$1').replace(/‾\{([^}]*)\}/g, '$1'); }
  function numVal(t) {
    t = String(t).trim().replace(/,(?=\d{3})/g, '').replace(/^\$/, '').replace(/\s*(¢|%|°|″|′|cents?|units?|ft\.?|in\.?|feet|inches|cm|mm|m|km|yd|lb|oz|g|kg)$/i, '').trim();
    var m;
    if ((m = /^(-?\d+)\s+(\d+)\/(\d+)$/.exec(t))) return +m[1] + m[2] / m[3];
    if ((m = /^(-?\d*\.?\d+)\/(\d*\.?\d+)$/.exec(t))) return m[1] / m[2];
    if (/^-?\d*\.?\d+$/.test(t)) return +t;
    if (Y1() && (m = /^(\d+)\s+[a-z][a-z’'\- ]*$/i.exec(t))) return +m[1];   // Year 1 answers such as "2 ears": she gives the number
    return null;
  }
  function isNumAns(x) { return numVal(ansText(x)) != null; }
  function bst(i) { var s = BL.s; s.b = s.b || {}; return s.b[i] = s.b[i] || {}; }
  function blankHTML(i, x, show) {
    if (show || !BL.s) return '<span class="bl-ans">' + x + '</span>';
    var b = bst(i);
    if (b.ok || b.shown) return '<span class="bl-ans' + (b.ok ? ' ok' : '') + '">' + (b.ok ? '✓ ' : '') + x + '</span>';
    return '<button class="bl-hid" data-act="bp-bl" data-v="' + i + '">' + (b.tries ? '?' : '?') + '</button>';
  }
  function hintFor(c, i) {
    var h = [], pg = stepPages(c), own = (c.hints && c.hints[i]) || c.hint, a = BL.ans[i] || {};
    if (own) (Array.isArray(own) ? own : [own]).forEach(function (t) { h.push(t); });
    h.push('Read the question again, slowly. What does it ask you to find?');
    if (a.sub > 0) h.push('Look back at the parts before this one. They lead up to it.');
    if (pg.length) h.push('Look at ' + (pg[0].hs ? 'the book' : 'page ' + pg[0].n) + ' again (on the right).');
    return h;
  }
  function blankPanel(c, ci) {
    var s = BL.s, i = s.open; if (i == null || !s.b || !s.b[i]) return '';
    var b = s.b[i], x = BL.ans[i] && BL.ans[i].x; if (x == null || b.ok || b.shown) return '';
    var num = isNumAns(x), h = '<div class="bl-try"><button class="btn ghost small" style="float:right" data-act="bp-blhide" data-v="' + i + '">' + (b.said ? 'Hide the answer' : 'Close') + '</button><b>Answer ' + (BL.ans.length > 1 ? (i + 1) + ' ' : '') + '</b>';
    if (b.tries && (num || b.said)) h += '<div class="bl-think"><b>Think again</b>' + (Y1() ? ' <button class="bl-key bl-sayb" data-act="bp-sayt" data-v="' + esc(hintFor(c, i).slice(0, 1 + b.tries).join(' ')) + '">🔊</button>' : '') + '<ul>' + hintFor(c, i).slice(0, 1 + b.tries).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';
    if (num && Y1()) h += '<div class="bl-in"><input id="bl-in" readonly autocomplete="off" placeholder="Your answer" value=""></div><div class="bl-keys">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'].map(function (k) { return k === '✓' ? '<button class="btn" data-act="bp-bltry" data-v="' + i + '">Check</button>' : '<button class="bl-key" data-act="bp-key" data-v="' + k + '">' + k + '</button>'; }).join('') + '</div>' + (b.tries >= 2 ? '<button class="btn ghost small" data-act="bp-blshow" data-v="' + i + '">Show me the answer</button>' : '');
    else if (num) h += '<div class="bl-in"><input id="bl-in" inputmode="decimal" autocomplete="off" placeholder="Your answer" value="' + esc(b.last || '') + '"><button class="btn" data-act="bp-bltry" data-v="' + i + '">Check</button></div>' + (b.tries >= 2 ? '<button class="btn ghost small" data-act="bp-blshow" data-v="' + i + '">Show me the answer</button>' : '');
    else if (!b.said) h += '<p class="small">Say your answer out loud, or write it on the board or paper. Then look.' + (Y1() ? ' <button class="bl-key bl-sayb" data-act="bp-sayt" data-v="Say your answer out loud. Then tap: I have my answer.">🔊</button>' : '') + '</p><button class="btn" data-act="bp-blsaid" data-v="' + i + '">I have my answer</button>';
    else if (b.tries) h += '<p class="small">The guide says: <span class="bl-ans">' + rt0(x) + '</span></p><p class="small">Where did yours go a different way? Fix it on your board or paper.</p><button class="btn" data-act="bp-blshow" data-v="' + i + '">I see it now</button>';
    else h += '<p class="small">The guide says: <span class="bl-ans">' + rt0(x) + '</span>' + (Y1() ? ' <button class="bl-key bl-sayb" data-act="bp-sayt" data-v="' + esc('The guide says: ' + plain(x) + '. Did yours mean the same?') + '">🔊</button>' : '') + '</p><p class="small"><b>Did yours mean the same?</b></p><div class="btns"><button class="btn" data-act="bp-blsame" data-v="' + i + ',1">Yes</button><button class="btn ghost" data-act="bp-blsame" data-v="' + i + ',0">Mine was different</button></div>';
    return h + '</div>';
  }
  // ---------- the iPad's own voice (free, offline): reads the plain text of the step, never the teacher's notes as they are.
  // Where a note tells the teacher to do something, she hears a simple version written from it (c.say), checked against the guide.
  function plain(t) { return String(t).replace(/⟨[^⟩]*⟩/g, ' ').replace(/⟬[^⟭]*⟭/g, ' ').replace(/\{(\d+ )?([\d.,]+)\/([\d.,]+)\}/g, function (m, w, n, d) { return (w || '') + n + ' over ' + d; }).replace(/\^\{([^}]*)\}/g, '$1').replace(/‾\{([^}]*)\}/g, '$1').replace(/↔\{([^}]*)\}/g, 'line $1').replace(/[⟪⟫]/g, '').replace(/\s+/g, ' ').trim(); }
  function sayText(c) {
    var k = 0, say = c.say || [], out = [];
    var one = function (t) { return plain(String(t).replace(/⟦([^⟧]*)⟧/g, function () { var r = say[k++]; return r ? ' ' + r + ' ' : ' '; })); };
    out.push(one(c.t)); c.subs.forEach(function (x) { out.push(one(x.t)); x.subs.forEach(function (r) { out.push(one(r.t)); }); });
    return out.filter(function (x) { return x; }).join(' ').replace(/\s+([.,?!])/g, '$1');
  }
  var VOICE = null;
  function speak(t) {
    try {
      var ss = window.speechSynthesis; if (!ss) { A().toast('This tablet has no voice for reading.'); return; }
      if (ss.speaking) { ss.cancel(); return; }
      VOICE = window.SDsayVoice ? window.SDsayVoice(false) : VOICE; if (!VOICE) { var vs = ss.getVoices().filter(function (v) { return /^en/i.test(v.lang); }); VOICE = vs.filter(function (v) { return /en-GB|en-AU|en-SG/i.test(v.lang) && v.localService; })[0] || vs.filter(function (v) { return v.localService; })[0] || vs[0] || null; }
      var u = new SpeechSynthesisUtterance(t); u.rate = 0.9; if (VOICE) { u.voice = VOICE; u.lang = VOICE.lang; } ss.speak(u);
    } catch (e) {}
  }
  function rt0(x) { return fr(x).replace(/⟦([^⟧]*)⟧/g, '<span class="bl-note">$1</span>').replace(/⟪([^⟫]*)⟫/g, '<i>$1</i>'); }
  function stepAnswers(c) { var out = [], add = function (t, k) { (t.match(/⟨[^⟩]*⟩/g) || []).forEach(function (m) { out.push({ x: m.slice(1, -1), sub: k }); }); }; add(c.t, -1); c.subs.forEach(function (x, k) { add(x.t, k); x.subs.forEach(function (r) { add(r.t, k); }); }); return out; }
  // pages a step names: Strayer-Upton page numbers, or Hall & Stevens pages and chapters
  var GEO = false, SUP = [];
  function stepPages(c) {
    var t = [c.t].concat(c.subs.map(function (x) { return x.t + ' ' + x.subs.map(function (r) { return r.t; }).join(' '); })).join(' '), out = [], seen = {};
    var push = function (o) { var k = (o.hs ? 'h' : 's') + o.n; if (!seen[k]) { seen[k] = 1; out.push(o); } };
    (t.match(/\b(?:pp?\.|pages?)\s*(?:\d+(?:\s*[-–]\s*\d+)?(?:\s*(?:,|and|&)\s*)?)+/g) || []).forEach(function (m) {
      (m.match(/\d+/g) || []).forEach(function (n) { n = +n; if (GEO) { if (HSMAP[n]) push({ hs: 1, n: HSMAP[n], from: n }); } else if (SUP.indexOf(n) >= 0) push({ n: n }); });
    });
    if (GEO) (t.match(/\bCh\.\s*[IVX]+\b/g) || []).forEach(function (m) { var c2 = m.replace(/^Ch\.\s*/, ''); if (HSCH[c2]) push({ hs: 1, n: HSCH[c2] }); });
    return out;
  }
  // Links in the guide: a page we have brought into the app opens on the right; a video or website the girls' tablets
  // can't open becomes a plain note (Mum's view keeps the link).
  var LD0 = null;
  function linkNotes(links) {
    var Dl = LD0 || {}, kinds = Dl.links || {}, ext = (Dl.sheets || []).concat((geoData() || {}).sheets || []), mum = isMum(), out = '';
    links.forEach(function (u) {
      if (ext.some(function (e) { return e.url === u || (e.urls || []).indexOf(u) >= 0; })) { out += '<p class="bl-ext">📄 It is on the right.</p>'; return; }
      var k = kinds[u] || ['web', 'A website'];
      if (k[0] === 'skip' || (k[0] === 'mum' && !mum)) return;
      // the link shows for the girls too: on their own tablets Google Family Link asks Mum before a new site opens (Mum's choice, Dec 2026)
      var t = k[0] === 'video' ? '📺 A video goes with this: ' + esc(k[1]) + '.' : '🌐 ' + esc(k[1]) + '.';
      out += '<p class="bl-ext">' + t + ' <a class="btn ghost small" href="' + esc(u) + '" target="_blank" rel="noopener">' + (k[0] === 'video' ? 'Watch the video' : 'Open it') + '</a></p>';
    });
    return out;
  }
  // Names of the guide's own pages in the text become buttons that open that page on the right; 'Step #3' goes to that step.
  var REFS = null;
  function refsHTML(h) {
    if (!REFS) return h;
    var inBtn = false;
    return h.split(/(<[^>]+>)/).map(function (part) {
      if (part.charAt(0) === '<') { if (/^<button/.test(part)) inBtn = true; else if (/^<\/button/.test(part)) inBtn = false; return part; }
      if (inBtn || !part) return part;
      var marks = [];
      var put = function (act, v, t) { marks.push('<button class="bl-ref" data-act="' + act + '" data-v="' + v + '">' + t + '</button>'); return '\u0001' + (marks.length - 1) + '\u0002'; };
      REFS.forEach(function (r) { part = part.replace(r.re, function (m) { return put('bp-sh', r.id, m); }); });
      part = part.replace(/\b(Step #?)(\d+)\b/g, function (m, a, n) { return REFS.steps[n] != null ? put('bp-lgo', REFS.steps[n], m) : m; });
      return part.replace(/\u0001(\d+)\u0002/g, function (m, k) { return marks[+k]; });
    }).join('');
  }
  function setRefs(P, Dl) {
    var list = ((P.D && P.D.sheets) || []).filter(function (e) { return e.kind !== 'key' && !e.url; }), seen = {};
    REFS = [];
    list.forEach(function (e) {
      var t = e.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (seen[e.title.toLowerCase()]) return; seen[e.title.toLowerCase()] = 1;
      // 8 Dec 2026: a printable becomes a button only where the text names it as one ("Eighths Worksheet (printable)",
      // "the Decimals printable"), so the plain words "fractions" or "decimals" in a sentence don't open a sheet
      var tail = Y1() ? '(?: Page| Pages| \\(printable\\))?' : e.kind === 'pr' ? '(?: Worksheet)?(?: \\([^)]*printable[^)]*\\)| printable)' : /^Equivalent Fractions$/.test(e.title) ? ' Pages?' : '(?: Page| Pages| \\(printable\\))?';
      REFS.push({ id: e.id, re: new RegExp('\\b' + t.replace(/ Page$/, '') + tail, 'g') });
    });
    REFS.sort(function (a, b) { return b.re.source.length - a.re.source.length; });
    REFS.steps = {}; P.L.cards.forEach(function (x, j) { if (x.n && x.sec !== 'resp' && REFS.steps[x.n] == null) REFS.steps[x.n] = j; });
  }
  // Our own notes beside a step of the guide, where the guide itself slips (the guide's words stay as they are).
  // Key: lesson code|card number in the lesson|part letter. In our words, never the guide's.
  var OURNOTE = {
    'T3W8L1|3|d': 'Our note: the reason in the guide’s answer here is not right. Look at your number line: is 4.51 really halfway between 4.5 and 4.6?'   // 9 Dec 2026, Mum said yes
  };
  function ourNote(c, k) { var Dn = lessonsData(), L = Dn && U.lcode && findL(Dn, U.lcode), j = L ? L.L.cards.indexOf(c) : -1, n = j >= 0 && OURNOTE[U.lcode + '|' + j + '|' + k]; return n ? '<p class="small" style="background:#fff8d6;border-radius:8px;padding:6px 9px;margin:6px 0 0">' + esc(n) + '</p>' : ''; }
  function stepHTML(c, show, pages) {
    BL.n = 0;
    var h = '<div class="bl-step"><p class="bp-q">' + rt(c.t, show, pages) + '</p>';
    if (c.subs.length) h += '<ol class="bl-subs" type="a">' + c.subs.map(function (x) {
      return '<li value="' + (x.k.charCodeAt(0) - 96) + '">' + rt(x.t, show, pages) + ourNote(c, x.k) + (x.subs.length ? '<ol type="i">' + x.subs.map(function (r) { return '<li>' + rt(r.t, show, pages) + '</li>'; }).join('') + '</ol>' : '') + '</li>';
    }).join('') + '</ol>';
    if (c.links && c.links.length) h += linkNotes(c.links);
    return h + '</div>';
  }
  function lessonsHome(Dl) {
    var R = lrec(), all = allLessons(Dl), h = '<h3 style="margin:16px 0 6px">Lessons: Arithmetic, Year ' + Dl.year + '</h3>';
    var Gd = geoData(); if (Gd) { all = []; Dl.terms.forEach(function (T, t) { T.weeks.forEach(function (W, w) { W.lessons.forEach(function (L, l) { all.push({ t: t, w: w, l: l, L: L, T: T, W: W }); }); var GT = Gd.terms[t], GW = GT && GT.weeks.filter(function (x) { return x.week === W.week; })[0]; if (GW) GW.lessons.forEach(function (L, l) { all.push({ t: t, w: w, l: l, L: L, T: T, W: W }); }); }); }); }
    var nxt = null; for (var i = 0; i < all.length; i++) if (!R.done[all[i].L.code] && !all[i].L.optional) { nxt = all[i]; break; }
    var P = R.pos && findL(Dl, R.pos.code);
    if (P && !R.done[P.L.code]) h += '<button class="bt-continue" data-act="bp-lopen" data-v="' + P.L.code + '"><b>Continue: ' + esc(P.L.title) + '</b><span>Term ' + P.T.term + ', Week ' + P.W.week + ', ' + lname(P.L, P.geo) + '</span></button>';
    else if (nxt) h += '<button class="bt-continue" data-act="bp-lopen" data-v="' + nxt.L.code + '"><b>Next: ' + esc(nxt.L.title) + '</b><span>Term ' + nxt.T.term + ', Week ' + nxt.W.week + ', ' + lname(nxt.L) + '</span></button>';
    Dl.terms.forEach(function (T, t) {
      h += '<details class="bt-mumbox"' + (nxt && nxt.t === t ? ' open' : '') + '><summary><b>Term ' + T.term + '</b></summary>';
      T.weeks.forEach(function (W, w) {
        var n = W.lessons.filter(function (L) { return R.done[L.code]; }).length;
        h += '<button class="bt-wkrow" data-act="bp-lweek" data-v="' + t + ',' + w + '"><b>Week ' + W.week + ': ' + esc(((W.lessons[0] || {}).title || 'Term exam').replace(/,? Pt\. \d+$/, '')) + '</b><span>' + n + ' of ' + W.lessons.length + (Y1() ? ' days' : ' lessons') + ' done</span></button>';
      });
      h += '</details>';
    });
    return h;
  }
  function weekView(Dl) {
    var T = Dl.terms[U.lt], W = T.weeks[U.lw], R = lrec(), pages = Dl.pages || [], mum = isMum();
    var h = '<div class="btns"><button class="btn ghost small" data-act="bp-home">‹ Back</button></div><h3 style="margin:6px 0">Term ' + T.term + ', Week ' + W.week + '</h3>';
    var Gd = geoData(), GW = Gd && Gd.terms[U.lt] && Gd.terms[U.lt].weeks.filter(function (x) { return x.week === W.week; })[0];
    W.lessons.concat(GW ? GW.lessons : []).forEach(function (L) {
      h += '<button class="bt-day" data-act="bp-lopen" data-v="' + L.code + '"><b>' + (R.done[L.code] ? '✓ ' : '') + lname(L) + ': ' + esc(L.title) + (L.optional ? ' (optional)' : '') + '</b><small>' + (R.done[L.code] ? 'Done ' + esc(R.done[L.code]) : L.practice ? 'Practice, review or catch-up' : L.cards.length + (L.cards.length === 1 ? ' step' : ' steps')) + '</small></button>' +
        // 8 Dec 2026 (Mum's yes): tick or untick any lesson, or tick every lesson up to this one
        '<div class="btns bt-dayt"><button class="btn ghost small" data-act="bp-ltick" data-v="' + L.code + '" aria-pressed="' + !!R.done[L.code] + '">' + (R.done[L.code] ? 'Untick' : 'Tick') + '</button><button class="btn ghost small" data-act="bp-lupto" data-v="' + L.code + '">Done up to here</button></div>';
    });
    if (!Y1() && (W.review.length || W.mental.length)) {
      h += '<div class="bt-page" style="min-height:0"><b>Review day</b><p class="small" style="margin:4px 0">Practice from Strayer-Upton, Book 2. Do some problems from each, not all of them.</p><ul>' +
        W.review.map(function (x) { return '<li>' + rt(x.replace(/:\s*([\d,\s\-–&and]+)$/, ': pp. $1'), false, pages) + '</li>'; }).join('') + '</ul>' +
        weekSheets(Dl, T, W) + (function () { var sr = suReview(W); return sr.length ? '<p class="small" style="margin:6px 0 2px"><b>✍️ Type your answers</b></p><div class="bl-pgs">' + sr.map(function (o) { var Pg = suData().pages[o.p]; return '<button class="bl-chip" data-act="su-rev" data-v="' + o.p + '">p. ' + o.p + ': ' + esc(Pg.title) + '</button>'; }).join('') + '</div>' : ''; })() +
        (W.mental.length && T.term !== 2 ? '<p class="small" style="margin:4px 0">Mental maths: p. ' + W.mental.map(function (n) { return pages.indexOf(+n) >= 0 ? '<button class="bl-pg" data-act="bp-supg" data-v="' + n + '">' + n + '</button>' : n; }).join(', ') + '</p>' : '') + '</div>';
    }
    if (mum) {
      h += '<div class="bt-mumbox"><b>For Mum: this week</b>' + (W.overview ? '<p>' + rt(W.overview) + '</p>' : '') +
        (W.big.length ? '<p><b>Big ideas needed:</b> ' + esc(W.big.join(', ')) + '</p>' : '') + (W.materials.length ? '<p><b>Special materials:</b> ' + esc(W.materials.join('; ')) + '</p>' : '') +
        (W.ref.length ? '<p><b>Reference pages:</b> ' + esc(W.ref.join('; ')) + '</p>' : '') + (W.pace.length ? '<p><b>Suggested pace:</b> ' + esc(W.pace.join(' · ')) + '</p>' : '') + '</div>';
    }
    return h;
  }
  // sheets the week's review day and mental maths name (worksheets from other sites, our own versions, the guide's printables)
  function weekSheetList(Dl, T, W) {
    var txt = (W.review || []).join(' ').toLowerCase() + (T.term === 2 ? ' ' + (W.mental || []).map(function (n) { return 'mental math: sheet ' + n; }).join(' ') : '');
    // 8 Dec 2026: a printable counts only where the review names it as one ("Eighths (printable)"), not a topic heading
    // such as "Decimals (AR.Y5.T3.W1)"; longer names first, so "Multiplication of Decimals" never also finds "Decimals"
    var rc = 'T' + T.term + 'W' + W.week + 'R', pt = plural(txt), seen = {};
    var byLen = (Dl.sheets || []).filter(function (e) { return e.kind !== 'key' && !e.url; }).sort(function (a, b) { return sheetMatch(b).length - sheetMatch(a).length; });
    var hits = {};
    byLen.forEach(function (e) {
      if (e.kind === 'ext' || e.match) { if (sheetHit(e, txt)) hits[e.id] = 1; return; }
      var re = new RegExp('(^|[^\\w-])' + reEsc(plural(sheetMatch(e))) + '(?: worksheet)?\\s*\\([^)]*printable[^)]*\\)', 'g');
      if (re.test(pt) || (e.codes || []).indexOf(rc) >= 0) { hits[e.id] = 1; pt = pt.replace(re, '$1§'); }
    });
    return (Dl.sheets || []).filter(function (e) { return hits[e.id]; }).sort(function (a, b) { return ((b.codes || []).indexOf(rc) >= 0) - ((a.codes || []).indexOf(rc) >= 0); }).filter(function (e) { var t = plural(sheetMatch(e)); if (seen[t]) return false; seen[t] = 1; return true; });
  }
  function weekSheets(Dl, T, W) {
    var l = weekSheetList(Dl, T, W); if (!l.length) return '';
    return '<p class="small" style="margin:6px 0 2px"><b>Sheets for this week' + (T.term === 2 && W.mental.length ? ' (including mental maths)' : '') + '</b></p><div class="bl-pgs">' + l.map(function (e) { return '<button class="bl-chip" data-act="bp-wsh" data-v="' + e.id + '">' + esc(e.title) + '</button>'; }).join('') + '</div>';
  }
  function wsheetView(Dl) {
    var T = Dl.terms[U.lt], W = T.weeks[U.lw], l = weekSheetList(Dl, T, W); U.wside = U.wside || {}; U.wside.sh = U.wsh;
    return '<div class="btns"><button class="btn ghost small" data-act="bp-wshclose">‹ Week ' + W.week + '</button></div>' + (l.length ? sheetView({ D: Dl }, l, U.wside) : '');
  }
  // practice, shopping, review and catch-up days: the day's name from the guide's pace, the week's Suggested Review,
  // and (on a catch-up day) the week's lessons not done yet
  function dayHTML(Dl, P, L) {
    var R = lrec(), W = P.W, h = '<p class="bp-q"><b>' + esc(L.title) + '</b></p>';
    var words = L.title.toLowerCase().replace(/\/?catch-up|\(printables?\)|\breview\b|\bpractice\b|\bwith\b|&/g, ' ').split(/[\s,]+/).filter(function (x) { return x.length > 3; });
    var undone = W.lessons.filter(function (x) { return !x.practice && x.code !== L.code && !R.done[x.code]; });
    if (/catch-up/i.test(L.title)) h += undone.length ? '<p class="small"><b>Catch-up:</b> not done yet this week</p><div class="bl-pgs">' + undone.map(function (x) { return '<button class="bl-chip" data-act="bp-lopen" data-v="' + x.code + '">' + lname(x) + ': ' + esc(x.title) + '</button>'; }).join('') + '</div>' : '<p class="small"><b>Catch-up:</b> everything else this week is done.</p>';
    if (W.revlist && W.revlist.length) {
      h += '<p class="small" style="margin:10px 0 2px"><b>Suggested review this week</b>, from Arithmetic Review Activities & Games. Choose one, and tap it to see how it goes.</p>' + (L.sup ? '<p class="small muted" style="margin:0 0 4px">The guide: “The superscript numbers delineate assignments between the two suggested review days.” Today is review day ' + L.sup + '.</p>' : '');
      h += W.revlist.map(function (g) {
        return '<p class="small muted" style="margin:6px 0 2px">' + esc(g[0]) + '</p><div class="bl-pgs">' + g[1].map(function (x) {
          var t = x[0].replace(/\^\{([^}]*)\}/g, ''), sup = (x[0].match(/\^\{([^}]*)\}/g) || []).join(' ');
          var today = (L.sup && sup.indexOf('{' + L.sup) >= 0) || words.some(function (w) { return t.toLowerCase().indexOf(w) >= 0; });
          return '<button class="bl-chip' + (today ? ' on' : '') + '" data-act="bp-rev" data-v="' + (x[1] == null ? '' : x[1]) + '|' + esc(t) + '">' + fr(x[0]) + '</button>';
        }).join('') + '</div>';
      }).join('');
    }
    return h;
  }
  function cst(code, i) { var R = lrec(), k = code + '|' + i; return R.st[k] = R.st[k] || {}; }
  // The pages and sheets each "Your own work" page names (15 Dec 2026). Those pages are pictures, so the app could not
  // see that "Read p. 16" meant Strayer-Upton page 16; this list was read off every picture (Year 5 and Intro to Geometry 1)
  // and every page in it is checked against the app's own pages by tools/check/check.py. p: Strayer-Upton, Book 2 pages;
  // sh: the guide's printables and reference pages.
  var ISWREF = {T1W1L1: {"sh":["5-rf-14"]}, T1W1L2: {"p":[16,17],"sh":["5-rf-14"]}, T1W1L3: {"p":[278]}, T1W1L4: {"p":[278]}, T1W2L1: {"p":[262]}, T1W2L2: {"p":[263],"sh":["5-rf-5"]}, T1W2L3: {"sh":["5-rf-14"]}, T1W3L2: {"p":[10]}, T1W3L3: {"p":[259]}, T1W4L1: {"sh":["5-pr-5"]}, T1W4L2: {"sh":["5-pr-5"]}, T1W5L1: {"sh":["ours-dist"]}, T1W5L2: {"p":[24],"sh":["ours-dist"]}, T1W6L2: {"sh":["ours-dist"]}, T1W6L3: {"sh":["5-rf-14"]}, T1W7L1: {"sh":["5-rf-14"]}, T1W8L1: {"sh":["5-rf-14"]}, T1W8L2: {"sh":["5-pr-6","5-rf-6"]}, T1W8L3: {"p":[285,286],"sh":["5-rf-6"]}, T1W8L4: {"p":[287],"sh":["5-rf-14"]}, T1W9L2: {"p":[288]}, T1W9L3: {"p":[290]}, T2W1L1: {"sh":["5-rf-14"]}, T2W1L2: {"sh":["5-rf-14"]}, T2W1L3: {"sh":["5-pr-15"]}, T2W1L4: {"sh":["5-pr-16"]}, T2W2L2: {"sh":["5-pr-17","5-pr-18","5-rf-18"]}, T2W2L3: {"sh":["5-pr-19","5-rf-18"]}, T2W3L2: {"p":[298]}, T2W3L3: {"p":[298]}, T2W4L2: {"sh":["5-pr-28"]}, T2W4L3: {"sh":["5-pr-29"]}, T2W5L2: {"sh":["5-rf-18"]}, T2W7L3: {"p":[147]}, T2W8L1: {"sh":["5-pr-33"]}, T2W8L3: {"p":[153]}, T2W9L1: {"sh":["5-rf-18"]}, T2W9L2: {"p":[163]}, T2W9L3: {"p":[164],"sh":["5-rf-14"]}, T2W10L3: {"sh":["5-pr-35"]}, T2W10L4: {"p":[312],"sh":["5-rf-18"]}, T3W1L2: {"sh":["5-rf-18"]}, T3W1L3: {"p":[313]}, T3W1L4: {"sh":["5-rf-18"]}, T3W2L1: {"p":[316]}, T3W2L2: {"p":[317]}, T3W2L3: {"p":[321]}, T3W2L4: {"p":[321],"sh":["5-rf-32"]}, T3W3L1: {"p":[319]}, T3W3L2: {"p":[323]}, T3W4L1: {"p":[331]}, T3W4L2: {"sh":["5-pr-47"]}, T3W4L3: {"p":[333]}, T3W5L1: {"sh":["5-pr-49"]}, T3W5L2: {"p":[339]}, T3W5L3: {"p":[340]}, T3W5L4: {"p":[341]}, T3W6L1: {"p":[345]}, T3W6L2: {"p":[347]}, T3W7L1: {"p":[349]}, T3W7L2: {"p":[349]}, T3W8L1: {"p":[350]}, T3W8L2: {"p":[350],"sh":["5-rf-32"]}, T3W9L1: {"sh":["5-pr-55"]}, T3W9L2: {"sh":["5-pr-55","5-pr-56"]}, T3W9L3: {"sh":["5-rf-33"]}, T3W10L1: {"p":[486]}, T3W10L3: {"p":[487],"sh":["5-rf-33"]}, T3W10L4: {"p":[480],"sh":["5-rf-33"]}, IGT1W4L1: {"sh":["ig1-rf-3"]}, IGT2W2L1: {"sh":["ig1-rf-3"]}, IGT2W4L1: {"sh":["ig1-rf-3"]}, IGT2W7L1: {"sh":["ig1-rf-3"]}, IGT3W1L1: {"sh":["ig1-rf-3"]}, IGT3W2L1: {"sh":["ig1-rf-3"]}, IGT3W4L1: {"sh":["ig1-pr-5"]}, IGT3W5L1: {"sh":["ig1-rf-3"]}, IGT3W6L1: {"sh":["ig1-rf-3"]}};
  function iswOf(Dl, P) { var isw = (Dl === P.D ? Dl.isw : (P.D && P.D.isw)) || {}; return isw[P.L.code] || []; }
  function firstRespOf(L) { var i = L.cards.map(function (x) { return x.sec; }).indexOf('resp'); return i >= 0 ? i : L.cards.length - 1; }   // a lesson with no "Your work" step: her own work comes on the last step
  function iswLinks(Dl, P) {
    var r = ISWREF[P.L.code] || {}, sh = (P.D && P.D.sheets) || Dl.sheets || [], out = [];
    (r.p || []).forEach(function (n) { out.push('<button class="bl-chip" data-act="bp-sidepg" data-v="s' + n + '">📖 Strayer-Upton p. ' + n + '</button>'); });
    (r.sh || []).forEach(function (id) { var e = sh.filter(function (x) { return x.id === id; })[0]; if (e) out.push('<button class="bl-chip" data-act="bp-sh" data-v="' + id + '">📄 ' + esc(e.title) + '</button>'); });
    return out.length ? '<p class="small" style="margin:8px 0 2px"><b>The pages it names</b> (tap one to open it; tap 📝 Your own work to come back)</p><div class="bl-pgs">' + out.join('') + '</div>' : '';
  }
  function iswHTML(list, links) {
    return '<p class="bl-iswh">📝 Your own work</p><p class="small muted" style="margin:0 0 6px">Beauty &amp; Truth\'s own words to you. Tap the page to make it bigger.</p>' + (links || '') + list.map(function (x) { var u = img(x[0]); return u ? '<div class="bl-iswwrap"><img src="' + u + '" alt="Your own work" data-act="zoompic" style="aspect-ratio:' + x[1] + '/' + x[2] + '"></div>' : '<p class="muted">Opening…</p>'; }).join('');
  }
  function lessonView(Dl) {
    var P = findL(Dl, U.lcode); if (!P) { if (/^IG/.test(U.lcode || '') && !geoData()) return '<p class="muted">Opening…</p>'; U.view = 'home'; return homeView(); }
    var L = P.L, ci = Math.min(U.ci || 0, L.cards.length - 1), c = L.cards[ci], s = cst(L.code, ci), mum = isMum(), pages = P.geo ? 'hs' : (Dl.pages || []);
    GEO = !!P.geo; SUP = Dl.pages || []; LD0 = Dl; setRefs(P, Dl); BL.s = s; BL.ans = stepAnswers(c);
    var left = '<div class="btns"><button class="btn ghost small" data-act="bp-lweek" data-v="' + P.t + ',' + P.w + '">‹ Week ' + P.W.week + '</button>' + (Y1() ? '<button class="btn small bl-say" data-act="bp-say">🔊 Listen</button>' : '') + '</div>';
    left += '<div class="bt-prog">' + L.cards.map(function (x, j) { return '<i class="' + (j < ci ? 'past' : j === ci ? 'now' : '') + '"></i>'; }).join('') + '</div>';
    left += '<div class="bt-page"><div class="kicker">Term ' + P.T.term + ' · Week ' + P.W.week + ' · ' + lname(L, P.geo) + ' · ' + esc(L.title) + '</div>';
    if (A().mnoteHTML) { if (mum) A().mumSeen(); left += A().mnoteHTML('m|' + U.who + '|' + L.code + '|' + ci, true); }   // Mum's note for this step (she adds it when the For Mum part is open)
    if (ci === 0) {
      left += (L.mat ? '<p class="small"><b>Get ready:</b> ' + rt(L.mat) + '</p>' : '');
      if (L.obj || L.note || L.prep) left += '<div class="bl-note small">' + (L.obj ? '<p>' + rt(L.obj) + '</p>' : '') + (L.note ? '<p>' + rt(L.note) + '</p>' : '') + (L.prep ? '<p>Before the lesson: ' + rt(L.prep) + '</p>' : '') + '</div>';
    }
    // 15 Dec 2026 (Mum): Beauty & Truth's own instructions for her own work were a small picture at the bottom of the
    // step, easy to miss. Now a clear box at the top of the first "Your own work" step, and the page itself opens on the
    // right in its own 📝 tab (big enough to read; ⤢ Bigger for the whole screen; tap the picture to zoom).
    if (iswOf(Dl, P).length && !L.practice && ci >= firstRespOf(L)) left += '<div class="bl-iswcall"><p class="bl-iswh">📝 Your own work</p>' + (ci === firstRespOf(L) ? '<p>Beauty &amp; Truth has written out today\'s work for you. <b>Read all of it first</b>, then do every part, in order, on paper.</p>' : '<p>Keep going with your own work. The instructions are still in the 📝 tab.</p>') + '<button class="btn" data-act="bp-iswopen">📝 Read my instructions</button>' + iswLinks(Dl, P) + '</div>';
    if (L.practice) left += dayHTML(Dl, P, L);
    else {
      left += '<p class="small muted" style="margin:6px 0 2px">' + (c.tbl ? 'Problems' : c.sec === 'resp' ? 'Your own work' : c.sec === 'acts' ? 'Review activity' : c.n ? 'Step ' + c.n : '') + '</p>';
      left += stepHTML(c, mum, pages);
    }
    if (BL.ans.length && !mum) {
      var left0 = BL.ans.filter(function (x, i) { var b = (s.b || {})[i]; return !(b && (b.ok || b.shown)); }).length;
      left += blankPanel(c, ci) || (left0 ? '<p class="small muted">Work each one out first. Then tap a <span class="bl-hid">?</span> to check your answer.</p>' : '<p class="bp-wait">All checked. If one was different, fix your working so it matches, and see why.</p>');
    }
    left += '</div>';
    var last = ci === L.cards.length - 1;
    left += '<div class="bt-nav"><button class="btn ghost" data-act="bp-lgo" data-v="' + (ci - 1) + '"' + (ci ? '' : ' disabled') + '>‹ Back</button>' + (last ? '<button class="btn" data-act="bp-ldone">' + (L.practice ? 'Finish the day' : 'Finish the lesson') + '</button>' : '<button class="btn" data-act="bp-lgo" data-v="' + (ci + 1) + '">Next ›</button>') + '</div>';
    // data-keep: when the page is drawn again (a sync from another iPad, a pen colour, a typed answer) each half stays
    // scrolled where she was, as long as it still shows the same thing (8 Dec 2026, Mum: the sheet jumped to the top)
    var rh = side(Dl, P, c, ci), Sd = U.side || {}, kr = esc('R|' + (U.big ? 'big|' : '') + Sd.key + '|' + Sd.tab + '|' + (Sd.tab === 'sheet' ? Sd.sh + '|' + (Sd.shp || 0) : Sd.tab === 'book' && Sd.pg ? (Sd.pg.hs ? 'h' : 's') + Sd.pg.n : ''));
    if (U.big) return '<div class="bl-split big"><div class="bl-right" data-keep="' + kr + '">' + rh + '</div></div>';
    return '<div class="bl-split"><div class="bl-left" data-keep="' + esc('L|' + P.L.code + '|' + ci) + '">' + left + '</div><div class="bl-right" data-keep="' + kr + '">' + rh + '</div></div>';
  }
  // ---------- the right half: whatever the step needs, ready beside it ----------
  function lessonPages(L) {
    var c = { t: (L.res || '') + ' ' + (L.mat || ''), subs: [] }; return stepPages(c);
  }
  function side(Dl, P, c, ci) {
    var key = P.L.code + '|' + ci, pg = stepPages(c), w = 'L|' + P.L.code + '|' + ci;
    var shs0 = sheetsFor(P, c), shOwn = shs0.filter(function (e) { return e.url || (e.urls || []).some(function (u) { return (c.links || []).indexOf(u) >= 0; }) || (e.codes || []).indexOf(P.L.code) >= 0 || sheetHit(e, (c.t + ' ' + c.subs.map(function (x) { return x.t; }).join(' ')).toLowerCase()); });
    // Year 1: a step that uses sticks, beads, counters, coins or the number cards opens the table
    var stepTxt = (c.t + ' ' + c.subs.map(function (x) { return x.t; }).join(' ')).toLowerCase(), handsOn = Y1() && !P.L.practice && /popsicle|stick|bead|counter|penn|nickel|dime|quarter|coin|number card|operation card|dot card|candy|cookie|bundle|ten frame/.test(stepTxt);
    var shTxt = shOwn.filter(function (e) { return e.kind !== 'ca' && !/^(Number Chart|Ten Frame|Two Ten Frames|Dot Chart)$/.test(e.title) || sheetHit(e, stepTxt); });
    var fresh = !U.side || U.side.key !== key;
    if (fresh) U.side = { key: key, tab: suTasks(c).some(function (t) { return !t.oral; }) ? 'su' : pg.length ? 'book' : (Y1() && shTxt.length && !handsOn) ? 'sheet' : handsOn ? 'table' : (!Y1() && shOwn.length) ? 'sheet' : 'board', pg: (pg[0] || null), sh: (Y1() ? shTxt : shOwn).length ? (Y1() ? shTxt : shOwn)[0].id : null };
    if (fresh && !P.L.practice && ci === firstRespOf(P.L) && iswOf(Dl, P).length) U.side.tab = 'isw';   // her own work's instructions open by themselves on the first "Your work" step
    var S = U.side, tabs = [];
    var shs = sheetsFor(P, c);
    // a page she opened from its name in the text shows even if this step's list doesn't hold it
    if (S.sh && !shs.some(function (e) { return e.id === S.sh; })) { var shx = ((P.D && P.D.sheets) || []).filter(function (e) { return e.id === S.sh; })[0]; if (shx) shs = shs.concat([shx]); }
    if (shs.length) tabs.push(['sheet', '📄 ' + (shs.length === 1 ? esc(shs[0].title.length > 22 ? 'Sheet' : shs[0].title) : 'Sheets')]);
    var sut = suTasks(c);
    if (sut.length) tabs.unshift(['su', '✍️ Problems']);
    var iswl = (!P.L.practice && ci >= firstRespOf(P.L)) ? iswOf(Dl, P) : [];
    if (iswl.length) tabs.unshift(['isw', '📝 Your own work']);
    if (pg.length || S.pg) tabs.push(['book', '📖 Book']);  // only when this step names a page, or she tapped one
    tabs.push(['board', '✏️ Board'], ['table', '🧮 Table'], ['paper', '📷 Paper']);
    var ansPg = !P.geo && S.pg && !S.pg.hs && (Dl.answers || []).indexOf(S.pg.n) >= 0 ? S.pg.n : null;
    if (ansPg) tabs.push(['ans', '✅ Book answers']);
    var h = '<div class="bl-tabs">' + '<button class="bl-tab bl-big" data-act="bp-big">' + (U.big ? '‹ Back to the step' : '⤢ Bigger') + '</button>' + tabs.map(function (t) { return '<button class="bl-tab' + (S.tab === t[0] ? ' on' : '') + '" data-act="bp-tab" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (S.tab === 'isw' && iswl.length) h += iswHTML(iswl, iswLinks(Dl, P));
    else if (S.tab === 'su' && sut.length) h += suSide(sut);
    else if (S.tab === 'sheet' && shs.length) h += sheetView(P, shs, S);
    else if (S.tab === 'book' && S.pg) {
      var all = pg.length ? pg : [S.pg];
      if (all.length > 1) h += '<div class="bl-pgs">' + all.map(function (o) { return '<button class="bl-chip' + (o.n === S.pg.n && !!o.hs === !!S.pg.hs ? ' on' : '') + '" data-act="bp-sidepg" data-v="' + (o.hs ? 'h' : 's') + o.n + '">p. ' + (o.from || o.n) + '</button>'; }).join('') + '</div>';
      h += bookPage(Dl, S.pg);
    } else if (S.tab === 'ans' && ansPg) {
      if (!S.ansok && !isMum()) h += '<p>The answers at the back of the book, for page ' + ansPg + '.</p><p class="small">Finish your working first, then check each answer and fix any that are different.</p><button class="btn" data-act="bp-ansok">I have finished. Show the answers</button>';
      else { var b2 = img('su2a-' + ansPg); h += '<p class="small muted">Answers for page ' + ansPg + ' (find the ones for this page)</p>' + (b2 ? '<img class="bt-gpage" src="' + b2 + '" alt="Answers" data-act="zoompic">' : '<p class="muted">Opening…</p>'); }
    } else if (S.tab === 'table' && window.SDTBL) {
      // the guide's manipulative pages (ten frames, number chart, dot chart) can lie under the things on the table
      var bgs = (Dl.sheets || []).filter(function (e) { return e.kind === 'rf' && /^(Ten Frame|Two Ten Frames|Number Chart|Dot Chart)$/.test(e.title); }).map(function (e) { return { id: e.id, title: e.title, url: img(e.pages[0]), ar: (e.h / e.w) || 1.294 }; });
      h += window.SDTBL.html(U.who, 'L|' + P.L.code, P.geo ? 'y5' : (Dl.year === 1 ? 'y1' : 'y5'), { bgs: bgs, pv: Dl.pv });
    }
    else if (S.tab === 'paper') h += '<p class="small muted">Worked it in your notebook? Take a photo of it.</p>' + photo(w);
    else { U.open[w] = true; h += board(w).replace(/<button class="bt-inkb" data-act="bp-board"[^>]*>Close the board<\/button>/, ''); }
    return h;
  }
  // the guide's printables, cut-apart cards and reference pages that this lesson uses
  function sheetHit(e, txt) { return e.match ? e.match.some(function (m) { return txt.indexOf(m) >= 0; }) : txt.indexOf(sheetMatch(e)) >= 0; }
  function sheetMatch(e) { return e.title.toLowerCase().replace(/ (page|and formulas|all about decimals)$/, '').replace(/,? set$/, '').trim(); }
  function sheetsFor(P, c) {
    if (Y1()) return sheetsFor1(P, c);
    return sheetsMatched(P, c);
  }
  // Emily's Year 1 keeps the way it has always matched (its practice days list the review games)
  function sheetsFor1(P, c) {
    var list = (P.D && P.D.sheets) || [], code = P.L.code, txt = [P.L.mat, P.L.res, P.L.prep, (P.W.ref || []).join(' '), (P.W.materials || []).join(' '), c.t].concat(c.subs.map(function (x) { return x.t; })).join(' ').toLowerCase();
    var links = c.links || [];
    if (P.L.practice) txt += ' ' + (P.W.revlist || []).map(function (g) { return g[1].map(function (x) { return x[0]; }).join(' '); }).join(' ').toLowerCase().replace(/\^\{[^}]*\}/g, '');
    return list.filter(function (e) { return e.kind !== 'key' && ((P.L.practice && e.id === '5-doc-games') || (e.urls || []).some(function (u) { return links.indexOf(u) >= 0; }) || (e.url ? links.indexOf(e.url) >= 0 : ((e.codes || []).indexOf(code) >= 0 || sheetHit(e, txt)))); });
  }
  // 8 Dec 2026 (Mum: the wrong sheets showed). A sheet shows beside a lesson only when the guide gives it to that
  // lesson: its lesson code is printed on it, or the lesson's own Materials list names it, or this step names it as a
  // printable or page. The week's materials and topic words ("fractions", "decimals") no longer pull sheets in.
  function plural(t) { return t.toLowerCase().replace(/⟦-⟧/g, '-').replace(/&/g, 'and').replace(/(\w)s\b/g, '$1').replace(/\s+/g, ' ').trim(); }
  function reEsc(t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function matItems(L) { return String(L.mat || '').split(/,(?![^(]*\))/).map(function (x) { return plural(x); }).filter(function (x) { return x && x !== 'none'; }); }
  // a Materials line names the sheet: its title alone, or with "Worksheet", "Page", "(printable)", "(2, cut apart)" after it;
  // the guide's own printables are always marked "printable" there
  function inMat(e, items) {
    var t = plural(sheetMatch(e));
    if (e.match && e.match.some(function (m) { return items.join(' ; ').indexOf(plural(m)) >= 0; })) return true;
    var re = new RegExp('^' + reEsc(t) + '(?: worksheet| page| sheet)?(?:\\s*\\(.*\\))?$');
    return items.some(function (x) { return (re.test(x) || (t.split(' ').length >= 3 && x.indexOf(t + ' ') === 0)) && (e.kind !== 'pr' || /printable/.test(x)); });
  }
  function sheetsMatched(P, c) {
    var list = (P.D && P.D.sheets) || [], code = P.L.code, links = c.links || [], items = matItems(P.L);
    // the step's own words; longer titles are taken out first, so "Multiplication of Decimals" never also finds "Decimals"
    var step = plural([c.t].concat(c.subs.map(function (x) { return x.t + ' ' + (x.subs || []).map(function (r) { return r.t; }).join(' '); })).join(' ') + ' ' + (P.L.res || '') + ' ' + (P.L.prep || ''));
    var byLen = list.filter(function (e) { return e.kind !== 'key' && !e.url; }).slice().sort(function (a, b) { return sheetMatch(b).length - sheetMatch(a).length; });
    var named = {};
    byLen.forEach(function (e) {
      var t = plural(sheetMatch(e)), re;
      if (e.match) { if (e.match.some(function (m) { return step.indexOf(plural(m)) >= 0; })) named[e.id] = 1; return; }
      if (e.kind === 'pr') re = new RegExp('(^|[^\\w-])' + reEsc(t) + '(?: worksheet)?\\s*(?:\\([^)]*printable[^)]*\\)|printable)');
      else if (t === 'equivalent fraction') re = new RegExp('(^|[^\\w-])equivalent fraction page');
      else re = new RegExp('(^|[^\\w-])' + reEsc(t) + '(?![\\w-])');
      if (re.test(step)) { named[e.id] = 1; step = step.replace(new RegExp(re.source, 'g'), '$1§'); }
    });
    // a printable whose printed lesson code disagrees with the guide's Materials (Year 5, Term 3, Week 8): the Materials win
    var otherMat = function (e) { return (P.W.lessons || []).some(function (L2) { return L2.code !== code && inMat(e, matItems(L2)); }); };
    var out = list.filter(function (e) {
      if (e.kind === 'key') return false;
      if (e.url || e.urls) return (e.urls || [e.url]).some(function (u) { return links.indexOf(u) >= 0; }) || (!e.url && (named[e.id] || inMat(e, items)));
      if ((e.codes || []).indexOf(code) >= 0) return inMat(e, items) || named[e.id] || !otherMat(e);
      return named[e.id] || inMat(e, items);
    });
    // two sheets with the same name (1-Inch Grid Paper, Eighths): keep one, the one printed for this lesson if there is one
    var mine = function (e) { return (e.codes || []).indexOf(code) >= 0; }, same = function (a, b) { return plural(sheetMatch(a)) === plural(sheetMatch(b)); };
    return out.filter(function (e, i) { return !out.some(function (f, j) { return f !== e && same(f, e) && (mine(f) && !mine(e) || (mine(f) === mine(e) && j < i)); }); });
  }
  function sheetView(P, list, S) {
    var e = list.filter(function (x) { return x.id === S.sh; })[0] || list[0], pi = Math.min(S.shp || 0, e.pages.length - 1), h = '';
    if (list.length > 1) h += '<div class="bl-pgs">' + list.map(function (x) { return '<button class="bl-chip' + (x === e ? ' on' : '') + '" data-act="bp-sh" data-v="' + x.id + '">' + esc(x.title) + '</button>'; }).join('') + '</div>';
    else h += '<p class="small muted" style="margin:0 0 4px">' + esc(e.title) + '</p>';
    if (e.pages.length > 1) h += '<div class="bl-pgs">' + e.pages.map(function (x, j) { return '<button class="bl-chip' + (j === pi ? ' on' : '') + '" data-act="bp-shp" data-v="' + j + '">Page ' + (j + 1) + '</button>'; }).join('') + '</div>';
    if (e.src) h += '<p class="small muted" style="margin:0 0 4px">' + (e.ours ? '' : 'From ') + esc(e.src) + '</p>';
    if (e.about) h += '<details class="bl-about" open><summary>About this page</summary><p>' + esc(e.about) + '</p></details>';
    var u = img(e.pages[pi]), k = 'S|' + e.pages[pi];
    // Mum's choice (Dec 2026): the year's vocabulary list lives on paper, in her maths notebook, so this page is shown to look at, not to write on
    if (/^Math Vocabulary Page$/.test(e.title)) return h + '<p class="bp-wait">✏️ Keep your vocabulary list in your maths notebook, not on the screen. Set out a page in your notebook like this one, and add to it all year.</p>' + (u ? '<img class="bt-gpage" src="' + u + '" alt="' + esc(e.title) + '" data-act="zoompic">' : '<p class="muted">Opening…</p>');
    U.open[k] = true;
    h += u ? board(k, false, u, (e.h / e.w) || 1.294).replace(/<button class="bt-inkb" data-act="bp-board"[^>]*>Close the board<\/button>/, '') : u === false ? '<p>This sheet is not in the app.</p>' : '<p class="muted">Opening…</p>';
    if (e.keys && e.keys.length) {
      if (!S.keyok && !isMum()) h += '<div class="bl-try"><b>Answers for this sheet</b><p class="small">Finish the sheet first, then check it and fix any that are different.</p><button class="btn ghost" data-act="bp-keyok">I have finished. Show the answers</button></div>';
      else h += '<p class="small muted" style="margin:10px 0 4px"><b>Answers</b></p>' + e.keys.map(function (x) { var b = img(x); return b ? '<img class="bt-gpage" src="' + b + '" alt="Answers" data-act="zoompic">' : '<p class="muted">Opening…</p>'; }).join('');
    }
    return h;
  }
  function bookPage(Dl, o) {
    var n = o.n, max = o.hs ? HSN : 9999, h = '<div class="bl-pnav"><button class="btn ghost small" data-act="bp-sidepg" data-v="' + (o.hs ? 'h' : 's') + (n - 1) + '"' + (n > 1 ? '' : ' disabled') + '>‹</button><span class="small muted">' +
      (o.hs ? 'Hall & Stevens, page ' + n + (o.from ? ' (your guide: p. ' + o.from + ')' : '') : 'Strayer-Upton, Book 2, page ' + n) + '</span><button class="btn ghost small" data-act="bp-sidepg" data-v="' + (o.hs ? 'h' : 's') + (n + 1) + '"' + (n < max ? '' : ' disabled') + '>›</button></div>';
    if (o.hs) return h + '<img class="bt-gpage" src="img/hs/hs' + ('00' + n).slice(-3) + '.png" alt="Page ' + n + '" data-act="zoompic">';
    var a = img('su2p-' + n);
    h += a ? '<img class="bt-gpage" src="' + a + '" alt="Page ' + n + '" data-act="zoompic">' : a === false ? '<p>This page is not in the app.</p>' : '<p class="muted">Opening…</p>';
    if (isMum() && (Dl.answers || []).indexOf(+n) >= 0) { var b = img('su2a-' + n); h += '<div class="bt-mum small"><b>For Mum: the book’s answers</b></div>' + (b ? '<img class="bt-gpage" src="' + b + '" alt="Answers">' : '<p class="muted">Opening…</p>'); }
    return h;
  }
  function pageView(Dl) {
    var n = U.supg, a = img('su2p-' + n), h = '<div class="btns"><button class="btn ghost small" data-act="bp-supgclose">‹ Back</button></div><p class="small muted">Strayer-Upton, Book 2, page ' + n + '</p>';
    h += a ? '<img class="bt-gpage" src="' + a + '" alt="Page ' + n + '">' : a === false ? '<p>This page is not in the app.</p>' : '<p class="muted">Opening…</p>';
    if (isMum() && (Dl.answers || []).indexOf(+n) >= 0) { var b = img('su2a-' + n); h += '<div class="bt-mum small"><b>For Mum: the book’s answers</b></div>' + (b ? '<img class="bt-gpage" src="' + b + '" alt="Answers">' : '<p class="muted">Opening…</p>'); }
    return h;
  }
  function hsView() {
    var n = +U.hspg, f = 'img/hs/hs' + ('00' + n).slice(-3) + '.png', ch = Object.keys(HSCH).filter(function (k) { return HSCH[k] <= n; }).pop();
    return '<div class="btns"><button class="btn ghost small" data-act="bp-hsclose">‹ Back</button></div><p class="small muted">Hall & Stevens, Lessons in Experimental and Practical Geometry (1911), page ' + n + (ch ? ' · Chapter ' + ch : '') + '</p>' + (U.hsfrom ? '<p class="small muted">Your guide calls this page ' + esc(U.hsfrom) + ': its page numbers come from a different printing of the book.</p>' : '') +
      '<div class="bt-nav"><button class="btn ghost" data-act="bp-hspg" data-v="' + (n - 1) + '"' + (n > 1 ? '' : ' disabled') + '>‹ Page ' + (n - 1) + '</button><button class="btn ghost" data-act="bp-hspg" data-v="' + (n + 1) + '"' + (n < HSN ? '' : ' disabled') + '>Page ' + (n + 1) + ' ›</button></div>' +
      '<img class="bt-gpage" src="' + f + '" alt="Page ' + n + '">';
  }
  function mumList(Dl) {
    var R = lrec(), out = [];
    Object.keys(R.st).forEach(function (k) { var s = R.st[k]; if (s.stuck === 2) { var p = k.split('|'), P = findL(Dl, p[0]); if (P) out.push({ k: k, P: P, ci: +p[1] }); } });
    if (!out.length) return '';
    return '<div class="bt-mumbox"><b>Brought to Mum</b>' + out.map(function (o) { return '<button class="bt-wkrow" data-act="bp-lopen" data-v="' + o.P.L.code + ',' + o.ci + '"><b>' + esc(o.P.L.title) + ', step ' + (o.ci + 1) + '</b><span>Term ' + o.P.T.term + ', Week ' + o.P.W.week + '</span></button>'; }).join('') + '</div>';
  }
  function sheet(who, tickId) {
    if (who && who !== U.who) U = { who: who, view: 'home', mum: 0, open: {}, sure: '', tick: null };
    if (tickId) U.tick = tickId;
    if (U.view === 'mark' && !isMum()) U.view = 'home';
    var title = 'Maths, Beauty & Truth';
    if (!D) return { title: title, who: U.who, body: lockView() };
    var Dl = lessonsData(), body; REFS = null;
    if (U.hspg) body = hsView();
    else if (U.supg && Dl) body = pageView(Dl);
    else if (U.view === 'wsheet' && Dl) body = wsheetView(Dl);
    else if (U.view === 'supr' && Dl && suData()) body = suReviewView(Dl);
    else if (U.view === 'lweek' && Dl) body = weekView(Dl);
    else if (U.view === 'lesson' && Dl) body = lessonView(Dl);
    else body = U.view === 'check' ? checkView(false) : U.view === 'mark' ? checkView(true) : U.view === 'review' ? reviewView() : homeView();
    setTimeout(initBoards, 0);
    return { title: title, who: U.who, body: body, wide: (U.view === 'lesson' || U.view === 'wsheet') && !U.supg && !U.hspg };
  }
  function mumThen(f) {
    if (isMum()) { U.mum = Date.now(); f(); return; }
    var who = U.who, go = function () { U.mum = Date.now(); f(); A().openSheet('btp:' + who); };
    if (A().hasPin('mum')) A().askPin('mum', go); else go();
  }
  function act(a, v) {
    if (a === 'bp-unlock') { var el = document.getElementById('bp-code'); unlock(((el && el.value) || '').trim().toLowerCase()); return; }
    if (!D) return;
    if (/^su-/.test(a)) { if (isMum()) U.mum = Date.now(); suAct(a, v); return; }
    var r = active(); if (isMum()) U.mum = Date.now();
    switch (a) {
      case 'bp-home': U.view = 'home'; U.supg = null; U.hspg = null; refresh(true); break;
      case 'bp-lweek': var pw = v.split(','); U.lt = +pw[0]; U.lw = +pw[1]; U.view = 'lweek'; U.supg = null; refresh(true); break;
      case 'bp-lopen': var po = v.split(','); U.lcode = po[0]; var LR = lrec(); U.ci = po.length > 1 ? +po[1] : (LR.pos && LR.pos.code === po[0] ? LR.pos.ci : 0); LR.pos = { code: U.lcode, ci: U.ci }; A().save(); U.view = 'lesson'; U.supg = null; refresh(true); break;
      case 'bp-lgo': try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} U.big = false; U.ci = Math.max(0, +v); lrec().pos = { code: U.lcode, ci: U.ci }; A().save(); refresh(true); break;
      case 'bp-lchk': var sc = cst(U.lcode, U.ci); sc.chk = A().today(); A().save(); refresh(); break;
      case 'bp-lres': var sr = cst(U.lcode, U.ci); sr.res = +v; A().save(); refresh(); break;
      case 'bp-lfix': var sf = cst(U.lcode, U.ci); sf.stuck = v === '1' ? 1 : 2; A().save(); refresh(); break;
      case 'bp-ltick': var Rt = lrec(); if (Rt.done[v]) delete Rt.done[v]; else Rt.done[v] = A().today(); A().save(); refresh(); break;
      case 'bp-lupto': // every lesson before this one in the guide's order (arithmetic, or geometry) is ticked, and this one
        var Du = lessonsData(); if (/^IG/.test(v)) Du = geoData(); if (!Du) break;
        var Ru = lrec(), au = allLessons(Du), nu = 0;
        for (var iu = 0; iu < au.length; iu++) { var Lu = au[iu].L; if (!Ru.done[Lu.code] && (!Lu.optional || Lu.code === v)) { Ru.done[Lu.code] = A().today(); nu++; } if (Lu.code === v) break; }
        A().save(); A().toast(nu ? 'Ticked ' + nu + (nu === 1 ? ' lesson' : ' lessons') : 'All of these were ticked already'); refresh(); break;
      case 'bp-ldone': lrec().done[U.lcode] = A().today(); if (U.tick) A().tick(U.tick); else A().save(); A().toast('Lesson done ✓'); var Dd = lessonsData(), Pd = Dd && findL(Dd, U.lcode); if (Pd) { U.lt = Pd.t; U.lw = Pd.w; U.view = 'lweek'; } else U.view = 'home'; refresh(true); break;
      case 'bp-supg': if (U.view === 'lesson') { U.side = U.side || {}; U.side.tab = 'book'; U.side.pg = { n: +v }; refresh(); break; } U.supg = v; refresh(true); break;
      case 'bp-tab': U.side.tab = v; refresh(); break;
      case 'bp-say':
        var Ds = lessonsData(), Ps = Ds && findL(Ds, U.lcode); if (!Ps) break;
        if (Ps.L.practice) {
          var und = Ps.W.lessons.filter(function (x) { return !x.practice && x.code !== Ps.L.code && !lrec().done[x.code]; });
          speak(plain(Ps.L.title.replace('/', ' and ')) + '. ' + (/catch-up/i.test(Ps.L.title) && und.length ? 'Not done yet this week: ' + und.map(function (x) { return lname(x) + ', ' + x.title; }).join('. ') + '. ' : '') + ((Ps.W.revlist || []).length ? 'Then choose one of the review activities, and tap it to see how it goes.' : ''));
        } else speak(sayText(Ps.L.cards[U.ci] || Ps.L.cards[0]));
        break;
      case 'bp-sayt': speak(v); break;
      case 'bp-key': var ki = document.getElementById('bl-in'); if (ki) ki.value = v === '⌫' ? ki.value.slice(0, -1) : (ki.value + v).slice(0, 6); break;
      case 'bp-rev':
        var rv = String(v).split('|'), Dr = lessonsData(), Pr = Dr && findL(Dr, U.lcode); if (!Pr) break;
        var shr = sheetsFor(Pr, Pr.L.cards[U.ci] || Pr.L.cards[0]), want = rv[1].toLowerCase().replace(/\s*\*.*$/, '').replace(/:\s*puzzles?.*$/, '');
        if (rv[0] !== '') { U.side.tab = 'sheet'; U.side.sh = '5-doc-games'; U.side.shp = +rv[0]; U.side.keyok = 0; }
        else { var hit = shr.filter(function (e) { return e.id !== '5-doc-games' && e.title.toLowerCase().indexOf(want) >= 0; })[0]; if (hit) { U.side.tab = 'sheet'; U.side.sh = hit.id; U.side.shp = 0; U.side.keyok = 0; } else A().toast('This one has no page of its own in the app. Choose another one.'); }
        refresh(); break;
      case 'bp-ansok': U.side.ansok = 1; refresh(); break;
      case 'bp-keyok': if (U.view === 'wsheet') { U.wside.keyok = 1; refresh(); break; } U.side.keyok = 1; refresh(); break;
      case 'bp-wsh': U.wsh = v; U.wside = { sh: v }; U.view = 'wsheet'; refresh(true); break;
      case 'bp-wshclose': U.view = 'lweek'; refresh(true); break;
      case 'bp-sh': if (U.view === 'wsheet') { U.wsh = v; U.wside = { sh: v }; refresh(); break; } U.side.sh = v; U.side.shp = 0; U.side.keyok = 0; U.side.tab = 'sheet'; refresh(); break;
      case 'bp-shp': if (U.view === 'wsheet') { U.wside.shp = +v; refresh(); break; } U.side.shp = +v; refresh(); break;
      case 'bp-big': U.big = !U.big; refresh(true); break;
      case 'bp-iswopen': if (U.side) U.side.tab = 'isw'; U.big = 1; refresh(true); break;
      case 'bp-sidepg': var hs = v[0] === 'h', nn = +v.slice(1); if (!hs && SUP.indexOf(nn) < 0 && nn < 300) { var dir = nn > U.side.pg.n ? 1 : -1; while (nn > 0 && nn < 300 && SUP.indexOf(nn) < 0) nn += dir; if (SUP.indexOf(nn) < 0) break; } U.side.pg = { hs: hs ? 1 : 0, n: nn }; U.side.tab = 'book'; refresh(); break;
      case 'bp-bl': var sb = cst(U.lcode, U.ci); BL.s = sb; bst(+v); sb.open = +v; refresh(); break;
      case 'bp-bltry':
        var st2 = cst(U.lcode, U.ci), bi = +v, inp = document.getElementById('bl-in'), val = inp ? inp.value.trim() : ''; if (!val) break;
        BL.s = st2; var bb = bst(bi), Dx = lessonsData(), Px = Dx && findL(Dx, U.lcode), want = Px ? (stepAnswers(Px.L.cards[U.ci])[bi] || {}).x : null;
        var nv = numVal(val), wv = want != null ? numVal(ansText(want)) : null; bb.last = val;
        if (nv != null && wv != null && Math.abs(nv - wv) < 1e-9 * Math.max(1, Math.abs(wv))) { bb.ok = 1; st2.open = null; A().toast('Yes ✓'); }
        else { bb.tries = (bb.tries || 0) + 1; }
        A().save(); refresh(); break;
      case 'bp-blhide': var s9 = cst(U.lcode, U.ci); BL.s = s9; var b9 = bst(+v); b9.said = 0; s9.open = null; A().save(); refresh(); break;   // closes the panel; the ? hides the guide's answer again
      case 'bp-blshow': var s3 = cst(U.lcode, U.ci); BL.s = s3; bst(+v).shown = 1; s3.open = null; A().save(); refresh(); break;
      case 'bp-blsaid': var s4 = cst(U.lcode, U.ci); BL.s = s4; var b4 = bst(+v); if (b4.tries && !b4.said2) { b4.said2 = 1; } b4.said = 1; A().save(); refresh(); break;
      case 'bp-blsame':
        var pv2 = v.split(','), s5 = cst(U.lcode, U.ci); BL.s = s5; var b5 = bst(+pv2[0]);
        if (pv2[1] === '1') { b5.ok = 1; s5.open = null; }
        else { b5.tries = 1; b5.diff = 1; }   // different: think it through beside the guide's answer, then fix
        A().save(); refresh(); break;
      case 'bp-supgclose': U.supg = null; refresh(true); break;
      case 'bp-hspg': if (U.view === 'lesson' && !U.hspg) { var hv0 = String(v).split(','); U.side = U.side || {}; U.side.tab = 'book'; U.side.pg = { hs: 1, n: +hv0[0], from: hv0[1] ? +hv0[1] : null }; refresh(); break; }
        var hv = String(v).split(','); U.hspg = Math.max(1, Math.min(HSN, +hv[0])); U.hsfrom = hv[1] || null; refresh(true); break;
      case 'bp-hsclose': U.hspg = null; refresh(true); break;
      case 'bp-go': U.view = 'check'; refresh(true); break;
      case 'bp-start': // the first check can be started by the girl herself; a new one after that stays with Mum
        var R0 = rec(); if (R0.runs.length) break; var f1 = R0.first || firstFor(U.who);
        R0.runs.push({ id: A().today(), start: f1, cur: f1, res: {} }); A().save(); U.view = 'check'; refresh(true); break;
      case 'bp-mum': mumThen(function () {}); break;
      case 'bp-lock': U.mum = 0; if (U.view === 'mark') U.view = 'home'; refresh(true); break;
      case 'bp-mark': mumThen(function () { U.view = 'mark'; }); refresh(true); break;
      case 'bp-new':
        if (U.sure !== 'new') { U.sure = 'new'; refresh(); setTimeout(function () { if (U.sure === 'new') { U.sure = ''; refresh(); } }, 4000); break; }
        U.sure = ''; var R = rec(), sel = document.querySelector('[data-bpsel="first"]'), first = (sel && sel.value) || R.first || firstFor(U.who);
        R.first = first; if (r) { r.place = 'stopped'; r.done = A().today(); r.byNew = 1; }
        R.runs.push({ id: A().today() + (R.runs.some(function (x) { return x.id.indexOf(A().today()) === 0; }) ? ' (' + (R.runs.length + 1) + ')' : ''), start: first, cur: first, res: {} });
        A().save(); A().toast('Check started at ' + name(first)); refresh(); break;
      case 'bp-board': U.open[v] = !U.open[v]; refresh(); break;
      case 'bp-pen': if (v === 'er') PEN.er = !PEN.er; else { PEN.c = +v; PEN.er = false; } refresh(); break;
      case 'bp-undo': var o = inkOps(v); if (!o.length) { A().toast('Nothing to undo'); break; } o.pop(); inkPut(v, o); refresh(); break;
      case 'bp-clear': var o2 = inkOps(v); if (!inkVisible(o2).length) break; o2.push(['c']); inkPut(v, o2); A().toast('Cleared. ↶ Undo brings it back.'); refresh(); break;
      case 'bp-chk':
        if (!r) break; var xc = marks(r, r.cur); if (xc.ready) break; xc.ans = xc.ans || {}; if (xc.ans[v]) break;
        var pc = probs(term(r.cur), r).filter(function (q) { return q.k === v; })[0], ic = document.getElementById('bp-ans-' + v), vc = ic ? ic.value.trim() : '';
        if (!pc || !vc) break;
        var wc = autoAns(pc.p), ac = '', chg = (xc.chg || {})[v];
        if (wc != null) {
          var hc = oneNum(vc); if (hc == null) { A().toast('Type just your answer, as a number.'); break; }
          ac = sameNum(hc, wc) ? 'r' : 'x'; if (!xc.m[v] && !chg) xc.m[v] = ac;   // Mum's own mark, if she has given one, stays; a changed answer waits for Mum
        }
        xc.ans[v] = { v: vc.slice(0, 80), a: ac, t: A().today() }; if (chg) xc.ans[v].chg = chg;
        logIt(xc, { k: v, v: vc.slice(0, 80), a: ac, e: chg ? 'changed' : 'typed' });
        A().save(); A().toast(chg ? 'Kept. Mum will mark it.' : ac === 'r' ? 'Right ✓' : ac === 'x' ? 'Not right' : 'Kept. Mum will mark it.'); refresh(); break;
      case 'bp-ansundo': // she typed it wrong by mistake: take the answer back (it stays in the record) and type it again
        if (!r) break; var xa = marks(r, r.cur); if (xa.ready || !xa.ans || !xa.ans[v]) break;
        var ao = xa.ans[v]; logIt(xa, { k: v, v: ao.v, a: ao.a, e: 'taken back' });
        if (!xa.mum || !xa.mum[v]) delete xa.m[v];   // the app's own mark goes; a mark Mum gave stays
        xa.chg = xa.chg || {}; xa.chg[v] = (xa.chg[v] || 0) + 1; delete xa.ans[v];
        U.draft = U.draft || {}; U.draft[v] = ao.v; A().save(); A().toast('Type your answer again. Mum will mark this one.'); refresh(); break;
      case 'bp-unready': // "I have finished" tapped too soon: only while nothing has been scored
        if (!r) break; var xn = marks(r, r.cur); if (!xn.ready || xn.marked) break; delete xn.ready; logIt(xn, { e: 'not finished yet' }); A().save(); refresh(); break;
      case 'bp-ready':
        if (!r) break; var xr = marks(r, r.cur); xr.ready = A().today(); if (U.tick) A().tick(U.tick); else A().save();
        var fr0 = finishTerm(r); A().save();
        A().toast(fr0 ? moveText(fr0, r) : 'Well done. Now call Mum to mark the rest.'); U.view = 'home'; refresh(true); break;
      case 'bp-m': if (!r || !isMum()) break; var p = v.split(','), x = marks(r, r.cur); x.m[p[0]] = x.m[p[0]] === p[1] ? undefined : p[1]; if (!x.m[p[0]]) delete x.m[p[0]];
        x.mum = x.mum || {}; if (x.m[p[0]]) x.mum[p[0]] = 1; else delete x.mum[p[0]]; logIt(x, { k: p[0], m: x.m[p[0]] || '', e: 'Mum' }); A().save(); refresh(); break;
      case 'bp-save':
        if (!r || !isMum()) break; var T = term(r.cur), xm = marks(r, r.cur), j = judge(T, xm.m, r); if (!j.all) break;
        var fs = finishTerm(r); if (fs) A().toast(moveText(fs, r)); U.view = 'home';
        A().save(); refresh(true); break;
      case 'bp-redo': // Mum: check again only the topics that need work, with the same problems
        if (!isMum() || active()) break; var rl = run(), rp = rl && rl.place && rl.place !== 'stopped' ? rl : lastPlaced(); if (!rp) break;
        var only = {}, order = [];
        advice(rp).forEach(function (e) { if (e.cat !== 'teach' && e.cat !== 'practice' && e.cat !== 'catchup') return; (only[e.tid] = only[e.tid] || []).push(e.i); if (order.indexOf(e.tid) < 0) order.push(e.tid); });
        if (!order.length) break; order.sort(function (p, q) { return idx(p) - idx(q); });
        var Rr = rec(); Rr.runs.push({ id: A().today() + (Rr.runs.some(function (x) { return x.id.indexOf(A().today()) === 0; }) ? ' (' + (Rr.runs.length + 1) + ')' : ''), redo: 1, of: rp.of || rp.id, only: only, order: order, start: order[0], cur: order[0], res: {} });
        A().save(); A().toast('Check again started: ' + order.map(name).join(', ')); refresh(true); break;
      case 'bp-lmove': // Mum: move her place in the lessons to the start of the term the check found; ticks stay as they are
        if (!isMum()) break; var Dm = lessonsData(), lm = /^y(\d+)t(\d+)$/.exec(v || ''); if (!Dm || !lm || +lm[1] !== +Dm.year) break;
        var Tm = Dm.terms.filter(function (T) { return +T.term === +lm[2]; })[0], Lm = Tm && Tm.weeks[0] && Tm.weeks[0].lessons[0]; if (!Lm) break;
        var LRm = lrec(); LRm.posBack = LRm.pos ? { code: LRm.pos.code, ci: LRm.pos.ci } : 'none'; LRm.pos = { code: Lm.code, ci: 0 }; A().save(); A().toast('Her lessons now start at ' + name(v) + '. Her ticks are kept.'); refresh(); break;
      case 'bp-lback': if (!isMum()) break; var LRb = lrec(); if (!LRb.posBack) break; LRb.pos = LRb.posBack === 'none' ? null : LRb.posBack; delete LRb.posBack; A().save(); A().toast('Her lessons are back where they were.'); refresh(); break;
      case 'bp-cancel': // only an empty check, so nothing she did is lost; the check it replaced carries on
        if (!isMum()) break; var Rc = rec(), rc = Rc.runs[Rc.runs.length - 1]; if (!rc || rc.place || !emptyRun(rc) || Rc.runs.length < 2) break;
        Rc.runs.pop(); var pr = Rc.runs[Rc.runs.length - 1]; if (pr && pr.byNew && pr.place === 'stopped') { delete pr.place; delete pr.done; delete pr.byNew; }
        A().save(); A().toast('Cancelled.'); refresh(); break;
      case 'bp-rev': if (!isMum()) break; var pv5 = String(v).split(','); U.rv = { run: +pv5[0], tid: pv5[1] }; U.view = 'review'; refresh(true); break;
      case 'bp-revsel': if (!isMum()) break; var sv = document.querySelector('[data-bpsel="rev"]'); if (!sv) break; U.rv = { run: -1, tid: sv.value }; U.view = 'review'; refresh(true); break;
      case 'bp-unmove': // Mum takes back the last move, so she can change that term's marks and save again
        if (!isMum()) break; var ru = run(); if (!ru || !ru.hist || !ru.hist.length || ru.place === 'stopped') break;
        if (U.sure !== 'unmove') { U.sure = 'unmove'; refresh(); setTimeout(function () { if (U.sure === 'unmove') { U.sure = ''; refresh(); } }, 4000); break; }
        U.sure = ''; var tu = ru.hist.pop(), xu = ru.res[tu]; delete xu.marked; delete xu.pass; delete ru.place; delete ru.done; ru.cur = tu;
        A().save(); U.view = 'mark'; A().toast('Back to ' + name(tu) + '. Change the marks, then save.'); refresh(true); break;
    }
  }
  // ---------- Strayer-Upton practice inside the app (8 Dec 2026, Mum's yes) ----------
  // The problems of the Book 2 pages the guide sets, word for word from her copy, with the book's own answers, kept in
  // the locked file data/bt/su5.bin. She works on paper or the board and types only the final answer. The app marks
  // it at once against the book's answer: right, or "not right", and never shows the answer (Mum's choice). One try;
  // "I typed it wrong" lets her type it again, and that one waits for Mum. Every entry is kept. Answers the key doesn't
  // give (out loud, "tell which are wrong") are kept for Mum to look at.
  function suData() { return U.who === 'emma' ? lessonsData('su5') : null; }
  var WORDN = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
  function wn(w) { return WORDN[String(w).toLowerCase()] || +w || 0; }
  function numList(s) { var out = []; String(s).replace(/(\d+)\s*[-–]\s*(\d+)|(\d+)/g, function (m, a, b, c) { if (c) out.push(+c); else for (var i = +a; i <= +b && i - a < 60; i++) out.push(i); return m; }); return out; }
  // what a step asks of Strayer-Upton: "p. 278: 1-10", "choose three problems from at least two sections on page 259"
  function suTasks(c) {
    var Sd = suData(); if (!Sd) return [];
    var t = ansText([c.t].concat(c.subs.map(function (x) { return x.t; })).join(' ')).replace(/⟦[^⟧]*⟧/g, ' ').replace(/[⟪⟫⟨⟩]/g, ''), out = [], seen = {};
    var ch = /choose (\w+) problems? from (?:at least (\w+)|different) sections on (?:p\.|page) (\d+)/i.exec(t) || /(?:on )?(?:p\.|page) (\d+), choose (\w+) problems? from (?:at least (\w+)|different) sections/i.exec(t);
    if (ch) {
      var pc = ch[3] && /^\d+$/.test(ch[3]) ? ch[3] : ch[1], nn = ch[3] && /^\d+$/.test(ch[3]) ? ch[1] : ch[2], ms = ch[3] && /^\d+$/.test(ch[3]) ? ch[2] : ch[3];
      if (Sd.pages[pc]) { out.push({ p: +pc, choose: wn(nn), secs: ms ? wn(ms) : 2 }); seen[pc] = 1; }
    }
    t.split(/(?<=[.!?])\s+(?=[A-Z])/).forEach(function (s) {
      var re = /p\.\s*(\d+):\s*([\d\s,–\-]+(?:\s*and\s*\d+)?)/g, m;
      while ((m = re.exec(s))) { if (!Sd.pages[m[1]] || seen[m[1] + ':' + m[2]]) continue; seen[m[1] + ':' + m[2]] = 1; out.push({ p: +m[1], nums: numList(m[2]), oral: /out loud|orally/i.test(s) }); }
    });
    return out;
  }
  // the review day's pages: "Mixed Review: 17, 171 (omit #13, 17)"; the omits are for the last page named
  function suReview(W) {
    var Sd = suData(), out = []; if (!Sd) return out;
    (W.review || []).forEach(function (x) {
      var m = /:\s*(?:○\s*)?([\d,\s\-–&and]+)(?:\(([^)]*)\))?/.exec(x); if (!m) return;
      var ps = numList(m[1]).filter(function (p) { return Sd.pages[p]; }), om = m[2] && /omit/i.test(m[2]) ? numList(m[2].replace(/^[^#\d]*/, '')) : [];
      ps.forEach(function (p, i) { if (!out.some(function (o) { return o.p === p; })) out.push({ p: p, omit: i === ps.length - 1 ? om : [], note: m[2] && !/omit #?\d/i.test(m[2]) ? m[2] : '' }); });
    });
    return out;
  }
  function suRec() { var R = rec(); R.su = R.su || {}; return R.su; }
  function suNow() { return now(); }
  // a typed answer as a number: "$1.92", "75¢", "15 2/3", "2/5", "36 times", "1,375 yd."
  function suVal(t) {
    t = String(t).replace(/[{}$¢,]/g, '').replace(/[a-zA-Z]+\.?/g, ' ').replace(/\s+/g, ' ').trim();
    var m = /^(-?\d*\.?\d+)(?: (\d+)\/(\d+))?$/.exec(t); if (m) return +m[1] + (m[2] ? m[2] / m[3] : 0);
    m = /^(\d+)\/(\d+)$/.exec(t); if (m && +m[2]) return m[1] / m[2];
    return null;
  }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  // right ('r'), not right ('x'), or for Mum ('m')
  function suMark(P, a, typed) {
    if (P.mum || P.oral || a == null) return 'm';
    var ty = String(typed).trim(); if (!ty) return null;
    if (P.words) { var w = ty.toLowerCase().replace(/[^a-z]/g, ''); return w === String(a).toLowerCase().replace(/[^a-z]/g, '') ? 'r' : 'x'; }
    var R = /^(\d[\d,]*)\s*r\s*(\d+)$/i.exec(ty.replace(/\s+/g, ' ')), K = /^([\d,]+) R(\d+)/.exec(a);
    if (P.div) {
      var d = +String(P.div[0]).replace(/,/g, ''), kq = K ? +K[1].replace(/,/g, '') : suVal(a), kr = K ? +K[2] : 0;
      if (R) return !P.frac && +R[1].replace(/,/g, '') === kq && +R[2] === kr ? 'r' : 'x';
      var tv = suVal(ty); if (tv == null) return 'x';
      if (P.frac) { var fm = /(\d+)\/(\d+)/.exec(ty); if (fm && gcd(+fm[1], +fm[2]) !== 1) return 'x'; }
      return Math.abs(tv - (K ? kq + kr / d : kq)) < 1e-9 ? 'r' : 'x';
    }
    var v = suVal(ty); if (v == null) return 'x';
    var keys = [a].concat(P.alt || []).map(suVal).filter(function (x) { return x != null; });
    var ok = keys.some(function (k) { return Math.abs(v - k) < 1e-9 * Math.max(1, Math.abs(k)); });
    if (ok && P.improper && !/^\d+\/\d+$/.test(ty.replace(/\s/g, ''))) ok = false;
    if (ok && (P.lowest || P.frac)) { var f = /(\d+)\/(\d+)/.exec(ty); if (f && gcd(+f[1], +f[2]) !== 1) ok = false; }
    return ok ? 'r' : 'x';
  }
  // one problem's boxes: [label, answer key, key for her entry]
  function suBoxes(p, si, P) {
    var base = p + '|' + si + '|' + P.n;
    if (P.row) return P.row.map(function (x, i) { return { lab: '(' + 'abcde'.charAt(i) + ')', q: x.q, a: x.a, P: x, k: base + '|' + i }; });
    if (P.parts) return P.parts.map(function (a, i) { return { lab: P.parts.length > 1 ? '(' + 'abcdefghij'.charAt(i) + ')' : '', a: a, P: P, k: base + '|' + i }; });
    return [{ lab: '', a: P.a, P: P, k: base }];
  }
  function suColHTML(P) {
    var w = 0; P.col.forEach(function (x) { w = Math.max(w, ansText(x).length); });
    return '<span class="su-col">' + P.col.map(function (x, i) { return '<span' + (i === P.col.length - 1 ? ' class="su-last"' : '') + '>' + (i === P.col.length - 1 && P.op !== '+' ? '<i>' + P.op + '</i>' : '') + fr(x) + '</span>'; }).join('') + '</span>';
  }
  function suEntry(b, mum) {
    var E = suRec()[b.k], h = '';
    var lab = b.lab ? '<b class="su-lab">' + b.lab + '</b> ' + (b.q ? '<span class="su-q">' + fr(b.q) + '</span> ' : '') : '';
    if (b.P.oral || (b.P.row && b.P.mum && !E)) {
      if (b.P.oral) return '<div class="su-in">' + lab + '<span class="small muted">Say this one out loud.</span></div>';
    }
    if (E && !E.back) {
      var tag = E.m === 'r' ? '<span class="bp-m on r" style="padding:2px 9px">✓ Right</span>' : E.m === 'x' ? '<span class="bp-m on x" style="padding:2px 9px">✗ Not right</span>' : '<span class="small muted">' + (E.chg ? 'You changed this one, so Mum will look at it.' : 'Mum will look at this one.') + '</span>';
      h = '<div class="su-in">' + lab + 'Your answer: <b>' + esc(E.v) + '</b> ' + tag;
      if (!E.chg && !mum) h += ' <button class="bt-inkb" data-act="su-undo" data-v="' + esc(b.k) + '">↶ I typed it wrong</button>';
      if (mum) {
        h += '<span class="small" style="margin-left:6px">Book: <b>' + (b.a == null ? '(no answer in the book)' : fr(b.a)) + '</b></span> <button class="bp-m' + (E.m === 'r' ? ' on r' : '') + '" data-act="su-m" data-v="r|' + esc(b.k) + '">✓</button><button class="bp-m' + (E.m === 'x' ? ' on x' : '') + '" data-act="su-m" data-v="x|' + esc(b.k) + '">✗</button>';
        if ((E.h || []).length > 1) h += '<br><span class="small muted">Everything she typed: ' + E.h.map(function (x) { return esc(x[0].slice(11)) + ' “' + esc(x[1]) + '”' + (x[2] ? ' (' + esc(x[2]) + ')' : ''); }).join(', ') + '</span>';
      }
      return h + '</div>';
    }
    var id = 'su-' + b.k.replace(/[^\w]/g, '_');
    return '<div class="su-in">' + lab + '<input id="' + id + '" data-suk="' + esc(b.k) + '" value="' + esc((U.sudraft || {})[b.k] || '') + '" autocomplete="off" autocapitalize="none" spellcheck="false" inputmode="text" placeholder="Answer"><button class="btn small" data-act="su-chk" data-v="' + esc(b.k) + '">' + (b.P.mum || b.a == null ? 'Keep' : 'Check') + '</button>' +
      (E && E.back ? ' <span class="small muted">Type it again. Mum will look at this one.</span>' : '') + (mum ? ' <span class="small muted">Book: ' + (b.a == null ? '(none)' : fr(b.a)) + '</span>' : '') + '</div>';
  }
  function suFind(k) {
    var Sd = suData(); if (!Sd) return null; var x = k.split('|'), Pg = Sd.pages[x[0]]; if (!Pg) return null;
    var S = Pg.secs[+x[1]], P = S && S.probs.filter(function (q) { return String(q.n) === x[2]; })[0]; if (!P) return null;
    var bs = suBoxes(x[0], +x[1], P); return bs.filter(function (b) { return b.k === k; })[0] || null;
  }
  // a page's problems for one task: all of them, or the numbers the step names (in the section that has them)
  function suPageHTML(task, mum) {
    var Sd = suData(), Pg = Sd && Sd.pages[task.p]; if (!Pg) return '';
    var E = suRec(), h = '<div class="su-page" data-noundo><p class="small muted" style="margin:0 0 4px">Strayer-Upton, Book 2, p. ' + task.p + ' · <b>' + esc(Pg.title) + '</b></p>';
    if (task.oral) h += '<p class="bp-wait">The guide says to do these out loud. Say each answer to Mum (or to yourself), then go on.</p>';
    if (task.note) h += '<p class="small">' + esc(task.note) + '</p>';
    var only = task.nums && task.nums.length ? task.nums : null;
    // which section holds the named numbers: the first one that has them all (pages with Test A, B… start again at 1); if none has them all, every section's own
    var secOk = Pg.secs.map(function (S) { return !only || only.every(function (n) { return S.probs.some(function (q) { return q.n === n; }); }); });
    var useSec = only ? secOk.indexOf(true) : -1;
    var done = 0, secsDone = {};
    Pg.secs.forEach(function (S, si) {
      if (only && useSec >= 0 && si !== useSec) return;
      var ps = S.probs.filter(function (q) { return !only || only.indexOf(q.n) >= 0; }); if (!ps.length) return;
      h += (S.name ? '<h4 class="bp-idea" style="margin:10px 0 2px">' + esc(S.name.trim()) + '</h4>' : '') + (S.intro ? '<p class="small" style="margin:2px 0 6px"><i>' + fr(S.intro) + '</i></p>' : '');
      ps.forEach(function (P) {
        var om = (task.omit || []).indexOf(P.n) >= 0, bs = suBoxes(task.p, si, P), any = bs.some(function (b) { return E[b.k] && !E[b.k].back; });
        if (any) { done++; secsDone[si] = 1; }
        h += '<div class="su-prob' + (om ? ' su-omit' : '') + '"><b class="su-n">' + P.n + '.</b> ' + (P.head ? '<i class="small">' + esc(P.head) + '</i><br>' : '') + (P.intro ? '<i class="small">' + esc(P.intro) + '</i><br>' : '');
        if (P.col) h += suColHTML(P); else if (P.div) h += '<span class="su-div">' + esc(P.div[0]) + '<span>' + esc(P.div[1]) + '</span></span>'; else if (P.q && !P.row) h += '<span class="su-q">' + fr(P.q) + '</span>';
        if (om) h += ' <span class="small muted">(skip: the guide leaves this one out)</span></div>';
        else h += (task.oral && !mum ? '' : bs.map(function (b) { return suEntry(b, mum); }).join('')) + '</div>';
      });
    });
    if (task.choose) {
      var ns = Object.keys(secsDone).length, ok = done >= task.choose && ns >= task.secs;
      h = h.replace('<div class="su-page" data-noundo>', '<div class="su-page" data-noundo><p class="bp-wait" style="margin:0 0 8px">' + (ok ? '✓ ' : '') + 'Choose ' + task.choose + ' problems from at least ' + task.secs + ' different sections. Done: ' + done + ' of ' + task.choose + ', from ' + ns + ' section' + (ns === 1 ? '' : 's') + '.</p>');
    }
    if (Pg.note) h += '<p class="small muted" style="margin-top:8px">' + fr(Pg.note) + '</p>';
    return h + '<p class="small muted" style="margin-top:10px">Work each one on paper or on the board, then type only your answer. Fractions like 2 1/2; remainders like 25 R3.</p></div>';
  }
  function suSide(tasks) { var mum = isMum(); return tasks.map(function (t) { return suPageHTML(t, mum); }).join(''); }
  function suAct(a, v) {
    if (a === 'su-chk') {
      var b = suFind(v), el = document.querySelector('input[data-suk="' + v.replace(/"/g, '') + '"]'), ty = el ? el.value.trim() : '';
      if (!b || !ty) { if (b) A().toast('Type your answer first.'); return true; }
      var Es = suRec(), old = Es[v], m = suMark(b.P, b.a, ty), chg = old && old.back;
      if (old && !old.back) return true;
      if (chg) m = 'm';
      var h = (old && old.h) || []; h.push([suNow(), ty.slice(0, 60), chg ? 'changed' : '']);
      Es[v] = { v: ty.slice(0, 60), m: m, t: A().today(), h: h }; if (chg) Es[v].chg = 1;
      if (U.sudraft) delete U.sudraft[v];
      A().save(); A().toast(m === 'r' ? 'Right ✓' : m === 'x' ? 'Not right' : 'Kept. Mum will look at it.'); refresh(); return true;
    }
    if (a === 'su-undo') {   // she typed it wrong by mistake: type it again (kept in the record; Mum looks at the new one)
      var Eu = suRec()[v]; if (!Eu || Eu.chg) return true;
      Eu.h = Eu.h || []; Eu.h.push([suNow(), Eu.v, 'taken back']);
      suRec()[v] = { back: 1, h: Eu.h, was: Eu.v, wm: Eu.m };
      A().save(); A().toast('Type it again. Mum will look at this one.'); refresh(); return true;
    }
    if (a === 'su-m' && isMum()) {
      var pv = v.split('|'), mk = pv.shift(), kk = pv.join('|'), Em = suRec()[kk]; if (!Em) return true;
      Em.m = mk; Em.mum = 1; Em.h = Em.h || []; Em.h.push([suNow(), Em.v, 'Mum: ' + (mk === 'r' ? '✓' : '✗')]);
      A().save(); refresh(); return true;
    }
    if (a === 'su-rev') { U.supr = +v; U.view = 'supr'; refresh(true); return true; }
    if (a === 'su-revclose') { U.supr = null; U.view = 'lweek'; refresh(true); return true; }
    return false;
  }
  function suReviewView(Dl) {
    var T = Dl.terms[U.lt], W = T.weeks[U.lw], t = suReview(W).filter(function (x) { return x.p === U.supr; })[0] || { p: U.supr };
    return '<div class="btns"><button class="btn ghost small" data-act="su-revclose">‹ Week ' + W.week + '</button></div>' + suPageHTML(t, isMum());
  }
  document.addEventListener('input', function (e) {
    var el = e.target, k = el.getAttribute && el.getAttribute('data-suk'); if (!k) return;
    U.sudraft = U.sudraft || {}; U.sudraft[k] = el.value;
  });
  document.addEventListener('keydown', function (e) {
    var el = e.target, k = e.key === 'Enter' && el.getAttribute && el.getAttribute('data-suk'); if (!k) return;
    e.preventDefault(); act('su-chk', k);
  });
  // what she has typed but not yet checked stays in the box when the screen redraws
  document.addEventListener('input', function (e) {
    var el = e.target; if (!el.id || el.id.indexOf('bp-ans-') !== 0) return;
    U.draft = U.draft || {}; U.draft[el.id.slice(7)] = el.value;
  });
  document.addEventListener('change', function (e) {
    var el = e.target; if (!el.getAttribute || el.getAttribute('data-bpsel') !== 'first' || !D) return;
    rec().first = el.value; A().save();
  });
  // for the 🔖 bookmark (02c-bookmark.js): which lesson step (or week) is open, and how to open it again
  function bmWhere() {
    if (!D) return null;
    if (U.view === 'lesson' && !U.supg && !U.hspg) return { c: U.lcode, s: U.ci || 0 };
    if (U.view === 'lweek' && !U.supg && !U.hspg) return 'w' + U.lt + ',' + U.lw;
    return U.view + (U.supg ? '|p' + U.supg : '') + (U.hspg ? '|h' + U.hspg : '');
  }
  function bmGo(w) {
    if (w && w.c) { U.view = 'lesson'; U.lcode = w.c; U.ci = w.s || 0; U.supg = null; U.hspg = null; U.big = false; lrec().pos = { code: U.lcode, ci: U.ci }; A().save(); }
    else if (/^w\d/.test(w || '')) { var q = w.slice(1).split(','); U.view = 'lweek'; U.lt = +q[0]; U.lw = +q[1]; U.supg = null; U.hspg = null; }
  }
  function bmLabel() {
    var Dl = lessonsData(), P = Dl && U.view === 'lesson' && findL(Dl, U.lcode);
    if (P) return 'Week ' + P.W.week + ', ' + lname(P.L, P.geo) + ': ' + P.L.title + ', step ' + ((U.ci || 0) + 1);
    if (Dl && U.view === 'lweek') return 'Term ' + Dl.terms[U.lt].term + ', Week ' + Dl.terms[U.lt].weeks[U.lw].week;
    return '';
  }
  window.SDBTP = { sheet: sheet, act: act, bmWhere: bmWhere, bmGo: bmGo, bmLabel: bmLabel };
})();
