/* Maths, Beauty & Truth way (trial).
   A lesson is a row of cards shown one at a time. Question cards ask her to think first,
   then answer; she can try again, ask for a hint, and only then see the answer.
   Content: data/btmath.js (window.SDBTMATH). App bridge: window.SDapp. */
(function () {
  var A = function () { return window.SDapp; };
  var D = function () { return window.SDBTMATH || { weeks: [] }; };
  var U = { who: 'emily', view: 'weeks', wk: 0, day: 0, ci: 0, cs: {} };
  function esc(s) { return A().esc(s); }
  function rec() { var S = A().S(); S.btm = S.btm || {}; S.btm[U.who] = S.btm[U.who] || { done: {}, log: {} }; return S.btm[U.who]; }
  function dayKey(w, d) { return 'w' + (w + 1) + 'd' + (d + 1); }
  function curDay() { var W = D().weeks[U.wk]; return W && W.days[U.day]; }
  function st(i) { var k = U.ci + ''; if (i != null) k = i + ''; return U.cs[k] = U.cs[k] || {}; }
  function refresh(top) { A().refresh(top); }
  function speakText(c) {
    var parts = [c.text, c.q, c.how, c.big].concat(c.lines || []).filter(Boolean).join('. ');
    return parts.replace(/<[^>]+>/g, '').replace(/¢/g, ' cents').replace(/−/g, ' minus ');
  }
  // --- pictures (HTML, so each thing can be tapped) ---
  function pic(p, tap) {
    if (!p) return '';
    var items = [];
    var add = function (cls, inner, title, grp) { items.push({ cls: cls, inner: inner, title: title || '', grp: grp || 0 }); };
    if (p.k === 'dots') for (var i = 0; i < p.n; i++) add('bt-dot', '', 'dot');
    if (p.k === 'coins') { for (var a = 0; a < (p.nickel || 0); a++) add('bt-coin bt-nickel', '5¢', 'nickel'); for (var b = 0; b < (p.penny || 0); b++) add('bt-coin bt-penny', '1¢', 'penny'); }
    if (p.k === 'sticks') (p.g || [p.n]).forEach(function (n, g) { for (var j = 0; j < n; j++) add('bt-stick', '', 'stick', g); });
    if (p.k === 'emoji') (p.g || [[p.e, p.n]]).forEach(function (row, g) { for (var j = 0; j < row[1]; j++) add('bt-emo' + (row[2] && j >= row[1] - row[2] ? ' bt-gone' : ''), row[0], '', g); });
    if (p.k === 'counters') for (var c = 0; c < p.n; c++) add('bt-ctr ' + (c < (p.red || 0) ? 'red' : 'yel'), '', 'counter');
    if (p.k === 'week') return '<div class="bt-week">' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (d, i) { return '<div><b>' + d + '</b><span>' + (i + 1) + '</span></div>'; }).join('') + '</div>';
    if (p.k === 'card') return '<div class="bt-cards">' + p.v.map(function (x) { return '<span class="bt-ncard">' + esc(x) + '</span>'; }).join('') + '</div>';
    var s = st(), counted = s.counted || [], out = '', g0 = -1;
    items.forEach(function (it, i) {
      if (it.grp !== g0) { if (g0 >= 0) out += '</div>'; out += '<div class="bt-grp">'; g0 = it.grp; }
      var n = counted.indexOf(i);
      out += (tap ? '<button class="' + it.cls + (n >= 0 ? ' on' : '') + '" data-act="bt-count" data-v="' + i + '" aria-label="' + esc(it.title) + '">' : '<span class="' + it.cls + '">') + it.inner + (n >= 0 ? '<i>' + (n + 1) + '</i>' : '') + (tap ? '</button>' : '</span>');
    });
    if (g0 >= 0) out += '</div>';
    return '<div class="bt-pic' + (p.k === 'sticks' ? ' sticks' : '') + '">' + out + '</div>';
  }
  // --- answer tiles ---
  function tiles(c) {
    if (c.ch) return '<div class="bt-tiles ch">' + c.ch.map(function (x) { return '<button class="bt-tile" data-act="bt-ans" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>';
    var lo = c.min || 0, hi = c.max || 10, h = '';
    for (var i = lo; i <= hi; i++) h += '<button class="bt-tile" data-act="bt-ans" data-v="' + i + '">' + i + (c.unit || '') + '</button>';
    return '<div class="bt-tiles">' + h + '</div>';
  }
  function feedback(c, s) {
    var h = '';
    if (s.done) h += '<div class="bt-fb ' + (s.ok ? 'ok' : 'show') + '"><b>' + (s.ok ? (s.tries ? 'Yes! You got there.' : 'Yes!') : 'Here is the answer: ' + esc(c.a) + (c.unit || '')) + '</b>' + (c.why ? '<p>' + esc(c.why) + '</p>' : '') + '</div>';
    else if (s.tries) {
      h += '<div class="bt-fb no"><b>Not yet. Look again and think.</b>' + (s.hint && c.hint ? '<p>' + esc(c.hint) + '</p>' : '') + '</div><div class="btns">' +
        (c.hint && !s.hint ? '<button class="btn ghost small" data-act="bt-hint">A little help</button>' : '') +
        (s.tries >= 2 ? '<button class="btn ghost small" data-act="bt-show">Show me the answer</button>' : '') + '</div>';
    }
    return h;
  }
  function askBlock(c, s) {
    if (s.done) return feedback(c, s);
    if (!s.ready) return '<div class="bt-think"><span>🤔</span><p>Think about it first. Use your fingers, or things on the table, if you like.</p><button class="btn" data-act="bt-ready">I have thought. Let me answer</button></div>';
    return tiles(c) + feedback(c, s);
  }
  // --- cards ---
  function card(c, i) {
    var s = st(i), h = '';
    var say = function (t) { return t ? '<p class="bt-say">' + esc(t) + '</p>' : ''; };
    switch (c.t) {
      case 'say': h = (c.big ? '<div class="bt-big">' + esc(c.big) + '</div>' : '') + say(c.text) + (c.lines ? '<ul class="bt-lines">' + c.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '') + pic(c.pic); break;
      case 'do': h = '<div class="bt-do"><b>With your hands</b>' + say(c.text) + (c.lines ? '<ul class="bt-lines">' + c.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '') + '</div>' + pic(c.pic); break;
      case 'move': h = '<div class="bt-move"><b>Wiggle break</b>' + say(c.text) + '</div>'; break;
      case 'mum': h = '<div class="bt-mum"><b>For Mum</b>' + say(c.text) + '</div>'; break;
      case 'think': h = (c.src ? '<p class="small muted" style="margin:0 0 4px">' + esc(c.src) + '</p>' : '') + say(c.q) + pic(c.pic, c.tap) + (c.eq ? '<div class="bt-eq">' + esc(c.eq) + '</div>' : '') + askBlock(c, s); break;
      case 'flash':
        h = say(c.q || 'Get ready. You will see them for just a moment. How many?');
        if (s.flash === 'on') h += pic(c.pic);
        else if (!s.flash) h += '<div class="bt-cover">?</div><div class="btns"><button class="btn" data-act="bt-flash">Show me</button></div>';
        else h += '<div class="bt-cover">?</div>' + (s.done ? '' : '<div class="btns"><button class="btn ghost small" data-act="bt-flash">Show me again</button></div>') + (s.ready = true, tiles(c)) + feedback(c, s);
        if (s.done) h += pic(c.pic);
        break;
      case 'write': h = '<div class="bt-write"><svg viewBox="0 0 100 120" class="bt-numeral"><text x="50" y="100" text-anchor="middle">' + esc(c.n) + '</text></svg><canvas class="bt-trace" width="300" height="360"></canvas></div>' + say(c.how) + '<p class="small muted">Trace the number with your finger on the big one. Then draw it in the air, and write it in your notebook, no more than three times.</p><div class="btns"><button class="btn ghost small" data-act="bt-clear">Clear my tracing</button></div>'; break;
      case 'tapall':
        var found = s.found || [];
        h = say(c.q) + '<div class="bt-chart" style="grid-template-columns:repeat(' + (c.cols || 10) + ',1fr)">' + c.grid.map(function (x, j) { return '<button class="' + (found.indexOf(j) >= 0 ? 'on' : '') + (s.bad === j ? ' bad' : '') + '" data-act="bt-tapall" data-v="' + j + '">' + esc(x) + '</button>'; }).join('') + '</div>';
        var need = c.grid.filter(function (x) { return String(x) === String(c.target); }).length;
        h += '<p class="small muted">' + (found.length >= need ? '<b>You found all ' + need + '!</b>' : 'Found ' + found.length + '.') + '</p>';
        break;
      case 'order':
        var got = s.got || [], ord = c.shuffle || c.items.map(function (x, j) { return j; }).reverse();
        h = say(c.q) + '<div class="bt-order">' + ord.map(function (j) { var on = got.indexOf(j) >= 0; return '<button class="bt-ocard' + (on ? ' on' : '') + (s.bad === j ? ' bad' : '') + '" data-act="bt-order" data-v="' + j + '">' + (c.dots ? '<span class="bt-dots">' + new Array(c.items[j] + 1).join('●') + '</span>' : esc(c.items[j])) + (on ? '<i>' + (got.indexOf(j) + 1) + '</i>' : '') + '</button>'; }).join('') + '</div>' + (got.length === c.items.length ? '<div class="bt-fb ok"><b>' + esc(c.done || 'In order!') + '</b></div>' : '');
        break;
      case 'eq':
        var fill = s.fill || [], bl = c.blanks, parts = c.parts.map(function (x, j) { var b = bl.indexOf(j); return b < 0 ? '<span>' + esc(x) + '</span>' : '<span class="bt-slot' + (fill[b] != null ? ' on' : '') + '">' + (fill[b] != null ? esc(fill[b]) : '') + '</span>'; }).join('');
        h = say(c.q) + pic(c.pic) + '<div class="bt-eq">' + parts + '</div>';
        if (s.done) h += feedback({ a: c.parts.join(' '), why: c.why }, s);
        else h += '<div class="bt-tiles">' + (c.keys || '0 1 2 3 4 5 6 7 8 9 + − =').split(' ').map(function (k) { return '<button class="bt-tile" data-act="bt-eqk" data-v="' + k + '">' + k + '</button>'; }).join('') + '<button class="bt-tile" data-act="bt-eqk" data-v="⌫">⌫</button></div>' + (s.tries ? feedback({ a: c.parts.join(' '), hint: c.hint }, s) : '');
        break;
      case 'stop': h = '<div class="bt-stop"><b>A good place to stop</b><p>If she is tired, end here on a happy note. If she is enjoying it, carry on.</p><div class="btns"><button class="btn ghost" data-act="bt-finish">Stop here, the lesson is done</button></div></div>'; break;
      case 'end': h = '<div class="bt-end"><div class="bt-big">★</div>' + say(c.text || 'Well done! That is today’s lesson.') + '</div>'; break;
    }
    return h;
  }
  function dayView() {
    var W = D().weeks[U.wk], d = W.days[U.day], cards = d.cards, c = cards[U.ci];
    var h = '<div class="mt-top"><button class="btn ghost small" data-act="bt-back">‹ Week ' + (U.wk + 1) + '</button><button class="btn ghost small" data-act="bt-say" aria-label="Read aloud">🔊 Read to me</button></div>';
    h += '<div class="bt-prog">' + cards.map(function (x, j) { return '<i class="' + (j < U.ci ? 'past' : j === U.ci ? 'now' : '') + '"></i>'; }).join('') + '</div>';
    h += '<div class="bt-page"><div class="kicker">Week ' + (U.wk + 1) + ' · Day ' + (U.day + 1) + ' · ' + esc(d.title) + '</div>' + card(c, U.ci) + '</div>';
    var last = U.ci === cards.length - 1;
    h += '<div class="bt-nav"><button class="btn ghost" data-act="bt-prev"' + (U.ci ? '' : ' disabled') + '>‹ Back</button>' + (last ? '<button class="btn" data-act="bt-finish">Finish</button>' : '<button class="btn" data-act="bt-next">Next ›</button>') + '</div>';
    return h;
  }
  function weeksView() {
    var R = rec(), h = '<p class="small muted">Arithmetic Year 1, Term 1, after the Beauty & Truth Math guide, with practice from Strayer-Upton. A trial: Weeks 1 to 4. Each lesson is about 20 minutes. Mum reads each card aloud (or taps 🔊), and the child answers.</p>';
    D().weeks.forEach(function (W, w) {
      var n = W.days.filter(function (d, i) { return R.done[dayKey(w, i)]; }).length;
      h += '<button class="bt-wkrow" data-act="bt-week" data-v="' + w + '"><b>Week ' + (w + 1) + ': ' + esc(W.title) + '</b><span>' + n + ' of ' + W.days.length + ' days done</span></button>';
    });
    return h;
  }
  function weekView() {
    var W = D().weeks[U.wk], R = rec();
    var h = '<div class="btns"><button class="btn ghost small" data-act="bt-weeks">‹ All weeks</button></div><h3 style="margin:8px 0 4px">Week ' + (U.wk + 1) + ': ' + esc(W.title) + '</h3>';
    h += '<details class="bt-mumbox"><summary><b>For Mum: this week</b></summary><p>' + esc(W.overview) + '</p>' + (W.materials ? '<p><b>Have ready:</b> ' + esc(W.materials.join(', ')) + '</p>' : '') + (W.prep ? '<p><b>Before the week:</b> ' + esc(W.prep) + '</p>' : '') + (W.mental ? '<p><b>Mental maths for odd moments:</b></p><ul>' + W.mental.map(function (m) { return '<li>' + esc(m[0]) + ' <span class="muted">(' + esc(m[1]) + ')</span></li>'; }).join('') + '</ul>' : '') + '</details>';
    W.days.forEach(function (d, i) {
      var k = dayKey(U.wk, i), dn = R.done[k], lg = R.log[k], sc = lg ? bScore(lg) : '';
      h += '<button class="bt-day' + (dn ? ' done' : '') + '" data-act="bt-day" data-v="' + i + '"><span class="bt-tick">' + (dn ? '✓' : i + 1) + '</span><span><b>Day ' + (i + 1) + ': ' + esc(d.title) + '</b><small>' + esc(d.aim || '') + (dn ? ' · done ' + esc(dn) + (sc ? ' · ' + sc : '') : '') + '</small></span></button>';
    });
    return h;
  }
  function bScore(lg) { var r = lg.res || {}, k = Object.keys(r); if (!k.length) return ''; var ok = k.filter(function (x) { return r[x][0]; }).length; return ok + ' of ' + k.length + ' first time'; }
  function recordView() {
    var R = rec(), h = '', any = false;
    D().weeks.forEach(function (W, w) { W.days.forEach(function (d, i) {
      var k = dayKey(w, i), lg = R.log[k]; if (!lg) return; any = true;
      var miss = Object.keys(lg.res || {}).filter(function (x) { return !lg.res[x][0]; }).map(function (x) { var c = d.cards[+x]; return c ? (c.q || c.text || '') + ' (' + (lg.res[x][1] || []).join(', ') + ')' : ''; });
      h += '<div class="bt-recrow"><b>Week ' + (w + 1) + ', Day ' + (i + 1) + ': ' + esc(d.title) + '</b><small>' + esc(lg.d) + (R.done[k] ? ' · finished' : ' · started') + ' · ' + bScore(lg) + '</small>' + (miss.length ? '<p class="small">Needed help with:</p><ul class="small">' + miss.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
    }); });
    return any ? h : '<p class="muted">Nothing done yet. Each lesson she does will show here, with the questions she needed help with.</p>';
  }
  function sheet(who) {
    if (who && who !== U.who) { U = { who: who, view: 'weeks', wk: 0, day: 0, ci: 0, cs: {} }; }
    var body;
    if (U.view === 'day') body = dayView();
    else body = '<div class="seg" role="group" aria-label="Maths"><button data-act="bt-weeks" aria-pressed="' + (U.view !== 'record') + '">Lessons</button><button data-act="bt-rec" aria-pressed="' + (U.view === 'record') + '">Record</button></div>' + (U.view === 'record' ? recordView() : U.view === 'week' ? weekView() : weeksView());
    if (U.view === 'day') setTimeout(initCard, 0);
    return { title: 'Maths, Beauty & Truth way (trial)', who: U.who, body: body };
  }
  function log(ok, given) {
    var R = rec(), k = dayKey(U.wk, U.day); R.log[k] = R.log[k] || { d: A().today(), res: {} };
    var r = R.log[k].res[U.ci] = R.log[k].res[U.ci] || [null, []];
    if (given != null) r[1].push(given);
    if (ok != null && r[0] == null) r[0] = ok;
    A().save();
  }
  function answer(v) {
    var c = curDay().cards[U.ci], s = st();
    if (s.done) return;
    if (String(v) === String(c.a)) { s.done = true; s.ok = true; log(!s.tries && !s.hint, v); }
    else { s.tries = (s.tries || 0) + 1; if (s.tries >= 2 && c.hint) s.hint = true; log(null, v); }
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
  function go(ci) { var n = curDay().cards.length; U.ci = Math.max(0, Math.min(n - 1, ci)); refresh(true); }
  function act(a, v) {
    var c = U.view === 'day' ? curDay().cards[U.ci] : null, s = c ? st() : null;
    switch (a) {
      case 'bt-weeks': U.view = 'weeks'; refresh(true); break;
      case 'bt-rec': U.view = 'record'; refresh(true); break;
      case 'bt-week': U.wk = +v; U.view = 'week'; refresh(true); break;
      case 'bt-back': U.view = 'week'; if (window.speechSynthesis) speechSynthesis.cancel(); refresh(true); break;
      case 'bt-day': U.day = +v; U.ci = 0; U.cs = {}; U.view = 'day'; var R = rec(), k = dayKey(U.wk, U.day); R.log[k] = R.log[k] || { d: A().today(), res: {} }; R.log[k].d = A().today(); A().save(); refresh(true); break;
      case 'bt-next': go(U.ci + 1); break;
      case 'bt-prev': go(U.ci - 1); break;
      case 'bt-finish': rec().done[dayKey(U.wk, U.day)] = A().today(); A().save(); U.view = 'week'; A().toast && A().toast('Lesson done ✓'); refresh(true); break;
      case 'bt-ready': s.ready = true; refresh(); break;
      case 'bt-ans': answer(v); break;
      case 'bt-hint': s.hint = true; refresh(); break;
      case 'bt-show': s.done = true; s.ok = false; log(false); refresh(); break;
      case 'bt-count': s.counted = s.counted || []; var i = +v, j = s.counted.indexOf(i); if (j >= 0) s.counted.splice(j, 1); else s.counted.push(i); refresh(); break;
      case 'bt-flash': s.flash = 'on'; refresh(); setTimeout(function () { s.flash = 'off'; refresh(); }, (c.secs || 2) * 1000); break;
      case 'bt-clear': var cv = document.querySelector('.bt-trace'); if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); break;
      case 'bt-tapall':
        s.found = s.found || []; var ix = +v;
        if (String(c.grid[ix]) === String(c.target)) { if (s.found.indexOf(ix) < 0) s.found.push(ix); s.bad = null; } else s.bad = ix;
        refresh(); break;
      case 'bt-order':
        s.got = s.got || []; var o = +v; if (s.got.indexOf(o) >= 0) break;
        if (o === s.got.length) { s.got.push(o); s.bad = null; if (s.got.length === c.items.length) log(!s.miss); } else { s.bad = o; s.miss = true; }
        refresh(); break;
      case 'bt-eqk':
        s.fill = s.fill || [];
        if (v === '⌫') s.fill.pop(); else if (s.fill.length < c.blanks.length) s.fill.push(v);
        if (s.fill.length === c.blanks.length) {
          var right = c.blanks.every(function (b, q) { return String(c.parts[b]) === String(s.fill[q]); });
          if (right) { s.done = true; s.ok = true; log(!s.tries, s.fill.join(' ')); }
          else { s.tries = (s.tries || 0) + 1; log(null, s.fill.join(' ')); s.fill = []; }
        }
        refresh(); break;
      case 'bt-say':
        if (!window.speechSynthesis || !c) break; speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(speakText(c)); u.rate = 0.9; var vv = speechSynthesis.getVoices().filter(function (x) { return /en-GB|en-AU|en-SG/.test(x.lang); })[0]; if (vv) u.voice = vv; speechSynthesis.speak(u); break;
    }
  }
  window.SDBTM = { sheet: sheet, act: act };
})();
