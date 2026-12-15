  // ---------- 听力: the real papers' questions typed under each recording, answered and marked here ----------
  // Only official PSLE papers and school papers get typed questions (Mum, 15 Dec 2026), never the centres' mock papers.
  // The questions, choices and answers are locked with the family code (data/psle/zhli-<video>.bin, made by
  // tools/listen/lock.py from files kept off GitHub). What is public (LISTEN.qs[video]) is only how many questions
  // there are and where the answers come from. Like the exam: she taps one choice for each question, hands in (交卷)
  // and gets her mark (2 for each). She sees which ones are wrong, never the right answer. Every go is kept.
  // S.listen.lq[video] = { a: {question index: choice index}, tries: [{ d, ts, a: [choices], s: marks, of: out of }] }
  function lqRec(vid) {
    var st = S.listen || (S.listen = { i: 0, done: {} });
    st.lq = st.lq || {};
    var r = st.lq[vid] || (st.lq[vid] = { a: {}, tries: [] });
    if (!r.a) r.a = {};
    if (!r.tries) r.tries = [];
    return r;
  }
  var LQ_BY = {
    key: 'From the official answer key.',
    school: 'From the school’s answer key.',
    maomao: 'From the answers video given with this recording.',
    claude: 'Worked out by Claude from what the recording says, checked twice. Not the official key.',
    none: 'No answer key yet: Mum marks this one.'
  };
  function lqHTML(vid) {
    var D = window.LISTEN,
      info = D && D.qs && D.qs[vid];
    if (!info) return '';
    var pid = 'zhli-' + vid;
    if (!PSQ.key && !psqCode()) return psqCodeCard();
    psqNeed(pid);
    var P = PSQ.papers[pid];
    if (!P) return '<div class="card"><p class="small muted" style="margin:0">' + (PSQ.err ? esc(PSQ.err) : 'Opening the questions…') + '</p></div>';
    var r = lqRec(vid),
      last = r.tries[r.tries.length - 1],
      showing = ui.lqShow === vid && last,
      auto = P.by !== 'none',
      per = P.m || 2,
      b = '<div class="card"><div class="kicker">听力理解 · ' + P.q.length + ' 题 · 每题 ' + per + ' 分 · 共 ' + P.q.length * per + ' 分</div>' +
        '<p class="small" style="margin:2px 0 0">Read the questions, then play the recording above without stopping. Tap one answer for each question. When you have finished, press 交卷.</p></div>';
    P.q.forEach(function (q, k) {
      var mine = showing ? last.a[k] : r.a[k];
      b += '<div class="card"><p style="font-family:var(--f-zh);font-size:19px;margin:0 0 8px;white-space:pre-line">' + (k + 1) + '. ' + esc(q.t || '') + '</p>' +
        (q.img && PSQ.img['zhli-' + q.img] ? '<img src="' + PSQ.img['zhli-' + q.img] + '" alt="" style="max-width:100%;margin:0 0 8px">' : '') +
        '<div class="btns" style="flex-wrap:wrap">' +
        q.o.map(function (o, j) {
          var cls = ' ghost';
          if (mine === j) cls = showing && auto ? (j === q.a ? ' gram-right' : ' gram-wrong ghost') : '';
          return '<button class="btn small' + cls + '" data-act="lqans" data-v="' + esc(vid) + '|' + k + '|' + j + '"' +
            ' aria-pressed="' + (mine === j) + '" style="font-family:var(--f-zh);font-size:17px;text-align:left">(' + (j + 1) + ') ' + esc(o) + '</button>';
        }).join('') + '</div>' +
        (showing && auto ? '<p class="small" style="margin:6px 0 0">' + (mine === q.a ? '<span class="gram-ok">✓ 对了</span>' : '<span class="gram-no">✗ 不对</span>') + '</p>' : '') +
        '</div>';
    });
    if (P.q.some(function (q) { return q.img; }))
      psqNeed(pid, P.q.filter(function (q) { return q.img; }).map(function (q) { return 'zhli-' + q.img; }));
    var n = Object.keys(r.a).length;
    if (showing)
      b += '<div class="card"><h3 style="margin:0">' + (auto ? last.s + ' / ' + last.of : 'Handed in') + '</h3><p class="small" style="margin:6px 0 0">' +
        (auto ? 'Listen again to the ones marked ✗ and think about them with Mum.' : 'Mum will mark this one.') +
        '</p><div class="btns"><button class="btn ghost" data-act="lqagain" data-v="' + esc(vid) + '">再做一次 · try again</button></div></div>';
    else
      b += '<div class="btns"><button class="btn" data-act="lqsub" data-v="' + esc(vid) + '"' + (n < P.q.length ? ' disabled' : '') + '>交卷 · hand in</button>' +
        (n < P.q.length ? '<span class="small muted">' + n + ' / ' + P.q.length + ' answered</span>' : '') +
        (last ? '<button class="btn ghost small" data-act="lqlast" data-v="' + esc(vid) + '">See my last go</button>' : '') + '</div>';
    if (r.tries.length)
      b += '<p class="small muted" style="margin:6px 0 0">My goes: ' + r.tries.map(function (t) { return esc(fmtDate(t.d)) + (auto ? ' ' + t.s + '/' + t.of : ''); }).join(' · ') + '</p>';
    // for Mum: the key, behind her PIN
    b += '<details class="card"><summary style="cursor:pointer;font-weight:800">For Mum</summary><p class="small" style="margin:8px 0 0">' + esc(LQ_BY[P.by] || '') + (P.src ? ' ' + esc(P.src) : '') + '</p>' +
      (ui.lqKey === vid && mumFresh()
        ? '<p style="font-family:var(--f-zh);font-size:17px;margin:6px 0 0">' + P.q.map(function (q, k) { return (k + 1) + '. (' + (q.a + 1) + ')'; }).join('　') + '</p>' +
          (last ? '<p class="small" style="margin:6px 0 0">Her last go: ' + last.a.map(function (a, k) { return (k + 1) + '. (' + (a + 1) + ')'; }).join('　') + '</p>' : '')
        : auto ? '<div class="btns"><button class="btn ghost small" data-act="lqkey" data-v="' + esc(vid) + '">Show the answers (Mum’s PIN)</button></div>' : '') +
      '</details>';
    return b;
  }
  function lqAct(act, v) {
    var p = String(v).split('|'),
      vid = p[0],
      r = lqRec(vid),
      P = PSQ.papers['zhli-' + vid];
    if (act === 'lqans') {
      if (ui.lqShow === vid) return; // her handed-in go is shown: press "try again" first
      r.a[+p[1]] = +p[2];
      save();
      refreshSheet();
    } else if (act === 'lqsub') {
      if (!P || Object.keys(r.a).length < P.q.length) return;
      var per = P.m || 2,
        a = P.q.map(function (_, k) { return r.a[k]; }),
        s = 0;
      P.q.forEach(function (q, k) { if (a[k] === q.a) s += per; });
      r.tries.push({ d: today(), ts: Date.now(), a: a, s: s, of: P.q.length * per });
      r.a = {};
      ui.lqShow = vid;
      save();
      refreshSheet();
    } else if (act === 'lqagain') {
      ui.lqShow = null;
      refreshSheet();
    } else if (act === 'lqlast') {
      ui.lqShow = vid;
      refreshSheet();
    } else if (act === 'lqkey') {
      if (mumFresh() || !hasPin('mum')) {
        ui.mumAt = Date.now();
        ui.lqKey = vid;
        refreshSheet();
        return;
      }
      (function (sh, sa) {
        askPin('mum', 'check', function () {
          ui.mumAt = Date.now();
          ui.lqKey = vid;
          openSheet(sh, sa);
        });
      })(ui.sheet, ui.sheetArg);
    }
  }
