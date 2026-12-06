  // ---------- the year, in weeks ----------
  // Weeks come from lessons.js (_weeks) where written; elsewhere a chapter's lessons are grouped four to a week with a review day.
  // Terms are 10 weeks, like MOE's.
  function bkWeeks() {
    var b = bkSt(),
      W = [],
      LXw = bkLX()._weeks || {};
    bkBuild().forEach(function (c) {
      if (b.start && c.lv < b.start) return;
      var def = c.steps[0] && LXw[c.steps[0].id],
        groups = [];
      if (def)
        groups = def.map(function (w) {
          return { meta: w, days: w.days };
        });
      else
        for (var i = 0; i < c.lessons.length; i += 4) {
          var d = [];
          for (var j = i; j < Math.min(i + 4, c.lessons.length); j++) d.push(j);
          d.push('review');
          groups.push({ meta: { title: c.name + (c.lessons.length > 4 ? ', part ' + (i / 4 + 1) : '') }, days: d });
        }
      groups.forEach(function (g, k) {
        W.push({ n: W.length, ch: c, key: c.id + ':' + k, meta: g.meta, days: g.days });
      });
    });
    return W;
  }
  function bkDayDone(w, d) {
    var r = bkRec(w.ch.id);
    return d === 'review' ? !!(r.revw && r.revw[w.key]) : r.li > d;
  }
  function bkWeekNow() {
    var W = bkWeeks();
    for (var i = 0; i < W.length; i++) {
      var st = bkStatus(W[i].ch);
      if (st === 'known') continue;
      if (
        W[i].days.some(function (d) {
          return !bkDayDone(W[i], d);
        })
      )
        return W[i];
    }
    return null;
  }
  function bkWeekView() {
    var b = bkSt();
    if (!b.start) return bkStartPicker();
    var w = bkWeekNow(),
      all = bkBuild(),
      nDone = all.filter(bkDone).length;
    var h =
      '<div class="card"><div class="kicker">' +
      nDone +
      ' of ' +
      all.length +
      ' chapters done · P1 to P6</div><div class="rd-dots" aria-hidden="true">' +
      all
        .map(function (x) {
          var s2 = bkStatus(x);
          return '<i class="' + (s2 === 'known' || s2 === 'mastered' ? 'f' : s2 === 'new' ? '' : 'h') + '"></i>';
        })
        .join('') +
      '</div></div>';
    if (!w)
      return (
        h +
        '<div class="card"><p style="margin:0">Every week is done. Reviews and heuristics carry on.</p></div>' +
        bkTodayExtras()
      );
    var c = w.ch,
      M = w.meta || {};
    h +=
      '<div class="card"><div class="kicker">Term ' +
      (Math.floor(w.n / 10) + 1) +
      ' · Week ' +
      ((w.n % 10) + 1) +
      ' · ' +
      esc(nmYr(c.lv)) +
      '</div><h3 style="margin:2px 0 6px">' +
      esc(M.title || c.name) +
      '</h3>' +
      (M.overview ? '<p class="small" style="margin:0">' + esc(M.overview) + '</p>' : '') +
      '</div>';
    if (M.needs || M.prep || M.materials || M.mental) {
      var needs = (M.needs || [])
        .map(function (nm) {
          var cc = all.filter(function (x) {
            return x.name === nm;
          })[0];
          var s2 = cc ? bkStatus(cc) : '';
          return (
            '<li>' +
            (cc ? '<i class="bk-st ' + s2 + '"></i> ' : '') +
            esc(nm) +
            (cc ? ' <span class="small muted">· ' + esc(BK_LBL[s2]) + '</span>' : '') +
            '</li>'
          );
        })
        .join('');
      h +=
        '<details class="card bk-wk"><summary><b>For Mum: this week</b></summary>' +
        (needs
          ? '<p class="small" style="margin:8px 0 2px"><b>Big ideas needed first</b></p><ul class="bk-needs">' +
            needs +
            '</ul>'
          : '') +
        (M.prep
          ? '<p class="small" style="margin:8px 0 2px"><b>Prepare</b></p><ul class="small">' +
            M.prep
              .map(function (x) {
                return '<li>' + esc(x) + '</li>';
              })
              .join('') +
            '</ul>'
          : '') +
        (M.materials
          ? '<p class="small" style="margin:8px 0 2px"><b>Materials</b></p><p class="small" style="margin:0">' +
            esc(M.materials.join(' · ')) +
            '</p>'
          : '') +
        (M.mental
          ? '<p class="small" style="margin:8px 0 2px"><b>Mental maths for the week</b> (ask any time: car, lunch)</p><ul class="small">' +
            M.mental
              .map(function (x) {
                return '<li>' + esc(x[0]) + ' <span class="muted">(' + esc(x[1]) + ')</span></li>';
              })
              .join('') +
            '</ul>'
          : '') +
        '</details>';
    }
    var first = -1;
    w.days.forEach(function (d, i) {
      if (first < 0 && !bkDayDone(w, d)) first = i;
    });
    h +=
      '<div class="card"><ul class="list bk-chs">' +
      w.days
        .map(function (d, i) {
          var done = bkDayDone(w, d),
            now = i === first;
          if (d === 'review') {
            var body = now
              ? '<div class="bk-revbox"><p class="small" style="margin:6px 0">' +
                esc(
                  M.review ||
                    "Finish any day not done. Then a mixed review set from her record: what she got wrong this week, older chapters due for review, and this week's exercises. End with Math Jeopardy: give her an answer and she makes up a question and a story for it."
                ) +
                '</p><div class="btns"><button class="btn" data-act="bk-review" data-v="' +
                w.key +
                '">Start the review set</button></div></div>'
              : '';
            return (
              '<li style="display:block"><div class="bk-day' +
              (now ? ' now' : '') +
              '"><i class="bk-st ' +
              (done ? 'mastered' : now ? 'learning' : 'new') +
              '"></i><span><b>Day ' +
              (i + 1) +
              ': Review and catch-up</b><span class="small muted">' +
              (done ? 'Done' : now ? 'Today' : 'Not yet') +
              '</span></span></div>' +
              body +
              '</li>'
            );
          }
          var L = c.lessons[d];
          return (
            '<li><button class="bk-chbtn' +
            (now ? ' now' : '') +
            '" data-act="bk-lesson" data-v="' +
            c.id +
            '|' +
            L.key +
            '"><i class="bk-st ' +
            (done ? 'mastered' : now ? 'learning' : 'new') +
            '"></i><span><b>Day ' +
            (i + 1) +
            ': ' +
            esc(L.title) +
            '</b><span class="small muted">' +
            (done ? 'Done' : now ? 'Today' : 'Not yet') +
            (L.mum ? ' · Mum teaches' : '') +
            '</span></span><span class="bk-go">›</span></button></li>'
          );
        })
        .join('') +
      '</ul></div>';
    return h + bkTodayExtras();
  }
  function bkTodayExtras() {
    return (
      '<div class="card"><div class="kicker">Any time</div><div class="btns"><button class="btn ghost" data-act="mt-facts" data-v="mix">1-minute facts warm-up</button><button class="btn ghost" data-act="mt-view" data-v="facts">All facts rounds</button><button class="btn ghost" data-act="mt-view" data-v="heur">PSLE heuristics</button></div></div>' +
      '<p class="small muted" style="margin:0">A chapter is mastered when every lesson is read and she gets three right in a row, first try, without help. Anything she misses comes back until she gets it right twice; a mastered chapter comes back for review after 1, 3, 7, 14, 30 and 60 days.</p>'
    );
  }
  // Fraction strip diagrams. bars: how many whole strips; d: parts in each; shade: parts shaded (counted across strips);
  // sub: cut each part into this many (animated); group: colour the shaded parts in groups of this size (after any cutting).
  // cap: one caption per stage. Stages play in turn and repeat, so she can watch it more than once.
  var BK_COL = ['#2f6d8f', '#c8553d', '#4f8a4a', '#d39b2a', '#7a5ea8', '#3a9a9a'];
  // opacity animation: visible from stage 'from' to stage 'to' (inclusive) of 'stages', 3 s a stage
  function bkAnim(stages, from, to) {
    if (stages <= 1) return '';
    var a = from / stages,
      b = (to + 1) / stages,
      vals = [],
      kt = [];
    function add(t, v) {
      kt.push(t.toFixed(3));
      vals.push(v);
    }
    add(0, from === 0 ? 1 : 0);
    if (from > 0) {
      add(Math.max(0, a - 0.02), 0);
      add(a, 1);
    }
    if (b < 1) {
      add(b - 0.02, 1);
      add(b, 0);
    }
    add(1, b >= 1 ? 1 : 0);
    return (
      '<animate attributeName="opacity" dur="' +
      3 * stages +
      's" repeatCount="indefinite" calcMode="linear" keyTimes="' +
      kt.join(';') +
      '" values="' +
      vals.join(';') +
      '"/>'
    );
  }
  function bkTxt(x, y, s, o) {
    o = o || {};
    return (
      '<text x="' +
      x +
      '" y="' +
      y +
      '" text-anchor="' +
      (o.a || 'middle') +
      '" font-size="' +
      (o.fs || 14) +
      '" font-weight="' +
      (o.w || 700) +
      '" fill="' +
      (o.c || '#33414d') +
      '"' +
      (o.op != null ? ' opacity="' + o.op + '"' : '') +
      '>' +
      esc(s) +
      (o.an || '') +
      '</text>'
    );
  }
  // bar model: rows of equal units; the known part above, the value of one unit inside, the whole at the right
  function bkModel(f) {
    var cap = f.cap || [],
      S = Math.max(1, cap.length),
      named = f.rows.some(function (r) {
        return r.name;
      });
    var X = named ? 70 : 4,
      BW =
        f.total ||
        f.rows.some(function (r) {
          return r.whole;
        })
          ? 205
          : 250,
      bh = 30,
      rh = 26 + bh + 10,
      H = 6 + f.rows.length * rh + (cap.length ? 22 : 4),
      out = '',
      uw = 0;
    var maxN = Math.max.apply(
        null,
        f.rows.map(function (r) {
          return r.n * (r.scale || 1);
        })
      ),
      uw0 = BW / maxN;
    uw = uw0;
    f.rows.forEach(function (r, b) {
      var y = 6 + b * rh + 24,
        k = r.k || 0,
        uw = uw0 * (r.scale || 1);
      if (r.name) out += bkTxt(X - 8, y + 20, r.name, { a: 'end', fs: 13 });
      for (var i = 0; i < r.n; i++)
        out +=
          '<rect x="' +
          (X + i * uw) +
          '" y="' +
          y +
          '" width="' +
          uw +
          '" height="' +
          bh +
          '" fill="' +
          (i < k ? '#bcd3e2' : '#fff') +
          '" stroke="#33414d" stroke-width="1.5"/>';
      if (r.part && k) {
        var x1 = X + 2,
          x2 = X + k * uw - 2;
        out +=
          '<path d="M' + x1 + ' ' + (y - 4) + ' v-6 H' + x2 + ' v6" fill="none" stroke="#c8553d" stroke-width="1.6"/>';
        if (r.partEnd && S > 1)
          out +=
            bkTxt((x1 + x2) / 2, y - 14, r.part, { c: '#c8553d', fs: 13, an: bkAnim(S, 0, S - 2) }) +
            bkTxt((x1 + x2) / 2, y - 14, r.partEnd, { c: '#c8553d', fs: 13, op: 0, an: bkAnim(S, S - 1, S - 1) });
        else out += bkTxt((x1 + x2) / 2, y - 14, r.part, { c: '#c8553d', fs: 13 });
      }
      if (r.unit) {
        var us = r.unitStage == null ? Math.min(1, S - 1) : r.unitStage;
        for (var j = 0; j < (r.unitAll ? r.n : k || r.n); j++)
          out += bkTxt(X + j * uw + uw / 2, y + 20, r.unit, {
            fs: uw < 40 ? 11 : 13,
            op: S > 1 && us > 0 ? 0 : 1,
            an: bkAnim(S, us, S - 1)
          });
      }
      if (r.whole) {
        var ws = r.wholeStage == null ? S - 1 : r.wholeStage,
          wx = X + r.n * uw + 8;
        if (S > 1 && ws > 0)
          out += bkTxt(wx, y + 20, '?', { a: 'start', fs: 15, c: '#c8553d', an: bkAnim(S, 0, ws - 1) });
        out += bkTxt(wx, y + 20, r.whole, {
          a: 'start',
          fs: 13,
          c: '#c8553d',
          op: S > 1 && ws > 0 ? 0 : 1,
          an: bkAnim(S, ws, S - 1)
        });
      }
    });
    if (f.total) {
      var tx = X + maxN * uw0 + 10,
        y0 = 6 + 24,
        y1 = 6 + (f.rows.length - 1) * rh + 24 + bh;
      out +=
        '<path d="M' +
        tx +
        ' ' +
        y0 +
        ' h6 V' +
        y1 +
        ' h-6" fill="none" stroke="#c8553d" stroke-width="1.6"/>' +
        bkTxt(tx + 12, (y0 + y1) / 2 + 5, f.total, { a: 'start', fs: 13, c: '#c8553d' });
    }
    cap.forEach(function (c, i) {
      out += bkTxt(180, H - 6, c, { fs: 13, op: S > 1 ? (i === 0 ? 1 : 0) : 1, an: bkAnim(S, i, i) });
    });
    return (
      '<figure class="bk-fig"><svg viewBox="0 0 360 ' +
      H +
      '" role="img" aria-label="' +
      esc(cap.join('. ')) +
      '">' +
      out +
      '</svg>' +
      (f.note ? '<figcaption class="small muted">' + esc(f.note) + '</figcaption>' : '') +
      '</figure>'
    );
  }
  // a fraction of a fraction: columns shaded first, then the rows cut across them
  function bkGrid(f) {
    var cap = f.cap || [],
      S = Math.max(2, cap.length),
      W = 240,
      Ht = 160,
      X = 60,
      Y = 6,
      H = Y + Ht + 26,
      out = '',
      cw = W / f.cols,
      rh = Ht / f.rows;
    out +=
      '<rect x="' +
      X +
      '" y="' +
      Y +
      '" width="' +
      W +
      '" height="' +
      Ht +
      '" fill="#fff" stroke="#33414d" stroke-width="1.5"/>';
    out += '<rect x="' + X + '" y="' + Y + '" width="' + cw * f.cs + '" height="' + Ht + '" fill="#bcd3e2"/>';
    for (var i = 1; i < f.cols; i++)
      out +=
        '<line x1="' +
        (X + i * cw) +
        '" y1="' +
        Y +
        '" x2="' +
        (X + i * cw) +
        '" y2="' +
        (Y + Ht) +
        '" stroke="#33414d" stroke-width="1.5"/>';
    var g =
      '<rect x="' +
      X +
      '" y="' +
      Y +
      '" width="' +
      cw * f.cs +
      '" height="' +
      rh * f.rs +
      '" fill="#c8553d" fill-opacity=".45"/>';
    for (var j = 1; j < f.rows; j++)
      g +=
        '<line x1="' +
        X +
        '" y1="' +
        (Y + j * rh) +
        '" x2="' +
        (X + W) +
        '" y2="' +
        (Y + j * rh) +
        '" stroke="#33414d" stroke-width="1.2" stroke-dasharray="4 3"/>';
    out += '<g opacity="0">' + g + bkAnim(S, 1, S - 1) + '</g>';
    out +=
      '<rect x="' +
      X +
      '" y="' +
      Y +
      '" width="' +
      W +
      '" height="' +
      Ht +
      '" fill="none" stroke="#33414d" stroke-width="1.5"/>';
    cap.forEach(function (c, i) {
      out += bkTxt(180, H - 6, c, { fs: 13, op: i === 0 ? 1 : 0, an: bkAnim(S, i, i) });
    });
    return (
      '<figure class="bk-fig"><svg viewBox="0 0 360 ' +
      H +
      '" role="img" aria-label="' +
      esc(cap.join('. ')) +
      '">' +
      out +
      '</svg>' +
      (f.note ? '<figcaption class="small muted">' + esc(f.note) + '</figcaption>' : '') +
      '</figure>'
    );
  }
  function bkFig(f) {
    if (f.fig === 'model') return bkModel(f);
    if (f.fig === 'grid') return bkGrid(f);
    if (f.rows) {
      // static: one strip per row, [parts, shaded]
      var Wr = 320,
        bhr = 30,
        gr = 10,
        o2 = '',
        Hr = 6 + f.rows.length * (bhr + gr) + 22;
      f.rows.forEach(function (rw, b) {
        var y = 6 + b * (bhr + gr),
          pw = Wr / rw[0];
        for (var i = 0; i < rw[0]; i++)
          o2 +=
            '<rect x="' +
            i * pw +
            '" y="' +
            y +
            '" width="' +
            pw +
            '" height="' +
            bhr +
            '" fill="' +
            (i < rw[1] ? BK_COL[b % BK_COL.length] : '#fff') +
            '" fill-opacity="' +
            (i < rw[1] ? '.55' : '1') +
            '" stroke="#33414d" stroke-width="1.5"/>';
        o2 +=
          '<text x="' +
          (rw[1] * pw + 8) +
          '" y="' +
          (y + 20) +
          '" font-size="14" font-weight="700" fill="#33414d">' +
          rw[1] +
          '/' +
          rw[0] +
          '</text>';
      });
      (f.cap || []).slice(0, 1).forEach(function (c) {
        o2 +=
          '<text x="' +
          Wr / 2 +
          '" y="' +
          (Hr - 6) +
          '" text-anchor="middle" font-size="14" font-weight="700" fill="#33414d">' +
          esc(c) +
          '</text>';
      });
      return (
        '<figure class="bk-fig"><svg viewBox="-2 0 ' +
        (Wr + 4) +
        ' ' +
        Hr +
        '" role="img" aria-label="' +
        esc((f.cap || []).join('. ')) +
        '">' +
        o2 +
        '</svg></figure>'
      );
    }
    var bars = f.bars || 1,
      d = f.d,
      sub = f.sub || 1,
      W = 320,
      bh = 34,
      gap = 12,
      top = 6,
      H = top + bars * (bh + gap) + 24;
    var stages = 1 + (sub > 1 ? 1 : 0) + (f.group ? 1 : 0),
      T = 3 * stages,
      out = '';
    function anim(from, to) {
      // visible from stage 'from' to stage 'to' (inclusive), 0-based
      if (stages === 1) return '';
      var a = from / stages,
        b = (to + 1) / stages,
        vals = [],
        kt = [];
      function add(t, v) {
        kt.push(t.toFixed(3));
        vals.push(v);
      }
      add(0, from === 0 ? 1 : 0);
      if (from > 0) {
        add(Math.max(0, a - 0.02), 0);
        add(a, 1);
      }
      if (b < 1) {
        add(b - 0.02, 1);
        add(b, 0);
      }
      add(1, b >= 1 ? 1 : 0);
      return (
        '<animate attributeName="opacity" dur="' +
        T +
        's" repeatCount="indefinite" calcMode="linear" keyTimes="' +
        kt.join(';') +
        '" values="' +
        vals.join(';') +
        '"/>'
      );
    }
    var sStage = sub > 1 ? 1 : -1,
      gStage = f.group ? stages - 1 : -1,
      n = 0,
      fine = d * sub;
    for (var b = 0; b < bars; b++) {
      var y = top + b * (bh + gap),
        pw = W / d;
      for (var i = 0; i < d; i++) {
        var sh = n < f.shade;
        n++;
        out +=
          '<rect x="' +
          i * pw +
          '" y="' +
          y +
          '" width="' +
          pw +
          '" height="' +
          bh +
          '" fill="' +
          (sh ? '#bcd3e2' : '#fff') +
          '" stroke="#33414d" stroke-width="1.5"/>';
      }
      if (sub > 1)
        for (var j = 1; j < fine; j++)
          if (j % sub)
            out +=
              '<line x1="' +
              (j * W) / fine +
              '" y1="' +
              y +
              '" x2="' +
              (j * W) / fine +
              '" y2="' +
              (y + bh) +
              '" stroke="#33414d" stroke-width="1" stroke-dasharray="3 2" opacity="' +
              (stages > 1 ? 0 : 1) +
              '">' +
              anim(sStage, stages - 1) +
              '</line>';
      if (f.group) {
        var cw = W / fine,
          k = b * fine,
          shadedFine = f.shade * sub,
          g = '';
        for (var q = 0; q < fine; q++) {
          var idx = k + q;
          if (idx < shadedFine)
            g +=
              '<rect x="' +
              (q * cw + 1) +
              '" y="' +
              (y + 1) +
              '" width="' +
              (cw - 2) +
              '" height="' +
              (bh - 2) +
              '" fill="' +
              BK_COL[Math.floor(idx / f.group) % BK_COL.length] +
              '" opacity=".85"/>';
        }
        out += '<g opacity="' + (stages > 1 ? 0 : 1) + '">' + g + anim(gStage, gStage) + '</g>';
      }
    }
    (f.cap || []).forEach(function (c, i) {
      out +=
        '<text x="' +
        W / 2 +
        '" y="' +
        (H - 6) +
        '" text-anchor="middle" font-size="14" font-weight="700" fill="#33414d" opacity="' +
        (stages > 1 ? (i === 0 ? 1 : 0) : 1) +
        '">' +
        esc(c) +
        anim(i, i) +
        '</text>';
    });
    return (
      '<figure class="bk-fig"><svg viewBox="-2 0 ' +
      (W + 4) +
      ' ' +
      H +
      '" role="img" aria-label="' +
      esc((f.cap || []).join('. ')) +
      '">' +
      out +
      '</svg>' +
      (f.note ? '<figcaption class="small muted">' + esc(f.note) + '</figcaption>' : '') +
      '</figure>'
    );
  }
  function bkBlock(x) {
    if (x && x.fig) return bkFig(x);
    if (typeof x === 'string') return '<p>' + esc(x) + '</p>';
    if (x.do) return '<div class="bk-do"><b>Do this</b><p>' + esc(x.do) + '</p></div>';
    if (x.ex)
      return (
        '<div class="bk-ex"><b>' +
        esc(x.title || 'Worked example') +
        '</b>' +
        x.ex
          .map(function (l) {
            return '<div>' + esc(l) + '</div>';
          })
          .join('') +
        '</div>'
      );
    if (x.rule) return '<div class="bk-rule">' + esc(x.rule) + '</div>';
    if (x.story)
      return (
        '<div class="bk-story">' +
        x.story
          .map(function (l) {
            return '<p>' + esc(l) + '</p>';
          })
          .join('') +
        '</div>'
      );
    if (x.open)
      return (
        '<div class="bk-open"><b>Remember</b>' +
        x.open
          .map(function (l) {
            return '<p>' + esc(l) + '</p>';
          })
          .join('') +
        '</div>'
      );
    if (x.ray)
      return (
        '<div class="bk-ray">' +
        x.ray
          .map(function (l) {
            return '<p>' + esc(l) + '</p>';
          })
          .join('') +
        '</div>'
      );
    if (x.mind) return '<div class="bk-mind"><b>Picture it</b><p>' + esc(x.mind) + '</p></div>';
    if (x.break) return '<div class="bk-break"><b>Break</b><p>' + esc(x.break) + '</p></div>';
    if (x.game) return '<div class="bk-game"><b>Math Jeopardy</b><p>' + esc(x.game) + '</p></div>';
    if (x.make) return '<div class="bk-game"><b>Your turn</b><p>' + esc(x.make) + '</p></div>';
    if (x.notebook) return '<div class="bk-note"><b>In your notebook</b><p>' + esc(x.notebook) + '</p></div>';
    if (x.ask)
      return (
        '<div class="bk-ask"><b>Think</b> ' +
        esc(x.ask) +
        (x.then
          ? '<details><summary>When you have an answer, open this</summary><p>' + esc(x.then) + '</p></details>'
          : '') +
        '</div>'
      );
    return '';
  }
  function bkSlateCard(s, open) {
    if (!s.book) return '';
    var show = ui.mt.slateAns === s.id;
    return (
      '<details class="card bk-slate"' +
      (open ? ' open' : '') +
      '><summary><b>On your slate</b> <span class="small muted">· ' +
      esc(s.book.ref) +
      '</span></summary><ol class="nm-sums">' +
      s.book.items
        .map(function (x) {
          return (
            '<li>' +
            esc(x[0]) +
            (x[1] !== '' ? ' <b class="nm-ans' + (show ? '' : ' nm-hide') + '">' + esc(String(x[1])) + '</b>' : '') +
            '</li>'
          );
        })
        .join('') +
      '</ol>' +
      '<div class="btns"><button class="btn ghost small" data-act="bk-slateans" data-v="' +
      s.id +
      '">' +
      (show ? 'Hide answers' : 'Show answers (for Mum)') +
      '</button></div></details>'
    );
  }
  function bkLessonView() {
    var p = ui.mt.lesson,
      c = bkChap(p.ch),
      L = c.lessons.filter(function (l) {
        return l.key === p.key;
      })[0],
      s = bkStep(L.step),
      k = c.lessons.indexOf(L);
    var h =
      '<div class="mt-top"><button class="btn ghost small" data-act="bk-close">‹ Back</button></div>' +
      '<div class="bk-page"><div class="kicker">' +
      esc(nmYr(c.lv)) +
      ' · ' +
      esc(c.name) +
      ' · lesson ' +
      (k + 1) +
      ' of ' +
      c.lessons.length +
      '</div><h2 class="bk-title">' +
      esc(L.title) +
      '</h2>';
    if (L.mum) {
      h +=
        '<p class="small muted">This lesson is written for Mum to teach. Read it together.</p><p><b>You need:</b> ' +
        esc(s.objects || '') +
        '</p><ul class="nm-how">' +
        (s.how || [])
          .map(function (x) {
            return '<li>' + esc(x) + '</li>';
          })
          .join('') +
        '</ul>';
    } else {
      if (L.need) h += '<p class="small"><b>You need:</b> ' + esc(L.need) + '</p>';
      h += (L.read || []).map(bkBlock).join('');
      if (L.src) h += '<p class="small muted">For Mum: from ' + esc(L.src) + '</p>';
    }
    if (L.extra && L.extra.length)
      h +=
        '<div class="bk-extra"><b>If you have time</b>' +
        L.extra
          .map(function (e) {
            return '<p>' + esc(e) + '</p>';
          })
          .join('') +
        '</div>';
    h += '</div>' + bkSlateCard(s, false);
    h +=
      '<div class="card"><p style="margin:0 0 8px"><b>Now try it.</b> ' +
      (L.try && L.try.length ? L.try.length + ' questions on this lesson.' : 'Three questions on this chapter.') +
      ' Then tell Mum what you learnt.</p><div class="btns"><button class="btn" data-act="bk-try">Try it</button>' +
      ((bkDay().lesson || []).indexOf(L.key) < 0
        ? '<button class="btn ghost small" data-act="bk-read">Mark read without trying</button>'
        : '') +
      '</div></div>' +
      '<div class="card"><p style="margin:0 0 8px"><b>Working on your own?</b> Extra questions on everything taught so far in this chapter, checked as you go.</p><div class="btns"><button class="btn ghost" data-act="bk-extra" data-v="' +
      c.id +
      '|' +
      k +
      '">Extra practice on my own</button></div></div>';
    return h;
  }
  function bkBookView() {
    var b = bkSt();
    var h = '';
    if (!b.start) h += bkStartPicker();
    var lv = 0;
    bkBuild().forEach(function (c) {
      if (c.lv !== lv) {
        if (lv) h += '</ul></div>';
        lv = c.lv;
        var cs = bkBuild().filter(function (x) {
          return x.lv === lv;
        });
        h +=
          '<div class="card"><div class="bk-lvhead"><h3 style="margin:0">' +
          esc(nmYr(lv)) +
          '</h3><span class="small muted">' +
          cs.filter(bkDone).length +
          ' of ' +
          cs.length +
          ' done</span>' +
          (lv >= 3
            ? '<button class="btn ghost small" data-act="mt-place" data-v="' + lv + '">Placement check</button>'
            : '') +
          '</div><ul class="list bk-chs">';
      }
      var st = bkStatus(c),
        r = b.ch[c.id],
        acc = r ? bkAcc(r.h.slice(-10)) : null,
        info = nmScopeInfo(MT_WHO, NX.scope[c.i]);
      h +=
        '<li><button class="bk-chbtn" data-act="bk-ch" data-v="' +
        c.id +
        '"><i class="bk-st ' +
        st +
        '"></i><span><b>' +
        esc(c.name) +
        '</b><span class="small muted">' +
        esc(BK_LBL[st]) +
        (acc != null ? ' · ' + acc + '% right lately' : '') +
        ' · ' +
        esc(info.label) +
        '</span></span><span class="bk-go">›</span></button></li>';
    });
    if (lv) h += '</ul></div>';
    return (
      h +
      '<div class="btns"><button class="btn ghost small" data-act="mt-view" data-v="scope">MOE and CM coverage</button></div>'
    );
  }
  function bkChapterView() {
    var c = bkChap(ui.mt.ch),
      r = bkRec(c.id),
      st = bkStatus(c),
      b = bkSt();
    var mine = b.q
      .filter(function (x) {
        return x.ch === c.id && x.k !== 'lesson';
      })
      .slice(-12)
      .reverse();
    var h =
      '<div class="mt-top"><button class="btn ghost small" data-act="bk-chclose">‹ Book</button></div><div class="card"><div class="kicker">' +
      esc(nmYr(c.lv)) +
      ' · ' +
      esc(c.strand) +
      '</div><h3>' +
      esc(c.name) +
      '</h3>' +
      '<p class="small" style="margin:0"><i class="bk-st ' +
      st +
      '"></i> ' +
      esc(BK_LBL[st]) +
      (r.h.length ? ' · ' + bkAcc(r.h.slice(-10)) + '% right in the last ' + Math.min(10, r.h.length) : '') +
      (r.m && r.due ? ' · next review ' + esc(fmtDate(r.due)) : '') +
      '</p></div>';
    h +=
      '<div class="card"><div class="kicker">Lessons</div><ul class="list bk-chs">' +
      c.lessons
        .map(function (L, k) {
          return (
            '<li><button class="bk-chbtn" data-act="bk-lesson" data-v="' +
            c.id +
            '|' +
            L.key +
            '"><i class="bk-st ' +
            (k < r.li ? 'mastered' : k === r.li ? 'learning' : 'new') +
            '"></i><span><b>' +
            (k + 1) +
            '. ' +
            esc(L.title) +
            '</b><span class="small muted">' +
            (k < r.li ? 'Read' : k === r.li ? 'Next' : 'Not yet') +
            (L.mum ? ' · Mum teaches' : '') +
            '</span></span><span class="bk-go">›</span></button></li>'
          );
        })
        .join('') +
      '</ul>' +
      '<div class="btns"><button class="btn" data-act="bk-chprac" data-v="' +
      c.id +
      '">Practise this chapter</button></div></div>';
    c.steps.forEach(function (s) {
      h += bkSlateCard(s, false);
    });
    var mq = b.mq.filter(function (x) {
      return x.ch === c.id;
    });
    if (mq.length)
      h +=
        '<div class="card"><div class="kicker">To try again</div><ul class="list">' +
        mq
          .map(function (x) {
            return (
              '<li style="display:block">' +
              esc(x.q) +
              ' <span class="small muted">· right ' +
              (2 - x.need) +
              ' of 2</span></li>'
            );
          })
          .join('') +
        '</ul></div>';
    if (mine.length)
      h +=
        '<div class="card"><div class="kicker">Latest answers</div><ul class="list bk-ans">' +
        mine.map(bkAnsLi).join('') +
        '</ul></div>';
    h +=
      '<div class="card"><div class="kicker">For Mum</div><div class="btns">' +
      (st === 'known'
        ? '<button class="btn ghost small" data-act="bk-known" data-v="' + c.id + ':0">Not known: teach it</button>'
        : '<button class="btn ghost small" data-act="bk-known" data-v="' +
          c.id +
          ':1">She already knows this</button>') +
      '</div></div>';
    return h;
  }
  function bkAnsLi(x) {
    return (
      '<li style="display:block"><span class="bk-mk ' +
      (x.ok ? 'ok' : 'no') +
      '">' +
      (x.ok ? '✓' : '✗') +
      '</span> ' +
      esc(x.q) +
      '<div class="small muted">' +
      (x.typed && x.typed !== 'self'
        ? 'She answered ' + esc(x.typed) + ' · '
        : x.typed === 'self'
          ? 'Marked on paper · '
          : '') +
      'answer ' +
      esc(x.a) +
      (x.help ? ' · with help' : '') +
      (x.rv ? ' · review' : '') +
      '</div></li>'
    );
  }
  // Record: one line a day; open a day to see the lessons and every answer.
  function bkRecordView() {
    var b = bkSt(),
      m = mtState(),
      days = {};
    b.q.forEach(function (x) {
      (days[x.d] = days[x.d] || { q: [], l: [] })[x.k === 'lesson' ? 'l' : 'q'].push(x);
    });
    Object.keys(m.log).forEach(function (t) {
      var e = m.log[t];
      if (e.k === 'facts') (days[e.d] = days[e.d] || { q: [], l: [] }).f = (days[e.d].f || []).concat([e]);
    });
    var ds = Object.keys(days).sort().reverse();
    if (!ds.length)
      return (
        '<div class="card"><p class="muted" style="margin:0">Each day she works will be listed here: lessons read, every question with her answer, and facts rounds.</p></div>' +
        mtRecordView()
      );
    var open = ui.mt.day;
    return (
      '<div class="card"><ul class="list bk-days">' +
      ds
        .slice(0, 120)
        .map(function (d) {
          var D = days[d],
            ok = D.q.filter(function (x) {
              return x.ok;
            }).length;
          var line =
            '<button class="bk-chbtn" data-act="bk-day" data-v="' +
            d +
            '"><span><b>' +
            esc(fmtDate(d)) +
            '</b><span class="small muted">' +
            (D.l.length ? D.l.length + ' lesson' + (D.l.length > 1 ? 's' : '') + ' · ' : '') +
            (D.q.length ? ok + '/' + D.q.length + ' right first time' : 'no questions') +
            (D.f
              ? ' · facts ' +
                D.f
                  .map(function (e) {
                    return e.score;
                  })
                  .join(', ')
              : '') +
            '</span></span><span class="bk-go">' +
            (open === d ? '⌄' : '›') +
            '</span></button>';
          if (open !== d) return '<li>' + line + '</li>';
          return (
            '<li style="display:block">' +
            line +
            (D.l.length
              ? '<p class="small" style="margin:6px 0">Read: ' +
                D.l
                  .map(function (x) {
                    return esc(x.q);
                  })
                  .join('; ') +
                '</p>'
              : '') +
            '<ul class="list bk-ans">' +
            D.q.map(bkAnsLi).join('') +
            '</ul></li>'
          );
        })
        .join('') +
      '</ul></div>' +
      mtRecordView()
    );
  }
  // Report: a summary for a period, and the trouble spots to look at.
  function bkReportView() {
    var b = bkSt(),
      per = ui.mt.per || 7,
      from = bkAddDays(-(per - 1)),
      t = today();
    var Q = b.q.filter(function (x) {
        return x.d >= from && x.d <= t;
      }),
      qs = Q.filter(function (x) {
        return x.k !== 'lesson';
      }),
      ls = Q.filter(function (x) {
        return x.k === 'lesson';
      });
    var days = {};
    Q.forEach(function (x) {
      days[x.d] = 1;
    });
    var right = qs.filter(function (x) {
        return x.ok;
      }).length,
      help = qs.filter(function (x) {
        return x.help;
      }).length;
    var byStr = {};
    qs.forEach(function (x) {
      var c = bkChap(x.ch);
      var k = c ? c.strand : x.k === 'h' ? 'Heuristics' : 'Other';
      var o = byStr[k] || (byStr[k] = [0, 0]);
      o[0] += x.ok;
      o[1]++;
    });
    var byCh = {};
    qs.forEach(function (x) {
      if (!x.ch) return;
      var o = byCh[x.ch] || (byCh[x.ch] = [0, 0]);
      o[0] += x.ok;
      o[1]++;
    });
    var mastered = bkBuild().filter(function (c) {
      var r = b.ch[c.id];
      return r && r.mdate && r.mdate >= from;
    });
    var trouble = Object.keys(byCh)
      .filter(function (id) {
        return byCh[id][1] >= 5 && byCh[id][0] / byCh[id][1] < 0.7;
      })
      .map(bkChap);
    var slipping = bkBuild().filter(function (c) {
      return bkStatus(c) === 'slipping';
    });
    var m = mtState(),
      facts = Object.keys(m.log)
        .map(function (k) {
          return m.log[k];
        })
        .filter(function (e) {
          return e.k === 'facts' && e.d >= from;
        });
    var h =
      '<div class="seg" role="group" aria-label="Period">' +
      [
        [7, 'This week'],
        [28, '4 weeks'],
        [91, 'Term (13 weeks)']
      ]
        .map(function (o) {
          return (
            '<button data-act="bk-per" data-v="' +
            o[0] +
            '" aria-pressed="' +
            (per === o[0]) +
            '">' +
            o[1] +
            '</button>'
          );
        })
        .join('') +
      '</div>';
    h +=
      '<div class="card"><div class="kicker">' +
      esc(mtWhoName()) +
      ' · ' +
      esc(fmtDate(from)) +
      ' to ' +
      esc(fmtDate(t)) +
      '</div><div class="bk-stats">' +
      [
        [Object.keys(days).length, 'days worked'],
        [ls.length, 'lessons read'],
        [qs.length, 'questions'],
        [qs.length ? Math.round((100 * right) / qs.length) + '%' : '–', 'right first time'],
        [mastered.length, 'chapters mastered']
      ]
        .map(function (x) {
          return '<div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>';
        })
        .join('') +
      '</div>' +
      (help
        ? '<p class="small muted" style="margin:6px 0 0">She used "Help me think it through" on ' +
          help +
          ' question' +
          (help > 1 ? 's' : '') +
          '.</p>'
        : '') +
      '</div>';
    var flags = [];
    trouble.forEach(function (c) {
      flags.push(
        '<b>' +
          esc(c.name) +
          '</b>: ' +
          Math.round((100 * byCh[c.id][0]) / byCh[c.id][1]) +
          '% right over ' +
          byCh[c.id][1] +
          ' questions. Go back over the lesson with her.'
      );
    });
    slipping.forEach(function (c) {
      flags.push('<b>' + esc(c.name) + '</b> was mastered but slipped on review. It is back in her practice.');
    });
    if (b.mq.length >= 5)
      flags.push(b.mq.length + ' questions are waiting to be got right twice. Look under each chapter for which.');
    if (!Object.keys(days).length) flags.push('No maths was done in this period.');
    h +=
      '<div class="card"><div class="kicker">To look at</div>' +
      (flags.length
        ? '<ul class="bk-flags">' +
          flags
            .map(function (f) {
              return '<li>' + f + '</li>';
            })
            .join('') +
          '</ul>'
        : '<p class="small" style="margin:0">Nothing worrying: no chapter under 70%, nothing slipping.</p>') +
      '</div>';
    var ks = Object.keys(byStr);
    if (ks.length)
      h +=
        '<div class="card"><div class="kicker">Right first time, by strand</div>' +
        ks
          .map(function (k) {
            var p = Math.round((100 * byStr[k][0]) / byStr[k][1]);
            return (
              '<div class="bk-bar"><span>' +
              esc(k) +
              '</span><i><b style="width:' +
              p +
              '%" class="' +
              (p < 70 ? 'lo' : '') +
              '"></b></i><em>' +
              p +
              '% · ' +
              byStr[k][1] +
              '</em></div>'
            );
          })
          .join('') +
        '</div>';
    if (mastered.length)
      h +=
        '<div class="card"><div class="kicker">Mastered</div><p class="small" style="margin:0">' +
        mastered
          .map(function (c) {
            return esc(c.name);
          })
          .join('; ') +
        '</p></div>';
    if (facts.length)
      h +=
        '<div class="card"><div class="kicker">Facts rounds</div><p class="small" style="margin:0">' +
        facts.length +
        ' rounds; best ' +
        Math.max.apply(
          null,
          facts.map(function (e) {
            return e.score;
          })
        ) +
        ' in a minute.</p></div>';
    var all = bkBuild(),
      done = all.filter(bkDone).length,
      cnow = bkCurrent();
    h +=
      '<div class="card"><div class="kicker">Through the book</div><div class="bk-bar"><span>P1–P6</span><i><b style="width:' +
      Math.round((100 * done) / all.length) +
      '%"></b></i><em>' +
      done +
      ' of ' +
      all.length +
      '</em></div>' +
      (cnow
        ? '<p class="small" style="margin:6px 0 0">Working on ' + esc(nmYr(cnow.lv)) + ' · ' + esc(cnow.name) + '.</p>'
        : '') +
      '</div>';
    return h;
  }
  function bkAct(act, v) {
    var b = bkSt();
    switch (act) {
      case 'bk-start':
        b.start = +v;
        save();
        refreshSheet(true);
        break;
      case 'bk-recap':
        mtStartSet('recap', bkRecapItems(), 'Recap');
        refreshSheet(true);
        break;
      case 'bk-prac':
        var it = bkPracticeItems();
        if (!it.length) {
          toast('Nothing to practise yet');
          break;
        }
        mtStartSet('today', it, 'Practice');
        refreshSheet(true);
        break;
      case 'bk-extra':
        var ev = v.split('|'),
          ce = bkChap(ev[0]);
        mtStartSet('chapter', bkItems(ce, 8, ev[1] != null ? +ev[1] : null), 'Extra practice');
        ui.mt.lesson = null;
        refreshSheet(true);
        break;
      case 'bk-review':
        var wk = bkWeeks().filter(function (x) {
            return x.key === v;
          })[0],
          ri = [];
        b.mq.slice(0, 3).forEach(function (x, k) {
          var it = x.Q
            ? { kind: 'x', id: x.id, ch: x.ch, Q: x.Q, mq: k }
            : x.kind === 't' && mtTopic(x.id)
              ? mtMake('t', x.id)
              : null;
          if (it) {
            it.ch = x.ch;
            it.mq = k;
            ri.push(it);
          }
        });
        bkDue()
          .slice(0, 2)
          .forEach(function (rc) {
            var it = bkItems(rc, 1)[0];
            if (it) {
              it.review = true;
              ri.push(it);
            }
          });
        ri = ri.concat(bkItems(wk.ch, Math.max(4, 10 - ri.length)));
        mtStartSet('review', ri, 'Review');
        ui.mt.run.revKey = v;
        refreshSheet(true);
        break;
      case 'bk-chprac':
        var c0 = bkChap(v);
        mtStartSet('chapter', bkItems(c0, 5), c0.name);
        refreshSheet(true);
        break;
      case 'bk-lesson':
        var pv = String(v).split('|');
        ui.mt.lesson = { ch: pv[0], key: pv[1] };
        refreshSheet(true);
        break;
      case 'bk-close':
        ui.mt.lesson = null;
        refreshSheet(true);
        break;
      case 'bk-read':
        var c1 = bkChap(ui.mt.lesson.ch);
        bkMarkRead(
          c1,
          c1.lessons.filter(function (l) {
            return l.key === ui.mt.lesson.key;
          })[0]
        );
        ui.mt.lesson = null;
        save();
        refreshSheet(true);
        break;
      case 'bk-try':
        var c2 = bkChap(ui.mt.lesson.ch),
          L = c2.lessons.filter(function (l) {
            return l.key === ui.mt.lesson.key;
          })[0];
        var stp = bkStep(L.step),
          own =
            L.try && L.try.length
              ? L.try
              : stp.sums
                ? NX.sumsFor(stp).concat(NX.sumsFor(stp)).slice(0, 3)
                : stp.book
                  ? stp.book.items
                      .filter(function (x) {
                        return x[1] !== '';
                      })
                      .slice(0, 3)
                  : [];
        var items = own.length
          ? own.map(function (p) {
              return { kind: 'x', id: 'try:' + L.key + ':' + p[0], ch: c2.id, Q: bkQ(p) };
            })
          : bkItems(c2, 3);
        mtStartSet('lesson', items, L.title);
        ui.mt.run.lessonRef = { ch: c2.id, key: L.key };
        ui.mt.run.tell = L.tell;
        ui.mt.lesson = null;
        refreshSheet(true);
        break;
      case 'bk-ch':
        ui.mt.ch = v;
        refreshSheet(true);
        break;
      case 'bk-chclose':
        ui.mt.ch = null;
        refreshSheet(true);
        break;
      case 'bk-known':
        var kv = String(v).split(':');
        var rk = bkRec(kv[0]);
        rk.known = kv[1] === '1';
        if (!rk.known && b.start && bkChap(kv[0]).lv < b.start) rk.li = rk.li || 0;
        save();
        refreshSheet();
        break;
      case 'bk-slateans':
        ui.mt.slateAns = ui.mt.slateAns === v ? '' : v;
        refreshSheet();
        break;
      case 'bk-day':
        ui.mt.day = ui.mt.day === v ? '' : v;
        refreshSheet();
        break;
      case 'bk-per':
        ui.mt.per = +v;
        refreshSheet();
        break;
      case 'bk-reveal':
        if (ui.mt.run) {
          ui.mt.run.revealed = true;
          refreshSheet();
        }
        break;
      case 'bk-self':
        if (ui.mt.run && !ui.mt.run.fb) {
          ui.mt.run.lastTyped = 'self';
          mtFinish(v === '1');
        }
        break;
    }
  }

  var BK_MODE = false;
  function mtSheet(tickId, who, book) {
    MT_WHO = who || 'emma';
    MT_TICK = book ? '' : tickId || 'e_mathtr';
    ui.mt = ui.mt || {};
    if (ui.mtMode !== !!book) {
      ui.mt = {};
      ui.mtMode = !!book;
    }
    BK_MODE = !!book;
    var v = ui.mt.view || 'today';
    var body;
    var wide = false;
    if (ui.mt.run) {
      var main = mtRunView();
      var R0 = ui.mt.run;
      var board = ui.mt.inkOpen && R0 && R0.kind !== 'facts' && !(R0.items && R0.i >= R0.items.length);
      if (board) {
        mtInkHTML();
        body =
          '<div class="mt-split"><div class="rd-stage mt-left">' +
          main +
          '</div><div class="mt-right">' +
          mtBoardHTML() +
          '</div></div>';
        wide = true;
        setTimeout(mtInkInit, 0);
      } else body = '<div class="rd-stage">' + main + '</div>';
    } else if (!BK_MODE)
      body =
        mtTabs(v) +
        (v === 'facts'
          ? mtFactsView()
          : v === 'topics'
            ? mtTopicsView()
            : v === 'heur'
              ? mtHeurView()
              : v === 'record'
                ? mtRecordView()
                : v === 'scope'
                  ? nmScopeView(MT_WHO)
                  : mtTodayView());
    else if (ui.mt.lesson) body = mtTabs('today') + bkLessonView();
    else
      body =
        mtTabs(v === 'facts' || v === 'heur' ? 'today' : v) +
        (v === 'facts'
          ? mtFactsView()
          : v === 'topics'
            ? mtTopicsView()
            : v === 'heur'
              ? mtHeurView()
              : v === 'record'
                ? bkRecordView()
                : v === 'report'
                  ? bkReportView()
                  : v === 'book'
                    ? ui.mt.ch
                      ? bkChapterView()
                      : bkBookView()
                    : v === 'scope'
                      ? '<div class="btns"><button class="btn ghost small" data-act="mt-view" data-v="book">‹ Book</button></div>' +
                        nmScopeView(MT_WHO)
                      : bkWeekView());
    return { title: BK_MODE ? 'Maths book (trial)' : 'Maths', who: MT_WHO, body: body, wide: wide };
  }
  window.__mtAns = function () {
    var R = ui.mt && ui.mt.run;
    if (!R || !R.items) return '';
    var Q = R.items[R.i].Q;
    if (R.phase === 'guide') {
      var st = mtAsks(Q)[R.gi];
      return st.show;
    }
    return Q.ratio ? Q.ratio.join(':') : Q.choices || Q.time ? Q.a : Q.show;
  };
  // A question is right for mastery only if she got it first time without help.
  function mtFinish(ok) {
    var R = ui.mt.run;
    var it = R.items[R.i];
    R.res[R.i] = ok && !R.helped && !R.att;
    R.fb = { ok: ok };
    if (R.kind === 'place' && it.kind === 't') {
      if (it.second && ok && !R.att) {
        var rec = mtRec('t', it.id);
        rec.h = [1, 1, 1, 1, 1];
        rec.m = true;
        rec.seen = today();
      } else mtScore('t', it.id, R.res[R.i]);
    } else {
      R.fb.chg = it.kind === 'x' ? '' : mtScore(it.kind, it.id, R.res[R.i], it.lv);
      if (BK_MODE) bkAfter(R, it, R.res[R.i]);
    }
    save();
    refreshSheet();
  }
  function mtSubmit(typed) {
    var R = ui.mt.run;
    var it = R.items[R.i];
    var Q = it.Q;
    R.lastTyped = typed;
    if (R.phase === 'guide') {
      var asks = mtAsks(Q);
      var st = asks[R.gi];
      var rg = MX.check(st, typed);
      if (rg.unread) {
        R.ghint = true;
        refreshSheet();
        return;
      }
      if (rg.close) {
        R.ghint = true;
        R.typed = '';
        refreshSheet();
        return;
      }
      R.typed = '';
      if (rg.ok) {
        R.gfb = 'ok';
        refreshSheet();
        return;
      }
      // She has worked out the whole problem while being guided: take that as the answer and show the result.
      var rm = MX.check(Q, typed);
      if (rm.ok && !Q.choices) {
        R.phase = 'main';
        R.msg = null;
        mtFinish(true);
        return;
      }
      R.gtries = (R.gtries || 0) + 1;
      if (R.gtries >= 2) R.gfb = 'shown';
      else R.ghint = true;
      refreshSheet();
      return;
    }
    var r = MX.check(Q, typed);
    if (r.unread) {
      R.msg = 'Type a number, a fraction like 3/4, or a mixed number like 2 1/3.';
      refreshSheet();
      return;
    }
    if (r.close) {
      R.msg = r.close;
      R.typed = '';
      refreshSheet();
      return;
    }
    R.typed = '';
    // Placement: a right first answer earns a second question on the same topic; two right marks it known.
    if (R.kind === 'place' && it.kind === 't') {
      if (r.ok && !it.second) {
        R.res[R.i] = true;
        R.items[R.i] = { kind: 't', id: it.id, Q: mtTopic(it.id).gen(), second: true };
        R.msg = 'Right! One more on this topic.';
        refreshSheet();
        return;
      }
      R.msg = null;
      mtFinish(r.ok);
      return;
    }
    if (r.ok) {
      R.msg = null;
      mtFinish(true);
      return;
    }
    R.att = (R.att || 0) + 1;
    var asks2 = mtAsks(Q);
    if (asks2.length && !R.guided) {
      R.phase = 'guide';
      R.guided = true;
      R.helped = true;
      R.gi = 0;
      R.gfb = null;
      R.gtries = 0;
      R.ghint = false;
      R.msg = null;
      refreshSheet();
      return;
    }
    if (R.att === 1 && !asks2.length) {
      R.msg = 'Not quite. ' + (MX.nudge[it.id] || 'Look at it again.') + ' Have another go.';
      refreshSheet();
      return;
    }
    R.msg = null;
    mtFinish(false);
  }
  function mtAct(act, v, el) {
    ui.mt = ui.mt || {};
    var R = ui.mt.run;
    function no() {
      el.classList.remove('rd-no');
      void el.offsetWidth;
      el.classList.add('rd-no');
    }
    switch (act) {
      case 'mt-view':
        clearInterval(mtTimer);
        ui.mt.run = null;
        ui.mt.lesson = null;
        if (v !== 'book') ui.mt.ch = null;
        ui.mt.view = v;
        refreshSheet(true);
        break;
      case 'mt-facts':
        mtStartFacts(v);
        refreshSheet(true);
        break;
      case 'mt-fkey':
        mtFactKey(v);
        break;
      case 'mt-stopfacts':
        clearInterval(mtTimer);
        mtEndFacts();
        break;
      case 'mt-today':
        mtStartSet('today', mtTodaySet(), "Today's set");
        refreshSheet(true);
        break;
      case 'mt-topic':
        var t = mtTopic(v);
        mtStartSet(
          'topic',
          [0, 1, 2, 3, 4].map(function () {
            return mtMake('t', v);
          }),
          t.name
        );
        refreshSheet(true);
        break;
      case 'mt-heur':
        var hh = mtHeur(v);
        mtStartSet('heur', [mtMake('h', v), mtMake('h', v), mtMake('h', v)], hh.name);
        refreshSheet(true);
        break;
      case 'mt-hlv':
        var hp = String(v).split(':'),
          hr = mtRec('h', hp[0]);
        hr.lv = +hp[1];
        hr.st = 0;
        hr.miss = 0;
        hr.m = false;
        save();
        refreshSheet();
        break;
      case 'mt-place':
        mtStartSet('place', mtPlaceItems(+v), 'P' + v + ' placement check');
        ui.mt.run.lv = +v;
        refreshSheet(true);
        break;
      case 'mt-key':
        if (!R || R.fb || (R.phase === 'guide' && R.gfb)) return;
        if (v === '✓') {
          if (!R.typed.trim()) {
            no();
            return;
          }
          mtSubmit(R.typed.trim());
          return;
        }
        if (v === '⌫') R.typed = R.typed.slice(0, -1);
        else if (R.typed.length < 14) R.typed += v;
        var te = document.getElementById('mt-typed');
        if (te) te.innerHTML = R.typed ? esc(R.typed).replace(/ /g, '&nbsp;') : '&nbsp;';
        break;
      case 'mt-choose':
        if (R && !R.fb && R.phase !== 'guide') mtSubmit(v);
        break;
      case 'mt-gchoose':
        if (R && R.phase === 'guide' && !R.gfb) mtSubmit(v);
        break;
      case 'mt-guide':
        R.phase = 'guide';
        R.guided = true;
        R.helped = true;
        R.gi = 0;
        R.gfb = null;
        R.gtries = 0;
        R.ghint = false;
        R.typed = '';
        refreshSheet();
        break;
      case 'mt-gskip':
        R.phase = 'main';
        R.gfb = null;
        R.typed = '';
        R.msg = 'Type your answer to the whole problem.';
        refreshSheet(true);
        break;
      case 'mt-gnext':
        var asks3 = mtAsks(R.items[R.i].Q);
        R.gi++;
        R.gfb = null;
        R.gtries = 0;
        R.ghint = false;
        R.typed = '';
        if (R.gi >= asks3.length) {
          R.phase = 'main';
          R.msg = 'Now answer the problem.';
        }
        refreshSheet(true);
        break;
      case 'mt-cmp':
        R.cmp = true;
        refreshSheet();
        break;
      case 'mt-ink':
        ui.mt.inkOpen = !ui.mt.inkOpen;
        refreshSheet();
        break;
      case 'mt-inktool':
        ui.mt.ink.tool = v;
        refreshSheet();
        break;
      case 'mt-inkundo':
        var IU = ui.mt.ink;
        if (IU.strokes.length) IU.strokes.pop();
        else if (IU.cleared && IU.cleared.length) IU.strokes = IU.cleared.pop();
        var cb = document.getElementById('mt-board');
        if (cb && cb._redraw) cb._redraw();
        break;
      case 'mt-inkclear':
        var IC = ui.mt.ink;
        if (IC.strokes.length) {
          (IC.cleared || (IC.cleared = [])).push(IC.strokes);
          IC.strokes = [];
        }
        var cb2 = document.getElementById('mt-board');
        if (cb2 && cb2._redraw) cb2._redraw();
        break;
      case 'mt-inkbig':
        ui.mt.ink.big = !ui.mt.ink.big;
        refreshSheet();
        break;
      case 'mt-back':
        clearInterval(mtTimer);
        ui.mt.run = null;
        ui.mt.reset = null;
        refreshSheet(true);
        break;
      case 'mt-reset':
        if (ui.mt.reset !== v) {
          ui.mt.reset = v;
          refreshSheet();
          break;
        }
        ui.mt.reset = null;
        var mm = mtState();
        if (v === 'heur' || v === 'all') mm.heur = {};
        if (v === 'topics' || v === 'all') {
          mm.topics = {};
          mm.place = {};
        }
        if (v === 'all') {
          mm.facts = { best: {}, miss: {} };
          mm.log = {};
        }
        save();
        toast(v === 'heur' ? 'Heuristics reset' : v === 'topics' ? 'Topics reset' : 'All maths progress reset');
        refreshSheet();
        break;
      case 'mt-stopset':
        R.items = R.items.slice(0, R.i + 1);
        R.i++;
        R.typed = '';
        R.fb = null;
        R.msg = null;
        R.phase = 'main';
        refreshSheet(true);
        break;
      case 'mt-next':
        if (ui.mt.ink) {
          ui.mt.ink.strokes = [];
          ui.mt.ink.cleared = [];
        }
        mtAdapt(R);
        R.i++;
        R.typed = '';
        R.fb = null;
        R.msg = null;
        R.phase = 'main';
        R.helped = false;
        R.guided = false;
        R.att = 0;
        R.cmp = false;
        R.revealed = false;
        R.lastTyped = '';
        refreshSheet(true);
        break;
      case 'mt-quit':
        R.items = R.items.slice(0, R.i);
        refreshSheet(true);
        break;
    }
  }

