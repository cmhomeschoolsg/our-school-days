  // ---------- Number (the younger girl): Charlotte Mason arithmetic, Stephens' order with MOE add-ins (steps come from number.js) ----------
  // Mum's lesson card (Math with Mom) shows the step she is on, how to teach it, and sums to say aloud.
  // The younger girl's quick sums (Math practice) are short rounds of facts from the steps she has done: no hints, and a
  // wrong answer is not corrected and accepted; she simply gets a fresh question, and the missed fact comes back later.
  var NX = window.SDNumber || {
    steps: [],
    sumsFor: function () {
      return [];
    }
  };
  var NM_N = 10; // questions in one quick round
  function nmState(who) {
    var all = S.nm || (S.nm = {});
    var m = all[who] || (all[who] = {});
    if (!m.known) m.known = {};
    if (!m.log) m.log = {};
    if (!m.miss) m.miss = {};
    return m;
  }
  function nmIdx(id) {
    for (var i = 0; i < NX.steps.length; i++) if (NX.steps[i].id === id) return i;
    return -1;
  }
  function nmCur(who) {
    var m = nmState(who);
    var i = nmIdx(m.at);
    return i < 0 ? null : NX.steps[i];
  }
  function nmName(who) {
    return who.charAt(0).toUpperCase() + who.slice(1);
  }
  function nmYr(y) {
    return 'Age ' + (y + 5) + ' · P' + y;
  }
  function nmTag(s) {
    var t = nmYr(s.year) + ' · ' + (s.src === 'moe' ? 'MOE add-in' : s.src === 'stephens' ? 'Stephens' : s.ref || '');
    if (s.moe) t += ' · MOE ' + s.moe;
    return t;
  }
  function nmLog(who, e) {
    var m = nmState(who);
    var d = cur();
    e.d = today();
    e.n = d ? d.n : 0;
    m.log[String(Date.now())] = e;
  }
  function nmPeek(who) {
    var s = nmCur(who);
    return s ? 'Now: ' + s.name : 'Choose where to start';
  }
  function nmQPeek(who) {
    return nmPool(who).length ? NM_N + ' quick sums' : 'Starts after the first number lessons';
  }

  // Steps whose facts she may be asked: every step before the current one (done or known), and the current one.
  function nmPool(who) {
    var m = nmState(who);
    var i = nmIdx(m.at);
    if (i < 0) return [];
    return NX.steps.slice(0, i + 1).filter(function (s) {
      return !!s.facts;
    });
  }
  function nmFact(who) {
    var m = nmState(who);
    var pool = nmPool(who);
    var cs = nmCur(who);
    var keys = Object.keys(m.miss).filter(function (k) {
      return k[0] !== '=' && m.miss[k] > 0;
    });
    if (keys.length && Math.random() < 0.3) {
      var k = keys[Math.floor(Math.random() * keys.length)];
      if (m.miss['=' + k] != null) return [k, m.miss['=' + k]];
    }
    // Half the round from the step she is on (if it has facts), the rest from earlier steps.
    var s =
      cs && cs.facts && (Math.random() < 0.5 || pool.length === 1) ? cs : pool[Math.floor(Math.random() * pool.length)];
    return s.facts();
  }

  // ---------- Mum's lesson card ----------
  function nmSheet(tickId, who) {
    who = who || 'emily';
    ui.nm = ui.nm || {};
    var m = nmState(who);
    var v = ui.nm.view || 'now';
    var tabs =
      '<div class="seg" role="group" aria-label="Number">' +
      [
        ['now', 'Lesson'],
        ['steps', 'All steps'],
        ['kit', 'Supplies'],
        ['scope', 'Scope'],
        ['record', 'Record']
      ]
        .map(function (o) {
          return (
            '<button data-act="nm-view" data-v="' + o[0] + '" aria-pressed="' + (v === o[0]) + '">' + o[1] + '</button>'
          );
        })
        .join('') +
      '</div>';
    var body;
    if (!nmCur(who))
      body =
        v === 'scope'
          ? '<div class="btns"><button class="btn ghost small" data-act="nm-view" data-v="now">Back to choosing where to start</button></div>' +
            nmScopeView(who)
          : nmPlaceView(who) +
            '<div class="btns"><button class="btn ghost small" data-act="nm-view" data-v="scope">See the scope and sequence</button></div>';
    else
      body =
        tabs +
        (v === 'steps'
          ? nmStepsView(who)
          : v === 'kit'
            ? nmKitView(who)
            : v === 'scope'
              ? nmScopeView(who)
              : v === 'record'
                ? nmRecordView(who)
                : nmLessonView(tickId, who));
    body +=
      '<details class="nm-about"><summary class="small muted">About the sources</summary>' +
      '<p class="small muted">Order and method: ' +
      esc(NX.source || '') +
      ". Later steps come from Ray's Practical Arithmetic (and Ray's New Practical for the fraction exercises), with mental arithmetic from Ray's New Intellectual Arithmetic, Hall & Stevens' Lessons in Experimental and Practical Geometry and Hall & Knight's Elementary Algebra; each lesson names its book. Steps marked \"MOE add-in\" bring in topics MOE's 2021 Primary Mathematics Syllabus asks for that the books don't cover, taught the same hands-on way.</p>" +
      '</details>';
    return { title: 'Number · ' + nmName(who), who: who, body: body };
  }
  // Supplies: what each year's lessons use, ticked off as Mum gets them. Shared by both girls.
  function nmHave() {
    if (!S.nmHave) S.nmHave = { protractor: 1, setsq: 1, compass: 1 };
    return S.nmHave;
  }
  function nmKitView(who) {
    var have = nmHave(),
      s = nmCur(who),
      cy = s ? s.year : 1,
      names = {};
    NX.steps.forEach(function (x) {
      names[x.id] = x.name;
    });
    var need = [];
    (NX.supplies || []).forEach(function (g) {
      if (g.year >= cy)
        g.items.forEach(function (it) {
          if (!have[it.id]) need.push(it.name);
        });
    });
    var h =
      '<div class="card"><p class="small" style="margin:0">Things the lessons use, by the year they first come up. Tick what you have; it counts for both girls. ' +
      (need.length
        ? 'Still to get for ' + esc(nmName(who)) + "'s remaining years: <b>" + need.length + '</b>.'
        : 'You have everything for ' + esc(nmName(who)) + "'s remaining years.") +
      '</p></div>';
    (NX.supplies || []).forEach(function (g) {
      h +=
        '<div class="card"><div class="kicker">' +
        esc(nmYr(g.year)) +
        (g.year === cy ? ' · ' + esc(nmName(who)) + ' is here' : g.year < cy ? ' · done' : '') +
        '</div><ul class="nm-kit">' +
        g.items
          .map(function (it) {
            var on = !!have[it.id];
            var used = it.steps
              .filter(function (id) {
                return names[id];
              })
              .map(function (id) {
                return names[id];
              });
            return (
              '<li><button class="nm-kitbox" data-act="nm-have" data-v="' +
              it.id +
              '" aria-pressed="' +
              on +
              '">' +
              (on ? '✓' : '') +
              '</button><div><div>' +
              esc(it.name) +
              (it.buy && !on ? ' <span class="small muted">· to buy</span>' : '') +
              '</div><div class="small muted">Used in: ' +
              esc(used.slice(0, 4).join(', ')) +
              (used.length > 4 ? ' and more' : '') +
              '</div></div></li>'
            );
          })
          .join('') +
        '</ul></div>';
    });
    return h;
  }
  // Placement: Mum asks a few sums from each step in turn; the first step she cannot yet do is where lessons start.
  function nmPlaceView(who) {
    if (!ui.nm.placeYr)
      return (
        '<div class="card"><div class="kicker">Getting started</div><h3>Where is ' +
        esc(nmName(who)) +
        ' in maths now?</h3>' +
        '<p class="small muted" style="margin:0 0 10px">Pick the level she is working at. You will then ask her a few sums from the start of that level; the first thing she cannot yet do is where her lessons begin.</p><div class="nm-lvls">' +
        [1, 2, 3, 4, 5, 6]
          .map(function (y) {
            return '<button class="btn ghost" data-act="nm-place-yr" data-v="' + y + '">' + esc(nmYr(y)) + '</button>';
          })
          .join('') +
        '</div></div>'
      );
    var i = ui.nm.placeI || 0;
    var s = NX.steps[i];
    if (!s) {
      return '<div class="card"><p>She knows every step here.</p></div>';
    }
    var sums =
      ui.nm.placeSums && ui.nm.placeSums.id === s.id
        ? ui.nm.placeSums.list
        : (ui.nm.placeSums = {
            id: s.id,
            list: (NX.sumsFor(s).length
              ? NX.sumsFor(s)
              : s.book
                ? s.book.items.filter(function (x) {
                    return x[1] !== '';
                  })
                : []
            ).slice(0, 4)
          }).list;
    return (
      '<div class="card"><div class="kicker">Where to start · step ' +
      (i + 1) +
      ' of ' +
      NX.steps.length +
      '</div><h3>' +
      esc(s.name) +
      '</h3>' +
      '<p class="small muted" style="margin:0 0 8px">' +
      esc(nmTag(s)) +
      ". Ask her these (aloud, or on paper for written sums). If she answers them all readily, go on to the next step. The first step she can't yet do is where her lessons begin.</p>" +
      (sums.length
        ? '<ol class="nm-sums">' +
          sums
            .map(function (x) {
              return '<li>' + esc(x[0]) + ' <b class="nm-ans">' + esc(String(x[1])) + '</b></li>';
            })
            .join('') +
          '</ol>'
        : '<p class="small">' + esc(s.how[0]) + '</p>') +
      '<div class="btns"><button class="btn" data-act="nm-place" data-v="knows">She knows this</button><button class="btn ghost" data-act="nm-place" data-v="start">Start here</button>' +
      (i ? '<button class="btn ghost small" data-act="nm-place" data-v="back">Back</button>' : '') +
      '</div>' +
      '<p class="small muted" style="margin:10px 0 0"><button class="linkbtn" data-act="nm-place-lvl">Choose a different level</button></p></div>'
    );
  }
  // Open-and-go lesson: one difficulty, four timed parts, answers hidden until asked for.
  function nmPlanView(tickId, who, s) {
    var m = nmState(who),
      i = nmIdx(s.id),
      li = Math.min((m.li || {})[s.id] || 0, s.plan.length - 1),
      L = s.plan[li];
    function item(x) {
      if ((x[0] === 'book' || x[0] === 'oral') && typeof x[1] === 'number') {
        var src = x[0] === 'book' ? s.book : s.oral;
        return src.items[x[1]];
      }
      return x;
    }
    var show = ui.nm.ans === s.id + ':' + li;
    function list(xs, open) {
      return (
        '<ol class="nm-sums">' +
        xs
          .map(function (x) {
            var it = item(x);
            return (
              '<li>' +
              esc(it[0]) +
              (it[1] !== ''
                ? ' <b class="nm-ans' + (show || open ? '' : ' nm-hide') + '">' + esc(String(it[1])) + '</b>'
                : '') +
              '</li>'
            );
          })
          .join('') +
        '</ol>'
      );
    }
    var srcs = [];
    L.slate.forEach(function (x) {
      var r = x[0] === 'book' ? s.book.ref : x[0] === 'oral' ? s.oral.ref : '';
      if (r && srcs.indexOf(r) < 0) srcs.push(r);
    });
    var last = li === s.plan.length - 1,
      nxt = NX.steps[i + 1];
    var h =
      '<div class="card nm-plan"><div class="kicker">' +
      esc(nmYr(s.year)) +
      ' · ' +
      esc(s.name) +
      '</div>' +
      '<h3>Lesson ' +
      (li + 1) +
      ' of ' +
      s.plan.length +
      ': ' +
      esc(L.title) +
      '</h3>' +
      '<p class="small muted" style="margin:0">About 20 minutes · Have ready: ' +
      esc(L.ready) +
      '</p></div>' +
      '<div class="card nm-sec"><div class="nm-ph"><span>1</span>Warm-up <em>3 min · aloud</em></div>' +
      list(L.warm, true) +
      '</div>' +
      '<div class="card nm-sec"><div class="nm-ph"><span>2</span>The new idea <em>7 min</em></div><ul class="nm-idea">' +
      L.idea
        .map(function (x) {
          return (
            '<li><b>' +
            (x[0] === 'do' ? 'Do' : x[0] === 'say' ? 'Say' : 'Ask') +
            '</b> ' +
            esc(x[1]) +
            (x[2] ? '<div class="small muted">She should find: ' + esc(x[2]) + '</div>' : '') +
            '</li>'
          );
        })
        .join('') +
      '</ul></div>' +
      '<div class="card nm-sec"><div class="nm-ph"><span>3</span>On her slate <em>8 min</em></div>' +
      list(L.slate) +
      '<p class="small muted" style="margin:4px 0 8px">From ' +
      esc(srcs.join('; ')) +
      '. A sum is right or wrong: if wrong, she does not rework it; give her the next one.</p>' +
      '<div class="btns"><button class="btn ghost small" data-act="nm-ans" data-v="' +
      s.id +
      ':' +
      li +
      '">' +
      (show ? 'Hide answers' : 'Show answers') +
      '</button></div></div>' +
      '<div class="card nm-sec"><div class="nm-ph"><span>4</span>Tell back <em>2 min</em></div><p style="margin:0">' +
      esc(L.tell) +
      '</p></div>' +
      '<div class="card"><div class="btns">' +
      tickButton(tickId, 'Lesson done', 'Lesson done today') +
      (!last
        ? '<button class="btn ghost" data-act="nm-li" data-v="1">Next lesson</button>'
        : nxt
          ? '<button class="btn ghost" data-act="nm-next">She has it: on to ' + esc(nxt.name) + '</button>'
          : '') +
      (li > 0 ? '<button class="btn ghost small" data-act="nm-li" data-v="-1">Back a lesson</button>' : '') +
      '</div>' +
      '<p class="small muted" style="margin:8px 0 0">Not sure yet? Do the same lesson again tomorrow with the next exercises under "More practice".</p></div>';
    return h;
  }
  function nmLessonView(tickId, who, foot) {
    var m = nmState(who);
    var s = nmCur(who);
    var i = nmIdx(s.id);
    if (false && s.plan && !ui.nm.more)
      return (
        nmPlanView(tickId, who, s) +
        '<div class="btns"><button class="btn ghost small" data-act="nm-more">More practice and step notes</button></div>'
      );
    if (!ui.nm.sums || ui.nm.sums.id !== s.id) ui.nm.sums = { id: s.id, list: NX.sumsFor(s) };
    var sums = ui.nm.sums.list;
    var h =
      '<div class="card"><div class="kicker">' +
      esc(nmTag(s)) +
      (foot ? '' : ' · step ' + (i + 1) + ' of ' + NX.steps.length) +
      '</div><h3>' +
      esc(s.name) +
      '</h3>' +
      '<p class="small" style="margin:0 0 6px"><b>Things to hand:</b> ' +
      esc(s.objects) +
      '</p>' +
      (NX.steps[i + 1] && !foot
        ? '<p class="small muted" style="margin:0 0 6px"><b>Coming up:</b> ' +
          NX.steps
            .slice(i + 1, i + 3)
            .map(function (x) {
              return esc(x.name) + ' (' + esc(x.objects) + ')';
            })
            .join('; ') +
          '</p>'
        : '') +
      '<ul class="nm-how">' +
      s.how
        .map(function (x) {
          return '<li>' + esc(x) + '</li>';
        })
        .join('') +
      '</ul>' +
      (s.adapt ? '<p class="small muted" style="margin:6px 0 0">' + esc(s.adapt) + '</p>' : '') +
      '</div>';
    function nmBookCard(bk, key, act, kick, note) {
      var bp = (m.bp || (m.bp = {}))[key] || 0;
      var bi = bk.items.slice(bp, bp + 5);
      return (
        '<div class="card"><div class="kicker">' +
        kick +
        esc(bk.ref) +
        '</div><p class="small muted" style="margin:0 0 6px">' +
        note +
        'Exercises ' +
        (bp + 1) +
        '–' +
        (bp + bi.length) +
        ' of ' +
        bk.items.length +
        ", in the book's order." +
        (bi.some(function (x) {
          return x[1] !== '';
        })
          ? ' Answers are in bold for you.'
          : '') +
        '</p>' +
        '<ol class="nm-sums" start="' +
        (bp + 1) +
        '">' +
        bi
          .map(function (x) {
            return (
              '<li>' + esc(x[0]) + (x[1] !== '' ? ' <b class="nm-ans">' + esc(String(x[1])) + '</b>' : '') + '</li>'
            );
          })
          .join('') +
        '</ol>' +
        '<div class="btns"><button class="btn ghost small" data-act="' +
        act +
        '">' +
        (bp + 5 >= bk.items.length ? 'Back to the first exercises' : 'Next exercises') +
        '</button></div></div>'
      );
    }
    if (s.book) h += nmBookCard(s.book, s.id, 'nm-book', 'From the book · ', '');
    if (s.oral)
      h += nmBookCard(
        s.oral,
        s.id + ':oral',
        'nm-oral',
        'Mental arithmetic · ',
        'Said aloud, no slate: she works it in her head and tells you how. '
      );
    if (sums.length)
      h +=
        '<div class="card"><div class="kicker">' +
        (s.book ? 'More sums (made by the app)' : 'Sums to say aloud') +
        '</div><p class="small muted" style="margin:0 0 6px">One step at a time, with things in her hands first and then without. Answers are in bold for you.</p>' +
        '<ol class="nm-sums">' +
        sums
          .map(function (x) {
            return '<li>' + esc(x[0]) + ' <b class="nm-ans">' + esc(String(x[1])) + '</b></li>';
          })
          .join('') +
        '</ol>' +
        '<div class="btns"><button class="btn ghost small" data-act="nm-new">New sums</button></div></div>';
    if (foot) return h + foot;
    h +=
      '<div class="card"><p class="small muted" style="margin:0 0 8px">About 20 minutes, then something restful. A step can take several days; move on when she does it easily (for the early steps, without the things in her hands).</p><div class="btns">' +
      tickButton(tickId, 'Lesson done', 'Lesson done today') +
      (i < NX.steps.length - 1 ? '<button class="btn ghost" data-act="nm-next">She has it: next step</button>' : '') +
      (i > 0 ? '<button class="btn ghost small" data-act="nm-prev">Back a step</button>' : '') +
      '</div></div>';
    return h;
  }
  function nmStepsView(who) {
    var m = nmState(who);
    var ci = nmIdx(m.at);
    var yr = 0;
    var h =
      '<div class="card"><p class="small muted" style="margin:0 0 8px">Tap a step to make it the current lesson.</p><ul class="list nm-list">';
    NX.steps.forEach(function (s, i) {
      if (s.year !== yr) {
        yr = s.year;
        h += '<li class="nm-yr">' + nmYr(yr) + '</li>';
      }
      var mark = i < ci ? '✓' : i === ci ? '▶' : '';
      h +=
        '<li><button class="nm-step' +
        (i === ci ? ' on' : '') +
        '" data-act="nm-go" data-v="' +
        i +
        '"><span class="nm-mk">' +
        mark +
        '</span> ' +
        esc(s.name) +
        (s.src === 'moe' ? ' <span class="small muted">MOE add-in</span>' : '') +
        (m.known[s.id] ? ' <span class="small muted">' + esc(m.known[s.id]) + '</span>' : '') +
        '</button></li>';
    });
    h +=
      '</ul></div><div class="btns"><button class="btn ghost small" data-act="nm-replace">Choose where to start again</button></div>';
    return h;
  }

  // Scope and sequence: every MOE topic P1–P6 by age, whether a CM lesson, an MOE add-in, trainer practice or nothing yet covers it,
  // and how far she has got with the lessons that do.
  // Progress from the maths trainer: done when every trainer topic for it is mastered, started once any has been practised.
  function nmMtProg(who, t) {
    if (!t.mt || !t.mt.length) return '';
    var rec = ((S.mt || {})[who] || {}).topics || {};
    if (
      t.mt.every(function (id) {
        return rec[id] && rec[id].m;
      })
    )
      return 'done';
    return t.mt.some(function (id) {
      return !!rec[id];
    })
      ? 'now'
      : '';
  }
  function nmScopeInfo(who, t) {
    var m = nmState(who);
    var ci = nmIdx(m.at);
    if (t.steps.length) {
      var idx = t.steps.map(nmIdx);
      var srcs = t.steps.map(function (id) {
        return NX.steps[nmIdx(id)].src;
      });
      var cm = srcs.some(function (x) {
          return x !== 'moe';
        }),
        add =
          srcs.indexOf('moe') >= 0 ||
          t.steps.some(function (id) {
            var s = NX.steps[nmIdx(id)];
            return !!(s.adapt && s.moe);
          });
      var done =
          ci >= 0 &&
          idx.every(function (i) {
            return i < ci;
          }),
        started =
          ci >= 0 &&
          idx.some(function (i) {
            return i <= ci;
          });
      var mp = nmMtProg(who, t);
      return {
        kind: cm ? 'cm' : 'add',
        label: cm ? (add ? 'CM lesson + MOE add-in' : 'CM lesson') : 'MOE add-in lesson',
        prog: done || mp === 'done' ? 'done' : started || mp === 'now' ? 'now' : ''
      };
    }
    if (t.mt && t.mt.length) return { kind: 'prac', label: 'Trainer practice only', prog: nmMtProg(who, t) };
    return { kind: 'gap', label: 'Not built yet', prog: '' };
  }
  function nmScopeView(who) {
    var SC = NX.scope || [];
    var n = { cm: 0, add: 0, prac: 0, gap: 0 },
      part = 0,
      done = 0;
    SC.forEach(function (t) {
      var i = nmScopeInfo(who, t);
      n[i.kind]++;
      if (t.part) part++;
      if (i.prog === 'done') done++;
    });
    var h =
      '<div class="card"><div class="kicker">MOE P1–P6 · ' +
      SC.length +
      ' topics</div>' +
      '<div class="nm-legend"><span><i class="nm-dot cm"></i>CM lesson ' +
      n.cm +
      '</span><span><i class="nm-dot add"></i>MOE add-in lesson ' +
      n.add +
      '</span><span><i class="nm-dot prac"></i>Trainer practice only ' +
      n.prac +
      '</span><span><i class="nm-dot gap"></i>Not built yet ' +
      n.gap +
      '</span></div>' +
      '<p class="small muted" style="margin:6px 0 0">◐ = lessons cover only part of the topic (' +
      part +
      '). ✓ = ' +
      nmName(who) +
      ' has finished it (' +
      done +
      '); ▶ = she is working on it. Ticks come from her number lessons and her maths trainer. P1 content at 6, P6 content by 11, PSLE at 12.</p></div>';
    var age = -1;
    SC.forEach(function (t) {
      if (t.age !== age) {
        if (age >= 0) h += '</ul></div>';
        age = t.age;
        h +=
          '<div class="card"><div class="kicker">Age ' +
          age +
          ' · P' +
          t.lv +
          ' content</div><ul class="list nm-scope">';
      }
      var i = nmScopeInfo(who, t);
      h +=
        '<li><i class="nm-dot ' +
        i.kind +
        '" title="' +
        esc(i.label) +
        '"></i><div class="nm-sc-main"><div><b>' +
        esc(t.name) +
        '</b>' +
        (t.part ? ' <span class="nm-part" title="Partly covered">◐</span>' : '') +
        (i.prog === 'done'
          ? ' <span class="nm-prog">✓</span>'
          : i.prog === 'now'
            ? ' <span class="nm-prog">▶</span>'
            : '') +
        '</div>' +
        '<div class="small muted">' +
        esc(t.strand) +
        ' · ' +
        esc(i.label) +
        (i.kind === 'prac' || i.kind === 'gap' ? (t.plan ? ' · planned: ' + esc(t.plan) : '') : '') +
        '</div>' +
        (t.part ? '<div class="small nm-partnote">' + esc(t.part) + '</div>' : '') +
        '</div></li>';
    });
    if (age >= 0) h += '</ul></div>';
    h +=
      '<div class="card"><div class="kicker">Age 12 · P6</div><p class="small" style="margin:0">No new syllabus content: heuristics and PSLE-style problems, Mason\'s Form III geometry and beginning algebra, and revision, with full revision from July.</p></div>';
    return h;
  }
  function nmRecordView(who) {
    var m = nmState(who);
    var ts = Object.keys(m.log).sort().reverse();
    if (!ts.length)
      return '<div class="card"><p class="small muted" style="margin:0">Nothing yet. Lessons, steps finished and quick-sum rounds will be listed here.</p></div>';
    return (
      '<div class="card"><ul class="list">' +
      ts
        .slice(0, 60)
        .map(function (t) {
          var e = m.log[t];
          var s = NX.steps[nmIdx(e.step)];
          var what =
            e.k === 'quick'
              ? 'Quick sums: ' + e.score + ' of ' + e.of + ' right first time'
              : e.k === 'step'
                ? 'Finished: ' + (s ? s.name : e.step)
                : e.k === 'place'
                  ? 'Started at: ' + (s ? s.name : e.step)
                  : 'Lesson: ' + (s ? s.name : e.step);
          return '<li><span class="small muted">' + esc(e.d) + '</span> · ' + esc(what) + '</li>';
        })
        .join('') +
      '</ul></div>'
    );
  }

  // ---------- The younger girl's quick sums ----------
  function nqSheet(tickId, who) {
    who = who || 'emily';
    ui.nq = ui.nq || {};
    var R = ui.nq.run;
    var body;
    if (!nmPool(who).length)
      body =
        '<div class="card"><p style="margin:0">Your quick sums will be here once you and Mum have started your number lessons.</p></div>';
    else if (!R)
      body =
        '<div class="rd-stage"><p style="margin:0">' +
        NM_N +
        ' quick sums. Say each answer in your head, then type it.</p><div class="btns rd-go"><button class="btn" data-act="nq-start">Start</button></div></div>';
    else if (R.i >= R.qs.length) {
      body =
        '<div class="rd-stage rd-done"><div class="rd-big">' +
        R.ok +
        ' of ' +
        R.qs.length +
        '</div><p style="margin:0">' +
        (R.ok === R.qs.length
          ? 'Every one right first time!'
          : 'right first time. The ones you missed will come again another day.') +
        '</p>' +
        (doneToday(tickId) ? '<p class="small muted" style="margin:0">Math practice is ticked for today.</p>' : '') +
        '<div class="btns rd-go"><button class="btn ghost" data-act="nq-start">Another round</button></div></div>';
    } else {
      var q = R.qs[R.i];
      body =
        '<div class="rd-stage"><div class="small muted">Sum ' +
        (R.i + 1) +
        ' of ' +
        R.qs.length +
        '</div><div class="rd-big nm-q">' +
        esc(q[0]) +
        '</div>' +
        '<div class="rd-big peek" id="nq-typed">' +
        (esc(R.typed) || '&nbsp;') +
        '</div>' +
        (R.msg ? '<p class="small" style="margin:0;text-align:center">' + esc(R.msg) + '</p>' : '') +
        mtKeypad(['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'], 'nq-key') +
        '</div>';
    }
    return { title: 'Quick sums', who: who, body: body };
  }
  function nqStart(who) {
    var qs = [];
    for (var k = 0; k < NM_N; k++) qs.push(nmFact(who));
    ui.nq = { run: { who: who, qs: qs, i: 0, ok: 0, typed: '', msg: null } };
  }
  function nqKey(v) {
    var R = ui.nq && ui.nq.run;
    if (!R || R.i >= R.qs.length) return;
    if (v === '⌫') {
      R.typed = R.typed.slice(0, -1);
      refreshSheet();
      return;
    }
    if (v !== '✓') {
      if (R.typed.length < 5) R.typed += v;
      R.msg = null;
      refreshSheet();
      return;
    }
    if (!R.typed) return;
    var q = R.qs[R.i];
    var m = nmState(R.who);
    if (String(+R.typed) === String(q[1])) {
      R.ok++;
      R.msg = null;
      if (m.miss[q[0]]) {
        m.miss[q[0]]--;
        if (m.miss[q[0]] <= 0) {
          delete m.miss[q[0]];
          delete m.miss['=' + q[0]];
        }
      }
    } else {
      // Not corrected and accepted: she moves on to a fresh sum, and this one comes back in a later round.
      m.miss[q[0]] = (m.miss[q[0]] || 0) + 2;
      m.miss['=' + q[0]] = q[1];
      R.msg = 'Not that one. Here is a new sum.';
    }
    R.i++;
    R.typed = '';
    if (R.i >= R.qs.length) {
      nmLog(R.who, { k: 'quick', step: nmState(R.who).at, score: R.ok, of: R.qs.length });
      if (ui.sheetArg && ui.sheetArg.tick && !doneToday(ui.sheetArg.tick)) addToday(ui.sheetArg.tick);
      render();
    }
    save();
    refreshSheet(act !== 'gap-tick' && act !== 'gap-upto');
  }

  function nmAct(act, v, el) {
    var who = (ui.sheet || '').split(':')[1] || 'emily';
    ui.nm = ui.nm || {};
    var m = nmState(who);
    switch (act) {
      case 'nm-view':
        ui.nm.view = v;
        refreshSheet(true);
        break;
      case 'nm-have':
        var hv = nmHave();
        if (hv[v]) delete hv[v];
        else hv[v] = 1;
        save();
        refreshSheet();
        break;
      case 'nm-new':
        ui.nm.sums = null;
        refreshSheet();
        break;
      case 'nm-ans':
        ui.nm.ans = ui.nm.ans === v ? '' : v;
        refreshSheet();
        break;
      case 'nm-more':
        ui.nm.more = !ui.nm.more;
        refreshSheet(true);
        break;
      case 'nm-li':
        var ls = nmCur(who);
        if (ls && ls.plan) {
          m.li = m.li || {};
          m.li[ls.id] = Math.max(0, Math.min(ls.plan.length - 1, (m.li[ls.id] || 0) + +v));
          ui.nm.ans = '';
          nmLog(who, { k: 'lesson', step: ls.id, li: m.li[ls.id] });
          save();
          refreshSheet(true);
        }
        break;
      case 'nm-book':
        var bs = nmCur(who);
        if (bs && bs.book) {
          m.bp = m.bp || {};
          var nb = (m.bp[bs.id] || 0) + 5;
          m.bp[bs.id] = nb >= bs.book.items.length ? 0 : nb;
          save();
          refreshSheet();
        }
        break;
      case 'nm-oral':
        var os = nmCur(who);
        if (os && os.oral) {
          m.bp = m.bp || {};
          var ok = os.id + ':oral',
            no = (m.bp[ok] || 0) + 5;
          m.bp[ok] = no >= os.oral.items.length ? 0 : no;
          save();
          refreshSheet();
        }
        break;
      case 'nm-place-lvl':
        ui.nm.placeYr = 0;
        refreshSheet(true);
        break;
      case 'nm-place-yr':
        ui.nm.placeYr = +v;
        var yi = 0;
        while (yi < NX.steps.length && NX.steps[yi].year < +v) {
          m.known[NX.steps[yi].id] = 'knew it ' + today();
          yi++;
        }
        ui.nm.placeI = yi;
        ui.nm.placeSums = null;
        save();
        refreshSheet(true);
        break;
      case 'nm-place':
        var pi = ui.nm.placeI || 0;
        if (v === 'back') {
          ui.nm.placeI = Math.max(0, pi - 1);
          ui.nm.placeSums = null;
          refreshSheet(true);
          break;
        }
        if (v === 'knows') {
          m.known[NX.steps[pi].id] = 'knew it ' + today();
          ui.nm.placeI = pi + 1;
          ui.nm.placeSums = null;
          if (ui.nm.placeI < NX.steps.length) {
            save();
            refreshSheet(true);
            break;
          }
          pi = NX.steps.length - 1;
        }
        m.at = NX.steps[pi].id;
        nmLog(who, { k: 'place', step: m.at });
        ui.nm.placeI = 0;
        ui.nm.view = 'now';
        save();
        refreshSheet(true);
        render();
        break;
      case 'nm-next':
        var ni = nmIdx(m.at);
        nmLog(who, { k: 'step', step: m.at });
        m.known[m.at] = 'done ' + today();
        m.at = NX.steps[Math.min(NX.steps.length - 1, ni + 1)].id;
        ui.nm.sums = null;
        save();
        toast('Next step: ' + nmCur(who).name);
        refreshSheet(true);
        render();
        break;
      case 'nm-prev':
        m.at = NX.steps[Math.max(0, nmIdx(m.at) - 1)].id;
        ui.nm.sums = null;
        save();
        refreshSheet(true);
        render();
        break;
      case 'nm-go':
        m.at = NX.steps[+v].id;
        ui.nm.sums = null;
        ui.nm.view = 'now';
        save();
        refreshSheet(true);
        render();
        break;
      case 'nm-replace':
        delete m.at;
        ui.nm.placeYr = 0;
        ui.nm.placeI = 0;
        ui.nm.placeSums = null;
        save();
        refreshSheet(true);
        render();
        break;
      case 'nq-start':
        nqStart(who);
        refreshSheet(true);
        break;
      case 'nq-key':
        nqKey(v);
        break;
    }
  }


  // ---------- Maths topic (once a week): MOE topics that Beauty & Truth leaves out or teaches late ----------
  // Kept apart from the Beauty & Truth lessons. Each is an existing Number step (above), done in the afternoon loop.
  // y = the Beauty & Truth year when MOE wants it (B&T Year 2 = P1). Order and reasons: the "Beauty and Truth Math vs
  // MOE Primary Maths" comparison (Dec 2026), made from B&T's topic lists and MOE's 2021 syllabus.
  var GAPS = [
    { y: 2, id: 'ordinal', why: 'MOE P1. No Beauty & Truth lesson teaches first to tenth (checked lesson by lesson, 8 Dec 2026).' },
    { y: 2, id: 'shapes2d', why: 'MOE P1. Beauty & Truth has no lesson on flat shapes before Intro to Geometry in Year 5.' },
    { y: 2, id: 'graph', why: 'MOE P1. No Beauty & Truth lesson teaches picture graphs.' },
    { y: 2, id: 'cm', why: 'MOE P1. Beauty & Truth measures in inches until the metric lessons in Year 4, Term 3.' },
    { y: 2, id: 'clock', why: 'MOE P1. Beauty & Truth teaches time in Year 3.' },
    { y: 2, id: 'money', why: 'MOE P1. Beauty & Truth\'s money is American (Year 1 lists pennies, nickels, dimes and quarters): here she learns Singapore money.' },
    { y: 3, id: 'p2graph', why: 'MOE P2. No Beauty & Truth lesson teaches picture graphs.' },
    { y: 3, id: 'measures', why: 'MOE P2. Beauty & Truth comes to metres, litres and grams in Year 4, Term 3.' },
    { y: 3, id: 'shapes3d', why: 'MOE P2. Beauty & Truth comes to solids in Intro to Geometry, Year 5.' },
    { y: 3, id: 'p2money', why: 'MOE P2. Singapore money written with a point.' },
    { y: 3, id: 'frac', why: 'MOE P2. Beauty & Truth adds fractions in Year 4, Term 1.' },
    { y: 4, id: 'p3time', why: 'MOE P3. No Beauty & Truth lesson teaches the 24-hour clock.' },
    { y: 4, id: 'p3angle', why: 'MOE P3. Beauty & Truth comes to angles in Year 5 geometry.' },
    { y: 4, id: 'p3perp', why: 'MOE P3. Beauty & Truth comes to these lines in Year 5 and 6 geometry.' },
    { y: 4, id: 'p3bar', why: 'MOE P3. Beauty & Truth comes to bar graphs in Year 6.' },
    { y: 5, id: 'p4sym', why: 'MOE P4. Beauty & Truth teaches line symmetry only in Elementary Geometry (Year 7).' },
    { y: 5, id: 'p4nets', why: 'MOE P4. Beauty & Truth comes to nets in Intro to Geometry, Year 6.' },
    { y: 5, id: 'p4rect', why: 'MOE P4. Beauty & Truth comes to quadrilaterals in Year 6 geometry.' },
    { y: 5, id: 'p4graphs', why: 'MOE P4. Beauty & Truth has line graphs in Year 5 (Term 1) and Year 6, but no pie charts before Year 8, after the PSLE.' },
    { y: 6, id: 'p5num', why: 'MOE P5. Beauty & Truth reads millions in Year 4; this is a short look at numbers to 10 million in words, the Singapore way.' },
    { y: 6, id: 'p5vol', why: 'MOE P5. No Beauty & Truth lesson has water in a tank or 1 litre = 1000 cm³.' },
    { y: 6, id: 'p5interest', why: 'MOE P5. GST is Singapore\'s own; Beauty & Truth has interest but not GST or discounts.' },
    { y: 7, id: 'p6circle', why: 'MOE P6. Beauty & Truth names the circumference but no lesson finds it or a circle\'s area.' }
  ];
  var GAP_FIRST = { emma: 4, emily: 2 }; // The older girl is past the P1 and P2 ones
  var GAP_BASE = { emma: 2021, emily: 2025 }; // B&T year by calendar year: The older girl Year 5 in 2026, the younger girl Year 2 in 2027
  function gapState(who) {
    var g = S.gap || (S.gap = {});
    var r = g[who] || (g[who] = {});
    if (!r.done) r.done = {};
    return r;
  }
  function gapYear(who) {
    var r = gapState(who);
    return r.yr || Math.max(1, +today().slice(0, 4) - GAP_BASE[who]);
  }
  // a gap topic she already met in her own Number lessons (ticked known, or a step before where she is) is left out
  function nmPast(who, id) {
    var m = nmState(who), i = nmIdx(m.at), j = nmIdx(id);
    return !!m.known[id] || (i >= 0 && j >= 0 && j < i);
  }
  function gapList(who) {
    return GAPS.filter(function (x) {
      return x.y >= GAP_FIRST[who] && nmIdx(x.id) >= 0 && !nmPast(who, x.id);
    });
  }
  function gapNext(who) {
    var r = gapState(who),
      y = gapYear(who);
    return (
      gapList(who).filter(function (x) {
        return !r.done[x.id] && x.y <= y;
      })[0] || null
    );
  }
  function gapSheet(key) {
    var who = key.replace(/^gap_/, '');
    if (!GAP_BASE[who]) who = 'emma';
    var r = gapState(who),
      y = gapYear(who),
      g = gapNext(who),
      open = 'gap:gap_' + who;
    ui.nm = ui.nm || {};
    var h =
      '<div class="card"><p class="small muted" style="margin:0">Once a week, about 20 minutes. These are the MOE topics that Beauty &amp; Truth leaves out or teaches later than school, taught the hands-on way. They are kept apart from her Beauty &amp; Truth lessons. ' +
      nmName(who) +
      ' is on Beauty &amp; Truth Year ' +
      y +
      (y < 2 ? ' (before P1)' : y > 7 ? ' (after P6)' : ' (MOE P' + (y - 1) + ')') +
      '. <button class="btn ghost small" data-act="gap-yr" data-v="-1">−</button> <button class="btn ghost small" data-act="gap-yr" data-v="1">+</button></p></div>';
    if (!g) {
      var later = gapList(who).filter(function (x) {
        return !r.done[x.id];
      })[0];
      h +=
        '<div class="card"><h3>Nothing due this week</h3><p style="margin:0 0 8px">' +
        (later
          ? 'The next one, ' + esc(NX.steps[nmIdx(later.id)].name) + ', starts with Beauty &amp; Truth Year ' + later.y + '.'
          : 'She has done them all.') +
        '</p><div class="btns">' +
        loopTickFor(open, 'Nothing this week ✓') +
        '</div></div>';
    } else {
      var nm = nmState('gap_' + who);
      if (nm.at !== g.id) {
        nm.at = g.id;
        ui.nm.sums = null;
      }
      var foot =
        '<div class="card"><p class="small muted" style="margin:0 0 8px">A topic can take a few weeks. Move on when she does it easily.</p><div class="btns">' +
        loopTickFor(open, 'Lesson done') +
        '<button class="btn ghost" data-act="gap-done" data-v="' +
        g.id +
        '">She has it: next topic</button>' +
        '<button class="btn ghost small" data-act="gap-knew" data-v="' +
        g.id +
        '">She knew it already</button></div></div>';
      h +=
        '<div class="card"><div class="kicker">Why this one</div><p style="margin:0">' +
        esc(g.why) +
        '</p></div>' +
        nmLessonView(null, 'gap_' + who, foot);
    }
    h +=
      '<details class="nm-about"' +
      (ui.sqOpen === 'gap_' + who ? ' open' : '') +
      '><summary class="small muted" data-act="sq-open" data-k="gap_' +
      who +
      '">All the topics · tick, untick or jump</summary><p class="small muted" style="margin:6px 0">The first topic not ticked is the one she does next. “Done up to here” ticks that topic and every one before it.</p><ol class="list small">' +
      gapList(who)
        .map(function (x, k) {
          var st = NX.steps[nmIdx(x.id)];
          return (
            '<li class="' +
            (g && g.id === x.id ? 'cur' : '') +
            '"><span>' +
            (r.done[x.id] ? '<b style="color:var(--who)">✓</b> ' : '') +
            esc(st.name) +
            ' <span class="muted">· B&amp;T Year ' +
            x.y +
            (r.done[x.id] ? ' · done ' + esc(String(r.done[x.id])) : '') +
            '</span></span><span class="btns" style="flex:none"><button class="btn ghost small" data-act="gap-upto" data-v="' +
            k +
            '">Done up to here</button><button class="btn ghost small" data-act="gap-tick" data-v="' +
            x.id +
            '" aria-pressed="' +
            !!r.done[x.id] +
            '">' +
            (r.done[x.id] ? 'Untick' : 'Tick') +
            '</button></span></li>'
          );
        })
        .join('') +
      '</ol></details>';
    return { title: 'Maths topic · ' + nmName(who), who: who, body: h };
  }
  function gapAct(act, v) {
    var who = ((ui.sheet || '').split(':')[1] || '').replace(/^gap_/, '');
    if (!GAP_BASE[who]) return;
    var r = gapState(who);
    if (act === 'gap-yr') r.yr = Math.max(1, Math.min(8, gapYear(who) + +v));
    else if (act === 'gap-done') r.done[v] = today();
    else if (act === 'gap-knew') r.done[v] = 'knew it ' + today();
    else if (act === 'gap-tick') {
      if (r.done[v]) delete r.done[v];
      else r.done[v] = today();
      ui.sqOpen = 'gap_' + who;
    } else if (act === 'gap-upto') {
      gapList(who).forEach(function (x, k) {
        if (k <= +v && !r.done[x.id]) r.done[x.id] = today();
      });
      ui.sqOpen = 'gap_' + who;
    }
    ui.nm = ui.nm || {};
    ui.nm.sums = null;
    save();
    refreshSheet(true);
  }
