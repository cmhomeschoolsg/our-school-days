  // ---------- Maths: facts trainer, daily practice by syllabus topic, PSLE heuristics (questions come from math.js) ----------
  var MX = window.SDMath || { topics: [], heuristics: [], facts: [] };
  var MT_WHO = 'emma',
    MT_TICK = 'e_mathtr';
  function mtWhoName() {
    return MT_WHO.charAt(0).toUpperCase() + MT_WHO.slice(1);
  }
  function mtState() {
    var all = S.mt || (S.mt = {});
    var m = all[MT_WHO] || (all[MT_WHO] = {});
    if (!m.facts) m.facts = { best: {}, miss: {} };
    if (!m.facts.best) m.facts.best = {};
    if (!m.facts.miss) m.facts.miss = {};
    if (!m.topics) m.topics = {};
    if (!m.heur) m.heur = {};
    if (!m.log) m.log = {};
    if (!m.place) m.place = {};
    return m;
  }
  function mtTopic(id) {
    for (var i = 0; i < MX.topics.length; i++) if (MX.topics[i].id === id) return MX.topics[i];
    return null;
  }
  function mtHeur(id) {
    for (var i = 0; i < MX.heuristics.length; i++) if (MX.heuristics[i].id === id) return MX.heuristics[i];
    return null;
  }
  function mtRec(kind, id) {
    var m = mtState();
    var bag = kind === 'h' ? m.heur : m.topics;
    var r = bag[id] || (bag[id] = { h: [], m: false });
    if (!r.h) r.h = [];
    if (kind === 'h') {
      if (!r.lv) r.lv = 1;
      if (r.st == null) r.st = 0;
      if (r.miss == null) r.miss = 0;
    }
    return r;
  }
  var MT_UP = 3; // right first time, unaided, this many times in a row to move on
  function mtMastered(id) {
    return !!(mtState().topics[id] || {}).m;
  }
  // A topic is mastered after three right in a row; two wrong in a row on a mastered topic sends it back to learning.
  // A heuristic moves up a level after three right in a row (first try, no help); after level 3 it is mastered.
  // Three misses in a row above level 1 steps it back down a level, so the practice fits her again.
  // Returns what changed: 'mastered', 'up', 'down' or ''.
  function mtScore(kind, id, ok, lv) {
    var r = mtRec(kind, id);
    r.h.push(ok ? 1 : 0);
    if (r.h.length > 12) r.h = r.h.slice(-12);
    r.seen = today();
    if (kind === 't') {
      var was = r.m;
      var last = r.h.slice(-MT_UP);
      if (
        last.length === MT_UP &&
        last.every(function (x) {
          return x;
        })
      )
        r.m = true;
      var two = r.h.slice(-2);
      if (was && two.length === 2 && !two[0] && !two[1]) r.m = false;
      return !was && r.m ? 'mastered' : '';
    }
    if (lv && lv !== r.lv) return ''; // a problem made before she changed level does not count
    if (ok) {
      r.miss = 0;
      r.st++;
      if (r.st >= MT_UP) {
        r.st = 0;
        if (r.lv < 3) {
          r.lv++;
          return 'up';
        }
        if (!r.m) {
          r.m = true;
          return 'mastered';
        }
      }
      return '';
    }
    r.st = 0;
    r.miss++;
    if (r.miss >= 3 && r.lv > 1 && !r.m) {
      r.lv--;
      r.miss = 0;
      return 'down';
    }
    return '';
  }
  function mtAcc(r) {
    if (!r || !r.h.length) return null;
    return Math.round(
      (100 *
        r.h.reduce(function (s, x) {
          return s + x;
        }, 0)) /
        r.h.length
    );
  }
  function mtLearning() {
    return MX.topics.filter(function (t) {
      return !mtMastered(t.id);
    });
  }
  function mtMake(kind, id) {
    if (kind !== 'h') return { kind: kind, id: id, Q: mtTopic(id).gen() };
    var r = mtRec('h', id);
    var Q = mtHeur(id).gen(r.lv, r.last);
    r.last = Q.tpl;
    return { kind: 'h', id: id, lv: r.lv, Q: Q };
  }

  // The daily set: the next two topics still to master, a little review, and two heuristics problems.
  function mtTodaySet() {
    var m = mtState();
    var items = [];
    var learn = mtLearning().slice(0, 2);
    var mastered = MX.topics
      .filter(function (t) {
        return mtMastered(t.id);
      })
      .sort(function (a, b) {
        return String((m.topics[a.id] || {}).seen || '') < String((m.topics[b.id] || {}).seen || '') ? -1 : 1;
      });
    var nLearn = mastered.length ? 6 : 8;
    for (var i = 0; i < nLearn && learn.length; i++) items.push(mtMake('t', learn[i % learn.length].id));
    mastered.slice(0, 2).forEach(function (t) {
      items.push(mtMake('t', t.id));
    });
    // Two heuristics: methods not yet mastered first, the one practised longest ago first.
    var hs = MX.heuristics.slice().sort(function (a, b) {
      var ra = m.heur[a.id] || {},
        rb = m.heur[b.id] || {};
      if (!!ra.m !== !!rb.m) return ra.m ? 1 : -1;
      var sa = String(ra.seen || ''),
        sb = String(rb.seen || '');
      return sa < sb ? -1 : sa > sb ? 1 : (ra.h || []).length - (rb.h || []).length;
    });
    hs.slice(0, 2).forEach(function (h) {
      items.push(mtMake('h', h.id));
    });
    return items;
  }
  // After each answer: a level change or a newly mastered topic means no more practice of the same thing in this set.
  function mtAdapt(R) {
    var it = R.items[R.i];
    var chg = R.fb && R.fb.chg;
    R.chg = null;
    if (chg && chg !== 'down') {
      R.ups = R.ups || [];
      R.ups.push(
        it.kind === 'h'
          ? mtHeur(it.id).name + (chg === 'up' ? ': up to level ' + mtRec('h', it.id).lv : ': mastered')
          : 'P' + mtTopic(it.id).lv + ' ' + mtTopic(it.id).name + ': mastered'
      );
    }
    if (R.kind === 'heur') {
      if (chg === 'up' || chg === 'mastered') {
        R.items = R.items.slice(0, R.i + 1);
        return;
      }
      if (R.i + 1 >= R.items.length && R.items.length < MT_HMAX) {
        R.items.push(mtMake('h', it.id));
        return;
      }
      if (chg === 'down')
        R.items = R.items.slice(0, R.i + 1).concat(
          R.items.slice(R.i + 1).map(function () {
            return mtMake('h', it.id);
          })
        );
      return;
    }
    if (it.kind === 't' && chg === 'mastered' && R.kind !== 'place' && !it.ch) {
      if (R.kind === 'topic') {
        R.items = R.items.slice(0, R.i + 1);
        return;
      }
      var inSet = {};
      R.items.forEach(function (x) {
        inSet[x.id] = 1;
      });
      var nxt =
        mtLearning().filter(function (t) {
          return !inSet[t.id];
        })[0] ||
        mtLearning().filter(function (t) {
          return t.id !== it.id;
        })[0];
      for (var j = R.i + 1; j < R.items.length; j++)
        if (R.items[j].kind === 't' && R.items[j].id === it.id) R.items[j] = nxt ? mtMake('t', nxt.id) : null;
      R.items = R.items.filter(function (x) {
        return x;
      });
    }
    if (it.kind === 'h' && chg)
      for (var k = R.i + 1; k < R.items.length; k++)
        if (R.items[k].kind === 'h' && R.items[k].id === it.id) R.items[k] = mtMake('h', it.id);
  }
  function mtStartSet(kind, items, label) {
    ui.mt = ui.mt || {};
    ui.mt.run = { kind: kind, label: label, items: items, n0: items.length, i: 0, typed: '', res: [], fb: null };
  }
  function mtPlaceItems(lv) {
    return MX.topics
      .filter(function (t) {
        return t.lv === lv;
      })
      .map(function (t) {
        return mtMake('t', t.id);
      });
  }

  // ---------- facts rounds ----------
  var mtTimer = null;
  function mtFactMode(id) {
    for (var i = 0; i < MX.facts.length; i++) if (MX.facts[i].id === id) return MX.facts[i];
    return MX.facts[0];
  }
  function mtNextFact(R) {
    var miss = mtState().facts.miss;
    var sym = mtFactMode(R.mode).sym;
    var keys = Object.keys(miss).filter(function (k) {
      return k[0] !== '=' && miss[k] > 0 && (R.mode === 'mix' || k.indexOf(sym) >= 0);
    });
    var q;
    if (keys.length && Math.random() < 0.3) {
      var k = keys[Math.floor(Math.random() * keys.length)];
      q = [k, miss['=' + k]];
      if (q[1] == null) q = null;
    }
    if (!q) q = mtFactMode(R.mode).make();
    R.q = q;
    R.typed = '';
  }
  function mtStartFacts(mode) {
    var R = {
      kind: 'facts',
      mode: mode,
      secs: 60,
      end: Date.now() + 60000,
      score: 0,
      wrong: [],
      typed: '',
      q: null,
      over: false
    };
    mtNextFact(R);
    ui.mt = ui.mt || {};
    ui.mt.run = R;
    clearInterval(mtTimer);
    mtTimer = setInterval(function () {
      var r = ui.mt && ui.mt.run;
      if (!r || r.kind !== 'facts' || r.over) {
        clearInterval(mtTimer);
        return;
      }
      var left = Math.max(0, Math.ceil((r.end - Date.now()) / 1000));
      var el = document.getElementById('mt-clock');
      if (el) el.textContent = left + 's';
      if (left <= 0) {
        clearInterval(mtTimer);
        mtEndFacts();
      }
    }, 250);
  }
  function mtEndFacts() {
    var R = ui.mt.run;
    R.over = true;
    var m = mtState();
    var best = m.facts.best[R.mode] || 0;
    R.newBest = R.score > best;
    if (R.newBest) m.facts.best[R.mode] = R.score;
    var d = cur();
    m.log[String(Date.now())] = {
      d: today(),
      n: d ? d.n : 0,
      k: 'facts',
      mode: R.mode,
      score: R.score,
      wrong: R.wrong.length
    };
    save();
    refreshSheet(true);
  }
  function mtFactKey(ch) {
    var R = ui.mt.run;
    if (!R || R.over) return;
    if (ch === '⌫') R.typed = R.typed.slice(0, -1);
    else if (R.typed.length < 6) R.typed += ch;
    var ans = String(R.q[1]);
    var el = document.getElementById('mt-typed');
    if (R.typed === ans) {
      R.score++;
      var miss = mtState().facts.miss;
      if (miss[R.q[0]]) {
        miss[R.q[0]]--;
        if (miss[R.q[0]] <= 0) {
          delete miss[R.q[0]];
          delete miss['=' + R.q[0]];
        }
      }
      mtNextFact(R);
      mtFactPaint(true);
      return;
    }
    if (R.typed.length >= ans.length && R.typed !== ans.slice(0, R.typed.length)) {
      var miss2 = mtState().facts.miss;
      miss2[R.q[0]] = (miss2[R.q[0]] || 0) + 2;
      miss2['=' + R.q[0]] = R.q[1];
      R.wrong.push(R.q[0] + ' = ' + ans);
      if (el) {
        el.textContent = ans;
        el.classList.add('mt-wrongflash');
      }
      setTimeout(function () {
        mtNextFact(R);
        mtFactPaint(false);
      }, 700);
      R.typed = '';
      return;
    }
    if (el) el.textContent = R.typed || ' ';
  }
  function mtFactPaint(good) {
    var R = ui.mt.run;
    var q = document.getElementById('mt-q'),
      t = document.getElementById('mt-typed'),
      s = document.getElementById('mt-score');
    if (q) q.textContent = R.q[0] + ' =';
    if (t) {
      t.textContent = ' ';
      t.classList.remove('mt-wrongflash');
    }
    if (s) s.textContent = R.score;
    if (good && q) {
      q.classList.remove('mt-good');
      void q.offsetWidth;
      q.classList.add('mt-good');
    }
  }
  function mtKeypad(keys, act) {
    return (
      '<div class="mt-pad">' +
      keys
        .map(function (k) {
          var lab = k === ' ' ? '␣' : k;
          return (
            '<button class="mt-key' +
            (k === '✓' ? ' go' : '') +
            '" data-act="' +
            act +
            '" data-v="' +
            esc(k) +
            '" aria-label="' +
            (k === ' ' ? 'space' : esc(k)) +
            '">' +
            esc(lab) +
            '</button>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  // ---------- views ----------
  function mtTabs(v) {
    return (
      '<div class="seg" role="group" aria-label="Maths">' +
      (BK_MODE
        ? [
            ['today', 'Today'],
            ['book', 'Book'],
            ['record', 'Record'],
            ['report', 'Report']
          ]
        : [
            ['today', 'Today'],
            ['facts', 'Facts'],
            ['topics', 'Topics'],
            ['heur', 'Heuristics'],
            ['scope', 'Scope'],
            ['record', 'Record']
          ]
      )
        .map(function (o) {
          return (
            '<button data-act="mt-view" data-v="' + o[0] + '" aria-pressed="' + (v === o[0]) + '">' + o[1] + '</button>'
          );
        })
        .join('') +
      '</div>'
    );
  }
  function mtRunView() {
    var R = ui.mt.run;
    if (R.kind === 'facts') {
      var M = mtFactMode(R.mode);
      if (R.over)
        return (
          '<div class="rd-done"><div class="rd-big">' +
          R.score +
          '</div><p>' +
          esc(M.name) +
          ' in 60 seconds' +
          (R.newBest ? ' — a new best! 🎉' : ' · best ' + (mtState().facts.best[R.mode] || 0)) +
          '</p>' +
          (R.wrong.length
            ? '<p class="small">To practise: ' +
              esc(R.wrong.join(', ')) +
              '</p><p class="small muted">These come back more often until you get them right.</p>'
            : '') +
          '</div><div class="btns rd-go"><button class="btn" data-act="mt-facts" data-v="' +
          R.mode +
          '">Again</button><button class="btn ghost" data-act="mt-view" data-v="facts">Done</button></div>'
        );
      return (
        '<div class="mt-bar"><span>' +
        esc(M.name) +
        '</span><b id="mt-score">' +
        R.score +
        '</b><span id="mt-clock">' +
        Math.max(0, Math.ceil((R.end - Date.now()) / 1000)) +
        's</span></div>' +
        '<div class="mt-fact"><span id="mt-q">' +
        esc(R.q[0]) +
        ' =</span> <span id="mt-typed" class="mt-typed"> </span></div>' +
        mtKeypad(['7', '8', '9', '4', '5', '6', '1', '2', '3', '⌫', '0'], 'mt-fkey') +
        '<div class="btns" style="justify-content:flex-end"><button class="btn ghost small" data-act="mt-stopfacts">Stop</button></div>'
      );
    }
    if (R.i >= R.items.length) return mtSetEnd();
    var it = R.items[R.i],
      Q = it.Q;
    var g = it.kind === 'h' ? mtHeur(it.id) : it.kind === 'x' ? bkChap(it.ch) : mtTopic(it.id);
    var tname =
      (it.recap ? 'Recap · ' : it.review ? 'Review · ' : it.mq != null ? 'Try again · ' : '') +
      (it.kind === 'h'
        ? 'Heuristic: ' + g.name
        : it.ch && bkChap(it.ch)
          ? bkChap(it.ch).name
          : 'P' + g.lv + ' ' + g.name);
    var head =
      '<div class="mt-top"><button class="btn ghost small" data-act="mt-back">‹ Back</button></div><div class="kicker">' +
      esc(R.label) +
      ' · ' +
      (R.kind === 'heur' ? 'Level ' + it.lv + ' · problem ' + (R.i + 1) : R.i + 1 + ' of ' + R.items.length) +
      (R.label === g.name ? '' : ' · ' + esc(tname) + (it.lv ? ' (level ' + it.lv + ')' : '')) +
      '</div>';
    var body =
      '<div class="mt-q">' +
      esc(Q.q) +
      '</div>' +
      (it.oral ? '<p class="small muted" style="margin:0">Work this one in your head.</p>' : '');
    var more = R.kind === 'heur' && R.fb && !R.fb.chg && R.i + 1 >= R.items.length && R.items.length < MT_HMAX;
    var nextBtn =
      '<button class="btn" data-act="mt-next">' +
      (R.i + 1 < R.items.length || more ? 'Next question ›' : 'Finish ›') +
      '</button>' +
      (R.kind === 'heur' && (R.i + 1 < R.items.length || more)
        ? '<button class="btn ghost" data-act="mt-stopset">Stop here</button>'
        : '');
    var asks = mtAsks(Q);
    // Finished with this question.
    if (R.fb) {
      var fb = R.fb;
      if (fb.ok) {
        body +=
          '<div class="mt-fb ok"><b>✓ ' +
          (R.helped ? 'Yes — you worked it out.' : 'Right!') +
          '</b>' +
          mtChgHTML(it, fb.chg) +
          '</div>';
        if (R.kind !== 'place')
          body +=
            '<p class="mt-steptxt tell">' +
            esc(
              Q.walk
                ? 'Tell it back: explain to Mum, in your own words, how you worked it out. What did your model show?'
                : 'Tell Mum how you worked it out.'
            ) +
            '</p>';
        var lastVis = (Q.walk || [])
          .filter(function (s) {
            return s.m || s.tab || s.flow;
          })
          .pop();
        if (lastVis && R.kind !== 'place')
          body += R.cmp
            ? '<div class="card mt-walk"><div class="kicker">One model for it — how does yours compare?</div>' +
              MX.stepHTML(lastVis) +
              '</div>'
            : '<div class="btns"><button class="btn ghost small" data-act="mt-cmp">Compare with a model</button></div>';
      } else {
        body +=
          (fb.chg === 'down' ? '<div class="mt-fb">' + mtChgHTML(it, 'down') + '</div>' : '') +
          '<div class="mt-fb no"><b>Let\'s look at it together.</b> The answer is <b>' +
          esc(Q.show + (Q.unit ? ' ' + Q.unit : '')) +
          '</b>.</div>';
        if (Q.walk && R.kind !== 'place')
          body +=
            '<div class="card mt-walk"><div class="kicker">The thinking, step by step</div><ol class="mt-done">' +
            asks
              .map(function (s) {
                return '<li><b>' + esc(s.ask) + '</b><br>' + esc(s.t) + '</li>';
              })
              .join('') +
            '</ol>' +
            (function () {
              var v = (Q.walk || [])
                .filter(function (s) {
                  return s.m || s.tab || s.flow;
                })
                .pop();
              return v ? MX.stepHTML(v) : '';
            })() +
            '</div><p class="mt-steptxt tell">Read the steps through, then tell Mum in your own words why the answer is ' +
            esc(Q.show) +
            '.</p>';
        else if (Q.steps && R.kind !== 'place')
          body +=
            '<div class="card mt-steps"><ol>' +
            Q.steps
              .map(function (s) {
                return '<li>' + esc(s) + '</li>';
              })
              .join('') +
            '</ol></div>';
      }
      return (
        head +
        body +
        (R.kind !== 'place' && ui.mt.ink && ui.mt.ink.strokes.length ? mtInkHTML() : '') +
        '<div class="btns rd-go">' +
        nextBtn +
        '</div>'
      );
    }
    // Thinking it through: one question at a time; the model grows as she answers.
    if (R.phase === 'guide') {
      var st = asks[R.gi];
      var prevVis = null;
      for (var pi = R.gi - 1; pi >= 0; pi--)
        if (asks[pi].m || asks[pi].tab || asks[pi].flow) {
          prevVis = asks[pi];
          break;
        }
      var h2 =
        '<div class="card mt-walk"><div class="kicker">Thinking it through · question ' +
        (R.gi + 1) +
        ' of ' +
        asks.length +
        '</div>';
      if (R.gi)
        h2 +=
          '<ol class="mt-done">' +
          asks
            .slice(0, R.gi)
            .map(function (s) {
              return '<li>' + esc(s.t) + '</li>';
            })
            .join('') +
          '</ol>';
      if (R.gfb) {
        h2 +=
          '<p class="mt-steptxt">' +
          (R.gfb === 'ok' ? '✓ ' : 'It is <b>' + esc(st.show) + '</b>. ') +
          esc(st.t) +
          '</p>' +
          MX.stepHTML(st.m || st.tab || st.flow ? st : prevVis || {}) +
          '</div>';
        return (
          head +
          body +
          h2 +
          '<div class="btns rd-go"><button class="btn" data-act="mt-gnext">' +
          (R.gi + 1 < asks.length ? 'Next question ›' : 'Now answer the problem ›') +
          '</button></div>'
        );
      }
      h2 +=
        (st.pre ? MX.stepHTML(st.pre) : prevVis ? MX.stepHTML(prevVis) : '') +
        '<p class="mt-steptxt"><b>' +
        esc(st.ask) +
        '</b></p>' +
        (R.ghint ? '<p class="mt-msg">Think: ' + esc(st.hint || 'Look at the model again.') + '</p>' : '') +
        '</div>';
      return (
        head +
        body +
        h2 +
        (R.gfb
          ? ''
          : '<div class="btns" style="margin:4px 0"><button class="btn ghost small" data-act="mt-gskip">I know the answer now ›</button></div>') +
        mtInkHTML() +
        mtInput(st, 'mt-gchoose')
      );
    }
    if (R.guided && asks.length) {
      var lv = null;
      asks.forEach(function (s) {
        if (s.m || s.tab || s.flow) lv = s;
      });
      body +=
        '<div class="card mt-walk"><div class="kicker">What you have worked out</div><ol class="mt-done">' +
        asks
          .map(function (s) {
            return '<li>' + esc(s.t) + '</li>';
          })
          .join('') +
        '</ol>' +
        (lv ? MX.stepHTML(lv) : '') +
        '</div>';
    }
    if (R.msg) body += '<p class="mt-msg">' + esc(R.msg) + '</p>';
    if (asks.length && R.kind !== 'place' && !R.guided)
      body +=
        '<div class="btns"><button class="btn ghost small" data-act="mt-guide">🤔 Help me think it through</button></div>' +
        (it.kind === 'h' ? '<p class="small muted" style="margin:0">Try drawing a model on paper first.</p>' : '');
    if (Q.self)
      return (
        head +
        body +
        (R.revealed
          ? '<div class="mt-fb"><b>The answer:</b> ' +
            esc(Q.show) +
            '</div><p style="margin:6px 0">Did you get it right, first time?</p><div class="btns rd-go"><button class="btn" data-act="bk-self" data-v="1">✓ Yes</button><button class="btn ghost" data-act="bk-self" data-v="0">✗ Not this time</button></div>'
          : '<p class="small muted">Work it on your slate, then check your answer.</p><div class="btns rd-go"><button class="btn" data-act="bk-reveal">Check my answer</button></div>') +
        '<div class="btns" style="justify-content:flex-end"><button class="btn ghost small" data-act="mt-quit">Stop here</button></div>'
      );
    return (
      head +
      body +
      mtInkHTML() +
      mtInput(Q, 'mt-choose') +
      '<div class="btns" style="justify-content:flex-end"><button class="btn ghost small" data-act="mt-quit">Stop here</button></div>'
    );
  }
  // The guiding questions for a problem — but never its final step: she takes that one herself.
  function mtAsks(Q) {
    var a = (Q.walk || []).filter(function (s) {
      return s.ask;
    });
    var last = a[a.length - 1];
    if (last && Q.a && last.a && last.a.n != null && Q.a.n != null && last.a.n * Q.a.d === Q.a.n * last.a.d)
      a = a.slice(0, -1);
    return a;
  }
  function mtInput(Q, chooseAct) {
    if (Q.choices)
      return (
        '<div class="rd-cards">' +
        Q.choices
          .map(function (c) {
            return (
              '<button class="rd-card" data-act="' + chooseAct + '" data-v="' + esc(c) + '">' + esc(c) + '</button>'
            );
          })
          .join('') +
        '</div>'
      );
    var keys = [
      '7',
      '8',
      '9',
      '4',
      '5',
      '6',
      '1',
      '2',
      '3',
      '0',
      '.',
      '/',
      ' ',
      Q.ratio || Q.time ? ':' : '⌫',
      Q.ratio || Q.time ? '⌫' : '✓'
    ];
    if (Q.ratio || Q.time) keys.push('✓');
    var R = ui.mt.run;
    return (
      '<div class="mt-ans"><span id="mt-typed" class="mt-typed">' +
      (R.typed ? esc(R.typed) : '&nbsp;') +
      '</span>' +
      (Q.unit ? '<span class="muted">' + esc(Q.unit) + '</span>' : '') +
      '</div>' +
      '<p class="small muted" style="margin:0;text-align:center">Fractions: 3/4 · mixed numbers: 2 ␣ 1/3' +
      (Q.ratio ? ' · ratios: 2:3' : '') +
      (Q.time ? ' · time: 14:05' : '') +
      '</p>' +
      mtKeypad(keys, 'mt-key')
    );
  }

  var MT_HMAX = 8; // a heuristics session ends at a level change, or after this many problems
  function mtChgHTML(it, chg) {
    if (!chg) {
      if (it.kind !== 'h') return '';
      var r = mtRec('h', it.id);
      return r.lv === it.lv && r.st
        ? '<br><span class="small">' + r.st + ' of ' + MT_UP + ' in a row at level ' + r.lv + '.</span>'
        : '';
    }
    var nm = it.kind === 'h' ? mtHeur(it.id).name : mtTopic(it.id).name;
    var r2 = it.kind === 'h' ? mtRec('h', it.id) : null;
    if (chg === 'up')
      return '<br>🎉 <b>Level ' + r2.lv + '!</b> Three in a row — ' + esc(nm) + ' moves up to harder problems.';
    if (chg === 'mastered')
      return (
        '<br>🎉 <b>' +
        esc(nm) +
        ' is mastered!</b> Three in a row' +
        (it.kind === 'h' ? ' at the top level.' : ' — on to the next topic.')
      );
    if (chg === 'down')
      return '<b>' + esc(nm) + ' goes back to level ' + r2.lv + '</b> for a while, to build it up again.';
    return '';
  }
  function mtSetEnd() {
    var R = ui.mt.run;
    var right = R.res.filter(function (x) {
      return x;
    }).length;
    if (!R.res.length) {
      ui.mt.run = null;
      return mtTabs(ui.mt.view || 'today') + mtTodayView();
    }
    if (!R.logged) {
      R.logged = true;
      var m = mtState();
      var d = cur();
      m.log[String(Date.now())] = {
        d: today(),
        n: d ? d.n : 0,
        k: R.kind,
        label: R.label,
        score: right,
        total: R.res.length,
        topics: R.items.slice(0, R.res.length).map(function (it, i) {
          return (R.res[i] ? '✓' : '✗') + it.id;
        })
      };
      if (R.kind === 'place' && R.lv) m.place['p' + R.lv] = today();
      if (R.kind === 'lesson' && R.lessonRef) {
        var lc = bkChap(R.lessonRef.ch);
        bkMarkRead(
          lc,
          lc.lessons.filter(function (l) {
            return l.key === R.lessonRef.key;
          })[0]
        );
      }
      if (R.kind === 'recap') bkDay().recap = 1;
      if (R.revKey) {
        var rw = bkRec(R.revKey.split(':')[0]);
        rw.revw = rw.revw || {};
        rw.revw[R.revKey] = today();
      }
      if (R.kind === 'today' && BK_MODE) bkDay().prac = 1;
      R.full = R.res.length >= R.n0;
      if (R.kind === 'today' && R.full && d && MT_TICK && !doneToday(MT_TICK)) addToday(MT_TICK);
      else save();
      render();
    }
    var newly =
      R.kind === 'place'
        ? MX.topics.filter(function (t) {
            return t.lv === R.lv && mtMastered(t.id);
          }).length
        : null;
    return (
      '<div class="rd-done"><div class="rd-big">' +
      right +
      ' / ' +
      R.res.length +
      '</div>' +
      (R.ups && R.ups.length
        ? '<p>' +
          R.ups
            .map(function (x) {
              return esc(x);
            })
            .join('<br>') +
          '</p>'
        : '') +
      (R.kind === 'place'
        ? '<p>' +
          newly +
          ' of the P' +
          R.lv +
          ' topics are marked as known. The rest join your practice, in syllabus order.</p>'
        : '<p>' + (right === R.res.length ? 'All right — well done!' : 'Well worked.') + '</p>') +
      (R.kind === 'today'
        ? '<p class="small muted">' +
          (BK_MODE
            ? 'This trial book does not tick anything on her list yet.'
            : R.full
              ? 'Maths practice is ticked for today.'
              : 'Finish a whole set to tick Maths practice for today.') +
          '</p>'
        : '') +
      (R.kind === 'lesson'
        ? '<p class="mt-steptxt tell"><b>Tell it back.</b> ' +
          esc(R.tell || 'Tell Mum, in your own words, what this lesson taught you, with an example of your own.') +
          '</p>'
        : '') +
      '</div><div class="btns rd-go"><button class="btn" data-act="mt-view" data-v="' +
      (R.kind === 'place' ? (BK_MODE ? 'book' : 'topics') : R.kind === 'chapter' ? 'book' : 'today') +
      '">Done</button></div>'
    );
  }
  function mtTodayView() {
    var m = mtState();
    var learn = mtLearning();
    var nPlaced = Object.keys(m.place).length;
    var h = '';
    if (!nPlaced && !Object.keys(m.log).length)
      h +=
        '<div class="card"><h3>Start with a placement check</h3><p style="margin:0 0 8px">One question on each topic of a level. Topics you get right twice are marked as known, so practice starts where your gaps are. Start with P3 and go up while it is going well.</p><div class="btns">' +
        [3, 4, 5, 6]
          .map(function (lv) {
            return (
              '<button class="btn' +
              (lv === 3 ? '' : ' ghost') +
              ' small" data-act="mt-place" data-v="' +
              lv +
              '">P' +
              lv +
              ' check</button>'
            );
          })
          .join('') +
        '</div></div>';
    var mastered = MX.topics.length - learn.length;
    h +=
      '<div class="card"><div class="kicker">PSLE syllabus (Standard) · ' +
      mastered +
      ' of ' +
      MX.topics.length +
      ' topics mastered</div><div class="rd-dots" aria-hidden="true">' +
      MX.topics
        .map(function (t) {
          return '<i class="' + (mtMastered(t.id) ? 'f' : '') + '"></i>';
        })
        .join('') +
      '</div>' +
      (learn.length
        ? '<p style="margin:6px 0 0">Learning now: <b>P' +
          learn[0].lv +
          ' ' +
          esc(learn[0].name) +
          '</b>' +
          (learn[1] ? ' and <b>P' + learn[1].lv + ' ' + esc(learn[1].name) + '</b>' : '') +
          '.</p>'
        : '<p style="margin:6px 0 0">Every topic is mastered — keep reviewing.</p>') +
      '</div>';
    h +=
      '<div class="btns rd-go"><button class="btn" data-act="mt-today">' +
      (doneToday(MT_TICK) ? 'Do another set' : "Start today's set (10 questions)") +
      '</button><button class="btn ghost" data-act="mt-facts" data-v="mix">1-minute facts warm-up</button></div>';
    h +=
      '<p class="small muted" style="margin:0">Each set: six questions on the topics you are learning, two to review mastered ones, and two heuristics problems with the method shown. A topic counts as mastered after three right in a row (first try, no help); then the next topic takes its place, even in the middle of a set.</p>';
    return h;
  }
  function mtFactsView() {
    var m = mtState();
    var miss = Object.keys(m.facts.miss).filter(function (k) {
      return k[0] !== '=' && m.facts.miss[k] > 0;
    });
    return (
      '<p style="margin:0">One minute. Type the answer — a right answer moves on by itself.</p><div class="mt-modes">' +
      MX.facts
        .map(function (f) {
          return (
            '<button class="mt-mode" data-act="mt-facts" data-v="' +
            f.id +
            '"><b>' +
            esc(f.sym) +
            '</b><span>' +
            esc(f.name) +
            '</span><small>best ' +
            (m.facts.best[f.id] || 0) +
            '</small></button>'
          );
        })
        .join('') +
      '</div>' +
      (miss.length ? '<p class="small"><b>Facts to practise:</b> ' + esc(miss.slice(0, 20).join(', ')) + '</p>' : '')
    );
  }
  function mtTopicsView() {
    var m = mtState();
    var h = '';
    [3, 4, 5, 6].forEach(function (lv) {
      var ts = MX.topics.filter(function (t) {
        return t.lv === lv;
      });
      var done = ts.filter(function (t) {
        return mtMastered(t.id);
      }).length;
      h +=
        '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">P' +
        lv +
        ' · ' +
        done +
        '/' +
        ts.length +
        '</h3><button class="btn ghost small" data-act="mt-place" data-v="' +
        lv +
        '">' +
        (m.place['p' + lv] ? 'Check again' : 'Placement check') +
        '</button></div><ul class="list">' +
        ts
          .map(function (t) {
            var r = m.topics[t.id];
            var acc = mtAcc(r);
            return (
              '<li><span>' +
              (mtMastered(t.id) ? '✓ ' : '') +
              esc(t.name) +
              ' <span class="small muted">' +
              esc(t.strand) +
              (acc != null ? ' · ' + acc + '% right' : '') +
              '</span></span><button class="btn ghost small" data-act="mt-topic" data-v="' +
              t.id +
              '">Practise</button></li>'
            );
          })
          .join('') +
        '</ul></div>';
    });
    return (
      h +
      '<p class="small muted">Topics and their order follow MOE\'s 2021 Primary Mathematics Syllabus (Standard), which PSLE uses from 2026. Topics that need drawings to work on — nets, symmetry, graphs and pie charts — are best done on paper and are not here.</p>'
    );
  }
  function mtHeurView() {
    var m = mtState();
    var groups = [];
    MX.heuristics.forEach(function (x) {
      if (groups.indexOf(x.group) < 0) groups.push(x.group);
    });
    var nM = MX.heuristics.filter(function (x) {
      return (m.heur[x.id] || {}).m;
    }).length;
    var h =
      '<p style="margin:0">The 13 thinking methods for PSLE word problems. Each has three levels, from P3–P4 problems up to PSLE ones, with a bank of different problems for every level. Get three right in a row — first try, no help — and a method moves up a level; while you are finding it hard, more problems at the same level keep coming.</p>' +
      '<div class="card"><div class="kicker">' +
      nM +
      ' of ' +
      MX.heuristics.length +
      ' methods mastered</div><div class="rd-dots" aria-hidden="true">' +
      MX.heuristics
        .map(function (x) {
          var r = m.heur[x.id] || {};
          return '<i class="' + (r.m ? 'f' : r.lv > 1 ? 'h' + r.lv : '') + '"></i>';
        })
        .join('') +
      '</div></div>';
    groups.forEach(function (gname) {
      h +=
        '<div class="card"><div class="kicker">' +
        esc(gname) +
        '</div><ul class="list">' +
        MX.heuristics
          .filter(function (x) {
            return x.group === gname;
          })
          .map(function (x) {
            var r = m.heur[x.id];
            var lv = (r && r.lv) || 1;
            var acc = mtAcc(r);
            var st =
              r && r.m ? '✓ mastered' : 'Level ' + lv + (r && r.st ? ' · ' + r.st + ' of ' + MT_UP + ' in a row' : '');
            return (
              '<li><span><b>' +
              esc(x.name) +
              '</b> <span class="small muted">' +
              st +
              (r && r.h && r.h.length ? ' · ' + acc + '% right lately' : ' · not tried yet') +
              '</span>' +
              '<span class="mt-lvs">' +
              [1, 2, 3]
                .map(function (n) {
                  return (
                    '<button class="chip' +
                    (n === lv && !(r && r.m) ? ' on' : '') +
                    '" data-act="mt-hlv" data-v="' +
                    x.id +
                    ':' +
                    n +
                    '" aria-label="Set level ' +
                    n +
                    '">L' +
                    n +
                    '</button>'
                  );
                })
                .join('') +
              '</span></span>' +
              '<button class="btn ghost small" data-act="mt-heur" data-v="' +
              x.id +
              '">Practise</button></li>'
            );
          })
          .join('') +
        '</ul></div>';
    });
    return (
      h +
      '<p class="small muted">The L1–L3 buttons are for Mum, to set where a method starts. Three misses in a row above level 1 steps a method back down a level. Methods follow the list Singapore schools teach (MOE\'s problem-solving heuristics); "Think of a related problem" mixes problems from the other methods and asks you first which method fits.</p>'
    );
  }
  function mtRecordView() {
    var m = mtState();
    var ts = Object.keys(m.log).sort(function (a, b) {
      return b - a;
    });
    var rs = ui.mt.reset;
    var reset =
      '<div class="card"><div class="kicker">Start again</div><p class="small muted" style="margin:0 0 8px">For Mum: clears your maths progress, for example after Mum has been trying the questions. This cannot be undone.</p><div class="btns">' +
      [
        ['heur', 'Reset heuristics'],
        ['topics', 'Reset topics and placement'],
        ['all', 'Reset all maths']
      ]
        .map(function (o) {
          return rs === o[0]
            ? '<button class="btn small" style="background:#b3261e;border-color:#b3261e" data-act="mt-reset" data-v="' +
                o[0] +
                '">Tap again to ' +
                o[1].toLowerCase() +
                '</button>'
            : '<button class="btn ghost small" data-act="mt-reset" data-v="' + o[0] + '">' + o[1] + '</button>';
        })
        .join('') +
      '</div></div>';
    if (!ts.length) return '<p class="muted">Sessions will be listed here.</p>' + reset;
    return (
      reset +
      '<div class="card"><ul class="list">' +
      ts
        .slice(0, 120)
        .map(function (t) {
          var e = m.log[t];
          var what =
            e.k === 'facts'
              ? 'Facts · ' + esc(mtFactMode(e.mode).name) + ': ' + e.score + ' in a minute'
              : esc(e.label || e.k) + ': ' + e.score + '/' + e.total;
          return (
            '<li style="display:block"><b>' +
            esc(fmtDate(e.d)) +
            (e.n ? ' · Day ' + e.n : '') +
            '</b> — ' +
            what +
            '</li>'
          );
        })
        .join('') +
      '</ul></div>'
    );
  }
  function mtPeek(who) {
    var keep = MT_WHO;
    MT_WHO = who;
    try {
      var l = mtLearning();
      return l.length ? 'Learning: ' + l[0].name : 'All topics mastered';
    } finally {
      MT_WHO = keep;
    }
  }
  // ---------- working space: a whiteboard under each question, drawn with a finger or pencil ----------
  // Strokes are kept as points relative to the board's width, so they survive the page redrawing and a rotated iPad.
  // Clear keeps what it wiped in ink.cleared, so Undo first takes back anything drawn since, then brings the cleared working back.
  function mtInkHTML() {
    var I = ui.mt.ink || (ui.mt.ink = { strokes: [], tool: 'pen', big: false });
    if (!ui.mt.inkOpen)
      return '<div class="btns"><button class="btn ghost small" data-act="mt-ink">✏️ Working space</button></div>';
    return '';
  }
  // The board itself sits beside the question (below it on a narrow screen), so the question stays in view.
  function mtBoardHTML() {
    var I = ui.mt.ink;
    var tool = function (id, lab) {
      return (
        '<button data-act="mt-inktool" data-v="' + id + '" aria-pressed="' + (I.tool === id) + '">' + lab + '</button>'
      );
    };
    return (
      '<div class="mt-board-wrap"><div class="mt-board-bar"><div class="seg" role="group" aria-label="Pen">' +
      tool('pen', '✏️ Pencil') +
      tool('red', '🖍 Red') +
      tool('rub', '🧽 Rubber') +
      '</div>' +
      '<span class="btns" style="flex:none"><button class="btn ghost small" data-act="mt-inkundo">↶ Undo</button><button class="btn ghost small" data-act="mt-inkclear">Clear</button><button class="btn ghost small" data-act="mt-inkbig">' +
      (I.big ? 'Smaller' : 'Bigger') +
      '</button><button class="btn ghost small" data-act="mt-ink">Hide</button></span></div>' +
      '<canvas id="mt-board" class="mt-board' +
      (I.big ? ' big' : '') +
      '" aria-label="Working space: draw your working here"></canvas></div>'
    );
  }
  function mtInkInit() {
    var c = document.getElementById('mt-board');
    if (!c || c._ready) return;
    c._ready = true;
    var I = ui.mt.ink;
    var ctx = c.getContext('2d');
    function size() {
      var r = c.getBoundingClientRect();
      var d = window.devicePixelRatio || 1;
      c.width = Math.round(r.width * d);
      c.height = Math.round(r.height * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      redraw();
    }
    function W() {
      return c.getBoundingClientRect().width || 1;
    }
    function drawStroke(st) {
      var w = W();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalCompositeOperation = st.tool === 'rub' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = st.tool === 'red' ? '#c0392b' : getComputedStyle(c).color || '#222';
      ctx.lineWidth = st.tool === 'rub' ? 22 : 2.6;
      ctx.beginPath();
      st.p.forEach(function (pt, i) {
        var x = pt[0] * w,
          y = pt[1] * w;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      });
      if (st.p.length === 1) ctx.lineTo(st.p[0][0] * w + 0.1, st.p[0][1] * w + 0.1);
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    }
    function redraw() {
      ctx.clearRect(0, 0, c.width, c.height);
      I.strokes.forEach(drawStroke);
    }
    var cur = null;
    function pt(e) {
      var r = c.getBoundingClientRect();
      var w = r.width || 1;
      return [(e.clientX - r.left) / w, (e.clientY - r.top) / w];
    }
    c.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      try {
        c.setPointerCapture(e.pointerId);
      } catch (x) {}
      cur = { tool: I.tool, p: [pt(e)] };
      I.strokes.push(cur);
      drawStroke(cur);
    });
    c.addEventListener('pointermove', function (e) {
      if (!cur) return;
      e.preventDefault();
      cur.p.push(pt(e));
      redraw();
    });
    function end() {
      cur = null;
    }
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    c.addEventListener('pointerleave', end);
    c._redraw = redraw;
    size();
  }
  // ===================== The maths book =====================
  // One book per child, P1 to P6, in MOE's order. Each chapter is one syllabus topic; its lessons come from the CM steps
  // (lessons.js holds the child's reading). Practice is checked as she answers; a miss comes back until she gets it right
  // twice; a mastered chapter comes back for review after 1, 3, 7, 14, 30 and 60 days. Every answer is kept for the record.
  var MBK = null,
    BK_IVL = [1, 3, 7, 14, 30, 60];
  function bkLX() {
    return window.SDLessons || {};
  }
  function bkBuild() {
    if (MBK) return MBK;
    var byId = {},
      seen = {};
    NX.steps.forEach(function (s) {
      byId[s.id] = s;
    });
    MBK = (NX.scope || []).map(function (t, i) {
      var order = {};
      NX.steps.forEach(function (s, k) {
        order[s.id] = k;
      });
      var ids = (t.steps || [])
        .filter(function (id) {
          return byId[id] && !seen[id];
        })
        .sort(function (a, b) {
          return order[a] - order[b];
        });
      if (!ids.length)
        ids = (t.steps || []).filter(function (id) {
          return byId[id];
        });
      ids.forEach(function (id) {
        seen[id] = 1;
      });
      var lessons = [];
      ids.forEach(function (id) {
        var L = bkLX()[id];
        if (L && L.length)
          L.forEach(function (l, k) {
            var o = { key: id + ':' + k, step: id };
            for (var x in l) o[x] = l[x];
            lessons.push(o);
          });
        else lessons.push({ key: id + ':0', step: id, title: byId[id].name, mum: true });
      });
      return {
        id: t.cid || 'c' + i,
        i: i,
        lv: t.lv,
        strand: t.strand,
        name: t.name,
        steps: ids.map(function (id) {
          return byId[id];
        }),
        mt: (t.mt || []).filter(function (x) {
          return !!mtTopic(x);
        }),
        lessons: lessons
      };
    });
    return MBK;
  }
  function bkChap(id) {
    return (
      bkBuild().filter(function (c) {
        return c.id === id;
      })[0] || null
    );
  }
  function bkChOfTopic(tid) {
    return (
      bkBuild().filter(function (c) {
        return c.mt.indexOf(tid) >= 0;
      })[0] || null
    );
  }
  function bkSt() {
    var m = mtState();
    var b = m.bk || (m.bk = {});
    if (!b.ch) b.ch = {};
    if (!b.mq) b.mq = [];
    if (!b.q) b.q = [];
    if (!b.days) b.days = {};
    return b;
  }
  function bkRec(id) {
    var b = bkSt();
    var r = b.ch[id] || (b.ch[id] = { li: 0, h: [] });
    if (!r.h) r.h = [];
    return r;
  }
  function bkAddDays(n) {
    var d = new Date();
    d.setDate(d.getDate() + n);
    return (
      d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
    );
  }
  function bkAcc(h) {
    if (!h || !h.length) return null;
    return Math.round(
      (100 *
        h.reduce(function (s, x) {
          return s + x;
        }, 0)) /
        h.length
    );
  }
  // known: placed above it or marked by Mum; mastered/slipping: learnt here; trouble: under 70% over 5 or more answers.
  function bkStatus(c) {
    var b = bkSt(),
      r = b.ch[c.id];
    if (r && r.known) return 'known';
    if (r && r.m) return r.slip ? 'slipping' : 'mastered';
    if (b.start && c.lv < b.start && !(r && r.known === false)) return 'known';
    if (!(r && r.known === false) && !(r && (r.li || r.h.length)) && c.mt.length && c.mt.every(mtMastered))
      return 'known';
    if (r && r.h.length >= 5 && bkAcc(r.h.slice(-10)) < 70) return 'trouble';
    if (r && (r.li || r.h.length)) return 'learning';
    return 'new';
  }
  var BK_LBL = {
    known: 'Known',
    mastered: 'Mastered',
    slipping: 'Slipping: reviewing',
    trouble: 'Needs more practice',
    learning: 'Learning',
    new: 'Not started'
  };
  function bkDone(c) {
    var s = bkStatus(c);
    return s === 'known' || s === 'mastered' || s === 'slipping';
  }
  function bkCurrent() {
    return (
      bkBuild().filter(function (c) {
        return !bkDone(c);
      })[0] || null
    );
  }
  function bkNextLesson(c) {
    var r = bkRec(c.id);
    return c.lessons[r.li] || null;
  }

  // ---------- questions ----------
  // A book answer like "2/7 of a dollar", "x = 5", "$18" or "12 1/2%" is checked by its number; anything else
  // (two numbers, words, drawings) is done on paper and marked by her against the answer.
  function bkQ(pair) {
    var q = pair[0],
      a = pair[1],
      s = String(a);
    if (typeof a === 'number') return { q: q, a: MX.F(a), show: s };
    var rt = s.match(/^\s*(\d+)\s*:\s*(\d+)\s*$/);
    if (rt) return { q: q, ratio: [+rt[1], +rt[2]], show: rt[1] + ' : ' + rt[2] };
    var m = s.match(/^\s*(?:[a-z]\s*=\s*)?\$?\s*(\d+(?:\.\d+)?(?:\s+\d+\/\d+)?(?:\/\d+)?)\s*%?\s*([a-zA-Z¢.'²³° ]*)$/);
    if (m && !/,|\band\b|\bor\b/.test(s) && (!m[2] || !/\d/.test(m[2]))) {
      var p = MX.parse(m[1]);
      if (p) {
        var rw = p.raw,
          g = function (x, y) {
            return y ? g(y, x % y) : x;
          };
        if (rw && rw.d && g(rw.n, rw.d) !== 1) return { q: q, a: p.f, show: s, den: rw.d };
        return { q: q, a: p.f, show: s, simplest: /\//.test(m[1]) };
      }
    }
    return { q: q, self: true, show: s };
  }
  function bkPool(c, upto) {
    var p = [],
      r = bkRec(c.id),
      lim = upto != null ? Math.max(upto + 1, r.li) : r.li;
    // Until every lesson is read, practise only what the lessons read so far (and the one open now) have taught.
    if (lim < c.lessons.length) {
      c.lessons.slice(0, lim).forEach(function (L) {
        // fresh questions first; the lesson's own Try it questions only when a lesson has no others
        if (L.more && L.more.length)
          L.more.forEach(function (x, j) {
            p.push({ k: 'm', id: L.key, j: j, w: 2 });
          });
        else
          (L.try || []).forEach(function (x, j) {
            p.push({ k: 'y', id: L.key, j: j, w: 1 });
          });
        if (L.mum) {
          var st = bkStep(L.step);
          if (st.sums) p.push({ k: 'g', id: L.step, w: 3 });
          if (st.book)
            st.book.items.forEach(function (x, j) {
              if (x[1] !== '') p.push({ k: 'b', id: L.step, j: j, w: 1 });
            });
        }
        (L.book || []).forEach(function (j) {
          p.push({ k: 'b', id: L.step, j: j, w: 1 });
        });
      });
      if (p.length) return p;
    }
    c.lessons.forEach(function (L) {
      (L.more || []).forEach(function (x, j) {
        p.push({ k: 'm', id: L.key, j: j, w: 1 });
      });
    });
    c.mt.forEach(function (tid) {
      p.push({ k: 't', id: tid, w: 4 });
    });
    c.steps.forEach(function (s) {
      if (s.sums) p.push({ k: 'g', id: s.id, w: c.mt.length ? 1 : 4 });
      if (s.book)
        s.book.items.forEach(function (x, j) {
          if (x[1] !== '') p.push({ k: 'b', id: s.id, j: j, w: 1 });
        });
      if (s.oral)
        s.oral.items.forEach(function (x, j) {
          p.push({ k: 'o', id: s.id, j: j, w: 1 });
        });
    });
    return p;
  }
  function bkStep(id) {
    return NX.steps.filter(function (s) {
      return s.id === id;
    })[0];
  }
  function bkMakeFrom(c, src) {
    if (src.k === 't') {
      var it = mtMake('t', src.id);
      it.ch = c.id;
      return it;
    }
    if (src.k === 'y') {
      var LL = c.lessons.filter(function (l) {
        return l.key === src.id;
      })[0];
      return { kind: 'x', id: 'y:' + src.id + ':' + src.j, ch: c.id, Q: bkQ(LL.try[src.j]) };
    }
    if (src.k === 'm') {
      var LM = c.lessons.filter(function (l) {
        return l.key === src.id;
      })[0];
      return { kind: 'x', id: 'm:' + src.id + ':' + src.j, ch: c.id, Q: bkQ(LM.more[src.j]) };
    }
    var s = bkStep(src.id),
      pair;
    if (src.k === 'g') {
      var l = NX.sumsFor(s);
      if (!l.length) return null;
      pair = l[Math.floor(Math.random() * l.length)];
    } else pair = (src.k === 'b' ? s.book : s.oral).items[src.j];
    return {
      kind: 'x',
      id: src.k + ':' + src.id + ':' + (src.j == null ? '' : src.j),
      ch: c.id,
      oral: src.k === 'o',
      Q: bkQ(pair)
    };
  }
  // n questions from a chapter: weighted, book exercises she has not yet got right first, no repeats in one set.
  function bkItems(c, n, upto) {
    var pool = bkPool(c, upto),
      r = bkRec(c.id),
      ok = r.ok || {},
      out = [],
      used = {};
    if (!pool.length) return out;
    for (var tries = 0; out.length < n && tries < n * 8; tries++) {
      var cand = pool.filter(function (x) {
        return x.k === 't' || x.k === 'g' || !used[x.k + x.id + x.j];
      });
      if (!cand.length) break;
      var fresh = cand.filter(function (x) {
        return x.k === 't' || x.k === 'g' || !ok[x.k + ':' + x.id + ':' + x.j];
      });
      if (fresh.length) cand = fresh;
      if (!cand.length) break;
      var tot = cand.reduce(function (s, x) {
          return s + x.w;
        }, 0),
        pk = Math.random() * tot,
        sel = cand[0];
      for (var i = 0; i < cand.length; i++) {
        pk -= cand[i].w;
        if (pk <= 0) {
          sel = cand[i];
          break;
        }
      }
      var it = bkMakeFrom(c, sel);
      if (!it) continue;
      used[sel.k + sel.id + sel.j] = 1;
      out.push(it);
    }
    return out;
  }
  function bkDue() {
    var t = today();
    return bkBuild().filter(function (c) {
      var r = bkSt().ch[c.id];
      return r && r.m && r.due && r.due <= t;
    });
  }
  // Recap: three questions on the last lesson she read.
  function bkRecapItems() {
    var b = bkSt();
    var c = b.last && bkChap(b.last.ch);
    return c
      ? bkItems(c, 3).map(function (it) {
          it.recap = true;
          return it;
        })
      : [];
  }
  // Practice: misses first (up to 3), reviews that are due (up to 2), a heuristic from P4 on, the rest on her chapter.
  function bkPracticeItems() {
    var b = bkSt(),
      items = [],
      c = bkCurrent();
    b.mq.slice(0, 3).forEach(function (x, k) {
      var it = x.Q
        ? { kind: 'x', id: x.id, ch: x.ch, Q: x.Q, mq: k }
        : x.kind === 't' && mtTopic(x.id)
          ? mtMake('t', x.id)
          : null;
      if (it) {
        it.ch = x.ch;
        it.mq = k;
        items.push(it);
      }
    });
    bkDue()
      .slice(0, 2)
      .forEach(function (rc) {
        var it = bkItems(rc, 1)[0];
        if (it) {
          it.review = true;
          items.push(it);
        }
      });
    var heur = c && c.lv >= 4 ? 1 : 0;
    if (c) items = items.concat(bkItems(c, Math.max(3, 10 - items.length - heur)));
    if (heur) {
      var m = mtState();
      var hs = MX.heuristics.slice().sort(function (a, b2) {
        var ra = m.heur[a.id] || {},
          rb = m.heur[b2.id] || {};
        if (!!ra.m !== !!rb.m) return ra.m ? 1 : -1;
        return String(ra.seen || '') < String(rb.seen || '') ? -1 : 1;
      });
      items.push(mtMake('h', hs[0].id));
    }
    return items;
  }
  // After every answer: the record, the chapter's score, the misses list and reviews.
  function bkAfter(R, it, first) {
    var b = bkSt(),
      c = it.ch ? bkChap(it.ch) : it.kind === 't' ? bkChOfTopic(it.id) : null;
    b.q.push({
      t: Date.now(),
      d: today(),
      ch: c ? c.id : '',
      k: it.kind === 'h' ? 'h' : R.kind === 'lesson' ? 'try' : R.kind,
      q: it.Q.q,
      a: it.Q.show + (it.Q.unit ? ' ' + it.Q.unit : ''),
      typed: R.lastTyped || '',
      ok: first ? 1 : 0,
      help: R.helped ? 1 : 0,
      rv: it.review ? 1 : 0
    });
    if (b.q.length > 5000) b.q = b.q.slice(-5000);
    if (!c) return;
    var r = bkRec(c.id);
    r.seen = today();
    r.h.push(first ? 1 : 0);
    if (r.h.length > 12) r.h = r.h.slice(-12);
    if (first && it.kind === 'x') {
      r.ok = r.ok || {};
      r.ok[it.id] = 1;
    }
    if (it.review) {
      if (first) {
        var k = BK_IVL.indexOf(r.ivl || 1);
        r.ivl = BK_IVL[Math.min(BK_IVL.length - 1, k + 1)];
        r.slip = false;
      } else {
        r.ivl = 1;
        r.slip = true;
      }
      r.due = bkAddDays(r.ivl);
    }
    if (
      !r.m &&
      r.li >= c.lessons.length &&
      r.h.length >= 3 &&
      r.h.slice(-3).every(function (x) {
        return x;
      })
    ) {
      r.m = true;
      r.ivl = 1;
      r.due = bkAddDays(1);
      r.mdate = today();
      R.ups = R.ups || [];
      R.ups.push(c.name + ': mastered');
    }
    if (r.m && !it.review && r.h.length >= 2 && !r.h[r.h.length - 1] && !r.h[r.h.length - 2]) {
      r.slip = true;
      r.due = today();
    }
    if (it.mq != null && b.mq[it.mq]) {
      var e = b.mq[it.mq];
      if (first) {
        e.need--;
        if (e.need <= 0) b.mq.splice(it.mq, 1);
      } else e.need = 2;
      R.items.forEach(function (x) {
        if (x.mq != null && x.mq > it.mq && first && e.need <= 0) x.mq--;
      });
    } else if (!first && it.kind !== 'h') {
      var dup = b.mq.some(function (x) {
        return x.q === it.Q.q;
      });
      if (!dup)
        b.mq.push(
          it.kind === 'x'
            ? { ch: c.id, id: it.id, Q: it.Q, q: it.Q.q, need: 2, d: today() }
            : { ch: c.id, kind: 't', id: it.id, q: it.Q.q, need: 2, d: today() }
        );
      if (b.mq.length > 30) b.mq = b.mq.slice(-30);
    }
  }
  function bkDay() {
    var b = bkSt(),
      d = today();
    return b.days[d] || (b.days[d] = {});
  }
  function bkMarkRead(c, L) {
    var b = bkSt(),
      r = bkRec(c.id),
      k = c.lessons.indexOf(L);
    if (k >= r.li) r.li = k + 1;
    b.last = { ch: c.id, key: L.key };
    var dd = bkDay();
    dd.lesson = dd.lesson || [];
    if (dd.lesson.indexOf(L.key) < 0) dd.lesson.push(L.key);
    b.q.push({ t: Date.now(), d: today(), ch: c.id, k: 'lesson', q: L.title });
  }

  // ---------- views ----------
  function bkStartPicker() {
    return (
      '<div class="card"><div class="kicker">Getting started</div><h3>Where does ' +
      esc(mtWhoName()) +
      '\'s maths book start?</h3><p class="small muted" style="margin:0 0 10px">Everything before this level is counted as known. You can mark any chapter known or not known later, and the placement checks in each level still work.</p><div class="nm-lvls">' +
      [1, 2, 3, 4, 5, 6]
        .map(function (y) {
          return '<button class="btn ghost" data-act="bk-start" data-v="' + y + '">' + esc(nmYr(y)) + '</button>';
        })
        .join('') +
      '</div></div>'
    );
  }
