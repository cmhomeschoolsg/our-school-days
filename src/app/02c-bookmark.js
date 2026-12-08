  // ---------- 🔖 bookmark: on every page, tap where you stopped (8 Dec 2026, Mum's yes) ----------
  // Tap 🔖 at the top, then the paragraph, verse, step or question where you stopped: it is marked "Read until here".
  // Tap 🔖 and the same place again (or the ribbon itself) and it goes away. One bookmark for each subject, for each
  // girl, kept with her ticks (S.bm[who][page]). When the page opens again it goes straight to the bookmark; if the
  // bookmark is in another chapter, lesson or poem, "Go there" opens it. Mum asked for no Undo on bookmarks: a second
  // tap takes one away, so bookmark taps never show ↶ Undo.
  // The Bible and Mum's own books keep their own place markers (📍), which already do this.
  var BM_NOT = { settings: 1, pin: 1, pick: 1, dayed: 1, loop: 1, work: 1, report: 1, ms: 1, bible: 1, ub: 1, cwpick: 1, links: 1, exam: 1, ltmins: 1 };
  var BM_SEL = 'p, li, h3, h4, blockquote, figure, .poem, .vs, .sp, .bp-q, td, .bm-blk';
  var BM_SKIP = 'button, .btns, .nav, summary, .bm-strip, .bm-hint, .kicker, input, textarea, select, .undo-bar, [data-nobm]';
  function bmOk(name) {
    return !!name && !BM_NOT[name.split(':')[0]];
  }
  function bmWho() {
    if (S.profile === 'emma' || S.profile === 'emily') return S.profile;
    if (ui.tab === 'emma' || ui.tab === 'emily') return ui.tab;
    return 'all';
  }
  function bmAll() {
    S.bm = S.bm || {};
    return (S.bm[bmWho()] = S.bm[bmWho()] || {});
  }
  function bmGet() {
    return ui.sheet && S.bm && S.bm[bmWho()] ? S.bm[bmWho()][ui.sheet] || null : null;
  }
  // Pages that hold one of many chapters, poems or lessons: which one is open, and how to open another.
  function bmPtrHook(keyOf, lenOf) {
    return {
      where: function (p) {
        var k = keyOf(p),
          n = lenOf(p),
          i = (S.ptr[k] || {}).i || 0;
        return n ? ((i % n) + n) % n : i;
      },
      go: function (p, w) {
        setPtr(keyOf(p), w, lenOf(p));
      }
    };
  }
  var BM_WHERE = {
    book: {
      where: function (p) {
        var B = BK[p[1]];
        return B && B.items && B.items.length && !PICKED[p[1]] ? bookIndex(p[1]) : null;
      },
      go: function (p, w) {
        (S.ptr['book_' + p[1]] = S.ptr['book_' + p[1]] || {}).i = w;
        save();
      }
    },
    poem: bmPtrHook(
      function (p) {
        return 'poem_' + p[1];
      },
      function (p) {
        return ptrLen('poem_' + p[1]);
      }
    ),
    reading: bmPtrHook(
      function (p) {
        return 'reading_' + p[1];
      },
      function (p) {
        return C.readings[p[1]] && C.readings[p[1]].contents ? C.readings[p[1]].contents.length : 0;
      }
    ),
    btp: {
      where: function () {
        return window.SDBTP && window.SDBTP.bmWhere ? window.SDBTP.bmWhere() : null;
      },
      go: function (p, w) {
        if (window.SDBTP && window.SDBTP.bmGo) window.SDBTP.bmGo(w);
      }
    }
  };
  ['needle', 'clay', 'sloyd', 'brush'].forEach(function (k) {
    BM_WHERE[k] = {
      where: function () {
        return ui.craftShown ? ui.craftShown.key + '|' + ui.craftShown.i : null;
      },
      go: function (p, w) {
        var q = String(w).split('|');
        ui.craftView = { key: q[0], i: +q[1] };
      }
    };
  });
  ['chinese', 'solfa', 'picture', 'music'].forEach(function (k) {
    BM_WHERE[k] = bmPtrHook(
      function () {
        return k;
      },
      function () {
        return ptrLen(k);
      }
    );
  });
  function bmHook() {
    var p = (ui.sheet || '').split(':');
    var h = BM_WHERE[p[0]];
    return h ? { p: p, h: h } : null;
  }
  function bmWhereNow() {
    var x = bmHook();
    var w = x ? x.h.where(x.p) : null;
    return w == null ? null : w;
  }
  function bmText(el) {
    var t = '';
    (function walk(n) {
      n.childNodes.forEach(function (c) {
        if (c.nodeType === 3) t += c.nodeValue;
        else if (c.nodeType === 1 && !c.classList.contains('bm-rib') && !c.matches('rt, .pyt, button')) walk(c);
      });
    })(el);
    t = t.replace(/\s+/g, ' ').trim();
    if (!t && el.matches('figure')) {
      var im = el.querySelector('img');
      t = im ? '[picture] ' + (im.getAttribute('alt') || im.getAttribute('src') || '') : '';
    }
    return t;
  }
  // the places a bookmark can go: paragraphs, verses, list items, steps, pictures (the smallest ones, not buttons)
  function bmBlocks(body) {
    var all = Array.prototype.slice.call(body.querySelectorAll(BM_SEL));
    return all.filter(function (el) {
      if (el.closest(BM_SKIP) || el.querySelector('.btns, input, textarea, select')) return false;
      if (el.querySelector(BM_SEL)) return false;
      if (el.closest('details:not([open])')) return false;
      return bmText(el).length > 0;
    });
  }
  function bmFind(body, m) {
    if (!m) return null;
    var x = bmHook();
    if (x && m.w != null && JSON.stringify(x.h.where(x.p)) !== JSON.stringify(m.w)) return null;
    var hits = bmBlocks(body).filter(function (el) {
      return bmText(el).slice(0, 80) === m.t;
    });
    return hits[Math.min(m.n || 0, hits.length - 1)] || null;
  }
  function bmShort(t) {
    t = (t || '').replace(/^\[picture\] /, '');
    return t.length > 60 ? t.slice(0, 57).replace(/\s+\S*$/, '') + '…' : t;
  }
  function bmLabel(body) {
    var x = bmHook();
    if (x && x.p[0] === 'btp' && window.SDBTP && window.SDBTP.bmLabel) return window.SDBTP.bmLabel() || '';
    var h = body.querySelector('h3');
    return h ? bmText(h).slice(0, 80) : '';
  }
  function bmStrip(body, m, el) {
    var old = body.querySelector('.bm-strip');
    if (old) old.remove();
    var hint = body.querySelector('.bm-hint');
    if (hint) hint.remove();
    if (ui.bmPlace === ui.sheet) {
      var hn = document.createElement('div');
      hn.className = 'bm-hint no-say no-print';
      hn.setAttribute('data-noundo', '');
      hn.innerHTML =
        '<span>🔖 Now tap the place where you stopped.' +
        (m ? ' Tap the bookmark again to take it away.' : '') +
        '</span><button class="btn ghost small" data-act="bm-place">Cancel</button>';
      body.insertBefore(hn, body.firstChild);
    }
    if (!m) return;
    var x = bmHook();
    var away = !el && x && m.w != null && JSON.stringify(x.h.where(x.p)) !== JSON.stringify(m.w);
    var s = document.createElement('div');
    s.className = 'bm-strip no-say no-print';
    s.setAttribute('data-noundo', '');
    s.innerHTML =
      '<span>🔖 <b>Your bookmark</b>' +
      (away && m.lab ? ' is in <b>' + esc(m.lab) + '</b>' : '') +
      ': “' +
      esc(bmShort(m.t)) +
      '”' +
      (!el && !away ? ' <span class="muted">(' + (m.lab ? 'in ' + esc(m.lab) + ', ' : '') + 'not on this page)</span>' : '') +
      '</span><span class="btns" style="flex:none">' +
      (el ? '<button class="btn small" data-act="bm-go">Go to it</button>' : '') +
      (away ? '<button class="btn small" data-act="bm-go">Go there</button>' : '') +
      '<button class="btn ghost small" data-act="bm-off">Remove</button></span>';
    body.insertBefore(s, body.firstChild);
  }
  function bmScroll(el) {
    if (!el || !el.isConnected) return;
    try {
      el.scrollIntoView({ block: 'center' });
    } catch (e) {
      el.scrollIntoView();
    }
  }
  // Draws the bookmark on the open page; on a fresh open, goes to it.
  function bmApply(body, jump) {
    if (!body) return;
    var btn = document.querySelector('.scrim .bm-btn');
    if (btn) btn.classList.toggle('on', ui.bmPlace === ui.sheet);
    body.classList.toggle('bm-placing', ui.bmPlace === ui.sheet);
    body.querySelectorAll('.bm-rib').forEach(function (r) {
      r.remove();
    });
    body.querySelectorAll('.bm-here').forEach(function (r) {
      r.classList.remove('bm-here');
    });
    if (!bmOk(ui.sheet)) return;
    var m = bmGet();
    var el = bmFind(body, m);
    if (el) {
      el.classList.add('bm-here');
      var rib = document.createElement('span');
      rib.className = 'bm-rib no-say no-print';
      rib.setAttribute('data-act', 'bm-off');
      rib.setAttribute('data-noundo', '');
      rib.setAttribute('role', 'button');
      rib.setAttribute('aria-label', 'Take the bookmark away');
      rib.textContent = '🔖 Read until here ✕';
      el.appendChild(rib);
    }
    bmStrip(body, m, el);
    if (jump && el) {
      // pictures may still be opening, so go again once they have their size (unless she has scrolled already)
      setTimeout(function () {
        bmScroll(el);
      }, 80);
      setTimeout(function () {
        var b = el.getBoundingClientRect();
        if (b.top < 0 || b.top > window.innerHeight) bmScroll(el);
      }, 700);
    }
  }
  function bmQuiet() {
    // a bookmark tap never shows ↶ Undo (Mum's choice): a second tap takes it away
    undo.at = 0;
  }
  function bmSet(body, el) {
    var all = bmAll(),
      t = bmText(el).slice(0, 80);
    var same = bmBlocks(body).filter(function (b) {
      return bmText(b).slice(0, 80) === t;
    });
    var old = all[ui.sheet];
    if (old && el.classList.contains('bm-here')) {
      delete all[ui.sheet];
      toast('Bookmark taken away');
    } else {
      all[ui.sheet] = { t: t, n: Math.max(0, same.indexOf(el)), w: bmWhereNow(), lab: bmLabel(body), d: today() };
      toast('🔖 Read until here');
    }
    ui.bmPlace = null;
    bmQuiet();
    save();
    bmApply(body, false);
  }
  // in "place" mode, a tap on the page puts the bookmark there instead of doing anything else
  document.addEventListener(
    'click',
    function (e) {
      if (!ui.bmPlace || ui.bmPlace !== ui.sheet) return;
      var t = e.target;
      var body = t && t.closest && t.closest('.scrim .sheet-body');
      if (!body || t.closest('button, a, input, textarea, select, summary, .bm-strip, .bm-hint')) return;
      var blocks = bmBlocks(body);
      var el = null;
      for (var j = 0; j < blocks.length; j++) if (blocks[j] === t || blocks[j].contains(t)) el = blocks[j];
      e.preventDefault();
      e.stopPropagation();
      if (!el) {
        toast('Tap a paragraph, a verse or a step');
        return;
      }
      bmSet(body, el);
    },
    true
  );
  function bmAct(act) {
    var body = document.querySelector('.scrim .sheet-body');
    bmQuiet();
    if (act === 'bm-place') {
      ui.bmPlace = ui.bmPlace === ui.sheet ? null : ui.sheet;
      bmApply(body, false);
      return;
    }
    if (act === 'bm-off') {
      var all = bmAll();
      if (all[ui.sheet]) {
        delete all[ui.sheet];
        save();
        toast('Bookmark taken away');
      }
      ui.bmPlace = null;
      bmApply(body, false);
      return;
    }
    if (act === 'bm-go') {
      var m = bmGet();
      if (!m) return;
      var el = body && bmFind(body, m);
      if (el) return bmScroll(el);
      var x = bmHook();
      if (x && m.w != null) {
        x.h.go(x.p, m.w);
        ui.bmJumpNext = true;
        refreshSheet(1);
        render();
      }
    }
  }
  function bmHeadBtn(name) {
    return bmOk(name)
      ? '<button class="iconbtn bm-btn" data-act="bm-place" data-noundo aria-label="Bookmark: tap, then tap where you stopped" title="Bookmark">🔖</button>'
      : '';
  }
  // Before the first bookmark or tick list, each iPad keeps a copy of everything ticked so far (rule 8).
  (function bmBackup() {
    try {
      if (!localStorage.getItem('nfam-schooldays-before-bookmarks'))
        localStorage.setItem('nfam-schooldays-before-bookmarks', JSON.stringify({ at: new Date().toISOString(), S: S }));
    } catch (e) {}
  })();

  // ---------- tick list for every subject that goes in order (8 Dec 2026, Mum's yes) ----------
  // Ticks live in S.ptr[key].log[k]: a date when ticked, 'earlier' from "Done up to here" on older lists, 0 when she
  // unticked one that only counted as done because it came before her place (solfa, handicrafts).
  function seqDone(key, k, before) {
    var p = S.ptr[key] || {},
      l = p.log || {};
    if (l[k] !== undefined) return !!l[k];
    return before != null && k < before;
  }
  // o: unit ('poem'), cur (where she is), before (items before this count as done unless unticked), sub(k) (small words
  // after the name), extra(k) (more buttons), go (data-act for Go; default sq-go moves her place), goK (its data-k),
  // read (true: "read" in place of "done"), zh (Chinese words on the buttons)
  function seqListHTML(key, labels, o) {
    o = o || {};
    var unit = o.unit || 'lesson',
      n = labels.length,
      nd = 0,
      rd = o.read;
    for (var q = 0; q < n; q++) if (seqDone(key, q, o.before)) nd++;
    var log = (S.ptr[key] || {}).log || {};
    var b = o.before == null ? '' : ' data-b="' + o.before + '"';
    return (
      '<details class="card sq"' +
      (ui.sqOpen === key ? ' open' : '') +
      '><summary style="cursor:pointer;font-weight:800" data-act="sq-open" data-k="' +
      esc(key) +
      '">All ' +
      n +
      ' ' +
      esc(unit) +
      's · ' +
      nd +
      (rd ? ' read' : ' done') +
      ' · tick, untick or jump</summary><p class="small muted" style="margin:6px 0 0">Tap ' +
      (rd ? '“Mark read”' : '“Tick”') +
      ' to tick one, and again to untick it. “' +
      (rd ? 'Read' : 'Done') +
      ' up to here” ticks that ' +
      esc(unit) +
      ' and every one before it.</p><ol class="list" style="margin-top:10px">' +
      labels
        .map(function (lab, k) {
          var d = seqDone(key, k, o.before),
            dt = /^\d{4}-/.test(log[k] || '') ? log[k] : '';
          return (
            '<li class="' +
            (k === o.cur ? 'cur' : '') +
            '"><span>' +
            (d ? '<b style="color:var(--who)">✓</b> ' : '') +
            (k + 1) +
            '. ' +
            esc(lab) +
            (o.sub && o.sub(k) ? ' <span class="small muted">' + esc(o.sub(k)) + '</span>' : '') +
            (dt ? ' <span class="small muted">' + esc(fmtDate(dt)) + '</span>' : '') +
            '</span><span class="btns" style="flex:none">' +
            (o.extra ? o.extra(k) : '') +
            '<button class="btn ghost small" data-act="sq-upto" data-k="' +
            esc(key) +
            '" data-v="' +
            k +
            '"' +
            b +
            '>' +
            (rd ? 'Read' : 'Done') +
            ' up to here</button><button class="btn ghost small" data-act="sq-tick" data-k="' +
            esc(key) +
            '" data-v="' +
            k +
            '"' +
            b +
            ' aria-pressed="' +
            d +
            '">' +
            (d ? 'Untick' : rd ? 'Mark read' : 'Tick') +
            '</button>' +
            (o.go === false
              ? ''
              : '<button class="btn ghost small" data-act="' +
                (o.go || 'sq-go') +
                '" data-k="' +
                esc(o.goK || key) +
                '" data-v="' +
                k +
                '" data-n="' +
                n +
                '">' +
                (k === o.cur ? 'Here' : 'Go') +
                '</button>') +
            '</span></li>'
          );
        })
        .join('') +
      '</ol></details>'
    );
  }
  function sqAct(act, v, el) {
    var key = el.getAttribute('data-k'),
      k = +v,
      bs = el.getAttribute('data-b'),
      before = bs == null ? null : +bs;
    if (act === 'sq-open') {
      ui.sqOpen = ui.sqOpen === key ? null : key;
      return;
    }
    var p = S.ptr[key] || (S.ptr[key] = { i: 0 });
    var log = p.log || (p.log = {});
    ui.sqOpen = key;
    if (act === 'sq-tick') {
      if (seqDone(key, k, before)) {
        if (before != null && k < before) log[k] = 0;
        else delete log[k];
      } else log[k] = today();
    } else if (act === 'sq-upto') {
      for (var q = 0; q <= k; q++) if (!seqDone(key, q, before)) log[q] = today();
      toast('Ticked up to ' + (k + 1));
    } else if (act === 'sq-go') {
      setPtr(key, k, +el.getAttribute('data-n') || 0);
      refreshSheet(1);
      render();
      return;
    }
    save();
    refreshSheet();
    render();
  }
