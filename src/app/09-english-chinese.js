  // ---------- grammar: Charlotte Mason's First Grammar Lessons, one lesson a week (data/grammar.js) ----------
  function gramState() {
    var g = S.gram || (S.gram = { i: 0, done: {} });
    if (!g.done) g.done = {};
    return g;
  }
  function gramToks(s) {
    // "The [white pony] has" -> [{w:'The',a:0},{w:'white',a:1},...]
    var out = [],
      on = false;
    s.split(' ').forEach(function (t) {
      var st = t.indexOf('[') >= 0,
        en = t.indexOf(']') >= 0;
      var a = on || st;
      out.push({ w: t.replace(/[\[\]]/g, ''), a: a ? 1 : 0 });
      on = (on || st) && !en;
    });
    return out;
  }
  function gramExHTML(L, e, ei) {
    var h =
      '<div class="card"><div class="kicker">Try it</div><p style="margin:2px 0 8px;font-weight:700">' +
      esc(e.ask) +
      '</p>';
    var G = ui.gram || (ui.gram = {});
    e.s.forEach(function (it, si) {
      var key = L.n + ':' + ei + ':' + si,
        st = G[key] || (G[key] = { sel: {}, res: '' });
      if (e.k === 'tap') {
        var T = gramToks(it);
        h +=
          '<div class="gram-s">' +
          T.map(function (t, k) {
            var cls = st.sel[k] ? ' on' : '';
            if (st.res === 'show' && t.a) cls += ' ans';
            return (
              '<button class="gram-w' +
              cls +
              '" data-act="gramtap" data-v="' +
              esc(key + '|' + k) +
              '">' +
              esc(t.w) +
              '</button>'
            );
          }).join(' ') +
          ' <button class="btn ghost small" data-act="gramcheck" data-v="' +
          esc(key) +
          '">Check</button>' +
          (st.res === 'ok'
            ? ' <span class="gram-ok">✓ Yes!</span>'
            : st.res === 'no'
              ? ' <span class="gram-no">Not quite. Try again.</span> <button class="btn ghost small" data-act="gramshow" data-v="' +
                esc(key) +
                '">Show me</button>'
              : '') +
          '</div>';
      } else {
        var o = it[1].map(function (x, k) {
          return k;
        });
        if (si % 2) o.reverse(); // the right answer is not always first
        h +=
          '<div class="gram-s"><span class="gram-q">' +
          esc(it[0]) +
          '</span><span class="btns" style="display:inline-flex;margin:4px 0 0">' +
          o
            .map(function (k) {
              var cls = st.res !== '' && +st.res === k ? (k === it[2] ? ' gram-right' : ' gram-wrong') : '';
              return (
                '<button class="btn small ghost' +
                cls +
                '" data-act="grampick" data-v="' +
                esc(key + '|' + k + '|' + it[2]) +
                '">' +
                esc(it[1][k]) +
                '</button>'
              );
            })
            .join('') +
          '</span>' +
          (st.res !== ''
            ? +st.res === it[2]
              ? ' <span class="gram-ok">✓</span>'
              : ' <span class="gram-no">Try again</span>'
            : '') +
          '</div>';
      }
    });
    return h + '</div>';
  }
  function gramSheet() {
    var G = window.GRAMMAR;
    if (!G) return { title: 'Grammar', who: 'emma', body: '<p class="empty">Grammar lessons not loaded.</p>' };
    var g = gramState(),
      i = Math.max(0, Math.min(G.lessons.length - 1, ui.gramView != null ? ui.gramView : g.i)),
      L = G.lessons[i],
      cur = i === g.i;
    var b =
      '<div class="card"><div class="kicker">Lesson ' +
      esc(L.n) +
      (g.done[L.n] ? ' · ✓ done' : cur ? ' · this week' : '') +
      '</div><h3 style="margin:2px 0 8px;font-family:var(--f-display);font-size:24px">' +
      esc(L.title) +
      '</h3>' +
      L.teach
        .map(function (p) {
          return '<p style="margin:0 0 8px;white-space:pre-line">' + esc(p) + '</p>';
        })
        .join('') +
      '</div>';
    if (L.learn.length)
      b +=
        '<div class="card"><div class="kicker">To be learnt · say these until you know them</div><div class="gram-learn' +
        (ui.gramHide ? ' hide' : '') +
        '">' +
        L.learn
          .map(function (x) {
            return '<p style="margin:0 0 6px;font-weight:700">' + esc(x) + '</p>';
          })
          .join('') +
        '</div>' +
        '<button class="btn ghost small" data-act="gramhide">' +
        (ui.gramHide ? 'Show them again' : 'Cover them and say them') +
        '</button></div>';
    L.ex.forEach(function (e, ei) {
      b += gramExHTML(L, e, ei);
    });
    if (L.tasks.length)
      b +=
        '<div class="card"><div class="kicker">Now you · say or write</div><ol style="margin:4px 0 0;padding-left:20px">' +
        L.tasks
          .map(function (t) {
            return '<li style="margin-bottom:6px">' + esc(t) + '</li>';
          })
          .join('') +
        '</ol></div>';
    if (L.book)
      b +=
        '<div class="card"><div class="kicker">From your own book</div><p style="margin:2px 0 0">' +
        esc(L.book) +
        '</p></div>';
    b +=
      '<div class="btns">' +
      (g.done[L.n]
        ? '<button class="btn ghost" data-act="gramdone" data-v="' + i + '">✓ Lesson done (tap to undo)</button>'
        : '<button class="btn" data-act="gramdone" data-v="' + i + '">Lesson done</button>') +
      '</div>';
    b +=
      '<div class="nav" style="margin-top:10px"><button class="btn ghost small" data-act="gramgo" data-v="' +
      (i - 1) +
      '"' +
      (i ? '' : ' disabled') +
      '>‹ Lesson before</button><span class="small muted">' +
      (i + 1) +
      ' of ' +
      G.lessons.length +
      '</span><button class="btn ghost small" data-act="gramgo" data-v="' +
      (i + 1) +
      '"' +
      (i < G.lessons.length - 1 ? '' : ' disabled') +
      '>Next lesson ›</button></div>';
    b +=
      '<details class="card"><summary style="cursor:pointer;font-weight:800">All lessons</summary><ul class="list" style="margin-top:6px">' +
      G.lessons
        .map(function (x, k) {
          return (
            '<li style="display:block"><button class="btn ghost small" data-act="gramgo" data-v="' +
            k +
            '" style="text-align:left">' +
            (g.done[x.n] ? '✓ ' : k === g.i ? '▸ ' : '') +
            esc(x.n + ' ' + x.title) +
            '</button></li>'
          );
        })
        .join('') +
      '</ul></details>';
    b +=
      '<details class="card"><summary style="cursor:pointer;font-weight:800">For Mum</summary><p style="margin:8px 0 0">These are Charlotte Mason’s own grammar lessons, one a week. Her “To be learnt” lines are kept as she wrote them; the explanations are in plainer words with her examples, and her long exercises (often 10 to 60 sentences) are cut to a few. Older children may go faster: if ' + NM.emma + ' already knows a lesson well, open “All lessons” and mark it done. Her Form II programme also asked every week for subjects, verbs and objects to be pointed out in the children’s own books; that is the last step of each lesson.</p><p class="small muted" style="margin:8px 0 0">' +
      esc(G.src) +
      '</p></details>';
    return { title: 'Grammar', who: 'emma', body: b };
  }
  // ---------- English and 华文: what to do for each job on the weekly list ----------
  function monthWeek() {
    var d = cur();
    return d ? Math.ceil(+d.date.split('-')[2] / 7) : 1;
  }
  function writeKind() {
    var d = cur();
    if (monthWeek() === 1) return 'letter';
    return d && d.w % 2 ? 'cm' : 'exam';
  }
  function mumMark(zh) {
    return (
      '<details class="card"><summary style="cursor:pointer;font-weight:800">For Mum</summary><p style="margin:8px 0 0">Charlotte Mason’s way of correcting: pick one or two points only, talk them over, and let her try that part again. Not every mistake.' +
      (zh ? ' 字 she wrote wrongly can go back into 识字.' : '') +
      '</p></details>'
    );
  }
  // ---------- 作文: one lesson a week from data/zuowen.js, in order; photos of her pages ----------
  function zwState() {
    S.zw = S.zw || {};
    var z = S.zw.emma || (S.zw.emma = {});
    z.done = z.done || {};
    z.log = z.log || {};
    return z;
  }
  function zwNext() {
    var z = zwState(),
      L = (window.ZUOWEN || { lessons: [] }).lessons;
    for (var i = 0; i < L.length; i++) if (!z.done[i + 1]) return i + 1;
    return L.length + 1;
  }
  function zwPhotoCard(kind, label) {
    var z = zwState(),
      mine = Object.keys(z.log)
        .filter(function (k) {
          return z.log[k].kind === kind;
        })
        .sort()
        .reverse();
    return (
      '<div class="card"><div class="kicker">📷 拍下我的' +
      label +
      ' · Photo of my work</div>' +
      '<div class="btns" style="align-items:center"><label class="btn ghost small" style="cursor:pointer">📷 Take a photo<input type="file" id="zwphoto" data-kind="' +
      kind +
      '" accept="image/*" capture="environment" style="display:none"></label>' +
      (ui.zwPhotoUrl && ui.zwKind === kind
        ? '<img src="' +
          ui.zwPhotoUrl +
          '" alt="Photo of the page" class="cw-thumb"><button class="btn small" data-act="zwsave" data-v="' +
          kind +
          '">Save the photo</button>'
        : '') +
      '</div>' +
      (mine.length
        ? '<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:700">我以前的' +
          label +
          ' · My earlier ' +
          (kind === 'zj' ? 'journals' : 'compositions') +
          ' (' +
          mine.length +
          ')</summary><ul class="list">' +
          mine
            .map(function (k) {
              var e = z.log[k];
              return (
                '<li style="display:block"><div class="small muted">' +
                esc(e.d) +
                (e.n ? ' · 第' + e.n + '课' : '') +
                '</div>' +
                (e.ph ? cwPhoto('zw', k, e) : '') +
                '</li>'
              );
            })
            .join('') +
          '</ul></details>'
        : '') +
      '</div>'
    );
  }
  function zwSheet() {
    var ZWD = window.ZUOWEN;
    if (!ZWD) return '<p class="muted">Loading…</p>';
    var z = zwState(),
      n = ui.zwSee || zwNext(),
      L = ZWD.lessons,
      tab = ui.zwTab || 'now';
    var b =
      '<div class="seg" role="group" style="margin-bottom:10px">' +
      [
        ['now', '这一课 · This lesson'],
        ['plan', '整年计划 · The plan']
      ]
        .map(function (o) {
          return (
            '<button data-act="zwtab" data-v="' + o[0] + '" aria-pressed="' + (tab === o[0]) + '">' + o[1] + '</button>'
          );
        })
        .join('') +
      '</div>';
    if (tab === 'plan') {
      b +=
        '<div class="card"><p style="margin:0 0 6px">One lesson a week, 36 lessons from January to November 2027, each adding one skill. Then 2028 is for revision before PSLE.</p><p class="small muted" style="margin:0">PSLE 华文 Paper 1: choose one of two, a 命题作文 or a 看图作文 (five pictures and a blank sixth, with eight words), at least 100 characters, 50 minutes, 40 marks.</p><p class="small muted" style="margin:6px 0 0">Checked against MOE’s 小学华文课程标准2015 (写作 and 书面互动). The other kinds of writing it lists (diary, letters and emails typed with pinyin, reading responses, notes and cards) take turns in 周记.</p></div>';
      ZWD.terms.forEach(function (tm, ti) {
        b +=
          '<div class="card"><div class="kicker">' +
          esc(tm[2]) +
          '</div><h3 style="margin:2px 0">' +
          esc(tm[0]) +
          '</h3><p class="small" style="margin:0 0 6px"><b>' +
          esc(tm[1]) +
          '</b>. ' +
          esc(tm[3]) +
          '</p><ul class="list">' +
          L.slice(ti * 9, ti * 9 + 9)
            .map(function (l, j) {
              var k = ti * 9 + j + 1,
                dn = z.done[k];
              return (
                '<li><button class="lbl" data-act="zwsee" data-v="' +
                k +
                '"><span' +
                (k === zwNext() ? ' style="font-weight:800"' : '') +
                '>' +
                (dn ? '✓ ' : k === zwNext() ? '▶ ' : '') +
                k +
                '. ' +
                esc(l[0]) +
                ' <span class="small muted">' +
                esc(l[1]) +
                ' · ' +
                esc(l[6]) +
                '</span></span></button></li>'
              );
            })
            .join('') +
          '</ul></div>';
      });
      return (
        b + '<div class="card"><div class="kicker">2028</div><p style="margin:0">' + esc(ZWD.revision) + '</p></div>'
      );
    }
    if (n > L.length)
      return (
        b +
        '<div class="card">' +
        zhCard(
          '三十六课都做完了！现在每一两个星期计时写一篇，复习准备PSLE。',
          'All 36 lessons are done! Now write one timed composition every week or two, to revise for PSLE.'
        ) +
        '</div>' +
        zwPhotoCard('zcomp', '作文') +
        '<div class="btns">' +
        loopTickFor('lang:zcomp', '作文写完了') +
        '</div>' +
        mumMark(true)
      );
    var l = L[n - 1],
      tm = ZWD.terms[Math.floor((n - 1) / 9)];
    b +=
      '<div class="card"><div class="kicker">第' +
      n +
      '课，共' +
      L.length +
      '课 · ' +
      esc(tm[0]) +
      (z.done[n] ? ' · ✓ ' + esc(z.done[n]) : '') +
      '</div><h3 style="margin:4px 0 0;font-family:var(--f-zh);font-size:24px">' +
      esc(l[0]) +
      '</h3><p style="margin:0 0 8px"><b>' +
      esc(l[1]) +
      '</b> · 字数 about ' +
      esc(l[6]) +
      '</p>' +
      '<h4 style="margin:8px 0 2px">1. 读一读 · What to learn</h4>' +
      zhCard(esc(l[2]), esc(l[3])) +
      '<h4 style="margin:8px 0 2px">2. 说一说 · Say it first</h4>' +
      zhCard('写以前，先说给妈妈听，或者录下来。', 'Before you write, tell it to Mum, or record it.') +
      recBox('zw:' + n, '说一说 · record yourself') +
      '<h4 style="margin:8px 0 2px">3. 写一写 · Write</h4>' +
      zhCard(esc(l[4]), esc(l[5])) +
      kantuHTML(n) +
      '<h4 style="margin:8px 0 2px">4. 改一改 · Check one thing</h4>' +
      zhCard(
        '读一遍，改一个地方：错别字、标点，或者这一课学的。',
        'Read it through and mend one thing: a wrong character, the punctuation, or this lesson’s skill.'
      ) +
      (ui.zwSee && ui.zwSee !== zwNext()
        ? '<div class="btns"><button class="btn ghost small" data-act="zwsee" data-v="">‹ Back to this week’s lesson</button></div>'
        : '') +
      '</div>' +
      zwPhotoCard('zcomp', '作文') +
      (function () {
        var tk = loopTickFor('lang:zcomp', '作文写完了'),
          m = /data-act="loopdone" data-v="([^"]+)">(?!✓)/.exec(tk);
        return (
          '<div class="btns">' +
          (z.done[n]
            ? tk
            : '<button class="btn" data-act="zwdone" data-v="' +
              n +
              (m ? '|' + m[1] : '') +
              '">这一课做完了 · Lesson done</button>') +
          '</div>'
        );
      })() +
      mumMark(true);
    return b;
  }
  // 看图作文 pictures drawn for these lessons (data/kantu.js, img/kantu/). Lessons 11 and 12 use only the first four.
  var KANTU_FOR = {
    11: ['kite', 4],
    12: ['kite', 4],
    13: ['wallet', 6],
    14: ['rain', 6],
    18: ['cat', 6],
    29: ['race', 6],
    32: ['litter', 6]
  };
  function kantuHTML(n) {
    var K = window.KANTU,
      f = KANTU_FOR[n];
    if (!K || !f || !K[f[0]]) return '';
    var k = K[f[0]],
      m = f[1],
      h = '<div class="kantu">';
    for (var i = 1; i <= m; i++) h += '<img src="img/kantu/' + f[0] + i + '.svg" alt="图' + i + '" loading="lazy">';
    h += '</div>';
    if (m > 4)
      h +=
        '<p style="font-family:var(--f-zh);font-size:18px;margin:6px 0"><b>参考词语：</b>' +
        k.words.map(esc).join('　') +
        '</p>';
    return (
      h +
      '<details class="small"><summary style="cursor:pointer">For Mum: what the pictures show</summary><p style="margin:6px 0 0">' +
      esc(k.what) +
      ' Drawn by Claude for these lessons.</p></details>'
    );
  }
  function zhCard(zh, en) {
    return (
      '<p style="font-family:var(--f-zh);font-size:19px;margin:4px 0 4px">' +
      zh +
      '</p><p class="small muted" style="margin:0 0 6px">' +
      en +
      '</p>'
    );
  }
  function txList() {
    ZW = 'emma';
    var z = ziState(),
      O = ziOrder(z.list),
      pick = [],
      seen = {};
    function add(c, loose) {
      if (seen[c] || pick.length >= 10) return;
      seen[c] = 1;
      var ws = ziWords(c)
        .map(function (x) {
          return x[0];
        })
        .filter(function (w) {
          return (
            w.length > 1 &&
            (loose ||
              w.split('').every(function (ch) {
                return ch === c || z.w[ch];
              }))
          );
        });
      pick.push({ c: c, w: ws[0] || c });
    }
    for (var i = Math.max(0, z.wp - 10); i < z.wp; i++) if (O.w[i] && z.w[O.w[i].c]) add(O.w[i].c);
    ziDue(z.w, ziDay()).forEach(function (c) {
      add(c);
    });
    // Nothing learnt to write yet: take the next characters to write on her list, with their most common word.
    if (!pick.length) {
      for (var j = z.wp; j < O.w.length && pick.length < 8; j++) add(O.w[j].c, true);
      pick.fresh = true;
    }
    return pick;
  }
  // 句子听写: passages she kept from her Chinese reading. Prepare (study the hard characters), listen phrase by phrase
  // and write in the 田字格 book, then check and tap the characters she got wrong.
  function zdcUnits(t) {
    return String(t)
      .split(/\n+/)
      .map(function (l) {
        return l.match(/[^，。！？；：]+[，。！？；：]*[”’」』）]*/g) || [];
      })
      .reduce(function (a, b) {
        return a.concat(b);
      }, [])
      .map(function (x) {
        return x.trim();
      })
      .filter(Boolean);
  }
  function zdcHTML() {
    var z = dcState(true),
      L = bankList(z.b),
      P = L[0],
      st = ui.zdc;
    if (ui.zdcTab === 'bank') {
      return (
        '<div class="btns" style="margin-bottom:8px"><button class="btn ghost small" data-act="zdctab" data-v="">‹ Today</button></div>' +
        (L.length
          ? '<ul class="list">' +
            L.map(function (x, i) {
              return (
                '<li style="display:block"><div class="small muted">' +
                esc(x.s) +
                '</div><p style="margin:4px 0;white-space:pre-line;font-family:var(--f-zh);font-size:20px">' +
                esc(x.t) +
                '</p><div class="btns">' +
                (i
                  ? '<button class="btn ghost small" data-act="zdcfirst" data-v="' +
                    x.id +
                    '">下一个听写这个 · Do this one next</button>'
                  : '<span class="small">今天的 · Today’s</span>') +
                '<button class="btn ghost small" data-act="zdcrm" data-v="' +
                x.id +
                '">' +
                (ui.cwRm === x.id ? 'Tap again to remove' : 'Remove') +
                '</button></div></li>'
              );
            }).join('') +
            '</ul>'
          : '<p class="empty">还没有。No passages yet.</p>')
      );
    }
    var h =
      '<div class="btns" style="margin-bottom:8px"><button class="btn ghost small" data-act="zdctab" data-v="bank">所有的句子 · All passages (' +
      L.length +
      ')</button></div>';
    if (!P)
      return (
        h +
        '<div class="card">' +
        zhCard(
          '打开一个中文故事、圣经或者诗，点“✒️ 选句子”，把句子加到听写里。',
          'Open a Chinese story, the Chinese Bible or a poem, tap ✒️ 选句子, and add the phrases to ' + NM.emma + '’s 听写.'
        ) +
        '</div>'
      );
    if (!st || st.id !== P.id) st = ui.zdc = { id: P.id, step: 0, i: 0, wrong: {} };
    var U = zdcUnits(P.t);
    if (st.step === 0)
      return (
        h +
        '<div class="card"><div class="kicker">第一步 · 准备 · Prepare</div>' +
        zhCard(
          '读一读。哪个字不会写，点一下，看笔顺，闭上眼睛在心里看清楚，再在本子上写一次。',
          'Read it. Tap any character you are not sure of to watch its strokes; shut your eyes and see it, then write it once.'
        ) +
        '<div class="small muted" style="margin:6px 0 2px">' +
        esc(P.s) +
        '</div>' +
        tzgHTML(P.t, 'zdczi') +
        cwZiBox(ui.cwZi) +
        '<div class="btns" style="margin-top:10px"><button class="btn" data-act="zdcgo" data-v="1">准备好了，开始听写 ›</button></div></div>'
      );
    if (st.step === 1)
      return (
        h +
        '<div class="card"><div class="kicker">第二步 · 听写 · ' +
        (st.i + 1) +
        ' / ' +
        U.length +
        '</div>' +
        zhCard(
          '听，然后写在田字格本子上。一格一个字，标点也占一格。',
          'Listen, then write it in your 田字格 book: one character to a box, punctuation in its own box.'
        ) +
        '<div class="btns"><button class="btn ghost" data-act="zdcsay">🔊 再听一次</button>' +
        (st.i + 1 < U.length
          ? '<button class="btn" data-act="zdcnext">下一句 ›</button>'
          : '<button class="btn" data-act="zdcgo" data-v="2">写完了，对答案 ›</button>') +
        '</div></div>'
      );
    var nw = Object.keys(st.wrong).filter(function (k) {
        return st.wrong[k];
      }).length,
      mk = {};
    Object.keys(st.wrong).forEach(function (k) {
      if (st.wrong[k]) mk[k] = 'bad';
    });
    return (
      h +
      '<div class="card"><div class="kicker">第三步 · 对答案 · Check</div>' +
      zhCard(
        '一个字一个字地对。写错的字，点一下。',
        'Check it character by character. Tap any character you got wrong.'
      ) +
      tzgHTML(P.t, 'zdcwrong', mk) +
      '<p class="small" style="margin:6px 0">' +
      (nw
        ? '写错了 ' + nw + ' 个字。' + nw + ' wrong. 识字里学过的会再复习。Ones from 识字 come back for review.'
        : '全对？太好了！All right? Well done!') +
      '</p>' +
      '<div class="btns"><button class="btn small" data-act="zdcsave" data-v="done">Save · 这一段听写完了</button><button class="btn ghost small" data-act="zdcsave" data-v="again">Save · 明天再听写一次</button></div></div>'
    );
  }
  function zdcSay() {
    var P = bankList(dcState(true).b)[0],
      st = ui.zdc;
    if (!P || !st) return;
    var u = zdcUnits(P.t)[st.i];
    if (u) ziTTS(u.replace(/[，。！？；：”’」』）]+$/, ''), null, true);
  }
  function txSay(i) {
    var R = ui.tx;
    if (!R || !R.q[i]) return;
    var t = R.q[i].w;
    ziTTS(t, function () {
      setTimeout(function () {
        ziTTS(t, null, true);
      }, 900);
    });
  }
  function langSheet(kind) {
    var b = '',
      t = '';
    if (kind === 'egram') {
      return gramSheet();
    } else if (kind === 'ewrite') {
      var k = writeKind();
      t = 'Writing';
      b =
        k === 'letter'
          ? '<div class="card"><div class="kicker">This week · a real letter or email</div><p style="margin:4px 0 6px">Write to a real person: a thank-you note, news for a grandparent, a question for your piano teacher, or a letter to someone in a book you are reading.</p><p style="margin:0">Before you start, answer three things: <b>Who</b> is it for? <b>Why</b> am I writing? <b>What</b> must they know?</p></div>'
          : k === 'cm'
            ? '<div class="card"><div class="kicker">This week · from your reading</div><p style="margin:4px 0 6px">Choose the scene you liked best from this week’s books. Write it as a story, as if you were there. Or tell it in verse.</p><p class="small muted" style="margin:0">A written narration. Take your time.</p></div>'
            : '<div class="card"><div class="kicker">This week · exam shape</div><p style="margin:4px 0 6px">Write a story of <b>at least 150 words</b> on one topic. Use something from your own life or from a book.</p><ul style="margin:0;padding-left:20px"><li>A celebration</li><li>A kind act</li><li>A surprise</li><li>A mistake I learnt from</li></ul><p class="small muted" style="margin:8px 0 0">In the PSLE, the topic comes with three pictures and your story must use at least one of them. No timer yet.</p></div>';
      b += mumMark(false);
    } else if (kind === 'ztx') {
      t = '听写';
      var R = ui.tx,
        zm = ui.ztxMode || 'ci';
      b =
        '<div class="seg" role="group" style="margin-bottom:10px">' +
        [
          ['ci', '词语 · words'],
          ['ju', '句子 · passages (' + bankList(dcState(true).b).length + ')']
        ]
          .map(function (o) {
            return (
              '<button data-act="ztxmode" data-v="' +
              o[0] +
              '" aria-pressed="' +
              (zm === o[0]) +
              '">' +
              o[1] +
              '</button>'
            );
          })
          .join('') +
        '</div>';
      if (!R) {
        var q = txList();
        R = ui.tx = { q: q, i: -1, wrong: {} };
      }
      if (zm === 'ju') b += zdcHTML();
      else if (!R.q.length)
        b +=
          '<div class="card">' +
          zhCard(
            '先在识字里学几个会写的字，这里才会有听写。',
            'Learn some characters to write in 识字 first; the dictation comes from them.'
          ) +
          '</div>';
      else if (R.i < 0)
        b +=
          '<div class="card"><div class="kicker">第一步 · 准备</div>' +
          (R.q.fresh
            ? '<p class="small" style="margin:0 0 6px">这些是识字里接下来要学写的字。先看清楚，再听写。These are the next characters to write on your 识字 list. Study them well first.</p>'
            : '') +
          zhCard(
            '看一看每个词。看不准的字，闭上眼睛，在心里看清楚它，再写一次。',
            'Study each word. For any you are unsure of, close your eyes and see it, then write it once.'
          ) +
          '<p data-nopy style="font-family:var(--f-zh);font-size:24px;letter-spacing:2px;margin:8px 0">' +
          R.q
            .map(function (x) {
              return esc(x.w);
            })
            .join('　') +
          '</p><button class="btn" data-act="txgo" data-v="0">准备好了，开始听写</button></div>';
      else if (R.i < R.q.length)
        b +=
          '<div class="card"><div class="kicker">第二步 · 听写 ' +
          (R.i + 1) +
          ' / ' +
          R.q.length +
          '</div>' +
          zhCard('听，然后写在本子上。', 'Listen, then write it in your book.') +
          '<div class="btns"><button class="btn ghost" data-act="txsay">🔊 再听一次</button><button class="btn" data-act="txgo" data-v="' +
          (R.i + 1) +
          '">下一个 ›</button></div></div>';
      else
        b +=
          '<div class="card"><div class="kicker">第三步 · 对答案</div>' +
          zhCard('对一对。写错的，点一下。', 'Check your book. Tap any you got wrong.') +
          '<div class="btns" style="flex-wrap:wrap">' +
          R.q
            .map(function (x, i) {
              return (
                '<button class="btn small' +
                (R.wrong[i] ? '' : ' ghost') +
                '" data-act="txwrong" data-v="' +
                i +
                '" data-nopy style="font-family:var(--f-zh);font-size:20px">' +
                (R.wrong[i] ? '✗ ' : '') +
                esc(x.w) +
                '</button>'
              );
            })
            .join('') +
          '</div>' +
          '<p class="small muted" style="margin:8px 0 0">写错的字会回到识字里，过几天再复习。</p></div>';
      b += '<div class="btns">' + loopTickFor('lang:ztx', '听写做完了') + '</div>' + mumMark(true);
    } else if (kind === 'zcomp') {
      t = '作文';
      b = zwSheet();
    } else if (kind === 'zj') {
      t = '周记';
      // 周记 takes turns through the other kinds of writing MOE's syllabus lists: diary, a real letter or email (typed with pinyin), a reading response, and notes or cards.
      var zjk = (monthWeek() - 1) % 4,
        ZJ = [
          [
            '这星期 · 周记',
            '写这星期的一件事：发生了什么？你做了什么？你心里觉得怎么样？',
            'A diary entry: one thing from this week. What happened, what you did, how you felt.'
          ],
          [
            '这星期 · 写一封电邮或者一封信',
            '给一个真的人写：谢谢他、告诉他一件事，或者问他一个问题。用平板电脑的拼音输入打字，或者写在纸上寄出去。别忘了称呼、问候、祝福和名字。',
            'Write to a real person: to thank them, tell them some news, or ask a question. Type it with pinyin on the tablet, or write it on paper and post it. Remember the greeting at the top, the good wishes and your name at the end.'
          ],
          [
            '这星期 · 读后感',
            '选一个这星期读过的中文故事：故事讲什么（两三句）？你最喜欢哪里？它让你想到自己的什么事？',
            'A reading response: choose a Chinese story from this week. What is it about (two or three sentences)? What did you like best? What did it make you think of in your own life?'
          ],
          [
            '这星期 · 周记，或者便条和贺卡',
            '写周记；如果这星期有人过生日、过节，或者你要留话给家人，就写一张贺卡或便条。',
            'A diary entry; or, if someone has a birthday, there is a festival, or you need to leave a message for the family, write a card or a note.'
          ]
        ][zjk];
      b =
        '<div class="card"><div class="kicker">' +
        ZJ[0] +
        '</div>' +
        zhCard(ZJ[1], ZJ[2]) +
        '</div>' +
        zwPhotoCard('zj', '周记') +
        '<div class="btns">' +
        loopTickFor('lang:zj', '周记写完了') +
        '</div>' +
        mumMark(true);
    }
    if (kind === 'egram' || kind === 'ewrite')
      b +=
        '<div class="btns">' +
        loopTickFor('lang:' + kind, kind === 'egram' ? 'Grammar done' : 'Writing done') +
        '</div>';
    return { title: t, who: 'emma', body: b };
  }
  // ---------- 口试练习: PSLE Chinese oral, one clip a week (data/oral.js) ----------
  // Like the exam: 10 minutes to read the passage silently and watch the clip, then read aloud, then answer three questions.
  function oralState() {
    var o = S.oral || (S.oral = { i: 0, done: {} });
    if (!o.done) o.done = {};
    return o;
  }
  function heldHints(key, hints) {
    // same held-back hints as the news: one at a time, the next only after another try
    var H = newsH(key),
      tries = recList(key).length,
      h = '';
    if (H.h)
      h +=
        '<ol class="small" style="margin:8px 0 0;padding-left:20px">' +
        hints
          .slice(0, H.h)
          .map(function (x) {
            return '<li style="font-family:var(--f-zh);font-size:16px;margin-bottom:4px">' + esc(x) + '</li>';
          })
          .join('') +
        '</ol>';
    if (H.h < hints.length) {
      if (!H.h)
        h +=
          '<div class="btns"><button class="btn ghost small" data-act="newshint" data-v="' +
          esc(key) +
          '">我不太确定</button></div>';
      else if (tries > H.a || H.t)
        h +=
          '<div class="btns"><button class="btn ghost small" data-act="newshint" data-v="' +
          esc(key) +
          '">还是不确定，再给一点提示</button></div>';
      else
        h +=
          '<p class="small muted" style="margin:6px 0 0">先用这个提示试着说一次。说完以后，如果还需要，才可以看下一个提示。</p><div class="btns"><button class="btn ghost small" data-act="newstry" data-v="' +
          esc(key) +
          '">我试着说了</button></div>';
    }
    return h;
  }
  function oralClock() {
    var el = document.getElementById('orcd');
    if (!el) return;
    var left = Math.max(0, Math.round(((ui.orEnd || 0) - Date.now()) / 1000));
    el.textContent = ui.orEnd
      ? left
        ? Math.floor(left / 60) + ':' + ('0' + (left % 60)).slice(-2)
        : '时间到！现在开始朗读。'
      : '10:00';
  }
  setInterval(oralClock, 1000);
  function oralSheet(who) {
    var O = window.ORAL;
    if (!O) return { title: '口试练习', who: who, body: '<p class="empty">Oral practice not loaded.</p>' };
    var st = oralState(),
      n = O.clips.length,
      i = Math.max(0, Math.min(n - 1, ui.orView != null ? ui.orView : st.i % n)),
      c = O.clips[i];
    var b =
      '<div class="card"><div class="kicker">口试练习 · 第 ' +
      (i + 1) +
      ' 个，共 ' +
      n +
      ' 个' +
      (st.done[c.v] ? ' · ✓ 练过了' : '') +
      '</div><div class="hz" style="font-family:var(--f-zh);font-size:30px;font-weight:700;margin-top:4px">' +
      esc(c.t) +
      '</div></div>';
    b +=
      '<div class="card"><div class="kicker">第一步 · 准备 10 分钟</div><p style="margin:2px 0 8px">Like the exam: in 10 minutes, read the passage silently and watch the clip. You may watch it more than once.</p>' +
      '<div class="btns"><button class="btn" data-act="orstart">' +
      (ui.orEnd ? '重新开始' : '开始 10 分钟') +
      '</button><span id="orcd" style="font-size:22px;font-weight:800;font-variant-numeric:tabular-nums">' +
      (function () {
        var l = Math.max(0, Math.round(((ui.orEnd || 0) - Date.now()) / 1000));
        return ui.orEnd
          ? l
            ? Math.floor(l / 60) + ':' + ('0' + (l % 60)).slice(-2)
            : '时间到！现在开始朗读。'
          : '10:00';
      })() +
      '</span></div>' +
      '<p data-nopy style="font-family:var(--f-zh);font-size:21px;line-height:1.9;margin:10px 0">' +
      esc(c.p) +
      '</p>' +
      '<div class="or-vid"><iframe src="https://www.youtube.com/embed/' +
      esc(c.v) +
      '?rel=0" title="' +
      esc(c.t) +
      '" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>' +
      (/[45]:\d\d/.test(c.len)
        ? '<p class="small muted" style="margin:6px 0 0">The clip itself is the first minute or so; the rest of this video is a still page.</p>'
        : '') +
      '</div>';
    b +=
      '<div class="card"><div class="kicker">第二步 · 朗读</div><p style="margin:2px 0 8px">Read the passage aloud, clearly and with feeling. Record it and listen back.</p>' +
      recBox('oral:read:' + c.v, '录下我的朗读') +
      '</div>';
    c.qs.forEach(function (q, k) {
      var key = 'oral:' + c.v + ':' + k;
      b +=
        '<div class="card"><div class="kicker">第三步 · 会话 ' +
        (k + 1) +
        '</div><p style="font-family:var(--f-zh);font-size:20px;margin:4px 0 8px">' +
        esc(q.q) +
        '</p>' +
        recBox(key, '说一说 · record your answer') +
        heldHints(key, q.h) +
        '</div>';
    });
    var G = window.NEWS && window.NEWS.guide;
    if (G)
      b +=
        '<details class="card"><summary style="cursor:pointer;font-weight:800">怎么回答 · how to answer</summary><ol style="margin:8px 0 0;padding-left:20px">' +
        G.emma
          .map(function (x) {
            return (
              '<li style="font-family:var(--f-zh);font-size:17px;margin-bottom:4px"><b>' +
              esc(x[0]) +
              '</b>　' +
              esc(x[1]) +
              '</li>'
            );
          })
          .join('') +
        '</ol><p style="font-family:var(--f-zh);font-size:16px;margin:6px 0 0">' +
        esc(G.emma_tips) +
        '</p></details>';
    b +=
      '<div class="btns">' +
      (st.done[c.v]
        ? '<button class="btn ghost" data-act="ordone" data-v="' + i + '">✓ 练过了（再点一下取消）</button>'
        : '<button class="btn" data-act="ordone" data-v="' + i + '">练完了 · done</button>') +
      '</div>';
    b +=
      '<div class="nav" style="margin-top:10px"><button class="btn ghost small" data-act="orgo" data-v="' +
      (i - 1) +
      '"' +
      (i ? '' : ' disabled') +
      '>‹ 上一个</button><span class="small muted">' +
      (i + 1) +
      ' / ' +
      n +
      '</span><button class="btn ghost small" data-act="orgo" data-v="' +
      (i + 1) +
      '"' +
      (i < n - 1 ? '' : ' disabled') +
      '>下一个 ›</button></div>';
    b +=
      '<details class="card"><summary style="cursor:pointer;font-weight:800">For Mum</summary>' +
      '<p style="margin:8px 0 0"><b>What the clip shows:</b> ' +
      esc(c.what) +
      '</p>' +
      '<p style="margin:8px 0 0">The passage was written by Claude on the same theme, about the length of a PSLE passage (the real 2017 one was 141 characters), with a little dialogue, using characters from ' + NM.emma + '’s 《欢乐伙伴》 list' +
      (c.ownq ? '. The first two questions are the ones given in the clip’s own description' : '') +
      '. Hints are held back, as with the news: one at a time, only after she has had another try.</p>' +
      '<p style="margin:8px 0 0"><b>Guides worth watching once together:</b></p><ul style="margin:4px 0 0;padding-left:20px">' +
      O.guides
        .map(function (g) {
          return (
            '<li><a href="https://www.youtube.com/watch?v=' +
            esc(g[0]) +
            '" target="_blank" rel="noopener">' +
            esc(g[1]) +
            '</a> · ' +
            esc(g[2]) +
            ' · ' +
            esc(g[3]) +
            '</li>'
          );
        })
        .join('') +
      '</ul>' +
      '<p style="margin:8px 0 0"><b>More reading passages:</b> <a href="' +
      esc(O.more[1]) +
      '" target="_blank" rel="noopener">' +
      esc(O.more[0]) +
      '</a>.</p></details>';
    return { title: '口试练习', who: who, body: b };
  }
  // ---------- English oral (data/oral_en.js): PSLE format from 2025, every other week ----------
  function eoState() {
    var o = S.eoral || (S.eoral = { i: 0, done: {} });
    if (!o.done) o.done = {};
    return o;
  }
  function enHints(key, hints) {
    // the same held-back hints as the Chinese oral, in English
    var H = newsH(key),
      tries = recList(key).length,
      h = '';
    if (H.h)
      h +=
        '<ol class="small" style="margin:8px 0 0;padding-left:20px">' +
        hints
          .slice(0, H.h)
          .map(function (x) {
            return '<li style="margin-bottom:4px">' + esc(x) + '</li>';
          })
          .join('') +
        '</ol>';
    if (H.h < hints.length) {
      if (!H.h)
        h +=
          '<div class="btns"><button class="btn ghost small" data-act="newshint" data-v="' +
          esc(key) +
          '">I’m not sure</button></div>';
      else if (tries > H.a || H.t)
        h +=
          '<div class="btns"><button class="btn ghost small" data-act="newshint" data-v="' +
          esc(key) +
          '">Still not sure</button></div>';
      else
        h +=
          '<p class="small muted" style="margin:6px 0 0">Try it once with this help first.</p><div class="btns"><button class="btn ghost small" data-act="newstry" data-v="' +
          esc(key) +
          '">I tried</button></div>';
    }
    return h;
  }
  function eoClock() {
    var el = document.getElementById('eocd');
    if (!el) return;
    var left = Math.max(0, Math.round(((ui.eoEnd || 0) - Date.now()) / 1000));
    el.textContent = ui.eoEnd
      ? left
        ? Math.floor(left / 60) + ':' + ('0' + (left % 60)).slice(-2)
        : 'Time’s up. Read it aloud.'
      : '5:00';
  }
  setInterval(eoClock, 1000);
  function eoralSheet(who) {
    var O = window.ORAL_EN;
    if (!O) return { title: 'English oral', who: who, body: '<p class="empty">Not loaded.</p>' };
    var st = eoState(),
      n = O.sets.length,
      i = Math.max(0, Math.min(n - 1, ui.eoView != null ? ui.eoView : st.i % n)),
      c = O.sets[i],
      id = 'eo' + (i + 1),
      p = c.photo;
    var b =
      '<div class="card"><div class="kicker">English oral · ' +
      (i + 1) +
      ' of ' +
      n +
      (st.done[id] ? ' · ✓ done' : '') +
      '</div><h3 style="margin:4px 0 0">' +
      esc(c.title) +
      '</h3></div>';
    b +=
      '<div class="card"><div class="kicker">1 · Get ready · 5 minutes</div><p style="margin:2px 0 8px">Read the passage silently and look at the photo, as in the exam.</p>' +
      '<div class="btns"><button class="btn" data-act="eostart">' +
      (ui.eoEnd ? 'Start again' : 'Start 5 minutes') +
      '</button><span id="eocd" style="font-size:22px;font-weight:800;font-variant-numeric:tabular-nums"></span></div></div>';
    b +=
      '<div class="card"><div class="kicker">2 · Read aloud</div><p style="margin:2px 0 8px;font-style:italic">' +
      esc(c.sit) +
      '</p>' +
      c.text
        .split('\n')
        .map(function (x) {
          return '<p style="font-size:19px;line-height:1.7;margin:0 0 10px">' + esc(x) + '</p>';
        })
        .join('') +
      recBox('eoral:read:' + id, 'Record my reading') +
      '</div>';
    b +=
      '<div class="card"><div class="kicker">3 · Talk about the photo</div><img src="' +
      esc(p.src) +
      '" alt="' +
      esc(c.what) +
      '" loading="lazy" style="width:100%;border-radius:12px;display:block;margin:6px 0 4px">' +
      '<p class="small muted" style="margin:0 0 6px">Photo: <a href="' +
      esc(p.page) +
      '" target="_blank" rel="noopener">' +
      esc(p.by) +
      '</a>, ' +
      (p.licurl
        ? '<a href="' + esc(p.licurl) + '" target="_blank" rel="noopener">' + esc(p.lic) + '</a>'
        : esc(p.lic)) +
      ', Wikimedia Commons.</p></div>';
    c.qs.forEach(function (q, k) {
      var key = 'eoral:' + id + ':' + k;
      b +=
        '<div class="card"><div class="kicker">Question ' +
        (k + 1) +
        '</div><p style="font-size:19px;margin:4px 0 8px">' +
        esc(q.q) +
        '</p>' +
        recBox(key, 'Record my answer') +
        enHints(key, q.h) +
        '</div>';
    });
    b +=
      '<div class="btns">' +
      (st.done[id]
        ? '<button class="btn ghost" data-act="eodone" data-v="' + i + '">✓ Done (tap to undo)</button>'
        : '<button class="btn" data-act="eodone" data-v="' + i + '">Done</button>') +
      '</div>';
    b +=
      '<div class="nav" style="margin-top:10px"><button class="btn ghost small" data-act="eogo" data-v="' +
      (i - 1) +
      '"' +
      (i ? '' : ' disabled') +
      '>‹ Back</button><span class="small muted">' +
      (i + 1) +
      ' / ' +
      n +
      '</span><button class="btn ghost small" data-act="eogo" data-v="' +
      (i + 1) +
      '"' +
      (i < n - 1 ? '' : ' disabled') +
      '>Next ›</button></div>';
    b +=
      '<details class="card"><summary style="cursor:pointer;font-weight:800">For Mum</summary><p style="margin:8px 0 0">' +
      esc(O.note) +
      '</p><p style="margin:8px 0 0"><b>The photo shows:</b> ' +
      esc(c.what) +
      '</p>' +
      '<p style="margin:8px 0 0">The questions follow SEAB’s 2025 specimen: first about the photo, then about her own life, then a bigger idea. The photo needs internet the first time.</p></details>';
    return { title: 'English oral', who: who, body: b };
  }
  // ---------- 听力: listening practice (data/listen.js) ----------
  function listenRealHTML(D) {
    // real recordings first: human voices, like the exam
    var st = S.listen || (S.listen = { i: 0, done: {} });
    st.real = st.real || {};
    var R = D.real,
      i =
        ui.lrView != null
          ? ui.lrView
          : (function () {
              for (var k = 0; k < R.length; k++) if (!st.real[R[k][0]]) return k;
              return R.length - 1;
            })(),
      r = R[i],
      src = D.src[r[2]];
    var b =
      '<div class="card"><div class="kicker">真人录音 · real recordings · ' +
      (i + 1) +
      ' of ' +
      R.length +
      (st.real[r[0]] ? ' · ✓ done' : '') +
      '</div><h3 style="margin:2px 0 6px;font-family:var(--f-zh)">' +
      esc(r[1]) +
      '</h3>' +
      '<p class="small" style="margin:0 0 8px">' +
      esc(src[1]) +
      '</p>' +
      '<div class="or-vid"><iframe src="https://www.youtube.com/embed/' +
      esc(r[0]) +
      '?rel=0" title="' +
      esc(r[1]) +
      '" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>' +
      (D.qs && D.qs[r[0]]
        ? '</div>' + lqHTML(r[0]) + '<div class="card">'
        : '<ul class="small" style="margin:8px 0 0;padding-left:20px"><li>Like the exam: play it through without stopping; each piece is read twice.</li><li>Write the answers (1, 2 or 3) on paper.</li>' +
      (r[3]
        ? '<li>Answers: <a href="https://www.youtube.com/watch?v=' +
          esc(r[3]) +
          '" target="_blank" rel="noopener">answers video</a>.</li>'
        : r[2] === 'ruixing'
          ? '<li>Answers: in the paper you downloaded.</li>'
          : '<li>No answer key comes with this one: go through it with Mum afterwards.</li>') +
      '</ul>') +
      '<div class="btns" style="margin-top:8px"><button class="btn' +
      (st.real[r[0]] ? ' ghost' : '') +
      '" data-act="lrdone" data-v="' +
      esc(r[0]) +
      '">' +
      (st.real[r[0]] ? '✓ Done (tap to undo)' : 'Done · 练完了') +
      '</button></div>' +
      '<details style="margin-top:8px"><summary class="small" style="cursor:pointer;font-weight:700">All recordings</summary><ol style="margin:6px 0 0;padding-left:22px">' +
      R.map(function (x, k) {
        return (
          '<li><button class="lbl" data-act="lrgo" data-v="' +
          k +
          '">' +
          (st.real[x[0]] ? '✓ ' : '') +
          esc(x[1]) +
          ' <span class="small muted">· ' +
          esc(D.src[x[2]][0]) +
          '</span></button></li>'
        );
      }).join('') +
      '</ol></details></div>';
    return b;
  }
  function listenSheet(who) {
    var D = window.LISTEN;
    if (!D) return { title: '听力', who: who, body: '' };
    if (ui.liTab !== 'short')
      return {
        title: '听力',
        who: who,
        body:
          '<div class="seg" role="group" style="margin-bottom:10px"><button data-act="litab" data-v="real" aria-pressed="true">真人录音 · Real recordings</button><button data-act="litab" data-v="short" aria-pressed="false">短练习 · Short practice</button></div>' +
          listenRealHTML(D)
      };
    var st = S.listen || (S.listen = { i: 0, done: {} }),
      n = D.items.length,
      i = Math.max(0, Math.min(n - 1, ui.liView != null ? ui.liView : st.i % n)),
      it = D.items[i];
    var L = ui.li || (ui.li = {}),
      r = L[i] || (L[i] = { plays: 0, ans: {} });
    var b =
      '<div class="seg" role="group" style="margin-bottom:10px"><button data-act="litab" data-v="real" aria-pressed="false">真人录音 · Real recordings</button><button data-act="litab" data-v="short" aria-pressed="true">短练习 · Short practice</button></div><div class="card"><div class="kicker">听力 · ' +
      esc(it.k) +
      ' · 第 ' +
      (i + 1) +
      ' 个，共 ' +
      n +
      ' 个' +
      (st.done[i] ? ' · ✓ 练过了' : '') +
      '</div>' +
      '<p style="margin:6px 0 8px">Short pieces read by the iPad’s voice, for quick extra practice. Read the questions first, then listen. You may listen twice.</p>' +
      '<div class="btns"><button class="btn" data-act="lisplay"' +
      (r.plays >= 2 ? ' disabled' : '') +
      '>🔊 ' +
      (r.plays ? '再听一次' : '听') +
      '</button><span class="small muted">' +
      r.plays +
      ' / 2</span></div></div>';
    it.q.forEach(function (q, k) {
      var a = r.ans[k];
      b +=
        '<div class="card"><p style="font-family:var(--f-zh);font-size:19px;margin:0 0 8px">' +
        (k + 1) +
        '. ' +
        esc(q[0]) +
        '</p><div class="btns" style="flex-wrap:wrap">' +
        q[1]
          .map(function (o, j) {
            var cls =
              a == null ? ' ghost' : j === q[2] ? ' gram-right ghost' : a === j ? ' gram-wrong ghost' : ' ghost';
            return (
              '<button class="btn small' +
              cls +
              '" data-act="lisans" data-v="' +
              k +
              '|' +
              j +
              '" style="font-family:var(--f-zh);font-size:17px">(' +
              (j + 1) +
              ') ' +
              esc(o) +
              '</button>'
            );
          })
          .join('') +
        '</div>' +
        (a != null
          ? '<p class="small" style="margin:6px 0 0">' +
            (a === q[2]
              ? '<span class="gram-ok">✓ 对了</span>'
              : '<span class="gram-no">不对。再听一次，想一想。</span>') +
            '</p>'
          : '') +
        '</div>';
    });
    var allAns = it.q.every(function (q, k) {
      return r.ans[k] != null;
    });
    if (allAns)
      b +=
        '<details class="card"><summary style="cursor:pointer;font-weight:800">看原文 · read what was said</summary><p style="font-family:var(--f-zh);font-size:18px;white-space:pre-line;margin:8px 0 0">' +
        esc(it.x) +
        '</p></details>';
    b +=
      '<div class="btns">' +
      (st.done[i]
        ? '<button class="btn ghost" data-act="lisdone" data-v="' + i + '">✓ 练过了</button>'
        : '<button class="btn" data-act="lisdone" data-v="' + i + '">练完了 · done</button>') +
      '</div>' +
      '<div class="nav" style="margin-top:10px"><button class="btn ghost small" data-act="lisgo" data-v="' +
      (i - 1) +
      '"' +
      (i ? '' : ' disabled') +
      '>‹ 上一个</button><span class="small muted">' +
      (i + 1) +
      ' / ' +
      n +
      '</span><button class="btn ghost small" data-act="lisgo" data-v="' +
      (i + 1) +
      '"' +
      (i < n - 1 ? '' : ' disabled') +
      '>下一个 ›</button></div>' +
      '<details class="card"><summary style="cursor:pointer;font-weight:800">For Mum</summary><p style="margin:8px 0 0">These pieces are written by Claude in the shapes the listening paper uses (announcements, conversations, phone messages, broadcasts). The iPad’s Chinese voice reads them, so it is one voice even in a conversation. The text stays hidden until she has answered.</p></details>';
    return { title: '听力', who: who, body: b };
  }
  // ---------- 读后想一想: PSLE-style comprehension questions after a Chinese story ----------
  // First, tell the story back (narration). Then one more question. Not every story has a lesson in it,
  // so "what does it teach us" is asked only of fables and idiom stories.
  var ZN = [
    '用自己的话，把这个故事讲一遍。',
    [
      '换个问法：故事开始的时候发生了什么？后来呢？最后呢？',
      '想一想：故事里有谁？在什么地方？',
      '可以这样开头：从前，……'
    ]
  ];
  var ZQ = [
    [
      '故事里的人做了什么？你觉得他（她）是一个怎样的人？从哪里看出来？',
      [
        '换个问法：你会用哪个词来说他（她）？',
        '想一想：他（她）做了什么事，让你这样想？',
        '可以这样开头：……是一个……的人，因为他（她）……'
      ]
    ],
    [
      '故事里哪个地方最让你吃惊，或者最有意思？为什么？',
      [
        '换个问法：读到哪里，你最想知道后来怎样了？',
        '想一想：那个地方发生了什么？',
        '可以这样开头：最让我吃惊的是……，因为……'
      ]
    ],
    [
      '如果你在故事里，你会怎么做？为什么？',
      [
        '换个问法：遇到同样的事，你会和他（她）做得一样吗？',
        '想一想：这样做会怎样？',
        '可以这样开头：如果我是……，我会……，因为……'
      ]
    ],
    [
      '故事里有没有一个新学的词语？它在哪一句里？是什么意思？',
      [
        '换个问法：有没有一个词，你以前没见过？',
        '想一想：这个词前后说了什么？',
        '可以这样开头：我新学的词语是“……”，意思是……'
      ]
    ],
    [
      '故事里哪一个画面你看得最清楚？把它说出来，也可以画下来。',
      ['换个问法：闭上眼睛，你看到了什么？', '想一想：那里有谁？是什么样子？在做什么？', '可以这样开头：我看到……']
    ]
  ];
  var ZM = [
    '这个故事告诉我们什么道理？',
    [
      '换个问法：读完这个故事，你明白了什么？',
      '想一想：故事的结局怎样？为什么会这样？',
      '可以这样开头：这个故事告诉我们，……'
    ]
  ];
  var PQ = [
    // for poems
    [
      '这首诗写了哪些景物？请用自己的话说一说。',
      [
        '换个问法：诗里有什么？天上、地上、水里各有什么？',
        '想一想：每一句写的是什么？',
        '可以这样开头：这首诗写了……，还写了……'
      ]
    ],
    [
      '读了这首诗，你的眼前出现了怎样的画面？',
      [
        '换个问法：如果把这首诗画成一幅画，画上有什么？',
        '想一想：有什么颜色？有什么声音？',
        '可以这样开头：我好像看到……，还听到……'
      ]
    ],
    [
      '诗人写这首诗的时候，心情怎样？你从哪一句看出来？',
      [
        '换个问法：诗人是高兴、难过，还是想念谁？',
        '想一想：哪一个词最能看出他的心情？',
        '可以这样开头：诗人的心情很……，因为诗里说“……”。'
      ]
    ],
    [
      '你最喜欢哪一句？为什么？',
      [
        '换个问法：哪一句读起来最美？',
        '想一想：这一句写了什么？为什么让你喜欢？',
        '可以这样开头：我最喜欢“……”这一句，因为……'
      ]
    ]
  ];
  function zhStoryQs(key, i) {
    var poem = /^(qjs|gs)/.test(key),
      moral = /^(zh|cy)/.test(key);
    var two = poem ? [PQ[i % PQ.length], PQ[(i + 2) % PQ.length]] : [ZN, moral && i % 2 ? ZM : ZQ[i % ZQ.length]];
    var h =
      '<div class="card"><div class="kicker">读后想一想' + srcTag('by Claude', 'Questions written by Claude, not the book’s own') + '</div><p class="small muted" style="margin:0 0 8px">' +
      (poem ? '先把诗读给自己听，再说一说。' : '先讲故事，再回答。') +
      ' Say it aloud, or write it in your book.</p>';
    two.forEach(function (q, k) {
      var kk = 'zq:' + key + ':' + i + ':' + k;
      h +=
        '<p style="font-family:var(--f-zh);font-size:19px;margin:8px 0 6px">' +
        esc(q[0]) +
        '</p>' +
        recBox(kk, '说一说') +
        heldHints(kk, q[1]);
    });
    return h + '</div>';
  }
