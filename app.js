/* Our School Days — offline checklist for both girls. Notes From Another Mother. */
(function () {
  'use strict';
  var C = window.CONTENT;
  // The girls' names are not written out in this code, because the code is public. On screen each name is made from
  // her id with a capital letter. The ids themselves stay as they are: all her saved ticks are stored under them.
  // In data/content.js, {emma} and {emily} stand for the names and are filled in here.
  var NM = {};
  ['emma', 'emily'].forEach(function (id) { NM[id] = id.charAt(0).toUpperCase() + id.slice(1); });
  (function fill(o) {
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (typeof v === 'string') { if (v.indexOf('{em') > -1) o[k] = v.replace(/\{(emma|emily)\}/g, function (m, id) { return NM[id]; }); }
      else if (v && typeof v === 'object') fill(v);
    });
  })(C);
  var KEY = 'nfam-schooldays-v1';
  var app = document.getElementById('app');

  // ---------- state ----------
  function blank() {
    return {
      v: 1,
      profile: null,
      days: [],
      weeks: {},
      ptr: {},
      songCur: {},
      verses: [],
      said: {},
      recite: {},
      drawing: { emma: [], emily: [] },
      forceNewWeek: false,
      keepDay: null,
      narrWritten: {},
      wk: {},
      stayWeek: false
    };
  }
  var S;
  try {
    S = JSON.parse(localStorage.getItem(KEY)) || blank();
  } catch (e) {
    S = blank();
  }
  if (S.craft && S.craft.brush != null && !S.craftBrushV2) {
    S.craft.brushpr = S.craft.brush;
    delete S.craft.brush;
  }
  S.craftBrushV2 = 1;
  if (!S.craftSloydV2) {
    if (S.craft) {
      if (S.craft.rich != null) S.craft.sloyd = S.craft.rich;
      else delete S.craft.sloyd;
      delete S.craft.rich;
    }
    S.craftSloydV2 = 1;
  } // sloyd is now the Happy Handicrafts (Rich) course only // brush lessons moved to Hudson; keep the old place in the Parents’ Review steps
  var defaults = blank();
  Object.keys(defaults).forEach(function (k) {
    if (S[k] === undefined) S[k] = defaults[k];
  });
  // Dec 2026: the simpler plan. Ticks on rows that were joined are copied onto the row that replaced them. Nothing is deleted.
  if (!S.planV2) {
    Object.keys(S.wk || {}).forEach(function (w) {
      var W = S.wk[w],
        D = S.weeks[w] || (S.weeks[w] = {});
      [
        ['e_zhfables', 'le_zhf'],
        ['e_xgw', 'le_xgw'],
        ['e_cjournal', 'll_cj']
      ].forEach(function (p) {
        var a = W[p[0]];
        if (a && a.length && !D[p[1]]) D[p[1]] = a[0];
      });
      if (W.e_ccopy) {
        var c = W.e_copy || (W.e_copy = []);
        W.e_ccopy.forEach(function (n) {
          if (c.indexOf(n) < 0 && c.length < 5) c.push(n);
        });
      }
    });
    Object.keys(S.weeks || {}).forEach(function (w) {
      var D = S.weeks[w];
      [
        ['le_cdc1', 'll_cdp1'],
        ['le_cdc2', 'll_cdp2'],
        ['le_dc', 'll_dp2']
      ].forEach(function (p) {
        if (D[p[0]] && !D[p[1]]) D[p[1]] = D[p[0]];
      });
    });
    S.planV2 = 1;
  }
  // Dec 2026: no Together list. Its ticks are copied to both girls' own copies of those jobs; the two evening readings become one row.
  if (!S.mig3) {
    var cpD = function (W, from, to) {
      var a = W[from];
      if (!a || !a.length) return;
      var b = W[to] || (W[to] = []);
      a.forEach(function (n) {
        if (b.indexOf(n) < 0 && b.length < 5) b.push(n);
      });
    };
    Object.keys(S.wk || {}).forEach(function (w) {
      var W = S.wk[w];
      ['stretch', 'verse', 'bible'].forEach(function (k) {
        cpD(W, 't_' + k, 'e_' + k);
        cpD(W, 't_' + k, 'm_' + k);
      });
      cpD(W, 'e_cevening', 'e_evening');
      cpD(W, 'm_cevening', 'm_evening');
    });
    Object.keys(S.weeks || {}).forEach(function (w) {
      var D = S.weeks[w];
      Object.keys(D).forEach(function (id) {
        if (/^(lr|ls|lc|lk)_/.test(id))
          ['e', 'm'].forEach(function (p) {
            if (!D[p + id]) D[p + id] = D[id];
          });
        if (/^lrd_/.test(id) && !D['m' + id]) D['m' + id] = D[id];
      });
    });
    if (S.profile === 'together') S.profile = 'all';
    S.mig3 = 1;
  }
  function save() {
    var json = JSON.stringify(S);
    undoNote(json);
    try {
      localStorage.setItem(KEY, json);
    } catch (e) {}
    if (window.SDsync) window.SDsync.changed();
  }

  // a save that no tap asked for (the solfa video's place): no Undo bar for it
  function quietSave() {
    var b = undo.busy;
    undo.busy = true;
    try { save(); } finally { undo.busy = b; }
  }

  // ---------- Undo: any tap that changes the saved progress can be taken back ----------
  // A tap (or a typed answer) that changes the progress shows "↶ Undo" at the bottom for 10 seconds. Undo puts back
  // only what that tap changed, so a tick that came from another iPad in the meantime stays. Taps that only move
  // about (open a page, turn to the next step) don't show it. The placement check has its own way to change answers.
  var UNDO_QUIET = {
    tab: 1, sheet: 1, settings: 1, scrim: 1, close: 1, back: 1, txgo: 1, togglezhen: 1, 'say-all': 1, 'say-try': 1, 'say-word': 1, 'solfa-vid': 1, 'solfa-restart': 1,
    // placement check (btp.js): its own undo and "change a mark"
    'bp-go': 1, 'bp-start': 1, 'bp-mum': 1, 'bp-lock': 1, 'bp-mark': 1, 'bp-new': 1, 'bp-board': 1, 'bp-pen': 1, 'bp-fing': 1,
    'bp-undo': 1, 'bp-clear': 1, 'bp-chk': 1, 'bp-ready': 1, 'bp-m': 1, 'bp-save': 1, 'bp-redo': 1, 'bp-lmove': 1,
    'bp-unmove': 1, 'bp-ansundo': 1, 'bp-cancel': 1, 'bp-lback': 1, 'bp-unready': 1, 'bp-rev': 1, 'bp-revsel': 1,
    // Strayer-Upton answers (btp.js): every entry is kept; "I typed it wrong" is their own way to type again
    'su-chk': 1, 'su-undo': 1, 'su-mum': 1, 'su-rev': 1, 'su-revclose': 1,
    // bookmarks (02c-bookmark.js): Mum asked for none; a second tap takes a bookmark away
    'bm-place': 1, 'bm-off': 1, 'bm-go': 1, 'sq-open': 1,
    // PSLE questions (17d-psle-q.js): every try is kept, as in an exam; moving on and opening are not changes
    'psq-code': 1, 'psq-pick': 1, 'psq-tfn': 1, 'psq-check': 1, 'psq-send': 1, 'psq-next': 1, 'psq-key': 1, 'psq-markopen': 1, 'psq-open': 1, 'psq-help': 1, 'psq-hpart': 1, 'psq-rd': 1,
    // 听力 typed questions (09b-listen-q.js): a choice can be changed by tapping another; every go handed in is kept
    'lqans': 1, 'lqsub': 1, 'lqagain': 1, 'lqlast': 1, 'lqkey': 1
  };
  var undo = { at: 0, act: '', snap: null, pre: null, post: null, bar: null, timer: null, busy: false };
  function undoArm(e) {
    var t = e.target;
    if (undo.busy || !t || !t.closest || t.closest('.undo-bar')) return;
    var el = t.closest('[data-act]'),
      act = el ? el.getAttribute('data-act') : '';
    if (UNDO_QUIET[act] || t.closest('[data-noundo]')) {
      undo.at = 0;
      return;
    }
    undo.at = Date.now();
    undo.act = act;
    // the progress as it is just before this tap (it may hold things not saved yet, so not the stored copy)
    try {
      undo.snap = JSON.stringify(S);
    } catch (er) {
      undo.at = 0;
    }
  }
  document.addEventListener('click', undoArm, true);
  document.addEventListener('change', undoArm, true);
  function undoNote(json) {
    if (undo.busy) return;
    if (undo.at && Date.now() - undo.at < 4000) {
      undo.at = 0;
      var prev = undo.snap;
      undo.snap = null;
      if (prev && prev !== json) {
        undo.pre = prev;
        undo.post = json;
        undoShow();
      }
    } else if (undo.bar) undo.post = json; // a later save from the same tap (a photo finishing, say)
  }
  function undoShow() {
    if (!undo.bar) {
      undo.bar = document.createElement('button');
      undo.bar.className = 'undo-bar';
      undo.bar.type = 'button';
      undo.bar.textContent = '↶ Undo';
      undo.bar.setAttribute('aria-label', 'Undo the last tap');
      undo.bar.addEventListener('click', undoDo);
      document.body.appendChild(undo.bar);
    }
    clearTimeout(undo.timer);
    undo.timer = setTimeout(undoHide, 10000);
  }
  function undoHide() {
    clearTimeout(undo.timer);
    if (undo.bar) undo.bar.remove();
    undo.bar = null;
    undo.pre = undo.post = null;
  }
  // Put back, inside cur, every part that changed from a (before the tap) to b (after it).
  function undoRevert(cur, a, b) {
    var keys = {};
    Object.keys(a).forEach(function (k) {
      keys[k] = 1;
    });
    Object.keys(b).forEach(function (k) {
      keys[k] = 1;
    });
    Object.keys(keys).forEach(function (k) {
      var x = a[k],
        y = b[k];
      if (JSON.stringify(x) === JSON.stringify(y)) return;
      var c = cur[k];
      if (
        x && y && c && typeof x === 'object' && typeof y === 'object' && typeof c === 'object' &&
        Array.isArray(x) === Array.isArray(y) && Array.isArray(c) === Array.isArray(x) &&
        (!Array.isArray(x) || (x.length === y.length && c.length === y.length))
      )
        undoRevert(c, x, y);
      else if (x === undefined) delete cur[k];
      else cur[k] = JSON.parse(JSON.stringify(x));
    });
  }
  function undoDo(e) {
    if (e) e.stopPropagation();
    if (!undo.pre || !undo.post) return undoHide();
    try {
      undoRevert(S, JSON.parse(undo.pre), JSON.parse(undo.post));
    } catch (er) {}
    undoHide();
    undo.busy = true;
    save();
    undo.busy = false;
    render();
    if (ui.sheet && ui.sheet !== 'pin') refreshSheet();
    toast('Undone');
  }

  var ui = {
    tab: null,
    sheet: null,
    sheetArg: null,
    timer: null,
    bibleLang: 'three',
    weekView: null,
    verseManage: false,
    showVerse: {}
  };

  // ---------- helpers ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function today() {
    var d = new Date();
    return (
      d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
    );
  }
  function fmtDate(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.toLocaleDateString('en-SG', { weekday: 'short', day: 'numeric', month: 'short' });
  }
  function cur() {
    return S.days[S.days.length - 1] || null;
  }
  function dayInWeek(day) {
    return S.days.filter(function (d) {
      return d.w === day.w && d.n <= day.n;
    }).length;
  }
  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () {
      t.remove();
    }, 1800);
  }
  function whoOf(listKey) {
    return C.lists[listKey].who;
  }

  function listsForProfile() {
    return { emma: ['emma'], emily: ['emily'], all: ['emma', 'emily'] }[S.profile] || ['emma'];
  }

  function startDay() {
    var last = cur();
    var w = 1;
    if (last) {
      var count = S.days.filter(function (d) {
        return d.w === last.w;
      }).length;
      w = S.forceNewWeek || weekComplete(last.w) || (count >= 5 && !S.stayWeek) ? last.w + 1 : last.w;
      S.stayWeek = false;
    }
    S.forceNewWeek = false;
    S.days.push({ n: last ? last.n + 1 : 1, w: w, date: today(), ticks: {}, picks: {} });
    S.keepDay = null;
    save();
    render();
    toast('Day ' + cur().n + ' started');
  }

  // ---------- loops ----------
  function weekDone(w) {
    return S.weeks[w] || (S.weeks[w] = {});
  }
  // ---------- slipping: work left undone last week is marked 🔴 so the girls do it first ----------
  // A loop item is flagged if it was not done last week. After a short week (fewer than 4 school days, e.g. travel)
  // it is flagged only if it was also missed the week before. A daily item is flagged if it was done fewer than
  // 3 times in a full week. Reads past weeks only; never writes.
  function schoolDaysIn(v) {
    return S.days.filter(function (d) {
      return d.w === v;
    }).length;
  }
  function missedWeeks(id, w, isLoop) {
    var k = 0;
    for (var v = w - 1; v >= 1 && v >= w - 4; v--) {
      var nd = schoolDaysIn(v);
      if (!nd) continue;
      var done = isLoop ? !!(S.weeks[v] || {})[id] : ((S.wk[v] || {})[id] || []).length >= Math.min(3, nd);
      if (done) break;
      k++;
    }
    return k;
  }
  function slipFlag(id, w, isLoop) {
    if (!cur() || w !== cur().w) return 0;
    if (isLoop && loopOnceId(id)) return 0; // one-time lessons and their reviews never show as missed
    var k = missedWeeks(id, w, isLoop);
    if (!k) return 0;
    if (isLoop && k === 1 && schoolDaysIn(w - 1) < 4) return 0;
    if (!isLoop && schoolDaysIn(w - 1) < 4 && k === 1) return 0;
    return k;
  }
  function slipHTML(k, isLoop) {
    return k
      ? '<span class="meta slip">🔴 ' +
          (isLoop ? (k === 1 ? 'Missed last week' : 'Missed ' + k + ' weeks') : 'Not enough last week') +
          ' — do this first</span>'
      : '';
  }
  function pickCount(day, item) {
    return (day.picks[item.id] || []).length;
  }

  // ---------- pointers (poems etc.) ----------
  // A pointer moves on by itself when the poem was read on an earlier school day.
  function ptr(key, tickId) {
    var p = S.ptr[key] || (S.ptr[key] = { i: 0, readOn: null });
    var d = cur();
    // Move on once the poem was read on an earlier school day (or an earlier date, in case days were removed and redone).
    if (d && p.readOn && (p.readOn < d.n || (p.readDate && p.readDate < d.date))) {
      p.i++;
      p.readOn = null;
      p.readDate = null;
      save();
    }
    return p;
  }
  // Each poem read is also kept in a record, so the place can always be found again.
  function markRead(key, n) {
    var p = S.ptr[key] || (S.ptr[key] = { i: 0, readOn: null });
    p.readOn = n;
    p.readDate = today();
    var len = ptrLen(key);
    var i = len ? ((p.i % len) + len) % len : p.i;
    if (!p.log) p.log = {};
    if (!p.log[i]) p.log[i] = today();
  }

  // ---------- bible ----------
  var EN_BOOKS = [
    'Genesis',
    'Exodus',
    'Leviticus',
    'Numbers',
    'Deuteronomy',
    'Joshua',
    'Judges',
    'Ruth',
    '1 Samuel',
    '2 Samuel',
    '1 Kings',
    '2 Kings',
    '1 Chronicles',
    '2 Chronicles',
    'Ezra',
    'Nehemiah',
    'Esther',
    'Job',
    'Psalm',
    'Proverbs',
    'Ecclesiastes',
    'Song of Solomon',
    'Isaiah',
    'Jeremiah',
    'Lamentations',
    'Ezekiel',
    'Daniel',
    'Hosea',
    'Joel',
    'Amos',
    'Obadiah',
    'Jonah',
    'Micah',
    'Nahum',
    'Habakkuk',
    'Zephaniah',
    'Haggai',
    'Zechariah',
    'Malachi',
    'Matthew',
    'Mark',
    'Luke',
    'John',
    'Acts',
    'Romans',
    '1 Corinthians',
    '2 Corinthians',
    'Galatians',
    'Ephesians',
    'Philippians',
    'Colossians',
    '1 Thessalonians',
    '2 Thessalonians',
    '1 Timothy',
    '2 Timothy',
    'Titus',
    'Philemon',
    'Hebrews',
    'James',
    '1 Peter',
    '2 Peter',
    '1 John',
    '2 John',
    '3 John',
    'Jude',
    'Revelation'
  ];
  var ZH_BOOKS = [
    '创世记',
    '出埃及记',
    '利未记',
    '民数记',
    '申命记',
    '约书亚记',
    '士师记',
    '路得记',
    '撒母耳记上',
    '撒母耳记下',
    '列王纪上',
    '列王纪下',
    '历代志上',
    '历代志下',
    '以斯拉记',
    '尼希米记',
    '以斯帖记',
    '约伯记',
    '诗篇',
    '箴言',
    '传道书',
    '雅歌',
    '以赛亚书',
    '耶利米书',
    '耶利米哀歌',
    '以西结书',
    '但以理书',
    '何西阿书',
    '约珥书',
    '阿摩司书',
    '俄巴底亚书',
    '约拿书',
    '弥迦书',
    '那鸿书',
    '哈巴谷书',
    '西番雅书',
    '哈该书',
    '撒迦利亚书',
    '玛拉基书',
    '马太福音',
    '马可福音',
    '路加福音',
    '约翰福音',
    '使徒行传',
    '罗马书',
    '哥林多前书',
    '哥林多后书',
    '加拉太书',
    '以弗所书',
    '腓立比书',
    '歌罗西书',
    '帖撒罗尼迦前书',
    '帖撒罗尼迦后书',
    '提摩太前书',
    '提摩太后书',
    '提多书',
    '腓利门书',
    '希伯来书',
    '雅各书',
    '彼得前书',
    '彼得后书',
    '约翰一书',
    '约翰二书',
    '约翰三书',
    '犹大书',
    '启示录'
  ];
  var bibles = {},
    BIB = {};
  function loadBible(lang) {
    if (bibles[lang]) return bibles[lang];
    bibles[lang] = fetch('data/' + (lang === 'zh' ? 'cuv' : 'kjv') + '.json')
      .then(function (r) {
        if (!r.ok) throw new Error('missing');
        return r.json();
      })
      .then(function (d) {
        BIB[lang] = d;
        return d;
      });
    bibles[lang].catch(function () {
      delete bibles[lang];
    });
    return bibles[lang];
  }
  function findBook(name) {
    var n = name.toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ').trim();
    if (n === 'psalms') n = 'psalm';
    for (var i = 0; i < EN_BOOKS.length; i++) if (EN_BOOKS[i].toLowerCase() === n) return i;
    for (i = 0; i < EN_BOOKS.length; i++)
      if (EN_BOOKS[i].toLowerCase().replace(/\s/g, '').indexOf(n.replace(/\s/g, '')) === 0) return i;
    return -1;
  }
  // "Exodus 35:4-36:7", "Psalm 24", "John 3:16", "Matthew 13:18-58"
  function parseRef(ref) {
    var m = String(ref)
      .trim()
      .match(/^(\d?\s*[A-Za-z][A-Za-z .]*?)\s+(\d+)(?::(\d+))?(?:\s*[-–]\s*(\d+)(?::(\d+))?)?$/);
    if (!m) return null;
    var b = findBook(m[1]);
    if (b < 0) return null;
    var c1 = +m[2],
      v1 = m[3] ? +m[3] : null,
      c2,
      v2;
    if (m[5]) {
      c2 = +m[4];
      v2 = +m[5];
    } else if (m[4]) {
      if (v1) {
        c2 = c1;
        v2 = +m[4];
      } else {
        c2 = +m[4];
        v2 = null;
      }
    } else {
      c2 = c1;
      v2 = v1;
    }
    return { b: b, c1: c1, v1: v1, c2: c2, v2: v2 };
  }
  function refLabel(r, lang) {
    var name = lang === 'zh' ? ZH_BOOKS[r.b] : EN_BOOKS[r.b];
    var s = name + (lang === 'zh' ? ' ' : ' ') + r.c1 + (r.v1 ? ':' + r.v1 : '');
    if (r.c2 !== r.c1) s += '–' + r.c2 + (r.v2 ? ':' + r.v2 : '');
    else if (r.v2 && r.v2 !== r.v1) s += '–' + r.v2;
    return s;
  }
  function passage(bible, r) {
    var out = [];
    for (var c = r.c1; c <= r.c2; c++) {
      var ch = bible[r.b] && bible[r.b][c - 1];
      if (!ch) continue;
      var from = c === r.c1 && r.v1 ? r.v1 : 1;
      var to = c === r.c2 && r.v2 ? r.v2 : ch.length;
      for (var v = from; v <= to && v <= ch.length; v++) out.push({ c: c, v: v, t: ch[v - 1] });
    }
    return out;
  }
  function passageHTML(verses, lang, multiChapter) {
    var zr = lang === 'zh' && window.pinyinPro,
      on = pyOn('bible');
    return (
      (lang === 'zh' ? '<div class="btns" style="margin:0 0 6px">' + pyBtn('bible') + '</div>' : '') +
      '<div class="bible-text' +
      (lang === 'zh' ? ' zh' : '') +
      (zr ? ' ruby poem' + (on ? '' : ' nopy') : '') +
      '">' +
      verses
        .map(function (x) {
          return (
            '<span class="vs" data-act="bmkv" data-v="' +
            x.c +
            ':' +
            x.v +
            '"><span class="verse-num">' +
            (multiChapter && x.v === 1 ? x.c + ':' : '') +
            x.v +
            '</span>' +
            (zr ? pyRuby(x.t.replace(/\s+/g, '')) : esc(x.t)) +
            '</span> '
          );
        })
        .join('') +
      '</div>'
    );
  }
  // Fill elements marked data-ref with scripture once the Bible file has loaded.
  function fillRefs(root) {
    root.querySelectorAll('[data-ref]').forEach(function (el) {
      fillRef(el, root);
    });
  }
  function fillRef(el, root) {
    {
      var lang = el.getAttribute('data-lang') || 'en';
      var r = parseRef(el.getAttribute('data-ref'));
      if (!r) {
        el.innerHTML = '<p class="muted">Could not read that reference.</p>';
        return;
      }
      if (lang === 'esv') {
        // The ESV from this iPad's saved verses or Crossway (11b-esv.js); else the KJV, labelled.
        var eref = el.getAttribute('data-ref');
        esvPassage(eref).then(
          function (vs) {
            el.innerHTML =
              passageHTML(vs, 'en', vs.length && vs[0].c !== vs[vs.length - 1].c) +
              (el.hasAttribute('data-nocw')
                ? ''
                : '<div class="btns" style="margin-top:6px">' + cwBtn('bible:esv:' + eref, false) + '</div>') +
              esvNoticeHTML();
            applyBmk(root, ui.bmkJump);
          },
          function (e) {
            el.setAttribute('data-lang', 'en');
            fillRef(el, root);
            el.insertAdjacentHTML('afterend', kjvForNow(e && e.message));
          }
        );
        return;
      }
      (lang === 'zh'
        ? new Promise(function (res) {
            pinyinReady(res);
          })
        : Promise.resolve()
      )
        .then(function () {
          return loadBible(lang);
        })
        .then(function (bible) {
          var vs = passage(bible, r);
          el.innerHTML = vs.length
            ? passageHTML(vs, lang, r.c2 !== r.c1) +
              (el.hasAttribute('data-nocw')
                ? ''
                : '<div class="btns" style="margin-top:6px">' +
                  cwBtn('bible:' + lang + ':' + el.getAttribute('data-ref'), lang === 'zh') +
                  '</div>')
            : '<p class="muted">No verses found.</p>';
          applyBmk(root, ui.bmkJump);
        })
        .catch(function () {
          el.innerHTML =
            '<p class="muted">The Bible text could not load. Open the app once with internet so it can be saved.</p>';
        });
    }
  }

  // ---------- timer & chime ----------
  var audioCtx = null;
  function chime() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var t0 = audioCtx.currentTime;
      [659.25, 783.99, 1046.5].forEach(function (f, i) {
        var o = audioCtx.createOscillator(),
          g = audioCtx.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        o.connect(g);
        g.connect(audioCtx.destination);
        var s = t0 + i * 0.28;
        g.gain.setValueAtTime(0.0001, s);
        g.gain.exponentialRampToValueAtTime(0.35, s + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, s + 0.9);
        o.start(s);
        o.stop(s + 1);
      });
    } catch (e) {}
  }
  function startTimer(id, mins) {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) {}
    if (ui.timer && ui.timer.id === id) {
      stopTimer();
      return;
    }
    stopTimer();
    ui.timer = { id: id, end: Date.now() + mins * 60000, h: setInterval(tick, 1000) };
    ui.timer.secs = mins < 1;
    tick();
  }
  function stopTimer() {
    if (ui.timer) clearInterval(ui.timer.h);
    ui.timer = null;
    document.querySelectorAll('.timer.run').forEach(function (b) {
      b.classList.remove('run');
      b.textContent = b.getAttribute('data-label');
    });
  }
  function tick() {
    if (!ui.timer) return;
    var left = Math.max(0, Math.round((ui.timer.end - Date.now()) / 1000));
    var b = document.querySelector('.timer[data-id="' + ui.timer.id + '"]');
    if (b) {
      b.classList.add('run');
      b.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
    }
    if (left <= 0) {
      var id = ui.timer.id;
      clearInterval(ui.timer.h);
      ui.timer = null;
      chime();
      if (b) {
        b.classList.remove('run');
        b.textContent = '⏰ Done';
        b.classList.add('ring');
        setTimeout(function () {
          b.classList.remove('ring');
          b.textContent = b.getAttribute('data-label');
        }, 4000);
      }
    }
  }

  // ---------- weekly progress ----------
  // Daily items are done 5 times a week (any day, more than once a day is fine). Loop items once a week.
  function wkd(w) {
    return S.wk[w] || (S.wk[w] = {});
  }
  function dList(w, id) {
    return wkd(w)[id] || [];
  }
  function dailyItems(key) {
    var out = [];
    C.lists[key].sections.forEach(function (s) {
      s.items.forEach(function (it) {
        if (!it.pick) out.push(it);
      });
    });
    return out;
  }
  function pickNotes(key) {
    var m = {};
    C.lists[key].sections.forEach(function (s) {
      s.items.forEach(function (it) {
        if (it.pick) m[it.pick] = it;
      });
    });
    return m;
  }
  function weekStats(key, w) {
    var done = 0,
      total = 0;
    dailyItems(key).forEach(function (it) {
      if (it.opt) return;
      total += 5;
      done += Math.min(5, dList(w, it.id).length);
    });
    var wd = weekDone(w);
    C.lists[key].loops.forEach(function (lk) {
      var p = loopPlan(C.loops[lk], wd, w);
      total += p.total;
      done += p.done;
    });
    return { done: done, total: total };
  }
  // The date of the first school day of week w (today if the week has no days yet).
  function wkFirstDate(w) {
    var f = '';
    (S.days || []).forEach(function (d) {
      if (d.w === w && (!f || d.date < f)) f = d.date;
    });
    return f || today();
  }
  // Mum can set how many of a rot group come each week (S.rotN, e.g. PSLE practice: 4 or 1).
  // A weekly list can hold more than a week's worth: items with rot:'x' share Lp.rotN.x places a week,
  // and the ones suggested move along each week so every item gets its turn. Returns what still needs doing, in order.
  // A loop item marked once (e.g. the long-division lessons) goes away once it was done in an earlier week.
  // One marked after:'<id>' comes only once that item was done in an earlier week.
  function doneBefore(id, w) {
    for (var v in S.weeks) if (+v !== w && S.weeks[v] && S.weeks[v][id]) return true;
    return false;
  }
  function loopGone(li, wd, w) {
    if (wd[li.id]) return false;
    return (li.once && doneBefore(li.id, w)) || (li.after && !doneBefore(li.after, w));
  }
  function loopOnceId(id) {
    return Object.keys(C.loops).some(function (lk) {
      return C.loops[lk].items.some(function (li) {
        return li.id === id && (li.once || li.after);
      });
    });
  }
  function loopPlan(Lp, wd, w) {
    var seen = {},
      next = [],
      total = 0,
      done = 0;
    Lp.items.forEach(function (li) {
      if (li.every && (w || 1) % li.every && !wd[li.id]) return; // only on every 2nd week (unless already done)
      if (li.from && !wd[li.id] && wkFirstDate(w) < li.from) return; // not started yet in that week
      if (loopGone(li, wd, w)) return; // a one-time lesson done before, or not due yet
      var g = li.rot;
      if (!g) {
        total++;
        if (wd[li.id]) done++;
        else next.push(li);
        return;
      }
      if (seen[g]) return;
      seen[g] = 1;
      var gi = Lp.items.filter(function (x) {
        return x.rot === g;
      });
      var n = Math.min(((S.rotN || {})[g]) || (Lp.rotN || {})[g] || gi.length, gi.length),
        dn = gi.filter(function (x) {
          return wd[x.id];
        }).length;
      total += n;
      done += Math.min(n, dn);
      var off = (((w || 1) - 1) * n) % gi.length,
        ord = gi.slice(off).concat(gi.slice(0, off));
      ord
        .filter(function (x) {
          return !wd[x.id];
        })
        .slice(0, Math.max(0, n - dn))
        .forEach(function (x) {
          next.push(x);
        });
    });
    return { next: next, total: total, done: done };
  }
  function weekComplete(w) {
    return listsForProfile().every(function (k) {
      var st = weekStats(k, w);
      return st.done >= st.total;
    });
  }
  function doneToday(id) {
    var d = cur();
    return d ? dList(d.w, id).indexOf(d.n) >= 0 : false;
  }
  function addToday(id) {
    var d = cur();
    if (!d) return false;
    var a = wkd(d.w)[id] || (wkd(d.w)[id] = []);
    if (a.length >= 5) {
      (POEM_TICKS[id] || []).forEach(function (k) {
        markRead(k, d.n);
      });
      save();
      toast('All 5 done this week' + ((POEM_TICKS[id] || []).length ? ' · poem marked as read' : ''));
      return false;
    }
    a.push(d.n);
    (POEM_TICKS[id] || []).forEach(function (k) {
      markRead(k, d.n);
    });
    save();
    poemLink(id);
    return true;
  }
  function removeAt(id, k) {
    var d = cur();
    var a = wkd(d.w)[id] || [];
    var n = a.splice(k, 1)[0];
    if (n === d.n && a.indexOf(d.n) < 0)
      (POEM_TICKS[id] || []).forEach(function (pk) {
        var q = S.ptr[pk];
        if (!q) return;
        q.readOn = null;
        q.readDate = null;
        var len = ptrLen(pk);
        var i = len ? ((q.i % len) + len) % len : q.i;
        if (q.log && q.log[i] === today()) delete q.log[i];
      });
    save();
  }
  function todayCount(key) {
    var d = cur();
    if (!d) return 0;
    var c = 0;
    dailyItems(key).forEach(function (it) {
      dList(d.w, it.id).forEach(function (n) {
        if (n === d.n) c++;
      });
    });
    var wd = weekDone(d.w);
    C.lists[key].loops.forEach(function (lk) {
      C.loops[lk].items.forEach(function (li) {
        if (wd[li.id] === d.n) c++;
      });
    });
    return c;
  }

  // ---------- render: shell ----------
  function render() {
    try {
      ubApply();
    } catch (e) {}
    if (S.profile && ui.calReady) unifyPoems();
    document.body.classList.toggle('emily-mode', S.profile === 'emily');
    if (!S.profile) {
      app.innerHTML = welcomeHTML();
      return;
    }
    var lists = listsForProfile();
    if (!ui.tab || (ui.tab !== 'week' && lists.indexOf(ui.tab) < 0)) ui.tab = lists[0];
    autoStart();
    var day = cur(),
      offToday = calOn() && !calInfo(today()).school;
    var html = '<header class="top">' + topHTML(day, lists) + '</header><main>';
    if (!day) html += offToday ? holidayBanner(null) : startHTML();
    else {
      if (day.date !== today() && S.keepDay !== today()) html += offToday ? holidayBanner(day) : newDayBanner(day);
      else html += autoNoteBanner(day);
      html +=
        ui.tab === 'week'
          ? weekHTML()
          : ui.full
            ? '<div class="btns" style="margin:0 0 10px"><button class="btn ghost small" data-act="fullview">‹ Back to today</button></div>' +
              listHTML(ui.tab, day.w, false)
            : examBanner(ui.tab) + planHTML(ui.tab, day.w);
    }
    if (isoD(today()).getDay() === 0 && lists.indexOf('emma') >= 0) html = html.replace('<main>', '<main>' + sundayHTML());
    html += '</main><footer class="brand">' + esc(C.meta.brand) + '</footer>';
    app.innerHTML = html;
    if (ui.timer) tick();
    ltAfterRender();
    if (ui.sheet && !document.querySelector('.scrim')) openSheet(ui.sheet, ui.sheetArg, true);
  }

  function welcomeHTML() {
    return (
      '<div class="welcome" style="padding-top:24px"><h1 style="font-family:var(--f-display);font-size:34px;margin:0">Our School Days</h1>' +
      '<p class="muted" style="margin:0;max-width:60ch">Which list lives on this iPad? You can change this later under ⚙︎.</p>' +
      '<div class="who-pick">' +
      profileButtons() +
      '</div></div>' +
      '<footer class="brand">' +
      esc(C.meta.brand) +
      '</footer>'
    );
  }
  function profileButtons() {
    return [
      ['emma', NM.emma, NM.emma + "'s list"],
      ['emily', NM.emily, NM.emily + "'s list"],
      ['all', 'Everything', "Both lists, for Mum's phone or iPad"]
    ]
      .map(function (o) {
        var c = o[0] === 'all' ? 'ink' : o[0];
        return (
          '<button data-act="setprofile" data-v="' +
          o[0] +
          '" style="border-color:var(--' +
          c +
          ')' +
          (S.profile === o[0] ? ';border-width:3px' : '') +
          '"><b style="color:var(--' +
          c +
          ')">' +
          o[1] +
          (S.profile === o[0] ? ' ✓' : '') +
          '</b><span class="muted">' +
          o[2] +
          '</span></button>'
        );
      })
      .join('');
  }

  function topHTML(day, lists) {
    var whoVar = ui.tab === 'week' ? 'var(--ink)' : 'var(--' + whoOf(ui.tab) + ')';
    document.documentElement.style.setProperty('--who', whoVar);
    var title = day ? 'Week ' + day.w : 'Ready to begin';
    var tw = termWeekOf(day);
    var sub = day
      ? (tw ? (tw.term.name || 'Term') + ', week ' + tw.week + ' · ' : '') +
        'Day ' +
        day.n +
        ' · school day ' +
        dayInWeek(day) +
        ' of this week · ' +
        fmtDate(day.date)
      : 'Nothing recorded yet';
    var pct = 0;
    if (day && ui.tab !== 'week') {
      var st = weekStats(ui.tab, day.w);
      pct = st.total ? Math.round((st.done / st.total) * 100) : 0;
      sub += ' · ' + st.done + ' of ' + st.total + ' this week · ' + todayCount(ui.tab) + ' today';
    }
    var tabs =
      (lists.length > 1
        ? lists
            .map(function (k) {
              return (
                '<button class="tab ' +
                C.lists[k].who +
                '" role="tab" aria-selected="' +
                (ui.tab === k) +
                '" data-act="tab" data-v="' +
                k +
                '">' +
                esc(C.lists[k].name) +
                '</button>'
              );
            })
            .join('')
        : '<button class="tab ' +
          C.lists[lists[0]].who +
          '" role="tab" aria-selected="' +
          (ui.tab === lists[0]) +
          '" data-act="tab" data-v="' +
          lists[0] +
          '">' +
          esc(C.lists[lists[0]].name) +
          '</button>') +
      '<button class="tab week" role="tab" aria-selected="' +
      (ui.tab === 'week') +
      '" data-act="tab" data-v="week">Past weeks</button>';
    return (
      '<div class="toprow"><div class="dayline"><h1>' +
      title +
      '</h1><span class="sub">' +
      esc(sub) +
      '</span></div>' +
      '<button class="iconbtn" data-act="sheet" data-v="settings" aria-label="Grown-ups">⚙︎</button></div>' +
      '<div class="tabs" role="tablist">' +
      tabs +
      '</div>' +
      (day && ui.tab !== 'week'
        ? '<div class="progress" aria-hidden="true"><i style="width:' + pct + '%"></i></div>'
        : '')
    );
  }

  function startHTML() {
    var Y = window.SDsync,
      st = Y && Y.status();
    var warn =
      st && st.available && !st.user
        ? '<div class="banner" style="border-color:var(--warn)"><p><b>Used the app before?</b> This device is not signed in to the family account, so it is starting empty. Tap ⚙︎ and sign in first — your days, poems and progress come back from the family account. (Opening the app in Safari instead of from its Home Screen icon also starts empty.)</p><button class="btn" data-act="sheet" data-v="settings">Sign in</button></div>'
        : '';
    if (calOn()) {
      var nx0 = calInfo(today()).school ? today() : nextSchoolDate(today());
      return (
        warn +
        '<div class="banner"><p><b>' +
        (nx0 === today() ? 'Today is the first school day.' : 'The first school day is ' + esc(termLabel(nx0)) + '.') +
        '</b> It starts by itself.</p><button class="btn" data-act="startday">Start Day 1 now</button></div>'
      );
    }
    return (
      warn +
      '<div class="banner"><p><b>Start your first school day.</b> The app counts school days, not dates, so travel and breaks never put you behind. Each week\'s work is on one page; finish it early and the next week starts.</p><button class="btn" data-act="startday">Start Day 1</button></div>'
    );
  }
  // The Monday of the calendar week a date falls in, so a break that crosses a weekend can start a fresh week.
  function mondayOf(iso) {
    var p = String(iso || '').split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    if (isNaN(d)) return '';
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
  }
  function newCalWeek(day) {
    return !!day && mondayOf(day.date) !== mondayOf(today());
  }
  // ---------- school calendar: terms, holidays and days off; school days start by themselves ----------
  // S.cal = { on, wd: [1..5], terms: { id: { name, s, e } }, off: { id: { s, e, why } } }, dates as YYYY-MM-DD.
  function isoD(iso) {
    var p = String(iso).split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function isoOf(d) {
    return (
      d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
    );
  }
  function isoAdd(iso, n) {
    var d = isoD(iso);
    d.setDate(d.getDate() + n);
    return isoOf(d);
  }
  function calObj() {
    S.cal = S.cal || {};
    var c = S.cal;
    c.terms = c.terms || {};
    c.off = c.off || {};
    if (!c.wd) c.wd = [1, 2, 3, 4, 5];
    return c;
  }
  function calTerms() {
    var c = S.cal || {},
      T = c.terms || {};
    return Object.keys(T)
      .map(function (id) {
        return { id: id, name: T[id].name || '', s: T[id].s, e: T[id].e };
      })
      .filter(function (t) {
        return t.s && t.e;
      })
      .sort(function (a, b) {
        return a.s < b.s ? -1 : 1;
      });
  }
  function calOffs() {
    var O = (S.cal || {}).off || {};
    return Object.keys(O)
      .map(function (id) {
        return { id: id, s: O[id].s, e: O[id].e || O[id].s, why: O[id].why || '' };
      })
      .filter(function (o) {
        return o.s;
      })
      .sort(function (a, b) {
        return a.s < b.s ? -1 : 1;
      });
  }
  function calOn() {
    return !!(S.cal && S.cal.on && calTerms().length);
  }
  function calWd() {
    var w = (S.cal && S.cal.wd) || [1, 2, 3, 4, 5];
    return Array.isArray(w) ? w : Object.keys(w).map(Number);
  }
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function calInfo(iso) {
    var term =
      calTerms().filter(function (t) {
        return t.s <= iso && iso <= t.e;
      })[0] || null;
    var off =
      calOffs().filter(function (o) {
        return o.s <= iso && iso <= o.e;
      })[0] || null;
    var wday = calWd().indexOf(isoD(iso).getDay()) >= 0;
    var why = !term ? 'holiday' : off ? 'off' : !wday ? 'weekend' : '';
    return { term: term, off: off, wday: wday, school: !why, why: why };
  }
  function nextSchoolDate(from) {
    for (var i = 1; i < 400; i++) {
      var d = isoAdd(from, i);
      if (calInfo(d).school) return d;
    }
    return null;
  }
  // Which week of its term a school day falls in: the number of different curriculum weeks used in the term so far.
  function termWeekOf(day) {
    if (!calOn() || !day) return null;
    var t = calInfo(day.date).term;
    if (!t) return null;
    var ws = {};
    S.days.forEach(function (d) {
      if (d.date >= t.s && d.date <= day.date && d.n <= day.n) ws[d.w] = 1;
    });
    return { term: t, week: Object.keys(ws).length };
  }
  // On a school day, today's school day starts by itself. A new calendar week (Monday, or the first day back
  // after a break) begins the next week of work.
  function autoStart() {
    if (!calOn() || !ui.calReady) return false;
    var t = today(),
      last = cur();
    if (last && last.date >= t) return false;
    if (S.keepDay === t) return false;
    if (!calInfo(t).school) return false;
    var w = 1;
    if (last) w = S.stayWeek ? last.w : S.forceNewWeek || mondayOf(last.date) !== mondayOf(t) ? last.w + 1 : last.w;
    S.stayWeek = false;
    S.forceNewWeek = false;
    S.keepDay = null;
    S.days.push({ n: last ? last.n + 1 : 1, w: w, date: t, ticks: {}, picks: {}, auto: 1 });
    ui.autoNote = t;
    save();
    return true;
  }
  function dropLastDay() {
    var gone = S.days.pop();
    if (gone)
      Object.keys(S.weeks[gone.w] || {}).forEach(function (id) {
        if (S.weeks[gone.w][id] === gone.n) delete S.weeks[gone.w][id];
      });
    return gone;
  }
  function dayHasWork(d) {
    return (
      Object.keys(d.ticks || {}).length ||
      Object.keys(d.picks || {}).some(function (k) {
        return (d.picks[k] || []).length;
      })
    );
  }
  function whyText(ci) {
    if (ci.why === 'holiday') return 'It’s the school holidays.';
    if (ci.why === 'off') return 'Today is a day off' + (ci.off.why ? ': ' + ci.off.why : '') + '.';
    return (
      'There’s no school on ' +
      ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'][isoD(today()).getDay()] +
      '.'
    );
  }
  function termLabel(iso) {
    var n = nextSchoolDate(isoAdd(iso, -1));
    if (!n) return '';
    var ci = calInfo(n);
    return fmtDate(n) + (ci.term && ci.term.name ? ' (' + ci.term.name + ')' : '');
  }
  // The older girl's Sunday reading: Trial and Triumph (Hannula, 1999; her own copy). Shown on Sundays only. It is not school
  // work, so it never counts as missed. She ticks the chapter she read; the next one is offered next Sunday.
  function sunRec() { S.sunread = S.sunread || { next: 1, days: {} }; S.sunread.days = S.sunread.days || {}; return S.sunread; }
  function sundayHTML() {
    var R = sunRec(), t = today(), done = R.days[t];
    return '<div class="card"><div class="kicker">Sunday reading</div><h3 style="margin:2px 0 6px">📖 Trial and Triumph</h3>' +
      (done
        ? '<p style="margin:0 0 8px">✓ Chapter ' + done + ' read today. Well done. Tell someone the story.</p><button class="btn ghost small" data-act="sunundo">Not read after all</button>'
        : '<p style="margin:0 0 8px">Read chapter ' + R.next + ' in your own book, then tell the story to someone.</p><div class="btns"><button class="btn" data-act="sunread">I read chapter ' + R.next + '</button>' +
          '<button class="btn ghost small" data-act="sunnext" data-v="-1">−</button><button class="btn ghost small" data-act="sunnext" data-v="1">+</button></div><p class="small muted" style="margin:6px 0 0">Use − and + if you are on a different chapter.</p>') +
      '</div>';
  }
  // Shown on a day the calendar says is not a school day.
  function holidayBanner(day) {
    var ci = calInfo(today()),
      nx = nextSchoolDate(today());
    return (
      '<div class="banner"><p><b>' +
      esc(whyText(ci)) +
      '</b>' +
      (nx ? ' The next school day is ' + esc(termLabel(nx)) + '; it starts by itself.' : '') +
      '</p><div class="btns">' +
      '<button class="btn ghost" data-act="startday">Do a school day today anyway</button>' +
      (day ? '<button class="btn ghost" data-act="keepday">Look at Day ' + day.n + '</button>' : '') +
      '</div></div>'
    );
  }
  // After a day starts by itself: say so, and offer the choices a grown-up might want.
  function autoNoteBanner(day) {
    if (!day || !day.auto || day.date !== today() || S.calNoteSeen === today()) return '';
    var prev = S.days[S.days.length - 2],
      tw = termWeekOf(day),
      fresh = prev && prev.w !== day.w;
    return (
      '<div class="banner"><p><b>Day ' +
      day.n +
      ' started by itself</b> · Week ' +
      day.w +
      (tw ? ' (' + esc(tw.term.name || 'this term') + ', week ' + tw.week + ')' : '') +
      '.</p><div class="btns">' +
      '<button class="btn small" data-act="calnoteok">OK</button>' +
      (fresh && !dayHasWork(day)
        ? '<button class="btn ghost small" data-act="calstay">Stay on Week ' + prev.w + ' instead</button>'
        : '') +
      (!dayHasWork(day) ? '<button class="btn ghost small" data-act="caltodayoff">Take today off</button>' : '') +
      '</div></div>'
    );
  }
  // Suggested dates for the next term (CONTENT.calSuggest), added with one tap. Fixed ids, so adding twice does nothing.
  function calSuggestMissing(c) {
    var g = C.calSuggest,
      miss = [];
    if (!g) return miss;
    ['terms', 'off'].forEach(function (k) {
      Object.keys(g[k] || {}).forEach(function (id) {
        if (!(c[k] || {})[id] && !((c.skipSuggest || {})[id])) miss.push({ k: k, id: id, v: g[k][id] });
      });
    });
    return miss;
  }
  // Add the suggested dates by themselves, once: after that they are Mum's to change or delete (skipSuggest keeps them from coming back).
  function calAutoSuggest() {
    var c = calObj(),
      miss = calSuggestMissing(c);
    if (!miss.length) return;
    c.skipSuggest = c.skipSuggest || {};
    miss.forEach(function (m) {
      c[m.k][m.id] = JSON.parse(JSON.stringify(m.v));
      c.skipSuggest[m.id] = 1;
    });
    save();
    render();
  }
  function calSuggestHTML(c) {
    var miss = calSuggestMissing(c);
    if (!miss.length) return '';
    return (
      '<div class="cal-suggest" style="border:1px dashed var(--line,#ccc);border-radius:10px;padding:8px 10px;margin:0 0 8px">' +
      '<p class="small" style="margin:0 0 4px"><b>Suggested: ' +
      esc(C.calSuggest.label || 'next term') +
      '</b></p>' +
      miss
        .map(function (m) {
          var v = m.v,
            when = fmtDate(v.s) + (v.e && v.e !== v.s ? ' to ' + fmtDate(v.e) : '');
          return '<p class="small" style="margin:0">' + esc(m.k === 'terms' ? v.name : 'Day off · ' + v.why) + ': ' + esc(when) + '</p>';
        })
        .join('') +
      (C.calSuggest.note ? '<p class="small muted" style="margin:4px 0 0">' + esc(C.calSuggest.note) + '</p>' : '') +
      '<div class="btns"><button class="btn small" data-act="calsuggest">Add these dates</button>' +
      '<button class="btn ghost small" data-act="calnosuggest">Not now</button></div></div>'
    );
  }
  function calCardHTML() {
    var c = S.cal || {},
      T = calTerms(),
      O = calOffs(),
      wd = calWd(),
      on = !!c.on;
    var h =
      '<div class="card"><h3>School calendar</h3><p class="small muted" style="margin:0 0 8px">Put in your terms. On a school day the app starts the day by itself, and the first school day of each calendar week starts the next week of work. Holidays and days off are skipped.</p>' +
      '<div class="btns"><button class="btn ' +
      (on ? '' : 'ghost ') +
      'small" data-act="calon">' +
      (on ? '✓ Days start by themselves' : 'Start days by themselves') +
      '</button></div>' +
      '<p class="small" style="margin:10px 0 4px"><b>School days of the week</b></p><div class="seg">' +
      [1, 2, 3, 4, 5, 6, 0]
        .map(function (d) {
          return (
            '<button data-act="calwd" data-v="' +
            d +
            '" aria-pressed="' +
            (wd.indexOf(d) >= 0) +
            '">' +
            DOW[d] +
            '</button>'
          );
        })
        .join('') +
      '</div>' +
      '<p class="small" style="margin:12px 0 4px"><b>Terms</b></p>' +
      calSuggestHTML(c);
    var Tall = Object.keys(c.terms || {})
      .map(function (id) {
        return { id: id, name: c.terms[id].name || '', s: c.terms[id].s || '', e: c.terms[id].e || '' };
      })
      .sort(function (a, b) {
        return (a.s || '9') < (b.s || '9') ? -1 : 1;
      });
    h += Tall.length
      ? Tall.map(function (t, i) {
          var bad = t.s && t.e && t.e < t.s,
            next = Tall[i + 1],
            clash = next && next.s && t.e && next.s <= t.e;
          var wks = t.s && t.e && !bad ? Math.round((isoD(t.e) - isoD(t.s)) / 864e5 / 7 + 0.4) : 0;
          return (
            '<div class="cal-row"><input type="text" data-calf="terms|' +
            t.id +
            '|name" value="' +
            esc(t.name) +
            '" placeholder="Term name" style="flex:1 1 120px">' +
            '<label class="small">from <input type="date" data-calf="terms|' +
            t.id +
            '|s" value="' +
            esc(t.s) +
            '"></label><label class="small">to <input type="date" data-calf="terms|' +
            t.id +
            '|e" value="' +
            esc(t.e) +
            '"></label>' +
            '<span class="small muted">' +
            (wks ? 'about ' + wks + ' weeks' : '') +
            '</span>' +
            '<span class="btns" style="margin:0"><button class="btn ghost small" data-act="calext" data-v="' +
            t.id +
            '">Extend a week</button><button class="btn ghost small" data-act="calrmterm" data-v="' +
            t.id +
            '">' +
            (ui.calRm === t.id ? 'Tap again to delete' : 'Delete') +
            '</button></span>' +
            (bad
              ? '<p class="small" style="color:var(--warn);margin:0;flex-basis:100%">The end is before the start.</p>'
              : '') +
            (clash
              ? '<p class="small" style="color:var(--warn);margin:0;flex-basis:100%">This term runs into ' +
                esc(next.name || 'the next term') +
                '.</p>'
              : '') +
            '</div>' +
            (next && t.e && next.s && next.s > isoAdd(t.e, 1)
              ? '<p class="small muted cal-break">Holiday · ' +
                esc(fmtDate(isoAdd(t.e, 1))) +
                ' to ' +
                esc(fmtDate(isoAdd(next.s, -1))) +
                '</p>'
              : '')
          );
        }).join('')
      : '<p class="small muted" style="margin:0">No terms yet.</p>';
    h += '<div class="btns"><button class="btn small" data-act="caladdterm">＋ Add a term</button></div>';
    h +=
      '<p class="small" style="margin:14px 0 4px"><b>Extra days off</b> <span class="muted">(public holidays, trips, a sick day)</span></p>' +
      (O.length
        ? O.map(function (o) {
            return (
              '<div class="cal-row"><input type="text" data-calf="off|' +
              o.id +
              '|why" value="' +
              esc(o.why) +
              '" placeholder="What for?" style="flex:1 1 120px"><label class="small">from <input type="date" data-calf="off|' +
              o.id +
              '|s" value="' +
              esc(o.s) +
              '"></label><label class="small">to <input type="date" data-calf="off|' +
              o.id +
              '|e" value="' +
              esc(o.e) +
              '"></label>' +
              '<button class="btn ghost small" data-act="calrmoff" data-v="' +
              o.id +
              '">' +
              (ui.calRm === o.id ? 'Tap again to delete' : 'Delete') +
              '</button></div>'
            );
          }).join('')
        : '<p class="small muted" style="margin:0">None.</p>') +
      '<div class="btns"><button class="btn small" data-act="caladdoff">＋ Add days off</button></div>';
    if (on && T.length) {
      var nx = calInfo(today()).school ? today() : nextSchoolDate(today());
      h +=
        '<p class="small" style="margin:10px 0 0">' +
        (nx === today()
          ? 'Today is a school day.'
          : nx
            ? 'Next school day: ' + esc(termLabel(nx)) + '.'
            : 'No school days ahead; add the next term.') +
        '</p>';
    }
    return h + '</div>';
  }
  function calAct(act, v) {
    var c = calObj(),
      id;
    switch (act) {
      case 'calon':
        c.on = !c.on;
        save();
        if (c.on) {
          ui.calReady = true;
          autoStart();
        }
        render();
        refreshSheet();
        break;
      case 'calwd':
        var wd = calWd().slice(),
          d = +v,
          i = wd.indexOf(d);
        if (i >= 0) wd.splice(i, 1);
        else wd.push(d);
        c.wd = wd.sort();
        save();
        refreshSheet();
        break;
      case 'caladdterm':
        var T = calTerms(),
          last = T[T.length - 1],
          s = last ? isoAdd(last.e, 1) : today();
        while (isoD(s).getDay() !== 1) s = isoAdd(s, 1);
        c.terms['t' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)] = {
          name: 'Term ' + (Object.keys(c.terms).length + 1),
          s: s,
          e: isoAdd(s, 7 * 10 - 3)
        };
        save();
        refreshSheet();
        break;
      case 'calsuggest':
        calSuggestMissing(c).forEach(function (m) {
          c[m.k][m.id] = JSON.parse(JSON.stringify(m.v));
        });
        save();
        toast('Dates added');
        refreshSheet();
        render();
        break;
      case 'calnosuggest':
        c.skipSuggest = c.skipSuggest || {};
        calSuggestMissing(c).forEach(function (m) {
          c.skipSuggest[m.id] = 1;
        });
        save();
        refreshSheet();
        break;
      case 'calext':
        if (c.terms[v] && c.terms[v].e) {
          c.terms[v].e = isoAdd(c.terms[v].e, 7);
          save();
          toast('Extended to ' + fmtDate(c.terms[v].e));
          refreshSheet();
          render();
        }
        break;
      case 'caladdoff':
        c.off['o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)] = {
          s: today(),
          e: today(),
          why: ''
        };
        save();
        refreshSheet();
        break;
      case 'calrmterm':
      case 'calrmoff':
        if (ui.calRm !== v) {
          ui.calRm = v;
          refreshSheet();
          return;
        }
        ui.calRm = null;
        delete c[act === 'calrmterm' ? 'terms' : 'off'][v];
        save();
        refreshSheet();
        render();
        break;
      case 'calnoteok':
        S.calNoteSeen = today();
        save();
        render();
        break;
      case 'calstay':
        var day = cur(),
          prev = S.days[S.days.length - 2];
        if (day && prev && !dayHasWork(day)) {
          day.w = prev.w;
          S.calNoteSeen = today();
          save();
          toast('Staying on Week ' + prev.w);
          render();
        }
        break;
      case 'caltodayoff':
        var dd = cur();
        if (dd && dd.date === today() && !dayHasWork(dd)) dropLastDay();
        id = 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        c.off[id] = { s: today(), e: today(), why: 'Day off' };
        save();
        toast('Today is a day off');
        render();
        break;
    }
  }
  function newDayBanner(day) {
    var used = S.days.filter(function (d) {
      return d.w === day.w;
    }).length;
    var complete = weekComplete(day.w);
    var nextWeek = S.forceNewWeek || complete || used >= 5;
    if (!nextWeek && newCalWeek(day)) {
      return (
        '<div class="banner"><p>Last school day was Day ' +
        day.n +
        ' (' +
        esc(fmtDate(day.date)) +
        '), in an earlier week. Today can begin a fresh week, or carry on with what is left of Week ' +
        day.w +
        '.</p><div class="btns">' +
        '<button class="btn" data-act="startweek">Start Week ' +
        (day.w + 1) +
        ' · Day ' +
        (day.n + 1) +
        '</button>' +
        '<button class="btn ghost" data-act="startday">Day ' +
        (day.n + 1) +
        ', carry on Week ' +
        day.w +
        ' (school day ' +
        (used + 1) +
        ')</button>' +
        '<button class="btn ghost" data-act="keepday">Keep working on Day ' +
        day.n +
        '</button></div></div>'
      );
    }
    var msg = complete
      ? 'Week ' + day.w + ' is all done. Well done!'
      : used >= 5
        ? 'Five school days of Week ' + day.w + ' are used.'
        : 'Last school day was Day ' + day.n + ' (' + esc(fmtDate(day.date)) + ').';
    return (
      '<div class="banner"><p>' +
      msg +
      '</p><div class="btns"><button class="btn" data-act="startday">Start Day ' +
      (day.n + 1) +
      (nextWeek ? ' · Week ' + (day.w + 1) : '') +
      '</button>' +
      (used >= 5 && !complete
        ? '<button class="btn ghost" data-act="stayweek">Day ' + (day.n + 1) + ', finish Week ' + day.w + '</button>'
        : '') +
      '<button class="btn ghost" data-act="keepday">Keep working on Day ' +
      day.n +
      '</button></div></div>'
    );
  }

  function allDaily(listKey) {
    var out = [];
    C.lists[listKey].sections.forEach(function (s) {
      out = out.concat(s.items);
    });
    return out;
  }

  // ---------- render: a week's list on one page ----------
  function isMomName(n) {
    return /with mom/i.test(n);
  }
  function listHTML(key, w, readonly) {
    var L = C.lists[key];
    var d = cur();
    var html = '';
    if (!readonly && weekComplete(w) && d && d.w === w)
      html +=
        '<div class="banner"><p><b>Everything for Week ' +
        w +
        ' is done!</b> Start the next week whenever you are ready.</p><button class="btn" data-act="startday">Start Week ' +
        (w + 1) +
        '</button></div>';
    var notes = pickNotes(key);
    function secHTML(sec) {
      var items = sec.items.filter(function (it) {
        return !it.pick;
      });
      if (!sec.items.length) return '';
      var done = items.reduce(function (t, it) {
        return t + Math.min(5, dList(w, it.id).length);
      }, 0);
      var h =
        '<section class="section"><h2>' +
        esc(sec.name) +
        '<small>5 times each · ' +
        done +
        '/' +
        items.length * 5 +
        '</small></h2><div class="rows">';
      sec.items.forEach(function (it) {
        h += it.pick ? pickRowHTML(it, w) : dailyRowHTML(it, w, readonly);
      });
      return h + '</div></section>';
    }
    function loopHTML(lk) {
      var Lp = C.loops[lk];
      var wd = weekDone(w);
      var pn = notes[lk];
      var lpp = loopPlan(Lp, wd, w),
        done = lpp.done;
      var hint = [];
      if (pn)
        hint.push(
          (Lp.items.length === pn.n * 5 ? pn.n + ' a day' : 'about ' + (pn.n === 1 ? 'one' : 'two') + ' a day') +
            (pn.note ? ', ' + pn.note : '')
        );
      if (Lp.note) hint.push(Lp.note);
      if (Lp.narration)
        hint.push(
          'written so far: ' +
            Lp.items.filter(function (i) {
              return S.narrWritten[w + ':' + i.id];
            }).length
        );
      var h =
        '<section class="section" id="loop-' +
        lk +
        '"><h2>' +
        esc(Lp.name) +
        '<small>' +
        done +
        '/' +
        lpp.total +
        '</small></h2>' +
        (hint.length ? '<p class="small muted" style="margin:-4px 0 8px">' + esc(hint.join(' · ')) + '</p>' : '') +
        '<div class="rows">';
      var order = Lp.items.filter(function (li) {
        return !loopGone(li, wd, w);
      });
      if (!order.length) return '';
      if (!readonly)
        order.sort(function (a, b) {
          var fa = !wd[a.id] && slipFlag(a.id, w, true) ? 1 : 0,
            fb = !wd[b.id] && slipFlag(b.id, w, true) ? 1 : 0;
          return fb - fa || Lp.items.indexOf(a) - Lp.items.indexOf(b);
        });
      order.forEach(function (li) {
        h += loopRowHTML(li, w, Lp, readonly);
      });
      return h + '</div></section>';
    }
    var own = L.sections.filter(function (s) {
        return !isMomName(s.name);
      }),
      mom = L.sections.filter(function (s) {
        return isMomName(s.name);
      });
    var ownLoops = L.loops.filter(function (lk) {
        return !isMomName(C.loops[lk].name);
      }),
      momLoops = L.loops.filter(function (lk) {
        return isMomName(C.loops[lk].name);
      });
    own.forEach(function (s) {
      html += secHTML(s);
    });
    ownLoops.forEach(function (lk) {
      html += loopHTML(lk);
    });
    if (mom.length || momLoops.length) {
      html +=
        '<div class="mom-divider"><span>With Mum</span><p class="small muted" style="margin:4px 0 0">Do these when Mum is free. Everything above you can do on your own.</p></div>';
      mom.forEach(function (s) {
        html += secHTML(s);
      });
      momLoops.forEach(function (lk) {
        html += loopHTML(lk);
      });
    }
    return html;
  }

  // ---------- render: today + this week (the girls' page) ----------
  // Today: every job for today, in any order she likes; done ones drop to the bottom. This week: every job with a dot for each time done.
  // Jobs from a weekly list (narration, languages, maths...) show today's suggestion; tapping lets her choose another.
  function planRows(key, w) {
    var L = C.lists[key],
      d = cur(),
      wd = weekDone(w),
      rows = [],
      seen = {},
      all = [];
    L.sections.forEach(function (s) {
      s.items.forEach(function (it) {
        all.push({ it: it, mom: isMomName(s.name), sec: s.name });
      });
    });
    all.forEach(function (x) {
      var it = x.it;
      if (it.pick) {
        var grp = it.row
          ? all
              .filter(function (y) {
                return y.it.row === it.row;
              })
              .map(function (y) {
                return y.it;
              })
          : [it];
        if (it.row) {
          if (seen[it.row]) return;
          seen[it.row] = 1;
        }
        var need = 0,
          got = 0,
          made = 0,
          total = 0,
          sug = [],
          doneT = [];
        grp.forEach(function (g) {
          var Lp = C.loops[g.pick],
            items = Lp.items,
            lp = loopPlan(Lp, wd, w);
          var t =
            d && d.w === w
              ? items.filter(function (li) {
                  return wd[li.id] === d.n;
                })
              : [];
          var left = lp.total - lp.done;
          need += Math.min(g.n, t.length + left);
          got += Math.min(g.n, t.length);
          made += lp.done;
          total += lp.total;
          doneT = doneT.concat(
            t.map(function (li) {
              return li.label;
            })
          );
          if (t.length < g.n)
            sug = sug.concat(
              lp.next.slice(0, g.n - t.length).map(function (li) {
                return li.label;
              })
            );
        });
        if (!total && !made) return; // nothing from this list this week (e.g. not started yet)
        rows.push({
          it: it,
          mom: x.mom,
          sec: x.sec,
          pick: grp
            .map(function (g) {
              return g.pick;
            })
            .join(','),
          label: it.row === 'recite' ? 'Recitation' : it.label.replace(/ (Loop|·).*$/, ''),
          done: got >= need,
          cnt:
            grp.reduce(function (t, g) {
              return t + g.n;
            }, 0) > 1
              ? got + ' of ' + need + ' today'
              : '',
          sub:
            got >= need
              ? doneT.length
                ? '✓ ' + doneT.join(' · ')
                : 'all done this week'
              : 'Today: ' + sug.join(' · '),
          made: made,
          total: total
        });
      } else {
        var a = dList(w, it.id);
        rows.push({
          it: it,
          mom: x.mom,
          sec: x.sec,
          label: it.label,
          done: doneToday(it.id) || a.length >= 5,
          sub: peekFor(it) || it.note || '',
          made: Math.min(5, a.length),
          total: 5
        });
      }
    });
    return rows;
  }
  function planAct(r) {
    if (r.pick) return 'data-act="sheet" data-v="loop:' + r.pick + '"';
    return r.it.open
      ? 'data-act="sheet" data-v="' + r.it.open + '" data-tick="' + r.it.id + '"'
      : 'data-act="tday" data-v="' + r.it.id + '"';
  }
  // A past day (or today): every job, ticked if it was done that day. Mum can tick or untick what was forgotten.
  function dayEdSheet(key, n) {
    var L = C.lists[key],
      x = S.days.filter(function (y) {
        return y.n === n;
      })[0];
    if (!L || !x) return { title: 'Day', body: '<p class="muted">That day is not in the record.</p>' };
    var w = x.w,
      wd = weekDone(w),
      dn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][isoD(x.date).getDay()];
    var row = function (on, act, v, label, sub) {
      return (
        '<div class="row' +
        (on ? ' done' : '') +
        '"><button class="check" data-act="' +
        act +
        '" data-v="' +
        esc(v) +
        '" aria-pressed="' +
        on +
        '" aria-label="' +
        esc(label) +
        '">✓</button><span class="lbl"><b>' +
        esc(label) +
        '</b>' +
        (sub ? '<span class="peek">' + esc(sub) + '</span>' : '') +
        '</span></div>'
      );
    };
    var body =
      '<p class="small muted" style="margin:0 0 10px">Tap ✓ to tick a job that was done but not ticked, or to take a tick off.</p><div class="rows">';
    L.sections.forEach(function (s) {
      s.items.forEach(function (it) {
        if (it.pick) return;
        body += row(
          dList(w, it.id).indexOf(n) >= 0,
          'dtog',
          w + ':' + n + ':' + it.id,
          it.label,
          it.opt ? 'optional' : ''
        );
      });
    });
    body += '</div>';
    L.loops.forEach(function (lk) {
      var Lp = C.loops[lk];
      body += '<h3 style="margin:14px 0 6px">' + esc(Lp.name.replace(/ Loop\b/, '')) + '</h3><div class="rows">';
      Lp.items.forEach(function (li) {
        var on = wd[li.id] === n,
          other =
            wd[li.id] && !on
              ? S.days.filter(function (y) {
                  return y.n === wd[li.id];
                })[0]
              : null;
        body += row(
          on,
          'ltog',
          w + ':' + n + ':' + li.id,
          li.label,
          other
            ? 'done on ' +
                ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][isoD(other.date).getDay()] +
                ' · tap to move it here'
            : ''
        );
      });
      body += '</div>';
    });
    return { title: dn + ' · ' + esc(L.name), body: body };
  }
  function planHTML(key, w) {
    var L = C.lists[key],
      d = cur(),
      rows = planRows(key, w),
      st = weekStats(key, w);
    var main = rows.filter(function (r) {
        return !r.it.opt;
      }),
      doneN = main.filter(function (r) {
        return r.done;
      }).length;
    var days = S.days.filter(function (x) {
      return x.w === w;
    });
    var html = '';
    if (weekComplete(w) && d && d.w === w)
      html +=
        '<div class="banner"><p><b>Everything for Week ' +
        w +
        ' is done!</b> Start the next week whenever you are ready.</p><button class="btn" data-act="startday">Start Week ' +
        (w + 1) +
        '</button></div>';
    html +=
      '<div class="card plan-wk"><div class="plan-wk-top"><b>This week</b><span>' +
      st.done +
      ' of ' +
      st.total +
      ' done · ' +
      (st.total - st.done) +
      ' left</span></div>' +
      '<div class="plan-bar"><i style="width:' +
      (st.total ? Math.round((100 * st.done) / st.total) : 0) +
      '%"></i></div>' +
      '<div class="plan-days">' +
      [1, 2, 3, 4, 5]
        .map(function (k) {
          var x = days[k - 1];
          var on = x && d && x.n === d.n;
          var t =
            (x ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][isoD(x.date).getDay()] : 'Day ' + k) +
            (x && !on ? ' ✓' : '');
          return x
            ? '<button class="' +
                (on ? 'on' : 'past') +
                '" data-act="sheet" data-v="dayed:' +
                key +
                ':' +
                x.n +
                '" aria-label="See and change ' +
                t +
                '">' +
                t +
                '</button>'
            : '<span>' + t + '</span>';
        })
        .join('') +
      '</div></div>';
    html += '<section class="section"><h2>Today<small>' + doneN + ' of ' + main.length + ' done</small></h2>';
    if (d && d.w === w) {
      var ltT = ltTotals(key, w);
      if (ltT.day)
        html +=
          '<p class="small muted lt-day" style="margin:-4px 0 8px">About ' +
          ltHM(ltT.day) +
          ' of work today' +
          (ltT.dayLeft < ltT.day ? (ltT.dayLeft ? ' · ' + ltHM(ltT.dayLeft) + ' left' : ' · all done') : '') +
          '</p>';
    }
    var secs = [];
    rows.forEach(function (r) {
      if (secs.indexOf(r.sec) < 0) secs.push(r.sec);
    });
    secs.forEach(function (sn) {
      var sr = rows.filter(function (r) {
        return r.sec === sn;
      });
      if (secs.length > 1)
        html +=
          '<h3 class="plan-sec">' +
          esc(sn) +
          '<small>' +
          sr.filter(function (r) {
            return r.done && !r.it.opt;
          }).length +
          ' of ' +
          sr.filter(function (r) {
            return !r.it.opt;
          }).length +
          '</small></h3>';
      html += '<div class="rows">';
      var order = sr
        .filter(function (r) {
          return !r.done;
        })
        .concat(
          sr.filter(function (r) {
            return r.done;
          })
        );
      order.forEach(function (r) {
        var tags = [];
        var ltN = r.pick ? ltRowMins(key, r, w).all : ltMins(r.it);
        if (ltN && !r.done) tags.push(ltN + ' min');
        if (r.it.opt) tags.push('optional');
        if (r.mom) tags.push('with Mum');
        if (r.cnt) tags.push(r.cnt);
        var check = r.pick
          ? '<button class="check" ' + planAct(r) + ' aria-label="Choose: ' + esc(r.label) + '">✓</button>'
          : '<button class="check" data-act="tday" data-v="' +
            r.it.id +
            '" aria-pressed="' +
            r.done +
            '" aria-label="Done: ' +
            esc(r.label) +
            '">✓</button>';
        html +=
          '<div class="row' +
          (r.done ? ' done' : '') +
          (r.it.opt ? ' opt' : '') +
          '">' +
          check +
          '<span class="emoji" aria-hidden="true">' +
          esc(r.it.icon || '') +
          '</span>' +
          '<button class="lbl" ' +
          planAct(r) +
          (!r.pick && !r.done && r.it.open ? ltAttr(r.it) : '') +
          '><b>' +
          esc(r.label) +
          ' <span class="open-hint" aria-hidden="true">›</span></b>' +
          (r.sub ? '<span class="peek">' + esc(r.sub) + '</span>' : '') +
          (tags.length ? '<span class="meta">' + esc(tags.join(' · ')) + '</span>' : '') +
          '</button>' +
          (!r.pick && !r.done ? ltRowBtn(r.it) : '') +
          '</div>';
      });
      html += '</div>';
    });
    html += '</section>';
    html += '<section class="section"><h2>This week<small>a filled dot is done</small></h2><div class="rows">';
    rows.forEach(function (r) {
      var dots = '';
      for (var k = 0; k < r.total; k++) dots += '<i class="' + (k < r.made ? 'f' : '') + '"></i>';
      html +=
        '<div class="row plan-w' +
        (r.made >= r.total ? ' done' : '') +
        '"><span class="emoji" aria-hidden="true">' +
        esc(r.it.icon || '') +
        '</span><button class="lbl" ' +
        planAct(r) +
        '><b>' +
        esc(r.label) +
        '</b>' +
        (r.it.opt ? '<span class="meta">optional</span>' : '') +
        '</button><span class="dots">' +
        dots +
        '</span></div>';
    });
    html += '</div></section>';
    html +=
      '<div class="btns" style="margin-top:14px"><button class="btn ghost small" data-act="fullview">Mum: full list with minutes and loops</button></div>';
    return html;
  }
  // A weekly list as a sheet: she chooses which one to do.
  function loopPickSheet(keys) {
    var d = cur();
    if (!d) return { title: 'Choose', body: '<p class="empty">Start a school day first.</p>' };
    var body = '',
      names = [];
    keys.split(',').forEach(function (lk) {
      var Lp = C.loops[lk];
      if (!Lp) return;
      var wd = weekDone(d.w);
      names.push(Lp.name.replace(/ (Loop|·).*$/, ''));
      var lp = loopPlan(Lp, wd, d.w),
        done = Lp.items.filter(function (li) {
          return wd[li.id];
        });
      var left = lp.next.concat(
        Lp.items.filter(function (li) {
          return !wd[li.id] && lp.next.indexOf(li) < 0;
        })
      );
      body +=
        '<h3 style="margin:14px 0 6px">' +
        esc(Lp.name.replace(/ Loop\b/, '')) +
        ' <small class="muted">' +
        lp.done +
        ' of ' +
        lp.total +
        ' this week</small></h3>' +
        '<p class="small muted" style="margin:0 0 8px">Choose one.</p><div class="rows">' +
        left
          .concat(done)
          .map(function (li) {
            return loopRowHTML(li, d.w, Lp, false);
          })
          .join('') +
        '</div>';
    });
    return { title: names.join(' · '), body: body };
  }
  // For pages opened from a weekly list: tick the first one of that kind not yet done.
  function loopTickFor(open, label) {
    var d = cur();
    if (!d) return '';
    var wd = weekDone(d.w),
      its = [];
    Object.keys(C.loops).forEach(function (lk) {
      C.loops[lk].items.forEach(function (li) {
        if (li.open === open) its.push(li);
      });
    });
    if (!its.length) return '';
    var t = its.filter(function (li) {
      return wd[li.id] === d.n;
    })[0];
    if (t)
      return '<button class="btn ghost" data-act="loopdone" data-v="' + t.id + '">✓ Done today (tap to undo)</button>';
    var nx = its.filter(function (li) {
      return !wd[li.id];
    })[0];
    return nx
      ? '<button class="btn" data-act="loopdone" data-v="' + nx.id + '">' + esc(label || 'Done') + '</button>'
      : '<span class="small muted">All done this week.</span>';
  }
  function peekFor(it) {
    if (!it.open) return '';
    var o = it.open;
    try {
      if (o === 'poem:emma' || o === 'poem:emily') {
        var who = o.split(':')[1];
        var P = C.poets[who];
        var p = ptr('poem_' + who);
        return P.poems[p.i % P.poems.length].title;
      }
      if (o === 'poem:together') {
        var a = C.poets.emma.poems[ptr('poem_emma').i % C.poets.emma.poems.length].title,
          b = C.poets.emily.poems[ptr('poem_emily').i % C.poets.emily.poems.length].title;
        return a + ' · ' + b;
      }
      if (o === 'chinese') {
        var cp = C.chinese.poems[(S.ptr.chinese ? S.ptr.chinese.i : 0) % C.chinese.poems.length];
        return cp.title + ' · ' + C.chinese.poet.split(' ')[0];
      }
      if (o === 'bible') {
        var ot = bibleLesson('ot'),
          nt = bibleLesson('nt');
        return (ot ? 'OT ' + ot.n : 'OT done') + ' · ' + (nt ? 'NT ' + nt.n : 'NT done');
      }
      if (o.indexOf('song:') === 0) {
        var s = currentSong(o.split(':')[1]);
        return s ? s.title : '';
      }
      if (o === 'dance')
        return 'Next: ' + C.dance.folk.list[(S.ptr.dance ? S.ptr.dance.i : 0) % C.dance.folk.list.length];
      if (o === 'solfa')
        return (
          C.solfa.unit + ' · ' + C.solfa.lessons[Math.min(S.ptr.solfa ? S.ptr.solfa.i : 0, C.solfa.lessons.length - 1)]
        );
      if (o === 'picture') {
        var pi = (S.ptr.picture ? S.ptr.picture.i : 0) % C.pictures.list.length;
        return C.pictures.list[pi].title;
      }
      if (o === 'music') {
        var mi = (S.ptr.music ? S.ptr.music.i : 0) % C.music.list.length;
        return C.music.list[mi].split(' (')[0];
      }
      if (o === 'verses') {
        var n = scmCount();
        return n ? n + ' card' + (n > 1 ? 's' : '') + ' to say today' : 'Open the verse box';
      }
      if (o.indexOf('recite:') === 0) {
        var rp = o.split(':');
        var rt = reciteToday(rp[1], rp[2]);
        return rt ? 'Today: ' + rt.title : '';
      }
      if (o === 'tiktok') return 'Ideas to try';
      if (o === 'stretch') return C.stretch.steps.length + ' stretches, step by step';
      if (o.indexOf('reading:') === 0) {
        var R = C.readings[o.split(':')[1]];
        if (R.pending) return R.book;
        var ri = readingIndex(o.split(':')[1]);
        return R.contents[ri];
      }
      if (o.indexOf('book:') === 0) return bookPeek(o.split(':')[1]);
      if (o === 'drawing') return 'Drawing record';
      if (o.indexOf('math:') === 0) return mtPeek(o.split(':')[1]);
      if (o.indexOf('num:') === 0) return nmPeek(o.split(':')[1]);
      if (o.indexOf('numq:') === 0) return nmQPeek(o.split(':')[1]);
      if (o === 'rd' || o === 'rd:emma') return rdPeekFor(o === 'rd:emma' ? 'emma' : 'emily');
    } catch (e) {}
    return '';
  }

  function labelPart(it, act, extra) {
    var meta = [];
    var ltN = ltMinsAny(it);
    if (ltN) meta.push(ltN + ' min');
    if (it.note) meta.push(it.note);
    var peek = peekFor(it);
    return (
      '<span class="emoji" aria-hidden="true">' +
      esc(it.icon || '') +
      '</span>' +
      '<button class="lbl" ' +
      act +
      '><b>' +
      esc(it.label) +
      (it.open ? ' <span class="open-hint" aria-hidden="true">›</span>' : '') +
      '</b>' +
      (meta.length ? '<span class="meta">' + esc(meta.join(' · ')) + '</span>' : '') +
      (peek ? '<span class="peek">' + esc(peek) + '</span>' : '') +
      (extra || '') +
      '</button>'
    );
  }
  function timerPart(it) {
    var lb = ltBtnFor(it);
    if (lb) return lb;
    return it.mins
      ? '<button class="timer" data-act="timer" data-id="' +
          it.id +
          '" data-mins="' +
          it.mins +
          '" data-label="⏱ ' +
          it.mins +
          '">⏱ ' +
          it.mins +
          '</button>'
      : '<span class="timer ph" aria-hidden="true">⏱ 30</span>';
  }

  function dailyRowHTML(it, w, readonly) {
    var a = dList(w, it.id);
    var d = cur();
    var full = a.length >= 5;
    var boxes = '<span class="boxes" role="group" aria-label="' + a.length + ' of 5 done">';
    for (var k = 0; k < 5; k++) {
      var n = a[k];
      boxes += readonly
        ? '<span class="box' + (n ? ' f' : '') + '">' + (n ? '✓' : '') + '</span>'
        : '<button class="box' +
          (n ? ' f' : '') +
          (n && d && n === d.n ? ' t' : '') +
          '" data-act="box" data-v="' +
          it.id +
          '" data-k="' +
          k +
          '" aria-label="' +
          (n ? 'Undo, done on day ' + n : 'Mark done') +
          '">' +
          (n ? '✓' : '') +
          '</button>';
    }
    boxes += '</span>';
    var act = readonly
      ? 'disabled'
      : it.open
        ? 'data-act="sheet" data-v="' + it.open + '" data-tick="' + it.id + '"'
        : 'data-act="addday" data-v="' + it.id + '"';
    var slip = !readonly && a.length < 3 ? slipFlag(it.id, w, false) : 0;
    return (
      '<div class="row' +
      (full ? ' done' : '') +
      (slip ? ' slipping' : '') +
      '">' +
      labelPart(it, act, slipHTML(slip, false)) +
      boxes +
      (readonly ? '' : timerPart(it)) +
      '</div>'
    );
  }

  // A daily row for a loop: it ticks itself, one box for every n loop items done this week.
  function pickRowHTML(it, w) {
    var Lp = C.loops[it.pick];
    var wd = weekDone(w);
    var d = cur();
    var doneIds = Lp.items.filter(function (li) {
      return wd[li.id];
    });
    var checks = Math.min(5, Math.floor(doneIds.length / it.n));
    var todayN =
      d && d.w === w
        ? doneIds.filter(function (li) {
            return wd[li.id] === d.n;
          }).length
        : 0;
    var boxes = '<span class="boxes auto" aria-label="' + checks + ' of 5 done">';
    var before = Math.min(5, Math.floor((doneIds.length - todayN) / it.n));
    for (var k = 0; k < 5; k++)
      boxes +=
        '<span class="box' +
        (k < checks ? ' f' : '') +
        (k >= before && k < checks ? ' t' : '') +
        '">' +
        (k < checks ? '✓' : '') +
        '</span>';
    boxes += '</span>';
    var meta = [];
    if (ltMins(it)) meta.push(ltMins(it) + ' min');
    meta.push(todayN ? todayN + ' done today' : 'ticks itself');
    return (
      '<div class="row' +
      (checks >= 5 ? ' done' : '') +
      '"><span class="emoji" aria-hidden="true">' +
      esc(it.icon || '') +
      '</span>' +
      '<button class="lbl" data-act="toloop" data-v="' +
      it.pick +
      '"><b>' +
      esc(it.label) +
      ' <span class="open-hint" aria-hidden="true">↓</span></b><span class="meta">' +
      esc(meta.join(' · ')) +
      '</span></button>' +
      boxes +
      timerPart(it) +
      '</div>'
    );
  }

  function loopRowHTML(li, w, Lp, readonly) {
    var wd = weekDone(w);
    var on = !!wd[li.id];
    var extra = on
      ? '<span class="meta">Done on day ' +
        wd[li.id] +
        (S.narrWritten[w + ':' + li.id] ? ' · ✍️ written' : '') +
        '</span>'
      : readonly
        ? ''
        : slipHTML(slipFlag(li.id, w, true), true);
    var ltP = !readonly && !on && li.open ? ltLoopParent(Lp) : null;
    var act = readonly
      ? 'disabled'
      : li.open
        ? 'data-act="sheet" data-v="' + li.open + '"' + (ltP ? ltAttr(ltP, li) : '')
        : 'data-act="loopdone" data-v="' + li.id + '"';
    return (
      '<div class="row' +
      (on ? ' done' : '') +
      (!on && !readonly && slipFlag(li.id, w, true) ? ' slipping' : '') +
      '">' +
      (readonly
        ? '<span class="check">' + (on ? '✓' : '') + '</span>'
        : '<button class="check" data-act="loopdone" data-v="' +
          li.id +
          '" aria-pressed="' +
          on +
          '" aria-label="Done: ' +
          esc(li.label) +
          '">✓</button>') +
      labelPart(li, act, extra) +
      (!readonly && Lp.narration && on
        ? '<button class="btn small' +
          (S.narrWritten[w + ':' + li.id] ? '' : ' ghost') +
          '" data-act="written" data-v="' +
          li.id +
          '">' +
          (S.narrWritten[w + ':' + li.id] ? '✍️ Written' : 'Written?') +
          '</button>'
        : '') +
      (!readonly && Lp.narration
        ? '<button class="btn ghost small" data-act="sheet" data-v="narr:' +
          li.id +
          '" aria-label="Narrate: ' +
          esc(li.label) +
          '">🎙</button>'
        : '') +
      (readonly ? '' : timerPart(li)) +
      '</div>'
    );
  }

  // ---------- render: past weeks ----------
  function weekHTML() {
    var maxW = cur() ? cur().w : 1;
    var w = ui.weekView || Math.max(1, maxW - 1);
    if (w > maxW) w = maxW;
    var days = S.days.filter(function (d) {
      return d.w === w;
    });
    var html =
      '<div class="nav"><button class="btn ghost small" data-act="weeknav" data-v="' +
      (w - 1) +
      '"' +
      (w <= 1 ? ' disabled' : '') +
      '>‹ Week ' +
      (w - 1) +
      '</button><h2 style="margin:0;font-family:var(--f-display)">Week ' +
      w +
      '</h2><button class="btn ghost small" data-act="weeknav" data-v="' +
      (w + 1) +
      '"' +
      (w >= maxW ? ' disabled' : '') +
      '>Week ' +
      (w + 1) +
      ' ›</button></div>';
    if (!days.length) return html + '<p class="empty">No school days recorded in this week yet.</p>';
    html +=
      '<p class="small muted" style="margin:0">School days ' +
      days
        .map(function (d) {
          return d.n + ' (' + fmtDate(d.date) + ')';
        })
        .join(', ') +
      '</p>';
    listsForProfile().forEach(function (k) {
      var st = weekStats(k, w);
      html +=
        '<section class="section card" style="--who:var(--' +
        C.lists[k].who +
        ')"><h3 style="color:var(--who)">' +
        esc(C.lists[k].name) +
        ' · ' +
        st.done +
        ' of ' +
        st.total +
        '</h3>' +
        listHTML(k, w, true) +
        '</section>';
    });
    return html;
  }

  // ---------- sheets ----------
  // ---------- going back: every page opened from another page remembers the page it came from ----------
  // ui.nav is a pile of the pages underneath this one. "‹ Back" (top left) takes the top one off and opens it again
  // where she was; ✕ still closes them all. The iPad's swipe from the left edge and a phone's back button do the same.
  // Only where she is on the screen is kept here, never her ticks.
  var NAV_VIEW = ['lrView', 'ubCh', 'ubScroll', 'ubFail', 'li', 'liView', 'orView', 'orEnd', 'tx', 'gram', 'gramView', 'gramHide', 'selOpen'];
  ui.nav = [];
  var navH = { trap: false };
  function navKey(name, arg) {
    return (
      name +
      '|' +
      JSON.stringify(arg || {}, function (k, v) {
        return v == null ? undefined : v;
      })
    );
  }
  function navTitle(t) {
    var d = document.createElement('div');
    d.innerHTML = t || '';
    // without the pinyin over the characters: the Back button gets its own
    d.querySelectorAll('rt').forEach(function (r) {
      r.remove();
    });
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }
  // a new page is opening: put the one she is on underneath it (or, if she is going to the page underneath, take it off)
  function navMove(name, arg) {
    if (!ui.sheet && !ui.navKeep) ui.nav = [];
    var k = navKey(name, arg),
      at = -1;
    ui.nav.forEach(function (p, i) {
      if (p.key === k) at = i;
    });
    // going to a page that is already underneath: go back down to it
    if (at >= 0) {
      var top = ui.nav[at];
      ui.nav.length = at;
      NAV_VIEW.forEach(function (f) {
        ui[f] = top.view[f];
      });
      return top;
    }
    if (!ui.sheet || ui.sheet === 'pin' || navKey(ui.sheet, ui.sheetArg) === k) return null;
    var sb = document.querySelector('.scrim .sheet-body'),
      h2 = document.querySelector('.scrim .sheet-head h2'),
      view = {};
    NAV_VIEW.forEach(function (f) {
      view[f] = ui[f];
    });
    ui.nav.push({
      key: navKey(ui.sheet, ui.sheetArg),
      name: ui.sheet,
      arg: ui.sheetArg,
      title: h2 ? navTitle(h2.innerHTML) : '',
      top: sb ? sb.scrollTop : 0,
      view: view
    });
    return null;
  }
  function navBack() {
    var top = ui.nav.pop();
    if (!top) {
      closeSheet();
      return;
    }
    if (ui.sheet === 'pin') ui.pin = null;
    NAV_VIEW.forEach(function (f) {
      ui[f] = top.view[f];
    });
    openSheet(top.name, top.arg, 'back');
    navScroll(top.top);
  }
  function navScroll(y) {
    var b = document.querySelector('.scrim .sheet-body');
    if (!b || !y) return;
    b.scrollTop = y;
    // pictures may still be opening, so the page is shorter for a moment: try again unless she has scrolled
    var got = b.scrollTop;
    [80, 300, 800].forEach(function (ms) {
      setTimeout(function () {
        if (b.isConnected && b.scrollTop === got && got < y) {
          b.scrollTop = y;
          got = b.scrollTop;
        }
      }, ms);
    });
  }
  function navBackBtn() {
    var top = ui.nav[ui.nav.length - 1];
    if (!top) return '';
    var t = top.title || 'Back';
    return (
      '<button class="iconbtn sheet-back" data-act="back" aria-label="Back to ' +
      esc(t) +
      '"><span aria-hidden="true">‹</span><span class="sheet-back-t">' +
      esc(t) +
      '</span></button>'
    );
  }
  // the iPad's and phone's own "back": one extra step in the browser's history while a page is open
  function navTrap() {
    if (!ui.sheet || navH.trap || !window.history || !history.pushState) return;
    try {
      history.pushState({ sdSheet: 1 }, '');
      navH.trap = true;
    } catch (e) {}
  }
  window.addEventListener('popstate', function () {
    navH.trap = false;
    if (!ui.sheet) return;
    if (ui.nav.length) navBack();
    else closeSheet();
    navTrap();
  });
  // on the iPad's Home Screen app there is no browser back, so a swipe in from the left edge goes back
  (function () {
    if (window.navigator.standalone !== true) return;
    var sw = null;
    document.addEventListener(
      'touchstart',
      function (e) {
        sw = null;
        if (!ui.sheet || e.touches.length !== 1) return;
        var t = e.touches[0];
        if (t.clientX > 24) return;
        if (e.target.closest && e.target.closest('canvas, input, textarea, select, [data-noswipe]')) return;
        sw = { x: t.clientX, y: t.clientY };
      },
      { passive: true }
    );
    document.addEventListener(
      'touchend',
      function (e) {
        if (!sw) return;
        var t = e.changedTouches[0],
          dx = t.clientX - sw.x,
          dy = Math.abs(t.clientY - sw.y);
        sw = null;
        if (dx > 80 && dy < 60 && ui.sheet) {
          if (ui.nav.length) navBack();
          else closeSheet();
        }
      },
      { passive: true }
    );
  })();

  function openSheet(name, arg, rerender) {
    var back = rerender === 'back';
    if (back) rerender = false;
    var navTo = !rerender && !back ? navMove(name, arg) : null;
    if (ui.sheet !== name) ui.bmPlace = null;
    ui.sheet = name;
    ui.sheetArg = arg || null;
    var r = sheetContent(name, arg);
    sayStop();
    var say = sayFor(name, r);
    var scrim = document.querySelector('.scrim');
    var keepScroll = 0,
      keep = {};
    if (scrim) {
      var sb = scrim.querySelector('.sheet-body');
      keepScroll = sb ? sb.scrollTop : 0;
      // parts of a page that scroll by themselves (the maths page's two halves) stay where they were
      scrim.querySelectorAll('[data-keep]').forEach(function (el) {
        keep[el.getAttribute('data-keep')] = [el.scrollTop, el.scrollLeft];
      });
      scrim.remove();
    }
    scrim = document.createElement('div');
    scrim.className = 'scrim';
    scrim.setAttribute('data-act', 'scrim');
    var whoVar = r.who ? 'var(--' + r.who + ')' : getComputedStyle(document.documentElement).getPropertyValue('--who');
    scrim.innerHTML =
      '<div class="sheet' +
      (r.wide ? ' wide' : '') +
      '" role="dialog" aria-modal="true" aria-label="' +
      esc(r.title) +
      '" style="--who:' +
      whoVar +
      '"><div class="sheet-head"><div class="sheet-lead">' +
      navBackBtn() +
      '<h2>' +
      r.title +
      '</h2></div><div class="sheet-tools">' +
      bmHeadBtn(name) +
      (say ? sayHeadBtn() : '') +
      '<button class="iconbtn" data-act="close" aria-label="Close">✕</button></div></div><div class="sheet-body"' +
      (say ? ' data-say="1"' : '') +
      '>' +
      r.body +
      '</div></div>';
    document.body.appendChild(scrim);
    pyx(scrim); // before scrolling back, so she stays at the same place
    var body = scrim.querySelector('.sheet-body');
    if (rerender) {
      body.scrollTop = keepScroll;
      body.querySelectorAll('[data-keep]').forEach(function (el) {
        var k = keep[el.getAttribute('data-keep')];
        if (!k) return;
        el.scrollTop = k[0];
        el.scrollLeft = k[1];
        // a page picture may still be opening, so the half is shorter for a moment: try again once it has grown,
        // unless she has scrolled herself in the meantime
        var got = el.scrollTop;
        [80, 300, 800].forEach(function (ms) {
          setTimeout(function () {
            if (el.scrollTop === got && got < k[0]) {
              el.scrollTop = k[0];
              got = el.scrollTop;
            }
          }, ms);
        });
      });
    }
    var fresh = !rerender && !back && !navTo;
    ui.bmkJump = fresh && name === 'bible';
    fillRefs(body);
    esvFill(body);
    solfaHook(body);
    bmApply(body, fresh || ui.bmJumpNext);
    ui.bmJumpNext = false;
    if (navTo) navScroll(navTo.top);
    navTrap();
    if (ui.bmkJump)
      setTimeout(function () {
        applyBmk(body, true);
        ui.bmkJump = false;
      }, 600);
  }
  // keepNav: the PIN page closing before the page it was asked for opens, so the pages underneath stay
  function closeSheet(keepNav) {
    if (keepNav === true) {
      ui.navKeep = true;
      setTimeout(function () {
        ui.navKeep = false;
      }, 0);
    } else ui.nav = [];
    sayStop();
    solfaStop();
    ui.lrView = null;
    ui.ubCh = null;
    ui.ubScroll = null;
    ui.ubFail = null;
    ui.li = null;
    ui.liView = null;
    ui.orView = null;
    ui.orEnd = null;
    ui.tx = null;
    ui.gram = null;
    ui.gramView = null;
    ui.gramHide = false;
    ui.pin = null;
    ui.selOpen = null;
    ui.sheet = null;
    ui.sheetArg = null;
    ui.bmPlace = null;
    ui.cwOpen = null;
    var s = document.querySelector('.scrim');
    if (s) s.remove();
    render();
  }
  function refreshSheet(top) {
    if (!ui.sheet) return;
    openSheet(ui.sheet, ui.sheetArg, true);
    if (top) {
      var b = document.querySelector('.sheet-body');
      if (b) b.scrollTop = 0;
      var sh = document.querySelector('.sheet');
      if (sh) sh.scrollTop = 0;
      var sc = document.querySelector('.scrim');
      if (sc) sc.scrollTop = 0;
    }
  }

  function tickButton(tickId, labelDone, labelTodo) {
    var d = cur();
    if (!d || !tickId) return '';
    var on = doneToday(tickId);
    var cnt = dList(d.w, tickId).length;
    return (
      '<button class="btn' +
      (on ? ' ghost' : '') +
      '" data-act="tick" data-v="' +
      tickId +
      '" data-stay="1">' +
      (on ? '✓ ' + labelDone + ' (' + cnt + ' of 5 this week)' : labelTodo) +
      '</button>'
    );
  }

  function sheetContent(name, arg) {
    var tickId = arg && arg.tick;
    var parts = name.split(':');
    switch (parts[0]) {
      case 'poem':
        return poemSheet(parts[1], tickId);
      case 'chinese':
        return chineseSheet(tickId);
      case 'bible':
        return bibleSheet(tickId);
      case 'recite':
        return reciteSheet(parts[1], tickId, parts[2]);
      case 'reciteone':
        return reciteOneSheet(parts[1], parts.length > 3 ? parts[2] : '', parts[parts.length - 1], tickId);
      case 'song':
        return songSheet(parts[1]);
      case 'dance':
        return danceSheet();
      case 'tiktok':
        return tiktokSheet();
      case 'solfa':
        return solfaSheet();
      case 'picture':
        return pictureSheet();
      case 'music':
        return musicSheet();
      case 'drawing':
        return drawingSheet();
      case 'verses':
        return versesSheet(tickId);
      case 'stretch':
        return stretchSheet(tickId);
      case 'century':
        return centurySheet();
      case 'service':
        return serviceSheet();
      case 'needle':
      case 'clay':
      case 'sloyd':
      case 'brush':
        return lessonsSheet(parts[0]);
      case 'reading':
        return readingSheet(parts[1]);
      case 'book':
        return bookSheet(parts[1]);
      case 'news':
        return newsSheet(parts[1]);
      case 'oral':
        return oralSheet(parts[1]);
      case 'listen':
        return listenSheet(parts[1]);
      case 'ub':
        return ubSheet(parts[1]);
      case 'loop':
        return loopPickSheet(parts[1]);
      case 'dayed':
        return dayEdSheet(parts[1], +parts[2]);
      case 'eoral':
        return eoralSheet(parts[1] || 'emma');
      case 'aloud':
        return aloudSheet(parts[1], tickId);
      case 'lang':
        return langSheet(parts[1]);
      case 'pick':
        return pickSheet(arg.pick, arg.list);
      case 'settings':
        return settingsSheet();
      case 'ltmins':
        return ltMinsSheet(parts[1]);
      case 'work':
        return workSheet();
      case 'report':
        return reportSheet();
      case 'exam':
        return examSheet(parts[1]);
      case 'psle':
        return psqSheet(parts[1]) || psleSheet(parts[1]);
      case 'psg':
        return psgSheet(parts.slice(1).join(':'));
      case 'psqlist':
        return psqListSheet(parts[1], parts[2]);
      case 'psqmark':
        return psqMarkSheet(parts[1]);
      case 'pslesci':
        return psleSciSheet();
      case 'pin':
        return pinSheet();
      case 'rd':
        return rdSheet(tickId, parts[1]);
      case 'math':
        return mtSheet(tickId, parts[1], false);
      case 'mbook':
        return mtSheet(null, parts[1], true);
      case 'btm':
        return window.SDBTM ? window.SDBTM.sheet(parts[1]) : { title: '', body: '' };
      case 'btp':
        return window.SDBTP ? window.SDBTP.sheet(parts[1], tickId) : { title: '', body: '' };
      case 'num':
        return nmSheet(tickId, parts[1]);
      case 'gap':
        return gapSheet(parts[1] || 'gap_emma');
      case 'ldiv':
        return ldSheet(parts[1], parts[2], tickId);
      case 'numq':
        return nqSheet(tickId, parts[1]);
      case 'zi':
        return ziSheet(tickId, parts[1]);
      case 'narr':
        return narrSheet(name.slice(5), arg && arg.label);
      case 'copy':
        // A row opens its own language (copy:emily:zh is the younger girl's 中文抄写 row); the English / 中文 switch on the page still works.
        if (ui.cwOpen !== name) {
          ui.cwOpen = name;
          ui.cwLang = parts[2] === 'zh' ? 'zh' : 'en';
          ui.cwDraft = null;
          ui.cwZi = null;
        }
        return copySheet(parts[1], tickId);
      case 'links':
        return linksSheet(parts[1]);
      case 'dict':
        return dictSheet(tickId);
      case 'cwpick':
        return cwPickSheet(name.slice(7));
      case 'ms':
        return {
          title: 'Bahasa Melayu',
          who: 'together',
          wide: true,
          body: '<iframe class="ms-frame" src="malay.html" title="Jom Cakap Melayu"></iframe>'
        };
    }
    return { title: '', body: '' };
  }

  function poemCard(who, key, label) {
    var P = C.poets[who];
    var p = ptr(key);
    var i = ((p.i % P.poems.length) + P.poems.length) % P.poems.length;
    var poem = P.poems[i];
    return (
      '<div class="card" style="--who:var(--' +
      who +
      ')"><div class="kicker">' +
      esc(label || P.poet) +
      ' · poem ' +
      (i + 1) +
      ' of ' +
      P.poems.length +
      '</div><h3>' +
      esc(poem.title) +
      '</h3>' +
      '<div class="poem">' +
      esc(poem.text) +
      '</div><div class="btns" style="margin-top:8px">' +
      cwBtn('poem:' + who + ':' + i) +
      '</div><div class="nav" style="margin-top:12px"><button class="btn ghost small" data-act="ptr" data-k="' +
      key +
      '" data-d="-1">‹ Previous</button><span class="small muted">' +
      (p.readOn ? 'Read today ✓ · next poem tomorrow' : 'A new poem each school day') +
      '</span><button class="btn ghost small" data-act="ptr" data-k="' +
      key +
      '" data-d="1">Next ›</button></div></div>'
    );
  }
  // Every poem of the term, with the ones already read ticked, and a way to tick, untick or pick the place again.
  function poemListHTML(who, key) {
    var P = C.poets[who];
    var p = ptr(key);
    var len = P.poems.length;
    return seqListHTML(
      key,
      P.poems.map(function (q) {
        return q.title;
      }),
      { unit: 'poem', cur: ((p.i % len) + len) % len, read: true }
    );
  }
  function poemSheet(which, tickId) {
    if (which === 'together') {
      return {
        title: 'Poetry together',
        who: 'together',
        body:
          '<p class="small muted" style="margin:0">One poem from each girl\'s poet. These are the same poems as on their own lists: a poem read here counts there too, and the other way round.</p>' +
          poemCard('emma', 'poem_emma', 'For ' + NM.emma + ' · ' + C.poets.emma.poet) +
          poemListHTML('emma', 'poem_emma') +
          poemCard('emily', 'poem_emily', 'For ' + NM.emily + ' · ' + C.poets.emily.poet) +
          poemListHTML('emily', 'poem_emily') +
          '<div class="btns">' +
          tickButton(tickId, 'Poetry done', 'We read our poems') +
          '</div>'
      };
    }
    var P = C.poets[which];
    return {
      title: esc(P.poet),
      who: which,
      body:
        poemCard(which, 'poem_' + which) +
        '<div class="btns">' +
        tickButton(tickId, 'Read today', 'I read my poem') +
        '</div>' +
        poemListHTML(which, 'poem_' + which) +
        '<p class="small muted">' +
        esc(P.source) +
        '</p>'
    };
  }

  function chineseSheet(tickId) {
    var CH = C.chinese;
    var p = S.ptr.chinese || (S.ptr.chinese = { i: 0 });
    var i = ((p.i % CH.poems.length) + CH.poems.length) % CH.poems.length;
    var poem = CH.poems[i];
    var showEn = S.ptr.chineseEn !== false;
    var body =
      '<div class="card' +
      (pyOn('tang') ? '' : ' nopy') +
      '"><div class="btns" style="margin:0 0 6px">' +
      pyBtn('tang') +
      '</div><div class="kicker">' +
      esc(CH.poet) +
      ' · ' +
      esc(CH.years) +
      ' · poem ' +
      (i + 1) +
      ' of ' +
      CH.poems.length +
      '</div>' +
      '<div class="zh-line"><div class="py">' +
      esc(poem.py) +
      '</div><div class="hz" style="font-size:34px;font-weight:700">' +
      esc(poem.title) +
      '</div><div class="en">' +
      esc(poem.en) +
      '</div></div>' +
      poem.lines
        .map(function (l) {
          return (
            '<div class="zh-line"><div class="py">' +
            esc(l[1]) +
            '</div><div class="hz">' +
            esc(l[0]) +
            '</div>' +
            (showEn ? '<div class="en">' + esc(l[2]) + '</div>' : '') +
            '</div>'
          );
        })
        .join('') +
      '<div class="btns" style="margin-top:10px"><button class="btn ghost small" data-act="togglezhen">' +
      (showEn ? 'Hide' : 'Show') +
      ' line-by-line English</button>' +
      cwBtn('tang:' + i, true) +
      '</div></div>' +
      '<div class="card"><h3>What it means</h3><p style="margin:0">' +
      esc(poem.meaning) +
      '</p></div>' +
      '<div class="nav"><button class="btn ghost small" data-act="ptr" data-k="chinese" data-d="-1">‹ Previous poem</button><button class="btn small" data-act="ptr" data-k="chinese" data-d="1">Learned it · next poem ›</button></div>' +
      '<div class="btns">' +
      tickButton(tickId, 'Done today', 'We read our 唐诗') +
      '</div>' +
      '<div class="card"><h3>' +
      esc(CH.poet) +
      '</h3><p style="margin:0 0 8px">' +
      esc(CH.intro) +
      '</p><p class="small muted" style="margin:0">Poets already studied: ' +
      esc(CH.done.join(', ')) +
      '.</p></div>' +
      seqListHTML(
        'chinese',
        CH.poems.map(function (q) {
          return q.title;
        }),
        {
          unit: 'poem',
          cur: i,
          read: true,
          sub: function (k) {
            return CH.poems[k].en;
          }
        }
      ) +
      '<div class="card"><p class="small muted" style="margin:0">' +
      esc(CH.source) +
      '</p></div>';
    return { title: '唐诗 · ' + esc(CH.poet.split(' ')[0]), body: body };
  }

  function bibleLesson(track) {
    var T = C.bible.tracks.filter(function (t) {
      return t.id === track;
    })[0];
    var i = S.ptr['bible_' + track] ? S.ptr['bible_' + track].i : 0;
    return T.lessons[i] || null;
  }
  // ---------- read aloud (the younger girl) ----------
  // The younger girl can't read on her own yet, so on her pages the tablet's own voice reads the words to her:
  // 🔊 at the top reads the page from what is on the screen, and tapping any words reads from there
  // to the end of that card (tapping one Chinese character says just that character).
  // Chinese is read with a Chinese voice, English with an English one; pinyin is never read out.
  // It is the iPad's built-in speech: free, works offline, nothing leaves the iPad. The words on the page are never changed.
  // Pages that are not hers to listen to: pages that already have their own 🔊 (maths, 识字), and Mum's pages.
  // The Bible page is left out too (Mum's ask, 17 Dec 2026): a stray tap there started the voice and moved
  // her away from her 📍 place; there the taps are for marking where you stopped.
  // In the reading lessons a tapped word is said on its own, and 🔊 Hear it says the word she is learning.
  var SAY_NOT = {
    btp: 1,
    bible: 1,
    btm: 1,
    zi: 1,
    ms: 1,
    settings: 1,
    pin: 1,
    work: 1,
    report: 1,
    dayed: 1
  };
  var SAY_SKIP = 'button,a,input,select,textarea,script,style,rt,rp,svg,canvas,iframe,div.py,.py>b,.verse-num,.vn,sup,.no-say,[aria-hidden="true"]';
  var SAY_TAP_NOT = 'button,a,input,select,textarea,label,summary,canvas,svg,iframe,.btn,.iconbtn,.seg,[data-act]:not(.scrim)';
  var SAY_CONT_SKIP = '.muted,.en,.kicker,summary,.list,figcaption';
  var sayRun = { gen: 0, on: false, el: null, keep: [] };

  function sayFor(name, r) {
    if (!window.speechSynthesis || SAY_NOT[String(name).split(':')[0]]) return false;
    return ui.tab === 'emily' || (r && r.who === 'emily');
  }
  function sayHeadBtn() {
    return '<button class="iconbtn" data-act="say-all" aria-label="Read to me" title="Read to me">🔊</button>';
  }

  function sayInline(d) {
    return /^(inline|ruby|contents)/.test(d);
  }
  // The words of the page, in reading order, grouped by the paragraph, line or poem they belong to.
  function sayBlocks(box) {
    var out = [],
      disp = new Map(),
      w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, null),
      n,
      last = null;
    function dOf(el) {
      var d = disp.get(el);
      if (d === undefined) {
        d = getComputedStyle(el).display;
        disp.set(el, d);
      }
      return d;
    }
    function blockOf(el) {
      while (el && el !== box) {
        var d = dOf(el);
        var up = el.parentElement;
        // a block inside an inline box (each character with its pinyin above it) belongs to the line around it
        if (!sayInline(d) && !(up && up !== box && sayInline(dOf(up)))) return el;
        el = up;
      }
      return box;
    }
    while ((n = w.nextNode())) {
      var p = n.parentElement;
      if (!p || !n.nodeValue.trim() || p.closest(SAY_SKIP)) continue;
      if (!p.getClientRects().length || getComputedStyle(p).visibility === 'hidden') continue;
      if (sayPinyin(n.nodeValue)) continue;
      var b = blockOf(p);
      // words in two different tags (verses side by side) still need a space between them
      if (last && last.el === b)
        last.t += (/[A-Za-z0-9.,;:!?'"’”)]$/.test(last.t) && /^[A-Za-z0-9‘“"'(]/.test(n.nodeValue) && p !== last.p ? ' ' : '') + n.nodeValue;
      else out.push((last = { el: b, t: n.nodeValue }));
      last.p = p;
    }
    return out;
  }

  var SAY_HAN = /[㐀-鿿豈-﫿]/;
  var SAY_TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i;
  // pinyin on its own (a line or word of it): not read out
  function sayPinyin(t) {
    if (SAY_HAN.test(t) || !SAY_TONE.test(t)) return false;
    var ws = t.split(/\s+/).filter(Boolean);
    return (
      ws.filter(function (w) {
        return SAY_TONE.test(w);
      }).length *
        2 >=
      ws.length
    );
  }
  // Split a piece of text into Chinese and English parts, each read with its own voice.
  function sayParts(text, poemish) {
    var lines = poemish ? text.split(/\n+/) : [text.replace(/\s*\n\s*/g, ' ')];
    var out = [];
    lines.forEach(function (line) {
      var runs = [],
        re = /([㐀-鿿豈-﫿　-〿＀-￯]+)|([^㐀-鿿豈-﫿　-〿＀-￯]+)/g,
        m;
      while ((m = re.exec(line))) runs.push({ zh: !!m[1], t: m[0] });
      // numbers and marks between Chinese words go with the Chinese; pinyin is not read
      var merged = [];
      runs.forEach(function (r) {
        if (!r.zh && SAY_TONE.test(r.t)) {
          // a line of pinyin is left out; a pinyin word beside an English meaning is left out on its own
          var ws = r.t.split(/\s+/).filter(Boolean),
            toned = ws.filter(function (w) {
              return SAY_TONE.test(w);
            }).length;
          r.t =
            toned * 2 >= ws.length
              ? ' '
              : r.t
                  .split(/(\s+)/)
                  .filter(function (w) {
                    return !SAY_TONE.test(w);
                  })
                  .join('');
        }
        if (!r.zh && !/[A-Za-z]/.test(r.t)) {
          var prev = merged[merged.length - 1];
          if (prev) prev.t += r.t;
          else merged.push({ zh: false, t: r.t, loose: true });
          return;
        }
        var pv = merged[merged.length - 1];
        if (pv && pv.loose) {
          pv.zh = r.zh;
          pv.t += r.t;
          pv.loose = false;
        } else if (pv && pv.zh === r.zh) pv.t += r.t;
        else merged.push({ zh: r.zh, t: r.t });
      });
      merged.forEach(function (r) {
        var t = r.t.replace(/\p{Extended_Pictographic}\uFE0F?/gu, ' ').replace(/\s+/g, ' ').trim();
        if (!/[A-Za-z0-9㐀-鿿豈-﫿]/.test(t)) return;
        // long paragraphs are said a sentence or two at a time, so no voice cuts off halfway
        var bits = t.match(r.zh ? /[^。！？；]+[。！？；」”]*/g : /[^.!?;]+[.!?;'"’”)]*\s*/g) || [t],
          cur = '';
        bits.forEach(function (b) {
          if (cur && (cur + b).length > 180) {
            out.push({ zh: r.zh, t: cur.trim() });
            cur = '';
          }
          cur += b;
        });
        if (cur.trim()) out.push({ zh: r.zh, t: cur.trim() });
      });
    });
    return out;
  }

  // Which voice: the one Mum chose on this iPad (Grown-ups › Read-aloud voices), otherwise the most natural one
  // the iPad has. Downloaded "Enhanced" and "Premium" voices sound much more natural than the small built-in ones.
  // The joke voices and the old robotic ones are never used.
  var sayV = {};
  function sayAll0() {
    try {
      return (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    } catch (e) {
      return [];
    }
  }
  function sayLangOk(v, zh) {
    var l = String(v.lang).replace('_', '-');
    return zh ? /^(zh|cmn)/i.test(l) && !/HK|yue/i.test(l) : /^en/i.test(l);
  }
  function sayOdd(v) {
    return /eloquence|speech\.synthesis\.voice|novelty/i.test(v.voiceURI || '') ||
      /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Kathy|Ralph|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/.test(v.name || '');
  }
  function sayQual(v) {
    var t = (v.voiceURI || '') + ' ' + (v.name || '');
    return /premium/i.test(t) ? 3 : /enhanced|neural|natural/i.test(t) ? 2 : 1;
  }
  function sayQualName(v) {
    return ['', 'basic', 'better (Enhanced)', 'best (Premium)'][sayQual(v)];
  }
  // this language's voices, best first: quality, then the accent we prefer, then voices on the iPad itself
  function sayVoices(zh) {
    var pref = zh ? [/zh-CN|zh-Hans|zh-SG|cmn/i, /zh-TW/i] : [/en-GB/i, /en-SG|en-AU|en-IE|en-NZ/i, /en-US/i];
    var rank = function (v) {
      var l = String(v.lang).replace('_', '-'),
        a = pref.length;
      for (var i = 0; i < pref.length; i++)
        if (pref[i].test(l)) {
          a = i;
          break;
        }
      return sayQual(v) * 100 - a * 10 + (v.localService ? 1 : 0);
    };
    return sayAll0()
      .filter(function (v) {
        return sayLangOk(v, zh) && !sayOdd(v);
      })
      .sort(function (x, y) {
        return rank(y) - rank(x);
      });
  }
  function sayChosen(zh) {
    try {
      return localStorage.getItem('sayVoice_' + (zh ? 'zh' : 'en')) || '';
    } catch (e) {
      return '';
    }
  }
  function sayVoice(zh) {
    var k = zh ? 'zh' : 'en';
    if (sayV[k]) return sayV[k];
    var want = sayChosen(zh),
      all = sayAll0(),
      v =
        (want &&
          all.filter(function (x) {
            return x.voiceURI === want;
          })[0]) ||
        sayVoices(zh)[0] ||
        null;
    if (v) sayV[k] = v;
    return v;
  }
  // the other 🔊 buttons in the app (maths, 识字) use the same voices
  window.SDsayVoice = sayVoice;
  if (window.speechSynthesis && speechSynthesis.addEventListener)
    speechSynthesis.addEventListener('voiceschanged', function () {
      sayV = {};
      if (ui.sheet === 'settings' && document.querySelector('[data-sayvoice]') && !document.querySelector('[data-sayvoice] option'))
        refreshSheet();
    });

  // Grown-ups › Read-aloud voices: pick the English and the Chinese voice on this iPad, and try them.
  function sayVoiceCard() {
    if (!window.speechSynthesis) return '';
    var sel = function (zh) {
      var vs = sayVoices(zh),
        cur = sayVoice(zh);
      if (!vs.length) return '<p class="small muted" style="margin:0">No ' + (zh ? 'Chinese' : 'English') + ' voice on this iPad yet.</p>';
      return (
        '<select data-sayvoice="' + (zh ? 'zh' : 'en') + '" style="max-width:100%;font-size:16px;padding:6px">' +
        vs
          .map(function (v) {
            return (
              '<option value="' + esc(v.voiceURI) + '"' + (cur && cur.voiceURI === v.voiceURI ? ' selected' : '') + '>' +
              esc(v.name.replace(/\s*\((Enhanced|Premium)\)/i, '') + ' · ' + v.lang + ' · ' + sayQualName(v)) +
              '</option>'
            );
          })
          .join('') +
        '</select>'
      );
    };
    var noGood = function (zh) {
      return sayVoices(zh).some(function (v) {
        return sayQual(v) > 1;
      });
    };
    return (
      '<div class="card"><h3>🔊 Read-aloud voices (this iPad)</h3><p class="small muted" style="margin:0 0 8px">The voices that read ' + NM.emily + '\'s pages to her. They are the iPad\'s own voices: free, and they work without internet.</p>' +
      '<p style="margin:0 0 4px"><b>English</b></p><div class="btns" style="margin:0 0 10px">' + sel(false) +
      '<button class="btn ghost small" data-act="say-try" data-v="en">▶ Try</button></div>' +
      '<p style="margin:0 0 4px"><b>中文 · Chinese</b></p><div class="btns" style="margin:0 0 10px">' + sel(true) +
      '<button class="btn ghost small" data-act="say-try" data-v="zh">▶ Try</button></div>' +
      (noGood(false) && noGood(true)
        ? ''
        : '<p class="small muted" style="margin:0">For a more natural voice, download one on the iPad: Settings › Accessibility › Spoken Content › Voices, then English or Chinese, and pick a voice marked Enhanced or Premium (it downloads once). Then close and reopen this app and choose it here.</p>') +
      '</div>'
    );
  }
  function sayTry(zh) {
    sayQueue([
      {
        el: null,
        parts: [zh ? { zh: true, t: '床前明月光，疑是地上霜。' } : { zh: false, t: 'There was once a little Kid whose growing horns made him think he was a grown-up Billy Goat.' }]
      }
    ]);
  }
  document.addEventListener('change', function (e) {
    var el = e.target,
      k = el && el.getAttribute && el.getAttribute('data-sayvoice');
    if (!k) return;
    try {
      localStorage.setItem('sayVoice_' + k, el.value);
    } catch (er) {}
    sayV = {};
    sayTry(k === 'zh');
  });

  function sayMark(el) {
    if (sayRun.el && sayRun.el !== el) sayRun.el.classList.remove('saying');
    sayRun.el = el;
    if (!el) return;
    el.classList.add('saying');
    var r = el.getBoundingClientRect();
    if (r.top < 70 || r.bottom > window.innerHeight - 20)
      try {
        el.scrollIntoView({ block: r.height > window.innerHeight * 0.6 ? 'start' : 'center', behavior: 'smooth' });
      } catch (e) {}
  }
  function sayBtnShow(on) {
    var b = document.querySelector('.sheet-head [data-act="say-all"]');
    if (b) {
      b.textContent = on ? '⏹' : '🔊';
      b.setAttribute('aria-label', on ? 'Stop reading' : 'Read to me');
      b.classList.toggle('on', on);
    }
  }
  // Stop our reading only: other voices (maths, 识字) look after themselves.
  function sayStop() {
    if (!sayRun.on) return;
    sayRun.gen++;
    sayRun.on = false;
    sayRun.keep = [];
    try {
      speechSynthesis.cancel();
    } catch (e) {}
    sayMark(null);
    sayBtnShow(false);
  }
  // Read a list of { el, parts } one after the other.
  function sayQueue(items) {
    var ss = window.speechSynthesis;
    if (!ss) {
      toast('This tablet has no voice for reading.');
      return;
    }
    sayStop();
    try {
      ss.cancel();
    } catch (e) {}
    var q = [];
    items.forEach(function (it) {
      it.parts.forEach(function (p) {
        q.push({ el: it.el, p: p });
      });
    });
    if (!q.length) return;
    var gen = ++sayRun.gen,
      k = 0;
    sayRun.on = true;
    sayBtnShow(true);
    var next = function () {
      if (gen !== sayRun.gen) return;
      if (k >= q.length) {
        sayRun.on = false;
        sayMark(null);
        sayBtnShow(false);
        return;
      }
      var x = q[k++];
      // the iPad voice clips a very short Chinese phrase unless it ends with a stop
      var t = x.p.zh && !/[。！？，；」”]$/.test(x.p.t) ? x.p.t + '。' : x.p.t;
      var u = new SpeechSynthesisUtterance(t),
        v = sayVoice(x.p.zh);
      u.lang = v ? v.lang : x.p.zh ? 'zh-CN' : 'en-GB';
      if (v) u.voice = v;
      u.rate = x.p.slow ? 0.75 : x.p.zh ? 0.85 : 0.9;
      // Safari can drop an utterance halfway if nothing holds on to it
      sayRun.keep = sayRun.keep.concat([u]).slice(-4);
      u.onend = function () {
        setTimeout(next, x.p.zh ? 220 : 120);
      };
      u.onerror = function (e) {
        if (e && (e.error === 'interrupted' || e.error === 'canceled')) return;
        setTimeout(next, 50);
      };
      if (x.el) sayMark(x.el);
      ss.speak(u);
    };
    next();
  }

  // Tapped words: read from there to the end of that card. 🔊: read on to the end of the page,
  // leaving out notes for Mum, lists to pick from and anything folded away.
  function sayFrom(blocks, i, tapped) {
    // reading lessons: a tapped word (or line) is said on its own, slowly
    if (tapped && blocks[i].el.closest('.rd-col,.rd-big,.rd-strip,.rd-slots')) {
      sayWord(blocks[i].t, blocks[i].el);
      return;
    }
    var start = blocks[i],
      sec = tapped ? start.el.closest('.card,details,.zh-col') : null,
      inDet = start.el.closest('details'),
      items = [];
    for (var j = i; j < blocks.length; j++) {
      var b = blocks[j];
      if (j > i) {
        if (sec && !sec.contains(b.el)) break;
        if (tapped && !sec && b.el.closest('.card,details')) break;
        if (b.el.closest(SAY_CONT_SKIP)) continue;
        if (!tapped && b.el.closest('details') && b.el.closest('details') !== inDet) continue;
      } else if (!tapped && b.el.closest(SAY_CONT_SKIP)) continue;
      var poemish = /pre/.test(getComputedStyle(b.el).whiteSpace);
      items.push({ el: b.el, parts: sayParts(b.t, poemish) });
    }
    sayQueue(items);
  }

  // one word or line, said slowly (reading lessons)
  function sayWord(t, el) {
    var parts = sayParts(String(t || ''), false);
    parts.forEach(function (p) {
      p.slow = true;
    });
    sayQueue([{ el: el || null, parts: parts }]);
  }
  function sayWordBtn(t, label) {
    return (
      '<button class="btn ghost small" data-act="say-word" data-v="' + esc(t) + '">🔊 ' + (label || 'Hear it') + '</button>'
    );
  }

  // 🔊 at the top: read from the first words on the screen to the end of the page.
  function sayAll() {
    if (sayRun.on) {
      sayStop();
      return;
    }
    var body = document.querySelector('.scrim .sheet-body');
    if (!body) return;
    var blocks = sayBlocks(body),
      head = document.querySelector('.scrim .sheet-head'),
      top = head ? head.getBoundingClientRect().bottom + 4 : 0;
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      if (b.el.closest(SAY_CONT_SKIP)) continue;
      if (b.el.getBoundingClientRect().bottom > top) break;
    }
    if (i >= blocks.length) i = 0;
    if (!blocks.length) return;
    if (!sayAll.told) {
      sayAll.told = true;
      toast('Tap any words to hear them');
    }
    sayFrom(blocks, i, false);
  }

  // Tapping words on the younger girl's page reads them.
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var body = t.closest('.scrim .sheet-body');
    if (!body || !body.hasAttribute('data-say') || t.closest(SAY_TAP_NOT)) return;
    // one Chinese character with its pinyin: say just that character
    var py = t.closest('.py');
    if (py && !py.matches('div.py')) {
      var ch = (py.querySelector('i') || py).textContent.trim();
      if (SAY_HAN.test(ch)) {
        sayQueue([{ el: py, parts: [{ zh: true, t: ch }] }]);
        return;
      }
    }
    if (t.closest(SAY_SKIP)) return;
    var blocks = sayBlocks(body);
    // the deepest block holding the tap
    var best = -1;
    for (var j = 0; j < blocks.length; j++)
      if (blocks[j].el === t || blocks[j].el.contains(t)) {
        if (best < 0 || blocks[best].el.contains(blocks[j].el)) best = j;
      }
    if (best < 0) return;
    sayFrom(blocks, best, true);
  });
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
  // ---------- ⏱ lesson timer: how much time is left on the job she has open (8 Dec 2026, Mum's yes) ----------
  // Charlotte Mason's short lessons. When she opens a job on her Today list (or taps its ⏱), a small countdown
  // starts at the bottom left and stays there while she reads or works. At the end: the soft chime and "Time's up:
  // finish your sentence, then tick it." No overtime count, no records, no scores. ⏸ pauses, ✕ stops. Ticking the job
  // takes it away. The running timer lives on this iPad only (localStorage), so it carries on through sleep and
  // reopening. Mum's own minutes for each job and the chime switch are kept with the ticks: S.lt[list] =
  // { mins: { itemId: n (0 = no timer) }, quiet: 1 }. Grown-ups › Lesson timer.
  var LT_KEY = 'nfam-schooldays-lesson-timer';
  var lt = null,
    ltBox = null,
    ltH = null;
  try {
    lt = JSON.parse(localStorage.getItem(LT_KEY) || 'null');
  } catch (e) {
    lt = null;
  }
  function ltStore() {
    try {
      if (lt) localStorage.setItem(LT_KEY, JSON.stringify(lt));
      else localStorage.removeItem(LT_KEY);
    } catch (e) {}
  }
  function ltOpts(key) {
    return (S.lt && S.lt[key]) || {};
  }
  function ltFind(id) {
    for (var k in C.lists) {
      var hit = null;
      C.lists[k].sections.forEach(function (s) {
        s.items.forEach(function (it) {
          if (it.id === id) hit = it;
        });
      });
      if (hit) return { key: k, it: hit };
    }
    return null;
  }
  function ltLoopItem(it, liId) {
    if (!liId || !it.pick) return null;
    var Lp = C.loops[it.pick];
    var hit = null;
    if (Lp)
      Lp.items.forEach(function (li) {
        if (li.id === liId) hit = li;
      });
    return hit;
  }
  // The minutes for a job: Mum's own number if she set one, else the piece's (a loop piece can have its own), else the list's.
  function ltMins(it, li) {
    var f = ltFind(it.id),
      o = f ? ltOpts(f.key) : {},
      m = o.mins;
    if (li && o.li && o.li[li.id] != null) return +o.li[li.id] || 0;
    if (m && m[it.id] != null) return +m[it.id] || 0;
    return (li && li.mins) || it.mins || 0;
  }
  // the attributes that make a row start the timer when it is opened
  function ltAttr(it, li) {
    var n = ltMins(it, li);
    return n ? ' data-lt="' + esc(it.id) + '"' + (li ? ' data-lt-li="' + esc(li.id) + '"' : '') : '';
  }
  // the ⏱ button on a row (a loop piece passes its own li)
  function ltRowBtn(it, li) {
    var n = ltMins(it, li);
    if (!n) return '';
    var on = lt && lt.id === it.id && (lt.li || '') === (li ? li.id : '') && !lt.up;
    return (
      '<button class="timer lt-row' +
      (on ? ' run' : '') +
      '" data-lt="' +
      esc(it.id) +
      '"' +
      (li ? ' data-lt-li="' + esc(li.id) + '"' : '') +
      ' data-lt-btn="1" data-noundo aria-label="Start the ' +
      n +
      ' minute timer">⏱ ' +
      n +
      '</button>'
    );
  }
  // the job a loop piece belongs to
  function ltParentOf(x) {
    for (var lk in C.loops) {
      var Lp = C.loops[lk];
      if (
        Lp.items.some(function (li) {
          return li === x;
        })
      )
        return ltLoopParent(Lp);
    }
    return null;
  }
  // the ⏱ for any list row: a job on a girl's list, or a piece in one of her loops
  function ltBtnFor(x) {
    if (ltFind(x.id)) return ltRowBtn(x);
    var p = ltParentOf(x);
    return p ? ltRowBtn(p, x) : '';
  }
  // the minutes shown on any list row
  function ltMinsAny(x) {
    if (ltFind(x.id)) return ltMins(x);
    var p = ltParentOf(x);
    return p ? ltMins(p, x) : x.mins || 0;
  }
  function ltHM(n) {
    n = Math.round(n);
    var h = Math.floor(n / 60),
      m = n % 60;
    return h ? h + ' h' + (m ? ' ' + m + ' min' : '') : m + ' min';
  }
  // Minutes of work for one Today row: all of it, and what is still to do. A row from a loop counts the pieces for today.
  function ltRowMins(key, r, w) {
    if (!r.pick) {
      var n = ltMins(r.it);
      return { all: n, left: r.done ? 0 : n };
    }
    var d = cur(),
      wd = weekDone(w),
      all = 0,
      left = 0;
    r.pick.split(',').forEach(function (pk) {
      var g = null;
      C.lists[key].sections.forEach(function (s) {
        s.items.forEach(function (it) {
          if (it.pick === pk && !g) g = it;
        });
      });
      var Lp = C.loops[pk];
      if (!g || !Lp) return;
      var today = d && d.w === w
          ? Lp.items.filter(function (li) {
              return wd[li.id] === d.n;
            })
          : [],
        next = loopPlan(Lp, wd, w).next.slice(0, Math.max(0, (g.n || 1) - today.length));
      today.concat(next).forEach(function (li) {
        all += ltMins(g, li);
      });
      next.forEach(function (li) {
        left += ltMins(g, li);
      });
    });
    return { all: all, left: left };
  }
  // Today's work and the week's, in minutes (optional jobs not counted)
  function ltTotals(key, w) {
    var day = 0,
      dayLeft = 0,
      wk = 0,
      wkLeft = 0,
      wd = weekDone(w);
    planRows(key, w).forEach(function (r) {
      if (r.it.opt) return;
      var x = ltRowMins(key, r, w);
      day += x.all;
      dayLeft += x.left;
    });
    C.lists[key].sections.forEach(function (s) {
      s.items.forEach(function (it) {
        if (it.opt) return;
        if (!it.pick) {
          var n = ltMins(it),
            made = Math.min(5, dList(w, it.id).length);
          wk += 5 * n;
          wkLeft += (5 - made) * n;
          return;
        }
        var Lp = C.loops[it.pick];
        if (!Lp) return;
        var lp = loopPlan(Lp, wd, w);
        Lp.items
          .filter(function (li) {
            return wd[li.id];
          })
          .concat(lp.next)
          .forEach(function (li) {
            var n = ltMins(it, li);
            wk += n;
            if (!wd[li.id]) wkLeft += n;
          });
      });
    });
    return { day: day, dayLeft: dayLeft, wk: wk, wkLeft: wkLeft };
  }
  function ltFmt(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }
  function ltLeft() {
    if (!lt) return 0;
    return lt.end ? lt.end - Date.now() : lt.left || 0;
  }
  function ltStart(id, liId, fromBtn) {
    var f = ltFind(id);
    if (!f) return;
    var li = ltLoopItem(f.it, liId),
      n = ltMins(f.it, li);
    if (!n) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) {}
    var same = lt && lt.id === id && (lt.li || '') === (liId || '') && !lt.up && (!lt.day || lt.day === ltDay());
    if (same && !fromBtn) return; // opening the same job again: carry on where it was
    if (same && fromBtn) {
      // ⏱ on the running job: pause or carry on
      ltPause();
      return;
    }
    lt = {
      who: f.key,
      id: id,
      li: liId || '',
      lab: (li ? li.label : f.it.label).replace(/ (Loop|·).*$/, ''),
      mins: n,
      end: Date.now() + n * 60000,
      left: 0,
      up: 0,
      day: ltDay()
    };
    ltStore();
    ltShow();
  }
  function ltPause() {
    if (!lt || lt.up) return;
    if (lt.end) {
      lt.left = Math.max(1000, lt.end - Date.now());
      lt.end = 0;
    } else {
      lt.end = Date.now() + (lt.left || 0);
      lt.left = 0;
    }
    ltStore();
    ltShow();
  }
  function ltStop() {
    lt = null;
    ltStore();
    ltShow();
  }
  // Maths (Beauty & Truth) is time, not one lesson (18 Dec, Mum): if she finishes a lesson before the time is up,
  // the timer keeps going so she can carry on with the next lesson. It goes when the time is up (and she taps OK) or ✕.
  function ltKeeps() {
    var f = lt && !lt.li && ltFind(lt.id);
    return !!(f && /^btp:/.test(f.it.open || ''));
  }
  function ltDay() {
    var d = cur();
    return d ? d.w + '-' + d.n : '';
  }
  // the job is ticked (on the list or inside its page): the timer goes, unless it is maths with time still left
  function ltGone() {
    if (!ltIsDone()) return false;
    if (lt.kept) return false;
    if (ltKeeps() && !lt.up) {
      lt.kept = 1;
      ltStore();
      ltShow();
      return false;
    }
    return true;
  }
  function ltIsDone() {
    if (!lt) return false;
    var d = cur();
    if (!d) return false;
    if (lt.li) return weekDone(d.w)[lt.li] === d.n;
    return doneToday(lt.id);
  }
  function ltTick() {
    if (!lt) return;
    if (ltGone()) {
      ltStop();
      return;
    }
    // a timer left from another day, or long finished, is put away quietly
    if (lt.up && Date.now() - lt.up > 30 * 60000) {
      ltStop();
      return;
    }
    if (!lt.up && lt.end && Date.now() >= lt.end) {
      var late = Date.now() - lt.end > 30 * 60000;
      lt.up = Date.now();
      ltStore();
      if (late) {
        ltStop();
        return;
      }
      if (!ltOpts(lt.who).quiet) chime();
      ltShow();
      return;
    }
    ltPaint();
  }
  function ltPaint() {
    if (!ltBox || !lt || lt.up) return;
    var t = ltBox.querySelector('.lt-t');
    if (t) t.textContent = ltFmt(ltLeft());
  }
  function ltShow() {
    clearInterval(ltH);
    ltH = null;
    document.querySelectorAll('.lt-row.run').forEach(function (b) {
      b.classList.remove('run');
    });
    if (!lt) {
      if (ltBox) ltBox.remove();
      ltBox = null;
      return;
    }
    if (!ltBox) {
      ltBox = document.createElement('div');
      ltBox.className = 'lt-pill no-print';
      ltBox.setAttribute('data-noundo', '');
      ltBox.setAttribute('role', 'timer');
      document.body.appendChild(ltBox);
    }
    ltBox.classList.toggle('up', !!lt.up);
    ltBox.classList.toggle('paused', !lt.up && !lt.end);
    if (lt.up) {
      ltBox.innerHTML =
        '<span class="lt-msg">⏰ <b>Time’s up.</b> ' +
        (lt.kept ? 'Finish the one you are on, then stop. Well done.' : 'Finish your sentence, then tick it.') +
        '</span>' +
        '<button class="lt-b" data-lt-act="stop" aria-label="Close">OK</button>';
      return;
    }
    ltBox.innerHTML =
      '<span class="lt-msg">' +
      (lt.end ? '⏱' : '⏸') +
      ' <b class="lt-t">' +
      ltFmt(ltLeft()) +
      '</b> <span class="lt-l">' +
      (lt.end ? 'left' : 'paused') +
      ' · ' +
      esc(lt.lab) +
      (lt.kept ? ' · carry on with the next lesson' : '') +
      '</span></span>' +
      '<button class="lt-b" data-lt-act="pause" aria-label="' +
      (lt.end ? 'Pause' : 'Carry on') +
      '">' +
      (lt.end ? '⏸' : '▶︎') +
      '</button><button class="lt-b" data-lt-act="stop" aria-label="Stop the timer">✕</button>';
    document.querySelectorAll('.lt-row[data-lt="' + lt.id + '"]').forEach(function (b) {
      if ((b.getAttribute('data-lt-li') || '') === (lt.li || '')) b.classList.add('run');
    });
    if (lt.end) ltH = setInterval(ltTick, 1000);
  }
  document.addEventListener(
    'click',
    function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var b = t.closest('[data-lt-act]');
      if (b) {
        var a = b.getAttribute('data-lt-act');
        if (a === 'pause') ltPause();
        else if (a === 'stop') ltStop();
        return;
      }
      var el = t.closest('[data-lt]');
      if (el && !el.disabled) {
        var fromBtn = el.hasAttribute('data-lt-btn');
        ltStart(el.getAttribute('data-lt'), el.getAttribute('data-lt-li'), fromBtn);
        if (fromBtn) {
          e.stopPropagation();
          e.preventDefault();
        }
      }
    },
    true
  );
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) ltTick();
  });
  // after each redraw of the list: mark the running ⏱, and put away a timer whose job was ticked
  function ltAfterRender() {
    if (!lt) return;
    if (ltGone()) ltStop();
    else ltShow();
  }

  // Grown-ups › Lesson timer: each girl's minutes, and the chime
  function ltCardHTML() {
    return (
      '<div class="card"><h3>Lesson timer</h3><p class="small muted" style="margin:0 0 8px">When a girl opens a job on her Today list, a small countdown shows how long is left, with a soft chime at the end. Change the minutes for each job here.</p><div class="btns"><button class="btn ghost small" data-act="sheet" data-v="ltmins:emma">' + NM.emma + '’s minutes</button><button class="btn ghost small" data-act="sheet" data-v="ltmins:emily">' + NM.emily + '’s minutes</button></div></div>'
    );
  }
  // Grown-ups › Lesson timer: today's and this week's work added up
  function ltTotalsCard(key) {
    var d = cur();
    if (!d) return '';
    var T = ltTotals(key, d.w);
    return (
        '<div class="card lt-total"><h3>How much work</h3><p style="margin:0">Today (Day ' +
        d.n +
        '): about <b>' +
        ltHM(T.day) +
        '</b>' +
        (T.dayLeft && T.dayLeft < T.day ? ', ' + ltHM(T.dayLeft) + ' still to do' : '') +
        '.<br>This week (Week ' +
        d.w +
        '): about <b>' +
        ltHM(T.wk) +
        '</b>, so about ' +
        ltHM(T.wk / 5) +
        ' a day' +
        (T.wkLeft && T.wkLeft < T.wk ? '; ' + ltHM(T.wkLeft) + ' still to do' : '') +
        '.</p><p class="small muted" style="margin:6px 0 0">Added up from the minutes below. Optional jobs are not counted. A loop counts the pieces due today and this week.</p></div>'
    );
  }
  function ltMinsSheet(key) {
    var L = C.lists[key];
    if (!L) return { title: 'Lesson timer', body: '<p class="muted">No such list.</p>' };
    var o = ltOpts(key),
      m = o.mins || {};
    var body =
      '<p class="small muted" style="margin:0 0 10px">Minutes for each job on ' +
      esc(ltName(key)) +
      '’s list. 0 means no timer for that job. Blank means the usual minutes (shown in grey). Changes show on every signed-in iPad.</p>' +
      '<div class="card"><label class="goal" style="gap:12px"><span><b>Chime at the end</b></span><button class="btn ghost small" data-act="ltquiet" data-v="' +
      key +
      '">' +
      (o.quiet ? 'Off · turn on' : 'On · turn off') +
      '</button></label></div>';
    body += ltTotalsCard(key);
    L.sections.forEach(function (s) {
      body += '<h3 style="margin:14px 0 6px">' + esc(s.name) + '</h3>';
      s.items.forEach(function (it) {
        var dflt = it.mins || '';
        var mine = m[it.id] != null ? m[it.id] : '';
        body +=
          '<label class="goal" style="gap:12px"><span style="min-width:0"><b>' +
          esc(it.icon ? it.icon + ' ' : '') +
          esc(it.label) +
          '</b>' +
          (!dflt && it.pick ? '<span class="small muted"> · each piece has its own, below</span>' : '') +
          '</span><input type="number" inputmode="numeric" min="0" max="120" style="width:80px" data-act="ltset" data-k="' +
          key +
          '" data-v="' +
          esc(it.id) +
          '" value="' +
          mine +
          '" placeholder="' +
          dflt +
          '" aria-label="Minutes for ' +
          esc(it.label) +
          '"></label>';
        var Lp = it.pick && C.loops[it.pick];
        if (Lp) {
          var mp = o.li || {};
          body +=
            '<details class="lt-pieces"' +
            (!dflt ? ' open' : '') +
            '><summary class="small">Each piece of ' +
            esc(it.label.replace(/ (Loop|·).*$/, '')) +
            ' (' +
            Lp.items.length +
            ')</summary>' +
            Lp.items
              .map(function (li) {
                var pd = li.mins || dflt;
                return (
                  '<label class="goal" style="gap:12px;padding-left:18px"><span style="min-width:0">' +
                  esc(li.label) +
                  '</span><input type="number" inputmode="numeric" min="0" max="120" style="width:80px" data-act="ltset" data-k="' +
                  key +
                  '" data-v="' +
                  esc(it.id) +
                  '" data-li="' +
                  esc(li.id) +
                  '" value="' +
                  (mp[li.id] != null ? mp[li.id] : '') +
                  '" placeholder="' +
                  (m[it.id] != null ? m[it.id] : pd) +
                  '" aria-label="Minutes for ' +
                  esc(li.label) +
                  '"></label>'
                );
              })
              .join('') +
            '</details>';
        }
      });
    });
    return { title: 'Lesson timer · ' + ltName(key), body: body };
  }
  function ltName(key) {
    return key.charAt(0).toUpperCase() + key.slice(1);
  }
  // the job on a girl's list that a loop piece belongs to
  function ltLoopParent(Lp) {
    var hit = null;
    for (var k in C.lists)
      C.lists[k].sections.forEach(function (s) {
        s.items.forEach(function (it) {
          if (it.pick && C.loops[it.pick] === Lp && !hit) hit = it;
        });
      });
    return hit;
  }
  function ltSetMins(key, id, val, liId) {
    S.lt = S.lt || {};
    var o = (S.lt[key] = S.lt[key] || {});
    var m = liId ? (o.li = o.li || {}) : (o.mins = o.mins || {}),
      k = liId || id;
    val = String(val).trim();
    if (val === '') delete m[k];
    else m[k] = Math.max(0, Math.min(120, Math.round(+val) || 0));
    save();
  }
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.matches || !el.matches('[data-act="ltset"]')) return;
    ltSetMins(el.getAttribute('data-k'), el.getAttribute('data-v'), el.value, el.getAttribute('data-li'));
    render();
    // the totals at the top follow; the page stays where it was
    var tot = ltTotalsCard(el.getAttribute('data-k'));
    var c = document.querySelector('.lt-total');
    if (c && tot) c.outerHTML = tot;
  });
  function ltQuiet(key) {
    S.lt = S.lt || {};
    var o = (S.lt[key] = S.lt[key] || {});
    if (o.quiet) delete o.quiet;
    else o.quiet = 1;
    save();
    refreshSheet();
  }
  // ---------- 拼音 over Chinese instructions and questions (27 Dec 2026: the older girl could not read some of them) ----------
  // Every Chinese instruction, question, button and heading gets its pinyin on top by itself, on every page, when the
  // page is shown; nothing has to be typed in the page's own text. Mum can turn it off in Grown-ups › Pinyin ("ins").
  // Left without it on purpose: reading texts that have their own pinyin switch (.ruby), passages for copywork and
  // dictation, 识字 characters she is being tested on, the 朗读 passage, and a word whose pinyin is the answer
  // (put data-nopy on any part that must stay bare).
  var PYX_HAN = /[㐀-鿿]+/;
  var PYX_SKIP = '.emoji,.tzg,.cw-u,.cw-prev,[class*="zi-"],ruby,.ruby,.py,.pyl,.zh-line,textarea,select,input,script,style,svg,iframe,[data-nopy],[contenteditable]';
  var PYX_NOT = { settings: 1, work: 1, report: 1, psqmark: 1, pin: 1, ltmins: 1, dayed: 1, pick: 1 }; // Mum's own pages
  // A question about a sound or a tone: the characters it asks about, in “ ”, stay bare.
  var PYX_SOUND = /第几声|平舌|翘舌|[a-z] ?还是/;
  // Words the pinyin library reads wrongly in our own wording (the reading is for the whole phrase, one per character).
  // To mend another: add 'the phrase': 'its pinyin' here.
  var PYX_FIX = {
    车长: 'chē zhǎng', 长什么: 'zhǎng shén me', 长得: 'zhǎng de', 中间: 'zhōng jiān', 声量: 'shēng liàng', 夹菜: 'jiā cài',
    差点: 'chà diǎn', 倒一杯: 'dào yì bēi', 倒车: 'dào chē', 重写: 'chóng xiě', 重读: 'chóng dú', 更生动: 'gèng shēng dòng',
    空两格: 'kòng liǎng gé', 一句读: 'yí jù dú', 好好学习: 'hǎo hǎo xué xí', 睡不着: 'shuì bù zháo',
    背到: 'bēi dào', 背回: 'bēi huí', 背上车: 'bēi shàng chē', 背他: 'bēi tā', 背起: 'bēi qǐ', 背二十: 'bēi èr shí',
    得满头: 'de mǎn tóu', 教学生: 'jiāo xué shēng', 种上: 'zhòng shàng', 还书: 'huán shū', 还瓶子: 'huán píng zi', 还碗: 'huán wǎn'
  };
  // Little words that change with their neighbours: b = the character before, n = the one after ('' at an end).
  var PYX_RULE = {
    得: function (b, n) {
      if (!b) return n && !/[到分第]/.test(n) ? 'de' : 'dé';
      if (n === '到' && /[看找做听买吃想办]/.test(b)) return 'de';
      return /[获取夺难值赢心所不]/.test(b) || (n && /[到了分满零第]/.test(n) && !/[觉记懂显变认]/.test(b)) ? 'dé' : 'de';
    },
    地: function (b, n) {
      if (!b && !n) return 'dì';
      return /[方点上下区铁球图板址带毯震位理里]/.test(n) || /[草湿的各当土工场陆内外天基营何]/.test(b) ? 'dì' : 'de';
    },
    了: function (b, n) {
      return (n && /[解结]/.test(n) && b !== '为') || b === '不' ? 'liǎo' : 'le';
    },
    只: function (b) {
      return b && /[一二两三四五六七八九十几这那每船]/.test(b) ? 'zhī' : 'zhǐ';
    },
    子: function (b, n) {
      return !b || /[电女男亲孔王父母弟君才]/.test(b) || n === '女' ? 'zǐ' : 'zi';
    },
    教: function (b, n) {
      return n && !/[练育室学师材训科堂授]/.test(n) && b !== '请' && b !== '说' ? 'jiāo' : b || n ? 'jiào' : 'jiāo';
    }
  };
  function pyxRead(t) {
    var cs = Array.from(t);
    var a = window.pinyinPro.pinyin(t, { type: 'array' });
    if (a.length !== cs.length) return null;
    cs.forEach(function (c, i) {
      if (PYX_RULE[c]) a[i] = PYX_RULE[c](cs[i - 1] || '', cs[i + 1] || '');
    });
    Object.keys(PYX_FIX).forEach(function (w) {
      for (var k = t.indexOf(w); k > -1; k = t.indexOf(w, k + 1))
        PYX_FIX[w].split(' ').forEach(function (p, i) {
          a[k + i] = p;
        });
    });
    return a;
  }
  function pyxRun(t) {
    var a = pyxRead(t);
    if (!a) return esc(t);
    return Array.from(t)
      .map(function (c, i) {
        return '<ruby class="pyx">' + esc(c) + '<rt>' + esc(a[i]) + '</rt></ruby>';
      })
      .join('');
  }
  function pyxHTML(t) {
    var bare = PYX_SOUND.test(t);
    return t
      .split(bare ? /(“[^”]*”)/ : /(?!)/)
      .map(function (s) {
        if (bare && s.charAt(0) === '“') return '<span data-nopy>' + esc(s) + '</span>'; // marked, so a second pass leaves it too
        return s
          .split(/([㐀-鿿]+)/)
          .map(function (r) {
            return PYX_HAN.test(r) ? pyxRun(r) : esc(r);
          })
          .join('');
      })
      .join('');
  }
  function pyx(root) {
    if (!root || !root.isConnected || !pyOn('ins')) return;
    if (root.nodeType !== 1) root = root.parentElement;
    if (!root || !PYX_HAN.test(root.textContent)) return;
    if (ui.sheet && PYX_NOT[ui.sheet.split(':')[0]] && root.closest('.scrim')) return;
    if (!window.pinyinPro) {
      pinyinReady(function () {
        if (window.pinyinPro) pyx(root);
      });
      return;
    }
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null),
      list = [],
      n;
    while ((n = w.nextNode())) if (PYX_HAN.test(n.nodeValue) && !n.parentElement.closest(PYX_SKIP)) list.push(n);
    list.forEach(function (t) {
      var s = document.createElement('span');
      s.className = 'pyxs';
      s.innerHTML = pyxHTML(t.nodeValue);
      t.replaceWith(s);
    });
  }
  // whatever is put on the page later (a loaded text, a small message, a new part of the list)
  if (window.MutationObserver)
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        m.addedNodes.forEach(function (n) {
          if (n.nodeType === 3 || (n.nodeType === 1 && !/\bpyx/.test(n.className))) pyx(n);
        });
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
  // ---------- Smyth's references made tappable: "Exod. VI. 1-12", "(ch. vii. 15-25)", "(vv. 6, 7, 8)", "(St. Matt. xviii. 6)" ----------
  // A bare chapter ("ch. xi. 10", "(xii. 37)") means the lesson's own book; "v."/"vv." means a verse of the lesson's reading when that settles it, otherwise the chapter last named.
  var SM_BOOK =
    '\\b(?:St\\.?\\s*)?(?:[123]\\s*)?(?:Genesis|Gen|Exodus|Exod|Ex|Leviticus|Lev|Numbers|Num|Deuteronomy|Deut|Joshua|Josh|Judges|Judg|Ruth|Sam|Samuel|Kings|Chronicles|Chron|Ezra|Nehemiah|Neh|Esther|Job|Psalms|Psalm|Ps|Proverbs|Prov|Ecclesiastes|Eccles|Isaiah|Isa|Jeremiah|Jer|Lamentations|Lam|Ezekiel|Ezek|Daniel|Dan|Hosea|Hos|Joel|Amos|Obadiah|Jonah|Micah|Mic|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Zech|Malachi|Mal|Matthew|Matt|Mark|Luke|John|Acts|Romans|Rom|Corinthians|Cor|Galatians|Gal|Ephesians|Eph|Philippians|Phil|Colossians|Col|Thessalonians|Thess|Timothy|Tim|Titus|Hebrews|Heb|James|Peter|Pet|Jude|Revelation|Rev)\\.?';
  var SM_VS =
    '(\\d+(?:\\s*(?:[-–]|to)\\s*(?:\\d+|end|[ivxlc]+\\.\\s*\\d+))?(?:\\s*,\\s*\\d+(?!\\s*[A-Z][a-z])(?:\\s*[-–]\\s*\\d+)?)*)';
  var SM_RE = new RegExp(
    '(' +
      SM_BOOK +
      ')\\s+\\(?([ivxlc]+)\\b[.,]?\\s*' +
      SM_VS +
      '?' + // 1 book, 2 chapter, 3 verses
      '|\\b(?:ch|chap|chapter)\\.?\\s*([ivxlc]+)\\b[.,]?\\s*' +
      SM_VS +
      '?' + // 4 chapter, 5 verses
      '|\\bvv?\\.\\s*' +
      SM_VS + // 6 verses
      '|\\b([ivxlc]+)\\.\\s*' +
      SM_VS,
    'gi'
  ); // 7 chapter, 8 verses (only inside brackets or after another reference)
  function smRoman(s) {
    var V = { i: 1, v: 5, x: 10, l: 50, c: 100 },
      n = 0,
      a = s.toLowerCase();
    for (var i = 0; i < a.length; i++) {
      var x = V[a[i]],
        y = V[a[i + 1]] || 0;
      n += x < y ? -x : x;
    }
    return n;
  }
  function smBook(s) {
    var n = s
      .replace(/^St\.?\s*/i, '')
      .replace(/\.$/, '')
      .replace(/\s+/g, ' ')
      .trim();
    var map = {
      ex: 'Exodus',
      exod: 'Exodus',
      judg: 'Judges',
      ps: 'Psalm',
      phil: 'Philippians',
      mic: 'Micah',
      isa: 'Isaiah',
      jer: 'Jeremiah',
      lam: 'Lamentations',
      dan: 'Daniel',
      hos: 'Hosea',
      mal: 'Malachi',
      zech: 'Zechariah',
      rev: 'Revelation',
      col: 'Colossians',
      eccles: 'Ecclesiastes'
    };
    var k = n.toLowerCase().replace(/\s/g, '');
    if (map[k]) n = map[k];
    return findBook(n);
  }
  // "6, 7, 8" -> [[6,8]]; "8, 28, 29" -> [[8,8],[28,29]]; "1-12" -> [[1,12]]; "18 to end" -> [[18,999]]
  function smVerses(s, c) {
    var out = [];
    s.split(/\s*,\s*/).forEach(function (p) {
      var m = p.match(/^(\d+)(?:\s*(?:[-–]|to)\s*(\d+|end|([ivxlc]+)\.\s*(\d+)))?$/i);
      if (!m) return;
      var vv = m[3] && /^vv?$/i.test(m[3]);
      var a = +m[1],
        b = m[3] ? +m[4] : m[2] ? (/end/i.test(m[2]) ? 999 : +m[2]) : a,
        c2 = m[3] && !vv ? smRoman(m[3]) : c;
      var last = out[out.length - 1];
      if (last && last.c2 === c && c2 === c && a === last.v2 + 1) last.v2 = b;
      else out.push({ c1: c, v1: a, c2: c2, v2: b });
    });
    return out;
  }
  function smLink(text, ctx) {
    var out = '',
      at = 0,
      m,
      depth = 0,
      lastEnd = -1000,
      fix = ctx.fix || {};
    SM_RE.lastIndex = 0;
    while ((m = SM_RE.exec(text))) {
      var pre = text.slice(at, m.index),
        segs = null,
        b = ctx.b;
      for (var i = 0; i < pre.length; i++) {
        if (pre[i] === '(') depth++;
        else if (pre[i] === ')') depth = Math.max(0, depth - 1);
      }
      if (m[1]) {
        b = smBook(m[1]);
        if (b < 0) {
          out += esc(pre + m[0]);
          at = m.index + m[0].length;
          continue;
        }
        var c = smRoman(m[2]);
        segs = m[3] ? smVerses(m[3], c) : [{ c1: c, v1: null, c2: c, v2: null }];
        if (b === ctx.b) ctx.c = c;
        ctx.lb = b;
        ctx.lc = segs[segs.length - 1].c2;
      } else if (m[4]) {
        c = smRoman(m[4]);
        segs = m[5] ? smVerses(m[5], c) : [{ c1: c, v1: null, c2: c, v2: null }];
        ctx.c = c;
        ctx.lb = b;
        ctx.lc = c;
      } else if (m[6]) {
        var first = +m[6].match(/\d+/)[0],
          cc = ctx.c,
          hits = ctx.reads.filter(function (r) {
            return r.b === ctx.b && first >= (r.v1 || 1) && (r.c1 === r.c2 ? first <= (r.v2 || 999) : true);
          });
        if (
          hits.length &&
          !hits.some(function (r) {
            return r.c1 <= cc && cc <= r.c2;
          })
        )
          cc = hits[0].c1;
        else if (hits.length === 1 && hits[0].c1 === hits[0].c2) cc = hits[0].c1;
        segs = smVerses(m[6], cc);
      } else if (m[7]) {
        // A bare "xii. 37" counts only inside brackets, or straight after another reference ("viii. 8, 28; ix. 27").
        var after = m.index - lastEnd <= 3 && /^[\s;,.]*$/.test(text.slice(lastEnd, m.index));
        if (!depth && !after) {
          out += esc(pre + m[0]);
          at = m.index + m[0].length;
          continue;
        }
        // Right after another reference, or soon after one in the same paragraph, it shares that reference's book.
        // A chapter of the lesson's own reading stays in the lesson's book.
        c = smRoman(m[7]);
        var inRead = ctx.reads.some(function (r) {
          return r.b === ctx.b && r.c1 <= c && c <= r.c2;
        });
        if (!inRead && (after || (ctx.lb != null && m.index - lastEnd < 200))) b = ctx.lb;
        segs = smVerses(m[8], c);
        if (b === ctx.b) ctx.c = c;
        ctx.lc = c;
      }
      var m0 = m[0].replace(/\s+$/, '');
      if (fix[m0] !== undefined) {
        var fr = fix[m0] ? parseRef(fix[m0]) : null;
        segs = fr ? [fr] : null;
        if (fr) b = fr.b;
      }
      if (!segs || !segs.length) {
        out += esc(pre + m[0]);
        at = m.index + m[0].length;
        continue;
      }
      var data = segs
        .map(function (s) {
          return [s.b != null ? s.b : b, s.c1, s.v1 || 0, s.c2, s.v2 || 0].join('.');
        })
        .join(';');
      out +=
        esc(pre) +
        '<span class="vref" data-act="vref" data-v="' +
        data +
        '">' +
        esc(m0) +
        '</span>' +
        esc(m[0].slice(m0.length));
      at = m.index + m[0].length;
      lastEnd = at;
    }
    return out + esc(text.slice(at));
  }
  // "Exodus 4:21; Exodus 7:3" -> the same data the links carry
  function refData(str) {
    return String(str)
      .split(/\s*;\s*/)
      .map(parseRef)
      .filter(Boolean)
      .map(function (r) {
        return [r.b, r.c1, r.v1 || 0, r.c2, r.v2 || 0].join('.');
      })
      .join(';');
  }
  // "Look it up": short notes from Scripture under the prompts that send the class elsewhere ("Enumerate some of the other plagues").
  function shortRef(str) {
    var last = '';
    return String(str)
      .split(/\s*;\s*/)
      .map(function (p) {
        var m = p.match(/^(.*?) (\d.*)$/);
        if (!m) return p;
        var o = m[1] === last ? m[2] : p;
        last = m[1];
        return o;
      })
      .join('; ');
  }
  function lookHTML(o) {
    var h =
      '<details class="look"' +
      (ui.lookOpen === o.title ? ' open' : '') +
      '><summary data-act="lookopen" data-v="' +
      esc(o.title) +
      '">🔎 Look it up: ' +
      esc(o.title) +
      '</summary>';
    if (o.items)
      h +=
        '<ul class="look-list">' +
        o.items
          .map(function (it) {
            return (
              '<li><span>' +
              esc(it.t) +
              '</span> <span class="vref chip" data-act="vref" data-v="' +
              refData(it.r) +
              '">' +
              esc(shortRef(it.r)) +
              '</span></li>'
            );
          })
          .join('') +
        '</ul>';
    if (o.poem) h += '<div class="poem look-poem">' + esc(o.poem) + '</div>';
    if (o.note) h += '<p class="small muted" style="margin:6px 0 0">' + esc(o.note) + '</p>';
    return h + '</details>';
  }
  function smythHTML(L) {
    var t = L.smyth,
      k = 0,
      looks = L.look || [],
      reads = (L.read || []).map(parseRef).filter(Boolean);
    var ctx = {
      b: reads.length ? reads[0].b : -1,
      c: reads.length ? reads[0].c1 : 1,
      reads: reads,
      fix: L.refFix || {}
    };
    var after = function (para) {
      return looks
        .filter(function (o) {
          return !o.q && para.indexOf(o.at) >= 0;
        })
        .map(lookHTML)
        .join('');
    };
    return t
      .split(/\n\n+/)
      .map(function (para, pi) {
        if (/^§/.test(para)) return '<h4 class="sm-h">' + esc(para) + '</h4>';
        if (/^(NOTE|Notes?$|Questions for Lesson)/.test(para)) return '<h4 class="sm-h">' + esc(para) + '</h4>';
        if (/^(I|II|III|IV|V)$/.test(para)) return '<h4 class="sm-h">' + esc(para) + '</h4>';
        var body = pi === 0 ? esc(para) : smLink(para, ctx);
        // Questions: one per line, each with its note beneath it.
        var qs = looks.filter(function (o) {
          return o.q && para.indexOf(o.q) >= 0;
        });
        if (qs.length) {
          var lines = para.split('\n');
          return lines
            .map(function (line) {
              var mine = qs.filter(function (o) {
                return line.indexOf(o.q) >= 0;
              });
              return (
                '<p class="sp" data-act="bmks" data-v="' +
                k++ +
                '" style="margin:0 0 4px">' +
                smLink(line, ctx) +
                '</p>' +
                mine.map(lookHTML).join('')
              );
            })
            .join('');
        }
        return '<p class="sp" data-act="bmks" data-v="' + k++ + '">' + body + '</p>' + after(para);
      })
      .join('');
  }
  // The verses behind a reference, in a small window over the page.
  function showVerses(data, lang) {
    var segs = String(data)
      .split(';')
      .map(function (x) {
        var a = x.split('.').map(Number);
        return { b: a[0], c1: a[1], v1: a[2] || null, c2: a[3], v2: a[4] || null };
      });
    lang = lang || ui.vpopLang || 'en';
    ui.vpopLang = lang;
    var box = document.getElementById('vpop');
    if (!box) {
      box = document.createElement('div');
      box.id = 'vpop';
      box.className = 'vpop';
      box.setAttribute('data-act', 'vpopbg');
      document.body.appendChild(box);
    }
    box.setAttribute('data-v', data);
    var title = segs
      .map(function (r) {
        return refLabel(r, lang);
      })
      .join('; ');
    box.innerHTML =
      '<div class="vpop-card" role="dialog" aria-label="' +
      esc(title) +
      '"><div class="nav"><b>' +
      esc(title) +
      '</b><span class="btns" style="margin:0"><span class="seg"><button data-act="vpoplang" data-v="en" aria-pressed="' +
      (lang === 'en') +
      '">KJV</button><button data-act="vpoplang" data-v="zh" aria-pressed="' +
      (lang === 'zh') +
      '">和合本</button></span><button class="btn ghost small" data-act="vpopclose" aria-label="Close">✕</button></span></div><div class="vpop-body"><p class="muted">Loading…</p></div></div>';
    box.style.display = 'flex';
    loadBible(lang)
      .then(function (bible) {
        var html = segs
          .map(function (r) {
            var vs = passage(bible, r);
            var head =
              segs.length > 1 ? '<div class="kicker" style="margin-top:8px">' + esc(refLabel(r, lang)) + '</div>' : '';
            if (!vs.length)
              return (
                head +
                '<p class="muted">' +
                (lang === 'zh'
                  ? '和合本里没有这一节。'
                  : 'There is no such verse in the KJV; it may be a printer’s slip in Smyth’s book.') +
                '</p>'
              );
            return (
              head +
              '<div class="bible-text' +
              (lang === 'zh' ? ' zh' : '') +
              '">' +
              vs
                .map(function (x) {
                  return (
                    '<span><span class="verse-num">' +
                    (r.c2 !== r.c1 && x.v === 1 ? x.c + ':' : '') +
                    x.v +
                    '</span>' +
                    esc(x.t) +
                    '</span> '
                  );
                })
                .join('') +
              '</div>'
            );
          })
          .join('');
        var b = box.querySelector('.vpop-body');
        if (b) b.innerHTML = html;
      })
      .catch(function () {
        var b = box.querySelector('.vpop-body');
        if (b)
          b.innerHTML =
            '<p class="muted">The Bible text could not load. Open the app once with internet so it can be saved.</p>';
      });
  }
  function hideVerses() {
    var b = document.getElementById('vpop');
    if (b) b.style.display = 'none';
  }
  // ---------- place marker for Bible and Smyth: tap where you stopped ----------
  function bmkKey() {
    return 'bmk_' + (ui.bibleTrack || C.bible.tracks[0].id);
  }
  function bmkGet() {
    var tid = ui.bibleTrack || C.bible.tracks[0].id;
    var i = S.ptr['bible_' + tid] ? S.ptr['bible_' + tid].i : 0;
    var m = S.ptr[bmkKey()];
    return m && m.i === i ? m : null;
  }
  function bmkSet(kind, val) {
    var tid = ui.bibleTrack || C.bible.tracks[0].id;
    var i = S.ptr['bible_' + tid] ? S.ptr['bible_' + tid].i : 0;
    var m = bmkGet() || { i: i };
    m.i = i;
    if (m[kind] === val) delete m[kind];
    else m[kind] = val;
    S.ptr[bmkKey()] = m;
    save();
  }
  function applyBmk(root, jump) {
    if (!root || !root.querySelector('.vs, .sp')) return;
    var m = bmkGet() || {};
    root.querySelectorAll('.vs').forEach(function (e) {
      e.classList.toggle('mk', e.getAttribute('data-v') === m.v);
    });
    root.querySelectorAll('.sp').forEach(function (e) {
      e.classList.toggle('mk', e.getAttribute('data-v') === String(m.s));
    });
    var bn = root.querySelector('#bmk-banner');
    if (bn) bn.innerHTML = bmkBanner();
    if (jump) {
      root.querySelectorAll('.mk').forEach(function (e) {
        scrollToMark(e);
      });
    }
  }
  function scrollToMark(e) {
    var col = e.closest('.grid3 .col');
    if (col && col.scrollHeight > col.clientHeight + 4) {
      col.scrollTop = Math.max(0, e.offsetTop - col.offsetTop - 60);
      var sb = document.querySelector('.sheet-body');
      if (sb) {
        var cr = col.getBoundingClientRect(),
          br = sb.getBoundingClientRect();
        sb.scrollTop += cr.top - br.top - 8;
      }
      return;
    }
    var body = document.querySelector('.sheet-body');
    if (!body) return;
    var er = e.getBoundingClientRect(),
      br2 = body.getBoundingClientRect();
    body.scrollTop += er.top - br2.top - 80;
  }
  function bmkBanner() {
    var m = bmkGet() || {};
    var bits = [];
    if (m.v) bits.push('Bible at verse <b>' + esc(m.v) + '</b>');
    if (m.s != null) bits.push('Smyth’s notes at paragraph <b>' + (m.s + 1) + '</b>');
    if (!bits.length) return '<span class="muted">📍 Tap where you stop, to mark your place.</span>';
    return (
      '<span>📍 Last time you stopped: ' +
      bits.join(' · ') +
      '</span><button class="btn small" data-act="bmkgo">Go to my place</button><button class="btn ghost small" data-act="bmkclear">Clear</button>'
    );
  }
  function bibleSheet(tickId) {
    var mode = ui.bibleLang;
    if (mode === 'en' || mode === 'zh' || mode === 'both' || mode === 'three') {
    } else mode = 'three';
    var tracks = C.bible.tracks;
    var tid = ui.bibleTrack || tracks[0].id;
    var T =
      tracks.filter(function (x) {
        return x.id === tid;
      })[0] || tracks[0];
    var body =
      '<div class="nav" style="flex-wrap:wrap"><div class="seg" role="group" aria-label="Testament">' +
      tracks
        .map(function (x) {
          return (
            '<button data-act="bibletrack" data-v="' +
            x.id +
            '" aria-pressed="' +
            (x.id === T.id) +
            '">' +
            esc(x.name) +
            '</button>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="seg" role="group" aria-label="View">' +
      [
        ['three', '3 views'],
        ['both', 'KJV + 和合本'],
        ['en', 'KJV'],
        ['zh', '和合本']
      ]
        .map(function (o) {
          return (
            '<button data-act="biblelang" data-v="' +
            o[0] +
            '" aria-pressed="' +
            (mode === o[0]) +
            '">' +
            o[1] +
            '</button>'
          );
        })
        .join('') +
      '</div></div>';
    var i = S.ptr['bible_' + T.id] ? S.ptr['bible_' + T.id].i : 0;
    var L = T.lessons[i];
    body += '<div class="card"><div class="kicker">' + esc(T.name) + ' · ' + esc(T.book) + '</div>';
    if (!L) {
      body +=
        '<h3>All lessons finished</h3><button class="btn ghost small" data-act="biblestep" data-v="' +
        T.id +
        '" data-d="-1">‹ Back one lesson</button></div>';
    } else {
      if (C.bible.method)
        body +=
          '<details class="bmethod" style="margin:0 0 10px"><summary><b>How to give the lesson</b></summary><ol style="margin:8px 0 0;padding-left:22px;display:flex;flex-direction:column;gap:6px">' +
          C.bible.method.steps
            .map(function (x) {
              return '<li><b>' + esc(x[0]) + '.</b> ' + esc(x[1]) + '</li>';
            })
            .join('') +
          '</ol><p class="small muted" style="margin:6px 0 0">' +
          esc(C.bible.method.src) +
          '</p></details>';
      body +=
        '<div id="bmk-banner" class="btns" style="align-items:center;background:var(--sunk);border-radius:10px;padding:8px 10px;margin:0 0 10px">' +
        bmkBanner() +
        '</div>';
      body +=
        '<h3>Lesson ' +
        esc(L.n) +
        ': ' +
        esc(L.title) +
        '</h3><p class="small muted" style="margin:0 0 8px">Read: ' +
        esc(L.read.join('; ')) +
        '</p>' +
        (L.note ? '<p class="small" style="margin:0 0 8px">' + esc(L.note) + '</p>' : '');
      if (L.maps)
        body +=
          '<div class="bmaps">' +
          L.maps
            .map(function (m) {
              return (
                '<figure class="pic bmap" style="margin:8px 0 4px"><img src="' +
                m +
                '" alt="Map for this lesson" loading="lazy" data-act="zoompic"></figure>'
              );
            })
            .join('') +
          '</div>' +
          (L.mapWhy ? '<p style="margin:4px 0 4px"><b>The map.</b> ' + esc(L.mapWhy) + '</p>' : '') +
          '<p class="small muted" style="margin:2px 0 10px">Tap the map to see it larger. ' +
          esc(L.mapCap || '') +
          '</p>';
      if (L.pic)
        body +=
          '<figure class="pic bpic" style="margin:8px 0 4px"><img src="' +
          L.pic.src +
          '" alt="' +
          esc(L.pic.title) +
          '" loading="lazy" data-act="zoompic"><figcaption class="small" style="margin-top:6px"><b>' +
          esc(L.pic.title) +
          '</b> · ' +
          esc(L.pic.by) +
          '</figcaption></figure><p class="small" style="background:var(--sunk);padding:8px 10px;border-radius:8px;margin:4px 0 10px"><b>Look closely:</b> ' +
          esc(L.pic.look) +
          '</p>';
      function passage(lang) {
        return L.read
          .map(function (ref) {
            var r = parseRef(ref);
            return (
              '<div class="kicker" style="margin-top:8px">' +
              esc(lang === 'zh' && r ? refLabel(r, 'zh') : ref) +
              '</div><div data-ref="' +
              esc(ref) +
              '" data-lang="' +
              lang +
              '"><p class="muted">Loading…</p></div>'
            );
          })
          .join('');
      }
      var smyth = L.smyth
        ? '<div class="sm-text">' + smythHTML(L) + '</div>'
        : '<p class="small">Smyth’s notes for this lesson aren’t in the app yet. <a href="' +
          esc(T.url) +
          '" target="_blank" rel="noopener">Open them on AmblesideOnline ↗</a></p>';
      if (mode === 'three')
        body +=
          '<div class="grid3"><div class="col"><div class="col-h">KJV</div>' +
          passage('en') +
          '</div><div class="col"><div class="col-h">和合本</div>' +
          passage('zh') +
          '</div><div class="col"><div class="col-h">Smyth’s notes</div>' +
          smyth +
          '</div></div>';
      else if (mode === 'both')
        body += '<div class="grid2"><div>' + passage('en') + '</div><div>' + passage('zh') + '</div></div>';
      else body += passage(mode);
      if (mode !== 'three' && L.smyth)
        body +=
          '<details style="margin-top:12px"><summary><b>Smyth’s notes for this lesson</b></summary><div class="sm-text" style="max-height:none">' +
          smythHTML(L) +
          '</div></details>';
      body +=
        '<div class="nav" style="margin-top:12px"><button class="btn ghost small" data-act="biblestep" data-v="' +
        T.id +
        '" data-d="-1">‹ Previous lesson</button><button class="btn small" data-act="biblestep" data-v="' +
        T.id +
        '" data-d="1">Lesson finished ›</button></div></div>';
    }
    var bi = S.ptr['bible_' + T.id] ? S.ptr['bible_' + T.id].i || 0 : 0;
    body += seqListHTML(
      'bible_' + T.id,
      T.lessons.map(function (x) {
        return x.n + ' · ' + x.title;
      }),
      { cur: bi, before: bi, read: true }
    );
    body +=
      '<div class="btns">' +
      tickButton(tickId, 'Bible done today', 'We read our Bible') +
      '</div><p class="small muted">' +
      esc(C.bible.source) +
      ' ' +
      esc(C.bible.smythNote || '') +
      ' ' +
      esc(C.bible.picNote || '') +
      ' ' +
      esc(C.bible.mapNote || '') +
      ' Chinese: 和合本 (Chinese Union Version).</p>';
    return { title: 'Bible', who: 'together', body: body, wide: true };
  }

  // ---------- copywork and prepared dictation, from the books in the app ----------
  // Passages are chosen from real books (Mason: the child copies fine sentences from books, and keeps the verses she loves).
  function cwBlocksText(b) {
    return b.p != null ? b.p : b.verse != null ? b.verse : b.lines != null ? b.lines : null;
  }
  // The paragraphs of a reading, for choosing a passage. Units are sentences in prose and lines in verse.
  function cwSource(src) {
    var p = String(src).split(':'),
      out = { title: '', paras: [], verse: false };
    try {
      if (p[0] === 'book') {
        var B = BK[p[1]],
          it = B.items[+p[2]];
        out.title = B.book + ' · ' + it.title;
        it.blocks.forEach(function (b) {
          var t = cwBlocksText(b);
          if (t) out.paras.push({ t: t, verse: b.verse != null || b.lines != null });
        });
      } else if (p[0] === 'tale') {
        var B2 = BK[p[1]],
          P = partsOf(p[1], +p[2])[+p[3]];
        out.title = B2.book + ' · ' + B2.items[+p[2]].title;
        P.blocks.forEach(function (b) {
          var t = cwBlocksText(b);
          if (t) out.paras.push({ t: t, verse: b.verse != null });
        });
      } else if (p[0] === 'read') {
        var R = C.readings[p[1]],
          ti = R.contents[+p[2]],
          ch = R.chapters[ti];
        out.title = R.book + ' · ' + ti;
        ch.text.split(/\n\s*\n/).forEach(function (t) {
          if (t.trim()) out.paras.push({ t: t.trim() });
        });
      } else if (p[0] === 'ub') {
        var UB = UBC[p[1]],
          ub0 = ubState().books[p[1]],
          uch = UB && UB.chapters[+p[2]];
        if (uch) {
          out.title = ub0.t + ' · ' + uch.t;
          uch.p.forEach(function (t) {
            out.paras.push({ t: t });
          });
        }
      } else if (p[0] === 'zhs') {
        var BZ = BK[p[1]],
          fz = BZ.items[+p[2]],
          part = p[3] === 'orig' ? fz.orig : fz.bai;
        out.title = BZ.label + ' · ' + fz.title + (p[3] === 'orig' ? ' · 原文' : '');
        part.forEach(function (para) {
          out.paras.push({
            t: para
              .map(function (x) {
                return x[0];
              })
              .join('')
          });
        });
      } else if (p[0] === 'bible' && p[1] === 'esv') {
        var er = p.slice(2).join(':'),
          ev = esvCached(er);
        out.title = er + ' (ESV)';
        if (ev)
          ev.forEach(function (x) {
            out.paras.push({ t: x.t });
          });
        else
          esvPassage(er).then(function () {
            refreshSheet();
          });
      } else if (p[0] === 'bible') {
        var rr = parseRef(p.slice(2).join(':')),
          bb = BIB[p[1]];
        out.title = rr ? refLabel(rr, p[1]) : '';
        if (rr && bb)
          passage(bb, rr).forEach(function (x) {
            out.paras.push({ t: x.t });
          });
        else
          loadBible(p[1]).then(function () {
            refreshSheet();
          });
      } else if (p[0] === 'tang') {
        var CP = C.chinese.poems[+p[1]];
        out.title = '唐诗 · ' + CP.title;
        out.verse = true;
        out.paras.push({
          t: CP.lines
            .map(function (l) {
              return l[0];
            })
            .join('\n'),
          verse: true
        });
      } else if (p[0] === 'rec') {
        var rc = reciteList(p[1], p[2]).filter(function (x) {
          return x.id === p.slice(3).join(':');
        })[0];
        if (rc) {
          out.title = rc.title;
          out.verse = true;
          cwRecText(rc)
            .split(/\n\s*\n/)
            .forEach(function (t) {
              if (t.trim()) out.paras.push({ t: t.trim(), verse: true });
            });
        }
      } else if (p[0] === 'poem') {
        var Q = C.poets[p[1]],
          poem = Q.poems[+p[2]];
        out.title = Q.poet + ' · ' + poem.title;
        out.verse = true;
        poem.text.split(/\n\s*\n/).forEach(function (t) {
          out.paras.push({ t: t, verse: true });
        });
      }
    } catch (e) {}
    out.zh = out.paras.some(function (x) {
      return /[\u4e00-\u9fff]/.test(x.t);
    });
    out.paras.forEach(function (x) {
      x.zh = out.zh;
    });
    return out;
  }
  // The words of a recitation piece, for picking lines to copy.
  function cwRecText(r) {
    try {
      if (r.poem) {
        var P = C.poets[r.poem[0]];
        var po = P.poems.filter(function (q) {
          return q.title === r.poem[1];
        })[0];
        return po ? po.text : '';
      }
      if (r.hymn) return C.hymnText[r.hymn].text;
      if (r.hymnZh) return C.hymnTextZh[r.hymnZh].text;
      if (r.cpoem) {
        var cp = C.chinese.poems.filter(function (q) {
          return q.title === r.cpoem;
        })[0];
        return cp
          ? cp.lines
              .map(function (l) {
                return l[0];
              })
              .join('\n')
          : '';
      }
      if (r.ruby)
        return r.ruby
          .map(function (v) {
            return v[1]
              .map(function (x) {
                return x[0];
              })
              .join('');
          })
          .join('\n');
    } catch (e) {}
    return '';
  }
  function cwUnits(para) {
    // Chinese: each phrase up to a comma or full stop can be picked on its own.
    if (para.zh && !para.verse) {
      var mz = para.t.match(/[^，。！？；：]+[，。！？；：]*[”’」』）]*/g) || [para.t];
      return mz
        .map(function (x) {
          return x.trim();
        })
        .filter(Boolean);
    }
    if (para.verse)
      return para.t.split('\n').filter(function (l) {
        return l.trim();
      });
    var m = para.t.match(/[^.!?]+(?:[.!?]+["'’”)\]]*|$)\s*/g) || [para.t];
    return m
      .map(function (x) {
        return x.trim();
      })
      .filter(Boolean);
  }
  function cwBtn(src, zh) {
    return (
      '<button class="btn ghost small" data-act="cwpickopen" data-v="' +
      esc(src) +
      '">✒️ ' +
      (zh ? '选句子 · Keep phrases for 抄写 or 听写' : 'Keep a passage for copywork or dictation') +
      '</button>'
    );
  }
  // A passage with no words can be left behind when it is removed on one tablet while another tablet still changes it
  // (for example "Do this one next"): syncing then keeps that one change and nothing else. Such leftovers are never shown.
  function cwOK(x) {
    return !!(x && typeof x.t === 'string' && x.t.trim() && x.t.trim() !== 'undefined');
  }
  function cwState(who) {
    S.cw = S.cw || {};
    var z = S.cw[who] || (S.cw[who] = {});
    z.b = z.b || {};
    z.log = z.log || {};
    return z;
  }
  function dcState(zh) {
    S.dc = S.dc || {};
    var nm = zh ? 'emmaZ' : 'emma',
      z = S.dc[nm] || (S.dc[nm] = {});
    z.b = z.b || {};
    z.st = z.st || {};
    z.log = z.log || {};
    z.sw = z.sw || {};
    z.opt = z.opt || {};
    return z;
  }
  function bankList(b, all) {
    return Object.keys(b)
      .filter(function (id) {
        return cwOK(b[id]);
      })
      .map(function (id) {
        return { id: id, t: b[id].t, s: b[id].s, a: b[id].a, done: b[id].done, o: b[id].o };
      })
      .filter(function (x) {
        return all || !x.done;
      })
      .sort(function (x, y) {
        return (x.o != null ? x.o : x.a) - (y.o != null ? y.o : y.a);
      });
  }
  function cwPickSheet(src) {
    var S0 = cwSource(src),
      sel = ui.cwSel && ui.cwSel.src === src ? ui.cwSel.sel : {};
    var picked = [];
    var body =
      '<p class="small muted" style="margin:0">' +
      (S0.zh
        ? '点你要的句子或短语。Tap the phrases or sentences you want; each one stops at a comma or full stop.'
        : 'Tap the sentences you want' + (S0.verse ? ' (or the lines of verse)' : '') + '.') +
      ' Choose a few that are beautifully written, or that you love.</p><div class="card"><div class="kicker">' +
      esc(S0.title) +
      '</div>' +
      (S0.zh || !S0.paras.length ? '' : '') +
      (!S0.paras.length ? '<p class="small muted">Loading…</p>' : '') +
      S0.paras
        .map(function (para, pi) {
          return (
            '<p class="cw-pp' +
            (para.verse ? ' verse' : '') +
            '">' +
            cwUnits(para)
              .map(function (u, ui2) {
                var k = pi + '.' + ui2,
                  on = !!sel[k];
                if (on) picked.push({ k: k, u: u, verse: para.verse, zh: para.zh, pi: pi });
                return (
                  '<span class="cw-u' +
                  (on ? ' on' : '') +
                  (para.zh ? ' zh' : '') +
                  '" data-act="cwsel" data-v="' +
                  k +
                  '">' +
                  esc(u) +
                  '</span>' +
                  (para.verse ? '<br>' : para.zh ? '' : ' ')
                );
              })
              .join('') +
            '</p>'
          );
        })
        .join('') +
      '</div>';
    var text = cwJoin(picked),
      words = text ? (S0.zh ? text.replace(/[^\u4e00-\u9fff]/g, '').length : text.split(/\s+/).length) : 0;
    body +=
      '<div class="card cw-sticky"><div class="kicker">' +
      (S0.zh ? '你选的 · ' + words + ' 个字' : 'Your passage · ' + words + ' words') +
      '</div>' +
      (text
        ? '<p class="cw-prev' + (S0.zh ? ' zh' : '') + '">' + esc(text) + '</p>'
        : '<p class="small muted" style="margin:0">Nothing chosen yet.</p>') +
      (text
        ? '<div class="btns">' +
          (S0.zh
            ? '<button class="btn small" data-act="cwadd" data-v="copy:emmaZ">' + NM.emma + ' 的抄写</button><button class="btn small" data-act="cwadd" data-v="copy:emilyZ">' + NM.emily + ' 的抄写</button><button class="btn small" data-act="cwadd" data-v="dict:emmaZ">' + NM.emma + ' 的听写</button>'
            : '<button class="btn small" data-act="cwadd" data-v="copy:emma">Add to ' + NM.emma + '’s copywork</button><button class="btn small" data-act="cwadd" data-v="copy:emily">Add to ' + NM.emily + '’s copywork</button><button class="btn small" data-act="cwadd" data-v="dict:emma">Add to ' + NM.emma + '’s dictation</button>') +
          '<button class="btn ghost small" data-act="cwclear">Clear</button></div>'
        : '') +
      '<p class="small muted" style="margin:6px 0 0">A copywork passage can be a sentence or two, or a verse. For dictation, a paragraph is about right.</p></div>';
    if (ui.cwBack)
      body +=
        '<div class="btns"><button class="btn ghost small" data-act="cwback">‹ Back to the reading</button></div>';
    return { title: 'Keep a passage', who: 'together', body: body };
  }
  function cwJoin(picked) {
    picked.sort(function (a, b) {
      var x = a.k.split('.'),
        y = b.k.split('.');
      return +x[0] - +y[0] || +x[1] - +y[1];
    });
    var out = '',
      lastP = null;
    picked = picked.filter(function (p) {
      return p.u && String(p.u).trim();
    });
    picked.forEach(function (p) {
      if (out) out += p.verse ? (p.pi !== lastP ? '\n\n' : '\n') : p.pi !== lastP ? '\n\n' : p.zh ? '' : ' ';
      out += p.u;
      lastP = p.pi;
    });
    return out;
  }
  function cwAddTo(dest) {
    if (!ui.cwSel) return;
    var S0 = cwSource(ui.cwSel.src),
      picked = [];
    Object.keys(ui.cwSel.sel).forEach(function (k) {
      var a = k.split('.'),
        para = S0.paras[+a[0]];
      if (para) picked.push({ k: k, u: cwUnits(para)[+a[1]], verse: para.verse, zh: para.zh, pi: +a[0] });
    });
    var text = cwJoin(picked);
    if (!text || !text.trim()) {
      toast('Choose a sentence first');
      return;
    }
    var d = dest.split(':'),
      zh = /Z$/.test(d[1]),
      z = d[0] === 'dict' ? dcState(zh) : cwState(d[1]),
      id = 'p' + Date.now();
    z.b[id] = { t: text, s: S0.title, a: Date.now() };
    save();
    ui.cwSel = null;
    toast(
      d[0] === 'dict'
        ? zh
          ? '加到 ' + NM.emma + ' 的听写了'
          : 'Added to ' + NM.emma + '’s dictation'
        : zh
          ? '加到 ' + NM[/^emma/.test(d[1]) ? 'emma' : 'emily'] + ' 的抄写了'
          : 'Added to ' + NM[d[1] === 'emma' ? 'emma' : 'emily'] + '’s copywork'
    );
    refreshSheet();
  }
  // 田字格: one box per character, with the dashed cross; punctuation gets its own box, as in a Chinese exercise book.
  // act: tapping a box sends act with its index; marks: {index: class}.
  function tzgHTML(text, act, marks, big) {
    var i = -1;
    return (
      '<div class="tzg' +
      (big ? ' big' : '') +
      '">' +
      Array.prototype.map
        .call(String(text), function (ch) {
          i++;
          if (ch === '\n') return '<span class="tzg-br"></span>';
          if (/\s/.test(ch)) return '';
          var hz = /[\u3400-\u9fff]/.test(ch),
            cls = (hz ? '' : ' p') + (marks && marks[i] ? ' ' + marks[i] : '');
          return (
            '<i class="tzg-c' +
            cls +
            '"' +
            (act && hz ? ' data-act="' + act + '" data-v="' + i + '"' : '') +
            '>' +
            esc(ch) +
            '</i>'
          );
        })
        .join('') +
      '</div>'
    );
  }
  // Watching a character's strokes inside copywork or dictation.
  function cwZiBox(c) {
    if (!c) return '';
    if (!HZ[c]) {
      hzLoad(c, function () {
        refreshSheet();
      });
      return '<p class="small muted">Loading ' + esc(c) + '…</p>';
    }
    return (
      '<div class="cw-zi">' +
      ziWriteHTML(c) +
      '<div class="btns" style="justify-content:center"><button class="btn ghost small" data-act="cwzi" data-v="">Close</button></div></div>'
    );
  }
  var CWZ_CHECKS = [
    ['strokes', '每一笔都写对了 · every stroke is right'],
    ['box', '字在格子中间，大小一样 · each character sits in the middle of its box, all the same size'],
    ['punct', '标点也写了 · the punctuation is there too'],
    ['neat', '写得工工整整 · neat and careful']
  ];
  // Words as tappable spans; punctuation stays outside the tap.
  function cwWords(text, act, marks) {
    // Words become tappable; everything else (spaces, punctuation, line breaks) is kept as it is.
    return String(text)
      .split(/([A-Za-z’'\-]+)/)
      .map(function (piece, i) {
        if (i % 2 === 0) return esc(piece).replace(/\n/g, '<br>');
        var k = piece.replace(/[’']/g, "'").toLowerCase(),
          cls = marks && marks[k] ? ' ' + marks[k] : '';
        return (
          '<span class="cw-w' + cls + '" data-act="' + act + '" data-v="' + esc(piece) + '">' + esc(piece) + '</span>'
        );
      })
      .join('');
  }
  function wordFocus(w, act) {
    if (!w) return '';
    return (
      '<div class="cw-focus"><div class="cw-fw">' +
      esc(w) +
      '</div><p class="small" style="margin:6px 0">Look at it until you can see it with your eyes shut. Then shut your eyes and see it.</p><div class="btns" style="justify-content:center"><button class="btn small" data-act="' +
      act +
      '">I can see it ✓</button></div></div>'
    );
  }
  var CW_CHECKS = [
    ['words', 'Is every word there, spelt just as it is in the book?'],
    ['marks', 'Are the capitals, commas and full stops all in their places?'],
    ['line', 'Do your letters sit on the line, tall letters tall and small letters small?'],
    ['space', 'Are the spaces between your words even?']
  ];
  function copySheet(who0, tickId) {
    var zh = ui.cwLang === 'zh',
      who = who0 + (zh ? 'Z' : '');
    var z = cwState(who),
      L = bankList(z.b),
      tab = ui.cwTab || 'today',
      name = NM[who0 === 'emma' ? 'emma' : 'emily'];
    var body =
      '<div class="seg" role="group" style="margin-bottom:8px">' +
      [
        ['en', 'English'],
        ['zh', '中文抄写']
      ]
        .map(function (t) {
          return (
            '<button data-act="cwlang" data-v="' +
            t[0] +
            '" aria-pressed="' +
            ((zh ? 'zh' : 'en') === t[0]) +
            '">' +
            t[1] +
            '</button>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="seg" role="group" style="margin-bottom:10px">' +
      [
        ['today', 'Today'],
        ['bank', 'Passages (' + L.length + ')'],
        ['past', 'My copywork']
      ]
        .map(function (t) {
          return (
            '<button data-act="cwtab" data-v="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + '</button>'
          );
        })
        .join('') +
      '</div>';
    if (tab === 'today' && zh) {
      var PZ = L[0];
      if (!PZ)
        body +=
          '<div class="card"><h3>还没有句子 · No passage yet</h3><p style="margin:0">打开一个中文故事、圣经、诗或背诵的内容，点 <b>✒️ 选句子</b>，选一两句你喜欢的。Open a Chinese story, the Chinese Bible, a poem or a recitation piece, tap <b>✒️ 选句子</b>, and choose a phrase or two you love.</p></div>';
      else {
        var drz =
          ui.cwDraft && ui.cwDraft.id === PZ.id && ui.cwDraft.who === who
            ? ui.cwDraft
            : (ui.cwDraft = { id: PZ.id, who: who, chk: {}, best: null, care: null });
        body +=
          '<div class="card"><div class="kicker">' +
          esc(PZ.s) +
          '</div>' +
          tzgHTML(PZ.t, 'cwzit', null, who0 === 'emily') +
          cwZiBox(ui.cwZi) +
          '</div>' +
          '<div class="card"><h3 style="margin-top:0">1. 看 · Look</h3><p style="margin:0">先读一遍。哪个字不会写，点一下，看它的笔顺。Read it aloud. Tap any character you are not sure how to write to watch its strokes.</p>' +
          '<h3>2. 写 · Write</h3><p style="margin:0">在田字格本子上，一格写一个字，标点也占一格。慢慢写，写得工整。In your 田字格 book: one character to a box, and each punctuation mark gets its own box too. Slowly and neatly.</p>' +
          '<h3>3. 对一对 · Check your own work</h3><p style="margin:0 0 8px">把本子放在旁边，一个字一个字地对。Put your book beside it and check it character by character.</p>' +
          CWZ_CHECKS.map(function (c) {
            var v = drz.chk[c[0]];
            return (
              '<div class="cw-chk"><span>' +
              esc(c[1]) +
              '</span><span class="seg"><button data-act="cwchk" data-v="' +
              c[0] +
              ':y" aria-pressed="' +
              (v === 'y') +
              '">Yes</button><button data-act="cwchk" data-v="' +
              c[0] +
              ':n" aria-pressed="' +
              (v === 'n') +
              '">Not yet</button></span></div>'
            );
          }).join('') +
          '<textarea id="cwnote" rows="2" style="width:100%;margin-top:8px;font:inherit;padding:8px;border-radius:10px;border:1px solid var(--line)" placeholder="我写得好的地方，下次要注意的地方 · What I did well, and what I will do better">' +
          esc(drz.note || '') +
          '</textarea>' +
          '<div class="btns" style="margin-top:8px;align-items:center"><label class="btn ghost small" style="cursor:pointer">📷 Photo of my page<input type="file" id="cwphoto" accept="image/*" capture="environment" style="display:none"></label>' +
          (ui.cwPhotoUrl ? '<img src="' + ui.cwPhotoUrl + '" alt="Photo of the page" class="cw-thumb">' : '') +
          '</div>' +
          '<div class="btns" style="margin-top:10px"><button class="btn small" data-act="cwsave" data-v="' +
          who +
          ':done">Save · 抄完了</button><button class="btn ghost small" data-act="cwsave" data-v="' +
          who +
          ':more">Save · 明天接着抄</button></div></div>';
      }
    } else if (tab === 'today') {
      var P = L[0];
      if (!P)
        body +=
          '<div class="card"><h3>No passage yet</h3><p style="margin:0">Open one of your readings (a fable, a tale, a poem, a chapter) and tap <b>✒️ Keep a passage</b> under it. Choose a sentence or two that you love.</p></div>';
      else {
        var dr =
          ui.cwDraft && ui.cwDraft.id === P.id && ui.cwDraft.who === who
            ? ui.cwDraft
            : (ui.cwDraft = { id: P.id, who: who, chk: {}, best: null, care: null });
        var marks = {};
        if (dr.best) marks[dr.best.toLowerCase()] = 'best';
        if (dr.care) marks[dr.care.toLowerCase()] = 'care';
        body +=
          '<div class="card"><div class="kicker">' +
          esc(P.s) +
          '</div><div class="cw-big' +
          (who === 'emily' ? ' big2' : '') +
          '">' +
          cwWords(P.t, 'cwword', marks) +
          '</div>' +
          wordFocus(ui.cwFocus, 'cwfocusoff') +
          '</div>' +
          '<div class="card"><h3 style="margin-top:0">1. Look</h3><p style="margin:0">Read it through. Tap any word you are not sure how to write; it shows by itself. Look at it, shut your eyes and see it.</p>' +
          '<h3>2. Write</h3><p style="margin:0">Copy it slowly and beautifully, every capital and comma just as it is. About ten minutes is plenty; if it is long, finish it tomorrow.</p>' +
          '<h3>3. Look at your own work</h3><p style="margin:0 0 8px">Put your page beside the passage and look at it word by word.</p>' +
          CW_CHECKS.map(function (c) {
            var v = dr.chk[c[0]];
            return (
              '<div class="cw-chk"><span>' +
              esc(c[1]) +
              '</span><span class="seg"><button data-act="cwchk" data-v="' +
              c[0] +
              ':y" aria-pressed="' +
              (v === 'y') +
              '">Yes</button><button data-act="cwchk" data-v="' +
              c[0] +
              ':n" aria-pressed="' +
              (v === 'n') +
              '">Not yet</button></span></div>'
            );
          }).join('') +
          '<div class="btns" style="margin-top:10px"><button class="btn ' +
          (ui.cwMode === 'best' ? '' : 'ghost ') +
          'small" data-act="cwmode" data-v="best">⭐ Tap the word you wrote best</button><button class="btn ' +
          (ui.cwMode === 'care' ? '' : 'ghost ') +
          'small" data-act="cwmode" data-v="care">🔁 Tap a word to take more care with</button></div>' +
          (dr.best || dr.care
            ? '<p class="small" style="margin:6px 0 0">' +
              (dr.best
                ? '⭐ Best: <b>' + esc(dr.best) + '</b> <button class="btn ghost small" data-act="cwunmark" data-v="best" aria-label="Take off the best mark">✕</button>'
                : '') +
              (dr.best && dr.care ? ' · ' : '') +
              (dr.care
                ? '🔁 More care next time: <b>' + esc(dr.care) + '</b> <button class="btn ghost small" data-act="cwunmark" data-v="care" aria-label="Take off the more care mark">✕</button>'
                : '') +
              '<br><span class="muted">Tapped the wrong word? Tap ✕, or choose again.</span>' +
              '</p>'
            : '') +
          '<textarea id="cwnote" rows="2" style="width:100%;margin-top:8px;font:inherit;padding:8px;border-radius:10px;border:1px solid var(--line)" placeholder="What I did well, and what I will do better (you can use the 🎤 on the keyboard)">' +
          esc(dr.note || '') +
          '</textarea>' +
          '<div class="btns" style="margin-top:8px;align-items:center"><label class="btn ghost small" style="cursor:pointer">📷 Photo of my page<input type="file" id="cwphoto" accept="image/*" capture="environment" style="display:none"></label>' +
          (ui.cwPhotoUrl ? '<img src="' + ui.cwPhotoUrl + '" alt="Photo of the page" class="cw-thumb">' : '') +
          '</div>' +
          '<div class="btns" style="margin-top:10px"><button class="btn small" data-act="cwsave" data-v="' +
          who +
          ':done">Save · I finished this passage</button><button class="btn ghost small" data-act="cwsave" data-v="' +
          who +
          ':more">Save · I’ll finish it tomorrow</button></div></div>';
      }
    } else if (tab === 'bank') {
      body +=
        '<p class="small muted" style="margin:0 0 8px">The first passage is today’s. Add passages with <b>✒️ Keep a passage</b> under any reading.</p>' +
        (L.length
          ? '<ul class="list">' +
            L.map(function (x, i) {
              return (
                '<li style="display:block"><div class="small muted">' +
                esc(x.s) +
                '</div><p style="margin:4px 0;white-space:pre-line' +
                (zh ? ';font-family:var(--f-zh);font-size:20px' : '') +
                '">' +
                esc(x.t) +
                '</p><div class="btns">' +
                (i
                  ? '<button class="btn ghost small" data-act="cwfirst" data-v="' +
                    who +
                    ':' +
                    x.id +
                    '">Do this one next</button>'
                  : '<span class="small">Today’s</span>') +
                '<button class="btn ghost small" data-act="cwrm" data-v="' +
                who +
                ':' +
                x.id +
                '">' +
                (ui.cwRm === x.id ? 'Tap again to remove' : 'Remove') +
                '</button></div></li>'
              );
            }).join('') +
            '</ul>'
          : '<p class="empty">No passages waiting.</p>');
    } else {
      var keys = Object.keys(z.log).sort().reverse();
      body += keys.length
        ? '<ul class="list">' +
          keys
            .map(function (k) {
              var e = z.log[k],
                P2 = z.b[e.id] || {},
                ok = (zh ? CWZ_CHECKS : CW_CHECKS).filter(function (c) {
                  return e.chk && e.chk[c[0]] === 'y';
                }).length;
              return (
                '<li style="display:block"><div class="nav"><span class="small"><b>' +
                esc(fmtDate(e.d)) +
                '</b> · ' +
                (e.fin ? 'finished the passage' : 'part of the passage') +
                ' · ' +
                ok +
                ' of 4 checks “yes”</span></div><p class="small" style="margin:4px 0;white-space:pre-line">' +
                esc((P2.t || '').slice(0, 140)) +
                ((P2.t || '').length > 140 ? '…' : '') +
                '</p>' +
                (e.best || e.care
                  ? '<p class="small" style="margin:0">' +
                    (e.best ? '⭐ ' + esc(e.best) : '') +
                    (e.best && e.care ? ' · ' : '') +
                    (e.care ? '🔁 ' + esc(e.care) : '') +
                    '</p><div class="btns" style="margin-top:4px">' +
                    [
                      ['swap', e.best && e.care ? 'Swap ⭐ and 🔁' : e.care ? '🔁 was really my best ⭐' : '⭐ really needs more care 🔁'],
                      ['best', e.best ? 'Take off ⭐' : ''],
                      ['care', e.care ? 'Take off 🔁' : '']
                    ]
                      .filter(function (f) {
                        return f[1];
                      })
                      .map(function (f) {
                        var fv = who + ':' + k + ':' + f[0];
                        return (
                          '<button class="btn ghost small" data-act="cwfix" data-v="' + fv + '">' +
                          (ui.cwFix === fv ? 'Tap again to change' : f[1]) +
                          '</button>'
                        );
                      })
                      .join('') +
                    '</div>'
                  : '') +
                (e.note ? '<p class="small" style="margin:4px 0 0;font-style:italic">' + esc(e.note) + '</p>' : '') +
                (e.ph ? cwPhoto(who, k, e.ph) : '') +
                '</li>'
              );
            })
            .join('') +
          '</ul>'
        : '<p class="empty">Nothing yet.</p>';
    }
    if (tickId) body += '<div class="btns">' + (zh ? tickButton(tickId, '抄写 done', '我抄写完了 · I did my 抄写') : tickButton(tickId, 'Copywork done', 'I did my copywork')) + '</div>';
    body += '<p class="small muted">“Slow and beautiful work.” Charlotte Mason, Home Education, p. 238.</p>';
    return { title: (zh ? '中文抄写 · ' : 'Copywork · ') + name, who: who0, body: body };
  }
  var cwPhUrl = {};
  function cwPhoto(who, k, ent) {
    var key = 'cwph_' + who + '_' + k;
    if (cwPhUrl[key] === undefined) {
      cwPhUrl[key] = null;
      blobLocal(key, ent).then(function (b) {
        cwPhUrl[key] = b ? URL.createObjectURL(b) : false;
        if (b) refreshSheet();
      });
    }
    return cwPhUrl[key]
      ? '<img src="' + cwPhUrl[key] + '" alt="Photo of the page" class="cw-thumb" data-act="zoompic">'
      : cwPhUrl[key] === false
        ? '<p class="small muted" style="margin:4px 0 0">The photo is on another iPad.</p>'
        : '';
  }
  // Shrink a photo so it is quick to keep and to send.
  function shrinkPhoto(file) {
    return new Promise(function (res) {
      var img = new Image(),
        u = URL.createObjectURL(file);
      img.onload = function () {
        var s = Math.min(1, 1400 / Math.max(img.width, img.height)),
          c = document.createElement('canvas');
        c.width = Math.round(img.width * s);
        c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        c.toBlob(
          function (b) {
            res(b || file);
          },
          'image/jpeg',
          0.75
        );
      };
      img.onerror = function () {
        res(file);
      };
      img.src = u;
    });
  }
  function cwSave(who, fin, tickId) {
    var z = cwState(who),
      dr = ui.cwDraft;
    if (!dr) return;
    var nt = document.getElementById('cwnote');
    if (nt) dr.note = nt.value.trim();
    var k = String(Date.now()),
      e = { id: dr.id, d: today(), chk: dr.chk, fin: fin ? 1 : 0 };
    if (dr.best) e.best = dr.best;
    if (dr.care) e.care = dr.care;
    if (dr.note) e.note = dr.note;
    var after = function () {
      z.log[k] = e;
      if (fin && z.b[dr.id]) z.b[dr.id].done = Date.now();
      if (tickId && !doneToday(tickId)) addToday(tickId);
      save();
      ui.cwDraft = null;
      ui.cwMode = null;
      ui.cwFocus = null;
      if (ui.cwPhotoUrl) {
        URL.revokeObjectURL(ui.cwPhotoUrl);
        ui.cwPhotoUrl = null;
      }
      toast(fin ? 'Saved. Well done!' : 'Saved. Carry on tomorrow');
      refreshSheet(true);
    };
    if (ui.cwPhotoBlob) {
      var key = 'cwph_' + who + '_' + k,
        bl = ui.cwPhotoBlob;
      ui.cwPhotoBlob = null;
      e.ph = { t: Date.now() };
      vput(key, bl).then(function () {
        after();
        blobQueue(key, ['cw', who, 'log', k, 'ph']);
      }, after);
    } else after();
  }

  // ---------- prepared dictation (the older girl) ----------
  // Home Education, Part V: the child studies the passage until she can see the words she is unsure of with her eyes shut;
  // then it is given clause by clause; a word written wrongly is studied and written again correctly.
  function dcClauses(text) {
    var raw = text.replace(/\s+/g, ' ').match(/[^,;:.!?]+(?:[,;:.!?]+["'’”)\]]*|$)/g) || [text],
      out = [];
    raw.forEach(function (c) {
      c = c.trim();
      if (!c) return;
      var w = c.split(' ');
      if (w.length > 12) {
        var mid = Math.floor(w.length / 2),
          best = -1;
        for (var d = 0; d < mid; d++) {
          [mid - d, mid + d].forEach(function (i) {
            if (
              best < 0 &&
              i > 2 &&
              i < w.length - 2 &&
              /^(and|but|that|which|who|when|where|while|for|as|because)$/i.test(w[i])
            )
              best = i;
          });
        }
        if (best > 0) {
          out.push(w.slice(0, best).join(' '));
          c = w.slice(best).join(' ');
        }
      }
      if (out.length && out[out.length - 1].split(' ').length < 3 && !/[.!?]["'’”]*$/.test(out[out.length - 1]))
        out[out.length - 1] += ' ' + c;
      else out.push(c);
    });
    return out;
  }
  function enSay(t, done) {
    try {
      var ss = window.speechSynthesis;
      ss.cancel();
      var u = new SpeechSynthesisUtterance(t);
      u.lang = /^en/i.test(navigator.language || '') ? navigator.language : 'en-GB';
      u.rate = 0.85;
      var ev = window.SDsayVoice && window.SDsayVoice(false);
      if (ev) {
        u.voice = ev;
        u.lang = ev.lang;
      }
      enSay.u = u;
      if (done) u.onend = done;
      ss.speak(u);
    } catch (e) {
      if (done) done();
    }
  }
  function dictSheet(tickId) {
    var z = dcState(),
      L = bankList(z.b),
      P = L[0],
      tab = ui.dcTab;
    var st = P ? z.st[P.id] || (z.st[P.id] = {}) : null;
    if (!tab) tab = !P ? 'bank' : st.ready ? 'dict' : 'prep';
    var body =
      '<div class="seg" role="group" style="margin-bottom:10px">' +
      [
        ['prep', '1 · Prepare'],
        ['dict', '2 · Dictation'],
        ['check', '3 · Check'],
        ['bank', 'Passages (' + L.length + ')'],
        ['past', 'Past']
      ]
        .map(function (t) {
          return (
            '<button data-act="dctab" data-v="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + '</button>'
          );
        })
        .join('') +
      '</div>';
    var noP =
      '<div class="card"><h3>No passage yet</h3><p style="margin:0">Open a reading and tap <b>✒️ Keep a passage</b> under it. Choose a paragraph and add it to ' + NM.emma + '’s dictation.</p></div>';
    if (tab === 'prep') {
      if (!P) body += noP;
      else {
        var sw = st.w || {},
          keep = {};
        // Words missed in earlier dictations are marked to watch.
        (P.t.match(/[A-Za-z’'\-]+/g) || []).forEach(function (w) {
          var k = w.replace(/[’']/g, "'").toLowerCase();
          if (z.sw[k] && z.sw[k].m && !z.sw[k].ok) keep[k] = 'watch';
        });
        Object.keys(sw).forEach(function (k) {
          keep[k] = sw[k] === 2 ? 'known' : 'study';
        });
        var studyN = Object.keys(sw).filter(function (k) {
            return sw[k] !== 2;
          }).length,
          knownN = Object.keys(sw).length - studyN;
        body +=
          '<div class="card"><div class="kicker">' +
          esc(P.s) +
          '</div><div class="cw-big">' +
          cwWords(P.t, 'dcword', keep) +
          '</div>' +
          (ui.dcStudy ? dcStudyHTML(ui.dcStudy) : '') +
          '</div>' +
          '<div class="card"><p style="margin:0">Read the passage carefully. <b>Tap every word you are not sure you can spell.</b> Then study each one: look at it until you can see it with your eyes shut. Notice the capitals and the stops too.</p>' +
          (Object.keys(keep).some(function (k) {
            return keep[k] === 'watch';
          })
            ? '<p class="small" style="margin:6px 0 0"><span class="cw-w watch">underlined</span> words were hard in an earlier dictation.</p>'
            : '') +
          '<p class="small muted" style="margin:6px 0 0">' +
          studyN +
          ' to study · ' +
          knownN +
          ' learnt</p>' +
          '<div class="btns" style="margin-top:8px"><button class="btn small" data-act="dcready">' +
          (st.ready ? '✓ Ready since ' + esc(fmtDate(st.ready)) : 'I’m ready for dictation') +
          '</button></div></div>';
      }
    } else if (tab === 'dict') {
      if (!P) body += noP;
      else {
        var cl = dcClauses(P.t),
          run = ui.dcRun && ui.dcRun.id === P.id ? ui.dcRun : null,
          by = (run && run.by) || ui.dcBy || 'mum',
          rep = z.opt.rep || 'any';
        if (!run) {
          body +=
            '<div class="card"><h3 style="margin-top:0">Who reads it?</h3><div class="seg"><button data-act="dcby" data-v="mum" aria-pressed="' +
            (by === 'mum') +
            '">Mum reads</button><button data-act="dcby" data-v="ipad" aria-pressed="' +
            (by === 'ipad') +
            '">The iPad reads</button></div>' +
            '<p class="small" style="margin:8px 0 0">' +
            (by === 'mum'
              ? 'Mum holds the iPad so only she can see it, and reads each part when ' + NM.emma + ' is ready. Say the words; don’t say the commas and stops: ' + NM.emma + ' puts those in herself.'
              : 'The words stay hidden. The iPad says one part at a time; tap <b>Ready</b> when you have written it.') +
            '</p>' +
            '<p class="small muted" style="margin:6px 0 0">' +
            cl.length +
            ' parts.' +
            (st.ready ? '' : ' ' + NM.emma + ' hasn’t marked the passage as prepared yet.') +
            '</p>' +
            '<div class="btns" style="margin-top:8px"><button class="btn" data-act="dcstart" data-v="' +
            by +
            '">Begin</button></div></div>';
        } else {
          var i = run.i,
            last = i >= cl.length - 1;
          body +=
            '<div class="card dc-run"><div class="kicker">Part ' +
            (i + 1) +
            ' of ' +
            cl.length +
            '</div>' +
            (run.by === 'mum'
              ? '<p class="small muted" style="margin:0 0 6px">For Mum’s eyes only</p><div class="cw-big">' +
                esc(cl[i]) +
                '</div>'
              : '<div class="dc-hid">🔈</div>' +
                (rep === 'none'
                  ? ''
                  : '<div class="btns" style="justify-content:center"><button class="btn ghost" data-act="dcagain"' +
                    (rep === 'once' && run.r[i] >= 1 ? ' disabled' : '') +
                    '>🔁 Say it again</button></div>')) +
            '<div class="btns" style="justify-content:center;margin-top:10px">' +
            (last
              ? '<button class="btn" data-act="dcfin">Finished · now check it ›</button>'
              : '<button class="btn" data-act="dcnext">' +
                (run.by === 'mum' ? 'Next part ›' : 'Ready · next part ›') +
                '</button>') +
            '</div>' +
            '<div class="btns" style="justify-content:center"><button class="btn ghost small" data-act="dcstop">Stop</button></div></div>';
        }
        body +=
          '<details class="card"><summary style="cursor:pointer;font-weight:700">For Mum: saying it again</summary><p class="small" style="margin:6px 0">Mason gave each part “repeated once”, instead of the usual three or four times with questions, so that the child listens with full attention the first time. Choose what suits ' + NM.emma + '; the app notes how often each part was asked for again.</p><div class="seg">' +
          [
            ['any', 'As often as needed'],
            ['once', 'Once'],
            ['none', 'Not at all']
          ]
            .map(function (o) {
              return (
                '<button data-act="dcrep" data-v="' +
                o[0] +
                '" aria-pressed="' +
                (rep === o[0]) +
                '">' +
                o[1] +
                '</button>'
              );
            })
            .join('') +
          '</div></details>';
      }
    } else if (tab === 'check') {
      if (!P) body += noP;
      else {
        var miss = ui.dcMiss && ui.dcMiss.id === P.id ? ui.dcMiss : (ui.dcMiss = { id: P.id, w: {} });
        var mk = {};
        Object.keys(miss.w).forEach(function (k) {
          mk[k] = 'miss';
        });
        body +=
          '<div class="card"><p style="margin:0 0 8px">Put your page beside the passage and check it word by word. <b>Tap each word you wrote wrongly.</b></p><div class="cw-big">' +
          cwWords(P.t, 'dcmiss', mk) +
          '</div></div>';
        var mw = Object.keys(miss.w);
        if (ui.dcLearn)
          body +=
            '<div class="card"><h3 style="margin-top:0">Learn the words you missed</h3>' +
            mw
              .map(function (k) {
                return (
                  '<div class="dc-learn"><span class="cw-fw" style="font-size:30px">' +
                  esc(miss.w[k]) +
                  '</span><span class="small">Look at it, shut your eyes and see it, then write it correctly on your page.</span></div>'
                );
              })
              .join('') +
            '<div class="btns"><button class="btn" data-act="dcsave">I’ve written them correctly · save</button></div></div>';
        else
          body +=
            '<div class="btns"><button class="btn" data-act="' +
            (mw.length ? 'dclearn' : 'dcsave') +
            '">' +
            (mw.length ? 'Done checking · ' + mw.length + ' to learn ›' : 'Every word right · save') +
            '</button></div>';
      }
    } else if (tab === 'bank') {
      body +=
        '<p class="small muted" style="margin:0 0 8px">The first passage is the one being prepared. Add passages with <b>✒️ Keep a passage</b> under any reading.</p>' +
        (L.length
          ? '<ul class="list">' +
            L.map(function (x, i) {
              return (
                '<li style="display:block"><div class="small muted">' +
                esc(x.s) +
                ' · ' +
                x.t.split(/\s+/).length +
                ' words</div><p style="margin:4px 0;white-space:pre-line">' +
                esc(x.t) +
                '</p><div class="btns">' +
                (i
                  ? '<button class="btn ghost small" data-act="dcfirst" data-v="' + x.id + '">Do this one next</button>'
                  : '<span class="small">Now</span>') +
                '<button class="btn ghost small" data-act="dcrm" data-v="' +
                x.id +
                '">' +
                (ui.cwRm === x.id ? 'Tap again to remove' : 'Remove') +
                '</button></div></li>'
              );
            }).join('') +
            '</ul>'
          : '<p class="empty">No passages waiting.</p>');
    } else {
      var keys = Object.keys(z.log).sort().reverse(),
        hard = Object.keys(z.sw)
          .filter(function (k) {
            return z.sw[k].m;
          })
          .sort(function (a, b) {
            return z.sw[b].m - z.sw[a].m;
          });
      body +=
        (hard.length
          ? '<div class="card"><div class="kicker">Words to keep an eye on</div><p style="margin:4px 0 0">' +
            hard
              .map(function (k) {
                return (
                  '<span class="dc-chip">' + esc(z.sw[k].w || k) + (z.sw[k].m > 1 ? ' ×' + z.sw[k].m : '') + '</span>'
                );
              })
              .join(' ') +
            '</p></div>'
          : '') +
        (keys.length
          ? '<ul class="list">' +
            keys
              .map(function (k) {
                var e = z.log[k],
                  P2 = z.b[e.id] || {};
                return (
                  '<li style="display:block"><span class="small"><b>' +
                  esc(fmtDate(e.d)) +
                  '</b> · ' +
                  (e.by === 'ipad' ? 'read by the iPad' : 'read by Mum') +
                  ' · ' +
                  (e.miss && e.miss.length ? e.miss.length + ' wrong: ' + esc(e.miss.join(', ')) : 'every word right') +
                  (e.rep ? ' · asked again ' + e.rep + '×' : '') +
                  '</span><p class="small muted" style="margin:4px 0 0">' +
                  esc((P2.t || '').slice(0, 120)) +
                  '…</p></li>'
                );
              })
              .join('') +
            '</ul>'
          : '<p class="empty">No dictations yet.</p>');
    }
    if (tickId) body += '<div class="btns">' + tickButton(tickId, 'Done', 'I did it') + '</div>';
    body += '<p class="small muted">Charlotte Mason, Home Education, Part V, “Spelling and Dictation”.</p>';
    return { title: 'Dictation · ' + NM.emma, who: 'emma', body: body };
  }
  function dcStudyHTML(w) {
    var hid = ui.dcHide;
    return (
      '<div class="cw-focus"><div class="cw-fw">' +
      (hid ? '<span class="muted">· · ·</span>' : esc(w)) +
      '</div><p class="small" style="margin:6px 0">' +
      (hid
        ? 'Shut your eyes and see the word. Spell it in your head.'
        : 'Look at it until you can see it with your eyes shut.') +
      '</p><div class="btns" style="justify-content:center">' +
      (hid
        ? '<button class="btn ghost small" data-act="dcshow">Show me again</button><button class="btn small" data-act="dcknow">I know it ✓</button>'
        : '<button class="btn small" data-act="dchide">I can see it · hide it</button>') +
      '<button class="btn ghost small" data-act="dcunstudy">Not a hard word</button></div></div>'
    );
  }
  function dcSay() {
    var z = dcState(),
      P = bankList(z.b)[0],
      r = ui.dcRun;
    if (!P || !r || r.by !== 'ipad') return;
    enSay(dcClauses(P.t)[r.i]);
  }
  function cwAct(act, v, el, tickId) {
    var z, P, k, a;
    switch (act) {
      case 'cwpickopen':
        ui.cwBack = ui.sheet ? { name: ui.sheet, arg: ui.sheetArg } : null;
        ui.cwSel = { src: v, sel: {} };
        openSheet('cwpick:' + v);
        var sb = document.querySelector('.sheet-body');
        if (sb) sb.scrollTop = 0;
        break;
      case 'cwsel':
        if (!ui.cwSel) ui.cwSel = { src: ui.sheet.slice(7), sel: {} };
        if (ui.cwSel.sel[v]) delete ui.cwSel.sel[v];
        else ui.cwSel.sel[v] = 1;
        refreshSheet();
        break;
      case 'cwclear':
        if (ui.cwSel) ui.cwSel.sel = {};
        refreshSheet();
        break;
      case 'cwadd':
        cwAddTo(v);
        break;
      case 'cwback':
        if (ui.cwBack) {
          var bk = ui.cwBack;
          ui.cwBack = null;
          openSheet(bk.name, bk.arg);
        }
        break;
      case 'cwtab':
        ui.cwTab = v;
        refreshSheet(true);
        break;
      case 'cwlang':
        ui.cwLang = v;
        ui.cwDraft = null;
        ui.cwZi = null;
        refreshSheet(true);
        break;
      case 'cwzit':
        (function () {
          var t = el && el.textContent;
          ui.cwZi = ui.cwZi === t ? null : t;
          refreshSheet();
        })();
        break;
      case 'cwzi':
        ui.cwZi = v || null;
        hzStop();
        refreshSheet();
        break;
      case 'cwword':
        if (ui.cwMode && ui.cwDraft) {
          // Tapping the word that already has this mark takes it off; one word can't be both best and needing care.
          var cwOther = ui.cwMode === 'best' ? 'care' : 'best',
            cwSame = function (x) {
              return x && x.replace(/[’']/g, "'").toLowerCase() === v.replace(/[’']/g, "'").toLowerCase();
            };
          if (cwSame(ui.cwDraft[ui.cwMode])) ui.cwDraft[ui.cwMode] = null;
          else {
            ui.cwDraft[ui.cwMode] = v;
            if (cwSame(ui.cwDraft[cwOther])) ui.cwDraft[cwOther] = null;
          }
          ui.cwMode = null;
        } else ui.cwFocus = v;
        refreshSheet();
        break;
      case 'cwunmark': // take a mark off before saving
        if (ui.cwDraft) ui.cwDraft[v] = null;
        refreshSheet();
        break;
      case 'cwfix': // change the marks on copywork already saved: who:entry:what
        a = v.split(':');
        z = cwState(a[0]);
        var fe = z.log[a[1]];
        if (!fe) break;
        if (ui.cwFix !== v) {
          ui.cwFix = v;
          refreshSheet();
          break;
        }
        ui.cwFix = null;
        if (a[2] === 'best') delete fe.best;
        else if (a[2] === 'care') delete fe.care;
        else if (a[2] === 'swap') {
          var fb = fe.best;
          if (fe.care) fe.best = fe.care;
          else delete fe.best;
          if (fb) fe.care = fb;
          else delete fe.care;
        }
        save();
        refreshSheet();
        break;
      case 'cwfocusoff':
        ui.cwFocus = null;
        refreshSheet();
        break;
      case 'cwchk':
        a = v.split(':');
        if (ui.cwDraft) {
          ui.cwDraft.chk[a[0]] = ui.cwDraft.chk[a[0]] === a[1] ? null : a[1];
        }
        refreshSheet();
        break;
      case 'cwmode':
        ui.cwMode = ui.cwMode === v ? null : v;
        refreshSheet();
        break;
      case 'cwsave':
        a = v.split(':');
        cwSave(a[0], a[1] === 'done', tickId);
        break;
      case 'cwfirst':
        a = v.split(':');
        z = cwState(a[0]);
        k = bankList(z.b)[0];
        if (cwOK(z.b[a[1]])) z.b[a[1]].o = (k ? (k.o != null ? k.o : k.a) : Date.now()) - 1;
        save();
        refreshSheet();
        break;
      case 'cwrm':
        a = v.split(':');
        if (ui.cwRm !== a[1]) {
          ui.cwRm = a[1];
          refreshSheet();
          break;
        }
        ui.cwRm = null;
        z = cwState(a[0]);
        delete z.b[a[1]];
        save();
        refreshSheet();
        break;
      case 'dctab':
        ui.dcTab = v;
        ui.dcStudy = null;
        refreshSheet(true);
        break;
      case 'dcword':
        z = dcState();
        P = bankList(z.b)[0];
        if (!P) break;
        var st = z.st[P.id] || (z.st[P.id] = {});
        st.w = st.w || {};
        k = v.replace(/[’']/g, "'").toLowerCase();
        if (!st.w[k]) st.w[k] = 1;
        save();
        ui.dcStudy = v;
        ui.dcHide = false;
        refreshSheet();
        break;
      case 'dchide':
        ui.dcHide = true;
        refreshSheet();
        break;
      case 'dcshow':
        ui.dcHide = false;
        refreshSheet();
        break;
      case 'dcknow':
      case 'dcunstudy':
        z = dcState();
        P = bankList(z.b)[0];
        if (P && ui.dcStudy) {
          var st2 = z.st[P.id] || (z.st[P.id] = {});
          st2.w = st2.w || {};
          k = ui.dcStudy.replace(/[’']/g, "'").toLowerCase();
          if (act === 'dcknow') st2.w[k] = 2;
          else delete st2.w[k];
          save();
        }
        ui.dcStudy = null;
        ui.dcHide = false;
        refreshSheet();
        break;
      case 'dcready':
        z = dcState();
        P = bankList(z.b)[0];
        if (P) {
          (z.st[P.id] || (z.st[P.id] = {})).ready = today();
          save();
          ui.dcTab = 'dict';
        }
        refreshSheet(true);
        break;
      case 'dcby':
        ui.dcBy = v;
        refreshSheet();
        break;
      case 'dcstart':
        z = dcState();
        P = bankList(z.b)[0];
        if (!P) break;
        ui.dcRun = { id: P.id, by: v, i: 0, r: {} };
        refreshSheet();
        dcSay();
        break;
      case 'dcnext':
        if (ui.dcRun) {
          ui.dcRun.i++;
          refreshSheet();
          dcSay();
        }
        break;
      case 'dcagain':
        if (ui.dcRun) {
          ui.dcRun.r[ui.dcRun.i] = (ui.dcRun.r[ui.dcRun.i] || 0) + 1;
          refreshSheet();
          dcSay();
        }
        break;
      case 'dcstop':
        ui.dcRun = null;
        try {
          speechSynthesis.cancel();
        } catch (e) {}
        refreshSheet();
        break;
      case 'dcfin':
        ui.dcDone = ui.dcRun;
        ui.dcRun = null;
        ui.dcTab = 'check';
        refreshSheet(true);
        break;
      case 'dcrep':
        z = dcState();
        z.opt.rep = v;
        save();
        refreshSheet();
        break;
      case 'dcmiss':
        z = dcState();
        P = bankList(z.b)[0];
        if (!P) break;
        if (!ui.dcMiss || ui.dcMiss.id !== P.id) ui.dcMiss = { id: P.id, w: {} };
        k = v.replace(/[’']/g, "'").toLowerCase();
        if (ui.dcMiss.w[k]) delete ui.dcMiss.w[k];
        else ui.dcMiss.w[k] = v;
        ui.dcLearn = false;
        refreshSheet();
        break;
      case 'dclearn':
        ui.dcLearn = true;
        refreshSheet();
        break;
      case 'dcsave':
        z = dcState();
        P = bankList(z.b)[0];
        if (!P) break;
        var mw = ui.dcMiss && ui.dcMiss.id === P.id ? ui.dcMiss.w : {},
          run = ui.dcDone && ui.dcDone.id === P.id ? ui.dcDone : null,
          rep = 0;
        if (run)
          Object.keys(run.r).forEach(function (i) {
            rep += run.r[i];
          });
        var e = {
          id: P.id,
          d: today(),
          by: run ? run.by : ui.dcBy || 'mum',
          miss: Object.keys(mw).map(function (x) {
            return mw[x];
          })
        };
        if (rep) e.rep = rep;
        z.log[String(Date.now())] = e;
        Object.keys(mw).forEach(function (x) {
          var s2 = z.sw[x] || (z.sw[x] = { m: 0 });
          s2.m++;
          s2.w = mw[x];
          s2.d = today();
        });
        z.b[P.id].done = Date.now();
        if (tickId && !doneToday(tickId)) addToday(tickId);
        save();
        ui.dcMiss = null;
        ui.dcLearn = false;
        ui.dcDone = null;
        ui.dcTab = null;
        toast('Dictation saved');
        refreshSheet(true);
        break;
      case 'dcfirst':
        z = dcState();
        k = bankList(z.b)[0];
        if (cwOK(z.b[v])) z.b[v].o = (k ? (k.o != null ? k.o : k.a) : Date.now()) - 1;
        save();
        refreshSheet();
        break;
      case 'dcrm':
        if (ui.cwRm !== v) {
          ui.cwRm = v;
          refreshSheet();
          break;
        }
        ui.cwRm = null;
        z = dcState();
        delete z.b[v];
        save();
        refreshSheet();
        break;
    }
  }

  // Jom Cakap Melayu runs in its own page inside the app; it keeps its progress here, so it syncs with the rest.
  window.SDms = {
    get: function () {
      return S.ms ? JSON.stringify(S.ms) : null;
    },
    set: function (json) {
      try {
        S.ms = JSON.parse(json);
        save();
      } catch (e) {}
    }
  };
  // ---------- narration: record it, and keep a written copy (typed, or spoken through the keyboard's 🎤) ----------
  function narrLabel(id) {
    var found = '';
    var scan = function (it) {
      if (it && it.id === id) found = it.label;
    };
    ['emma', 'emily', 'together'].forEach(function (w) {
      var L = C.lists[w];
      if (L)
        L.sections.forEach(function (sec) {
          (sec.items || []).forEach(scan);
        });
    });
    Object.keys(C.loops || {}).forEach(function (k) {
      (C.loops[k].items || []).forEach(scan);
    });
    return found;
  }
  function narrSheet(id, label) {
    var T = (S.narrT && S.narrT[id]) || {},
      keys = Object.keys(T).sort().reverse();
    var body =
      '<p class="small muted" style="margin:0">Tell back all you can, in your own words.</p><p class="small muted" style="margin:4px 0 0">“Narrating is an art, like poetry-making or painting.” Charlotte Mason, Home Education, p. 231.</p>' +
      '<div class="card"><div class="kicker">🎙 Record your narration</div>' +
      recBox('narr:' + id, 'Record your narration') +
      '</div>' +
      '<div class="card"><div class="kicker">✍️ Written copy</div><p class="small muted" style="margin:0 0 6px">Tap the box, then 🎤 on the keyboard, and say it. Or type it.</p>' +
      '<textarea id="narrtxt" data-id="' +
      esc(id) +
      '" rows="7" style="width:100%;font:inherit;font-size:17px;padding:10px;border-radius:10px;border:1px solid var(--line,#ccc)" placeholder="Your narration…">' +
      esc(ui.narrDraft && ui.narrDraft.id === id ? ui.narrDraft.t : '') +
      '</textarea>' +
      '<div class="btns"><button class="btn small" data-act="narrsave" data-v="' +
      esc(id) +
      '">Save the written copy</button></div></div>';
    if (keys.length)
      body +=
        '<div class="card"><div class="kicker">Written narrations · ' +
        keys.length +
        '</div><ul class="list">' +
        keys
          .map(function (k) {
            return (
              '<li style="display:block"><div class="nav"><span class="small muted">' +
              esc(fmtDate(T[k].d)) +
              '</span><button class="btn ghost small" data-act="narrdel" data-v="' +
              esc(id + '|' + k) +
              '">' +
              (ui.narrDel === k ? 'Tap again to delete' : 'Delete') +
              '</button></div><p style="margin:4px 0 0;white-space:pre-wrap">' +
              esc(T[k].t) +
              '</p></li>'
            );
          })
          .join('') +
        '</ul></div>';
    return {
      title: 'Narration · ' + esc(label || narrLabel(id) || 'reading'),
      who: ui.narrWho || 'together',
      body: body
    };
  }
  // Keep what has been typed if the page redraws (for example when a recording starts or stops).
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && (t.getAttribute('data-link') || t.getAttribute('data-linkt'))) {
      ui.linkDraft = ui.linkDraft || {};
      var lid = t.getAttribute('data-link') || t.getAttribute('data-linkt'),
        dd = ui.linkDraft[lid] || (ui.linkDraft[lid] = {});
      dd[t.getAttribute('data-link') ? 'u' : 't'] = t.value;
    }
    if (t && t.id === 'cwnote' && ui.cwDraft) ui.cwDraft.note = t.value;
    if (t && t.id === 'narrtxt') ui.narrDraft = { id: t.getAttribute('data-id'), t: t.value };
  });
  function narrBtn(id, label) {
    return (
      '<div class="btns"><button class="btn ghost small" data-act="sheet" data-v="narr:' +
      esc(id) +
      '" data-label="' +
      esc(label || '') +
      '">🎙 Narrate this</button></div>'
    );
  }
  // ---------- recordings over time: every take is kept, so progress can be heard ----------
  // The list of takes is part of the family's progress (S.rec) and syncs. The sound itself is kept on the iPad that made it,
  // and is also sent to the family account in pieces when signed in; another iPad fetches it the first time it is played.
  var recUrl = {},
    recOn = null,
    recDel = null,
    recMig = {};
  var BQ = 'nfam-blob-q';
  function bq() {
    try {
      return JSON.parse(localStorage.getItem(BQ) || '[]');
    } catch (e) {
      return [];
    }
  }
  function bqSet(q) {
    try {
      localStorage.setItem(BQ, JSON.stringify(q));
    } catch (e) {}
  }
  // path: where in S the entry lives, so the number of pieces can be noted there once sent.
  function blobQueue(k, path) {
    var q = bq().filter(function (x) {
      return x.k !== k;
    });
    q.push({ k: k, path: path });
    bqSet(q);
    blobPump();
  }
  function getAt(path) {
    var o = S;
    for (var i = 0; i < path.length; i++) {
      if (!o) return null;
      o = o[path[i]];
    }
    return o;
  }
  var bqBusy = false;
  function blobPump() {
    if (bqBusy || !window.SDsync || !SDsync.signedIn || !SDsync.signedIn() || !navigator.onLine) return;
    var q = bq();
    if (!q.length) return;
    var it = q[0];
    bqBusy = true;
    var next = function () {
      bqBusy = false;
      bqSet(
        bq().filter(function (x) {
          return x.k !== it.k;
        })
      );
      setTimeout(blobPump, 50);
    };
    var ent = getAt(it.path);
    if (!ent) {
      next();
      return;
    } // deleted meanwhile
    vget(it.k)
      .then(function (blob) {
        if (!blob) {
          next();
          return;
        }
        return SDsync.blobPut(it.k, blob).then(function (r) {
          var e2 = getAt(it.path);
          if (e2) {
            e2.n = r.n;
            e2.sz = r.size;
            save();
          }
          next();
        });
      })
      .catch(function (e) {
        bqBusy = false;
        ui.blobErr = String((e && (e.code || e.message)) || e);
      });
  }
  window.addEventListener('online', function () {
    setTimeout(blobPump, 500);
  });
  setTimeout(blobPump, 4000);
  // Wait a moment after opening before starting a day by itself, so the family copy has time to arrive first.
  function calKick() {
    var a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA')) return;
    if (calOn() && (!cur() || cur().date !== today())) render();
  }
  setTimeout(function () {
    ui.calReady = true;
    if (S.profile) calAutoSuggest();
    if (S.profile) bookMoves();
    if (S.profile && !S.poemOne) {
      unifyPoems();
      render();
    }
    calKick();
  }, 3000);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') setTimeout(calKick, 2000);
  });
  // Fetch a file another iPad sent, keep it here, then hand it back.
  var blobGetting = {};
  function blobLocal(k, ent) {
    return vget(k).then(function (b) {
      if (b || !ent || !ent.n || !window.SDsync || !SDsync.signedIn || !SDsync.signedIn()) return b;
      if (!blobGetting[k])
        blobGetting[k] = SDsync.blobGet(k).then(
          function (nb) {
            if (nb) vput(k, nb);
            return nb;
          },
          function () {
            return null;
          }
        );
      return blobGetting[k];
    });
  }
  function recList(key) {
    S.rec = S.rec || {};
    // Takes made before the list was shared are moved into it once, from this iPad's own storage.
    if (!recMig[key]) {
      recMig[key] = 1;
      vget('recidx_' + key)
        .then(function (a) {
          if (!a || !a.length) return;
          var R = S.rec[key] || (S.rec[key] = {});
          a.forEach(function (r) {
            if (!R[r.id]) {
              R[r.id] = { t: r.t };
              blobQueue('rec_' + r.id, ['rec', key, r.id]);
            }
          });
          save();
          vput('recidx_' + key, []);
          refreshSheet();
        })
        .catch(function () {});
    }
    var R = S.rec[key] || {};
    return Object.keys(R)
      .map(function (id) {
        return { id: id, t: R[id].t, n: R[id].n };
      })
      .sort(function (x, y) {
        return x.t - y.t;
      });
  }
  function recSrc(r, key) {
    var id = r.id;
    if (recUrl[id] === undefined) {
      recUrl[id] = null;
      blobLocal('rec_' + id, (S.rec[key] || {})[id]).then(function (b) {
        if (b) {
          recUrl[id] = URL.createObjectURL(b);
          refreshSheet();
        } else recUrl[id] = false;
      });
    }
    return recUrl[id];
  }
  function recWhen(t) {
    var d = new Date(t);
    return (
      d.getDate() +
      ' ' +
      ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] +
      ' ' +
      d.getFullYear()
    );
  }
  function recAudio(r, key) {
    var u = recSrc(r, key);
    if (u) return '<audio controls preload="metadata" src="' + u + '" style="width:100%"></audio>';
    if (u === false)
      return (
        '<p class="small muted" style="margin:0">' +
        (r.n
          ? 'Sign in to the family account to hear this recording here.'
          : 'This recording is on another iPad. It comes here once that iPad is online and signed in.') +
        '</p>'
      );
    return '<p class="small muted" style="margin:0">Loading…</p>';
  }
  // The record button, then the first and the latest take side by side, then all the takes.
  function recBox(key, label) {
    if (!(navigator.mediaDevices && window.MediaRecorder)) return '';
    var on = recOn && recOn.key === key,
      L = recList(key),
      open = ui.recOpen === key;
    var h =
      '<div class="rec"><div class="btns"><button class="btn' +
      (on ? '' : ' ghost') +
      ' small" data-act="recgo" data-v="' +
      esc(key) +
      '">' +
      (on ? '■ Stop and keep it' : '🎙 ' + esc(label || 'Record yourself')) +
      '</button>' +
      (on ? '<span class="small" style="color:#b3261e">● recording…</span>' : '') +
      '</div>';
    if (L.length === 1)
      h +=
        '<div class="rec-one"><div class="small muted">' + recWhen(L[0].t) + '</div>' + recAudio(L[0], key) + '</div>';
    if (L.length > 1) {
      var a = L[0],
        b = L[L.length - 1];
      h +=
        '<div class="rec-two"><div><div class="small muted">First · ' +
        recWhen(a.t) +
        '</div>' +
        recAudio(a, key) +
        '</div><div><div class="small muted">Latest · ' +
        recWhen(b.t) +
        '</div>' +
        recAudio(b, key) +
        '</div></div>' +
        '<button class="btn ghost small" data-act="recall" data-v="' +
        esc(key) +
        '">' +
        (open ? 'Hide' : 'All ' + L.length + ' recordings') +
        '</button>';
      if (open)
        h +=
          '<ul class="list">' +
          L.slice()
            .reverse()
            .map(function (r) {
              return (
                '<li style="display:block"><div class="nav"><span class="small">' +
                recWhen(r.t) +
                '</span><button class="btn ghost small" data-act="recdel" data-v="' +
                esc(key + '|' + r.id) +
                '">' +
                (recDel === r.id ? 'Tap again to delete' : 'Delete') +
                '</button></div>' +
                recAudio(r, key) +
                '</li>'
              );
            })
            .join('') +
          '</ul>';
    }
    if (ui.blobErr)
      h +=
        '<p class="small muted" style="margin:6px 0 0">Recordings are kept on this iPad; they could not be sent to the family account (' +
        esc(ui.blobErr) +
        ').</p>';
    return h + '</div>';
  }
  function recTypes() {
    return ['audio/mp4', 'audio/webm', 'audio/aac'].filter(function (t) {
      try {
        return MediaRecorder.isTypeSupported(t);
      } catch (e) {
        return false;
      }
    });
  }
  function recToggle(key) {
    if (recOn) {
      var R = recOn;
      recOn = null;
      try {
        R.mr.stop();
      } catch (e) {}
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then(function (stream) {
        var types = recTypes(),
          opt = { audioBitsPerSecond: 48000 };
        if (types.length) opt.mimeType = types[0];
        var mr,
          chunks = [];
        try {
          mr = new MediaRecorder(stream, opt);
        } catch (e) {
          mr = types.length ? new MediaRecorder(stream, { mimeType: types[0] }) : new MediaRecorder(stream);
        }
        mr.ondataavailable = function (e) {
          if (e.data && e.data.size) chunks.push(e.data);
        };
        mr.onstop = function () {
          stream.getTracks().forEach(function (t) {
            t.stop();
          });
          var blob = new Blob(chunks, { type: mr.mimeType || types[0] || 'audio/mp4' }),
            t = Date.now(),
            id = key + '@' + t;
          vput('rec_' + id, blob)
            .then(function () {
              S.rec = S.rec || {};
              (S.rec[key] || (S.rec[key] = {}))[id] = { t: t };
              if (curKid()) S.rec[key][id].w = curKid();
              recUrl[id] = URL.createObjectURL(blob);
              save();
              blobQueue('rec_' + id, ['rec', key, id]);
            })
            .then(function () {
              toast('Recording kept');
              refreshSheet();
            })
            .catch(function () {
              toast('The recording could not be saved');
            });
        };
        recOn = { key: key, mr: mr };
        mr.start();
        refreshSheet();
      })
      .catch(function () {
        toast('The microphone is not available. Allow it in Settings.');
      });
  }
  function recRemove(key, id) {
    var ent = S.rec && S.rec[key] && S.rec[key][id];
    if (ent) {
      delete S.rec[key][id];
      save();
      if (window.SDsync && SDsync.blobDel) SDsync.blobDel('rec_' + id, ent.n || 1);
    }
    vdel('rec_' + id);
    if (recUrl[id]) URL.revokeObjectURL(recUrl[id]);
    delete recUrl[id];
  }

  // One piece a day for each list, taken in turn. A new day moves on to the next piece.
  function reciteList(who, lang) {
    return lang === 'zh' ? C.recitationZh[who] : C.recitation[who];
  }
  function reciteToday(who, lang) {
    var list = reciteList(who, lang);
    if (!list || !list.length) return null;
    var key = who + (lang === 'zh' ? ':zh' : '');
    S.reciteDay = S.reciteDay || {};
    var cur = S.reciteDay[key],
      today = isoDay();
    if (!cur || cur.day !== today) {
      var last = cur
        ? list
            .map(function (r) {
              return r.id;
            })
            .indexOf(cur.id)
        : -1;
      cur = S.reciteDay[key] = { day: today, id: list[(last + 1) % list.length].id };
      save();
    }
    return (
      list.filter(function (r) {
        return r.id === cur.id;
      })[0] || list[0]
    );
  }
  function rubyHTML(toks) {
    return (
      '<span class="pyl">' +
      toks
        .map(function (t) {
          return t[1]
            ? '<span class="py"><b>' + esc(t[1]) + '</b><i>' + esc(t[0]) + '</i></span>'
            : '<span class="py p"><b></b><i>' + esc(t[0] === '　' ? '' : t[0]) + '</i></span>';
        })
        .join('') +
      '</span>'
    );
  }
  // a poem line from the Chinese poetry list: pair each character with its syllable
  function poemRuby(hz, py) {
    var syl = py
        .replace(/[，。！？；：、,.!?;:“”‘’（）]/g, ' ')
        .split(/\s+/)
        .filter(Boolean),
      k = 0;
    return Array.prototype.map.call(hz, function (ch) {
      return /[\u4e00-\u9fff]/.test(ch) ? [ch, syl[k++] || ''] : [ch, ''];
    });
  }
  function reciteText(r, who) {
    var t = reciteText0(r, who);
    return /class="poem zh ruby"/.test(t)
      ? '<div class="btns" style="margin:4px 0 6px">' +
          pyBtn('recite') +
          '</div>' +
          (pyOn('recite') ? t : t.replace(/class="poem zh ruby"/g, 'class="poem zh ruby nopy"'))
      : t;
  }
  function reciteText0(r, who) {
    if (r.ruby)
      return (
        '<div class="poem zh ruby">' +
        r.ruby
          .map(function (v) {
            return '<span class="py p vn"><b></b><i>' + v[0] + '</i></span>' + rubyHTML(v[1]);
          })
          .join('') +
        '</div>'
      );
    if (r.hymnZh && C.hymnTextZh[r.hymnZh].ruby) {
      var hz0 = C.hymnTextZh[r.hymnZh];
      return (
        '<div class="poem zh ruby">' +
        hz0.ruby
          .map(function (l) {
            return l.length ? '<div class="pyrow">' + rubyHTML(l) + '</div>' : '<div class="pygap"></div>';
          })
          .join('') +
        '</div><p class="small muted">' +
        esc(hz0.by) +
        '. ' +
        esc(hz0.note) +
        '</p>'
      );
    }
    if (r.ref)
      return (
        '<div data-ref="' +
        esc(r.ref) +
        '" data-lang="' +
        ((r.lang || 'en') === 'en' && esvOn() ? 'esv' : r.lang || 'en') +
        '"><p class="muted">Loading…</p></div>'
      );
    if (r.hymnZh) {
      var hz = C.hymnTextZh[r.hymnZh];
      return (
        '<div class="poem zh">' +
        esc(hz.text) +
        '</div><p class="small muted">' +
        esc(hz.by) +
        '. ' +
        esc(hz.note) +
        '</p>'
      );
    }
    if (r.cpoem) {
      var cp = C.chinese.poems.filter(function (p) {
        return p.title === r.cpoem;
      })[0];
      if (!cp) return '';
      return (
        '<div class="poem zh ruby">' +
        cp.lines
          .map(function (l) {
            return '<div class="pyrow">' + rubyHTML(poemRuby(l[0], l[1])) + '</div>';
          })
          .join('') +
        '</div>'
      );
    }
    if (r.poem) {
      var P = C.poets[r.poem[0]];
      var poem = P.poems.filter(function (p) {
        return p.title === r.poem[1];
      })[0];
      return poem ? '<div class="poem">' + esc(poem.text) + '</div>' : '';
    }
    if (r.hymn) {
      var h = C.hymnText[r.hymn];
      return '<div class="poem">' + esc(h.text) + '</div><p class="small muted">' + esc(h.note) + '</p>';
    }
    return '';
  }
  function reciteSheet(who, tickId, lang) {
    var list = reciteList(who, lang);
    var open = ui.reciteOpen || {};
    var today = reciteToday(who, lang);
    var zh = lang === 'zh';
    var body =
      '<p class="small muted" style="margin:0">' +
      (zh ? '今天背一首。One piece today: say it once, carefully. ' : 'One piece today: say it once, carefully. ') +
      'Tap "Practised" when you have, and give it a star once you can say it all by heart.</p>';
    var ordered = [today].concat(
      list.filter(function (r) {
        return r !== today;
      })
    );
    ordered.forEach(function (r, idx) {
      if (idx === 1)
        body +=
          '<div class="kicker" style="margin-top:14px">The other pieces · ' +
          (zh ? '其他' : 'coming on later days') +
          '</div>';
      if (idx === 0 && open[r.id] === undefined) {
        open[r.id] = true;
        ui.reciteOpen = open;
      }
      if (idx === 0) body += '<div class="kicker" style="margin-top:10px">Today · 今天</div>';
      var st = S.recite[r.id] || {};
      var isOpen = open[r.id];
      body +=
        '<div class="card"><div class="nav"><div style="min-width:0"><h3 style="margin:0">' +
        (st.known ? '⭐ ' : '') +
        esc(r.title) +
        '</h3>' +
        (r.by ? '<span class="small muted">' + esc(r.by) + '</span>' : '') +
        '<div class="small muted">Practised ' +
        (st.count || 0) +
        ' time' +
        ((st.count || 0) === 1 ? '' : 's') +
        '</div></div>' +
        '<button class="btn ghost small" data-act="reciteopen" data-v="' +
        r.id +
        '">' +
        (isOpen ? 'Hide words' : 'Show words') +
        '</button></div>' +
        (isOpen
          ? reciteText(r, who) +
            (r.ref
              ? ''
              : '<div class="btns" style="margin-top:6px">' +
                cwBtn('rec:' + who + ':' + lang + ':' + r.id, zh) +
                '</div>')
          : '') +
        '<div class="btns" style="margin-top:10px"><button class="btn small" data-act="recitepractise" data-v="' +
        r.id +
        '">Practised ✓</button><button class="btn ghost small" data-act="reciteknown" data-v="' +
        r.id +
        '">' +
        (st.known ? 'Remove star' : 'I know it by heart ⭐') +
        '</button></div>' +
        (isOpen || idx === 0
          ? recBox(
              'recite:' + who + ':' + (zh ? 'zh' : 'en') + ':' + r.id,
              zh ? '录音 · Record your recitation' : 'Record your recitation'
            )
          : '') +
        '</div>';
    });
    body += '<div class="btns">' + tickButton(tickId, 'Recitation done', 'Recitation done for today') + '</div>';
    return {
      title: (zh ? 'Chinese recitation · ' : 'Recitation · ') + NM[who === 'emma' ? 'emma' : 'emily'],
      who: who,
      body: body
    };
  }

  // One recitation piece, opened from the weekly recitation loop.
  function reciteOneSheet(who, lang, id, tickId) {
    var r = reciteList(who, lang).filter(function (x) {
      return x.id === id;
    })[0];
    if (!r) return { title: 'Recitation', who: who, body: '<p class="muted">This piece is no longer in the list.</p>' };
    var st = S.recite[r.id] || {};
    var zh = lang === 'zh';
    var body =
      '<p class="small muted" style="margin:0">' +
      (zh ? '今天背这一首。' : '') +
      'Say it once, carefully. When you can say it all by heart, give it a star.</p>' +
      '<div class="card"><h3 style="margin:0">' +
      (st.known ? '⭐ ' : '') +
      esc(r.title) +
      '</h3>' +
      (r.by ? '<span class="small muted">' + esc(r.by) + '</span>' : '') +
      '<div class="small muted">Practised ' +
      (st.count || 0) +
      ' time' +
      ((st.count || 0) === 1 ? '' : 's') +
      '</div>' +
      reciteText(r, who) +
      (r.ref
        ? ''
        : '<div class="btns" style="margin-top:6px">' + cwBtn('rec:' + who + ':' + lang + ':' + r.id, zh) + '</div>') +
      '<div class="btns" style="margin-top:10px"><button class="btn small" data-act="recitepractise" data-v="' +
      r.id +
      '">Practised ✓</button><button class="btn ghost small" data-act="reciteknown" data-v="' +
      r.id +
      '">' +
      (st.known ? 'Remove star' : 'I know it by heart ⭐') +
      '</button></div>' +
      recBox(
        'recite:' + who + ':' + (zh ? 'zh' : 'en') + ':' + r.id,
        zh ? '录音 · Record your recitation' : 'Record your recitation'
      ) +
      '</div>';
    var lid = (zh ? 'lrz_' : 'lre_') + r.id,
      cdx = cur();
    if (cdx) {
      var wdx = weekDone(cdx.w);
      body +=
        '<div class="btns"><button class="btn' +
        (wdx[lid] ? ' ghost' : '') +
        '" data-act="loopdone" data-v="' +
        lid +
        '">' +
        (wdx[lid] ? '✓ Said this week (tap to undo)' : 'Said it today') +
        '</button></div>';
    }
    return {
      title: (zh ? 'Chinese recitation · ' : 'Recitation · ') + NM[who === 'emma' ? 'emma' : 'emily'],
      who: who,
      body: body
    };
  }

  function currentSong(key) {
    var G = C.songs[key];
    var id = S.songCur[key];
    // The song for this month (s.month, from the Folks and Hymns monthly video) wins, unless Mum picked a song this month.
    var m = today().slice(0, 7);
    var mo = G.options.filter(function (o) {
      return o.month === m;
    })[0];
    if (mo && (S.songCurM || {})[key] !== m) return mo;
    return (
      G.options.filter(function (o) {
        return o.id === id;
      })[0] || G.options[0]
    );
  }
  function songSheet(key) {
    var G = C.songs[key];
    var s = currentSong(key);
    var body =
      '<div class="card"><div class="kicker">' +
      esc(G.label) +
      ' · ' +
      esc(s.when || '') +
      '</div><h3 style="font-family:' +
      (/[一-鿿]/.test(s.title) ? 'var(--f-zh)' : 'var(--f-display)') +
      '">' +
      esc(s.title) +
      '</h3>' +
      (s.by ? '<p class="small muted" style="margin:0">' + esc(s.by) + '</p>' : '') +
      songVid(key, s) +
      videoSlot('song_' + key + '_' + s.id) +
      (s.note ? '<p class="small muted" style="margin:6px 0 0">' + esc(s.note) + '</p>' : '') +
      (s.lyrics
        ? '<div class="poem" style="font-size:19px">' +
          esc(s.lyrics) +
          '</div>' +
          (s.lyricsSrc ? '<p class="small muted" style="margin:6px 0 0">' + esc(s.lyricsSrc) + '</p>' : '')
        : '') +
      myWords(key, s) +
      '</div>';
    body +=
      '<div class="card"><h3>Songs for this slot</h3><ul class="list">' +
      G.options
        .map(function (o) {
          return (
            '<li class="' +
            (o.id === s.id ? 'cur' : '') +
            '"><span><b>' +
            esc(o.title) +
            '</b>' +
            (o.yt ? ' <span class="small" title="Has a video">▶</span>' : '') +
            ' <span class="small muted">' +
            esc(o.when || '') +
            '</span></span>' +
            (o.id === s.id
              ? '<span class="small">Singing now</span>'
              : '<button class="btn ghost small" data-act="setsong" data-k="' +
                key +
                '" data-v="' +
                o.id +
                '">Sing this</button>') +
            '</li>'
          );
        })
        .join('') +
      '</ul><p class="small muted">' +
      esc(G.source) +
      '</p></div>';
    return { title: esc(G.label), who: 'together', body: body };
  }

  // A song's own video from the Folks and Hymns YouTube channel (s.yt in data/content.js), shown straight away (16 Dec, Mum: the girls missed a Play button). YouTube's normal player (not -nocookie) so Mum's Premium sign-in can drop the ads.
  function songVid(key, s) {
    if (!s.yt) return '';
    return (
      '<div class="vlink"><div class="vlink-row"><span class="small"><b>Sing along with Folks and Hymns</b></span><span class="btns" style="margin:0"><a class="btn ghost small" style="text-decoration:none" href="https://www.youtube.com/watch?v=' +
      esc(s.yt) +
      '" target="_blank" rel="noopener">Open in YouTube ↗</a></span></div>' +
      '<div class="vlink-frame"><iframe src="https://www.youtube.com/embed/' +
      esc(s.yt) +
      '?playsinline=1&rel=0" title="' +
      esc(s.title) +
      '" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div></div>'
    );
  }
  function myWords(key, s) {
    var k = key + '_' + s.id;
    var mine = (S.lyrics || {})[k] || '';
    if (ui.wordsEdit === k)
      return (
        '<div style="margin-top:10px"><label class="small" for="mywords"><b>My words</b> (kept on this iPad)</label><textarea id="mywords" style="min-height:200px;font:inherit;font-size:16px;margin-top:4px">' +
        esc(mine) +
        '</textarea><div class="btns" style="margin-top:6px"><button class="btn small" data-act="wordssave" data-v="' +
        k +
        '">Save words</button><button class="btn ghost small" data-act="wordsedit" data-v="">Cancel</button></div></div>'
      );
    return (
      (mine
        ? '<div class="kicker" style="margin-top:12px">My words</div><div class="poem" style="font-size:19px">' +
          esc(mine) +
          '</div>'
        : '') +
      '<div class="btns" style="margin-top:8px"><button class="btn ghost small" data-act="wordsedit" data-v="' +
      k +
      '">' +
      (mine ? 'Edit my words' : s.lyrics ? '＋ Add more words' : '＋ Add the words') +
      '</button></div>'
    );
  }
  function danceSheet() {
    var F = C.dance.folk;
    var i = (S.ptr.dance ? S.ptr.dance.i : 0) % F.list.length;
    var body =
      '<div class="card"><div class="kicker">Folk dance · next up</div><h3>' +
      esc(F.list[i]) +
      '</h3>' +
      videoSlot('dance_' + i, (F.videos || {})[F.list[i]]) +
      '<div class="btns" style="margin-top:10px"><button class="btn" data-act="ptr" data-k="dance" data-d="1">We danced it · next dance ›</button><button class="btn ghost small" data-act="ptr" data-k="dance" data-d="-1">‹ Back</button></div></div>' +
      '<div class="card"><h3>The rotation</h3><ul class="list">' +
      F.list
        .map(function (d, k) {
          return (
            '<li class="' +
            (k === i ? 'cur' : '') +
            '"><span>' +
            (k + 1) +
            '. ' +
            esc(d) +
            '</span><button class="btn ghost small" data-act="setptr" data-k="dance" data-v="' +
            k +
            '">Go</button></li>'
          );
        })
        .join('') +
      '</ul><p class="small muted">' +
      esc(F.source) +
      '</p></div>';
    return { title: 'Folk dance', who: 'together', body: body };
  }
  function tiktokSheet() {
    var T = C.dance.tiktok;
    return {
      title: 'TikTok dance',
      who: 'together',
      body:
        '<p class="small muted" style="margin:0">' +
        esc(T.note) +
        '</p>' +
        T.list
          .map(function (d) {
            return (
              '<div class="card"><h3>' +
              esc(d.title) +
              '</h3><p class="small muted" style="margin:0">' +
              esc(d.by) +
              '</p><p style="margin:6px 0 0">' +
              esc(d.note) +
              '</p>' +
              linkSlot('tiktok_' + d.title) +
              '</div>'
            );
          })
          .join('')
    };
  }
  // Solfa (17 Dec, Mum): the lesson video plays here on the page, and the app keeps where she stopped it (S.vpos, by
  // YouTube id, in seconds), so the next lesson starts from there. A note from Mum can go on each lesson.
  function vposRec() { S.vpos = S.vpos || {}; return S.vpos; }
  function mmss(t) { t = Math.floor(t || 0); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
  function solfaSheet() {
    var F = C.solfa;
    var i = Math.min(S.ptr.solfa ? S.ptr.solfa.i : 0, F.lessons.length);
    // the video shown: the current lesson, unless Mum tapped ▶ on another one in the list (only until the lesson moves on)
    var k = ui.solfaVid && ui.solfaVid.from === i ? ui.solfaVid.k : Math.min(i, F.lessons.length - 1);
    var id = F.videos[k];
    var at = Math.floor(vposRec()[id] || 0);
    var body =
      '<div class="card"><div class="kicker">Solfa Sofa · ' +
      esc(F.unit) +
      '</div><h3>' +
      (i < F.lessons.length ? esc(F.lessons[i]) : 'Unit 3 finished') +
      '</h3>' +
      (k !== i ? '<p class="small" style="margin:0 0 6px">Playing: <b>' + esc(F.lessons[k]) + '</b> <button class="btn ghost small" data-act="solfa-vid" data-v="' + Math.min(i, F.lessons.length - 1) + '">Back to ' + esc(F.lessons[Math.min(i, F.lessons.length - 1)]) + '</button></p>' : '') +
      '<div class="vlink" style="margin-top:4px"><div class="vlink-frame"><iframe id="solfa-yt" data-yt="' +
      esc(id) +
      '" src="https://www.youtube.com/embed/' +
      esc(id) +
      '?playsinline=1&rel=0&enablejsapi=1' +
      (at ? '&start=' + at : '') +
      '" title="' +
      esc(F.lessons[k]) +
      '" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>' +
      '<div class="vlink-row" style="margin-top:6px"><span class="small" id="solfa-pos">' +
      (at ? '⏸ You stopped at <b>' + mmss(at) + '</b>. It carries on from there.' : 'Starts from the beginning.') +
      '</span><span class="btns" style="margin:0">' +
      (at ? '<button class="btn ghost small" data-act="solfa-restart" data-v="' + esc(id) + '">⏮ From the beginning</button>' : '') +
      '<a class="btn ghost small" style="text-decoration:none" href="https://www.youtube.com/watch?v=' +
      esc(id) +
      (at ? '&t=' + at + 's' : '') +
      '" target="_blank" rel="noopener">Open in YouTube ↗</a></span></div></div>' +
      mnoteHTML('solfa|' + k, true) +
      '<div class="btns"><button class="btn ghost" data-act="ptr" data-k="solfa" data-d="1">Lesson done · next ›</button><button class="btn ghost small" data-act="ptr" data-k="solfa" data-d="-1">‹ Back</button></div>' +
      '<p class="small muted" style="margin:10px 0 0">The video needs internet. <a href="' +
      esc(F.resources) +
      '" target="_blank" rel="noopener">Unit 3 printables ↗</a></p></div>' +
      seqListHTML('solfa', F.lessons, {
        cur: i,
        before: i,
        extra: function (q) {
          var p = Math.floor(vposRec()[F.videos[q]] || 0);
          return (p ? '<span class="small muted">⏸ ' + mmss(p) + '</span> ' : '') + (mnRec()['solfa|' + q] ? '<span class="small" title="Note from Mum">📝</span> ' : '') +
            '<button class="btn ghost small" data-act="solfa-vid" data-v="' + q + '">▶ Play</button>';
        }
      });
    return { title: 'Solfa', who: 'together', body: body };
  }
  // Watching the solfa player through YouTube's own player API (loaded only when the solfa page opens). Every 2 seconds
  // while it plays, the place is noted; it is saved every 10 seconds, when paused, and when the page closes. The end of
  // the video clears it, so it starts from the beginning next time.
  var solfaV = { p: null, h: null, id: null, savedAt: 0, dirty: false };
  function solfaKeep(force) {
    if (!solfaV.dirty) return;
    if (!force && Date.now() - solfaV.savedAt < 10000) return;
    solfaV.dirty = false;
    solfaV.savedAt = Date.now();
    quietSave();
  }
  function solfaStop() {
    clearInterval(solfaV.h);
    solfaV.h = null;
    solfaKeep(true);
    if (solfaV.p && solfaV.p.destroy) try { solfaV.p.destroy(); } catch (e) {}
    solfaV.p = null;
  }
  function solfaNote(t) {
    var el = document.getElementById('solfa-pos');
    if (el && t >= 1) el.innerHTML = '⏸ Up to <b>' + mmss(t) + '</b>. The app keeps this place.';
  }
  function solfaRead() {
    if (!solfaV.p || !solfaV.p.getCurrentTime) return;
    var t = 0;
    try { t = solfaV.p.getCurrentTime() || 0; } catch (e) { return; }
    if (Math.abs((vposRec()[solfaV.id] || 0) - t) < 1) return;
    vposRec()[solfaV.id] = Math.floor(t);
    solfaV.dirty = true;
    solfaNote(t);
  }
  function solfaHook(body) {
    solfaStop();
    var f = body && body.querySelector('#solfa-yt');
    if (!f) return;
    solfaV.id = f.getAttribute('data-yt');
    var go = function () {
      if (!document.body.contains(f)) return;
      solfaV.p = new YT.Player(f, {
        events: {
          onStateChange: function (e) {
            if (e.data === 1) { // playing
              clearInterval(solfaV.h);
              solfaV.h = setInterval(function () { solfaRead(); solfaKeep(false); }, 2000);
            } else if (e.data === 0) { // finished: next time from the beginning
              clearInterval(solfaV.h);
              delete vposRec()[solfaV.id];
              solfaV.dirty = true;
              solfaKeep(true);
              var el = document.getElementById('solfa-pos');
              if (el) el.textContent = 'Finished. Next time it starts from the beginning.';
            } else if (e.data === 2) { // paused
              clearInterval(solfaV.h);
              solfaRead();
              solfaKeep(true);
            }
          }
        }
      });
    };
    if (window.YT && window.YT.Player) return go();
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { if (prev) prev(); go(); };
    if (!document.getElementById('yt-api')) {
      var s = document.createElement('script');
      s.id = 'yt-api';
      s.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(s);
    }
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { solfaRead(); solfaKeep(true); } });
  function pictureSheet() {
    var P = C.pictures;
    var i = (S.ptr.picture ? S.ptr.picture.i : 0) % P.list.length;
    var p = P.list[i];
    var M = P.method || {};
    var A = (P.artists || {})[p.artist];
    var hidden = ui.picHide === i,
      more = ui.picMore === i;
    var body =
      '<div class="card pic"><div class="kicker">Picture ' +
      (i + 1) +
      ' of ' +
      P.list.length +
      ' · ' +
      esc(p.artist) +
      '</div><h3>' +
      esc(p.title) +
      '</h3><p class="small muted" style="margin:0 0 10px">' +
      esc(p.date) +
      ' · ' +
      esc(p.where) +
      '</p>' +
      (hidden
        ? '<div style="aspect-ratio:4/3;border-radius:10px;background:var(--sunk);display:grid;place-items:center;text-align:center;padding:16px"><div><p style="font-size:20px;margin:0 0 6px"><b>The picture is turned over.</b></p><p class="muted" style="margin:0">Tell everything you saw. Leave nothing out.</p></div></div>'
        : '<img src="' +
          esc(p.img) +
          '" alt="' +
          esc(p.title + ' by ' + p.artist) +
          '" loading="lazy" data-fallback="This picture could not load.">') +
      '<div class="btns" style="margin-top:10px">' +
      (hidden
        ? '<button class="btn" data-act="pichide" data-v="">Turn it back: what did I miss?</button>'
        : '<button class="btn" data-act="pichide" data-v="' + i + '">I’ve looked: turn it over</button>') +
      (p.look
        ? '<button class="btn ghost" data-act="picmore" data-v="' +
          (more ? '' : i) +
          '">' +
          (more ? 'Hide Tell me more' : 'Tell me more') +
          '</button>'
        : '') +
      '</div>';
    if (more && p.look && !hidden)
      body +=
        '<div style="margin-top:12px"><p style="margin:0 0 8px">' +
        esc(p.more || '') +
        '</p><p style="margin:0 0 4px"><b>Look for:</b>' + srcTag('by Claude', 'Notes and questions written by Claude, not the painter or a CM source') + '</p><ul style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px">' +
        p.look
          .map(function (x) {
            return '<li>' + esc(x) + '</li>';
          })
          .join('') +
        '</ul><p class="small muted" style="margin:8px 0 0">' +
        esc(p.src || '') +
        '</p></div>';
    body +=
      '<div class="nav" style="margin-top:12px"><button class="btn ghost small" data-act="ptr" data-k="picture" data-d="-1">‹ Previous</button><button class="btn ghost small" data-act="ptr" data-k="picture" data-d="1">Next picture ›</button></div></div>';
    if (M.steps)
      body +=
        '<div class="card"><h3>How we study a picture</h3><ol style="margin:0;padding-left:22px;display:flex;flex-direction:column;gap:6px">' +
        M.steps
          .map(function (x) {
            return '<li>' + esc(x) + '</li>';
          })
          .join('') +
        '</ol><p class="small" style="margin:10px 0 0"><i>' +
        esc(M.quote) +
        '</i></p></div>';
    if (M.memory)
      body +=
        '<div class="card" style="--who:var(--emma)"><div class="kicker">' +
        esc(M.memory.who) +
        '</div><h3>Draw it from memory</h3><ol style="margin:0;padding-left:22px;display:flex;flex-direction:column;gap:6px">' +
        M.memory.steps
          .map(function (x) {
            return '<li>' + esc(x) + '</li>';
          })
          .join('') +
        '</ol><p class="small muted" style="margin:8px 0 0">' +
        esc(M.memory.src) +
        '</p></div>';
    if (A)
      body +=
        '<details class="card"><summary><b>Meet the artist: ' +
        esc(p.artist) +
        '</b></summary>' +
        A.story
          .map(function (x) {
            return '<p style="margin:8px 0">' + esc(x) + '</p>';
          })
          .join('') +
        '<p class="small muted" style="margin:0">' +
        esc(A.src) +
        '</p></details>';
    body +=
      '<div class="thumbs">' +
      P.list
        .map(function (q, k) {
          return (
            '<button data-act="setptr" data-k="picture" data-v="' +
            k +
            '" aria-current="' +
            (k === i) +
            '" aria-label="' +
            esc(q.title) +
            '"><img src="' +
            esc(q.img) +
            '" alt="" loading="lazy"></button>'
          );
        })
        .join('') +
      '</div>' +
      seqListHTML(
        'picture',
        P.list.map(function (q) {
          return q.title;
        }),
        {
          unit: 'picture',
          cur: i,
          sub: function (k) {
            return P.list[k].artist;
          }
        }
      ) +
      '<p class="small muted">' +
      esc(P.label) +
      '. ' +
      esc(P.source) +
      ' ' +
      esc(M.src || '') +
      '</p>';
    return { title: 'Artist study', who: 'together', body: body };
  }
  function musicSheet() {
    var M = C.music;
    var P = M.pieces || [];
    var n = P.length || M.list.length;
    var i = (S.ptr.music ? S.ptr.music.i : 0) % n;
    var p = P[i];
    var body = '';
    if (p) {
      body +=
        '<div class="card"><div class="kicker">Piece ' +
        (i + 1) +
        ' of ' +
        n +
        ' · ' +
        esc(p.when) +
        '</div><h3>' +
        esc(p.title) +
        '</h3><p style="margin:0 0 8px">' +
        esc(p.about) +
        '</p>' +
        '<p style="margin:0 0 4px"><b>Listen for:</b></p><ul style="margin:0 0 10px;padding-left:20px;display:flex;flex-direction:column;gap:6px">' +
        p.listen
          .map(function (x) {
            return '<li>' + esc(x) + '</li>';
          })
          .join('') +
        '</ul>' +
        (p.alt
          ? '<p class="small" style="background:var(--sunk);padding:8px 10px;border-radius:8px">' + esc(p.alt) + '</p>'
          : '') +
        audioSlot('music_' + i) +
        linkSlot(
          'music_' + i,
          'Add a performance you like (YouTube or another site). Links show on every iPad and need internet to play.'
        ) +
        (p.rec && p.rec.length
          ? '<p class="small" style="margin:10px 0 4px"><b>Free recordings online</b> (open and press play):</p><ul class="list">' +
            p.rec
              .map(function (r) {
                return (
                  '<li><span>' +
                  esc(r.label) +
                  ' <span class="small muted">' +
                  esc(r.lic) +
                  '</span></span><a class="btn ghost small" href="' +
                  esc(r.url) +
                  '" target="_blank" rel="noopener">▶ Listen</a></li>'
                );
              })
              .join('') +
            '</ul>'
          : '<p class="small muted" style="margin:10px 0 0">No free recording of this one yet; use a CD or your music app.</p>') +
        '<div class="nav" style="margin-top:12px"><button class="btn ghost small" data-act="ptr" data-k="music" data-d="-1">‹ Back</button><button class="btn" data-act="ptr" data-k="music" data-d="1">Next piece ›</button></div></div>';
    }
    if (M.how) body += '<div class="card"><h3>How we listen</h3><p style="margin:0">' + esc(M.how) + '</p></div>';
    if (M.story)
      body +=
        '<details class="card"' +
        (i === 0 ? ' open' : '') +
        '><summary><b>Meet the composer: ' +
        esc(M.label) +
        '</b></summary>' +
        M.story
          .map(function (x) {
            return '<p style="margin:8px 0">' + esc(x) + '</p>';
          })
          .join('') +
        '</details>';
    body +=
      seqListHTML('music', M.list, { unit: 'piece', cur: i }) +
      '<p class="small muted">' +
      esc(M.source) +
      '</p>';
    return { title: 'Composer study', who: 'together', body: body };
  }
  var aurls = {};
  function audioSlot(id) {
    var key = 'aud_' + id;
    if (aurls[key])
      return (
        '<audio controls preload="metadata" src="' +
        aurls[key] +
        '" style="width:100%;margin-top:6px"></audio><div class="btns" style="margin-top:6px"><button class="btn ghost small" data-act="audpick" data-v="' +
        key +
        '">Change recording</button><button class="btn ghost small" data-act="auddel" data-v="' +
        key +
        '">Remove</button></div>'
      );
    vget(key).then(function (b) {
      if (b && !aurls[key]) {
        aurls[key] = URL.createObjectURL(b);
        refreshSheet();
      }
    });
    return (
      '<div class="btns" style="margin-top:6px"><button class="btn ghost small" data-act="audpick" data-v="' +
      key +
      '">🎵 Add a recording from Files</button></div><p class="small muted" style="margin:4px 0 0">Saved on this iPad, so it plays without internet.</p>'
    );
  }
  var apicker = document.createElement('input');
  apicker.type = 'file';
  apicker.accept = 'audio/*';
  apicker.hidden = true;
  document.body.appendChild(apicker);
  apicker.addEventListener('change', function () {
    var f = apicker.files && apicker.files[0];
    var key = apicker.getAttribute('data-for');
    apicker.value = '';
    if (!f || !key) return;
    vput(key, f)
      .then(function () {
        if (aurls[key]) URL.revokeObjectURL(aurls[key]);
        aurls[key] = URL.createObjectURL(f);
        toast('Recording saved');
        refreshSheet();
      })
      .catch(function () {
        toast('Could not save that file');
      });
  });

  function drawingSheet() {
    var D = C.drawing;
    var add = ui.drawAdd;
    var view = ui.drawView;
    if (view) {
      var vx = (S.drawing[view.who] || []).filter(function (x) {
        return x.t === view.t;
      })[0];
      if (vx) {
        var vg = D[view.who].goals.filter(function (q) {
          return q.id === vx.g;
        })[0];
        return {
          title: 'Drawing',
          who: view.who,
          body:
            '<div class="card pic"><div class="kicker">' +
            NM[view.who === 'emma' ? 'emma' : 'emily'] +
            ' · day ' +
            vx.n +
            '</div><h3>' +
            esc(vg ? vg.name : '') +
            '</h3>' +
            (vx.note ? '<p style="margin:0 0 8px">' + esc(vx.note) + '</p>' : '') +
            (vx.photo ? artImg(vx.t, '') : '<p class="muted">No photo for this one.</p>') +
            '</div><div class="btns"><button class="btn ghost" data-act="drawview" data-v="">‹ Back</button>' +
            delBtn(view.who, vx.t) +
            '</div>'
        };
      }
      ui.drawView = null;
    }
    var body = '';
    if (add) {
      var AG = D[add.who];
      body +=
        '<div class="card" style="--who:var(--' +
        add.who +
        ')"><div class="kicker">New drawing · ' +
        NM[add.who === 'emma' ? 'emma' : 'emily'] +
        '</div>' +
        '<label class="small" for="draw-goal">What kind of drawing?</label><select id="draw-goal" style="margin:4px 0 10px">' +
        AG.goals
          .map(function (g) {
            return (
              '<option value="' + g.id + '"' + (g.id === add.g ? ' selected' : '') + '>' + esc(g.name) + '</option>'
            );
          })
          .join('') +
        '</select>' +
        '<label class="small" for="draw-note">What did you draw? (optional)</label><input type="text" id="draw-note" placeholder="A hibiscus flower from the garden" style="margin:4px 0 10px">' +
        '<div class="btns"><button class="btn ghost" data-act="drawphoto">📷 ' +
        (ui.drawPhoto ? 'Photo added ✓' : 'Add a photo') +
        '</button><button class="btn" data-act="drawsave">Save drawing</button><button class="btn ghost" data-act="drawcancel">Cancel</button></div>' +
        (ui.drawPhoto
          ? '<img src="' +
            ui.drawPhoto.url +
            '" alt="Photo of the drawing" style="margin-top:10px;max-height:240px;width:auto;border-radius:8px">'
          : '') +
        '</div>';
    }
    body +=
      '<div class="grid2">' +
      ['emma', 'emily']
        .map(function (who) {
          var G = D[who];
          var log = S.drawing[who] || [];
          return (
            '<div class="card" style="--who:var(--' +
            who +
            ')"><div class="nav"><div class="kicker">' +
            NM[who === 'emma' ? 'emma' : 'emily'] +
            ' · ' +
            esc(G.form) +
            '</div><button class="btn small" data-act="drawadd" data-who="' +
            who +
            '" data-g="' +
            G.goals[0].id +
            '">＋ Add drawing</button></div><p class="small muted" style="margin:4px 0 8px">' +
            esc(G.note) +
            '</p>' +
            G.goals
              .map(function (g) {
                var n = log.filter(function (x) {
                  return x.g === g.id;
                }).length;
                var dots = g.target
                  ? '<span class="dots" aria-label="' +
                    n +
                    ' of ' +
                    g.target +
                    '">' +
                    Array.from({ length: g.target }, function (_, k) {
                      return '<i class="' + (k < n ? 'f' : '') + '"></i>';
                    }).join('') +
                    '</span>'
                  : '<span class="small"><b>' + n + '</b> done</span>';
                return (
                  '<div class="goal"><div style="min-width:0"><b>' +
                  esc(g.name) +
                  '</b>' +
                  (g.hint ? '<div class="small muted">' + esc(g.hint) + '</div>' : '') +
                  '<div style="margin-top:4px">' +
                  dots +
                  '</div></div><button class="btn ghost small" data-act="drawadd" data-who="' +
                  who +
                  '" data-g="' +
                  g.id +
                  '" aria-label="Add a ' +
                  esc(g.name) +
                  '">＋</button></div>'
                );
              })
              .join('') +
            (log.length
              ? '<h3 style="font-size:17px;margin-top:12px">Drawings so far</h3><div class="thumbs">' +
                log
                  .slice()
                  .reverse()
                  .map(function (x) {
                    return (
                      '<button data-act="drawview" data-who="' +
                      who +
                      '" data-v="' +
                      x.t +
                      '" aria-label="Open drawing from day ' +
                      x.n +
                      '">' +
                      (x.photo
                        ? artImg(x.t, 'thumb')
                        : '<span class="small" style="padding:6px;display:block">Day ' +
                          x.n +
                          '<br>' +
                          esc(
                            (
                              G.goals.filter(function (q) {
                                return q.id === x.g;
                              })[0] || {}
                            ).name || ''
                          ) +
                          '</span>') +
                      '</button>'
                    );
                  })
                  .join('') +
                '</div><p class="small muted" style="margin:6px 0 0">Tap a drawing to see it or remove it.</p>'
              : '') +
            '</div>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="card"><div class="nav"><h3 style="margin:0">Brushwork lessons</h3><button class="btn small" data-act="sheet" data-v="brush">Open lessons ›</button></div><p class="small muted" style="margin:6px 0 0">Hudson’s 30 brushwork plates with the Happy Handicrafts video for each, plus Mallam’s brush drawing and the Parents’ Review steps.</p></div>' +
      '<div class="card"><h3>Drawing resources</h3><ul style="margin:0;padding-left:20px">' +
      D.resources
        .map(function (r) {
          return '<li>' + esc(r) + '</li>';
        })
        .join('') +
      '</ul></div>';
    return { title: 'Drawing', who: 'together', body: body };
  }
  function delBtn(who, t) {
    var armed = ui.drawDel === t;
    return (
      '<button class="btn ghost" data-act="drawdel" data-who="' +
      who +
      '" data-t="' +
      t +
      '" style="' +
      (armed ? 'color:var(--warn);border-color:var(--warn)' : '') +
      '">' +
      (armed ? 'Tap again to remove' : 'Remove this drawing') +
      '</button>'
    );
  }
  var artUrls = {};
  function artImg(t, cls) {
    var id = 'art_' + t;
    if (artUrls[id] === 'none')
      return '<span class="small muted" style="padding:6px;display:block">Photo is on another device</span>';
    if (artUrls[id])
      return (
        '<img src="' +
        artUrls[id] +
        '" alt="Photo of the drawing"' +
        (cls === 'thumb' ? '' : ' style="border-radius:8px"') +
        '>'
      );
    if (artUrls[id] === undefined) {
      artUrls[id] = '';
      blobLocal(id, artEnt(t)).then(function (b) {
        artUrls[id] = b ? URL.createObjectURL(b) : 'none';
        refreshSheet();
      });
    }
    return '<span class="small muted" style="padding:6px;display:block">Loading…</span>';
  }
  function shrinkPhoto(file) {
    return new Promise(function (res) {
      var url = URL.createObjectURL(file);
      var im = new Image();
      im.onload = function () {
        var max = 1400,
          w = im.naturalWidth,
          h = im.naturalHeight,
          k = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas');
        c.width = Math.round(w * k);
        c.height = Math.round(h * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(
          function (b) {
            res(b || file);
          },
          'image/jpeg',
          0.82
        );
      };
      im.onerror = function () {
        URL.revokeObjectURL(url);
        res(file);
      };
      im.src = url;
    });
  }
  var ppicker = document.createElement('input');
  ppicker.type = 'file';
  ppicker.accept = 'image/*';
  ppicker.hidden = true;
  document.body.appendChild(ppicker);
  ppicker.addEventListener('change', function () {
    var f = ppicker.files && ppicker.files[0];
    ppicker.value = '';
    if (!f) return;
    if (ui.picFor) {
      var PF = ui.picFor;
      ui.picFor = null;
      shrinkPhoto(f)
        .then(function (b) {
          var t = Date.now();
          return vput('art_' + t, b).then(function () {
            artUrls['art_' + t] = URL.createObjectURL(b);
            var m = (S.craftPics = S.craftPics || {});
            (m[PF.k] = m[PF.k] || []).push({ who: PF.who, t: t, n: cur() ? cur().n : 0 });
            artShare(t);
            save();
            toast('Photo saved');
            refreshSheet();
          });
        })
        .catch(function () {
          toast('The photo could not be saved');
        });
      return;
    }
    var note = document.getElementById('draw-note');
    var g = document.getElementById('draw-goal');
    if (ui.drawAdd) {
      ui.drawAdd.note = note ? note.value : '';
      ui.drawAdd.g = g ? g.value : ui.drawAdd.g;
    }
    shrinkPhoto(f).then(function (b) {
      if (ui.drawPhoto) URL.revokeObjectURL(ui.drawPhoto.url);
      ui.drawPhoto = { blob: b, url: URL.createObjectURL(b) };
      refreshSheet();
      var n2 = document.getElementById('draw-note');
      if (n2 && ui.drawAdd) n2.value = ui.drawAdd.note || '';
    });
  });

  // ---------- simple lesson sheets (handicrafts, Book of Centuries, service) ----------
  function centurySheet() {
    var B = C.century;
    return {
      title: 'Book of Centuries',
      who: 'together',
      body:
        '<div class="card" style="background:var(--sunk)"><p style="margin:0"><b>' +
        esc(B.start) +
        '</b></p></div>' +
        '<div class="card"><ol style="margin:0;padding-left:22px;display:flex;flex-direction:column;gap:10px">' +
        B.steps
          .map(function (st) {
            return '<li><b>' + esc(st.t) + '.</b> ' + esc(st.d) + '</li>';
          })
          .join('') +
        '</ol></div>' +
        (B.print
          ? '<div class="card"><h3 style="margin:0 0 6px">Print the book</h3><p style="margin:0 0 8px">' +
            esc(B.print.about) +
            '</p>' +
            B.print.vols
              .map(function (v) {
                return (
                  '<p style="margin:10px 0 4px"><b>' +
                  esc(v.title) +
                  '</b> <span class="small muted">(' +
                  v.sheets +
                  ' sheets)</span></p><div class="btns" style="margin:0 0 4px"><a class="btn" href="' +
                  v.booklet +
                  '" target="_blank" rel="noopener">🖨 Booklet to print and fold</a><a class="btn ghost" href="' +
                  v.a5 +
                  '" target="_blank" rel="noopener">A5 pages in order</a></div><details><summary class="small">Which page is which</summary><div style="columns:3 140px;column-gap:16px;margin-top:6px;font-size:14px">' +
                  v.index
                    .map(function (r) {
                      return (
                        '<div>' + esc(r[0]) + ' <span class="muted">p. ' + r[1] + '–' + (r[1] + 1) + '</span></div>'
                      );
                    })
                    .join('') +
                  '</div></details>'
                );
              })
              .join('') +
            '<ul style="margin:10px 0 8px;padding-left:20px">' +
            B.print.how
              .map(function (x) {
                return '<li>' + esc(x) + '</li>';
              })
              .join('') +
            '</ul><p class="small muted" style="margin:8px 0 0">For home, there is also <a href="' +
            B.print.big +
            '" target="_blank" rel="noopener">the larger book on Miss Bernau’s plan</a> (' +
            B.print.bigPages +
            ' A4 pages).</p></div>'
          : '') +
        '<p class="small muted">' +
        esc(B.source) +
        '</p>'
    };
  }
  function serviceSheet() {
    var V = C.service;
    var st = S.service || (S.service = {});
    var body =
      '<p style="margin:0">' +
      esc(V.intro) +
      '</p><div class="rows">' +
      V.people
        .map(function (p, k) {
          var e = st[k] || {};
          var stage = e.stage || 0;
          var labels = ['Not started', 'Idea chosen', 'Making', 'Wrapped ✓'];
          return (
            '<div class="row' +
            (stage === 3 ? ' done' : '') +
            '"><span class="emoji" aria-hidden="true">🎁</span><div class="lbl" style="cursor:default"><b>' +
            esc(p) +
            '</b><input type="text" data-act="svcidea" data-v="' +
            k +
            '" value="' +
            esc(e.idea || '') +
            '" placeholder="Present idea" aria-label="Present idea for ' +
            esc(p) +
            '" style="margin-top:4px"></div><button class="btn small' +
            (stage === 3 ? '' : ' ghost') +
            '" data-act="svcstage" data-v="' +
            k +
            '">' +
            labels[stage] +
            '</button></div>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="card"><h3>Ideas</h3>' +
      V.ideas
        .map(function (g) {
          return (
            '<p style="margin:8px 0 2px"><b>' +
            esc(g.from) +
            '</b></p><ul style="margin:0;padding-left:20px">' +
            g.list
              .map(function (x) {
                return '<li>' + esc(x) + '</li>';
              })
              .join('') +
            '</ul>'
          );
        })
        .join('') +
      '</div>';
    return { title: 'Christmas presents', who: 'together', body: body };
  }
  function craftSheet(key, L, extraTop) {
    var pos = (S.craft = S.craft || {});
    var who = L.who || 'together';
    var idx = Math.max(0, Math.min(L.lessons.length - 1, pos[key] == null ? L.start || 0 : pos[key]));
    var view = ui.craftView && ui.craftView.key === key ? ui.craftView.i : idx;
    var les = L.lessons[view];
    ui.craftShown = { key: key, i: view };
    var done = L.lessons.filter(function (x, k) {
      return !x.skip && k < idx;
    }).length;
    var body = extraTop || '';
    if (L.intro) body += '<p style="margin:0">' + esc(L.intro) + '</p>';
    if (done) body += '<p class="small muted" style="margin:0">' + done + ' finished so far.</p>';
    function yt(id, label) {
      return (
        '<a class="btn" href="https://www.youtube.com/watch?v=' +
        id +
        '" target="_blank" rel="noopener">▶ ' +
        label +
        '</a>'
      );
    }
    body +=
      '<div class="card"><div class="nav"><button class="btn ghost small" data-act="craftgo" data-k="' +
      key +
      '" data-v="' +
      (view - 1) +
      '"' +
      (view <= 0 ? ' disabled' : '') +
      ' aria-label="Previous lesson">‹</button><div class="kicker" style="text-align:center">' +
      (les.skip
        ? 'Read first'
        : 'Lesson ' +
          L.lessons.slice(0, view + 1).filter(function (x) {
            return !x.skip;
          }).length +
          ' of ' +
          L.lessons.filter(function (x) {
            return !x.skip;
          }).length) +
      (view === idx ? ' · you are here' : '') +
      '</div><button class="btn ghost small" data-act="craftgo" data-k="' +
      key +
      '" data-v="' +
      (view + 1) +
      '"' +
      (view >= L.lessons.length - 1 ? ' disabled' : '') +
      ' aria-label="Next lesson">›</button></div>' +
      '<h3 style="margin-top:8px">' +
      esc(les.title) +
      '</h3>' +
      (les.forWho ? '<p class="small muted" style="margin:-4px 0 8px">' + esc(les.forWho) + '</p>' : '') +
      (les.video || les.video2
        ? '<div class="btns" style="margin:0 0 10px">' +
          (les.video ? yt(les.video, 'Watch the lesson') : '') +
          (les.video2 ? yt(les.video2, 'Watch along (live class)') : '') +
          '</div>'
        : '') +
      (les.intro ? '<p style="margin:0 0 8px"><i>' + esc(les.intro) + '</i></p>' : '') +
      (les.need ? '<p style="margin:0 0 8px"><b>You need:</b> ' + esc(les.need) + '</p>' : '') +
      (les.img
        ? les.img
            .map(function (im) {
              return (
                '<figure style="margin:8px 0"><img src="' +
                im.src +
                '" alt="' +
                esc(im.alt || '') +
                '" style="max-width:100%;border-radius:8px;background:#fff" loading="lazy"><figcaption class="small muted">' +
                esc(im.cap || '') +
                '</figcaption></figure>'
              );
            })
            .join('')
        : '') +
      (les.steps && les.steps.length
        ? '<ol style="margin:0;padding-left:22px;display:flex;flex-direction:column;gap:8px">' +
          les.steps
            .map(function (x) {
              return '<li>' + esc(x) + '</li>';
            })
            .join('') +
          '</ol>'
        : '') +
      (les.sections
        ? les.sections
            .map(function (sec) {
              return (
                '<h4 style="margin:14px 0 6px;font-size:16px">' +
                esc(sec.h) +
                '</h4><ol style="margin:0;padding-left:22px;display:flex;flex-direction:column;gap:6px">' +
                sec.list
                  .map(function (x) {
                    return '<li>' + esc(x) + '</li>';
                  })
                  .join('') +
                '</ol>'
              );
            })
            .join('')
        : '') +
      (les.text
        ? les.text
            .map(function (x) {
              return Array.isArray(x)
                ? '<p style="margin:8px 0"><b>' + esc(x[0]) + '.</b> ' + esc(x[1]) + '</p>'
                : '<p style="margin:8px 0">' + esc(x) + '</p>';
            })
            .join('')
        : '') +
      (les.links
        ? '<div class="btns" style="margin:10px 0 0">' +
          les.links
            .map(function (l) {
              return (
                '<a class="btn ghost small" href="' +
                esc(l[1]) +
                '" target="_blank" rel="noopener">' +
                esc(l[0]) +
                ' ↗</a>'
              );
            })
            .join('') +
          '</div>'
        : '') +
      (les.tip
        ? '<p class="small" style="background:var(--sunk);padding:8px 10px;border-radius:8px;margin:10px 0 0">' +
          esc(les.tip) +
          '</p>'
        : '') +
      (les.src ? '<p class="small muted" style="margin:10px 0 0">' + esc(les.src) + '</p>' : '') +
      '</div>';
    body += lessonPicsHTML(key + ':' + view, L.who);
    if (view === idx)
      body +=
        '<div class="btns"><button class="btn" data-act="craftdone" data-k="' +
        key +
        '">' +
        (les.skip ? 'I’ve read it ✓' : 'I finished this one ✓') +
        '</button></div>';
    else
      body +=
        '<div class="btns"><button class="btn ghost" data-act="crafthere" data-k="' +
        key +
        '" data-v="' +
        view +
        '">Make this my lesson</button><button class="btn ghost" data-act="craftgo" data-k="' +
        key +
        '" data-v="' +
        idx +
        '">Back to my lesson</button></div>';
    body += seqListHTML(
      'craft_' + key,
      L.lessons.map(function (x) {
        return x.title;
      }),
      { cur: idx, before: idx, go: 'craftgo', goK: key }
    );
    if (L.source && L.source !== les.src) body += '<p class="small muted">' + esc(L.source) + '</p>';
    return { title: L.title, who: who, body: body };
  }
  function lessonPicsHTML(pk, onlyWho) {
    var pics = (S.craftPics && S.craftPics[pk]) || [];
    var kids = onlyWho === 'emma' || onlyWho === 'emily' ? [onlyWho] : ['emma', 'emily'];
    var open = ui.picView;
    var h = '<div class="card"><h3 style="margin:0 0 6px">Finished work</h3>';
    if (open && open.k === pk) {
      var px = pics.filter(function (x) {
        return x.t === open.t;
      })[0];
      if (px)
        return (
          h +
          '<div class="pic">' +
          artImg(px.t, '') +
          '</div><p class="small muted" style="margin:6px 0">' +
          NM[px.who === 'emma' ? 'emma' : 'emily'] +
          (px.n ? ' · day ' + px.n : '') +
          '</p><div class="btns"><button class="btn ghost small" data-act="picview" data-k="' +
          pk +
          '">Back</button><button class="btn ghost small" data-act="picdel" data-k="' +
          pk +
          '" data-v="' +
          px.t +
          '">' +
          (ui.picDel === px.t ? 'Tap again to remove' : 'Remove photo') +
          '</button></div></div>'
        );
    }
    h += kids
      .map(function (w) {
        var mine = pics.filter(function (x) {
          return x.who === w;
        });
        return (
          '<div style="margin:6px 0"><div class="nav"><b style="color:var(--' +
          w +
          ')">' +
          NM[w === 'emma' ? 'emma' : 'emily'] +
          '</b><button class="btn ghost small" data-act="picadd" data-k="' +
          pk +
          '" data-who="' +
          w +
          '">📷 Add photo</button></div>' +
          (mine.length
            ? '<div class="thumbs" style="margin-top:6px">' +
              mine
                .map(function (x) {
                  return (
                    '<button data-act="picview" data-k="' +
                    pk +
                    '" data-v="' +
                    x.t +
                    '" aria-label="Open photo">' +
                    artImg(x.t, 'thumb') +
                    '</button>'
                  );
                })
                .join('') +
              '</div>'
            : '<p class="small muted" style="margin:4px 0 0">No photo yet.</p>') +
          '</div>'
        );
      })
      .join('');
    return h + '</div>';
  }
  function craftData(key) {
    return (C.crafts || {})[key];
  }
  function lessonsSheet(key) {
    var C2 = C.crafts || {};
    var real = key,
      top = '';
    function seg(opts, cur, act) {
      return (
        '<div class="seg" role="group" style="margin-bottom:4px">' +
        opts
          .map(function (o) {
            return (
              '<button data-act="' +
              act +
              '" data-v="' +
              o[0] +
              '" class="' +
              (o[0] === cur ? 'on' : '') +
              '" aria-pressed="' +
              (o[0] === cur) +
              '">' +
              esc(o[1]) +
              '</button>'
            );
          })
          .join('') +
        '</div>'
      );
    }
    if (key === 'brush') {
      real = (S.craftTrack && S.craftTrack.brush) || 'brush';
      top = seg(
        [
          ['brush', 'Brushwork videos (Hudson)'],
          ['brushm', 'Brush drawing (Mallam)'],
          ['brushpr', 'Parents’ Review steps']
        ],
        real,
        'brushtrack'
      );
    }
    if (key === 'needle') {
      var nw = ui.needleWho || (S.profile === 'emma' ? 'emma' : 'emily');
      real = 'needle_' + nw;
      top = seg(
        [
          ['emily', NM.emily],
          ['emma', NM.emma]
        ],
        nw,
        'needlewho'
      );
    }
    var L = C2[real];
    if (!L)
      return {
        title: 'Handicraft',
        who: 'together',
        body: '<div class="card"><p style="margin:0">The lessons for this handicraft are being added.</p></div>'
      };
    return craftSheet(real, L, top);
  }

  // ---------- videos kept on this iPad (picked once from Photos, stored in the app) ----------
  var vdb = null,
    vurls = {},
    vhave = {};
  function vopen() {
    if (vdb) return vdb;
    vdb = new Promise(function (res, rej) {
      try {
        var r = indexedDB.open('schooldays-videos', 1);
        r.onupgradeneeded = function () {
          r.result.createObjectStore('v');
        };
        r.onsuccess = function () {
          res(r.result);
        };
        r.onerror = function () {
          rej(r.error);
        };
      } catch (e) {
        rej(e);
      }
    });
    return vdb;
  }
  function vget(id) {
    return vopen().then(function (db) {
      return new Promise(function (res) {
        var q = db.transaction('v').objectStore('v').get(id);
        q.onsuccess = function () {
          res(q.result || null);
        };
        q.onerror = function () {
          res(null);
        };
      });
    });
  }
  function vput(id, blob) {
    return vopen().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction('v', 'readwrite');
        t.objectStore('v').put(blob, id);
        t.oncomplete = res;
        t.onerror = function () {
          rej(t.error);
        };
        t.onabort = function () {
          rej(t.error);
        };
      });
    });
  }
  function vdel(id) {
    return vopen().then(function (db) {
      return new Promise(function (res) {
        var t = db.transaction('v', 'readwrite');
        t.objectStore('v').delete(id);
        t.oncomplete = res;
        t.onerror = res;
      });
    });
  }
  function videoSlot(id, bundled) {
    return videoSlot0(id, bundled) + linkSlot(id);
  }
  function videoSlot0(id, bundled) {
    if (bundled && !vurls[id]) {
      // A video that comes with the app: play it from the app, and keep a copy on the iPad for offline use.
      if (vhave[id] === undefined) {
        vhave[id] = 'loading';
        vget(id)
          .then(function (b) {
            if (b) {
              vurls[id] = URL.createObjectURL(b);
              vhave[id] = true;
              refreshSheet();
            } else {
              vhave[id] = false;
              fetch(bundled)
                .then(function (r) {
                  return r.ok ? r.blob() : null;
                })
                .then(function (bl) {
                  if (bl) return vput(id, bl);
                })
                .catch(function () {});
            }
          })
          .catch(function () {
            vhave[id] = false;
          });
      }
      return (
        '<video src="' +
        esc(bundled) +
        '" controls playsinline preload="metadata" style="width:100%;border-radius:10px;background:#000;margin-top:8px"></video>'
      );
    }
    if (vurls[id] && bundled)
      return (
        '<video src="' +
        vurls[id] +
        '" controls playsinline preload="metadata" style="width:100%;border-radius:10px;background:#000;margin-top:8px"></video>'
      );
    if (vurls[id])
      return (
        '<div class="vid"><video src="' +
        vurls[id] +
        '" controls playsinline preload="metadata" style="width:100%;border-radius:10px;background:#000;margin-top:8px"></video><div class="btns" style="margin-top:6px"><button class="btn ghost small" data-act="vidpick" data-v="' +
        id +
        '">Change video</button><button class="btn ghost small" data-act="viddel" data-v="' +
        id +
        '">Remove</button></div></div>'
      );
    if (vhave[id] === undefined) {
      vhave[id] = 'loading';
      vget(id)
        .then(function (b) {
          if (b) {
            vurls[id] = URL.createObjectURL(b);
            vhave[id] = true;
          } else vhave[id] = false;
          refreshSheet();
        })
        .catch(function () {
          vhave[id] = false;
        });
    }
    if (vhave[id] === 'loading') return '<p class="small muted" style="margin:8px 0 0">Looking for the video…</p>';
    return (
      '<div class="card no-say" style="margin-top:8px;background:var(--sunk)"><p class="small" style="margin:0 0 8px">🎬 No video yet. Add it once from Photos and it stays in the app on this iPad, ready to play without wifi.</p><button class="btn small" data-act="vidpick" data-v="' +
      id +
      '">Add video from Photos</button><p class="small" data-vidmsg="' +
      id +
      '" style="margin:6px 0 0"></p></div>'
    );
  }
  var vpicker = document.createElement('input');
  vpicker.type = 'file';
  vpicker.accept = 'video/*';
  vpicker.hidden = true;
  document.body.appendChild(vpicker);
  vpicker.addEventListener('change', function () {
    var id = vpicker.getAttribute('data-for');
    var f = vpicker.files && vpicker.files[0];
    vpicker.value = '';
    if (!id || !f) return;
    var msg = document.querySelector('[data-vidmsg="' + id + '"]');
    if (msg) msg.textContent = 'Saving the video…';
    vput(id, f)
      .then(function () {
        if (vurls[id]) URL.revokeObjectURL(vurls[id]);
        vurls[id] = URL.createObjectURL(f);
        vhave[id] = true;
        toast('Video saved');
        refreshSheet();
      })
      .catch(function () {
        var m = document.querySelector('[data-vidmsg="' + id + '"]');
        if (m) {
          m.style.color = 'var(--warn)';
          m.textContent = 'The iPad did not have room to keep this video. Try a shorter video, or free up some space.';
        }
      });
  });

  // ---------- video links: paste a YouTube, TikTok or other link once; it syncs to every iPad ----------
  function ytId(u) {
    var m = String(u).match(
      /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/
    );
    return m ? m[1] : null;
  }
  function linkHost(u) {
    var m = String(u).match(/^https?:\/\/(?:www\.|m\.)?([^\/?#]+)/i);
    return m ? m[1] : u;
  }
  function linkSlot(id, label) {
    var L = (S.links && S.links[id]) || {},
      keys = Object.keys(L).sort();
    var h = '<div class="vlink">';
    keys.forEach(function (k) {
      var it = L[k],
        yid = ytId(it.u),
        // On a song page a YouTube link shows its video straight away (17 Dec, Mum), with no Play button to find.
        show = /^song_/.test(id),
        play = show || ui.linkPlay === id + '|' + k;
      h +=
        '<div class="vlink-row"><span class="small"><b>' +
        esc(it.t || (yid ? 'YouTube video' : linkHost(it.u))) +
        '</b> <span class="muted">' +
        esc(linkHost(it.u)) +
        '</span></span><span class="btns" style="margin:0">' +
        (yid && !show
          ? '<button class="btn small" data-act="linkplay" data-v="' +
            esc(id + '|' + k) +
            '">' +
            (play ? 'Close' : '▶ Play here') +
            '</button>'
          : '') +
        '<a class="btn ' +
        (yid ? 'ghost ' : '') +
        'small" style="text-decoration:none" href="' +
        esc(it.u) +
        '" target="_blank" rel="noopener">' +
        (yid ? 'Open in YouTube ↗' : '▶ Open video ↗') +
        '</a>' +
        '<button class="btn ghost small" data-act="linkdel" data-v="' +
        esc(id + '|' + k) +
        '">' +
        (ui.linkDel === id + '|' + k ? 'Tap again to remove' : 'Remove') +
        '</button></span></div>' +
        (play && yid
          ? '<div class="vlink-frame"><iframe src="https://www.youtube.com/embed/' +
            yid +
            '?playsinline=1&rel=0" title="' +
            esc(it.t || 'Video') +
            '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>'
          : '');
    });
    var d = (ui.linkDraft || {})[id] || {};
    h +=
      '<div class="vlink-add"><input type="url" inputmode="url" autocapitalize="off" autocorrect="off" id="lnk_' +
      esc(id) +
      '" data-link="' +
      esc(id) +
      '" value="' +
      esc(d.u || '') +
      '" placeholder="Paste a video link (YouTube, TikTok…)">' +
      '<input type="text" id="lnkt_' +
      esc(id) +
      '" data-linkt="' +
      esc(id) +
      '" value="' +
      esc(d.t || '') +
      '" placeholder="Name (optional)">' +
      '<button class="btn small" data-act="linkadd" data-v="' +
      esc(id) +
      '">' +
      (keys.length ? '＋ Add another link' : '＋ Save link') +
      '</button></div>' +
      '<p class="small muted" style="margin:4px 0 0">' +
      (label || 'Links are saved to the family account, so they show on every iPad. They need internet to play.') +
      '</p></div>';
    return h;
  }
  function linkAct(act, v) {
    var a, id, k;
    if (act === 'linkadd') {
      id = v;
      var inp = document.getElementById('lnk_' + id),
        tin = document.getElementById('lnkt_' + id),
        u = inp ? inp.value.trim() : '';
      if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u;
      if (!/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(u)) {
        toast('That doesn’t look like a link');
        return;
      }
      S.links = S.links || {};
      (S.links[id] || (S.links[id] = {}))[String(Date.now())] = { u: u, t: tin ? tin.value.trim() : '' };
      if (ui.linkDraft) delete ui.linkDraft[id];
      save();
      toast('Link saved');
      refreshSheet();
    } else if (act === 'linkplay') {
      ui.linkPlay = ui.linkPlay === v ? null : v;
      refreshSheet();
    } else if (act === 'linkdel') {
      if (ui.linkDel !== v) {
        ui.linkDel = v;
        refreshSheet();
        return;
      }
      ui.linkDel = null;
      a = v.split('|');
      id = a[0];
      k = a[1];
      if (S.links && S.links[id]) {
        delete S.links[id][k];
        save();
      }
      refreshSheet();
    }
  }
  function linksSheet(id) {
    var label = id;
    (function walk(o) {
      if (Array.isArray(o)) o.forEach(walk);
      else if (o && typeof o === 'object') {
        if (o.id === id && o.label) label = o.label;
        for (var k in o) if (typeof o[k] === 'object') walk(o[k]);
      }
    })(C.lists);
    return {
      title: label,
      who: 'together',
      body:
        '<div class="card"><h3 style="margin-top:0">Videos for ' +
        esc(label) +
        '</h3>' +
        linkSlot('item_' + id) +
        '</div>'
    };
  }

  // ---------- stretching ----------
  function stretchSheet(tickId) {
    var st = C.stretch.steps;
    var i = Math.max(0, Math.min(st.length - 1, ui.stretchStep || 0));
    var step = st[i];
    var body =
      '<div class="card pic"><div class="nav"><span class="kicker">Step ' +
      (i + 1) +
      ' of ' +
      st.length +
      '</span>' +
      (step.secs
        ? '<button class="timer" data-act="timer" data-id="stretch-' +
          i +
          '" data-mins="' +
          step.secs / 60 +
          '" data-label="⏱ ' +
          step.secs +
          ' sec">⏱ ' +
          step.secs +
          ' sec</button>'
        : '') +
      '</div>' +
      '<h3>' +
      esc(step.title) +
      (step.sides ? ' <span class="small muted">(each side)</span>' : '') +
      '</h3>' +
      '<img src="' +
      esc(step.img) +
      '" alt="' +
      esc(step.title) +
      ' instructions from the leaflet" style="background:#fff">' +
      '</div><div class="nav"><button class="btn ghost" data-act="stretchstep" data-d="-1"' +
      (i === 0 ? ' disabled' : '') +
      '>‹ Back</button>' +
      (i < st.length - 1
        ? '<button class="btn" data-act="stretchstep" data-d="1">Next: ' + esc(st[i + 1].title) + ' ›</button>'
        : tickButton(tickId, 'Stretching done', 'All done ✓')) +
      '</div>' +
      '<div class="card"><ul class="list">' +
      st
        .map(function (x, k) {
          return (
            '<li class="' +
            (k === i ? 'cur' : '') +
            '"><span>' +
            (k + 1) +
            '. ' +
            esc(x.title) +
            '</span><button class="btn ghost small" data-act="stretchgo" data-v="' +
            k +
            '">Go</button></li>'
          );
        })
        .join('') +
      '</ul><p class="small muted">' +
      esc(C.stretch.source) +
      '</p></div>';
    return { title: 'Stretching', who: 'together', body: body };
  }

  // ---------- readings ----------
  function readingIndex(key) {
    var R = C.readings[key];
    var p = S.ptr['reading_' + key];
    if (!p) {
      p = S.ptr['reading_' + key] = { i: Math.max(0, R.contents.indexOf(R.start)) };
      save();
    }
    return Math.max(0, Math.min(R.contents.length - 1, p.i));
  }
  function readingSheet(key) {
    var R = C.readings[key];
    if (R.pending)
      return {
        title: esc(R.label),
        who: 'together',
        body:
          '<div class="card"><div class="kicker">' +
          esc(R.label) +
          '</div><h3>' +
          esc(R.book) +
          '</h3><p style="margin:0">' +
          esc(R.pending) +
          '</p></div>'
      };
    var i = readingIndex(key);
    var title = R.contents[i];
    var ch = R.chapters[title];
    var body =
      '<div class="card"><div class="kicker">' +
      esc(R.author) +
      ' · ' +
      esc(R.book) +
      ' · chapter ' +
      (i + 1) +
      ' of ' +
      R.contents.length +
      '</div><h3>' +
      esc(title) +
      '</h3>';
    if (!ch) body += '<p class="muted" style="margin:0">This chapter has not been added to the app yet.</p></div>';
    else {
      var paras = ch.text.split(/\n\s*\n/);
      var photos = ch.photos || [];
      body +=
        '<div class="bible-text" style="display:flex;flex-direction:column;gap:10px">' +
        paras
          .map(function (pp) {
            var h = '<p style="margin:0;white-space:pre-line">' + esc(pp) + '</p>';
            photos
              .filter(function (ph) {
                return ph.after === pp.trim();
              })
              .forEach(function (ph) {
                h +=
                  '<figure class="pic" style="margin:6px 0"><img src="' +
                  esc(ph.img) +
                  '" alt="' +
                  esc(ph.caption) +
                  '" loading="lazy" data-fallback="This photo could not load."><figcaption class="small" style="font-family:var(--f-body);margin-top:6px">' +
                  esc(ph.caption) +
                  ' <span class="muted">' +
                  esc(ph.credit) +
                  '</span></figcaption></figure>';
              });
            return h;
          })
          .join('') +
        '</div></div>';
      if (ch.local && ch.local.length)
        body +=
          '<div class="card"><div class="kicker">Here in Singapore</div>' +
          ch.local
            .map(function (n) {
              return (
                '<h3 style="font-size:18px;margin-top:10px">' +
                esc(n.title) +
                '</h3><p style="margin:0">' +
                esc(n.text) +
                '</p>'
              );
            })
            .join('') +
          (ch.refs
            ? '<p class="small muted" style="margin-top:10px">Sources: ' + esc(ch.refs.join('; ')) + '.</p>'
            : '') +
          '</div>';
    }
    body +=
      narrBtn('read:' + key + ':' + i, R.label + ' · ' + title) +
      (ch ? '<div class="btns">' + cwBtn('read:' + key + ':' + i) + '</div>' : '');
    body +=
      '<div class="nav"><button class="btn ghost small" data-act="readstep" data-k="' +
      key +
      '" data-d="-1">‹ Previous chapter</button><button class="btn small" data-act="readstep" data-k="' +
      key +
      '" data-d="1">Finished · next chapter ›</button></div>' +
      seqListHTML('reading_' + key, R.contents, { unit: 'chapter', cur: i, read: true }) +
      '<p class="small muted">' +
      esc(R.source) +
      '</p>';
    return { title: esc(R.label), who: 'together', body: body };
  }

  // ---------- PINs (kept in the synced state) and the hook the sync module uses ----------
  var PIN_WHO = { emma: NM.emma, emily: NM.emily, mum: 'Mum' };
  function pinFor(profile) {
    return { emma: 'emma', emily: 'emily', together: 'mum', all: 'mum' }[profile] || 'mum';
  }
  function hasPin(who) {
    return !!(S.pins && S.pins[who] && S.pins[who].h);
  }
  function sha(text) {
    try {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (b) {
        return Array.prototype.map
          .call(new Uint8Array(b), function (x) {
            return ('0' + x.toString(16)).slice(-2);
          })
          .join('');
      });
    } catch (e) {
      return Promise.resolve(text);
    }
  }
  var pinLock = { n: 0, until: 0 };
  // Ask for a PIN, then run `then`. mode 'check' or 'set' (enter twice).
  function askPin(who, mode, then) {
    ui.pin = { who: who, mode: mode || 'check', then: then, a: '', first: null, msg: '' };
    openSheet('pin');
  }
  function pinSheet() {
    var P = ui.pin;
    var title =
      P.mode === 'set'
        ? P.first == null
          ? 'New PIN for ' + PIN_WHO[P.who]
          : 'Type it again'
        : PIN_WHO[P.who] + '’s PIN';
    var dots = '';
    for (var k = 0; k < 4; k++)
      dots += '<span class="box' + (k < P.a.length ? ' f' : '') + '" style="width:44px;height:44px"></span>';
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
    var body =
      '<div class="card" style="display:flex;flex-direction:column;align-items:center;gap:14px"><h3 style="margin:0">' +
      esc(title) +
      '</h3><div class="boxes">' +
      dots +
      '</div>' +
      '<p class="small" style="margin:0;min-height:1.4em;color:var(--warn)">' +
      esc(P.msg) +
      '</p>' +
      '<div style="display:grid;grid-template-columns:repeat(3,72px);gap:10px">' +
      keys
        .map(function (k) {
          return k
            ? '<button class="btn ghost" style="height:64px;font-size:24px" data-act="pinkey" data-v="' +
                k +
                '">' +
                k +
                '</button>'
            : '<span></span>';
        })
        .join('') +
      '</div></div>';
    return {
      title: P.mode === 'set' ? 'Set a PIN' : 'Who is this?',
      who: P.who === 'emily' ? 'emily' : P.who === 'emma' ? 'emma' : 'together',
      body: body
    };
  }
  function pinKey(k) {
    var P = ui.pin;
    if (!P) return;
    if (Date.now() < pinLock.until) {
      P.msg = 'Too many tries. Wait ' + Math.ceil((pinLock.until - Date.now()) / 1000) + ' seconds.';
      refreshSheet();
      return;
    }
    if (k === '⌫') P.a = P.a.slice(0, -1);
    else if (P.a.length < 4) P.a += k;
    P.msg = '';
    if (P.a.length < 4) {
      refreshSheet();
      return;
    }
    var entered = P.a;
    P.a = '';
    if (P.mode === 'set') {
      if (P.first == null) {
        P.first = entered;
        refreshSheet();
        return;
      }
      if (P.first !== entered) {
        P.first = null;
        P.msg = 'Those didn’t match. Start again.';
        refreshSheet();
        return;
      }
      var salt = Math.random().toString(36).slice(2, 10);
      sha(salt + entered).then(function (h) {
        S.pins = S.pins || {};
        S.pins[P.who] = { s: salt, h: h };
        save();
        toast(PIN_WHO[P.who] + '’s PIN is set');
        var t = P.then;
        ui.pin = null;
        closeSheet(true);
        if (t) t();
      });
      return;
    }
    var rec = S.pins && S.pins[P.who];
    if (!rec) {
      var t0 = P.then;
      ui.pin = null;
      closeSheet(true);
      if (t0) t0();
      return;
    }
    sha(rec.s + entered).then(function (h) {
      if (h === rec.h) {
        pinLock.n = 0;
        var t = P.then;
        ui.pin = null;
        closeSheet(true);
        if (t) t();
      } else {
        pinLock.n++;
        if (pinLock.n >= 5) {
          pinLock.until = Date.now() + 60000;
          pinLock.n = 0;
        }
        P.msg = 'That PIN isn’t right.';
        refreshSheet();
      }
    });
  }
  // The sync module (sync.js) talks to the app through this.
  window.SD = {
    state: function () {
      return S;
    },
    stored: function () {
      try {
        localStorage.setItem(KEY, JSON.stringify(S));
      } catch (e) {}
    },
    replace: function (obj) {
      S = obj;
      Object.keys(defaults).forEach(function (k) {
        if (S[k] === undefined) S[k] = defaults[k];
      });
    },
    redraw: function () {
      var a = document.activeElement;
      var typing = a && (a.tagName === 'TEXTAREA' || a.tagName === 'INPUT');
      if (typing) return;
      if (window.SDdrawing) {
        window.SDredrawWanted = 1; // she is writing on a board: wait until the pen lifts
        return;
      }
      render();
      if (ui.sheet && ui.sheet !== 'pin') refreshSheet();
    },
    toast: function (m) {
      toast(m);
    },
    signedIn: function () {
      ui.blobErr = null;
      blobPump();
    }
  };
  function syncCardHTML() {
    var Y = window.SDsync;
    var body = '<div class="card"><h3>Sync between devices</h3>';
    if (!Y)
      return (
        body +
        '<p class="small muted" style="margin:0">Syncing is starting up. If this stays, open the app with internet once.</p></div>'
      );
    var st = Y.status();
    if (!st.available)
      return (
        body +
        '<p class="small muted" style="margin:0">' +
        esc(st.note || 'Syncing works in the family web address of the app.') +
        '</p></div>'
      );
    if (st.user) {
      body +=
        '<p style="margin:0 0 6px">✓ Signed in as <b>' +
        esc(st.user) +
        '</b>. ' +
        (st.online
          ? 'Ticks and progress are shared between all your devices.'
          : 'Offline now: changes are kept and will sync when there is internet.') +
        '</p>' +
        '<p class="small muted" style="margin:0 0 8px">' +
        (st.pending
          ? st.pending + ' change' + (st.pending > 1 ? 's' : '') + ' waiting to sync. '
          : 'Everything is synced. ') +
        (st.last
          ? 'Last sync ' + new Date(st.last).toLocaleTimeString('en-SG', { hour: 'numeric', minute: '2-digit' }) + '.'
          : '') +
        '</p>' +
        '<div class="btns"><button class="btn ghost small" data-act="syncout">Sign this device out</button></div>';
    } else {
      body +=
        '<p class="small" style="margin:0 0 8px">Sign this device in to the family account once. After that it stays signed in and the girls only use their PINs.</p>' +
        '<div style="display:flex;flex-direction:column;gap:8px;max-width:420px"><input type="text" id="sync-email" autocomplete="username" inputmode="email" autocapitalize="off" placeholder="Family email" value="' +
        esc(st.lastEmail || '') +
        '"><input type="password" id="sync-pass" autocomplete="current-password" placeholder="Family app password"></div>' +
        '<p class="small" id="sync-msg" style="margin:6px 0;color:var(--warn)">' +
        esc(st.error || '') +
        '</p>' +
        '<div class="btns"><button class="btn small" data-act="syncin">Sign in</button><button class="btn ghost small" data-act="syncnew">First time: create the family account</button></div>' +
        '<p class="small muted" style="margin:8px 0 0">Use a new password just for this app, at least 8 characters, not your Gmail password.</p>';
    }
    return body + '</div>';
  }
  function pinCardHTML() {
    var rows = ['mum', 'emma', 'emily']
      .map(function (w) {
        return (
          '<li><span><b>' +
          PIN_WHO[w] +
          '</b> · <span class="muted">' +
          (hasPin(w) ? 'PIN set' : 'no PIN yet') +
          '</span></span><span class="btns" style="flex:none"><button class="btn ghost small" data-act="pinset" data-v="' +
          w +
          '">' +
          (hasPin(w) ? 'Change' : 'Set PIN') +
          '</button>' +
          (hasPin(w) ? '<button class="btn ghost small" data-act="pinrm" data-v="' + w + '">Remove</button>' : '') +
          '</span></li>'
        );
      })
      .join('');
    return (
      '<div class="card"><h3>PINs</h3><p class="small muted" style="margin:0 0 8px">' + NM.emma + ' and ' + NM.emily + ' type their PIN to open their own list. Mum’s PIN guards this Grown-ups page and the Together and Everything lists. PINs are shared by all your synced devices.</p><ul class="list">' +
      rows +
      '</ul></div>'
    );
  }

  // ---------- whole books: Aesop, 中国寓言, Blue Fairy Book, Our Island Story, Elementary Geography ----------
  var BK = window.BOOKS || {};
  // The older girl reads the same Chinese books herself, with her own place in each book.
  ['zh', 'xgw', 'cy', 'jr', 'ssj', 'sj', 'ss', 'qjs', 'gs', 'sh'].forEach(function (k) {
    if (BK[k] && !BK[k + 'E'])
      BK[k + 'E'] = {
        label: BK[k].label,
        book: BK[k].book,
        unit: BK[k].unit,
        source: BK[k].source,
        items: BK[k].items
      };
  });
  // The older girl reads Our Island Story too, with her own place in it.
  if (BK.island && !BK.islandE)
    BK.islandE = {
      label: BK.island.label,
      book: BK.island.book,
      author: BK.island.author,
      unit: BK.island.unit,
      source: BK.island.source,
      items: BK.island.items,
      who: 'emma'
    };
  var ZH_BOOK = /^(zh|xgw|cy|jr|ssj|sj|ss|qjs|gs|sh)E?$/;
  var ZH_EN = [
    "A farmer in the state of Song had a tree stump in his field. A hare running past hit the stump, broke its neck and died. So the farmer put down his plough and waited by the stump, hoping to get another hare. He never got one, and all Song laughed at him. Han Feizi says that ruling today's people with the old kings' ways is the same kind of thing as waiting by the stump.",
    'A man of Song worried that his young rice plants were growing too slowly, so he pulled each one up a little. He came home worn out and said, "I am so tired today! I helped the plants grow." His son ran to look, and the plants had all withered. Mencius says that few people do not try to hurry their plants: some give up and do not even weed them, and some pull them up, which does no good and does them harm.',
    'A man of Chu was crossing the river when his sword fell from the boat into the water. He quickly cut a mark on the side of the boat and said, "This is where my sword fell." When the boat stopped, he jumped into the water at the mark to look for it. The boat had moved, but the sword had not.',
    'When the house of Fan fell, a man found a great bell and wanted to carry it off, but it was too big. He smashed it with a hammer, and it rang out. Afraid that others would hear and take it, he covered his own ears.',
    'A man of Chu who sold shields and spears boasted that his shield was so strong nothing could pierce it, and that his spear was so sharp it could pierce anything. Someone asked, "What if your spear struck your shield?" He had no answer.',
    'A man of Zheng measured his foot at home to buy shoes, then left the measurement on his seat. At the market he found he had forgotten it and went home to fetch it. By the time he came back the market had closed. Someone asked why he did not just try the shoes on. He said he trusted the measurement more than his own feet.',
    'A man in Chu gave his servants a jug of wine. They agreed that whoever drew a snake on the ground first would drink it. The first to finish held the jug in his left hand and began adding feet to his snake with his right. Before he was done, another man finished, took the jug and said, "Snakes have no feet! How can you give it feet?" and drank the wine.',
    'A tiger caught a fox. The fox said Heaven had made him leader of all the animals, and told the tiger to walk behind him and see. Every animal that saw them ran away. The tiger did not know they were afraid of him, and thought they were afraid of the fox.',
    'A clam opened its shell in the sun and a snipe pecked at it, so the clam shut on the bird\'s beak. The snipe said, "If it doesn\'t rain today or tomorrow, there will be a dead clam." The clam said, "If I don\'t let you go today or tomorrow, there will be a dead snipe." Neither would let go, and a fisherman came by and caught them both.',
    'King Xuan of Qi liked to hear the yu played by three hundred musicians together. Mr. Nanguo asked to play for him and was paid like the others. When the king died, the next king liked to hear them play one at a time, and Mr. Nanguo ran away.',
    'A man of Chu went to Zheng to sell a pearl. He made a box for it of precious wood, perfumed it and decorated it with jewels and jade. A man of Zheng bought the box and gave back the pearl. The man of Chu was good at selling boxes, but not at selling pearls.',
    'Lord Ye loved dragons and had them painted and carved all over his house. A real dragon heard of it and came down, putting its head in at the window and its tail into the hall. Lord Ye ran away in terror. He did not really love dragons, only things that looked like dragons.',
    "A man lost his axe and suspected his neighbour's son. The way the boy walked, his face, his words and everything he did looked like a thief's. Later the man found the axe while digging in the valley. When he saw the boy again, nothing he did looked like a thief's at all.",
    'A young man from Shouling went to Handan to learn the way people walked there. He did not learn it, forgot his own way of walking too, and had to crawl home.',
    'An old man of Song loved his monkeys, but food ran short. He said, "I\'ll give you three acorns in the morning and four in the evening." The monkeys stood up in anger. Then he said, "Four in the morning and three in the evening." The monkeys lay down, pleased. Nothing had really changed, yet they were angry and then happy.',
    'A man was driving north, though he wanted to go to Chu in the south. He said his horse was good, he had plenty of money and his driver was skilled. "The better these are," he was told, "the farther you will be from Chu."',
    'Geng Lei told the King of Wei he could bring down a bird just by pulling his bowstring. A wild goose flew over from the east, he plucked the string, and it fell. He explained that it flew slowly and cried sadly, because an old wound hurt and it had long been away from its flock. At the sound of the string it flew up in fright, the wound opened, and it fell.',
    'A man of Qi worried that the sky would fall and the earth would sink, so much that he could not eat or sleep. Another man went to explain that the sky is only gathered air, the sun, moon and stars are only shining things in it, and the earth is only heaped-up soil. Both men were relieved and very happy.',
    "Zengzi's wife was going to market and their son cried to go with her. She told him to go home and she would kill the pig for him when she came back. When she returned, Zengzi went to catch the pig. She said she had only been joking. Zengzi said a parent must not joke like that with a child: if a mother deceives her child, the child learns to deceive and stops trusting her. So he killed the pig and cooked it for the boy.",
    'Yi Qiu was the best go player in the land. He taught two pupils. One gave it his whole attention and listened only to Yi Qiu. The other listened too, but kept thinking that a swan was coming and of taking his bow to shoot it. He did not learn as well as the first. Was it because he was less clever? No, it was not.',
    'An old man near the border lost his horse, which ran off to the Hu people. When people came to comfort him, his father said, "Who says this is not good luck?" Months later the horse came back with a fine Hu horse. When people congratulated him, the father said, "Who says this is not bad luck?" His son loved riding, fell and broke his leg. People came to comfort him, and the father said, "Who says this is not good luck?" A year later the Hu invaded, the strong young men all went to fight, and nine in ten of the border people died. Because the son was lame, father and son were both spared.',
    'Confucius met two boys arguing about the sun. One said it is nearer at sunrise, because it looks as big as a carriage cover then and as small as a plate at noon. The other said it is nearer at noon, because sunrise feels cool and noon feels as hot as putting your hand in hot water. Confucius could not say who was right, and the boys laughed, "Who says you know so much?"',
    'A frog in a shallow well boasted to a great turtle from the Eastern Sea how happy he was in his little well, and invited him in. The turtle could not even get one leg in. He told the frog that the sea was so wide and deep that years of floods or droughts never changed it. The frog was astonished and did not know what to say.',
    'There had never been a donkey in Qian until someone brought one by boat and left it at the foot of a hill. A tiger thought the big animal was some kind of god and watched it from the woods. When it brayed, the tiger fled in fear. Slowly it got used to the donkey and came closer and closer, until the donkey lost its temper and kicked it. The tiger was pleased: "So that is all it can do!" It leapt on the donkey and ate it. Liu Zongyuan ends by saying that if the donkey had not shown how little it could do, the tiger would never have dared to eat it.',
    "Old Yugong, nearly ninety, lived facing two great mountains that blocked the way. He set out with his family to dig them away, carrying the earth and stones to the sea. A neighbour's young boy came skipping to help. A wise old man laughed at him, but Yugong said that his sons and grandsons would go on digging for ever, while the mountains would never grow taller. The gods heard, Heaven was moved by his determination, and the mountains were carried away."
  ];
  var PICKED = { blue: true }; // books read as chosen stories in ~10-minute parts, not in order
  var PART_WORDS = 1300; // parts of at most ~10 minutes reading aloud at ~130 words a minute
  function bookIndex(key) {
    var B = BK[key];
    if (!B) return 0;
    var p = S.ptr['book_' + key] || (S.ptr['book_' + key] = { i: 0 });
    return Math.max(0, Math.min(B.items.length - 1, p.i || 0));
  }
  function readMap(key) {
    var r = S.ptr['read_' + key];
    if (!r || !r.m) {
      r = S.ptr['read_' + key] = { m: {} };
    }
    return r.m;
  }
  // A book that moved to a new key keeps her place and her ticks, once.
  // The younger girl's Hillyer was a chapter list from Mum's copy (AO chapters 47, 49-53); now the whole 1924 text, where they are Stories 45, 47-51.
  var BOOK_MOVES = [{ from: 'hillyerHM', to: 'hillyer24M', map: [45, 47, 48, 49, 50, 51], start: 45 }];
  function bookMoves() {
    var changed = false;
    BOOK_MOVES.forEach(function (mv) {
      if (!BK[mv.to] || S.ptr['moved_' + mv.from]) return;
      var old = (S.ptr['read_' + mv.from] || {}).m || {},
        m = readMap(mv.to);
      Object.keys(old).forEach(function (i) {
        var j = mv.map[+i];
        if (j != null && m[j] == null) m[j] = old[i];
      });
      if (!S.ptr['book_' + mv.to]) {
        var oi = (S.ptr['book_' + mv.from] || {}).i;
        S.ptr['book_' + mv.to] = { i: oi != null && mv.map[oi] != null ? mv.map[oi] : mv.start };
      }
      S.ptr['moved_' + mv.from] = 1;
      changed = true;
    });
    if (changed) save();
  }
  function blockWords(b) {
    return String(b.p || b.verse || b.lines || '')
      .split(/\s+/)
      .filter(Boolean).length;
  }
  var PARTS = {};
  function partsOf(key, i) {
    var k = key + ':' + i;
    if (PARTS[k]) return PARTS[k];
    var blocks = BK[key].items[i].blocks;
    var total = blocks.reduce(function (t, b) {
      return t + blockWords(b);
    }, 0);
    var n = Math.max(1, Math.ceil(total / PART_WORDS));
    var target = total / n;
    var parts = [[]],
      acc = 0;
    blocks.forEach(function (b, j) {
      parts[parts.length - 1].push(b);
      acc += blockWords(b);
      var next = blocks[j + 1];
      if (next && !next.img && parts.length < n && acc >= target * parts.length) parts.push([]);
    });
    PARTS[k] = parts.map(function (bl) {
      var w = bl.reduce(function (t, b) {
        return t + blockWords(b);
      }, 0);
      return { blocks: bl, mins: Math.max(1, Math.round(w / 130)) };
    });
    return PARTS[k];
  }
  function selState(key) {
    var s = S.ptr['sel_' + key];
    if (!s || !s.list) {
      s = S.ptr['sel_' + key] = { list: [], read: {}, cur: null };
    }
    return s;
  }
  function selCurrent(key, unreadOnly) {
    var s = selState(key);
    if (s.cur && !(unreadOnly && s.read[s.cur])) {
      var c = s.cur.split(':');
      var ci = +c[0],
        cp = +c[1];
      if (s.list.indexOf(ci) >= 0 && cp < partsOf(key, ci).length) return { i: ci, p: cp };
    }
    for (var a = 0; a < s.list.length; a++) {
      var P = partsOf(key, s.list[a]);
      for (var q = 0; q < P.length; q++) if (!s.read[s.list[a] + ':' + q]) return { i: s.list[a], p: q };
    }
    return s.list.length
      ? { i: s.list[s.list.length - 1], p: partsOf(key, s.list[s.list.length - 1]).length - 1, allDone: true }
      : null;
  }
  function storyReadCount(key, i) {
    var s = selState(key),
      P = partsOf(key, i),
      n = 0;
    for (var q = 0; q < P.length; q++) if (s.read[i + ':' + q]) n++;
    return n;
  }
  function zhEnT(key, t) {
    var z = (window.ZHEN || {})[String(key).replace(/E$/, '') + ':' + t];
    return z && z.t ? z.t : '';
  }
  function bookPeek(key) {
    if (key === 'fables') key = 'aesop';
    var B = BK[key];
    if (!B) return '';
    if (PICKED[key]) {
      var c = selCurrent(key, true);
      if (!c) return 'Choose the tales to read';
      if (c.allDone) return 'All chosen tales read · choose more';
      var P = partsOf(key, c.i);
      return B.items[c.i].title + (P.length > 1 ? ' · part ' + (c.p + 1) + ' of ' + P.length : '');
    }
    if (!B.items.length) {
      var pg0 = (S.ptr['page_' + key] || {}).p;
      return B.book + (pg0 ? ' · from page ' + pg0 : '');
    }
    var t0 = B.items[bookIndex(key)].title,
      e0 = zhEnT(key, t0);
    return t0 + (e0 ? ' · ' + e0 : '');
  }
  // "Here in Singapore": notes beside the book's text (data/local-notes.js), never in place of it
  // Mum's notes, comments and reminders for a girl on one page (a maths step or a book chapter). Mum writes them
  // behind her PIN; the girl sees them on that page. key names the girl and the page.
  function mnRec() { S.mnote = S.mnote || {}; return S.mnote; }
  function mumFresh() { return ui.mumAt && Date.now() - ui.mumAt < 30 * 60000; }
  function mnoteHTML(key, showAdd) {
    var t = mnRec()[key];
    if (ui.mnEdit === key)
      return '<div class="card" style="background:#fff7d6;border-color:#e8c96a"><div class="kicker">Note from Mum</div><textarea id="mn-text" class="input" rows="3" style="width:100%;font-size:17px" placeholder="A comment, a reminder, something to look out for…">' + esc(t || '') + '</textarea>' +
        '<div class="btns" style="margin-top:6px"><button class="btn small" data-act="mn-save" data-v="' + esc(key) + '">Save</button><button class="btn ghost small" data-act="mn-cancel">Cancel</button>' + (t ? '<button class="btn ghost small" data-act="mn-del" data-v="' + esc(key) + '">Remove the note</button>' : '') + '</div></div>';
    if (t)
      return '<div class="card" style="background:#fff7d6;border-color:#e8c96a"><div class="kicker">📝 Note from Mum</div><p style="margin:0;white-space:pre-wrap;font-size:17px">' + esc(t) + '</p>' + (showAdd ? '<button class="btn ghost small" style="margin-top:6px" data-act="mn-edit" data-v="' + esc(key) + '">Change</button>' : '') + '</div>';
    return showAdd ? '<p style="margin:6px 0"><button class="btn ghost small" data-act="mn-edit" data-v="' + esc(key) + '">📝 Mum: add a note here</button></p>' : '';
  }
  function localHTML(key, i) {
    var L = window.LOCAL && window.LOCAL[key] && window.LOCAL[key][i];
    if (!L || !L.notes || !L.notes.length) return '';
    return (
      '<div class="card"><div class="kicker">Here in Singapore' + srcTag('note by Claude', 'Written by Claude for this book, checked against the sources named below') + '</div>' +
      L.notes.map(function (n) { return '<h3 style="font-size:18px;margin-top:10px">' + esc(n.title) + '</h3><p style="margin:0">' + esc(n.text) + '</p>'; }).join('') +
      (L.refs && L.refs.length ? '<p class="small muted" style="margin-top:10px">Checked against: ' + esc(L.refs.join('; ')) + '.</p>' : '') +
      '</div>'
    );
  }
  function blockHTML(b) {
    if (b.p != null) return '<p style="margin:0">' + esc(b.p) + '</p>';
    if (b.verse != null)
      return '<p style="margin:0 0 0 1.2em;white-space:pre-line;font-style:italic">' + esc(b.verse) + '</p>';
    if (b.img)
      return (
        '<figure class="pic bpic" style="margin:6px 0"><img src="' +
        esc(b.img) +
        '" alt="' +
        esc(b.caption || 'Picture from the book') +
        '" loading="lazy" data-act="zoompic" data-fallback="This picture could not load.">' +
        (b.caption
          ? '<figcaption class="small muted" style="font-family:var(--f-body);margin-top:6px;text-align:center">' +
            esc(b.caption) +
            '</figcaption>'
          : '') +
        '</figure>'
      );
    if (b.lines != null)
      return (
        '<p style="margin:0;white-space:pre-line">' +
        (b.sp ? '<b>' + esc(b.sp) + '.</b>\n' : '') +
        esc(b.lines) +
        '</p>'
      );
    if (b.dir) return '<p class="muted" style="margin:0;font-style:italic">[' + esc(b.dir) + ']</p>';
    // a picture's caption or a footnote, kept where the book has it (the picture itself is not in the app)
    if (b.cap) return '<p class="small muted" style="margin:0;padding-left:10px;border-left:3px solid #ddd">' + esc(b.cap) + '</p>';
    if (b.sub) return '<h3 style="font-size:19px;margin:8px 0 0">' + esc(b.sub) + '</h3>';
    if (b.part) return '<div class="kicker" style="margin-top:4px">' + esc(b.part) + '</div>';
    if (b.by) return '<p class="small muted" style="margin:0;text-align:right">' + esc(b.by) + '</p>';
    return '';
  }
  // Books read in order (Aesop, 中国寓言, Our Island Story, Elementary Geography): previous / finished, plus a list with read marks.
  function bookNav(key, B, i) {
    var u = B.unit || 'chapter';
    var rm = readMap(key);
    var nRead = Object.keys(rm).length;
    var isRead = !!rm[i];
    return (
      '<div class="row' +
      (isRead ? ' done' : '') +
      '" style="border:1px solid var(--line);border-radius:var(--r)"><button class="check" data-act="bookread" data-k="' +
      key +
      '" data-v="' +
      i +
      '" aria-pressed="' +
      isRead +
      '" aria-label="Mark as read">✓</button><button class="lbl" data-act="bookread" data-k="' +
      key +
      '" data-v="' +
      i +
      '"><b>' +
      (ZH_BOOK.test(key) ? (isRead ? '读过了 ✓' : '读完了就打勾') : isRead ? 'Read ✓' : 'Tick when read') +
      '</b><span class="meta">' +
      nRead +
      ' of ' +
      B.items.length +
      ' read in this book</span></button></div>' +
      '<div class="nav"><button class="btn ghost small" data-act="bookstep" data-k="' +
      key +
      '" data-d="-1"' +
      (i === 0 ? ' disabled' : '') +
      '>' +
      (ZH_BOOK.test(key) ? '‹ 上一篇' : '‹ Previous') +
      '</button>' +
      '<button class="btn small" data-act="bookstep" data-k="' +
      key +
      '" data-d="1"' +
      (i >= B.items.length - 1 ? ' disabled' : '') +
      '>' +
      (ZH_BOOK.test(key) ? '下一篇 ›' : 'Next ' + esc(u) + ' ›') +
      '</button></div>' +
      '<details class="card"' +
      (ui.bookListOpen === key ? ' open' : '') +
      '><summary style="cursor:pointer;font-weight:800" data-act="booklist" data-k="' +
      key +
      '">All ' +
      B.items.length +
      ' in this book · ' +
      nRead +
      ' read · jump to one</summary><p class="small muted" style="margin:6px 0 0">“Read up to here” ticks that ' +
      esc(u) +
      ' and every one before it.</p><ol class="list" style="margin-top:10px">' +
      B.items
        .map(function (it, k) {
          var r = !!rm[k];
          return (
            '<li class="' +
            (k === i ? 'cur' : '') +
            '"><span>' +
            (r ? '<b style="color:var(--who)">✓</b> ' : '') +
            (k + 1) +
            '. ' +
            esc(it.title) +
            (zhEnT(key, it.title) ? ' <span class="small muted">' + esc(zhEnT(key, it.title)) + '</span>' : '') +
            '</span><span class="btns" style="flex:none"><button class="btn ghost small" data-act="bookupto" data-k="' +
            key +
            '" data-v="' +
            k +
            '">Read up to here</button><button class="btn ghost small" data-act="bookread" data-in="list" data-k="' +
            key +
            '" data-v="' +
            k +
            '" aria-pressed="' +
            r +
            '">' +
            (r ? 'Unmark' : 'Mark read') +
            '</button><button class="btn ghost small" data-act="bookgo" data-k="' +
            key +
            '" data-v="' +
            k +
            '">' +
            (k === i ? 'Reading' : 'Go') +
            '</button></span></li>'
          );
        })
        .join('') +
      '</ol></details>'
    );
  }
  function ownBookBody(key) {
    var B = BK[key],
      body;
    if (!B.items.length) {
      var pg = (S.ptr['page_' + key] || {}).p || '';
      body =
        '<div class="card"><div class="kicker">' +
        esc(B.book) +
        ' · ' +
        esc(B.author) +
        '</div><h3>Read from your own book</h3>' +
        '<label class="small" style="display:block;margin:6px 0 4px">Page where you stopped</label><input type="number" inputmode="numeric" min="1" data-act="bookpage" data-k="' +
        key +
        '" value="' +
        esc(String(pg)) +
        '" style="width:120px;font:inherit;font-size:18px;padding:8px;border-radius:10px;border:1px solid var(--line,#ccc)"></div>';
      return (
        body +
        narrBtn('book:' + key + ':p' + (pg || 0), B.label + ' · ' + B.book + (pg ? ' · to page ' + pg : '')) +
        '<p class="small muted">' +
        esc(B.source) +
        '</p>'
      );
    }
    var i = bookIndex(key),
      it = B.items[i],
      r = readMap(key)[i];
    body =
      '<div class="card"><div class="kicker">' +
      esc(B.book) +
      ' · ' +
      esc(B.author) +
      ' · ' +
      esc(B.unit) +
      ' ' +
      (i + 1) +
      ' of ' +
      B.items.length +
      (r ? ' · ✓ read' : '') +
      '</div><h3>' +
      esc(it.title) +
      '</h3><p style="margin:0">' +
      (B.url ? 'Read this ' + esc(B.unit) + ' in the book (online, or your own copy).' : 'Read this ' + esc(B.unit) + ' in your own book.') +
      '</p>' +
      (it.note ? '<p class="small" style="margin:6px 0 0">' + esc(it.note) + '</p>' : '') +
      (B.url
        ? '<div class="btns" style="margin-top:8px"><a class="btn ghost small" href="' +
          esc(B.url) +
          '" target="_blank" rel="noopener">Open it online</a></div>'
        : '') +
      '</div>';
    return (
      body +
      narrBtn('book:' + key + ':' + i, B.label + ' · ' + it.title) +
      bookNav(key, B, i) +
      '<p class="small muted">' +
      esc(B.source) +
      '</p>'
    );
  }
  function englishBookBody(key) {
    var B = BK[key];
    if (B.own) return ownBookBody(key);
    var i = bookIndex(key);
    var it = B.items[i];
    var r = readMap(key)[i];
    var body =
      '<div class="card"><div class="kicker">' +
      esc(B.book) +
      (B.author ? ' · ' + esc(B.author) : '') +
      ' · ' +
      esc(B.unit) +
      ' ' +
      (i + 1) +
      ' of ' +
      B.items.length +
      (r ? ' · ✓ read' : '') +
      '</div><h3>' +
      esc(it.title) +
      '</h3>' +
      (it.note ? '<p class="small muted" style="margin:0 0 8px">' + esc(it.note) + '</p>' : '') +
      '<div class="bible-text" style="display:flex;flex-direction:column;gap:10px">' +
      it.blocks.map(blockHTML).join('') +
      '</div></div>' +
      localHTML(key, i) +
      mnoteHTML('b|' + S.profile + '|' + key + '|' + i, true);
    return (
      body +
      narrBtn('book:' + key + ':' + i, B.label + ' · ' + it.title) +
      '<div class="btns">' +
      cwBtn('book:' + key + ':' + i) +
      '</div>' +
      bookNav(key, B, i) +
      '<p class="small muted">' +
      esc(B.source) +
      '</p>'
    );
  }
  // Tales: Mum chooses the stories; long ones are cut into parts of about 10 minutes; each part is marked read.
  function pickedBookBody(key) {
    var B = BK[key];
    var s = selState(key);
    var c = selCurrent(key);
    var body = '';
    if (!c)
      body +=
        '<div class="card"><h3>Choose the tales to read</h3><p style="margin:0">Tap <b>Add</b> on the tales you want, in the order you want them. Long tales are cut into parts of about 10 minutes, and each part is ticked off when it is read.</p></div>';
    else if (c.allDone)
      body +=
        '<div class="card"><h3>All the chosen tales are read</h3><p style="margin:0">Add more tales from the list below.</p></div>';
    else {
      var P = partsOf(key, c.i);
      var part = P[c.p];
      body +=
        '<div class="card"><div class="kicker">' +
        esc(B.book) +
        (P.length > 1 ? ' · part ' + (c.p + 1) + ' of ' + P.length : '') +
        ' · about ' +
        part.mins +
        ' min</div><h3>' +
        esc(B.items[c.i].title) +
        '</h3>' +
        (c.p > 0 ? '<p class="small muted" style="margin:0 0 8px">Continued from part ' + c.p + '.</p>' : '') +
        '<div class="bible-text" style="display:flex;flex-direction:column;gap:10px">' +
        part.blocks.map(blockHTML).join('') +
        '</div>' +
        (c.p < P.length - 1
          ? '<p class="small muted" style="margin:10px 0 0">To be continued in part ' + (c.p + 2) + '.</p>'
          : '<p class="small muted" style="margin:10px 0 0">The end of the tale.</p>') +
        '</div>' +
        narrBtn(
          'book:' + key + ':' + c.i + ':' + c.p,
          B.items[c.i].title + (P.length > 1 ? ' · part ' + (c.p + 1) : '')
        ) +
        '<div class="btns">' +
        cwBtn('tale:' + key + ':' + c.i + ':' + c.p) +
        '</div>' +
        (s.read[c.i + ':' + c.p]
          ? '<div class="nav"><button class="btn ghost small" data-act="partunread" data-k="' +
            key +
            '" data-v="' +
            c.i +
            ':' +
            c.p +
            '">Untick this part</button><button class="btn small" data-act="partnext" data-k="' +
            key +
            '">Next unread part ›</button></div>'
          : '<div class="nav"><span></span><button class="btn small" data-act="partread" data-k="' +
            key +
            '" data-v="' +
            c.i +
            ':' +
            c.p +
            '">✓ Read · next part ›</button></div>');
    }
    if (s.list.length) {
      body +=
        '<div class="card"><div class="kicker">Our chosen tales</div><ul class="list" style="margin-top:8px">' +
        s.list
          .map(function (i) {
            var P = partsOf(key, i);
            var done = storyReadCount(key, i);
            var chips = P.map(function (pt, q) {
              var rd = !!s.read[i + ':' + q];
              var on = c && !c.allDone && c.i === i && c.p === q;
              return (
                '<button class="box' +
                (rd ? ' f' : '') +
                (on ? ' t' : '') +
                '" style="width:auto;min-width:38px;padding:0 8px;font-size:14px" data-act="partgo" data-k="' +
                key +
                '" data-v="' +
                i +
                ':' +
                q +
                '" aria-label="Part ' +
                (q + 1) +
                (rd ? ', read' : '') +
                '">' +
                (rd ? '✓' : q + 1) +
                '</button>'
              );
            }).join('');
            return (
              '<li style="flex-wrap:wrap"><span style="flex:1 1 200px"><b>' +
              esc(BK[key].items[i].title) +
              '</b><br><span class="small muted">' +
              P.length +
              (P.length > 1 ? ' parts' : ' part') +
              ' · ' +
              done +
              ' read</span></span><span class="boxes" style="flex-wrap:wrap">' +
              chips +
              '</span><button class="btn ghost small" data-act="selrm" data-k="' +
              key +
              '" data-v="' +
              i +
              '">Remove</button></li>'
            );
          })
          .join('') +
        '</ul><p class="small muted" style="margin:8px 0 0">Tap a part number to read it. Tap a ✓ to open a part already read, and untick it there if needed.</p></div>';
    }
    body +=
      '<details class="card"' +
      (!c || (ui.selOpen && ui.selOpen[key]) ? ' open' : '') +
      '><summary style="cursor:pointer;font-weight:800">All ' +
      B.items.length +
      ' tales · choose which to read</summary><ol class="list" style="margin-top:10px">' +
      B.items
        .map(function (it, k) {
          var P = partsOf(key, k);
          var mins = P.reduce(function (t, x) {
            return t + x.mins;
          }, 0);
          var inList = s.list.indexOf(k) >= 0;
          var done = storyReadCount(key, k);
          var all = done === P.length;
          return (
            '<li style="flex-wrap:wrap"><span style="flex:1 1 200px">' +
            (all ? '<b style="color:var(--who)">✓</b> ' : '') +
            esc(it.title) +
            '<br><span class="small muted">about ' +
            mins +
            ' min · ' +
            P.length +
            (P.length > 1 ? ' parts' : ' part') +
            (done && !all ? ' · ' + done + ' read' : '') +
            '</span></span><span class="btns" style="flex:none">' +
            '<button class="btn ghost small" data-act="selreadall" data-k="' +
            key +
            '" data-v="' +
            k +
            '">' +
            (all ? 'Unmark' : 'Mark read') +
            '</button>' +
            '<button class="btn small' +
            (inList ? ' ghost' : '') +
            '" data-act="' +
            (inList ? 'selrm' : 'seladd') +
            '" data-k="' +
            key +
            '" data-v="' +
            k +
            '">' +
            (inList ? 'Remove' : 'Add') +
            '</button></span></li>'
          );
        })
        .join('') +
      '</ol></details>';
    return body + '<p class="small muted">' + esc(B.source) + '</p>';
  }
  function zhPara(toks) {
    return '<div class="pyrow" style="margin-bottom:.9em">' + rubyHTML(toks) + '</div>';
  }
  function zhFableBody(key) {
    key = key || 'zh';
    var self = /E$/.test(key),
      B = BK[key];
    var i = bookIndex(key);
    var f = B.items[i];
    var r = readMap(key)[i];
    var pyOff = !pyOn('story');
    var en = f.en || (/^zh/.test(key) ? ZH_EN[i] : '');
    var ZE = (window.ZHEN || {})[key.replace(/E$/, '') + ':' + f.title] || {};
    var body =
      '<div class="card"><div class="kicker">' +
      esc(B.label) +
      ' · 第 ' +
      (i + 1) +
      ' ' +
      (B.unit || '篇') +
      '，共 ' +
      B.items.length +
      ' ' +
      (B.unit || '篇') +
      ' · ' +
      esc(f.src) +
      (r ? ' · ✓ 读过了' : '') +
      '</div>' +
      '<div class="zh-line' +
      (pyOff ? ' nopy' : '') +
      '" style="margin:6px 0 2px"><div class="py">' +
      esc(f.py) +
      '</div><div class="hz" style="font-size:32px;font-weight:700">' +
      esc(f.title) +
      '</div></div>' +
      (ZE.t ? '<p style="margin:2px 0 4px;font-size:18px"><b>' + esc(ZE.t) + '</b></p>' : '') +
      (ZE.tw && ZE.tw.length
        ? '<p class="zh-tw">' +
          ZE.tw
            .map(function (w) {
              return '<span><b>' + esc(w[0]) + '</b> <i>' + esc(w[1]) + '</i> ' + esc(w[2]) + '</span>';
            })
            .join('') +
          '</p>'
        : '') +
      (f.ctx ? '<p class="small muted" style="margin:4px 0 0">' + esc(f.ctx) + '</p>' : '') +
      '</div>';
    if (f.pic)
      body +=
        '<figure class="pic bpic card" style="margin:0"><img src="' +
        esc(f.pic.img) +
        '" alt="' +
        esc(f.title) +
        '" loading="lazy" data-act="zoompic" data-fallback="这张图没有加载出来。"><figcaption class="small muted" style="margin-top:6px">' +
        esc(f.pic.credit) +
        '</figcaption></figure>';
    // 原文 and 白话 side by side (one above the other on a narrow screen)
    body +=
      '<div class="card"><div class="btns" style="margin:0 0 8px">' +
      pyBtn('story') +
      '</div><div class="zh-pair">' +
      '<div class="zh-col"><div class="kicker">原文 · ' +
      esc(f.src) +
      '</div><div class="poem zh ruby' +
      (pyOff ? ' nopy' : '') +
      '" style="font-size:21px">' +
      f.orig.map(zhPara).join('') +
      '</div>' +
      '<div class="btns" style="margin-top:8px">' +
      cwBtn('zhs:' + key + ':' + i + ':orig', true) +
      '</div></div>' +
      '<div class="zh-col"><div class="kicker">白话 · today’s Chinese</div><div class="poem zh ruby' +
      (pyOff ? ' nopy' : '') +
      '" style="font-size:21px">' +
      f.bai.map(zhPara).join('') +
      '</div>' +
      '<div class="btns" style="margin-top:8px">' +
      cwBtn('zhs:' + key + ':' + i + ':bai', true) +
      '</div></div></div>' +
      '<p class="small muted" style="margin:8px 0 0">白话是Claude根据原文逐句翻译的。' +
      esc(
        [
          '原文据维基文库《' + f.page.split('/')[0] + '》',
          f.norm && f.norm.length ? '旧字改为通行写法：' + f.norm.join('，') : '',
          f.fix || ''
        ]
          .filter(Boolean)
          .join('。')
      ) +
      '。</p>' +
      (en
        ? '<details class="zh-en"><summary>English · 读完以后再看 (after you have read it)</summary><p>' +
          esc(en) +
          '</p><p class="muted">Written by Claude to tell what happens; not a published translation.</p></details>'
        : '') +
      '</div>';
    body +=
      '<div class="card"><div class="kicker">字词 · Hard words in the old text</div><ul class="list" style="margin-top:6px">' +
      f.notes
        .map(function (n, j) {
          var e = ZE.n && ZE.n[j];
          return (
            '<li style="display:block"><span style="font-family:var(--f-zh);font-size:20px;font-weight:700">' +
            esc(n[0]) +
            '</span> <span style="color:var(--who);font-weight:700">' +
            esc(n[1]) +
            '</span> <span>· ' +
            esc(n[2]) +
            '</span>' +
            (e ? '<br><span class="small" style="color:var(--muted)">' + esc(e) + '</span>' : '') +
            '</li>'
          );
        })
        .join('') +
      '</ul>' +
      (ZE.n
        ? '<p class="small muted" style="margin:6px 0 0">English meanings written by Claude from the Chinese notes.</p>'
        : '') +
      '</div>';
    if (self) body += zhStoryQs(key, i);
    return (
      body +
      narrBtn('book:' + key + ':' + i, B.label + ' · ' + f.title) +
      bookNav(key, B, i) +
      '<p class="small muted">' +
      esc(B.source) +
      '</p>'
    );
  }
  // ---------- read aloud: 10 minutes from one of her books, recorded ----------
  function aloudSheet(who, tickId) {
    var d = cur(),
      n = d ? d.n : 1,
      zh = n % 2 === 0,
      key = 'aloud:' + who + ':' + today();
    var body =
      '<div class="card"><div class="kicker">Today · ' +
      (zh ? '中文' : 'English') +
      '</div>' +
      (zh
        ? '<p style="font-family:var(--f-zh);font-size:19px;margin:4px 0 6px">读10分钟给自己听：今天的中文故事，或者中文晚读的书。</p><p class="small muted" style="margin:0">Read 10 minutes aloud from today’s 中文故事 or your Chinese evening book.</p>'
        : '<p style="margin:4px 0 6px">Read 10 minutes aloud from one of today’s narration books, or your evening book.</p>') +
      '<p class="small muted" style="margin:8px 0 0">Tomorrow is ' +
      (zh ? 'English' : '中文') +
      '.</p></div>' +
      '<div class="card"><div class="kicker">How</div><ul style="margin:4px 0 0;padding-left:20px"><li>Read slowly. Say every word as it is on the page.</li><li>If you skip or change a word, go back and read the sentence again.</li><li>Record it, then Mum can listen later.</li></ul></div>' +
      '<div class="card">' +
      recBox(key, 'Record my reading') +
      '</div>' +
      '<div class="btns">' +
      tickButton(tickId, 'Read aloud today', 'I read aloud') +
      '</div>' +
      '<details class="card"><summary style="cursor:pointer;font-weight:800">For Mum</summary><p style="margin:8px 0 0">The point is to catch skipped or changed words, which silent reading hides. Listen to the recording and note one or two words she skipped or misread; she reads that sentence again next time. English and 中文 take turns, one a day.</p></details>';
    return { title: 'Read aloud', who: who, body: body };
  }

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
  // ---------- My books: books Mum adds (txt, epub, pdf), read in the app ----------
  // The book is turned into chapters on the iPad and kept there (and in the family's own cloud copy), never in the public app files.
  var UBC = {};
  function ubState() {
    var u = S.ub || (S.ub = { books: {} });
    u.books = u.books || {};
    return u;
  }
  function ubKey(id) {
    return 'ub_' + id;
  }
  function ubNorm(t) {
    return String(t || '')
      .toLowerCase()
      .replace(/[^a-z0-9一-鿿]+/g, '');
  }
  function ubLoad(id) {
    if (UBC[id]) return Promise.resolve(UBC[id]);
    return blobLocal(ubKey(id), ubState().books[id]).then(function (b) {
      if (!b) return null;
      return b.text().then(function (t) {
        UBC[id] = JSON.parse(t);
        return UBC[id];
      });
    });
  }
  function eachJob(fn) {
    // every job on the girls' lists, and every item of their weekly lists
    ['emma', 'emily'].forEach(function (who) {
      var L = C.lists[who];
      if (!L) return;
      L.sections.forEach(function (s) {
        s.items.forEach(function (it) {
          if (it.pick)
            (C.loops[it.pick] ? C.loops[it.pick].items : []).forEach(function (li) {
              fn(li, who);
            });
          else fn(it, who);
        });
      });
    });
  }
  function ubApply() {
    // a job that has a book opens the book
    var map = {},
      u = ubState();
    Object.keys(u.books).forEach(function (id) {
      if (u.books[id].item) map[u.books[id].item] = id;
    });
    eachJob(function (it) {
      if (it._open0 === undefined) it._open0 = it.open || '';
      if (map[it.id]) it.open = 'ub:' + map[it.id];
      else if (/^ub:/.test(it.open || '')) it.open = it._open0 || undefined;
    });
  }
  function ubJobName(itemId) {
    var n = '';
    eachJob(function (it, who) {
      if (it.id === itemId) n = NM[who === 'emma' ? 'emma' : 'emily'] + ' · ' + it.label;
    });
    return n;
  }
  function ubTick(itemId) {
    // finishing a chapter ticks the job it belongs to, once
    var d = cur();
    if (!d || !itemId) return;
    var isLoop = false;
    Object.keys(C.loops).forEach(function (lk) {
      C.loops[lk].items.forEach(function (li) {
        if (li.id === itemId) isLoop = true;
      });
    });
    if (isLoop) {
      var wd = weekDone(d.w);
      if (!wd[itemId]) wd[itemId] = d.n;
    } else if (!doneToday(itemId)) addToday(itemId);
  }
  // --- turning a file into chapters ---
  var UB_HEAD =
    /^(chapter|book|part|lesson|section|canto|stave)\s+([0-9]+|[ivxlcdm]+|[a-z]+(-[a-z]+)?)\b.{0,90}$|^第[一二三四五六七八九十百千零〇两\d]+[章回节篇课卷部]/i;
  function ubChapters(paras, heads) {
    var ch = [],
      cur0 = null;
    paras.forEach(function (p, i) {
      var isH = heads ? !!heads[i] : p.length < 100 && UB_HEAD.test(p);
      if (isH) {
        cur0 = { t: p, p: [] };
        ch.push(cur0);
      } else {
        if (!cur0) {
          cur0 = { t: 'Beginning', p: [] };
          ch.push(cur0);
        }
        cur0.p.push(p);
      }
    });
    ch = ch.filter(function (c) {
      return c.p.length && !(c.t === 'Beginning' && c.p.join(' ').length < 400 && /contents|目录/i.test(c.p.join(' ')));
    });
    if (ch.length >= 2) return ch;
    var out = [],
      buf = [],
      n = 0; // no headings: parts of about 2,500 words
    paras.forEach(function (p) {
      buf.push(p);
      n += p.split(/\s+/).length + (p.match(/[一-鿿]/g) || []).length / 2;
      if (n > 2500) {
        out.push({ t: 'Part ' + (out.length + 1), p: buf });
        buf = [];
        n = 0;
      }
    });
    if (buf.length) out.push({ t: 'Part ' + (out.length + 1), p: buf });
    return out;
  }
  function ubJoin(lines) {
    return lines
      .join('\n')
      .replace(/\s*\n\s*/g, function () {
        return ' ';
      })
      .replace(/([一-鿿，。！？；：、]) (?=[一-鿿])/g, '$1')
      .trim();
  }
  function ubParseTxt(text) {
    text = text.replace(/\r\n?/g, '\n');
    var s = text.search(/\*\*\* ?START OF (THE|THIS) PROJECT GUTENBERG[^\n]*\n/i);
    if (s >= 0) text = text.slice(text.indexOf('\n', s) + 1);
    var e = text.search(/\*\*\* ?END OF (THE|THIS) PROJECT GUTENBERG/i);
    if (e >= 0) text = text.slice(0, e);
    var paras = text
      .split(/\n\s*\n/)
      .map(function (p) {
        return ubJoin(p.split('\n'));
      })
      .filter(Boolean);
    return { chapters: ubChapters(paras) };
  }
  function ubScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = res;
      s.onerror = function () {
        rej('Could not load the reader for this kind of file. Are you online?');
      };
      document.head.appendChild(s);
    });
  }
  function ubParseEpub(buf) {
    var dp = new DOMParser();
    return (window.JSZip ? Promise.resolve() : ubScript('vendor/jszip.min.js'))
      .then(function () {
        return JSZip.loadAsync(buf);
      })
      .then(function (zip) {
        function read(p) {
          var f = zip.file(p) || zip.file(decodeURIComponent(p));
          return f ? f.async('string') : Promise.resolve('');
        }
        function resolve(from, rel) {
          var parts = from.split('/');
          parts.pop();
          rel.split('/').forEach(function (x) {
            if (x === '..') parts.pop();
            else if (x && x !== '.') parts.push(x);
          });
          return parts.join('/');
        }
        return read('META-INF/encryption.xml')
          .then(function (enc) {
            if (enc && /EncryptedData/.test(enc) && !/font/i.test(enc))
              throw 'This book has copy protection (DRM), so it cannot be opened here. A DRM-free EPUB, a PDF or a text file will work.';
            return read('META-INF/container.xml');
          })
          .then(function (x) {
            var opfPath = dp.parseFromString(x, 'application/xml').querySelector('rootfile').getAttribute('full-path');
            return read(opfPath).then(function (ox) {
              var opf = dp.parseFromString(ox, 'application/xml'),
                man = {};
              [].forEach.call(opf.getElementsByTagName('item'), function (it) {
                man[it.getAttribute('id')] = {
                  h: resolve(opfPath, it.getAttribute('href')),
                  t: it.getAttribute('media-type') || '',
                  p: it.getAttribute('properties') || ''
                };
              });
              var tEl = opf.getElementsByTagNameNS('*', 'title')[0],
                title = tEl ? tEl.textContent.trim() : '';
              var spineEl = opf.getElementsByTagName('spine')[0];
              var spine = [].map
                .call(opf.getElementsByTagName('itemref'), function (r) {
                  return man[r.getAttribute('idref')];
                })
                .filter(function (m) {
                  return m && /html/.test(m.t);
                });
              var nav = Object.keys(man)
                  .map(function (k) {
                    return man[k];
                  })
                  .filter(function (m) {
                    return /\bnav\b/.test(m.p);
                  })[0],
                ncx = spineEl && man[spineEl.getAttribute('toc')],
                titles = {};
              var tocP = nav
                ? read(nav.h).then(function (h) {
                    var d = dp.parseFromString(h, 'text/html');
                    [].forEach.call(d.querySelectorAll('nav a'), function (a) {
                      var hr = (a.getAttribute('href') || '').split('#')[0];
                      if (hr) {
                        var k = resolve(nav.h, hr);
                        if (titles[k] == null) titles[k] = a.textContent.replace(/\s+/g, ' ').trim();
                      }
                    });
                  })
                : ncx
                  ? read(ncx.h).then(function (h) {
                      var d = dp.parseFromString(h, 'application/xml');
                      [].forEach.call(d.getElementsByTagName('navPoint'), function (np) {
                        var c = np.getElementsByTagName('content')[0],
                          l = np.getElementsByTagName('text')[0];
                        if (c) {
                          var k = resolve(ncx.h, (c.getAttribute('src') || '').split('#')[0]);
                          if (titles[k] == null) titles[k] = l ? l.textContent.trim() : '';
                        }
                      });
                    })
                  : Promise.resolve();
              return tocP
                .then(function () {
                  return Promise.all(
                    spine.map(function (m) {
                      return read(m.h).then(function (h) {
                        return { h: m.h, html: h };
                      });
                    })
                  );
                })
                .then(function (docs) {
                  var ch = [],
                    cur0 = null;
                  docs.forEach(function (d) {
                    var doc = dp.parseFromString(d.html, 'text/html'),
                      ps = [];
                    [].forEach.call(
                      doc.body
                        ? doc.body.querySelectorAll('p, h1, h2, h3, h4, li, pre, div.line, div.stanza > div')
                        : [],
                      function (el) {
                        if (el.querySelector('p, li')) return;
                        var t = el.textContent.replace(/\s+/g, ' ').trim();
                        if (t) ps.push(t);
                      }
                    );
                    if (!ps.length) return;
                    var t = titles[d.h];
                    if (t != null || !cur0) {
                      var hh = doc.querySelector('h1, h2, h3');
                      cur0 = {
                        t: t || (hh ? hh.textContent.replace(/\s+/g, ' ').trim() : 'Part ' + (ch.length + 1)),
                        p: []
                      };
                      ch.push(cur0);
                      if (ps[0] === cur0.t) ps.shift();
                    }
                    cur0.p = cur0.p.concat(ps);
                  });
                  ch = ch.filter(function (c) {
                    return c.p.length;
                  });
                  if (ch.length < 2) {
                    var all = [];
                    ch.forEach(function (c) {
                      all = all.concat(c.p);
                    });
                    ch = ubChapters(all);
                  }
                  return { title: title, chapters: ch };
                });
            });
          });
      });
  }
  function ubParsePdf(buf) {
    return import('./vendor/pdfjs/pdf.min.mjs')
      .then(function (pdfjs) {
        pdfjs.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.mjs';
        return pdfjs.getDocument({ data: buf }).promise;
      })
      .then(function (pdf) {
        var pages = [];
        function page(i) {
          if (i > pdf.numPages) return Promise.resolve();
          return pdf
            .getPage(i)
            .then(function (pg) {
              return pg.getTextContent();
            })
            .then(function (tc) {
              var lines = [],
                line = '',
                lastY = null;
              tc.items.forEach(function (it) {
                if (!('str' in it)) return;
                var y = Math.round(it.transform[5]);
                if (lastY != null && Math.abs(y - lastY) > 3 && line.trim()) {
                  lines.push(line);
                  line = '';
                }
                line += it.str;
                lastY = y;
                if (it.hasEOL) {
                  if (line.trim()) lines.push(line);
                  line = '';
                  lastY = null;
                }
              });
              if (line.trim()) lines.push(line);
              lines = lines
                .map(function (l) {
                  return l.replace(/\s+/g, ' ').trim();
                })
                .filter(function (l) {
                  return l && !/^\d{1,4}$/.test(l);
                });
              var maxLen = Math.max.apply(
                  null,
                  lines
                    .map(function (l) {
                      return l.length;
                    })
                    .concat([1])
                ),
                paras = [],
                buf2 = [];
              lines.forEach(function (l) {
                buf2.push(l.replace(/-$/, '­'));
                if (/[.!?"”’:。！？」]$/.test(l) && l.length < maxLen * 0.8) {
                  paras.push(buf2.join(' ').replace(/­ /g, ''));
                  buf2 = [];
                }
              });
              if (buf2.length) paras.push(buf2.join(' ').replace(/­ /g, ''));
              pages.push(paras);
              ubNote('Reading page ' + i + ' of ' + pdf.numPages + '…');
              return page(i + 1);
            });
        }
        return page(1)
          .then(function () {
            return pdf.getOutline().catch(function () {
              return null;
            });
          })
          .then(function (outline) {
            if (!outline || outline.length < 2) {
              var all = [];
              pages.forEach(function (p) {
                all = all.concat(p);
              });
              return { chapters: ubChapters(all) };
            }
            return Promise.all(
              outline.map(function (o) {
                var dp2 = typeof o.dest === 'string' ? pdf.getDestination(o.dest) : Promise.resolve(o.dest);
                return dp2
                  .then(function (dest) {
                    return dest && dest[0] ? pdf.getPageIndex(dest[0]) : -1;
                  })
                  .catch(function () {
                    return -1;
                  })
                  .then(function (pi) {
                    return { t: o.title, pi: pi };
                  });
              })
            ).then(function (marks) {
              marks = marks
                .filter(function (m) {
                  return m.pi >= 0;
                })
                .sort(function (a, b) {
                  return a.pi - b.pi;
                });
              var ch = [];
              if (marks.length && marks[0].pi > 0)
                ch.push({ t: 'Beginning', p: [].concat.apply([], pages.slice(0, marks[0].pi)) });
              marks.forEach(function (m, k) {
                var end = k + 1 < marks.length ? marks[k + 1].pi : pages.length;
                ch.push({ t: m.t, p: [].concat.apply([], pages.slice(m.pi, Math.max(end, m.pi + 1))) });
              });
              return {
                chapters: ch.filter(function (c) {
                  return c.p.length;
                })
              };
            });
          });
      });
  }
  function ubNote(t) {
    ui.ubMsg = t;
    var el = document.getElementById('ubmsg');
    if (el) el.textContent = t;
  }
  function ubImport(file) {
    var item = (document.getElementById('ubjob') || {}).value || '',
      nm = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
    var ext = (file.name.split('.').pop() || '').toLowerCase();
    ubNote('Opening ' + file.name + '…');
    var p =
      ext === 'epub'
        ? file.arrayBuffer().then(ubParseEpub)
        : ext === 'pdf'
          ? file.arrayBuffer().then(ubParsePdf)
          : file.arrayBuffer().then(function (ab) {
              var t = new TextDecoder('utf-8').decode(ab);
              if ((t.match(/�/g) || []).length > 20) {
                try {
                  t = new TextDecoder('gb18030').decode(ab);
                } catch (e) {}
              }
              return ubParseTxt(t);
            });
    p.then(function (B) {
      if (!B || !B.chapters || !B.chapters.length)
        throw 'No text was found in this file. (A scanned PDF has pictures of pages, not text.)';
      var id = Date.now().toString(36),
        title = (B.title || nm).slice(0, 120);
      var blob = new Blob([JSON.stringify({ chapters: B.chapters })], { type: 'application/json' });
      UBC[id] = { chapters: B.chapters };
      return vput(ubKey(id), blob).then(function () {
        var u = ubState();
        if (item)
          Object.keys(u.books).forEach(function (k) {
            if (u.books[k].item === item) u.books[k].item = '';
          }); // one book per job
        u.books[id] = {
          t: title,
          item: item,
          ch: B.chapters.length,
          src: ext,
          at: today(),
          mark: { c: 0, p: 0 },
          read: {}
        };
        blobQueue(ubKey(id), ['ub', 'books', id]);
        save();
        ubApply();
        ubNote('Added “' + title + '”: ' + B.chapters.length + ' chapters.');
        refreshSheet();
        render();
      });
    }).catch(function (e) {
      ubNote(String((e && e.message) || e));
    });
  }
  function ubCardHTML() {
    var u = ubState(),
      ids = Object.keys(u.books),
      jobs = [];
    var okLoop = {};
    Object.keys(C.loops).forEach(function (lk) {
      if (/narrat|read|story|故事|阅读|literature/i.test(C.loops[lk].name))
        C.loops[lk].items.forEach(function (li) {
          okLoop[li.id] = 1;
        });
    });
    eachJob(function (it, who) {
      if (/^book:/.test(it._open0 || it.open || '')) return;
      if (
        okLoop[it.id] ||
        (!it.pick &&
          /read|literature|evening|history|geograph|science|plutarch|shakespeare|故事|阅读|晚读/i.test(it.label))
      )
        jobs.push([it.id, NM[who === 'emma' ? 'emma' : 'emily'] + ' · ' + it.label]);
    });
    return (
      '<div class="card"><h3>Books to read in the app</h3><p class="small muted" style="margin:0 0 8px">Add a book as a text file, an EPUB (without copy protection) or a PDF with real text. It is split into chapters; the girls read it here, mark where they stop, keep sentences for copywork, and narrate at the end of each chapter. Books stay on your iPads and your family’s cloud copy only.</p>' +
      (ids.length
        ? '<ul class="list" style="margin:0 0 10px">' +
          ids
            .map(function (id) {
              var b = u.books[id];
              return (
                '<li style="display:block"><b>' +
                esc(b.t) +
                '</b> · ' +
                b.ch +
                ' chapters · ' +
                esc(b.item ? ubJobName(b.item) : 'not on a list yet') +
                (b.mark ? ' · at chapter ' + (b.mark.c + 1) : '') +
                '<div class="btns" style="margin-top:4px"><button class="btn ghost small" data-act="sheet" data-v="ub:' +
                id +
                '">Open</button><button class="btn ghost small" data-act="ubdel" data-v="' +
                id +
                '">Remove</button></div></li>'
              );
            })
            .join('') +
          '</ul>'
        : '') +
      '<label class="small" style="display:block;margin-bottom:4px">For which job?</label><select id="ubjob" style="width:100%;font:inherit;padding:8px;border-radius:10px;margin-bottom:8px"><option value="">(choose later)</option>' +
      jobs
        .map(function (j) {
          return '<option value="' + esc(j[0]) + '">' + esc(j[1]) + '</option>';
        })
        .join('') +
      '</select>' +
      '<label class="btn small" style="cursor:pointer">📚 Add a book<input type="file" id="ubfile" accept=".txt,.epub,.pdf,text/plain,application/epub+zip,application/pdf" style="display:none"></label>' +
      '<p id="ubmsg" class="small" style="margin:8px 0 0">' +
      esc(ui.ubMsg || '') +
      '</p></div>'
    );
  }
  function ubSheet(id) {
    var b = ubState().books[id],
      who = 'together';
    if (!b) return { title: 'Book', who: who, body: '<p class="empty">This book has been removed.</p>' };
    if (b.item)
      eachJob(function (it, w) {
        if (it.id === b.item) who = w;
      });
    var B = UBC[id];
    if (!B) {
      if (!ui.ubLoading) {
        ui.ubLoading = id;
        ubLoad(id).then(
          function (x) {
            ui.ubLoading = null;
            ui.ubFail = x ? null : id;
            refreshSheet();
          },
          function () {
            ui.ubLoading = null;
            ui.ubFail = id;
            refreshSheet();
          }
        );
      }
      return {
        title: esc(b.t),
        who: who,
        body:
          '<p class="muted">' +
          (ui.ubFail === id
            ? 'This book could not be fetched. It may still be uploading from the other iPad; try again when both are online.'
            : 'Opening the book…') +
          '</p>'
      };
    }
    var m = b.mark || { c: 0, p: 0 },
      n = B.chapters.length,
      c = Math.max(0, Math.min(n - 1, ui.ubCh != null ? ui.ubCh : m.c)),
      ch = B.chapters[c],
      read = b.read || {};
    var body =
      '<div class="card"><div class="kicker">' +
      esc(b.t) +
      ' · chapter ' +
      (c + 1) +
      ' of ' +
      n +
      (read[c] ? ' · ✓ read' : '') +
      '</div><h3 style="margin:2px 0 6px">' +
      esc(ch.t) +
      '</h3>' +
      '<details><summary class="small" style="cursor:pointer;font-weight:700">All chapters</summary><ol style="margin:6px 0 0;padding-left:22px">' +
      B.chapters
        .map(function (x, k) {
          return (
            '<li><button class="lbl" data-act="ubch" data-v="' +
            k +
            '" style="text-align:left">' +
            (read[k] ? '✓ ' : '') +
            (m.c === k ? '📍 ' : '') +
            esc(x.t) +
            '</button></li>'
          );
        })
        .join('') +
      '</ol></details>' +
      '<p class="small muted" style="margin:6px 0 0">Tap the paragraph where you stop, to mark your place.</p></div>';
    body +=
      '<div class="card ub-text">' +
      ch.p
        .map(function (p, k) {
          var here = m.c === c && m.p === k && k > 0;
          return (
            (here ? '<div class="ub-mark" id="ubmark">📍 You stopped here</div>' : '') +
            '<p class="ub-p' +
            (/[一-鿿]/.test(p) ? ' zh' : '') +
            '" data-act="ubmark" data-v="' +
            c +
            '|' +
            k +
            '">' +
            esc(p) +
            '</p>'
          );
        })
        .join('') +
      '</div>';
    var P = (window.PROMPTS || {})[ubNorm(b.t)],
      pr = P && P.ch && P.ch[c];
    body +=
      '<div class="card"><div class="kicker">End of the chapter · tell it back' + (pr ? srcTag('question by Claude', 'Written by Claude after reading this chapter; not the author’s words') : '') + '</div><p style="margin:2px 0 8px;font-size:18px">' +
      esc(
        pr ||
          'Close the book and tell this chapter back in your own words: what happened, in order, with the names and the best parts.'
      ) +
      '</p>' +
      narrBtn('ub:' + id + ':' + c, b.t + ' · ' + ch.t) +
      '<div class="btns">' +
      cwBtn('ub:' + id + ':' + c, /[一-鿿]/.test(ch.p[0] || '')) +
      '</div>' +
      '<div class="nav" style="margin-top:8px"><button class="btn ghost small" data-act="ubch" data-v="' +
      (c - 1) +
      '"' +
      (c ? '' : ' disabled') +
      '>‹ Chapter before</button><button class="btn small" data-act="ubdone" data-v="' +
      id +
      '|' +
      c +
      '">' +
      (read[c] ? '✓ Read · next chapter ›' : 'Finished this chapter ›') +
      '</button></div></div>';
    if (ui.ubScroll !== id + ':' + c) {
      ui.ubScroll = id + ':' + c;
      setTimeout(function () {
        var el = document.getElementById('ubmark');
        if (el) el.scrollIntoView({ block: 'center' });
      }, 120);
    }
    return { title: esc(b.t), who: who, body: body };
  }
  // ---------- 时事: the monthly news, one story a week (data/news.js) ----------
  // Help is held back: hints stay hidden until she taps 我不太确定, and the next hint opens only after another try.
  function newsWeeks() {
    var N = window.NEWS;
    if (!N) return [];
    var t = isoDay();
    return N.weeks.filter(function (w) {
      return w.from <= t;
    });
  }
  function newsRead(who) {
    S.newsRead = S.newsRead || {};
    return S.newsRead[who] || (S.newsRead[who] = {});
  }
  function newsPick(who) {
    var W = newsWeeks();
    if (!W.length) return -1;
    ui.newsWk = ui.newsWk || {};
    if (ui.newsWk[who] != null && ui.newsWk[who] < W.length) return ui.newsWk[who];
    var R = newsRead(who);
    for (var i = Math.max(0, W.length - 4); i < W.length; i++) if (!R[W[i].id]) return i; // the earliest of the last 4 not read yet
    return W.length - 1;
  }
  function newsH(key) {
    S.newsH = S.newsH || {};
    return S.newsH[key] || { h: 0, a: 0, t: 0 };
  }
  function newsCat(id) {
    var b = (window.NEWS.bank || []).filter(function (c) {
      return c.id === id;
    })[0];
    return b ? b.zh : id;
  }
  function newsSheet(who) {
    var N = window.NEWS,
      W = newsWeeks();
    if (!N || !W.length) return { title: '时事', who: who, body: '<p class="empty">No news yet this month.</p>' };
    var i = newsPick(who),
      w = W[i],
      A = w[who],
      self = who === 'emma',
      pyOff = !pyOn('story'),
      R = newsRead(who);
    var d = w.from.split('-'),
      title = A.title.split('').map(function (c, k) {
        return [c, A.tpy[k] || ''];
      });
    var body =
      '<div class="card"><div class="kicker">时事 · ' +
      +d[1] +
      '月' +
      +d[2] +
      '日这一周 · ' +
      esc(newsCat(w.cat)) +
      (R[w.id] ? ' · ✓ 读过了' : '') +
      '</div>' +
      '<div class="zh ruby" style="font-size:26px;font-weight:700;margin-top:4px">' +
      rubyHTML(title) +
      '</div></div>';
    body +=
      '<div class="card"><div class="kicker">' +
      (self ? '先自己读一遍' : '读给' + NM.emily + '听，她也可以指着拼音读') +
      '</div>' +
      '<div class="btns" style="margin:4px 0 8px">' +
      pyBtn('story') +
      '</div>' +
      '<div class="poem zh ruby' +
      (pyOff ? ' nopy' : '') +
      '" style="font-size:21px">' +
      A.text.map(zhPara).join('') +
      '</div>' +
      (A.words
        ? '<details class="zh-en"><summary>生词 · 有不认识的字词再看</summary><ul class="list" style="margin-top:6px">' +
          A.words
            .map(function (x) {
              return (
                '<li style="display:block"><span style="font-family:var(--f-zh);font-size:18px;font-weight:700">' +
                esc(x[0]) +
                '</span> <span style="color:var(--who);font-weight:700">' +
                esc(x[1]) +
                '</span> · ' +
                esc(x[2]) +
                '</li>'
              );
            })
            .join('') +
          '</ul></details>'
        : '') +
      '<p class="small muted" style="margin:6px 0 0">这篇新闻是Claude根据下面的报道写的，只用报道里有的内容。</p></div>';
    body +=
      '<div class="card"><div class="kicker">第一步 · 讲一讲</div><p style="margin:2px 0 0">' +
      (self ? '不看文章，把这则新闻讲给妈妈听：发生了什么事？在哪里？谁？结果怎样？' : '把这个故事讲给妈妈听。') +
      '</p>' +
      narrBtn('news:' + who + ':' + w.id, '时事 · ' + A.title) +
      '</div>';
    var used = [];
    A.qs.forEach(function (q, k) {
      var key = 'news:' + who + ':' + w.id + ':' + k,
        H = newsH(key),
        tries = recList(key).length;
      if (H.h) used.push('第' + (k + 1) + '题 ' + H.h + '个');
      var h =
        '<div class="card"><div class="kicker">第' +
        (k + 2) +
        '步 · ' +
        (q.s === 'cm' ? '📖 想一想' : '🎤 口试练习') +
        '</div>' +
        '<p style="font-family:var(--f-zh);font-size:20px;margin:4px 0 8px">' +
        esc(q.q) +
        '</p>' +
        recBox(key, '说一说 · record your answer');
      if (H.h)
        h +=
          '<ol class="small" style="margin:8px 0 0;padding-left:20px">' +
          q.h
            .slice(0, H.h)
            .map(function (x) {
              return '<li style="font-family:var(--f-zh);font-size:16px;margin-bottom:4px">' + esc(x) + '</li>';
            })
            .join('') +
          '</ol>';
      if (H.h < q.h.length) {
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
      body += h + '</div>';
    });
    var G = N.guide;
    body +=
      '<details class="card"><summary style="cursor:pointer;font-weight:800">怎么回答 · how to answer</summary><ol style="margin:8px 0 0;padding-left:20px">' +
      G[self ? 'emma' : 'emily']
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
      '</ol>' +
      (self ? '<p style="font-family:var(--f-zh);font-size:16px;margin:6px 0 0">' + esc(G.emma_tips) + '</p>' : '') +
      '</details>';
    body +=
      '<details class="card"><summary style="cursor:pointer;font-weight:800">For Mum</summary>' +
      G.mum
        .map(function (x) {
          return '<p style="margin:8px 0 0"><b>' + esc(x[0]) + '.</b> ' + esc(x[1]) + '</p>';
        })
        .join('') +
      '<p class="small muted" style="margin:10px 0 0">Hints used this week: ' +
      (used.length ? esc(used.join('，')) : 'none') +
      '.</p>' +
      '<p class="small muted" style="margin:8px 0 0">' +
      G.refs.map(esc).join('<br>') +
      '</p></details>';
    body +=
      '<div class="card"><div class="kicker">报道来源 · sources</div><ul class="list" style="margin-top:6px">' +
      w.src
        .map(function (x) {
          return (
            '<li style="display:block"><a href="' +
            esc(x[1]) +
            '" target="_blank" rel="noopener">' +
            esc(x[0]) +
            '</a></li>'
          );
        })
        .join('') +
      '</ul></div>';
    body +=
      '<div class="btns"><button class="btn' +
      (R[w.id] ? ' ghost' : '') +
      '" data-act="newsdone" data-v="' +
      esc(who + '|' + w.id) +
      '">' +
      (R[w.id] ? '✓ 读完了（再点一下取消）' : '这篇读完了 · done') +
      '</button></div>';
    body +=
      '<div class="nav" style="margin-top:10px"><button class="btn ghost small" data-act="newswk" data-v="' +
      esc(who + '|' + (i - 1)) +
      '"' +
      (i ? '' : ' disabled') +
      '>‹ 上一篇</button><span class="small muted">' +
      (i + 1) +
      ' / ' +
      W.length +
      '</span><button class="btn ghost small" data-act="newswk" data-v="' +
      esc(who + '|' + (i + 1)) +
      '"' +
      (i < W.length - 1 ? '' : ' disabled') +
      '>下一篇 ›</button></div>';
    return { title: '时事 · ' + NM[self ? 'emma' : 'emily'], who: who, body: body };
  }
  function bookSheet(key) {
    if (key === 'fables') key = 'aesop';
    var B = BK[key];
    if (!B) return { title: '', body: '<p class="empty">This book has not loaded.</p>' };
    if (ZH_BOOK.test(key)) {
      var selfR = /E$/.test(key);
      return {
        title: esc(B.label) + (selfR ? ' · 自己读' : ''),
        who: selfR ? 'emma' : 'emily',
        body: zhFableBody(key)
      };
    }
    if (PICKED[key]) return { title: esc(B.label), who: 'emily', body: pickedBookBody(key) };
    return { title: esc(B.label), who: B.who || 'emily', body: englishBookBody(key) };
  }

  // ---------- Scripture memory (Simply Charlotte Mason system, real calendar, KJV cards) ----------
  var WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var SCMB = null;
  function scmCard(id) {
    if (!SCMB) {
      SCMB = {};
      (C.scm.bank || []).forEach(function (c) {
        SCMB[c.id] = c;
      });
    }
    return SCMB[id];
  }
  function scmBox() {
    if (!S.scm) {
      S.scm = JSON.parse(JSON.stringify(C.scm.start));
      S.scm.queue = [];
      S.scm.log = [];
      save();
    }
    if (!scmBox.clean) {
      scmBox.clean = 1;
      var ch = false; // passages that used to be split over several cards are now one card
      Object.keys(S.scm.slots || {}).forEach(function (k) {
        var sl = S.scm.slots[k];
        if (sl && sl.cards) {
          var f = sl.cards.filter(function (id) {
            return scmCard(id);
          });
          if (f.length !== sl.cards.length) {
            sl.cards = f;
            ch = true;
          }
        }
      });
      if (S.scm.queue) {
        var q = S.scm.queue.filter(function (id) {
          return scmCard(id);
        });
        if (q.length !== S.scm.queue.length) {
          S.scm.queue = q;
          ch = true;
        }
      }
      if (ch) save();
    }
    return S.scm;
  }
  function isoDay(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function sinceLabel(x) {
    if (!x) return '';
    if (/^\d{4}$/.test(x)) return x;
    var p = x.split('-');
    return +p[2] + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0];
  }
  function sinceVal(x) {
    return !x ? 0 : /^\d{4}$/.test(x) ? +x * 10000 : +x.replace(/-/g, '');
  }
  function slotLabel(k) {
    if (k === 'daily') return 'Daily';
    if (k === 'odd') return 'Odd';
    if (k === 'even') return 'Even';
    if (k.indexOf('wd') === 0) return WD[+k.slice(2)];
    return k;
  }
  function ordDay(n) {
    return (
      n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th')
    );
  }
  function packName(c) {
    return c.pack === 'NCC' ? 'New Creation Church' + (c.cat ? ' · ' + c.cat : '') : 'Pack ' + c.pack;
  }
  function cardRef(c) {
    return (
      (c.vv ? c.ref.split(':')[0] + ':' + c.vv : c.ref) +
      (c.of ? ' (card ' + c.part + ' of ' + c.of + ')' : '') +
      (c.label ? ' · ' + c.label : '')
    );
  }
  function whereIs(id) {
    var B = scmBox();
    for (var k in B.slots) if (B.slots[k] && B.slots[k].cards.indexOf(id) >= 0) return slotLabel(k);
    for (var n in B.nums)
      if (
        B.nums[n].some(function (e) {
          return e.cards.indexOf(id) >= 0;
        })
      )
        return 'Day ' + n;
    if ((B.queue || []).indexOf(id) >= 0) return 'Waiting to learn';
    return null;
  }
  function scmToday() {
    var B = scmBox(),
      d = new Date(),
      dm = d.getDate();
    return [
      {
        key: 'daily',
        title: 'Daily',
        note: 'The new verse. Read it aloud.',
        entries: B.slots.daily ? [B.slots.daily] : []
      },
      {
        key: dm % 2 ? 'odd' : 'even',
        title: dm % 2 ? 'Odd' : 'Even',
        note: 'Today is the ' + ordDay(dm) + '.',
        entries: B.slots[dm % 2 ? 'odd' : 'even'] ? [B.slots[dm % 2 ? 'odd' : 'even']] : []
      },
      {
        key: 'wd' + d.getDay(),
        title: WD[d.getDay()],
        note: '',
        entries: B.slots['wd' + d.getDay()] ? [B.slots['wd' + d.getDay()]] : []
      },
      { key: 'n' + dm, title: 'The ' + ordDay(dm), note: '', entries: B.nums[String(dm)] || [] }
    ];
  }
  function scmCount() {
    return scmToday().reduce(function (t, g) {
      return (
        t +
        g.entries.reduce(function (u, e) {
          return u + e.cards.length;
        }, 0)
      );
    }, 0);
  }
  function scmText(c) {
    return scmTextFor(c); // the ESV when this iPad has a key (11b-esv.js), else the KJV
  }
  function scmEsvWords(c) {
    var vs = esvOn() && esvCached(c.vv ? c.ref.split(':')[0] + ':' + c.vv : c.ref);
    return vs ? vsJoin(vs) : '';
  }
  function scmCardHTML(id, open, said) {
    var c = scmCard(id);
    if (!c) return '<div class="vcard"><span class="ref">' + esc(id) + '</span></div>';
    var shown = open || ui.showVerse[id];
    return (
      '<div class="vcard' +
      (said ? ' said' : '') +
      '"><div class="nav"><span class="ref">' +
      esc(cardRef(c)) +
      '</span>' +
      (open
        ? ''
        : '<button class="btn ghost small" data-act="showverse" data-v="' +
          id +
          '">' +
          (shown ? 'Hide the words' : 'Show the words') +
          '</button>') +
      '</div>' +
      (shown ? scmText(c) : '') +
      '</div>'
    );
  }
  function oldestOf(keys) {
    var B = scmBox(),
      best = keys[0],
      bv = Infinity;
    keys.forEach(function (k) {
      var e = B.slots[k];
      var v = e && e.cards.length ? sinceVal(e.since) : -1;
      if (v < bv) {
        bv = v;
        best = k;
      }
    });
    return best;
  }
  function scmMovePlan() {
    var B = scmBox(),
      p = ui.scmPlan;
    if (!p) {
      var wds = [];
      for (var k = 0; k < 7; k++) wds.push('wd' + k);
      var unused = (C.scm.bank || []).filter(function (c) {
        return !whereIs(c.id);
      });
      p = ui.scmPlan = {
        oe: oldestOf(['odd', 'even']),
        wd: oldestOf(wds),
        num: String(B.nextNum || 1),
        next: (B.queue && B.queue[0]) || (unused[0] && unused[0].id) || ''
      };
    }
    function sel(name, opts, val) {
      return (
        '<select data-act="scmplan" data-k="' +
        name +
        '" style="width:auto;max-width:100%">' +
        opts
          .map(function (o) {
            return (
              '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>'
            );
          })
          .join('') +
        '</select>'
      );
    }
    function names(e) {
      return e && e.cards.length
        ? e.cards
            .map(function (id) {
              var c = scmCard(id);
              return c ? c.ref : id;
            })
            .filter(function (x, i, a) {
              return a.indexOf(x) === i;
            })
            .join(', ')
        : 'empty';
    }
    var wdOpts = WD.map(function (n, k) {
      return ['wd' + k, n + ' (' + names(B.slots['wd' + k]) + ')'];
    });
    var numOpts = [];
    for (var n = 1; n <= 31; n++)
      numOpts.push([
        String(n),
        n +
          ' (' +
          (B.nums[String(n)] || []).length +
          ' card' +
          ((B.nums[String(n)] || []).length === 1 ? '' : 's') +
          ')'
      ]);
    var bankOpts = [['', 'Choose later']]
      .concat(
        (B.queue || []).map(function (id) {
          return [id, '★ ' + cardRef(scmCard(id))];
        })
      )
      .concat(
        (C.scm.bank || [])
          .filter(function (c) {
            return !whereIs(c.id);
          })
          .map(function (c) {
            return [c.id, packName(c) + ' · ' + cardRef(c)];
          })
      );
    return (
      '<div class="card" style="border:2px solid var(--who)"><h3 style="margin:0 0 8px">Moving the cards along</h3>' +
      '<p style="margin:0 0 6px">1. <b>' +
      esc(names(B.slots.daily)) +
      '</b> goes behind ' +
      sel(
        'oe',
        [
          ['odd', 'Odd (' + names(B.slots.odd) + ')'],
          ['even', 'Even (' + names(B.slots.even) + ')']
        ],
        p.oe
      ) +
      '</p>' +
      '<p style="margin:0 0 6px">2. <b>' +
      esc(names(B.slots[p.oe])) +
      '</b> goes behind ' +
      sel('wd', wdOpts, p.wd) +
      '</p>' +
      '<p style="margin:0 0 6px">3. <b>' +
      esc(names(B.slots[p.wd])) +
      '</b> goes behind number ' +
      sel('num', numOpts, p.num) +
      '</p>' +
      '<p style="margin:0 0 10px">4. The new Daily verse: ' +
      sel('next', bankOpts, p.next) +
      '</p>' +
      '<p class="small muted" style="margin:0 0 8px">The card that has been longest in Odd/Even and in the weekdays is suggested, and the next number in turn. Change any of them if you like.</p>' +
      '<div class="btns"><button class="btn" data-act="scmmove">Move the cards</button><button class="btn ghost" data-act="scmcancel">Not yet</button></div></div>'
    );
  }
  function versesSheet(tickId) {
    var B = scmBox();
    var view = ui.scmView || 'today';
    var dkey = isoDay();
    var said = (S.said[dkey] = S.said[dkey] || {});
    var body =
      '<div class="seg" role="group">' +
      [
        ['today', 'Today'],
        ['box', 'The box'],
        ['bank', 'Verse bank']
      ]
        .map(function (o) {
          return (
            '<button data-act="scmview" data-v="' +
            o[0] +
            '" aria-pressed="' +
            (view === o[0]) +
            '">' +
            o[1] +
            '</button>'
          );
        })
        .join('') +
      '</div>';
    if (view === 'today') {
      var d = new Date();
      body +=
        '<p class="small muted" style="margin:0">' +
        WD[d.getDay()] +
        ', ' +
        d.getDate() +
        ' ' +
        MONTHS[d.getMonth()] +
        (esvOn() ? ' · ESV' : ' · KJV') +
        '</p>';
      scmToday().forEach(function (g) {
        body +=
          '<div><div class="kicker" style="margin-bottom:4px">' +
          esc(g.title) +
          (g.note
            ? ' <span class="muted" style="text-transform:none;letter-spacing:0">· ' + esc(g.note) + '</span>'
            : '') +
          '</div>';
        var ids = [];
        g.entries.forEach(function (e) {
          ids = ids.concat(e.cards);
        });
        body += ids.length
          ? '<div style="display:flex;flex-direction:column;gap:8px">' +
            ids
              .map(function (id) {
                return scmCardHTML(id, g.key === 'daily', said[id]);
              })
              .join('') +
            '</div>'
          : '<p class="small muted" style="margin:0">No card here yet.</p>';
        body += '</div>';
      });
      if (ui.scmPlan || ui.scmMoving) body += scmMovePlan();
      else
        body +=
          '<div class="btns"><button class="btn ghost" data-act="scmknow">We know the Daily verse ›</button></div>';
      body += '<div class="btns">' + tickButton(tickId, 'Scripture memory done', 'We said our verses') + '</div>';
      body +=
        '<details class="card"><summary><b>How the box works</b></summary><ol style="margin:8px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:6px">' +
        C.scm.how
          .map(function (x) {
            return '<li>' + esc(x) + '</li>';
          })
          .join('') +
        '</ol></details>';
    } else if (view === 'box') {
      var rows = [
        ['daily', B.slots.daily],
        ['odd', B.slots.odd],
        ['even', B.slots.even]
      ];
      for (var k = 0; k < 7; k++) rows.push(['wd' + k, B.slots['wd' + k]]);
      function entryHTML(where, e, idx) {
        return (
          '<div class="vcard"><div class="nav"><span class="ref">' +
          e.cards
            .map(function (id) {
              var c = scmCard(id);
              return esc(c ? cardRef(c) : id);
            })
            .join('<br>') +
          '</span><span class="small muted">since ' +
          esc(sinceLabel(e.since)) +
          '</span></div>' +
          '<div class="btns" style="margin-top:6px"><button class="btn ghost small" data-act="scmdel" data-v="' +
          where +
          '" data-k="' +
          idx +
          '">' +
          (ui.scmDel === where + ':' + idx ? 'Tap again to take out' : 'Take out') +
          '</button></div></div>'
        );
      }
      body +=
        '<div class="card"><h3 style="margin:0 0 8px">Daily, Odd, Even and the week</h3>' +
        rows
          .map(function (r) {
            return (
              '<div style="margin:8px 0"><div class="kicker">' +
              esc(slotLabel(r[0])) +
              '</div>' +
              (r[1] && r[1].cards.length
                ? entryHTML(r[0], r[1], 0)
                : '<p class="small muted" style="margin:2px 0">Empty</p>') +
              '</div>'
            );
          })
          .join('') +
        '</div>';
      var nh = '';
      for (var n = 1; n <= 31; n++) {
        var es = B.nums[String(n)] || [];
        nh +=
          '<div style="margin:8px 0"><div class="kicker">' +
          n +
          (String(n) === String(B.nextNum)
            ? ' <span class="muted" style="text-transform:none">· next to fill</span>'
            : '') +
          '</div>' +
          (es.length
            ? es
                .map(function (e, i) {
                  return entryHTML('n' + n, e, i);
                })
                .join('')
            : '<p class="small muted" style="margin:2px 0">Empty</p>') +
          '</div>';
      }
      body +=
        '<details class="card"' +
        (ui.scmNumsOpen ? ' open' : '') +
        '><summary><b>The numbers, 1 to 31</b></summary>' +
        nh +
        '</details>';
      if (B.undo)
        body +=
          '<div class="card"><p style="margin:0 0 6px">The cards were last moved along on ' +
          esc(sinceLabel(B.undo.day)) +
          '.</p><button class="btn ghost small" data-act="scmundo">Undo that move</button></div>';
      var lost = [];
      var ST = C.scm.start;
      Object.keys(ST.slots).forEach(function (k) {
        var e = ST.slots[k];
        if (
          e &&
          e.cards.some(function (id) {
            return !whereIs(id);
          })
        )
          lost.push({ where: k, entry: e });
      });
      Object.keys(ST.nums).forEach(function (n) {
        ST.nums[n].forEach(function (e) {
          if (
            e.cards.some(function (id) {
              return !whereIs(id);
            })
          )
            lost.push({ where: 'n' + n, entry: e });
        });
      });
      if (lost.length)
        body +=
          '<div class="card"><h3 style="margin:0 0 6px">Missing from your box</h3><p class="small muted" style="margin:0 0 6px">These were in your box at the start and are not in it now.</p>' +
          lost
            .map(function (t) {
              return (
                '<div class="vcard"><div class="nav"><span class="ref">' +
                t.entry.cards
                  .map(function (id) {
                    var c = scmCard(id);
                    return esc(c ? cardRef(c) : id);
                  })
                  .join('<br>') +
                '</span><button class="btn small" data-act="scmrestore" data-v="' +
                t.where +
                '">Put back in ' +
                esc(t.where.indexOf('n') === 0 && t.where !== 'odd' ? t.where.slice(1) : slotLabel(t.where)) +
                '</button></div><p class="small muted" style="margin:4px 0 0">There since ' +
                esc(sinceLabel(t.entry.since)) +
                '.</p></div>'
              );
            })
            .join('') +
          '</div>';
      if ((B.trash || []).length)
        body +=
          '<div class="card"><h3 style="margin:0 0 6px">Taken out</h3>' +
          B.trash
            .map(function (t, i) {
              return (
                '<div class="vcard"><div class="nav"><span class="ref">' +
                t.entry.cards
                  .map(function (id) {
                    var c = scmCard(id);
                    return esc(c ? cardRef(c) : id);
                  })
                  .join('<br>') +
                '</span><button class="btn small" data-act="scmback" data-v="' +
                i +
                '">Put back in ' +
                esc(t.where.indexOf('n') === 0 && t.where !== 'odd' ? t.where.slice(1) : slotLabel(t.where)) +
                '</button></div><p class="small muted" style="margin:4px 0 0">Was there since ' +
                esc(sinceLabel(t.entry.since)) +
                '; taken out ' +
                esc(sinceLabel(t.out)) +
                '.</p></div>'
              );
            })
            .join('') +
          '</div>';
      body +=
        '<div class="card"><h3 style="margin:0 0 6px">Put in a verse you already know</h3><div class="btns"><select id="scm-add-card" style="max-width:100%">' +
        (C.scm.bank || [])
          .filter(function (c) {
            return !whereIs(c.id);
          })
          .map(function (c) {
            return '<option value="' + c.id + '">' + esc(packName(c)) + ' · ' + esc(cardRef(c)) + '</option>';
          })
          .join('') +
        '</select><select id="scm-add-where" style="width:auto">' +
        (function () {
          var o = '';
          for (var n = 1; n <= 31; n++) o += '<option value="n' + n + '">Behind ' + n + '</option>';
          WD.forEach(function (w, k) {
            o += '<option value="wd' + k + '">' + w + '</option>';
          });
          return (
            o + '<option value="odd">Odd</option><option value="even">Even</option><option value="daily">Daily</option>'
          );
        })() +
        '</select><button class="btn small" data-act="scmadd">Put it in</button></div></div>';
    } else {
      var q = (ui.scmQ || '').toLowerCase(),
        pk = ui.scmPack || '';
      body +=
        '<div class="btns"><input type="search" id="scm-q" data-act="scmq" placeholder="Search, e.g. Proverbs or love" value="' +
        esc(ui.scmQ || '') +
        '" style="flex:1;min-width:160px"><select data-act="scmpack" style="width:auto"><option value="">All packs</option>' +
        (function () {
          var o = '';
          for (var i = 1; i <= 12; i++)
            o += '<option value="' + i + '"' + (String(i) === pk ? ' selected' : '') + '>Pack ' + i + '</option>';
          o += '<option value="NCC"' + (pk === 'NCC' ? ' selected' : '') + '>New Creation Church</option>';
          return o;
        })() +
        '</select></div>';
      if ((B.queue || []).length)
        body +=
          '<p class="small" style="margin:0"><b>Waiting to learn:</b> ' +
          B.queue
            .map(function (id) {
              return esc(scmCard(id) ? cardRef(scmCard(id)) : id);
            })
            .join('; ') +
          '</p>';
      var list = (C.scm.bank || []).filter(function (c) {
        return (
          (!pk || String(c.pack) === pk) &&
          (!q || (c.ref + ' ' + c.text + ' ' + scmEsvWords(c) + ' ' + (c.label || '') + ' ' + (c.cat || '')).toLowerCase().indexOf(q) >= 0)
        );
      });
      body +=
        '<div style="display:flex;flex-direction:column;gap:8px">' +
        list
          .slice(0, 120)
          .map(function (c) {
            var w = whereIs(c.id);
            return (
              '<details class="vcard"><summary><span class="ref">' +
              esc(cardRef(c)) +
              '</span> <span class="small muted">' +
              esc(packName(c)) +
              (w ? ' · ' + esc(w) : '') +
              '</span></summary>' +
              scmText(c) +
              (w
                ? ''
                : '<div class="btns" style="margin-top:6px"><button class="btn small" data-act="scmqueue" data-v="' +
                  c.id +
                  '">Learn this next</button></div>') +
              '</details>'
            );
          })
          .join('') +
        '</div>';
      if (list.length > 120) body += '<p class="small muted">Showing the first 120. Search to narrow it down.</p>';
    }
    body += esvOn()
      ? '<p class="small muted">' +
        esc(C.scm.src.replace(/^Verses in the King James Version \(public domain\)\. /, '')) +
        '</p>' +
        esvNoticeHTML()
      : '<p class="small muted">' + esc(C.scm.src) + '</p>';
    return { title: 'Scripture memory', who: 'together', body: body };
  }


  // ---------- ESV for memory verses and the Bible pieces in recitation (9 Dec 2026, Mum's yes) ----------
  // The ESV belongs to Crossway. Their free ESV API (api.esv.org) lets a non-commercial app show it, with these rules:
  // the key is Mum's own and must not be shared, so it is typed into each iPad and is never in this (public) code;
  // an iPad may keep at most 500 verses (we keep at most ESV_MAX); Crossway's notice and a link to esv.org go
  // on every page that shows it. No AI may read the ESV text, so Claude never fetches it: only the iPads do.
  // Without a key, or offline before a verse is saved, the KJV shows as before, labelled "KJV for now".
  // Nothing here is in S: the key and the saved verses stay on this iPad and are not synced or backed up.
  var ESV_KEYN = 'nfam-esv-key',
    ESV_CN = 'nfam-esv-cache',
    ESV_MAX = 450,
    esvWait = {};
  var ESV_NOTICE =
    'Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), © 2001 by Crossway, a publishing ministry of Good News Publishers. ESV Text Edition: 2025. The ESV text may not be quoted in any publication made available to the public by a Creative Commons license. The ESV may not be translated in whole or in part into any other language. Used by permission. All rights reserved.';
  function esvKey() {
    try {
      return localStorage.getItem(ESV_KEYN) || '';
    } catch (e) {
      return '';
    }
  }
  function esvOn() {
    return !!esvKey();
  }
  function esvAll() {
    try {
      return JSON.parse(localStorage.getItem(ESV_CN) || '{}') || {};
    } catch (e) {
      return {};
    }
  }
  function esvPut(all) {
    try {
      localStorage.setItem(ESV_CN, JSON.stringify(all));
    } catch (e) {}
  }
  function esvCount(all) {
    var n = 0;
    for (var k in all) n += (all[k].vs || []).length;
    return n;
  }
  // "Mark 12:30, 31" -> "Mark 12:30,31"; "Ephesians 2:8–10" -> "Ephesians 2:8-10"
  function esvQ(ref) {
    return String(ref || '')
      .replace(/[–—]/g, '-')
      .replace(/\s*,\s*/g, ',')
      .replace(/\s+/g, ' ')
      .trim();
  }
  // The saved verses for a reference, [{c, v, t}], or null
  function esvCached(ref) {
    var all = esvAll(),
      e = all[esvQ(ref)];
    if (!e) return null;
    if (Date.now() - (e.u || 0) > 864e5) {
      e.u = Date.now();
      esvPut(all);
    }
    return e.vs;
  }
  // API text -> verses. Verse numbers come as [16]; a new chapter may come as [3:1] or as a lower number.
  function esvSplit(j) {
    var out = [];
    (j.passages || []).forEach(function (s, i) {
      var p = j.parsed && j.parsed[i] ? j.parsed[i][0] : j.parsed && j.parsed[0] ? j.parsed[0][0] : 0,
        c = Math.floor(p / 1000) % 1000 || 1,
        lastV = 0,
        pre = '',
        parts = String(s).split(/\[(\d+)(?::(\d+))?\]/);
      pre = parts[0].replace(/\s+/g, ' ').trim();
      for (var k = 1; k < parts.length; k += 3) {
        var v;
        if (parts[k + 1]) {
          c = +parts[k];
          v = +parts[k + 1];
        } else {
          v = +parts[k];
          if (v < lastV) c++;
        }
        lastV = v;
        var t = (parts[k + 2] || '').replace(/\s+/g, ' ').trim();
        if (pre) {
          t = pre + ' ' + t;
          pre = '';
        }
        if (t) out.push({ c: c, v: v, t: t });
      }
    });
    return out;
  }
  function esvFetch(ref) {
    var q = esvQ(ref),
      key = esvKey();
    if (!key) return Promise.reject(new Error('nokey'));
    if (esvWait[q]) return esvWait[q];
    var url =
      'https://api.esv.org/v3/passage/text/?q=' +
      encodeURIComponent(q) +
      '&include-passage-references=false&include-verse-numbers=true&include-first-verse-numbers=true' +
      '&include-footnotes=false&include-footnote-body=false&include-headings=false&include-short-copyright=false' +
      '&include-copyright=false&include-passage-horizontal-lines=false&include-heading-horizontal-lines=false' +
      '&include-selahs=true&indent-paragraphs=0&indent-poetry=false&indent-declares=0&indent-psalm-doxology=0&line-length=0';
    esvWait[q] = fetch(url, { headers: { Authorization: 'Token ' + key } })
      .then(function (r) {
        if (r.status === 401 || r.status === 403) throw new Error('badkey');
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      })
      .then(function (j) {
        var vs = esvSplit(j);
        if (!vs.length) throw new Error('empty');
        var all = esvAll();
        all[q] = { vs: vs, u: Date.now() };
        // Keep the iPad under Crossway's limit: drop the verses not used for the longest time.
        while (esvCount(all) > ESV_MAX) {
          var old = null;
          for (var k in all) if (k !== q && (!old || (all[k].u || 0) < (all[old].u || 0))) old = k;
          if (!old) break;
          delete all[old];
        }
        esvPut(all);
        delete esvWait[q];
        return vs;
      })
      .catch(function (e) {
        delete esvWait[q];
        throw e;
      });
    return esvWait[q];
  }
  function esvNoticeHTML() {
    return (
      '<p class="small muted esv-note no-say" style="margin:8px 0 0">' +
      esc(ESV_NOTICE) +
      ' <a href="https://www.esv.org" target="_blank" rel="noopener">esv.org</a></p>'
    );
  }
  function kjvForNow(why) {
    return (
      '<p class="small muted no-say" style="margin:4px 0 0">KJV for now' +
      (why === 'badkey'
        ? ': the ESV key on this iPad was not accepted (Grown-ups › ESV).'
        : ': the ESV shows once this iPad is online.') +
      '</p>'
    );
  }
  // Memory card text: the ESV if saved, else a placeholder filled by esvFill, else the KJV.
  function scmTextFor(c) {
    var ref = c.vv ? c.ref.split(':')[0] + ':' + c.vv : c.ref;
    if (!esvOn()) return '<div class="scm-text">' + esc(c.text) + '</div>';
    var vs = esvCached(ref);
    if (vs) return '<div class="scm-text esv">' + esc(vsJoin(vs)) + '</div>';
    return (
      '<div class="scm-text" data-esv="' +
      esc(ref) +
      '" data-kjv="' +
      esc(c.text) +
      '"><span class="muted">Loading the ESV…</span></div>'
    );
  }
  function vsJoin(vs) {
    return vs
      .map(function (x) {
        return x.t;
      })
      .join(' ');
  }
  // Fill [data-esv] cards on the page (not inside a closed list entry: those fill when opened).
  function esvFill(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('[data-esv]').forEach(function (el) {
      var d = el.closest('details');
      if (d && !d.open) return;
      var ref = el.getAttribute('data-esv'),
        kjv = el.getAttribute('data-kjv') || '';
      el.removeAttribute('data-esv');
      function asKjv(why) {
        el.innerHTML = esc(kjv) + kjvForNow(why);
      }
      if (navigator.onLine === false) return asKjv();
      esvFetch(ref).then(
        function (vs) {
          el.classList.add('esv');
          el.textContent = vsJoin(vs);
        },
        function (e) {
          asKjv(e && e.message);
        }
      );
    });
  }
  document.addEventListener(
    'toggle',
    function (e) {
      if (e.target && e.target.tagName === 'DETAILS' && e.target.open) esvFill(e.target);
    },
    true
  );
  // A Bible passage shown with data-lang="esv" (recitation): the ESV, or the KJV with a label.
  function esvPassage(ref) {
    var vs = esvCached(ref);
    if (vs) return Promise.resolve(vs);
    if (navigator.onLine === false) return Promise.reject(new Error('offline'));
    return esvFetch(ref);
  }
  // Save the verses due soon while there is internet: today's memory cards and the recitation Bible pieces.
  function esvRefsSoon() {
    var refs = [];
    try {
      scmToday().forEach(function (g) {
        g.entries.forEach(function (e) {
          e.cards.forEach(function (id) {
            var c = scmCard(id);
            if (c) refs.push(c.vv ? c.ref.split(':')[0] + ':' + c.vv : c.ref);
          });
        });
      });
    } catch (e) {}
    ['emma', 'emily'].forEach(function (who) {
      ((C.recitation && C.recitation[who]) || []).forEach(function (r) {
        if (r.ref && (r.lang || 'en') === 'en') refs.push(r.ref);
      });
    });
    return refs.filter(function (r, i) {
      return refs.indexOf(r) === i && !esvCached(r);
    });
  }
  function esvSaveSoon(done) {
    var refs = esvRefsSoon().slice(0, 30),
      i = 0,
      got = 0,
      err = '';
    function next() {
      if (i >= refs.length || !esvOn() || navigator.onLine === false) return done && done(got, refs.length, err);
      esvFetch(refs[i++]).then(
        function () {
          got++;
          setTimeout(next, 1100);
        },
        function (e) {
          err = (e && e.message) || 'error';
          if (err === 'badkey') return done && done(got, refs.length, err);
          setTimeout(next, 1100);
        }
      );
    }
    next();
  }
  setTimeout(function () {
    if (esvOn() && navigator.onLine !== false) esvSaveSoon();
  }, 5000);
  // Grown-ups › ESV
  function esvCardHTML() {
    var on = esvOn(),
      n = esvCount(esvAll());
    return (
      '<div class="card" data-noundo><h3>ESV for memory verses</h3><p class="small muted" style="margin:0 0 8px">' +
      'Memory verses and the Bible pieces in recitation show the ESV, fetched from Crossway with your own free key from ' +
      '<a href="https://api.esv.org/" target="_blank" rel="noopener">api.esv.org</a>. Paste it once on each iPad. ' +
      'Each iPad keeps the verses it has shown (at most ' +
      ESV_MAX +
      ', Crossway’s rule), so they work offline. Bible lessons stay in the KJV, as Smyth’s questions follow it.</p>' +
      (on
        ? '<p style="margin:0 0 8px">✓ A key is saved on this iPad. ' + n + ' ESV verses saved here.</p>'
        : '<p style="margin:0 0 8px">No key on this iPad yet, so the KJV shows.</p>') +
      '<div class="btns"><input id="esv-key" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' +
      (on ? 'Paste a new key to change it' : 'Paste your ESV key here') +
      '" style="flex:1;min-width:200px"><button class="btn small" data-act="esvsave">Save and test</button>' +
      (on
        ? '<button class="btn ghost small" data-act="esvsoon">Save this week’s verses now</button><button class="btn ghost small" data-act="esvclear">Remove the key and saved verses</button>'
        : '') +
      '</div><p id="esv-msg" class="small" style="margin:6px 0 0"></p></div>'
    );
  }
  function esvMsg(t) {
    var m = document.getElementById('esv-msg');
    if (m) m.textContent = t;
  }
  function esvAct(a) {
    if (a === 'esvsave') {
      var inp = document.getElementById('esv-key'),
        k = ((inp && inp.value) || '').replace(/^\s*Token\s+/i, '').trim();
      if (!k) return esvMsg(esvOn() ? 'Paste a new key first.' : 'Paste your key first.');
      var before = esvKey();
      try {
        localStorage.setItem(ESV_KEYN, k);
      } catch (e) {}
      esvMsg('Testing…');
      delete esvWait[esvQ('John 11:35')];
      esvFetch('John 11:35').then(
        function () {
          if (before && before !== k) esvPut({});
          esvMsg('✓ It works. ESV verses will show now.');
          setTimeout(function () {
            refreshSheet();
            esvSaveSoon();
          }, 1500);
        },
        function (e) {
          var why = e && e.message;
          if (why === 'badkey') {
            try {
              if (before) localStorage.setItem(ESV_KEYN, before);
              else localStorage.removeItem(ESV_KEYN);
            } catch (x) {}
            esvMsg('That key was not accepted. Copy it again from api.esv.org (Application Keys › Copy) and paste it here.');
          } else
            esvMsg(
              'Saved, but the test could not reach esv.org (' +
                (navigator.onLine === false ? 'no internet' : why || 'error') +
                '). Try again with internet.'
            );
        }
      );
    } else if (a === 'esvsoon') {
      esvMsg('Saving…');
      esvSaveSoon(function (got, of, err) {
        esvMsg(
          err === 'badkey'
            ? 'The key was not accepted.'
            : of
              ? 'Saved ' + got + ' of ' + of + ' passages.' + (err ? ' Some could not load; try again later.' : '')
              : 'This week’s verses are already saved.'
        );
      });
    } else if (a === 'esvclear') {
      try {
        localStorage.removeItem(ESV_KEYN);
        localStorage.removeItem(ESV_CN);
      } catch (e) {}
      refreshSheet();
    }
  }
  // Before the ESV change each iPad keeps a copy of all ticks (rule 8). The ESV changes nothing in S.
  (function esvBackup() {
    try {
      if (!localStorage.getItem('nfam-schooldays-before-esv'))
        localStorage.setItem('nfam-schooldays-before-esv', JSON.stringify({ at: new Date().toISOString(), S: S }));
    } catch (e) {}
  })();
  // ---------- pick from a loop ----------
  function pickSheet(pickId, listKey) {
    var d = cur();
    var item = allDaily(listKey).filter(function (i) {
      return i.id === pickId;
    })[0];
    var L = C.loops[item.pick];
    var wd = weekDone(d.w);
    var chosen = d.picks[pickId] || [];
    var body =
      '<p style="margin:0">' +
      esc(item.label) +
      '. Tap to choose' +
      (item.n > 1 ? ' ' + item.n : '') +
      '. Things already done this week are marked.</p><div class="rows">';
    L.items.forEach(function (li) {
      var mine = chosen.indexOf(li.id) >= 0;
      var other = wd[li.id] && !mine;
      body +=
        '<div class="row' +
        (mine ? ' done' : '') +
        '"><button class="check" data-act="choose" data-p="' +
        pickId +
        '" data-list="' +
        listKey +
        '" data-v="' +
        li.id +
        '" aria-pressed="' +
        mine +
        '">✓</button><span class="emoji" aria-hidden="true">' +
        esc(li.icon) +
        '</span>' +
        '<button class="lbl" data-act="choose" data-p="' +
        pickId +
        '" data-list="' +
        listKey +
        '" data-v="' +
        li.id +
        '"><b>' +
        esc(li.label) +
        '</b><span class="meta">' +
        (li.mins ? li.mins + ' min' : '') +
        (li.note ? ' · ' + esc(li.note) : '') +
        (other ? ' · done on day ' + wd[li.id] : '') +
        '</span></button>' +
        (li.open ? '<button class="btn ghost small" data-act="sheet" data-v="' + li.open + '">Open ›</button>' : '') +
        (L.narration && mine
          ? '<button class="btn small' +
            (S.narrWritten[d.w + ':' + li.id] ? '' : ' ghost') +
            '" data-act="written" data-v="' +
            li.id +
            '">' +
            (S.narrWritten[d.w + ':' + li.id] ? '✍️ Written' : 'Oral · tap if written') +
            '</button>'
          : '') +
        '</div>';
    });
    body += '</div>';
    if (L.narration) {
      var w = L.items.filter(function (i) {
        return S.narrWritten[d.w + ':' + i.id];
      }).length;
      body +=
        '<p class="small ' +
        (w ? 'muted' : '') +
        '" style="margin:0;' +
        (w ? '' : 'color:var(--warn)') +
        '">' +
        (w ? w + ' written narration' + (w > 1 ? 's' : '') + ' this week.' : 'No written narration yet this week.') +
        '</p>';
    }
    body += '<div class="btns"><button class="btn" data-act="close">Done</button></div>';
    return { title: esc(L.name), who: whoOf(listKey), body: body };
  }

  // ---------- settings ----------
  // Pinyin on or off, for each kind of Chinese text. 识字, the Chinese stories and recitation start with it off;
  // everything else (the Bible, 唐诗, ...) starts with it on. Mum can change each one here or on the page itself.
  var PYAREAS = [
    ['ins', '指示和问题 · instructions and questions', true],
    ['zi', '识字 · characters', false],
    ['story', '中文故事 · Chinese stories (and news)', false],
    ['recite', '背诵 · recitation', false],
    ['bible', '圣经 · the Chinese Bible', true],
    ['tang', '唐诗 · Tang poems', true]
  ];
  function pyOn(area) {
    var P = S.pyPref || {};
    if (P[area] != null) return !!P[area];
    var d = PYAREAS.filter(function (a) {
      return a[0] === area;
    })[0];
    return d ? d[2] : true;
  }
  function pyBtn(area) {
    var on = pyOn(area);
    return (
      '<button class="btn ghost small" data-act="pyset" data-v="' +
      area +
      '">' +
      (on ? '隐藏拼音 · hide pinyin' : '显示拼音 · show pinyin') +
      '</button>' +
      (on ? '' : '<span class="small muted">点一个字，看它的拼音。Tap a character to see its pinyin.</span>')
    );
  }
  function pyCard() {
    return (
      '<div class="card"><h3>拼音 · Pinyin</h3><p class="small muted" style="margin:0 0 8px">Show pinyin over the characters, or hide it. With it hidden, she can still tap a character to see its pinyin (not on instructions and questions).</p><ul class="list">' +
      PYAREAS.map(function (a) {
        var on = pyOn(a[0]);
        return (
          '<li><span>' +
          esc(a[1]) +
          '</span><span class="seg"><button data-act="pyset" data-v="' +
          a[0] +
          ':1" aria-pressed="' +
          on +
          '">On</button><button data-act="pyset" data-v="' +
          a[0] +
          ':0" aria-pressed="' +
          !on +
          '">Off</button></span></li>'
        );
      }).join('') +
      '</ul></div>'
    );
  }
  var pyLib = null;
  function pinyinReady(cb) {
    if (window.pinyinPro) return cb && cb();
    if (!pyLib)
      pyLib = new Promise(function (res) {
        var sc = document.createElement('script');
        sc.src = 'vendor/pinyin-pro.js';
        sc.onload = res;
        sc.onerror = res;
        document.head.appendChild(sc);
      });
    pyLib.then(function () {
      if (cb) cb();
    });
  }
  // Characters with pinyin over them, worked out from the whole phrase (pinyin-pro, MIT licence), so 长 in 长大 and 长江 differ.
  function pyRuby(text) {
    var a = window.pinyinPro ? window.pinyinPro.pinyin(text, { type: 'array' }) : null,
      chars = Array.from(text);
    if (!a || a.length !== chars.length) return esc(text);
    return rubyHTML(
      chars.map(function (ch, i) {
        return [ch, /[\u3400-\u9fff]/.test(ch) ? a[i] : ''];
      })
    );
  }
  // The family code that unlocks the Beauty & Truth pages, as saved on this tablet (Settings is behind Mum's PIN).
  function btCodeHTML() {
    var c = null;
    try {
      c = localStorage.getItem('btcode');
    } catch (e) {}
    return c
      ? '<details style="margin-top:10px"><summary class="small">Show the family code saved on this tablet</summary><p style="font-size:20px;font-weight:800;margin:6px 0 0;user-select:all">' +
          esc(c) +
          '</p></details>'
      : '<p class="small muted" style="margin:10px 0 0">The family code is not saved on this tablet.</p>';
  }
  function settingsSheet() {
    var d = cur();
    var synced = window.SDsync && window.SDsync.status().user;
    var body =
      syncCardHTML() +
      '<div class="card"><h3>Which list lives on this device</h3><div class="who-pick">' +
      profileButtons() +
      '</div><p class="small muted" style="margin:8px 0 0">' +
      (synced
        ? 'Ticks are shared with your other signed-in devices.'
        : 'Until this device is signed in, its ticks stay on this device only.') +
      '</p></div>' +
      pinCardHTML();
    body += workCardHTML();
    body += ltCardHTML();
    body += esvCardHTML();
    body += psleCardHTML();
    body += calCardHTML() + pyCard() + sayVoiceCard();
    body += ubCardHTML();
    body +=
      '<div class="card"><h3>Maths book (trial)</h3><p class="small muted" style="margin:0 0 8px">The new maths book, kept here while it is being worked on. It does not change Maths practice or tick anything on the girls\' lists, and its progress is kept separately.</p><div class="btns"><button class="btn ghost small" data-act="sheet" data-v="mbook:emma">' + NM.emma + '\'s book</button><button class="btn ghost small" data-act="sheet" data-v="mbook:emily">' + NM.emily + '\'s book</button></div></div>';
    body +=
      '<div class="card"><h3>Maths, Beauty & Truth way</h3><p class="small muted" style="margin:0 0 8px">Your Beauty & Truth guides. ' + NM.emily + ': Arithmetic Year 1, day by day as the guide’s pace sets it, the step on the left and her table, sheets and board on the right; 🔊 Listen reads it to her. ' + NM.emma + ': her placement check and Year 5 lessons.</p><div class="btns"><button class="btn ghost small" data-act="sheet" data-v="btp:emily">' + NM.emily + '</button><button class="btn ghost small" data-act="sheet" data-v="btp:emma">' + NM.emma + '</button></div>' +
      btCodeHTML() +
      '</div>';
    body +=
      '<div class="card"><h3>School days</h3><p class="small muted" style="margin:0 0 8px">' +
      (synced
        ? 'All signed-in devices share one count of school days. '
        : 'Each tablet keeps its own count of school days. ') +
      (d ? 'Now on Day ' + d.n + ', Week ' + d.w + '.' : '') +
      '</p><div class="btns">' +
      '<button class="btn ghost small" data-act="newweek">' +
      (S.forceNewWeek ? '✓ Next day starts a new week' : 'Start a new week from the next day') +
      '</button>' +
      (d ? '<button class="btn ghost small" data-act="undoday">Remove Day ' + d.n + '</button>' : '') +
      '</div><p id="undo-note" class="small" style="margin:6px 0 0"></p></div>';
    body +=
      '<div class="card"><h3>Where we are</h3><p class="small muted" style="margin:0 0 8px">Poems move on by themselves each school day. Set any of these by hand here.</p>' +
      positionsHTML() +
      '</div>';
    body +=
      '<div class="card"><h3>Backup</h3><p class="small muted" style="margin:0 0 8px">Ticks are saved on this iPad only. Copy a backup now and then and keep it in Notes.</p><div class="btns"><button class="btn small" data-act="backupcopy">Copy backup</button></div><textarea id="backup-text" aria-label="Backup text" style="margin-top:8px" placeholder="Paste a backup here to restore it"></textarea><div class="btns" style="margin-top:8px"><button class="btn ghost small" data-act="restore">Restore from pasted backup</button></div><p id="backup-note" class="small" style="margin:6px 0 0"></p></div>';
    return { title: 'Grown-ups', who: S.profile === 'emily' ? 'emily' : 'together', body: body };
  }
  function positionsHTML() {
    function row(label, key, options) {
      var i = S.ptr[key] ? S.ptr[key].i : 0;
      return (
        '<label class="goal" style="gap:12px"><span style="min-width:0"><b>' +
        esc(label) +
        '</b></span><select data-act="posset" data-k="' +
        key +
        '" style="max-width:60%">' +
        options
          .map(function (o, k) {
            return (
              '<option value="' +
              k +
              '"' +
              (((i % options.length) + options.length) % options.length === k ? ' selected' : '') +
              '>' +
              esc(k + 1 + '. ' + o) +
              '</option>'
            );
          })
          .join('') +
        '</select></label>'
      );
    }
    var h = '';
    if (S.profile !== 'emily') {
      h += row(
        NM.emma + "'s poem",
        'poem_emma',
        C.poets.emma.poems.map(function (p) {
          return p.title;
        })
      );
      C.bible.tracks.forEach(function (T) {
        h += row(
          'Bible, ' + T.name,
          'bible_' + T.id,
          T.lessons.map(function (l) {
            return 'Lesson ' + l.n + ': ' + l.title;
          })
        );
      });
      h += row('Folk dance', 'dance', C.dance.folk.list);
      h += row('Solfa', 'solfa', C.solfa.lessons);
      h += row(
        'Picture study',
        'picture',
        C.pictures.list.map(function (p) {
          return p.title;
        })
      );
      h += row('Music', 'music', C.music.list);
    } else {
      h += row(
        NM.emily + "'s poem",
        'poem_emily',
        C.poets.emily.poems.map(function (p) {
          return p.title;
        })
      );
    }
    h += row(
      '唐诗',
      'chinese',
      C.chinese.poems.map(function (p) {
        return p.title;
      })
    );
    return h;
  }

  // ---------- actions ----------
  function setPtr(key, i, len) {
    var p = S.ptr[key] || (S.ptr[key] = { i: 0 });
    p.i = len ? Math.max(0, Math.min(len - 1, i)) : Math.max(0, i);
    p.readOn = null;
    p.readDate = null;
    save();
  }
  function ptrLen(key) {
    if (key === 'poem_emma' || key === 'tpoem_emma') return C.poets.emma.poems.length;
    if (key === 'poem_emily' || key === 'tpoem_emily') return C.poets.emily.poems.length;
    if (key === 'chinese') return C.chinese.poems.length;
    if (key === 'dance') return 0;
    if (key === 'solfa') return C.solfa.lessons.length + 1;
    if (key === 'picture') return C.pictures.list.length;
    if (key === 'music') return C.music.list.length;
    if (key.indexOf('bible_') === 0) {
      var T = C.bible.tracks.filter(function (t) {
        return 'bible_' + t.id === key;
      })[0];
      return T.lessons.length + 1;
    }
    return 0;
  }
  var POEM_TICKS = { e_poetry: ['poem_emma'], m_poetry: ['poem_emily'], t_poetry: ['poem_emma', 'poem_emily'] };
  // Poetry together and each girl's own poetry are the same poems now: one place and one record for each girl.
  // Earlier, Together kept its own place (tpoem_*); fold that in once, keeping whichever is further on and every poem read.
  function unifyPoems() {
    if (S.poemOne) return;
    ['emma', 'emily'].forEach(function (w) {
      var b = S.ptr['tpoem_' + w];
      if (!b) return;
      var a = S.ptr['poem_' + w] || (S.ptr['poem_' + w] = { i: 0, readOn: null });
      var bl = b.log || {};
      a.log = a.log || {};
      Object.keys(bl).forEach(function (k) {
        if (!a.log[k] || bl[k] < a.log[k]) a.log[k] = bl[k];
      });
      if ((b.i || 0) > (a.i || 0)) {
        a.i = b.i;
        a.readOn = b.readOn || null;
        a.readDate = b.readDate || null;
      }
    });
    S.poemOne = 1;
    save();
  }
  // Ticking Poetry together ticks each girl's Poetry; when both girls have ticked theirs, Poetry together is ticked too.
  var POEM_LINK = { t_poetry: ['e_poetry', 'm_poetry'] };
  var poemLinking = false;
  function poemLink(id) {
    if (poemLinking) return;
    poemLinking = true;
    try {
      if (POEM_LINK[id])
        POEM_LINK[id].forEach(function (x) {
          if (!doneToday(x)) addToday(x);
        });
      else if (id === 'e_poetry' || id === 'm_poetry') {
        if (doneToday('e_poetry') && doneToday('m_poetry') && !doneToday('t_poetry')) addToday('t_poetry');
      }
    } finally {
      poemLinking = false;
    }
  }

  // ---------- The younger girl's reading lessons (Charlotte Mason: reading at sight, then by sound, then the whole poem) ----------
  var RD = window.READING || { poems: [], proper: [], method: { steps: [], notes: [] } };
  var RD_PROPER = {};
  (RD.proper || []).forEach(function (w) {
    RD_PROPER[w] = 1;
  });
  var RD_TICK = 'm_reading';
  // Whose lessons are open: The younger girl learns every word of each poem; the older girl, who reads fluently, builds only the longer, less common words.
  var RDW = 'emily';
  var RD_EMMA = (function () {
    var E = RD.emma || { list: [], poems: [] };
    var by = {};
    RD.poems.concat(E.poems || []).forEach(function (p) {
      by[p.id] = p;
    });
    return (E.list || [])
      .map(function (id) {
        return by[id];
      })
      .filter(Boolean);
  })();
  function rdPer() {
    var r = rdState();
    return r.per || (RDW === 'emma' && RD.emma && RD.emma.per) || RD.per || 10;
  }
  function rdPoems() {
    return RDW === 'emma' ? RD_EMMA : RD.poems;
  }
  function rdWith(who, fn) {
    var keep = RDW;
    RDW = who || 'emily';
    try {
      return fn();
    } finally {
      RDW = keep;
    }
  }
  function rdTeach(k) {
    return (
      RDW !== 'emma' ||
      (k.replace(/[^A-Za-z]/g, '').length >= ((RD.emma && RD.emma.minLen) || 5) && rdLvl(k) === 9 && !RD_PROPER[k])
    );
  }
  function rdState() {
    var key = RDW === 'emma' ? 'rdEmma' : 'rd';
    var r = S[key] || (S[key] = {});
    if (!r.known) r.known = {};
    if (!r.fam) r.fam = {};
    if (!r.done) r.done = {};
    if (!r.log) r.log = {};
    if (!r.again) r.again = {};
    return r;
  }
  // How common a word is: its Dolch level (0 = pre-primer … 4 = third grade), or 9 if it is not on the list.
  var RD_LVL = {};
  ((RD.common && RD.common.levels) || []).forEach(function (L, i) {
    L.words.forEach(function (w) {
      RD_LVL[w] = i;
    });
  });
  function rdLvl(k) {
    return RD_LVL[k] != null ? RD_LVL[k] : 9;
  }
  function rdAgainList() {
    var a = rdState().again;
    return Object.keys(a).sort(function (x, y) {
      return a[x] - a[y];
    });
  }
  function rdShuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }
  // A word as printed in the poem, without the punctuation around it. "thro'" keeps its apostrophe.
  function rdTok(raw) {
    var t = String(raw).replace(/^[^A-Za-z]+/, '');
    if (/^thro'/i.test(t)) return t.slice(0, 5);
    return t.replace(/[^A-Za-z]+$/, '');
  }
  function rdKey(t) {
    return RD_PROPER[t] ? t : t.toLowerCase();
  }
  function rdLines(p) {
    if (p._lines) return p._lines;
    p._lines = p.text
      .split('\n')
      .filter(function (l) {
        return l.trim();
      })
      .map(function (l) {
        return {
          raw: l,
          toks: l
            .split(/\s+/)
            .map(rdTok)
            .filter(Boolean)
            .map(function (t) {
              return { t: t, k: rdKey(t) };
            })
        };
      });
    return p._lines;
  }
  function rdWords(p) {
    var ck = '_w_' + RDW;
    if (p[ck]) return p[ck];
    var seen = {},
      out = [];
    (p.order || [])
      .concat(
        rdLines(p).reduce(function (a, l) {
          return a.concat(
            l.toks.map(function (x) {
              return x.k;
            })
          );
        }, [])
      )
      .forEach(function (k) {
        if (!seen[k]) {
          seen[k] = 1;
          out.push(k);
        }
      });
    return (p[ck] = out.filter(rdTeach));
  }
  function rdKnows(k) {
    return !rdTeach(k) || !!rdState().known[k];
  }
  function rdIdx() {
    var r = rdState();
    var P = rdPoems();
    if (r.cur != null && r.cur >= 0 && r.cur < P.length && !r.done[P[r.cur].id]) return r.cur;
    for (var i = 0; i < P.length; i++) if (!r.done[P[i].id]) return i;
    return P.length - 1;
  }
  function rdPoem() {
    return rdPoems()[rdIdx()];
  }
  function rdNew(p) {
    return rdWords(p).filter(function (k) {
      return !rdKnows(k);
    });
  }
  function rdFamTodo(p) {
    if (RDW === 'emma') return [];
    var r = rdState();
    return (p.fam || [])
      .map(function (f, i) {
        return i;
      })
      .filter(function (i) {
        return !r.fam[p.id + ':' + i] && rdKnows(p.fam[i].from);
      });
  }
  function rdLastKind(p) {
    var r = rdState(),
      best = null,
      bt = 0;
    Object.keys(r.log).forEach(function (t) {
      var e = r.log[t];
      if (e && e.p === p.id && +t > bt) {
        bt = +t;
        best = e.k;
      }
    });
    return best;
  }
  function rdKinds(p) {
    return {
      sight: rdNew(p).length > 0 || rdAgainList().length > 0,
      sound: rdFamTodo(p).length > 0,
      poem: rdNew(p).length === 0 && !rdState().done[p.id]
    };
  }
  // Mason gives the sound lesson on the day after a sight lesson; the poem comes when every word is known.
  function rdSuggest(p) {
    var k = rdKinds(p);
    if (k.sound && rdLastKind(p) === 'sight') return 'sound';
    if (k.sight) return 'sight';
    if (k.sound) return 'sound';
    if (k.poem) return 'poem';
    return 'sight';
  }
  function rdKnownCount() {
    return Object.keys(rdState().known).length;
  }
  function rdMark(k, src, p) {
    var r = rdState();
    if (r.known[k]) return;
    var d = cur();
    r.known[k] = { n: d ? d.n : 0, d: today(), p: p ? p.id : '', s: src };
    if (ui.rd) (src === 'f' ? ui.rd.fw : ui.rd.learnt).push(k);
  }

  function rdStart(kind) {
    var p = rdPoem();
    var r = rdState();
    var L = { kind: kind, pid: p.id, steps: [], si: 0, learnt: [], fw: [], col: 'down', date: today() };
    var before = Object.keys(r.known);
    if (kind === 'sight') {
      var warm = rdWords(p).filter(rdKnows);
      if (warm.length < 12)
        warm = warm.concat(
          rdShuffle(
            before.filter(function (k) {
              return warm.indexOf(k) < 0;
            })
          ).slice(0, 12 - warm.length)
        );
      warm = warm.filter(function (k) {
        return !r.again[k];
      });
      if (warm.length) L.steps.push({ t: 'warm', words: rdShuffle(warm) });
      var per = rdPer();
      var again = rdAgainList().slice(0, per);
      again.forEach(function (w) {
        L.steps.push({ t: 'word', w: w, ph: 'look', again: true });
      });
      var pos = rdWords(p);
      rdNew(p)
        .sort(function (a, b) {
          return rdLvl(a) - rdLvl(b) || pos.indexOf(a) - pos.indexOf(b);
        })
        .slice(0, Math.max(per - again.length, again.length ? 3 : per))
        .forEach(function (w) {
          L.steps.push({ t: 'word', w: w, ph: 'look' });
        });
      L.steps.push({ t: 'column' });
      L.steps.push({ t: 'lines', li: 0 });
      L.steps.push({ t: 'end' });
    } else if (kind === 'sound') {
      L.steps.push({ t: 'column' });
      rdFamTodo(p).forEach(function (i) {
        L.steps.push({ t: 'fam', f: i, made: [], cut: false });
      });
      L.steps.push({ t: 'end' });
    } else {
      L.steps.push({ t: 'lines', li: 0, all: true });
      L.steps.push({ t: 'reveal' });
      L.steps.push({ t: 'end' });
    }
    ui.rd = L;
    ui.rdView = 'today';
  }
  function rdById(id) {
    var L = rdPoems();
    for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i];
    return null;
  }
  function rdLP() {
    return (ui.rd && rdById(ui.rd.pid)) || rdPoem();
  }
  function rdStep() {
    return ui.rd && ui.rd.steps[ui.rd.si];
  }
  function rdNext() {
    if (!ui.rd) return;
    var s = rdStep();
    if (s) s.x = null;
    ui.rd.si = Math.min(ui.rd.si + 1, ui.rd.steps.length - 1);
    refreshSheet(true);
  }

  // ---------- what each step shows ----------
  function rdBig(text, extra) {
    return '<div class="rd-big' + (extra ? ' ' + extra : '') + '">' + esc(text) + '</div>';
  }
  function rdWordStep(s, p) {
    var w = s.w,
      h = '';
    if (s.ph === 'look') {
      h +=
        '<p class="rd-say">' +
        (s.again ? 'A word to look at again. ' : '') +
        'Mum says the word. Look at it until you would know it again.</p>' +
        rdBig(w) +
        '<div class="btns" style="justify-content:center">' +
        sayWordBtn(w) +
        '</div>' +
        '<div class="btns rd-go"><button class="btn" data-act="rd-ph" data-v="build">I know it by heart — hide it</button><button class="btn ghost small" data-act="rd-knew">I knew this one already</button></div>';
      return h;
    }
    if (s.ph === 'build') {
      if (!s.x) {
        var chars = w.split('');
        var letters = chars.filter(function (c) {
          return /[A-Za-z]/.test(c);
        });
        var pool = 'abcdefghijklmnoprstuwy'.split('').filter(function (c) {
          return w.toLowerCase().indexOf(c) < 0;
        });
        var extra = rdShuffle(pool).slice(0, letters.length < 4 ? 2 : 3);
        s.x = {
          tiles: rdShuffle(letters.concat(extra)).map(function (c, i) {
            return { c: c, i: i, used: false };
          }),
          got: 0
        };
      }
      var X = s.x,
        k = 0;
      var slots = w
        .split('')
        .map(function (c) {
          if (!/[A-Za-z]/.test(c)) return '<span class="rd-slot fixed">' + esc(c) + '</span>';
          var filled = k < X.got;
          k++;
          return '<span class="rd-slot' + (filled ? ' f' : '') + '">' + (filled ? esc(c) : '') + '</span>';
        })
        .join('');
      var done = X.got >= w.replace(/[^A-Za-z]/g, '').length;
      h +=
        '<p class="rd-say">' +
        (done ? 'You made it from memory!' : 'Now make the word with the letters.') +
        '</p>' +
        '<div class="btns" style="justify-content:center">' +
        sayWordBtn(w) +
        '</div>' +
        (ui.rdPeek ? rdBig(w, 'peek') : '') +
        '<div class="rd-slots" aria-label="The word so far">' +
        slots +
        '</div>';
      if (!done)
        h +=
          '<div class="rd-tiles">' +
          X.tiles
            .map(function (t) {
              return (
                '<button class="rd-tile"' +
                (t.used ? ' disabled' : '') +
                ' data-act="rd-letter" data-v="' +
                t.i +
                '">' +
                esc(t.c) +
                '</button>'
              );
            })
            .join('') +
          '</div>' +
          '<div class="btns rd-go"><button class="btn ghost small" data-act="rd-peek">👀 Peek</button></div>';
      else
        h +=
          '<div class="btns rd-go"><button class="btn" data-act="rd-ph" data-v="find">Now find it among the words</button></div>';
      return h;
    }
    // find: every copy of the word among the loose words
    if (!s.x) {
      var others = rdWords(p).filter(function (k2) {
        return k2 !== w;
      });
      var more = Object.keys(rdState().known).filter(function (k2) {
        return k2 !== w && others.indexOf(k2) < 0;
      });
      var pick = rdShuffle(others).slice(0, 5);
      if (pick.length < 5) pick = pick.concat(rdShuffle(more).slice(0, 5 - pick.length));
      if (pick.length < 5) {
        var nxt = rdPoems()[(rdIdx() + 1) % rdPoems().length];
        pick = pick.concat(
          rdShuffle(
            rdWords(nxt).filter(function (k2) {
              return k2 !== w && pick.indexOf(k2) < 0;
            })
          ).slice(0, 5 - pick.length)
        );
      }
      s.x = {
        cards: rdShuffle([w, w, w].concat(pick)).map(function (c, i) {
          return { c: c, i: i, f: false };
        })
      };
    }
    var left = s.x.cards.filter(function (c) {
      return c.c === w && !c.f;
    }).length;
    h +=
      '<p class="rd-say">' +
      (left ? 'Find every “' + esc(w) + '”. There are ' + left + ' more.' : 'All found!') +
      '</p>' +
      '<div class="btns" style="justify-content:center">' +
      sayWordBtn(w) +
      '</div>' +
      '<div class="rd-cards">' +
      s.x.cards
        .map(function (c) {
          return (
            '<button class="rd-card' +
            (c.f ? ' f' : '') +
            '"' +
            (c.f ? ' disabled' : '') +
            ' data-act="rd-find" data-v="' +
            c.i +
            '">' +
            esc(c.c) +
            '</button>'
          );
        })
        .join('') +
      '</div>';
    if (!left)
      h +=
        '<div class="btns rd-go"><button class="btn" data-act="rd-learnt">' +
        (rdNextIsWord() ? 'Next word ›' : 'Read the column ›') +
        '</button></div>';
    return h;
  }
  function rdNextIsWord() {
    var n = ui.rd.steps[ui.rd.si + 1];
    return n && n.t === 'word';
  }
  function rdColumn(p) {
    var words = rdWords(p).filter(rdKnows);
    var c = ui.rd.col;
    if (c === 'up') words = words.slice().reverse();
    else if (c === 'mixed') words = ui.rd.mix || (ui.rd.mix = rdShuffle(words));
    return (
      '<p class="rd-say">Read each word as Mum points to it' +
      (ui.rd.kind === 'sound' ? ' — a quick warm-up before the word families.' : '.') +
      '</p>' +
      '<div class="seg" role="group" style="align-self:flex-start">' +
      [
        ['down', 'Down'],
        ['up', 'Up'],
        ['mixed', 'Mixed']
      ]
        .map(function (o) {
          return (
            '<button data-act="rd-col" data-v="' + o[0] + '" aria-pressed="' + (c === o[0]) + '">' + o[1] + '</button>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="rd-col">' +
      words
        .map(function (w) {
          return '<span>' + esc(w) + '</span>';
        })
        .join('') +
      '</div>' +
      '<div class="btns rd-go"><button class="btn" data-act="rd-next">I read them all ›</button></div>'
    );
  }
  function rdLinesStep(s, p) {
    var lines = rdLines(p);
    var usable = lines
      .map(function (l, i) {
        return i;
      })
      .filter(function (i) {
        return lines[i].toks.some(function (x) {
          return rdKnows(x.k);
        });
      });
    if (!usable.length)
      return '<p class="rd-say">No line has a word you know yet.</p><div class="btns rd-go"><button class="btn" data-act="rd-next">Go on ›</button></div>';
    var pos = Math.min(s.li, usable.length - 1);
    var L = lines[usable[pos]];
    if (!s.x || s.x.line !== usable[pos]) {
      var slots = L.toks.map(function (x) {
        return { t: x.t, k: x.k, known: rdKnows(x.k), f: !rdKnows(x.k) };
      });
      s.x = {
        line: usable[pos],
        slots: slots,
        tray: rdShuffle(
          slots
            .map(function (x, i) {
              return x.known ? { t: x.t, i: i, used: false } : null;
            })
            .filter(Boolean)
        )
      };
    }
    var X = s.x;
    var done = X.slots.every(function (x) {
      return x.f;
    });
    var hasCounter = X.slots.some(function (x) {
      return !x.known;
    });
    var h =
      '<div class="kicker">Line ' +
      (pos + 1) +
      ' of ' +
      usable.length +
      '</div>' +
      '<details class="rd-mum"><summary>Mum: the line to say</summary><p>' +
      esc(L.raw) +
      '</p></details>' +
      '<div class="btns" style="justify-content:center">' +
      sayWordBtn(L.raw, 'Hear the line') +
      '</div>' +
      '<p class="rd-say">' +
      (done
        ? 'Now read it to Mum.'
        : 'Mum says the line. Lay out the words in order.' +
          (hasCounter ? ' A counter ● stands for a word you will learn soon.' : '')) +
      '</p>' +
      '<div class="rd-strip">' +
      X.slots
        .map(function (x) {
          return x.f
            ? x.known
              ? '<span class="rd-card f">' + esc(x.t) + '</span>'
              : '<span class="rd-counter" title="A word to learn soon">●</span>'
            : '<span class="rd-card empty"></span>';
        })
        .join('') +
      '</div>';
    if (!done)
      h +=
        '<div class="rd-cards">' +
        X.tray
          .map(function (c, j) {
            return (
              '<button class="rd-card"' +
              (c.used ? ' disabled' : '') +
              ' data-act="rd-place" data-v="' +
              j +
              '">' +
              esc(c.t) +
              '</button>'
            );
          })
          .join('') +
        '</div>';
    else
      h +=
        '<div class="btns rd-go">' +
        (pos < usable.length - 1
          ? '<button class="btn" data-act="rd-line">Next line ›</button>'
          : '<button class="btn" data-act="rd-next">' + (s.all ? 'See the poem ›' : 'Finish ›') + '</button>') +
        '</div>';
    if (!done && pos < usable.length - 1)
      h += '<div class="btns"><button class="btn ghost small" data-act="rd-line">Skip this line</button></div>';
    if (!done && pos === usable.length - 1)
      h += '<div class="btns"><button class="btn ghost small" data-act="rd-next">Enough lines for today</button></div>';
    return h;
  }
  function rdFamStep(s, p) {
    var F = p.fam[s.f];
    var onset = F.from.slice(0, F.from.length - F.rime.length);
    var h =
      '<p class="rd-say">' +
      (!s.cut
        ? 'Read “' + esc(F.from) + '”. Say it slowly. What is left when the beginning is taken away?'
        : 'Put a new beginning on “' + esc(F.rime) + '” and read the new word. Talk about what it means.') +
      '</p>';
    h +=
      '<div class="rd-big rd-fam">' +
      (s.cut ? '<span class="rd-gone">' + esc(onset) + '</span>' : esc(onset)) +
      '<b>' +
      esc(F.rime) +
      '</b></div>';
    if (!s.cut)
      return (
        h +
        '<div class="btns rd-go"><button class="btn" data-act="rd-cut">Take away “' +
        esc(onset) +
        '”</button></div>'
      );
    var left = F.on.filter(function (o) {
      return s.made.indexOf(o) < 0;
    });
    h +=
      '<div class="rd-tiles">' +
      rdShuffleStable(s, F.on)
        .map(function (o) {
          var used = s.made.indexOf(o) >= 0;
          return (
            '<button class="rd-tile wide"' +
            (used ? ' disabled' : '') +
            ' data-act="rd-onset" data-v="' +
            esc(o) +
            '">' +
            esc(o) +
            '</button>'
          );
        })
        .join('') +
      '</div>';
    if (s.made.length)
      h +=
        '<div class="rd-col">' +
        [F.from]
          .concat(
            s.made.map(function (o) {
              return o + F.rime;
            })
          )
          .map(function (w, i) {
            return (
              '<span>' +
              (i ? '<i>' + esc(w.slice(0, w.length - F.rime.length)) + '</i>' + esc(F.rime) : esc(w)) +
              (i && rdLvl(w) < 9 ? '<sup class="rd-cw" title="A common word">★</sup>' : '') +
              '</span>'
            );
          })
          .join('') +
        '</div>' +
        (s.made.some(function (o) {
          return rdLvl(o + F.rime) < 9;
        })
          ? '<p class="small muted" style="margin:0;text-align:center">★ one of the common (Dolch) words</p>'
          : '');
    if (!left.length)
      h +=
        '<div class="btns rd-go"><button class="btn" data-act="rd-famdone">' +
        (ui.rd.steps[ui.rd.si + 1].t === 'fam' ? 'Next family ›' : 'Finish ›') +
        '</button></div>';
    return h;
  }
  function rdShuffleStable(s, arr) {
    return s.order || (s.order = rdShuffle(arr));
  }
  function rdReveal(p) {
    var id = (RDW === 'emma' ? 'rde_' : 'rd_') + p.id;
    return (
      '<p class="rd-say">Here is the poem you have been learning. Read it to Mum, clearly and beautifully.</p>' +
      '<div class="card"><div class="kicker">' +
      esc(p.by) +
      '</div><h3>' +
      esc(p.title) +
      '</h3><div class="poem rd-poem">' +
      esc(p.text) +
      '</div></div>' +
      '<div class="card"><h3 style="font-size:18px">Your reading</h3>' +
      rdRecButton(id) +
      audioSlot(id) +
      '</div>' +
      '<div class="btns rd-go"><button class="btn" data-act="rd-poemdone">I read the whole poem ✓</button></div>'
    );
  }
  var rdRec = null;
  function rdRecButton(id) {
    if (!(navigator.mediaDevices && window.MediaRecorder)) return '';
    var on = rdRec && rdRec.id === id;
    return (
      '<div class="btns"><button class="btn' +
      (on ? '' : ' ghost') +
      '" data-act="rd-rec" data-v="' +
      id +
      '">' +
      (on ? '■ Stop recording' : '🎙 Record your reading') +
      '</button></div>'
    );
  }
  function rdRecToggle(id) {
    if (rdRec) {
      var R = rdRec;
      rdRec = null;
      try {
        R.mr.stop();
      } catch (e) {}
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then(function (stream) {
        var types = ['audio/mp4', 'audio/webm', 'audio/aac'].filter(function (t) {
          try {
            return MediaRecorder.isTypeSupported(t);
          } catch (e) {
            return false;
          }
        });
        var mr = types.length ? new MediaRecorder(stream, { mimeType: types[0] }) : new MediaRecorder(stream);
        var chunks = [];
        mr.ondataavailable = function (e) {
          if (e.data && e.data.size) chunks.push(e.data);
        };
        mr.onstop = function () {
          stream.getTracks().forEach(function (t) {
            t.stop();
          });
          var blob = new Blob(chunks, { type: mr.mimeType || types[0] || 'audio/mp4' });
          var key = 'aud_' + id;
          vput(key, blob)
            .then(function () {
              if (aurls[key]) URL.revokeObjectURL(aurls[key]);
              aurls[key] = URL.createObjectURL(blob);
              toast('Recording saved');
              refreshSheet();
            })
            .catch(function () {
              toast('The recording could not be saved');
            });
        };
        rdRec = { id: id, mr: mr };
        mr.start();
        refreshSheet();
      })
      .catch(function () {
        toast('The microphone is not available. Allow it in Settings, or add a recording from Files.');
      });
  }
  function rdEnd(p) {
    var L = ui.rd;
    var learnt = L.learnt,
      fw = L.fw;
    var h = '<div class="rd-done"><div class="rd-big">Well read!</div>';
    if (learnt.length) h += '<p>New words today: <b>' + learnt.map(esc).join(', ') + '</b></p>';
    if (fw.length) h += '<p>Words made by sound: <b>' + fw.map(esc).join(', ') + '</b></p>';
    if (L.kind === 'poem' && rdState().done[p.id])
      h += '<p>You have read <b>' + esc(p.title) + '</b>. The next poem starts tomorrow.</p>';
    h += '<p class="small muted">' + rdKnownCount() + ' words in your word book so far.</p></div>';
    var logged = !!L.logged;
    h +=
      '<div class="btns rd-go">' +
      (logged
        ? '<span class="small muted">Lesson saved' + (doneToday(RD_TICK) ? ' and ticked for today ✓' : '') + '</span>'
        : '<button class="btn" data-act="rd-finish">Finish the lesson ✓</button>') +
      '</div>';
    return h;
  }
  function rdFinish() {
    var L = ui.rd;
    if (!L || L.logged) return;
    var r = rdState();
    var d = cur();
    if (L.learnt.length || L.fw.length || L.kind !== 'sight')
      r.log[String(Date.now())] = {
        n: d ? d.n : 0,
        d: today(),
        p: L.pid,
        k: L.kind,
        w: L.learnt.slice(),
        f: L.fw.slice()
      };
    L.logged = true;
    if (d && !doneToday(RD_TICK)) addToday(RD_TICK);
    else save();
    render();
    refreshSheet(true);
  }

  // ---------- the sheet ----------
  function rdPeekFor(who) {
    return rdWith(who, rdPeek);
  }
  function rdPeek() {
    var p = rdPoem();
    if (!p) return '';
    if (rdState().done[p.id]) return 'All the poems are read';
    var w = rdWords(p),
      k = w.filter(rdKnows).length;
    return 'Poem ' + (rdIdx() + 1) + ' · ' + k + ' of ' + w.length + ' words';
  }
  function rdTabs(view) {
    return (
      '<div class="seg" role="group" aria-label="Reading">' +
      [
        ['today', 'Today'],
        ['words', 'Words'],
        ['poems', 'Poems'],
        ['record', 'Record'],
        ['how', 'How']
      ]
        .map(function (o) {
          return (
            '<button data-act="rd-view" data-v="' +
            o[0] +
            '" aria-pressed="' +
            (view === o[0]) +
            '">' +
            o[1] +
            '</button>'
          );
        })
        .join('') +
      '</div>'
    );
  }
  function rdToday(p0) {
    if (RDW === 'emily' && !rdKnownCount() && !ui.rdNoPlace)
      return '<div class="card"><h3>Before the first lesson</h3><p style="margin:0 0 10px">Know some words already? A quick check finds where to begin.</p><div class="btns"><button class="btn" data-act="rd-view" data-v="place">Do the placement check</button><button class="btn ghost" data-act="rd-noplace">Start lessons from the beginning</button></div></div>';
    var keep = ui.rd && ui.rd.date === today() && (ui.rd.pid === p0.id || ui.rd.kind === 'poem');
    if (!keep) rdStart(rdSuggest(p0));
    var p = rdLP();
    var w = rdWords(p),
      k = w.filter(rdKnows).length;
    var head =
      '<div class="kicker">Poem ' +
      (rdPoems().indexOf(p) + 1) +
      ' of ' +
      rdPoems().length +
      ' · ' +
      k +
      ' of ' +
      w.length +
      ' words known</div>' +
      '<div class="rd-dots" aria-hidden="true">' +
      w
        .map(function (x) {
          return '<i class="' + (rdKnows(x) ? 'f' : '') + '"></i>';
        })
        .join('') +
      '</div>';
    var L = ui.rd;
    var kinds = rdKinds(rdPoem());
    var names = { sight: 'New words', sound: 'Word families', poem: 'The poem' };
    var pick =
      '<div class="seg" role="group" aria-label="Kind of lesson">' +
      ['sight', 'sound', 'poem']
        .map(function (o) {
          var ok = kinds[o];
          return (
            '<button data-act="rd-kind" data-v="' +
            o +
            '" aria-pressed="' +
            (L.kind === o) +
            '"' +
            (ok ? '' : ' disabled') +
            '>' +
            names[o] +
            '</button>'
          );
        })
        .join('') +
      '</div>';
    var s = rdStep();
    var body = '';
    if (!s) body = '<p class="rd-say">Nothing left to do in this poem.</p>';
    else if (s.t === 'warm')
      body =
        '<p class="rd-say">Warm-up: read each word as Mum points to it. Tap any word you have forgotten; it comes back to be learnt again next lesson.</p><div class="rd-cards">' +
        s.words
          .map(function (x) {
            var ag = !!rdState().again[x];
            return (
              '<button class="rd-card' +
              (ag ? ' ag' : '') +
              '" data-act="rd-againw" data-v="' +
              esc(x) +
              '" aria-pressed="' +
              ag +
              '">' +
              esc(x) +
              '</button>'
            );
          })
          .join('') +
        '</div><div class="btns rd-go"><button class="btn" data-act="rd-next">On to the new words ›</button></div>';
    else if (s.t === 'word')
      body =
        '<div class="kicker">Word ' +
        ui.rd.steps.filter(function (x, i) {
          return x.t === 'word' && i <= ui.rd.si;
        }).length +
        ' of ' +
        ui.rd.steps.filter(function (x) {
          return x.t === 'word';
        }).length +
        '</div>' +
        rdWordStep(s, p);
    else if (s.t === 'column') body = rdColumn(p);
    else if (s.t === 'lines') body = rdLinesStep(s, p);
    else if (s.t === 'fam') body = rdFamStep(s, p);
    else if (s.t === 'reveal') body = rdReveal(p);
    else if (s.t === 'end') body = rdEnd(p);
    var stop =
      s && s.t !== 'end' && L.kind === 'sight'
        ? '<div class="btns" style="justify-content:flex-end"><button class="btn ghost small" data-act="rd-stop">Stop here for today</button></div>'
        : '';
    return head + pick + '<div class="rd-stage">' + body + '</div>' + stop;
  }
  function rdChip(k) {
    var r = rdState();
    var ag = !!r.again[k];
    return (
      '<button class="rd-chip' +
      (r.known[k].s === 'f' ? ' snd' : '') +
      (ag ? ' ag' : '') +
      '" data-act="' +
      (ui.rdManage ? 'rd-forget' : 'rd-againw') +
      '" data-v="' +
      esc(k) +
      '"' +
      (ui.rdManage ? '' : ' aria-pressed="' + ag + '"') +
      '>' +
      esc(k) +
      '</button>'
    );
  }
  function rdWordBook() {
    var r = rdState();
    var keys = Object.keys(r.known);
    var h =
      '<p style="margin:0"><b>' +
      keys.length +
      '</b> words you can read. ' +
      (ui.rdManage
        ? 'Tap a word to take it out of your book altogether.'
        : 'Tap a word you have forgotten to learn it again next lesson.') +
      '</p>';
    if (RD.common && RDW === 'emily') {
      h +=
        '<div class="card"><h3 style="font-size:18px">Common words</h3>' +
        RD.common.levels
          .map(function (L) {
            var k = L.words.filter(rdKnows).length;
            return (
              '<details class="rd-lvl"><summary><span>' +
              esc(L.name) +
              '</span><span class="rd-bar"><i style="width:' +
              Math.round((100 * k) / L.words.length) +
              '%"></i></span><b>' +
              k +
              '/' +
              L.words.length +
              '</b></summary><p class="small" style="margin:6px 0 0">Not yet: ' +
              esc(
                L.words
                  .filter(function (w) {
                    return !rdKnows(w);
                  })
                  .join(', ') || 'none — all known!'
              ) +
              '</p></details>'
            );
          })
          .join('') +
        '<p class="small muted" style="margin:8px 0 0">' +
        esc(RD.common.src) +
        '</p><div class="btns" style="margin-top:8px"><button class="btn ghost small" data-act="rd-view" data-v="place">Placement check</button></div></div>';
    }
    var ag = rdAgainList();
    if (ag.length) h += '<p class="small" style="margin:0"><b>To look at again:</b> ' + esc(ag.join(', ')) + '</p>';
    rdPoems().forEach(function (p) {
      var mine = keys.filter(function (k) {
        return r.known[k].p === p.id;
      });
      if (!mine.length) return;
      var sight = mine.filter(function (k) {
          return r.known[k].s !== 'f';
        }),
        snd = mine.filter(function (k) {
          return r.known[k].s === 'f';
        });
      h +=
        '<div class="card"><div class="kicker">' +
        esc(p.title) +
        '</div><div class="rd-chips">' +
        sight.concat(snd).map(rdChip).join('') +
        '</div></div>';
    });
    var ids = {};
    rdPoems().forEach(function (p) {
      ids[p.id] = 1;
    });
    var other = keys.filter(function (k) {
      return !ids[r.known[k].p];
    });
    var placed = other.filter(function (k) {
        return r.known[k].s === 'p';
      }),
      rest = other.filter(function (k) {
        return r.known[k].s !== 'p';
      });
    if (placed.length)
      h +=
        '<div class="card"><div class="kicker">From the placement check</div><div class="rd-chips">' +
        placed
          .sort(function (a, b) {
            return rdLvl(a) - rdLvl(b);
          })
          .map(rdChip)
          .join('') +
        '</div></div>';
    if (rest.length)
      h +=
        '<div class="card"><div class="kicker">Other words</div><div class="rd-chips">' +
        rest.map(rdChip).join('') +
        '</div></div>';
    h +=
      '<p class="small muted">Filled words you read at sight; outlined words you made by sound in the word families; dashed words are to be looked at again.</p>';
    h +=
      '<div class="btns"><button class="btn ghost small" data-act="rd-manage">' +
      (ui.rdManage ? 'Done' : 'Take out a word') +
      '</button></div>';
    return h;
  }
  function rdPoemsView() {
    var r = rdState();
    var ci = rdIdx();
    return (
      '<div class="card"><ul class="list">' +
      rdPoems()
        .map(function (p, i) {
          var w = rdWords(p),
            k = w.filter(rdKnows).length;
          var fd = (p.fam || []).filter(function (f, j) {
            return r.fam[p.id + ':' + j];
          }).length;
          var st = r.done[p.id]
            ? '✓ read'
            : k + '/' + w.length + ' words · ' + fd + '/' + (p.fam || []).length + ' families';
          return (
            '<li class="' +
            (i === ci ? 'cur' : '') +
            '"><span><b>' +
            (i + 1) +
            '. ' +
            esc(p.title) +
            '</b> <span class="small muted">' +
            esc(p.by) +
            ' · ' +
            st +
            '</span></span>' +
            '<span class="btns" style="flex:none">' +
            (r.done[p.id]
              ? '<button class="btn ghost small" data-act="rd-again" data-v="' + i + '">Read again</button>'
              : (i === ci
                  ? '<span class="small">Learning now</span>'
                  : '<button class="btn ghost small" data-act="rd-go" data-v="' + i + '">Learn next</button>') +
                '<button class="btn ghost small" data-act="rd-knowpoem" data-v="' +
                i +
                '">' +
                (ui.rdKnowAsk === i ? 'Tap again to confirm' : 'I know it') +
                '</button>') +
            '</span></li>'
          );
        })
        .join('') +
      '</ul></div>' +
      '<p class="small muted" style="margin:0">' +
      (RDW === 'emma'
        ? 'You build the longer, less common words of each poem; the short everyday words count as known.'
        : 'Poems run from the most common words to the least. If you can already read a poem, tap “I know it”: its words go into your word book and it is marked read.') +
      '</p>' +
      '<div class="card"><h3 style="font-size:18px">New words in one lesson</h3><div class="seg" role="group">' +
      [3, 5, 8, 10]
        .map(function (n) {
          var on = rdPer() === n;
          return '<button data-act="rd-per" data-v="' + n + '" aria-pressed="' + on + '">' + n + '</button>';
        })
        .join('') +
      '</div><p class="small muted" style="margin:6px 0 0">Mason aims at about ten a day. ' +
      (RDW === 'emma' ? 'Fewer is fine when the words are long.' : 'Fewer is fine while you are beginning.') +
      '</p></div>' +
      '<p class="small muted">Poem texts: ' +
      esc(
        Array.from(
          new Set(
            rdPoems().map(function (p) {
              return p.src.split('. ')[0].split(', Project')[0];
            })
          )
        ).join('; ')
      ) +
      '.</p>'
    );
  }
  function rdRecordView() {
    var r = rdState();
    var ts = Object.keys(r.log).sort(function (a, b) {
      return b - a;
    });
    if (!ts.length) return '<p class="muted">Lessons will be listed here once you finish one.</p>';
    var byId = {};
    rdPoems().forEach(function (p) {
      byId[p.id] = p;
    });
    var names = { sight: 'New words', sound: 'Word families', poem: 'Read the poem', place: 'Placement check: read' };
    return (
      '<div class="card"><ul class="list">' +
      ts
        .map(function (t) {
          var e = r.log[t];
          var p = byId[e.p];
          var det =
            (e.w && e.w.length ? e.w.join(', ') : '') +
            (e.f && e.f.length ? (e.w && e.w.length ? ' · ' : '') + 'by sound: ' + e.f.join(', ') : '');
          return (
            '<li style="display:block"><b>' +
            esc(fmtDate(e.d)) +
            (e.n ? ' · Day ' + e.n : '') +
            '</b> — ' +
            esc(names[e.k] || e.k) +
            ', ' +
            esc(p ? p.title : e.p ? e.p : e.w.length + ' words') +
            (det ? '<br><span class="small">' + esc(det) + '</span>' : '') +
            '</li>'
          );
        })
        .join('') +
      '</ul></div>'
    );
  }
  function rdHow() {
    var M = RD.method;
    return (
      '<div class="card"><h3>How a reading lesson goes</h3><ol style="margin:0;padding-left:22px;display:flex;flex-direction:column;gap:6px">' +
      M.steps
        .map(function (x) {
          return '<li><b>' + esc(x[0]) + '.</b> ' + esc(x[1]) + '</li>';
        })
        .join('') +
      '</ol>' +
      '<ul style="margin:10px 0 0;padding-left:20px">' +
      M.notes
        .map(function (x) {
          return '<li>' + esc(x) + '</li>';
        })
        .join('') +
      '</ul><p class="small muted" style="margin:8px 0 0">' +
      esc(M.src) +
      '</p></div>'
    );
  }
  function rdPlaceStart() {
    var lv = RD.common.levels.map(function (L) {
      return rdShuffle(
        L.words.filter(function (w) {
          return !rdKnows(w);
        })
      );
    });
    ui.rdPlace = { lv: lv, l: 0, i: 0, miss: 0, got: [], not: [], over: false };
  }
  function rdPlaceView() {
    if (!RD.common) return '<p>No word list.</p>';
    var P = ui.rdPlace;
    if (!P)
      return '<div class="card"><h3>Placement check</h3><p style="margin:0 0 8px">Read the common words one at a time, easiest first. Tap <b>I read it</b> only if you read it straight away without sounding it out. The check stops by itself when a level gets too hard.</p><p class="small muted" style="margin:0 0 10px">Words you know go into your word book, so lessons skip them. About 5 to 10 minutes; you can stop at any time and keep what you have done.</p><div class="btns"><button class="btn" data-act="rd-pstart">Start the check</button></div></div>';
    while (P.l < P.lv.length && P.i >= P.lv[P.l].length) {
      P.l++;
      P.i = 0;
      P.miss = 0;
    }
    if (P.over || P.l >= P.lv.length) {
      var lvlName = P.l < RD.common.levels.length ? RD.common.levels[P.l].name : '';
      return (
        '<div class="rd-done"><div class="rd-big">Check done</div><p>You read <b>' +
        P.got.length +
        '</b> common words' +
        (P.not.length ? ' and have <b>' + P.not.length + '</b> to learn' : '') +
        '.' +
        (P.over && lvlName ? ' The ' + esc(lvlName.toLowerCase()) + ' words are where you are now.' : '') +
        '</p>' +
        (P.not.length ? '<p class="small">Not yet: ' + esc(P.not.join(', ')) + '</p>' : '') +
        '<p class="small muted">The words you read are in your word book. Your lessons will teach the rest as they come up in the poems.</p></div>' +
        '<div class="btns rd-go"><button class="btn" data-act="rd-view" data-v="today">Back to today</button><button class="btn ghost small" data-act="rd-pdone">Close the check</button></div>'
      );
    }
    var L = RD.common.levels[P.l],
      w = P.lv[P.l][P.i];
    var left = P.lv.slice(P.l).reduce(function (t, a, j) {
      return t + a.length - (j === 0 ? P.i : 0);
    }, 0);
    return (
      '<div class="rd-stage"><div class="kicker">' +
      esc(L.name) +
      ' · ' +
      left +
      ' words left to check</div>' +
      rdBig(w) +
      '<div class="btns rd-go"><button class="btn" data-act="rd-pans" data-v="1">I read it</button><button class="btn ghost" data-act="rd-pans" data-v="0">Not yet</button></div></div>' +
      '<div class="btns" style="justify-content:flex-end"><button class="btn ghost small" data-act="rd-pstop">Stop the check here</button></div>'
    );
  }
  function rdPlaceAns(ok) {
    var P = ui.rdPlace;
    var w = P.lv[P.l][P.i];
    var r = rdState();
    if (ok) {
      P.got.push(w);
      if (!r.known[w]) {
        var d = cur();
        r.known[w] = { n: d ? d.n : 0, d: today(), p: '', s: 'p' };
      }
      delete r.again[w];
      P.miss = 0;
    } else {
      P.not.push(w);
      P.miss++;
    }
    P.i++;
    // Stop when she misses five in a row, or more than half of a level once ten have been tried.
    var tried = P.i,
      missedHere = P.not.filter(function (x) {
        return P.lv[P.l].indexOf(x) >= 0;
      }).length;
    if (P.miss >= 5 || (tried >= 10 && missedHere > tried / 2)) P.over = true;
    save();
  }
  function rdPlaceFinish() {
    var P = ui.rdPlace;
    if (!P || P.logged) return;
    P.logged = true;
    if (P.got.length || P.not.length) {
      var d = cur();
      rdState().log[String(Date.now())] = { n: d ? d.n : 0, d: today(), p: '', k: 'place', w: P.got.slice(), f: [] };
      save();
    }
  }
  // ---------- 识字: MOE 识读字 and 识写字, a few new characters a day, with spaced review ----------
  // The older girl follows the 《欢乐伙伴》 list (P1–P6), the younger girl the 《欢乐伙伴2.0》 list. Lists are in data/zi.js.
  // Reading: see the character, say it, check with the pinyin and words (and the voice), say whether you knew it.
  // Writing: copy new 识写字 three times looking, then on later days write them from memory and check.
  // Review gaps grow 1, 2, 4, 8 … school days, so breaks for travel do not pile up reviews.
  var ZW = 'emma',
    ZI_TICK = 'e_zi',
    ZGAP = [0, 1, 2, 4, 8, 16, 32, 64];
  var Z = window.ZI || { lists: {}, py: {}, words: {} };
  function ziState() {
    var all = S.zi || (S.zi = {});
    var z = all[ZW] || (all[ZW] = {});
    if (!z.list) z.list = ZW === 'emma' ? 'v1' : 'v2';
    if (z.rp == null) z.rp = 0;
    if (z.wp == null) z.wp = 0;
    if (!z.r) z.r = {};
    if (!z.w) z.w = {};
    if (!z.log) z.log = {};
    if (!z.nr) z.nr = ZW === 'emma' ? 5 : 3;
    if (!z.nw) z.nw = ZW === 'emma' ? 3 : 2;
    // Most reviews in one day's session: reading, then writing. The rest wait for the next school day.
    if (z.vr == null) z.vr = ZW === 'emma' ? 30 : 8;
    if (z.vw == null) z.vw = ZW === 'emma' ? 12 : 4;
    return z;
  }
  var ZORD = {};
  // Flat order of the list: each character once, in lesson order, with the semester (一上 …) it belongs to.
  function ziOrder(key) {
    if (ZORD[key]) return ZORD[key];
    var L = (Z.lists[key] || { lessons: [] }).lessons,
      r = [],
      w = [],
      sr = {},
      sw = {},
      sems = [];
    L.forEach(function (l) {
      if (sems.indexOf(l[0]) < 0) sems.push(l[0]);
      l[2].split('').forEach(function (c) {
        if (!sr[c]) {
          sr[c] = 1;
          r.push({ c: c, s: l[0], l: l[1] });
        }
      });
      l[3].split('').forEach(function (c) {
        if (!sw[c]) {
          sw[c] = 1;
          w.push({ c: c, s: l[0], l: l[1] });
        }
      });
    });
    return (ZORD[key] = { r: r, w: w, sems: sems });
  }
  function ziDay() {
    var d = cur();
    return d ? d.n : S.days.length ? S.days[S.days.length - 1].n : 0;
  }
  function ziWords(c) {
    var w = Z.words[c];
    if (!w) return [];
    return Array.isArray(w) ? w : w[ziState().list] || [];
  }

  function ziSayText(c) {
    return c;
  }
  // Recorded voices (audio-cmn: words read by Yue Tan, syllables by Chen Wang): the character, then its words.
  // Anything not recorded is read by the iPad's own Chinese voice.
  var ziAud = null,
    ziQ = [];
  function ziHex(w) {
    return w
      .split('')
      .map(function (ch) {
        return ch.charCodeAt(0).toString(16);
      })
      .join('-');
  }
  // Which voice: the iPad's own (the one chosen in Settings → Accessibility → Spoken Content), or the recordings.
  function ziVoicePref() {
    try {
      return localStorage.getItem('zi-voice') || 'ios';
    } catch (e) {
      return 'ios';
    }
  }
  function ziClips(c, wordOnly) {
    var out = [],
      au = Z.au && Z.au[c];
    if (ziVoicePref() === 'ios') {
      if (!wordOnly) out.push({ tts: c });
      ziWords(c).forEach(function (x) {
        if (!wordOnly || x[0] === wordOnly) out.push({ tts: x[0] });
      });
      return out;
    }
    if (!wordOnly)
      out.push(au === 1 ? 'data/audio/' + ziHex(c) + '.mp3' : au ? 'data/audio/s/' + au + '.mp3' : { tts: c });
    ziWords(c).forEach(function (x) {
      if (!wordOnly || x[0] === wordOnly) out.push(x[2] ? 'data/audio/' + ziHex(x[0]) + '.mp3' : { tts: x[0] });
    });
    return out;
  }
  function ziPlayQ() {
    var n = ziQ.shift();
    if (!n) return;
    if (n.tts) {
      ziTTS(n.tts, ziPlayQ);
      return;
    }
    if (!ziAud) ziAud = new Audio();
    ziAud.onended = function () {
      setTimeout(ziPlayQ, 280);
    };
    ziAud.onerror = function () {
      setTimeout(ziPlayQ, 50);
    };
    ziAud.src = n;
    var pr = ziAud.play();
    if (pr && pr.catch) pr.catch(function () {});
  }
  function ziTTS(t, done, slowly) {
    try {
      var s = window.speechSynthesis;
      if (!s) {
        if (done) done();
        return;
      }
      // The iPad voice clips very short phrases; ending each with a full stop lets it finish the word properly.
      var said = /[。！？，.!?]$/.test(t) ? t : t + '。';
      var u = new SpeechSynthesisUtterance(said);
      u.lang = 'zh-CN';
      u.rate = slowly ? 0.8 : 0.95;
      // the Chinese voice chosen in Grown-ups › Read-aloud voices, or the most natural one on this iPad
      var zv = window.SDsayVoice && window.SDsayVoice(true);
      if (zv) {
        u.voice = zv;
        u.lang = zv.lang;
      }
      // Safari can stop an utterance halfway if nothing holds on to it, so keep the last few.
      ziTTS.keep = (ziTTS.keep || []).concat([u]).slice(-4);
      u.onend = function () {
        if (done) setTimeout(done, 120);
      };
      u.onerror = function () {
        if (done) done();
      };
      s.speak(u);
    } catch (e) {
      if (done) done();
    }
  }

  function ziSpeakChar(c, wordOnly) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
    if (ziAud) ziAud.pause();
    ziQ = ziClips(c, wordOnly);
    ziPlayQ();
  }
  function ziDue(bag, day) {
    return Object.keys(bag)
      .filter(function (c) {
        return bag[c].d <= day;
      })
      .sort(function (a, b) {
        return bag[a].d - bag[b].d || bag[a].b - bag[b].b;
      });
  }
  function ziGrade(bag, c, ok) {
    var e = bag[c] || (bag[c] = { b: 0, d: 0 });
    var day = ziDay();
    if (ok) {
      e.b = Math.min(ZGAP.length - 1, (e.b || 0) + 1);
      e.d = day + ZGAP[e.b];
    } else {
      e.b = 1;
      e.d = day + 1;
    }
  }
  function ziCharHTML(c, big) {
    return '<span class="zi-c' + (big ? ' big' : '') + '">' + esc(c) + '</span>';
  }
  function ziWordsHTML(c, hide, noPy) {
    var w = ziWords(c);
    if (!w.length) return '';
    return (
      '<div class="zi-words">' +
      w
        .map(function (x) {
          var t = hide
            ? x[0]
                .split('')
                .map(function (ch) {
                  return ch === c ? '□' : ch;
                })
                .join('')
            : x[0];
          return (
            '<span><b>' +
            esc(t) +
            '</b>' +
            (noPy ? '' : '<i>' + esc(x[1]) + '</i>') +
            (x[3] && !hide ? '<em>' + esc(x[3]) + '</em>' : '') +
            '</span>'
          );
        })
        .join('') +
      '</div>'
    );
  }
  // Pinyin stays hidden on a new character until she taps to see it.
  function ziPyBtn(R) {
    return R.py
      ? ''
      : '<div class="btns" style="justify-content:center"><button class="btn ghost small" data-act="zi-py">Show the pinyin</button></div>';
  }
  // Say it, then compare: she records herself; then the model (the character and its first word) plays, then her own voice.
  // Nothing is graded or kept: it is for her ear only.
  var ziCmp = null;
  function ziCmpHTML(c) {
    if (!(navigator.mediaDevices && window.MediaRecorder)) return '';
    var on = ziCmp && ziCmp.c === c && ziCmp.mr,
      has = ziCmp && ziCmp.c === c && ziCmp.url;
    return (
      '<div class="btns" style="justify-content:center">' +
      (on
        ? '<button class="btn small" data-act="zi-cmp" data-v="' +
          esc(c) +
          '">■ Done</button><span class="small" style="color:#b3261e">● listening to you…</span>'
        : '<button class="btn ghost small" data-act="zi-cmp" data-v="' +
          esc(c) +
          '">🎙 Say it, then compare</button>' +
          (has
            ? '<button class="btn ghost small" data-act="zi-cmpplay" data-v="' + esc(c) + '">▶ Compare again</button>'
            : '')) +
      '</div>' +
      (has && !on
        ? '<p class="small muted" style="margin:2px 0 0;text-align:center">First the recording, then you. Do they sound the same, tones too?</p>'
        : '')
    );
  }
  function ziCmpPlay(c) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
    if (ziAud) ziAud.pause();
    ziQ = ziClips(c).slice(0, 2);
    if (ziCmp && ziCmp.url) ziQ.push(ziCmp.url);
    ziPlayQ();
  }
  function ziCmpToggle(c) {
    if (ziCmp && ziCmp.mr) {
      var M = ziCmp.mr;
      ziCmp.mr = null;
      try {
        M.stop();
      } catch (e) {}
      return;
    }
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
    if (ziAud) ziAud.pause();
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then(function (stream) {
        var types = ['audio/mp4', 'audio/webm', 'audio/aac'].filter(function (t) {
          try {
            return MediaRecorder.isTypeSupported(t);
          } catch (e) {
            return false;
          }
        });
        var mr = types.length ? new MediaRecorder(stream, { mimeType: types[0] }) : new MediaRecorder(stream),
          chunks = [];
        mr.ondataavailable = function (e) {
          if (e.data && e.data.size) chunks.push(e.data);
        };
        mr.onstop = function () {
          stream.getTracks().forEach(function (t) {
            t.stop();
          });
          if (ziCmp && ziCmp.url) URL.revokeObjectURL(ziCmp.url);
          ziCmp = {
            c: c,
            url: URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || types[0] || 'audio/mp4' }))
          };
          refreshSheet();
          ziCmpPlay(c);
        };
        if (ziCmp && ziCmp.url && ziCmp.c !== c) URL.revokeObjectURL(ziCmp.url);
        ziCmp = { c: c, mr: mr, url: ziCmp && ziCmp.c === c ? ziCmp.url : null };
        mr.start();
        refreshSheet();
      })
      .catch(function () {
        toast('The microphone is not available. Allow it in Settings.');
      });
  }
  function ziSayBtn(c, word) {
    return (
      '<button class="btn ghost small" data-act="zi-say" data-v="' +
      esc(c) +
      (word ? '|' + esc(word) : '') +
      '">🔊 Listen</button>'
    );
  }

  // Build today's session: reviews due, then new 识读字, then new 识写字 to copy, then 识写字 due from memory.
  function ziBuild() {
    var z = ziState(),
      O = ziOrder(z.list),
      day = ziDay(),
      q = [];
    ziDue(z.r, day)
      .slice(0, z.vr)
      .forEach(function (c) {
        q.push({ k: 'rr', c: c });
      });
    // New characters are taken in list order; the place in the list only moves on once each one has been done.
    var n = 0,
      rp = z.rp;
    while (n < z.nr && rp < O.r.length) {
      var it = O.r[rp];
      if (!z.r[it.c]) {
        q.push({ k: 'rn', c: it.c, x: rp });
        n++;
      }
      rp++;
    }
    var known = function (c) {
      return (
        !!z.r[c] ||
        q.some(function (x) {
          return x.c === c && x.k === 'rn';
        })
      );
    };
    var m = 0,
      wp = z.wp;
    while (m < z.nw && wp < O.w.length && known(O.w[wp].c)) {
      var iw = O.w[wp];
      if (!z.w[iw.c]) {
        q.push({ k: 'wn', c: iw.c, x: wp });
        m++;
      }
      wp++;
    }
    ziDue(z.w, day)
      .slice(0, z.vw)
      .forEach(function (c) {
        q.push({ k: 'wr', c: c });
      });
    return { q: q, i: 0, shown: false, again: [], got: 0, miss: 0, nNew: n, nWrite: m, capped: 1 };
  }
  // A session made before the review limit was set: keep the cards already done, the new characters and the
  // ones coming back, and drop reviews beyond the limit. Those are still due and come on the next school day.
  function ziCapRun(z, R) {
    if (!R || R.capped) return;
    var lim = { rr: z.vr, wr: z.vw },
      used = { rr: 0, wr: 0 };
    R.q = R.q.filter(function (x, idx) {
      if (!(x.k in lim) || x.again) return true;
      if (idx < R.i || used[x.k] < lim[x.k]) {
        used[x.k]++;
        return true;
      }
      return false;
    });
    R.capped = 1;
    save();
  }
  function ziNeed(c) {
    if (!HZ[c]) {
      hzLoad(c, function () {
        if (ui.zi) refreshSheet();
      });
    }
  }
  var ZSPEEDS = [
    [0.6, 'Slow'],
    [1, 'Normal'],
    [1.5, 'Fast'],
    [2.2, 'Very fast']
  ];
  function ziSpeed() {
    try {
      var v = +localStorage.getItem('zi-speed');
      return v > 0 ? v : 1;
    } catch (e) {
      return 1;
    }
  }
  function ziWriteHTML(c, recall, covered) {
    var d = HZ[c],
      sp = ziSpeed();
    if (covered)
      return '<div class="zi-play"><div class="zi-covered">🙈<br><span class="small">Hidden. Write it from memory, then show it and check.</span></div><div class="btns" style="justify-content:center"><button class="btn" data-act="zi-cover">Show</button></div></div>';
    return (
      '<div class="zi-play"><div id="hzbox">' +
      hzSVG(c, 'plain', 200) +
      '</div><div id="hzlab" class="zi-lab">' +
      (d
        ? '<b>' + d.s.length + (d.s.length === 1 ? ' stroke' : ' strokes') + '</b> · ' + d.n.map(esc).join('、')
        : '') +
      '</div>' +
      '<div class="btns" style="justify-content:center"><button class="btn" data-act="zi-play" data-v="' +
      esc(c) +
      '">▶ Watch the strokes</button>' +
      (ui.zi && ui.zi.run ? '<button class="btn ghost small" data-act="zi-cover">🙈 Hide</button>' : '') +
      '</div>' +
      '<div class="seg zi-speed" role="group" aria-label="Speed">' +
      ZSPEEDS.map(function (o) {
        return (
          '<button data-act="zi-speed" data-v="' + o[0] + '" aria-pressed="' + (sp === o[0]) + '">' + o[1] + '</button>'
        );
      }).join('') +
      '</div></div>'
    );
  }
  function ziCard(R) {
    var it = R.q[R.i],
      c = it.c;
    ziNeed(c);
    var h =
      '<div class="kicker">' +
      (R.i + 1) +
      ' of ' +
      R.q.length +
      ' · ' +
      { rr: '认读 · Do you know it?', rn: '认读 · New character', wn: '写字 · Copy it', wr: '写字 · From memory' }[
        it.k
      ] +
      '</div><div class="card zi-card">';
    if (it.k === 'rr') {
      h += ziCharHTML(c, true);
      if (!R.shown)
        h +=
          '<p class="rd-say">Say it aloud, and a word with it. Then check.</p><div class="btns"><button class="btn" data-act="zi-show">Check</button></div>';
      else
        h +=
          '<p class="zi-py">' +
          esc(Z.py[c] || '') +
          '</p>' +
          ziWordsHTML(c) +
          '<div class="btns" style="justify-content:center">' +
          ziSayBtn(ziSayText(c)) +
          '</div>' +
          ziCmpHTML(c) +
          hzExplain(c) +
          '<div class="btns"><button class="btn" data-act="zi-grade" data-v="1">I knew it ✓</button><button class="btn ghost" data-act="zi-grade" data-v="0">Not yet</button></div>';
    } else if (it.k === 'rn') {
      var shp = R.py || pyOn('zi');
      h +=
        ziCharHTML(c, true) +
        (shp ? '<p class="zi-py">' + esc(Z.py[c] || '') + '</p>' : '') +
        ziWordsHTML(c, false, !shp) +
        (shp ? '' : ziPyBtn(R)) +
        '<p class="rd-say">Listen, then read the character and the words aloud twice. Then look at how it is built.</p><div class="btns" style="justify-content:center">' +
        ziSayBtn(ziSayText(c)) +
        '</div>' +
        ziCmpHTML(c) +
        hzExplain(c) +
        '<div class="btns"><button class="btn" data-act="zi-next">Next ›</button><button class="btn ghost" data-act="zi-known">I already know this ✓</button></div>';
    } else if (it.k === 'wn') {
      h +=
        '<p class="zi-py">' +
        esc(Z.py[c] || '') +
        '</p>' +
        ziWordsHTML(c, R.cover) +
        ziWriteHTML(c, false, R.cover) +
        '<ol class="zi-steps"><li><b>Watch and listen.</b> Each stroke is drawn in red and its name is read out.</li><li><b>书空 (shū kōng).</b> Watch again and write it in the air with your finger, saying each stroke name.</li><li><b>Copy it twice</b> in your Chinese book, saying the stroke names as you write. Look at the whole character first; do not trace.</li><li><b>Tap 🙈 Hide</b> and write it once more from memory. Then tap Show and check.</li></ol>' +
        '<div class="btns">' +
        ziSayBtn(ziSayText(c)) +
        '<button class="btn" data-act="zi-next">I wrote it ›</button><button class="btn ghost" data-act="zi-known">I can already write it ✓</button></div>';
    } else {
      var w = ziWords(c);
      h += '<p class="zi-py" style="font-size:22px">' + esc(Z.py[c] || '') + '</p>' + ziWordsHTML(c, true);
      if (!R.shown)
        h +=
          '<p class="rd-say">Listen, then write the missing character from memory in your book. Then check.</p><div class="btns">' +
          ziSayBtn(c, w.length ? w[0][0] : '') +
          '<button class="btn" data-act="zi-show">Check</button></div>';
      else
        h +=
          ziWriteHTML(c, true, R.cover) +
          '<p class="small muted">Check the strokes as well as the shape. If any stroke was different, tap Not yet.</p><div class="btns"><button class="btn" data-act="zi-grade" data-v="1">I wrote it right ✓</button><button class="btn ghost" data-act="zi-grade" data-v="0">Not yet</button></div>';
    }
    return h + '</div>';
  }
  function ziToday() {
    var z = ziState(),
      R = ui.zi && ui.zi.run;
    if (z.run && z.run.date !== today()) {
      delete z.run;
      save();
    }
    ziCapRun(z, z.run);
    if (R && R !== z.run) ziCapRun(z, R);
    if (!z.placed && !Object.keys(z.r).length && !ui.ziNoPlace)
      return '<div class="card"><h3>Before you start</h3><p style="margin:0 0 10px">Know some characters already? A quick check finds where to begin.</p><div class="btns"><button class="btn" data-act="zi-view" data-v="place">Do the check</button><button class="btn ghost" data-act="zi-noplace">Start from the beginning</button></div></div>';
    if (!R && z.run) {
      var Rs = z.run;
      return (
        '<div class="card"><p style="margin:0 0 10px">You stopped at card <b>' +
        (Rs.i + 1) +
        ' of ' +
        Rs.q.length +
        '</b> today. Carry on from there?</p><div class="btns"><button class="btn" data-act="zi-resume">Carry on</button></div></div>'
      );
    }
    if (!R) {
      var day = ziDay(),
        dr = ziDue(z.r, day).length,
        dw = ziDue(z.w, day).length,
        O = ziOrder(z.list);
      var done = z.log[today()];
      return (
        (done
          ? '<div class="card"><p style="margin:0">✓ Done today: ' +
            done.n +
            ' new, ' +
            done.rev +
            ' reviewed. You can do another round if you like.</p></div>'
          : '') +
        '<div class="card"><p style="margin:0 0 6px">Today: <b>' +
        Math.min(z.nr, O.r.length - ziKnownCount(z.r, O.r, z.rp)) +
        '</b> new characters to read, <b>' +
        z.nw +
        '</b> to write, and <b>' +
        (Math.min(dr, z.vr) + Math.min(dw, z.vw)) +
        '</b> to review.</p>' +
        '<p class="small muted" style="margin:0 0 10px">Have your Chinese book and pencil ready. About 10–15 minutes. If a new character is one you already know, tap "I already know this" and the next one takes its place.</p><button class="btn" data-act="zi-start">Start</button></div>' +
        '<p class="small muted">Already know many? In <b>Characters</b>, choose "✓ I can read it" or "✍️ I can write it" and tap them off, or tick a whole half-year at once.</p>'
      );
    }
    if (R.i >= R.q.length) return ziEnd(R);
    return (
      '<div class="mt-top"><button class="btn ghost small" data-act="zi-back"' +
      (R.i ? '' : ' disabled') +
      '>‹ Back</button><button class="btn ghost small" data-act="zi-close">✕ Stop for now</button></div>' +
      ziCard(R)
    );
  }
  function ziKnownCount(bag, arr, upto) {
    var n = 0;
    for (var i = 0; i < arr.length; i++) if (bag[arr[i].c]) n++;
    return n;
  }
  function ziEnd(R) {
    var z = ziState(),
      t = today(),
      g = z.log[t] || (z.log[t] = { n: 0, rev: 0 });
    if (!R.logged) {
      R.logged = true;
      delete z.run;
      g.n += R.nNew + R.nWrite;
      g.rev += R.got + R.miss;
      var d = cur();
      if (d && !doneToday(ZI_TICK)) addToday(ZI_TICK);
      else save();
    }
    return (
      '<div class="card rd-done"><h3>Well done!</h3><p>' +
      (R.nNew ? R.nNew + ' new characters to read' : 'No new characters') +
      (R.nWrite ? ', ' + R.nWrite + ' new to write' : '') +
      '. ' +
      (R.skipped ? R.skipped + ' you already knew, ticked off. ' : '') +
      (R.got + R.miss ? R.got + ' of ' + (R.got + R.miss) + ' remembered.' : '') +
      '</p>' +
      (R.again.length
        ? '<p class="small muted">These come back tomorrow: ' + R.again.map(esc).join(' ') + '</p>'
        : '') +
      '<button class="btn" data-act="zi-close">Finish</button></div>'
    );
  }

  // How many a day to finish the list in time. A school year is taken as 36 weeks of 5 days.
  var ZMON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function ziPsle(z) {
    return z.psle || (z.p6 ? z.p6 + '-09' : ZW === 'emma' ? '2028-09' : null);
  }
  function ziP6(z) {
    var ps = ziPsle(z);
    return ps ? +ps.split('-')[0] : null;
  }
  function ziFin(z) {
    var p6 = ziP6(z);
    return z.fin || (p6 ? p6 - 1 + '-11' : null);
  }
  function ziMon(ym) {
    var a = ym.split('-');
    return ZMON[+a[1] - 1] + ' ' + a[0];
  }
  function ziSchoolDays(toISO) {
    var w = (new Date(toISO + 'T00:00:00') - new Date(today() + 'T00:00:00')) / 6048e5;
    return Math.max(0, Math.round(((w * 36) / 52) * 5));
  }
  function ziEndOf(ym) {
    var a = ym.split('-'),
      d = new Date(+a[0], +a[1], 0);
    return (
      d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
    );
  }
  function ziPlan() {
    var z = ziState(),
      O = ziOrder(z.list),
      p6 = ziP6(z),
      fin = ziFin(z);
    var lr = O.r.length - ziKnownCount(z.r, O.r),
      lw = O.w.length - ziKnownCount(z.w, O.w);
    if (!p6)
      return (
        '<div class="card"><p style="margin:0">Left to learn: <b>' +
        lr +
        '</b> to read, <b>' +
        lw +
        '</b> to write. Set when she sits PSLE in the <b>Mum</b> tab to see how many a day.</p></div>'
      );
    var dFin = ziSchoolDays(ziEndOf(fin)),
      dP6 = ziSchoolDays(p6 + '-01-01'),
      dMid = ziSchoolDays(p6 + '-05-31');
    var nr = dFin ? Math.ceil(lr / dFin) : lr,
      nw = dFin ? Math.ceil(lw / dFin) : lw;
    return (
      '<div class="card zi-plan"><div class="kicker">The plan · ' +
      esc(Z.lists[z.list] ? 'P1 to P6' : '') +
      '</div>' +
      '<p style="margin:2px 0 6px">Left to learn: <b>' +
      lr +
      '</b> characters to read and <b>' +
      lw +
      '</b> to write.</p>' +
      '<p style="margin:0 0 6px">School days left (36 school weeks a year):<br>until P6 starts (Jan ' +
      p6 +
      '): <b>' +
      dP6 +
      '</b> · until the middle of P6 (end of May ' +
      p6 +
      '): <b>' +
      dMid +
      '</b> · until PSLE (' +
      ziMon(ziPsle(z)) +
      '): <b>' +
      ziSchoolDays(ziPsle(z) + '-01') +
      '</b></p>' +
      '<p style="margin:0 0 6px">To finish the new characters by the end of <b>' +
      ziMon(fin) +
      '</b> (' +
      dFin +
      ' school days), learn about <b>' +
      nr +
      '</b> new to read and <b>' +
      nw +
      '</b> new to write each school day. That leaves ' +
      Math.max(0, dMid - dFin) +
      ' school days for revision before the middle of P6.</p>' +
      '<p class="small muted" style="margin:0 0 8px">Set now: ' +
      z.nr +
      ' to read, ' +
      z.nw +
      ' to write a day. Reviews are on top of this.</p>' +
      (nr !== z.nr || nw !== z.nw
        ? '<div class="btns"><button class="btn small" data-act="zi-useplan" data-v="' +
          nr +
          ':' +
          nw +
          '">Use ' +
          nr +
          ' and ' +
          nw +
          ' a day</button></div>'
        : '') +
      '</div>'
    );
  }
  // Characters tab: progress through each semester of the list.
  function ziBook() {
    var z = ziState(),
      O = ziOrder(z.list),
      L = Z.lists[z.list],
      sel = ui.zi.sel,
      wset = {};
    if (sel) ziNeed(sel);
    O.w.forEach(function (x) {
      wset[x.c] = 1;
    });
    var h =
      '<p class="small muted" style="margin:0 0 8px">' +
      esc(L ? L.name : '') +
      '. Tap a character to hear it and tick it off.</p>' +
      '<div class="zi-legend"><span><b class="zi-b k-new">读</b> To learn to read</span><span><b class="zi-b k-rdone">读</b> Can read it</span><span><b class="zi-b k-wnew">写</b> To learn to read and write</span><span><b class="zi-b k-half">写</b> Can read it, still to learn to write</span><span><b class="zi-b k-wdone">写</b> Can read and write it (green outline)</span></div>' +
      '<div class="seg" role="group" style="margin:0 0 8px">' +
      [
        ['', 'All'],
        ['w', 'Still to write'],
        ['l', 'Not done yet']
      ]
        .map(function (o) {
          return (
            '<button data-act="zi-wonly" data-v="' +
            o[0] +
            '" aria-pressed="' +
            ((ui.zi.wonly || '') === o[0]) +
            '">' +
            o[1] +
            '</button>'
          );
        })
        .join('') +
      '</div>';
    var bar = '';
    if (sel) {
      var w1 = ziWords(sel)[0];
      bar =
        '<div class="zi-selp"><span class="zi-c">' +
        esc(sel) +
        '</span><span class="zi-selpy">' +
        esc(Z.py[sel] || '') +
        (w1 ? '<br><span class="small">' + esc(w1[0]) + ' ' + esc(w1[1]) + '</span>' : '') +
        '</span>' +
        '<button class="btn ghost small" data-act="zi-say" data-v="' +
        esc(sel) +
        '" aria-label="Hear it again">🔊</button>' +
        '<button class="btn small' +
        (z.r[sel] ? '' : ' ghost') +
        '" data-act="zi-tick" data-v="r:' +
        esc(sel) +
        '">' +
        (z.r[sel] ? '✓ Can read' : 'Can read') +
        '</button>' +
        (wset[sel]
          ? '<button class="btn small' +
            (z.w[sel] ? '' : ' ghost') +
            '" data-act="zi-tick" data-v="w:' +
            esc(sel) +
            '">' +
            (z.w[sel] ? '✍️ Can write' : 'Can write') +
            '</button>'
          : '') +
        '<button class="btn ghost small" data-act="zi-pick" data-v="" aria-label="Close">✕</button>' +
        ziCmpHTML(sel) +
        (HZ[sel] ? '<div class="zi-selmeans">' + hzMeans(sel) + '</div>' : '') +
        '</div>';
    }
    O.sems.forEach(function (s) {
      var rs = O.r.filter(function (x) {
          return x.s === s;
        }),
        ws = {};
      O.w.forEach(function (x) {
        if (x.s === s) ws[x.c] = 1;
      });
      var nr = rs.filter(function (x) {
          return z.r[x.c];
        }).length,
        nw = Object.keys(ws).filter(function (c) {
          return z.w[c];
        }).length;
      h +=
        '<div class="card"><div class="kicker">' +
        esc(s) +
        ' · read ' +
        nr +
        '/' +
        rs.length +
        ' · write ' +
        nw +
        '/' +
        Object.keys(ws).length +
        '</div>' +
        '<div class="btns" style="margin:4px 0 6px"><button class="btn ghost small" data-act="zi-tickall" data-v="r:' +
        esc(s) +
        ':1">Can read all of ' +
        esc(s) +
        '</button><button class="btn ghost small" data-act="zi-tickall" data-v="w:' +
        esc(s) +
        ':1">Can write all</button><button class="btn ghost small" data-act="zi-tickall" data-v="r:' +
        esc(s) +
        ':0">Untick all</button></div><div class="zi-book">' +
        rs
          .filter(function (x) {
            var f = ui.zi.wonly;
            return !f || (f === 'w' ? ws[x.c] && !z.w[x.c] : ws[x.c] ? !z.w[x.c] : !z.r[x.c]);
          })
          .map(function (x) {
            // Mum's colours: white fill = still to learn to read; green fill = can read; red outline = must learn to write it too;
            // green outline = can write it.
            var k = ws[x.c] ? (z.w[x.c] ? 'k-wdone' : z.r[x.c] ? 'k-half' : 'k-wnew') : z.r[x.c] ? 'k-rdone' : 'k-new';
            return (
              '<button class="zi-b ' +
              k +
              (sel === x.c ? ' sel' : '') +
              '" data-act="zi-pick" data-v="' +
              esc(x.c) +
              '">' +
              esc(x.c) +
              '</button>'
            );
          })
          .join('') +
        '</div></div>';
    });
    var tr = ziKnownCount(z.r, O.r),
      tw = ziKnownCount(z.w, O.w);
    return (
      '<div class="card"><p style="margin:0">You can read <b>' +
      tr +
      '</b> of ' +
      O.r.length +
      ' and write <b>' +
      tw +
      '</b> of ' +
      O.w.length +
      ' characters on this list.</p></div>' +
      ziPlan() +
      h +
      bar
    );
  }

  // Placement: ten characters from each semester to read; five to write. Most right moves you past that semester.
  function ziPlace() {
    var z = ziState(),
      O = ziOrder(z.list),
      P = ui.zi.place;
    if (!P)
      return '<div class="card"><p style="margin:0 0 8px">Ten characters from each half-year of the list. Say each one aloud, then check. If you know nearly all of them, the whole half-year counts as known and the check moves on. Then a few to write from memory.</p><p class="small muted" style="margin:0 0 10px">Have your Chinese book and pencil ready. You can stop at any time and keep what you have done.</p><button class="btn" data-act="zi-pstart">Start the check</button></div>';
    if (P.end)
      return (
        '<div class="card rd-done"><h3>Check finished</h3><p>' +
        esc(P.msg) +
        '</p><button class="btn" data-act="zi-view" data-v="today">Go to today\'s characters</button></div>'
      );
    var c = P.items[P.i],
      wr = P.phase === 'w';
    ziNeed(c);
    var h =
      '<div class="mt-top"><button class="btn ghost small" data-act="zi-pstop">‹ Back</button></div><div class="kicker">' +
      esc(O.sems[P.si]) +
      ' · ' +
      (wr ? 'write ' : 'read ') +
      (P.i + 1) +
      ' of ' +
      P.items.length +
      '</div><div class="card zi-card">';
    if (!wr) {
      h += ziCharHTML(c, true);
      h += !P.shown
        ? '<div class="btns"><button class="btn" data-act="zi-pshow">Check</button><button class="btn ghost" data-act="zi-pans" data-v="0">I don\'t know it</button></div>'
        : '<p class="zi-py">' +
          esc(Z.py[c] || '') +
          '</p>' +
          ziWordsHTML(c) +
          '<div class="btns"><button class="btn" data-act="zi-pans" data-v="1">I knew it ✓</button><button class="btn ghost" data-act="zi-pans" data-v="0">Not yet</button></div>';
    } else {
      var w = ziWords(c);
      h += '<p class="zi-py" style="font-size:22px">' + esc(Z.py[c] || '') + '</p>' + ziWordsHTML(c, true);
      h += !P.shown
        ? '<div class="btns">' +
          ziSayBtn(c, w.length ? w[0][0] : '') +
          '<button class="btn" data-act="zi-pshow">Check</button><button class="btn ghost" data-act="zi-pans" data-v="0">I can\'t write it</button></div>'
        : ziWriteHTML(c) +
          '<div class="btns"><button class="btn" data-act="zi-pans" data-v="1">I wrote it right ✓</button><button class="btn ghost" data-act="zi-pans" data-v="0">Not yet</button></div>';
    }
    return (
      h +
      '</div><div class="btns"><button class="btn ghost small" data-act="zi-pstop">Stop here and keep what I have done</button></div>'
    );
  }
  function ziSample(arr, n) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a.slice(0, n);
  }
  function ziPlaceSem(P) {
    var z = ziState(),
      O = ziOrder(z.list),
      s = O.sems[P.si];
    if (P.phase === 'r')
      P.items = ziSample(
        O.r
          .filter(function (x) {
            return x.s === s;
          })
          .map(function (x) {
            return x.c;
          }),
        10
      );
    else
      P.items = ziSample(
        O.w
          .filter(function (x) {
            return x.s === s;
          })
          .map(function (x) {
            return x.c;
          }),
        5
      );
    P.i = 0;
    P.ok = 0;
    P.shown = false;
  }
  // Mark a whole semester known, with first reviews spread over the coming weeks so they do not arrive all at once.
  function ziMarkSem(bag, arr, s) {
    var day = ziDay();
    arr.forEach(function (x) {
      if (x.s === s && !bag[x.c]) bag[x.c] = { b: 5, d: day + 5 + Math.floor(Math.random() * 40) };
    });
  }
  function ziPlaceNext(P) {
    var z = ziState(),
      O = ziOrder(z.list),
      s = O.sems[P.si];
    if (P.phase === 'r') {
      if (P.ok >= 9) {
        ziMarkSem(z.r, O.r, s);
        P.rDone = P.si + 1;
        if (!P.wStop) {
          P.phase = 'w';
          ziPlaceSem(P);
          return;
        }
      } else return ziPlaceFinish(P);
    } else {
      if (P.ok >= 4) {
        ziMarkSem(z.w, O.w, s);
        P.wDone = P.si + 1;
      } else P.wStop = true;
    }
    P.si++;
    P.phase = 'r';
    if (P.si >= O.sems.length) return ziPlaceFinish(P);
    ziPlaceSem(P);
  }
  function ziPlaceFinish(P) {
    var z = ziState(),
      O = ziOrder(z.list);
    var rs = O.sems[P.rDone || 0],
      wsem = O.sems[P.wDone || 0];
    for (var i = 0; i < O.r.length; i++)
      if (O.r[i].s === rs) {
        z.rp = i;
        break;
      }
    if (!rs) z.rp = O.r.length;
    for (var k = 0; k < O.w.length; k++)
      if (O.w[k].s === wsem) {
        z.wp = k;
        break;
      }
    if (!wsem) z.wp = O.w.length;
    z.placed = true;
    save();
    P.end = true;
    P.msg =
      (P.rDone
        ? 'You can read the characters up to the end of ' + O.sems[P.rDone - 1]
        : 'Reading starts at the beginning') +
      (P.wDone ? ', and write them up to the end of ' + O.sems[P.wDone - 1] : '; writing starts at the beginning') +
      '. New characters start from ' +
      (rs || 'the end of the list') +
      '.';
  }
  function ziSettings() {
    var z = ziState();
    function row(lbl, key, v) {
      return (
        '<li><span>' +
        lbl +
        '</span><span class="btns"><button class="btn ghost small" data-act="zi-set" data-v="' +
        key +
        ':-1">−</button><b style="min-width:2em;text-align:center">' +
        v +
        '</b><button class="btn ghost small" data-act="zi-set" data-v="' +
        key +
        ':1">+</button></span></li>'
      );
    }
    var rs = ui.zi.reset;
    var p6 = ziP6(z),
      fin = ziFin(z);
    return (
      '<div class="card"><div class="kicker">For Mum</div><ul class="list">' +
      row('New characters to read each day', 'nr', z.nr) +
      row('New characters to write each day', 'nw', z.nw) +
      row('Most reviews to read each day', 'vr', z.vr) +
      row('Most reviews to write each day', 'vw', z.vw) +
      '<li><span>PSLE expected</span><span class="btns"><button class="btn ghost small" data-act="zi-psle" data-v="-1">−</button><b style="min-width:5em;text-align:center">' +
      (ziPsle(z) ? ziMon(ziPsle(z)) : '—') +
      '</b><button class="btn ghost small" data-act="zi-psle" data-v="1">+</button></span></li>' +
      (fin
        ? '<li><span>Finish new characters by the end of</span><span class="btns"><button class="btn ghost small" data-act="zi-fin" data-v="-1">−</button><b style="min-width:5em;text-align:center">' +
          ziMon(fin) +
          '</b><button class="btn ghost small" data-act="zi-fin" data-v="1">+</button></span></li>'
        : '') +
      '</ul>' +
      '<div class="kicker" style="margin-top:10px">Voice</div><div class="seg" role="group" aria-label="Voice">' +
      [
        ['ios', 'iPad voice'],
        ['rec', 'Recorded voice']
      ]
        .map(function (o) {
          return (
            '<button data-act="zi-voice" data-v="' +
            o[0] +
            '" aria-pressed="' +
            (ziVoicePref() === o[0]) +
            '">' +
            o[1] +
            '</button>'
          );
        })
        .join('') +
      '</div>' +
      '<p class="small muted" style="margin:6px 0 0">' +
      (ziVoicePref() === 'ios'
        ? 'Uses the Chinese voice chosen on this iPad in Settings → Accessibility → Spoken Content → Voices → Chinese (China mainland).'
        : 'Recordings of native speakers (audio-cmn: words by Yue Tan, characters by Chen Wang).') +
      ' <button class="btn ghost small" data-act="zi-say" data-v="大">🔊 Try it</button></p>' +
      '<p class="small muted">List: ' +
      esc((Z.lists[z.list] || {}).name || '') +
      '. Reviews come back after 1, 2, 4, 8, 16, 32 and 64 school days; a character missed starts again at one day. Reviews beyond the daily limit wait for the next school day, oldest first.</p>' +
      '<div class="kicker" style="margin-top:10px">Start again</div><div class="btns">' +
      [
        ['r', 'Reset reading (识读)'],
        ['w', 'Reset writing (识写)'],
        ['all', 'Reset all 识字']
      ]
        .map(function (o) {
          return rs === o[0]
            ? '<button class="btn small" style="background:#b3261e;border-color:#b3261e" data-act="zi-reset" data-v="' +
                o[0] +
                '">Tap again to ' +
                o[1].toLowerCase() +
                '</button>'
            : '<button class="btn ghost small" data-act="zi-reset" data-v="' + o[0] + '">' + o[1] + '</button>';
        })
        .join('') +
      '</div>' +
      '<p class="small muted">To tick off single characters she already knows, use the Characters tab.</p></div>'
    );
  }
  // ---------- 识字: stroke animation with stroke names read aloud, and how each character is built ----------
  // Per-character data (data/hz/<code>.json): stroke outlines and centre lines from Make Me a Hanzi, stroke names
  // (笔画名称), the character's parts (偏旁部首) and how it was formed (象形, 会意, 形声), loaded when first needed.
  var HZ = {},
    HZWAIT = {};
  function hzLoad(c, cb) {
    if (HZ[c]) {
      if (cb) cb(HZ[c]);
      return;
    }
    if (HZWAIT[c]) {
      if (cb) HZWAIT[c].push(cb);
      return;
    }
    HZWAIT[c] = cb ? [cb] : [];
    var x = new XMLHttpRequest();
    x.open('GET', 'data/hz/' + c.charCodeAt(0).toString(16) + '.json');
    x.onload = function () {
      try {
        HZ[c] = JSON.parse(x.responseText);
      } catch (e) {
        HZ[c] = null;
      }
      var l = HZWAIT[c];
      delete HZWAIT[c];
      if (HZ[c])
        l.forEach(function (f) {
          f(HZ[c]);
        });
    };
    x.onerror = function () {
      delete HZWAIT[c];
    };
    x.send();
  }
  // Fetch every character a session will need, so it still works if the internet drops halfway.
  function hzPrefetch(list) {
    list.forEach(function (c) {
      hzLoad(c);
    });
  }
  var HZCOL = ['#c0392b', '#1f6fb2', '#2e8b57', '#8e44ad', '#d35400'];
  // The character drawn from its strokes. mode 'parts' colours each part; 'grey' draws it faint for animating over.
  function hzSVG(c, mode, size) {
    var d = HZ[c];
    if (!d)
      return (
        '<div class="zi-grid" style="width:' +
        size +
        'px;height:' +
        size +
        'px;line-height:' +
        (size - 4) +
        'px;font-size:' +
        Math.round(size * 0.8) +
        'px">' +
        esc(c) +
        '</div>'
      );
    var paths = d.s
      .map(function (p, i) {
        var ci = d.t[i] >= 0 ? (d.tc ? d.tc[d.t[i]] : d.t[i]) : -1;
        var col =
          mode === 'parts'
            ? ci >= 0 && ci != null
              ? HZCOL[ci % HZCOL.length]
              : '#333'
            : mode === 'grey'
              ? '#e3e3e3'
              : '#222';
        return '<path d="' + p + '" fill="' + col + '" data-i="' + i + '"/>';
      })
      .join('');
    var grid =
      '<rect x="0" y="0" width="1024" height="1024" fill="#fff" stroke="#c0392b" stroke-width="12"/><path d="M512 0V1024M0 512H1024" stroke="rgba(192,57,43,.35)" stroke-width="6" stroke-dasharray="24 18"/>';
    return (
      '<svg class="hz" viewBox="0 0 1024 1024" width="' +
      size +
      '" height="' +
      size +
      '">' +
      grid +
      '<g transform="scale(1,-1) translate(0,-900)">' +
      paths +
      '<g class="hz-anim"></g></g></svg>'
    );
  }
  // Animate one stroke: a thick line runs along the stroke's centre line, clipped to the stroke's outline.
  var hzTimer = null;
  var hzRaf = null;
  // Where along the stroke each part of its name begins: the start, then the corners of the pen's path, in order.
  // A corner is found by comparing the direction over a stretch before a point with the stretch after it, so a small
  // wobble at the start of a stroke is not taken for the turn of 横折.
  function hzSplits(pts, len, n) {
    var at = [0];
    if (n < 2 || pts.length < 3) {
      for (var q = 1; q < n; q++) at.push(q / n);
      return at;
    }
    var cum = [0];
    for (var a = 1; a < pts.length; a++)
      cum.push(cum[a - 1] + Math.sqrt(Math.pow(pts[a][0] - pts[a - 1][0], 2) + Math.pow(pts[a][1] - pts[a - 1][1], 2)));
    var W = Math.max(40, Math.min(110, len * 0.18)),
      turns = [];
    function back(b) {
      for (var k = b - 1; k >= 0; k--) if (cum[b] - cum[k] >= W) return k;
      return 0;
    }
    function fwd(b) {
      for (var k = b + 1; k < pts.length; k++) if (cum[k] - cum[b] >= W * 0.6) return k;
      return pts.length - 1;
    }
    for (var b = 1; b < pts.length - 1; b++) {
      if (cum[b] < len * 0.05) continue;
      var p0 = pts[back(b)],
        p2 = pts[fwd(b)];
      var a1 = Math.atan2(pts[b][1] - p0[1], pts[b][0] - p0[0]),
        a2 = Math.atan2(p2[1] - pts[b][1], p2[0] - pts[b][0]);
      var dA = Math.abs(((((a2 - a1 + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI);
      if (dA > 0.5) turns.push({ i: b, a: dA });
    }
    turns.sort(function (x, y) {
      return y.a - x.a;
    });
    var pick = [];
    turns.forEach(function (tn) {
      if (
        pick.length < n - 1 &&
        pick.every(function (p) {
          return Math.abs(cum[p] - cum[tn.i]) > len * 0.1;
        })
      )
        pick.push(tn.i);
    });
    pick.sort(function (x, y) {
      return x - y;
    });
    pick.forEach(function (p) {
      at.push((cum[p] + 75) / (len + 150));
    });
    while (at.length < n) at.push(Math.min(0.97, at[at.length - 1] + (1 - at[at.length - 1]) / 2));
    return at;
  }
  function hzStop() {
    if (hzSilent) hzSilent.pause();
    if (hzRaf) cancelAnimationFrame(hzRaf);
    hzRaf = null;
    clearTimeout(hzTimer);
    hzTimer = null;
    try {
      window.speechSynthesis.cancel();
    } catch (e) {}
    if (hzAud) {
      hzAud.onended = null;
      hzAud.pause();
    }
  }
  function hzPlay(box, c, opts) {
    hzStop();
    var d = HZ[c];
    if (!d || !box) return;
    box.innerHTML = hzSVG(c, 'grey', opts.size || 220);
    var svg = box.querySelector('svg'),
      g = svg.querySelector('.hz-anim'),
      lab = opts.label,
      NS = 'http://www.w3.org/2000/svg';
    var i = 0,
      sp = opts.speed || 1;
    function step() {
      if (!document.body.contains(svg)) return;
      if (i >= d.s.length) {
        if (hzSilent) hzSilent.pause();
        if (lab)
          lab.innerHTML =
            '<b>' + d.s.length + (d.s.length === 1 ? ' stroke' : ' strokes') + '</b> · ' + d.n.map(esc).join('、');
        if (opts.done) opts.done();
        return;
      }
      var id = 'hzc' + Math.random().toString(36).slice(2);
      var cp = document.createElementNS(NS, 'clipPath');
      cp.setAttribute('id', id);
      var pp = document.createElementNS(NS, 'path');
      pp.setAttribute('d', d.s[i]);
      cp.appendChild(pp);
      g.appendChild(cp);
      var pts = d.m[i],
        len = 0;
      for (var k = 1; k < pts.length; k++)
        len += Math.sqrt(Math.pow(pts[k][0] - pts[k - 1][0], 2) + Math.pow(pts[k][1] - pts[k - 1][1], 2));
      var pl = document.createElementNS(NS, 'polyline');
      pl.setAttribute(
        'points',
        pts
          .map(function (p) {
            return p.join(',');
          })
          .join(' ')
      );
      pl.setAttribute('fill', 'none');
      pl.setAttribute('stroke', '#c0392b');
      pl.setAttribute('stroke-width', '150');
      pl.setAttribute('stroke-linecap', 'round');
      pl.setAttribute('stroke-linejoin', 'round');
      pl.setAttribute('clip-path', 'url(#' + id + ')');
      pl.style.strokeDasharray = len + 150 + ' ' + (len + 150);
      pl.style.strokeDashoffset = len + 150;
      g.appendChild(pl);
      if (lab) lab.innerHTML = '<span class="hz-n">' + (i + 1) + '</span> <b>' + esc(d.n[i] || '') + '</b>';
      // A stroke name such as 横折钩 has one part for each movement of the pen. Each part is drawn in full, then its
      // name is said (横 once the line across is drawn, 折 once the turn down is drawn, 钩 after the hook); the drawing
      // waits while the name is being said.
      var toks = (d.n[i] || '').split(''),
        at = hzSplits(pts, len, toks.length),
        mute = opts.sound === false;
      var ends = at.slice(1).concat([1]);
      var total = Math.max(350 + len * 0.55, toks.length * 380) / sp,
        t = 0,
        last = null,
        k2 = 0,
        speaking = false,
        j = i,
        ended = false;
      function frame(ts) {
        if (!document.body.contains(svg) || hzTimer === 'stop') return;
        if (last == null) last = ts;
        var dt = ts - last;
        last = ts;
        if (!speaking) t += dt;
        var f = Math.min(1, t / total);
        if (!mute && k2 < toks.length && f >= ends[k2] && !speaking) {
          f = ends[k2];
          t = f * total;
          speaking = true;
          var me = k2;
          k2++;
          hzSayPart(
            toks[me],
            function () {
              speaking = false;
              last = null;
            },
            sp
          );
        }
        if (mute) k2 = toks.length;
        pl.style.strokeDashoffset = String((len + 150) * (1 - f));
        if (f >= 1 && k2 >= toks.length && !speaking && !ended) {
          ended = true;
          var o = svg.querySelector('path[data-i="' + j + '"]');
          if (o) o.setAttribute('fill', '#222');
          pl.setAttribute('stroke', '#222');
          i++;
          hzTimer = setTimeout(step, Math.round(380 / sp));
          return;
        }
        hzRaf = requestAnimationFrame(frame);
      }
      hzRaf = requestAnimationFrame(frame);
    }
    step();
  }
  var HZSYL = {
    横: 'heng2',
    竖: 'shu4',
    撇: 'pie3',
    点: 'dian3',
    捺: 'na4',
    提: 'ti2',
    折: 'zhe2',
    钩: 'gou1',
    弯: 'wan1',
    斜: 'xie2',
    卧: 'wo4'
  };
  var hzAud = null;
  // Keep the iPad's sound output awake during the drawing: a silent sound playing in a loop stops the start of
  // each spoken part from being clipped while the speaker wakes up.
  var hzSilent = null;
  function hzWarm() {
    try {
      if (!hzSilent) {
        hzSilent = new Audio(
          'data:audio/wav;base64,UklGRsQPAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YaAPAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA'
        );
        hzSilent.loop = true;
      }
      if (hzSilent.paused) {
        var p = hzSilent.play();
        if (p && p.catch) p.catch(function () {});
      }
    } catch (e) {}
  }
  function hzSayPart(ch, done, sp) {
    sp = sp || 1;
    var fin = false,
      end = function () {
        if (!fin) {
          fin = true;
          done();
        }
      };
    setTimeout(end, Math.max(900, 2200 / sp));
    if (!HZSYL[ch]) {
      hzWarm();
      ziTTS(ch, end, true);
      return;
    }
    // The recorded syllables (audio-cmn, read by Chen Wang) are whole and clear; the iPad voice clips one-character words.
    if (!hzAud) hzAud = new Audio();
    hzAud.onended = end;
    hzAud.onerror = function () {
      hzWarm();
      ziTTS(ch, end, true);
    };
    hzAud.src = 'data/audio/s/' + HZSYL[ch] + '.mp3';
    try {
      hzAud.playbackRate = Math.min(2, Math.max(0.8, sp));
      if ('preservesPitch' in hzAud) hzAud.preservesPitch = true;
    } catch (e) {}
    var p = hzAud.play();
    if (p && p.catch)
      p.catch(function () {
        hzWarm();
        ziTTS(ch, end, true);
      });
  }
  function hzSayEn(t) {
    try {
      var s = window.speechSynthesis;
      if (!s || !t) return;
      s.cancel();
      var u = new SpeechSynthesisUtterance(t);
      u.lang = 'en-GB';
      u.rate = 0.95;
      var ev = window.SDsayVoice && window.SDsayVoice(false);
      if (ev) {
        u.voice = ev;
        u.lang = ev.lang;
      }
      s.speak(u);
    } catch (e) {}
  }
  // How the character is built: its 部首, its parts in colour, and why it is put together that way.
  // What the character means (CC-CEDICT, every reading), its full form, and more words: a small bilingual dictionary.
  function hzMeans(c) {
    var d = HZ[c];
    if (!d) return '';
    var h = '';
    if (d.rd && d.rd.length)
      h +=
        '<div class="zi-means">' +
        d.rd
          .map(function (r) {
            return '<p><b>' + esc(r[0]) + '</b> ' + esc(r[1]) + '</p>';
          })
          .join('') +
        '</div>';
    else if (d.def) h += '<p class="small muted" style="margin:4px 0 0">Means: ' + esc(d.def) + '</p>';
    if (d.more && d.more.length > ziWords(c).length)
      h +=
        '<details class="zi-more"><summary>📖 More words with ' +
        esc(c) +
        '</summary><ul>' +
        d.more
          .map(function (x) {
            return '<li><b>' + esc(x[0]) + '</b> <i>' + esc(x[1]) + '</i> ' + esc(x[2]) + '</li>';
          })
          .join('') +
        '</ul></details>';
    return h;
  }
  // How it was formed, in Dong Chinese's words (dong-chinese.com, CC BY-SA), with the meaning and sound parts.
  function hzDong(c) {
    var d = HZ[c],
      g = d && d.dong;
    if (!g) return null;
    var n = g.n,
      kind = /Phonosemantic/i.test(n)
        ? ['形声字', 'one part for meaning, one for sound']
        : /Pictogra/i.test(n)
          ? ['象形字', 'a picture']
          : /Ideogra|compound ideo/i.test(n)
            ? ['会意字', 'ideas put together']
            : null;
    var h =
      (kind ? '<div class="kicker">' + kind[0] + ' · ' + kind[1] + '</div>' : '') +
      '<p style="margin:4px 0">' +
      esc(n) +
      '</p>';
    var col = function (ch) {
      var k = -1;
      (d.parts || []).forEach(function (pt, i) {
        if (k < 0 && pt[0] === ch) k = i;
      });
      return k >= 0 && d.tc && d.tc[k] != null ? HZCOL[d.tc[k] % HZCOL.length] : '';
    };
    g.colored = (g.c || []).some(function (x) {
      return col(x[0]);
    });
    if (g.c && g.c.length)
      h +=
        '<p class="zi-key">' +
        g.c
          .map(function (x) {
            var cl = col(x[0]);
            return (
              '<span>' +
              (cl ? '<i style="background:' + cl + '"></i>' : '') +
              '<b>' +
              esc(x[0]) +
              '</b> ' +
              esc(x[1] === 'sound' ? x[3] || '' : x[2]) +
              (x[1] ? ' <span class="muted">(' + esc(x[1]) + ')</span>' : '') +
              '</span>'
            );
          })
          .join('') +
        '</p>';
    if (d.trad)
      h += '<p class="small" style="margin:4px 0 0">Full form (繁体): <b class="zi-part">' + esc(d.trad) + '</b></p>';
    return { h: h, say: n.replace(/[\u3400-\u9fff]/g, '').replace(/\s+/g, ' ') };
  }
  function hzExplain(c) {
    var d = HZ[c];
    if (!d) return '<p class="small muted">Loading…</p>';
    var dg = hzDong(c);
    if (dg)
      return (
        '<div class="zi-why"><div class="zi-whypic">' +
        hzSVG(c, d.dong.colored ? 'parts' : 'plain', 120) +
        '</div><div>' +
        dg.h +
        (d.rad && d.rad !== c
          ? '<p class="small" style="margin:6px 0 0">部首 <b class="zi-part">' +
            esc(d.rad) +
            '</b>' +
            (d.rn ? ' · ' + esc(d.rn) : '') +
            '</p>'
          : '') +
        hzMeans(c) +
        '</div></div>'
      );
    var e = d.ety || {},
      cdef = d.cdef || {},
      cpy = d.cpy || {},
      h = '',
      say = '';
    var kind = {
      pictographic: ['象形字', 'a picture'],
      ideographic: ['会意字', 'ideas put together'],
      pictophonetic: ['形声字', 'one part for meaning, one for sound']
    }[e.type];
    if (kind) h += '<div class="kicker">' + kind[0] + ' · ' + kind[1] + '</div>';
    if (e.type === 'pictophonetic') {
      h +=
        '<p style="margin:4px 0"><b class="zi-part" style="color:' +
        HZCOL[0] +
        '">' +
        esc(e.semantic || '') +
        '</b> shows the meaning' +
        (e.hint ? ' — ' + esc(e.hint) : cdef[e.semantic] ? ' — ' + esc(cdef[e.semantic]) : '') +
        '.<br><b class="zi-part" style="color:' +
        HZCOL[1] +
        '">' +
        esc(e.phonetic || '') +
        '</b>' +
        (cpy[e.phonetic] ? ' (' + esc(cpy[e.phonetic]) + ')' : '') +
        ' gives the sound.</p>';
      say =
        (e.semantic ? 'This part shows the meaning: ' + (e.hint || cdef[e.semantic] || '') + '. ' : '') +
        'The other part gives the sound.';
    } else if (e.hint) {
      h += '<p style="margin:4px 0">' + esc(e.hint) + '.</p>';
      say = e.hint;
    }
    // A key to the colours: each part in its colour, with what it means.
    // Where the explanation names a part ("a hand 扌 holding a weapon 戈"), its word is used; otherwise the part's dictionary meaning.
    if (
      e.type !== 'pictographic' &&
      d.parts &&
      d.tc &&
      d.parts.length > 1 &&
      !d.parts.some(function (pt) {
        return !pt[0] || /[？?]/.test(pt[0]);
      })
    ) {
      var pc = e.type === 'pictophonetic',
        seen = {},
        hint = e.hint || '';
      h +=
        '<p class="zi-key">' +
        d.parts
          .map(function (pt, i) {
            var nth = (seen[pt[0]] = (seen[pt[0]] || 0) + 1),
              at = -1;
            for (var q = 0; q < nth; q++) {
              at = hint.indexOf(pt[0], at + 1);
              if (at < 0) break;
            }
            var hw =
              at > 0
                ? (hint
                    .slice(0, at)
                    .replace(/[\s\u00a0]+$/, '')
                    .match(/([A-Za-z][A-Za-z'\-]*)$/) || [])[1]
                : '';
            if (
              hw &&
              /^(the|a|an|and|of|to|for|with|by|in|on|from|between|beside|holding|under|over|or|is|as|at|compare|see|like|toward|towards|into)$/i.test(
                hw
              )
            )
              hw = '';
            pt = [pt[0], hw ? hw.toLowerCase() : pt[1] === 'kwukyel' ? '' : pt[1]];
            var role = pc ? (d.tc[i] === 0 ? 'meaning' : d.tc[i] === 1 ? 'sound' : '') : '';
            if (role === 'sound') pt[1] = cpy[pt[0]] || ''; // a sound part: its sound, not its meaning
            return (
              '<span><i style="background:' +
              HZCOL[d.tc[i] % HZCOL.length] +
              '"></i><b>' +
              esc(pt[0]) +
              '</b>' +
              (pt[1] ? ' ' + esc(pt[1]) : '') +
              (role ? ' <span class="muted">(' + role + ')</span>' : '') +
              '</span>'
            );
          })
          .join('') +
        '</p>';
    }
    if (d.rad && d.rad !== c)
      h +=
        '<p class="small" style="margin:6px 0 0">部首 <b class="zi-part">' +
        esc(d.rad) +
        '</b>' +
        (d.rn ? ' · ' + esc(d.rn) : '') +
        (d.rdef ? ' · ' + esc(d.rdef) : '') +
        '</p>';
    h += hzMeans(c);
    return (
      '<div class="zi-why"><div class="zi-whypic">' +
      hzSVG(c, e.type === 'pictographic' ? 'plain' : 'parts', 120) +
      '</div><div>' +
      h +
      (say
        ? '<button class="btn ghost small" data-act="zi-sayen" data-v="' + esc(say) + '">🔊 Read this to me</button>'
        : '') +
      '</div></div>'
    );
  }

  // ---------- 识字 flash cards: the character on the front; pinyin, words and the voice on the back ----------
  // Decks: cards due today (they follow the same spacing as the daily review), this week's new ones, the hard ones,
  // or a shuffle of everything she can read. "Again" brings a card back tomorrow; "Got it" moves it further out.
  function ziDeck(kind) {
    var z = ziState(),
      day = ziDay(),
      keys = Object.keys(z.r);
    if (kind === 'due') return ziDue(z.r, day);
    if (kind === 'new')
      return keys.filter(function (c) {
        return (z.r[c].b || 0) <= 2;
      });
    if (kind === 'hard')
      return keys
        .filter(function (c) {
          return z.r[c].miss;
        })
        .sort(function (a, b) {
          return (z.r[b].miss || 0) - (z.r[a].miss || 0);
        });
    return ziSample(keys, keys.length);
  }
  function ziCards() {
    var z = ziState(),
      F = ui.zi.fc;
    if (!F) {
      var day = ziDay(),
        n = {
          due: ziDue(z.r, day).length,
          new: ziDeck('new').length,
          hard: ziDeck('hard').length,
          all: Object.keys(z.r).length
        };
      return (
        '<div class="card"><p style="margin:0 0 8px">Flash cards: see the character, say it, then flip the card to check.</p><ul class="list">' +
        [
          ['due', 'Due today', 'the ones the spacing says to look at now'],
          ['new', 'Newest', 'learnt in the last few days'],
          ['hard', 'Hard ones', 'missed before'],
          ['all', 'Everything I can read', 'shuffled']
        ]
          .map(function (d) {
            return (
              '<li><span><b>' +
              d[1] +
              '</b> <span class="small muted">· ' +
              n[d[0]] +
              ' · ' +
              d[2] +
              '</span></span><button class="btn small' +
              (n[d[0]] ? '' : ' ghost') +
              '" data-act="zi-fc" data-v="' +
              d[0] +
              '"' +
              (n[d[0]] ? '' : ' disabled') +
              '>Start</button></li>'
            );
          })
          .join('') +
        '</ul><p class="small muted" style="margin:8px 0 0">Decks of up to 20 cards. A card you get wrong comes back at the end of the deck.</p></div>'
      );
    }
    if (F.i >= F.q.length)
      return (
        '<div class="card rd-done"><h3>Deck done!</h3><p>' +
        F.got +
        ' got it first time' +
        (F.again ? ', ' + F.again + ' needed another look' : '') +
        '.</p><div class="btns"><button class="btn" data-act="zi-fc" data-v="">Back to the decks</button></div></div>'
      );
    var c = F.q[F.i];
    ziNeed(c);
    var h =
      '<div class="mt-top"><button class="btn ghost small" data-act="zi-fc" data-v="">‹ Back</button></div><div class="kicker">Card ' +
      (F.i + 1) +
      ' of ' +
      F.q.length +
      '</div>' +
      '<div class="card zi-card zi-flip' +
      (F.shown ? ' back' : '') +
      '" data-act="' +
      (F.shown ? '' : 'zi-fcflip') +
      '">' +
      ziCharHTML(c, true);
    if (!F.shown)
      h += '<p class="small muted">Say it aloud, and a word with it. Then tap the card to flip it.</p></div>';
    else
      h +=
        '<p class="zi-py">' +
        esc(Z.py[c] || '') +
        '</p>' +
        ziWordsHTML(c) +
        '<div class="btns" style="justify-content:center">' +
        ziSayBtn(c) +
        '</div></div>' +
        '<div class="btns" style="justify-content:center"><button class="btn" data-act="zi-fcgrade" data-v="1">Got it ✓</button><button class="btn ghost" data-act="zi-fcgrade" data-v="0">Again</button></div>';
    return h;
  }
  function ziSheet(tickId, who) {
    ZW = who === 'emily' ? 'emily' : 'emma';
    ZI_TICK = tickId || (ZW === 'emma' ? 'e_zi' : 'm_zi');
    if (!ui.zi || ui.zi.who !== ZW) ui.zi = { who: ZW, view: 'today' };
    var v = ui.zi.view,
      body =
        '<div class="seg" role="group" aria-label="识字">' +
        [
          ['today', 'Today'],
          ['cards', 'Flash cards'],
          ['book', 'Characters'],
          ['place', 'Check'],
          ['set', 'Mum']
        ]
          .map(function (o) {
            return (
              '<button data-act="zi-view" data-v="' +
              o[0] +
              '" aria-pressed="' +
              (v === o[0]) +
              '">' +
              o[1] +
              '</button>'
            );
          })
          .join('') +
        '</div>';
    body +=
      v === 'cards'
        ? ziCards()
        : v === 'book'
          ? ziBook()
          : v === 'place'
            ? ziPlace()
            : v === 'set'
              ? ziSettings()
              : ziToday();
    return { title: '识字 · Chinese characters', who: ZW, body: body };
  }
  function ziAct(act, v) {
    var R = ui.zi && ui.zi.run,
      P = ui.zi && ui.zi.place,
      z = ziState();
    switch (act) {
      case 'zi-view':
        hzStop();
        ui.zi.view = v;
        ui.zi.reset = false;
        if (v !== 'place' || (P && P.end)) ui.zi.place = null;
        refreshSheet(true);
        return;
      case 'zi-say':
        var sv = v.split('|');
        ziSpeakChar(sv[0], sv[1]);
        return;
      case 'zi-voice':
        try {
          localStorage.setItem('zi-voice', v);
        } catch (e) {}
        refreshSheet();
        ziSpeakChar('大');
        return;
      case 'zi-fc':
        ui.zi.fc = v ? { q: ziDeck(v).slice(0, 20), i: 0, got: 0, again: 0, deck: v, seen: {} } : null;
        refreshSheet(true);
        return;
      case 'zi-fcflip':
        ui.zi.fc.shown = true;
        ziSpeakChar(ui.zi.fc.q[ui.zi.fc.i]);
        refreshSheet();
        return;
      case 'zi-fcgrade':
        var FC = ui.zi.fc,
          fcc = FC.q[FC.i],
          fok = v === '1',
          fe = z.r[fcc];
        if (fe) {
          if (fok) {
            if (!FC.seen[fcc]) ziGrade(z.r, fcc, true);
          } else {
            ziGrade(z.r, fcc, false);
            fe.miss = (fe.miss || 0) + 1;
          }
        }
        if (fok && !FC.seen[fcc]) FC.got++;
        if (!fok) {
          FC.again++;
          if (!FC.seen[fcc]) FC.q.push(fcc);
          FC.seen[fcc] = 1;
        }
        FC.i++;
        FC.shown = false;
        save();
        refreshSheet(true);
        return;
      case 'zi-cmp':
        ziCmpToggle(v);
        return;
      case 'zi-cmpplay':
        ziCmpPlay(v);
        return;
      case 'zi-wonly':
        ui.zi.wonly = v || '';
        refreshSheet();
        return;
      case 'zi-pick':
        ui.zi.sel = v || null;
        if (v) ziSpeakChar(v);
        refreshSheet();
        return;
      case 'zi-sayen':
        hzSayEn(v);
        return;
      case 'zi-play':
        var pv = v.split(':');
        hzLoad(pv[0], function () {
          hzPlay(document.getElementById('hzbox'), pv[0], {
            label: document.getElementById('hzlab'),
            speed: ziSpeed(),
            size: 200
          });
        });
        return;
      case 'zi-noplace':
        ui.ziNoPlace = true;
        refreshSheet();
        return;
      case 'zi-resume':
        ui.zi.run = z.run;
        hzPrefetch(
          z.run.q.map(function (x) {
            return x.c;
          })
        );
        refreshSheet(true);
        return;
      case 'zi-start':
        if (!cur()) {
          toast('Start a school day first');
          return;
        }
        ui.zi.run = ziBuild();
        ui.zi.run.date = today();
        z.run = ui.zi.run;
        hzPrefetch(
          ui.zi.run.q.map(function (x) {
            return x.c;
          })
        );
        if (ziVoicePref() !== 'ios')
          ui.zi.run.q.forEach(function (x) {
            ziClips(x.c).forEach(function (u) {
              if (typeof u === 'string') {
                try {
                  fetch(u);
                } catch (e) {}
              }
            });
          });
        save();
        refreshSheet(true);
        return;
      case 'zi-close':
        hzStop();
        ui.zi.run = null;
        refreshSheet(true);
        return;
      case 'zi-show':
        R.shown = true;
        var it = R.q[R.i];
        if (it.k === 'rr') ziSpeakChar(it.c);
        refreshSheet();
        return;
      case 'zi-next':
        hzStop();
        R.done = R.done || {};
        if (R.done[R.i]) {
          R.i++;
          R.shown = false;
          R.py = false;
          R.cover = false;
          refreshSheet(true);
          return;
        }
        R.done[R.i] = 1;
        var n = R.q[R.i];
        if (n.k === 'rn') {
          ziGrade(z.r, n.c, true);
          z.rp = Math.max(z.rp, n.x + 1);
        }
        if (n.k === 'wn') {
          ziGrade(z.w, n.c, true);
          z.wp = Math.max(z.wp, n.x + 1);
        }
        R.i++;
        R.shown = false;
        R.py = false;
        R.cover = false;
        save();
        refreshSheet(true);
        return;
      case 'zi-grade':
        hzStop();
        R.done = R.done || {};
        if (R.done[R.i]) {
          R.i++;
          R.shown = false;
          R.py = false;
          R.cover = false;
          refreshSheet(true);
          return;
        }
        R.done[R.i] = 1;
        var g = R.q[R.i],
          ok = v === '1';
        ziGrade(g.k === 'wr' ? z.w : z.r, g.c, ok);
        if (!ok && z.r[g.c] && g.k !== 'wr') z.r[g.c].miss = (z.r[g.c].miss || 0) + 1;
        if (ok) R.got++;
        else {
          R.miss++;
          if (R.again.indexOf(g.c) < 0) {
            R.again.push(g.c);
            R.q.push({ k: g.k, c: g.c, again: true });
          }
        }
        R.i++;
        R.shown = false;
        R.py = false;
        R.cover = false;
        save();
        refreshSheet(true);
        return;
      case 'zi-pstart':
        ui.zi.place = { si: 0, phase: 'r' };
        ziPlaceSem(ui.zi.place);
        refreshSheet(true);
        return;
      case 'zi-pshow':
        P.shown = true;
        if (P.phase === 'r') ziSpeakChar(P.items[P.i]);
        refreshSheet();
        return;
      case 'zi-pans':
        var pc = P.items[P.i];
        if (v === '1') {
          P.ok++;
          if (P.phase === 'r') {
            if (!z.r[pc]) z.r[pc] = { b: 4, d: ziDay() + 8 };
          } else if (!z.w[pc]) z.w[pc] = { b: 4, d: ziDay() + 8 };
        }
        P.i++;
        P.shown = false;
        if (P.i >= P.items.length) ziPlaceNext(P);
        save();
        refreshSheet(true);
        return;
      case 'zi-pstop':
        if (P.phase === 'w') P.wStop = true;
        ziPlaceFinish(P);
        refreshSheet(true);
        return;
      case 'zi-useplan':
        var up = v.split(':');
        z.nr = Math.min(30, +up[0]);
        z.nw = Math.min(30, +up[1]);
        save();
        toast('Now ' + z.nr + ' to read and ' + z.nw + ' to write a day');
        refreshSheet();
        return;
      case 'zi-psle':
        var pa = (ziPsle(z) || new Date().getFullYear() + 5 + '-09').split('-'),
          pm = +pa[0] * 12 + (+pa[1] - 1) + +v;
        z.psle = Math.floor(pm / 12) + '-' + String((pm % 12) + 1).padStart(2, '0');
        z.fin = null;
        save();
        refreshSheet();
        return;
      case 'zi-fin':
        var fa = ziFin(z).split('-'),
          fm = +fa[0] * 12 + (+fa[1] - 1) + +v;
        z.fin = Math.floor(fm / 12) + '-' + String((fm % 12) + 1).padStart(2, '0');
        save();
        refreshSheet();
        return;
      case 'zi-set':
        var p = v.split(':');
        z[p[0]] = Math.max(0, Math.min(30, (z[p[0]] || 0) + +p[1]));
        save();
        refreshSheet();
        return;
      case 'zi-reset':
        if (ui.zi.reset !== v) {
          ui.zi.reset = v;
          refreshSheet();
          return;
        }
        ui.zi.reset = false;
        ui.zi.run = null;
        delete z.run;
        if (v === 'all') S.zi[ZW] = {};
        else if (v === 'r') {
          z.r = {};
          z.w = {};
          z.rp = 0;
          z.wp = 0;
          z.placed = false;
        } else {
          z.w = {};
          z.wp = 0;
        }
        ziState();
        save();
        toast(
          v === 'w'
            ? 'Writing progress cleared'
            : v === 'r'
              ? 'Reading and writing progress cleared'
              : '识字 progress cleared'
        );
        refreshSheet();
        return;
      case 'zi-known':
        // Known already: tick it off, move the place in the list past it, and bring in the next new one instead.
        hzStop();
        R.done = R.done || {};
        if (R.done[R.i]) {
          R.i++;
          R.shown = false;
          R.py = false;
          R.cover = false;
          refreshSheet(true);
          return;
        }
        R.done[R.i] = 1;
        var kq = R.q[R.i],
          O2 = ziOrder(z.list),
          day2 = ziDay(),
          bag = kq.k === 'wn' ? z.w : z.r,
          arr = kq.k === 'wn' ? O2.w : O2.r;
        bag[kq.c] = { b: 5, d: day2 + 5 + Math.floor(Math.random() * 30) };
        if (kq.k === 'wn' && !z.r[kq.c]) z.r[kq.c] = { b: 5, d: day2 + 7 };
        if (kq.k === 'rn') z.rp = Math.max(z.rp, kq.x + 1);
        else z.wp = Math.max(z.wp, kq.x + 1);
        var queued = {};
        R.q.forEach(function (x) {
          if (x.k === kq.k) queued[x.c] = 1;
        });
        var j = kq.x + 1;
        while (
          j < arr.length &&
          (bag[arr[j].c] ||
            queued[arr[j].c] ||
            (kq.k === 'wn' &&
              !z.r[arr[j].c] &&
              !R.q.some(function (x) {
                return x.k === 'rn' && x.c === arr[j].c;
              })))
        )
          j++;
        if (j < arr.length) R.q.splice(R.i + 1, 0, { k: kq.k, c: arr[j].c, x: j });
        else if (kq.k === 'rn') R.nNew--;
        else R.nWrite--;
        R.skipped = (R.skipped || 0) + 1;
        R.i++;
        R.shown = false;
        R.py = false;
        R.cover = false;
        save();
        refreshSheet(true);
        return;
      case 'zi-tickall':
        var ta = v.split(':'),
          Ot = ziOrder(z.list),
          dayt = ziDay(),
          onlyW = ta[0] === 'w',
          sem = ta[1],
          all = ta[2] === '1';
        (onlyW ? Ot.w : Ot.r).forEach(function (x) {
          if (x.s !== sem) return;
          if (all) {
            if (onlyW) {
              if (!z.w[x.c]) z.w[x.c] = { b: 5, d: dayt + 5 + Math.floor(Math.random() * 40) };
              if (!z.r[x.c]) z.r[x.c] = { b: 5, d: dayt + 5 + Math.floor(Math.random() * 40) };
            } else if (!z.r[x.c]) z.r[x.c] = { b: 5, d: dayt + 5 + Math.floor(Math.random() * 40) };
          } else {
            if (onlyW) delete z.w[x.c];
            else {
              delete z.r[x.c];
              delete z.w[x.c];
            }
          }
        });
        save();
        refreshSheet();
        return;
      case 'zi-back':
        hzStop();
        if (R && R.i > 0) {
          R.i--;
          R.shown = true;
          R.py = true;
          R.cover = false;
          refreshSheet(true);
        } else {
          ui.zi.run = null;
          refreshSheet(true);
        }
        return;
      case 'zi-py':
        if (R) {
          R.py = true;
          refreshSheet();
        }
        return;
      case 'zi-cover':
        hzStop();
        if (R) {
          R.cover = !R.cover;
          refreshSheet();
        }
        return;
      case 'zi-speed':
        try {
          localStorage.setItem('zi-speed', v);
        } catch (e) {}
        refreshSheet();
        return;
      case 'zi-mark':
        ui.zi.mark = v;
        refreshSheet();
        return;
      case 'zi-tick':
        var tk = v.split(':'),
          tc = tk[1],
          day = ziDay(),
          soon = function () {
            return { b: 5, d: day + 5 + Math.floor(Math.random() * 30) };
          };
        if (tk[0] === 'r') {
          if (z.r[tc]) {
            delete z.r[tc];
            delete z.w[tc];
          } else z.r[tc] = soon();
        } else {
          if (z.w[tc]) delete z.w[tc];
          else {
            z.w[tc] = soon();
            if (!z.r[tc]) z.r[tc] = soon();
          }
        }
        save();
        refreshSheet();
        return;
    }
  }

  function rdSheet(tickId, who) {
    RDW = who === 'emma' ? 'emma' : 'emily';
    RD_TICK = tickId || (RDW === 'emma' ? 'e_reading' : 'm_reading');
    if (ui.rdWho !== RDW) {
      ui.rd = null;
      ui.rdPlace = null;
      ui.rdView = 'today';
      ui.rdWho = RDW;
    }
    var p = rdPoem();
    var view = ui.rdView || 'today';
    var body = rdTabs(view);
    if (!p) body += '<p>No poems yet.</p>';
    else if (view === 'today') body += rdToday(p);
    else if (view === 'words') body += rdWordBook();
    else if (view === 'poems') body += rdPoemsView();
    else if (view === 'record') body += rdRecordView();
    else if (view === 'place') body += rdPlaceView();
    else body += rdHow();
    return { title: 'Reading lessons', who: RDW, body: body };
  }
  function rdAct(act, v, el) {
    var s = rdStep();
    var p = rdLP();
    var r = rdState();
    function no() {
      el.classList.remove('rd-no');
      void el.offsetWidth;
      el.classList.add('rd-no');
    }
    switch (act) {
      case 'rd-view':
        if (
          ui.rdView === 'place' &&
          v !== 'place' &&
          ui.rdPlace &&
          (ui.rdPlace.over || ui.rdPlace.l >= ui.rdPlace.lv.length)
        ) {
          rdPlaceFinish();
          ui.rdPlace = null;
          ui.rd = null;
        }
        ui.rdView = v;
        ui.rdManage = false;
        refreshSheet(true);
        break;
      case 'rd-kind':
        rdStart(v);
        refreshSheet(true);
        break;
      case 'rd-next':
        rdNext();
        break;
      case 'rd-ph':
        s.ph = v;
        s.x = null;
        ui.rdPeek = false;
        refreshSheet();
        break;
      case 'rd-knew':
        if (s.again) delete r.again[s.w];
        else rdMark(s.w, 'k', p);
        save();
        rdNext();
        break;
      case 'rd-peek':
        ui.rdPeek = true;
        refreshSheet();
        setTimeout(function () {
          ui.rdPeek = false;
          refreshSheet();
        }, 1500);
        break;
      case 'rd-letter':
        var X = s.x,
          t = X.tiles[+v];
        var need = s.w.replace(/[^A-Za-z]/g, '')[X.got];
        if (t && !t.used && need && t.c === need) {
          t.used = true;
          X.got++;
          refreshSheet();
        } else no();
        break;
      case 'rd-find':
        var c = s.x.cards[+v];
        if (c && c.c === s.w) {
          c.f = true;
          refreshSheet();
        } else no();
        break;
      case 'rd-learnt':
        if (s.again) delete r.again[s.w];
        else rdMark(s.w, 's', p);
        save();
        rdNext();
        break;
      case 'rd-col':
        ui.rd.col = v;
        if (v === 'mixed') ui.rd.mix = null;
        refreshSheet();
        break;
      case 'rd-place':
        var Y = s.x,
          card = Y.tray[+v];
        var slot = Y.slots.filter(function (x) {
          return !x.f;
        })[0];
        if (card && !card.used && slot && rdKey(card.t) === slot.k) {
          card.used = true;
          slot.f = true;
          refreshSheet();
        } else no();
        break;
      case 'rd-line':
        s.li++;
        s.x = null;
        refreshSheet();
        break;
      case 'rd-cut':
        s.cut = true;
        refreshSheet();
        break;
      case 'rd-onset':
        var F = p.fam[s.f];
        if (s.made.indexOf(v) < 0) {
          s.made.push(v);
          rdMark(v + F.rime, 'f', p);
          save();
        }
        refreshSheet();
        break;
      case 'rd-famdone':
        var d0 = cur();
        r.fam[p.id + ':' + s.f] = d0 ? d0.n || 1 : 1;
        save();
        rdNext();
        break;
      case 'rd-rec':
        rdRecToggle(v);
        break;
      case 'rd-poemdone':
        var d1 = cur();
        if (!r.done[p.id]) r.done[p.id] = { n: d1 ? d1.n : 0, d: today() };
        if (r.cur != null && rdPoems()[r.cur] === p) delete r.cur;
        save();
        rdNext();
        break;
      case 'rd-finish':
        rdFinish();
        break;
      case 'rd-stop':
        ui.rd.si = ui.rd.steps.length - 1;
        refreshSheet(true);
        break;
      case 'rd-go':
        r.cur = +v;
        save();
        ui.rd = null;
        ui.rdView = 'today';
        refreshSheet(true);
        break;
      case 'rd-again':
        var q = rdPoems()[+v];
        ui.rd = {
          kind: 'poem',
          pid: q.id,
          steps: [{ t: 'reveal' }, { t: 'end' }],
          si: 0,
          learnt: [],
          fw: [],
          col: 'down',
          date: today()
        };
        ui.rdView = 'today';
        refreshSheet(true);
        break;
      case 'rd-per':
        r.per = +v;
        save();
        refreshSheet();
        break;
      case 'rd-againw':
        if (r.again[v]) delete r.again[v];
        else r.again[v] = Date.now();
        save();
        refreshSheet();
        break;
      case 'rd-knowpoem':
        if (ui.rdKnowAsk !== +v) {
          ui.rdKnowAsk = +v;
          refreshSheet();
          break;
        }
        ui.rdKnowAsk = null;
        var kp = rdPoems()[+v];
        rdWords(kp).forEach(function (k) {
          if (!r.known[k]) {
            var dk = cur();
            r.known[k] = { n: dk ? dk.n : 0, d: today(), p: kp.id, s: 'k' };
          }
        });
        var dd = cur();
        r.done[kp.id] = { n: dd ? dd.n : 0, d: today(), known: true };
        if (r.cur === +v) delete r.cur;
        save();
        ui.rd = null;
        toast(kp.title + ' marked as known');
        refreshSheet();
        break;
      case 'rd-noplace':
        ui.rdNoPlace = true;
        refreshSheet();
        break;
      case 'rd-pstart':
        rdPlaceStart();
        refreshSheet(true);
        break;
      case 'rd-pans':
        rdPlaceAns(v === '1');
        if (ui.rdPlace.over || ui.rdPlace.l >= ui.rdPlace.lv.length) rdPlaceFinish();
        refreshSheet();
        break;
      case 'rd-pstop':
        ui.rdPlace.over = true;
        rdPlaceFinish();
        refreshSheet(true);
        break;
      case 'rd-pdone':
        rdPlaceFinish();
        ui.rdPlace = null;
        ui.rd = null;
        ui.rdView = 'today';
        refreshSheet(true);
        break;
      case 'rd-manage':
        ui.rdManage = !ui.rdManage;
        refreshSheet();
        break;
      case 'rd-forget':
        delete r.known[v];
        save();
        refreshSheet();
        break;
    }
  }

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
  // ---------- Long division: four short lessons the older girl does on her own (Dec 2026) ----------
  // Dividing by a two- and three-digit number. She missed Beauty & Truth's own long-division lessons (AR Y3 T3 W4-W5,
  // AR Y4 T3 W1-W2) when she came from another maths course. The words are ours; the method is B&T's (checked against
  // her guides 18 Dec 2026): estimate the answer first, write the table of the divisor (1x to 9x) at the side, then
  // Divide, Multiply, Subtract, Compare, Bring down, saying what each number stands for (tens, hundreds...), write 0 when
  // the divisor will not go in, and check by multiplying (adding the remainder).
  // Working stays on paper: the page shows one worked example a step at a time, then sums she works in her book and
  // types only the answer. One small hint per sum (never the answer). The answers stay hidden from her; Mum sees them
  // with her PIN. Rows come from the loop L_eldiv (items marked once: gone once done in an earlier week); a review of
  // three sums comes every 4th week after the last lesson.
  var LD_STEPS = [
    '<b>Estimate</b> the answer, and write the <b>table</b> of the divisor at the side of your page (1 × 24 down to 9 × 24).',
    '<b>Divide.</b> Find the biggest number in your table that is not more than the part you are dividing.',
    '<b>Multiply</b> and write the product underneath.',
    '<b>Subtract.</b>',
    '<b>Compare.</b> What is left must be smaller than the divisor.',
    '<b>Bring down</b> the next figure, and begin again at Divide.'
  ];
  var LD_LESSONS = {
    1: {
      name: 'Dividing by a two-digit number',
      intro: [
        'A bakery has 744 pineapple tarts to pack into boxes of 24. How many boxes will it fill? You could count them out one box at a time, but that would take all afternoon. Long division is the quick way.',
        'It is the short division you know, with the working written down, because 24 is too big to divide by in your head. Say what each number stands for as you go: 74 here means 74 tens. These are the steps:'
      ].concat(LD_STEPS).concat(['Get your maths book and a pencil. Tap “Start” and copy the example into your book as it grows.']),
      ex: [744, 24],
      est: '24 is close to 25, and 744 is close to 750. There are 30 twenty-fives in 750, so the answer will be about 30.',
      exEnd: 'The bakery fills 31 boxes. Our estimate, 30, was close.',
      sums: [[682, 22], [1548, 43], { t: 'A school hall has 1302 chairs set out in rows of 21. How many rows are there?', a: 1302, b: 21 }]
    },
    2: {
      name: 'Noughts in the answer, and checking each step',
      intro: [
        'Two things catch people out in long division.',
        'The first is a <b>nought</b>. When the divisor will not go into the part you have, write <b>0</b> in the answer, then bring down the next figure. Never skip a place, or every figure after it will be in the wrong place.',
        'The second is a wrong figure. The <b>Compare</b> step catches it. If what is left after you subtract is as big as the divisor, or bigger, your figure was too small: try one more. If the multiply gives more than you have, it was too big: try one less. Your table of the divisor stops most of these mistakes before they happen.',
        'Copy the example into your book, one step at a time.'
      ],
      ex: [7548, 37],
      est: '37 is about 40, and 7548 is about 8000. 8000 ÷ 40 = 200, so the answer will be about 200.',
      exEnd: 'Our estimate, 200, was close.',
      sums: [[6527, 32], [4896, 16], { t: 'A durian seller packs 1000 durians into baskets of 45. How many baskets are full, and how many durians are left over?', a: 1000, b: 45 }]
    },
    3: {
      name: 'On your own',
      intro: [
        'Today there is no example. For each sum, in your book: estimate, write the table of the divisor, then Divide, Multiply, Subtract, Compare, Bring down.',
        'Before you type an answer, check it: multiply your answer by the divisor and add the remainder. You should get the number you started with.'
      ],
      sums: [[5213, 49], [9999, 33], { t: 'A ferry can carry 64 cars. 1500 cars are waiting. How many full trips can it make, and how many cars are left for one more trip?', a: 1500, b: 64 }],
      narrate: 'When you have finished, tell Mum in your own words how you do long division: the steps, and what the table and the Compare step are for.'
    },
    4: {
      name: 'Dividing by a three-digit number',
      intro: [
        'The steps do not change when the divisor has three figures. The table helps even more now: write 1 × 209 down to 9 × 209 before you start, and you will never have to guess.',
        'Copy the example into your book, one step at a time.'
      ],
      ex: [7524, 209],
      est: '209 is about 200, and 7524 is about 7600. 7600 ÷ 200 = 38, so the answer will be a little under 38.',
      exEnd: 'Our estimate was close.',
      sums: [[8750, 125], [23456, 112], { t: 'A printer has 4500 sheets of paper. Each book needs 144 sheets. How many books can it print, and how many sheets are left?', a: 4500, b: 144 }]
    }
  };
  function ldS(who) {
    var a = (S.ldiv = S.ldiv || {});
    return a[who] || (a[who] = {});
  }
  function ldFmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }
  var LD_PLACE = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands'];
  // The working, step by step, the way it is done on paper. Each step: the part being divided, the figure from the table.
  function ldWork(a, b) {
    var D = String(a).split('').map(Number),
      i = 0,
      cur = D[0],
      steps = [];
    while (cur < b && i < D.length - 1) {
      i++;
      cur = cur * 10 + D[i];
    }
    for (var j = i; j < D.length; j++) {
      if (j > i) cur = cur * 10 + D[j];
      var g = Math.floor(cur / b);
      steps.push({ end: j, cur: cur, q: g, prod: g * b, rem: cur - g * b, first: j === i, lead: i, place: LD_PLACE[D.length - 1 - j] || '' });
      cur = cur - g * b;
    }
    return { a: a, b: b, D: D, steps: steps, q: Math.floor(a / b), r: a % b };
  }
  function ldTable(b) {
    var out = [];
    for (var k = 1; k <= 9; k++) out.push(k + ' × ' + b + ' = ' + k * b);
    return out.join('\n');
  }
  // A picture of the working in a fixed-width box, as far as part `upto` (each division step has 3 parts: divide, multiply, subtract & bring down)
  function ldPic(W, upto) {
    var bs = String(W.b),
      off = bs.length + 2,
      width = off + W.D.length + 1,
      lines = [],
      qline = new Array(width).join(' ').split('');
    function put(txt, endCol) {
      var s = new Array(width).join(' ').split('');
      for (var c = 0; c < txt.length; c++) s[off + endCol - txt.length + 1 + c] = txt[c];
      return s.join('');
    }
    var body = [],
      parts = 0;
    W.steps.forEach(function (st, k) {
      if (parts >= upto) return;
      qline[off + st.end] = String(st.q);
      parts++;
      if (parts >= upto) return;
      body.push(put(String(st.prod), st.end));
      body.push(put(new Array(Math.max(String(st.cur).length, String(st.prod).length) + 1).join('-'), st.end));
      parts++;
      if (parts >= upto) return;
      var nx = W.steps[k + 1];
      body.push(nx ? put(String(nx.cur), nx.end) : put(String(st.rem), st.end));
      parts++;
    });
    lines.push(qline.join('').replace(/\s+$/, ''));
    lines.push(new Array(off + 1).join(' ') + new Array(W.D.length + 1).join('_'));
    lines.push(bs + ' )' + W.D.join(''));
    return lines.concat(body).join('\n');
  }
  // What to say at each part of the worked example
  function ldSay(W, k) {
    var st = W.steps[Math.floor(k / 3)],
      part = k % 3,
      b = W.b,
      t = [];
    if (part === 0) {
      if (st.first && st.lead > 0)
        t.push(b + ' will not go into ' + String(W.a).slice(0, st.lead) + ', so start with ' + st.cur + ', the first part that is big enough.');
      else if (!st.first) t.push('Now you have ' + st.cur + '.');
      if (st.place) t.push(st.cur + ' here means ' + st.cur + ' ' + (st.cur === 1 && st.place !== 'ones' ? st.place.replace(/s$/, '') : st.place === 'ones' && st.cur === 1 ? 'one' : st.place) + '.');
      if (!st.q) {
        t.push('Divide: ' + b + ' will not go into ' + st.cur + ' at all, so write 0 in the answer, above the last figure of ' + st.cur + '.');
        return t.join(' ');
      }
      t.push('Divide: look at your table. The biggest number in it that is not more than ' + st.cur + ' is ' + st.prod + ', which is ' + st.q + ' × ' + b + '. Write ' + st.q + ' in the answer, above the last figure of ' + st.cur + '.');
    } else if (part === 1) {
      t.push('Multiply: ' + st.q + ' × ' + b + ' = ' + st.prod + '. Write it under ' + st.cur + '.');
    } else {
      t.push('Subtract: ' + st.cur + ' − ' + st.prod + ' = ' + st.rem + '.');
      t.push(st.rem ? 'Compare: ' + st.rem + ' is smaller than ' + b + ', good.' : 'Compare: nothing is left.');
      var nx = W.steps[Math.floor(k / 3) + 1];
      if (nx) t.push('Bring down the ' + W.D[nx.end] + ' to make ' + nx.cur + '.');
      else t.push(st.rem ? 'There are no more figures to bring down, so ' + st.rem + ' is the remainder.' : 'There are no more figures to bring down, so there is no remainder.');
    }
    return t.join(' ');
  }
  // The one hint for a sum: where to start and to use the table. Never a figure of the answer.
  function ldHint(a, b) {
    var st = ldWork(a, b).steps[0];
    return 'Write the table of ' + b + 's first: 1 × ' + b + ', 2 × ' + b + ', and so on up to 9 × ' + b + '. Then start with ' + st.cur + (st.lead > 0 ? ', the first part of ' + ldFmt(a) + ' that ' + b + ' will go into' : '') + ', and find the biggest number in your table that is not more than ' + st.cur + '.';
  }
  // Review sums: three a time, the same all week (made from the week number), two- and three-digit divisors
  function ldReview(w) {
    var s = (w * 9301 + 49297) % 233280,
      rnd = function (lo, hi) {
        s = (s * 9301 + 49297) % 233280;
        return lo + Math.floor((s / 233280) * (hi - lo + 1));
      },
      out = [];
    [[12, 49], [51, 98], [101, 399]].forEach(function (r) {
      var b = rnd(r[0], r[1]),
        q = rnd(b > 99 ? 12 : 21, b > 99 ? 89 : 299),
        a = b * q + rnd(0, b - 1);
      out.push([a, b]);
    });
    return out;
  }
  function ldMum() {
    return ui.ldMum && Date.now() - ui.ldMum < 30 * 60000;
  }
  function ldSheet(who, n, tickId) {
    who = who === 'emily' ? 'emily' : 'emma';
    var d = cur(),
      w = d ? d.w : 0,
      R = ldS(who),
      mum = ldMum(),
      isRev = n === 'r',
      L = isRev ? null : LD_LESSONS[+n] || LD_LESSONS[1],
      key = isRev ? 'r' + w : String(+n || 1),
      open = 'ldiv:' + who + ':' + (isRev ? 'r' : +n || 1),
      h = '';
    ui.ldStep = ui.ldStep || {};
    h +=
      '<p class="small muted" style="margin:0 0 10px">' +
      [1, 2, 3, 4]
        .map(function (k) {
          return String(k) === key
            ? '<b>Lesson ' + k + '</b>'
            : '<button class="btn ghost small" data-act="ld-go" data-v="' + who + ':' + k + '">Lesson ' + k + '</button>';
        })
        .join(' ') +
      '</p>';
    if (isRev)
      h += '<div class="card"><h3>Long division · review</h3><p style="margin:0">Three sums to keep long division fresh. Work them in your book: estimate, write the table of the divisor, then Divide, Multiply, Subtract, Compare, Bring down. Check each one by multiplying back before you type it.</p></div>';
    else {
      h += '<div class="card"><div class="kicker">Lesson ' + key + ' · about 10 minutes</div><h3 style="margin:2px 0 8px">' + esc(L.name) + '</h3>';
      L.intro.forEach(function (p, i) {
        h += /^<b>/.test(p) && i > 0 ? '<p style="margin:0 0 6px;padding-left:14px">• ' + p + '</p>' : '<p style="margin:0 0 8px">' + p + '</p>';
      });
      h += '</div>';
      if (L.ex) {
        var W = ldWork(L.ex[0], L.ex[1]),
          total = W.steps.length * 3 + 1,
          k = Math.min(ui.ldStep[key] || 0, total);
        h +=
          '<div class="card" data-noundo><h3 style="margin:0 0 6px">Example: ' +
          ldFmt(W.a) +
          ' ÷ ' +
          W.b +
          '</h3><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start;margin:0 0 8px"><pre style="flex:1 1 200px;font-family:Menlo,Consolas,monospace;font-size:22px;line-height:1.15;margin:0;padding:10px;background:var(--card2,#f6f3ee);border-radius:8px;overflow-x:auto">' +
          esc(ldPic(W, Math.max(0, k - 1))) +
          '</pre>' +
          (k ? '<pre style="flex:0 0 auto;font-family:Menlo,Consolas,monospace;font-size:15px;line-height:1.35;margin:0;padding:10px;border:1px dashed var(--line,#d8d2c8);border-radius:8px">Table of ' + W.b + 's\n' + esc(ldTable(W.b)) + '</pre>' : '') +
          '</div>';
        if (k === 1) h += '<p style="margin:0 0 8px">Estimate: ' + esc(L.est) + ' Then write the table of ' + W.b + 's at the side of your page, as here.</p>';
        else if (k > 1) h += '<p style="margin:0 0 8px">' + esc(ldSay(W, k - 2)) + '</p>';
        if (k >= total)
          h +=
            '<p style="margin:0 0 8px"><b>So ' + ldFmt(W.a) + ' ÷ ' + W.b + ' = ' + W.q + (W.r ? ' remainder ' + W.r : '') + '.</b> ' + (L.exEnd ? esc(L.exEnd) + ' ' : '') + 'Check it: ' + W.q + ' × ' + W.b + (W.r ? ' + ' + W.r : '') + ' = ' + ldFmt(W.a) + '.</p>';
        h +=
          '<div class="btns">' +
          (k < total ? '<button class="btn" data-act="ld-step" data-v="' + key + ':1">' + (k ? 'Next step' : 'Start') + '</button>' : '') +
          (k ? '<button class="btn ghost small" data-act="ld-step" data-v="' + key + ':-1">Back a step</button>' : '') +
          (k >= total ? '<button class="btn ghost small" data-act="ld-step" data-v="' + key + ':0">See it again from the start</button>' : '') +
          '</div></div>';
      }
    }
    var sums = isRev ? ldReview(w) : L.sums;
    h += '<div class="card"><h3 style="margin:0 0 4px">' + (isRev ? 'Sums' : 'Now you') + '</h3><p class="small muted" style="margin:0 0 10px">Work each one in your book, with its estimate and the table of the divisor at the side. Type only the answer and the remainder (leave the remainder empty if there is none).' + (mum ? '' : ' If you are stuck, one hint is there for each sum.') + '</p>';
    sums.forEach(function (x, i) {
      var a = x.a || x[0],
        b = x.b || x[1],
        id = key + ':' + i,
        E = R[id] || {},
        q = Math.floor(a / b),
        r = a % b,
        hintOpen = E.h;
      h +=
        '<div style="border-top:1px solid var(--line,#e5e0d8);padding:10px 0">' +
        '<p style="margin:0 0 6px"><b>' +
        (i + 1) +
        '.</b> ' +
        (x.t ? esc(x.t) + ' <span class="muted">(' + ldFmt(a) + ' ÷ ' + b + ')</span>' : '<span style="font-size:20px">' + ldFmt(a) + ' ÷ ' + b + '</span>') +
        '</p>';
      if (E.ok)
        h += '<p style="margin:0;color:var(--who)"><b>✓ ' + esc(E.q) + (E.r ? ' remainder ' + esc(E.r) : '') + '</b>' + (E.n > 1 ? ' <span class="small muted">(' + E.n + ' tries)</span>' : '') + '</p>';
      else
        h +=
          '<div class="btns" style="align-items:center">' +
          '<input id="ldq-' + id.replace(':', '-') + '" inputmode="numeric" autocomplete="off" placeholder="answer" style="width:110px;font-size:18px" value="' + esc(E.q || '') + '">' +
          '<span>remainder</span><input id="ldr-' + id.replace(':', '-') + '" inputmode="numeric" autocomplete="off" placeholder="none" style="width:80px;font-size:18px" value="' + esc(E.r || '') + '">' +
          '<button class="btn small" data-act="ld-chk" data-v="' + who + '|' + id + '|' + a + '|' + b + '">Check</button>' +
          (!hintOpen && !mum ? '<button class="btn ghost small" data-act="ld-hint" data-v="' + who + '|' + id + '">Hint</button>' : '') +
          '</div>' +
          (E.n && !E.ok
            ? '<p class="small" style="margin:6px 0 0">' +
              (E.n >= 3
                ? 'Leave this one for Mum to look at with you, and go on to the next.'
                : 'Not yet. Multiply your answer by ' + b + ' and add your remainder. Do you get ' + ldFmt(a) + '? Find the step that went wrong and try again.') +
              '</p>'
            : '');
      if (hintOpen) h += '<p class="small" style="margin:6px 0 0">💡 ' + esc(ldHint(a, b)) + '</p>';
      if (mum)
        h +=
          '<p class="small muted" style="margin:6px 0 0">For Mum: ' +
          q +
          (r ? ' remainder ' + r : '') +
          (E.n ? ' · she tried ' + E.n + ' time' + (E.n > 1 ? 's' : '') + (E.ok ? '' : ', last “' + esc(E.q || '') + (E.r ? ' r ' + esc(E.r) : '') + '”') : ' · not tried yet') +
          (E.h ? ' · used the hint' : '') +
          '</p>';
      h += '</div>';
    });
    h += '</div>';
    if (L && L.narrate) h += '<div class="card"><p style="margin:0">🗣 ' + esc(L.narrate) + '</p></div>';
    h +=
      '<div class="card"><div class="btns">' +
      loopTickFor(open, 'Lesson done') +
      (mum ? '<span class="small muted">Mum’s answers are showing for 30 minutes.</span>' : '<button class="btn ghost small" data-act="ld-mum">For Mum: show the answers</button>') +
      '</div></div>';
    return { title: 'Long division' + (isRev ? ' · review' : ' · lesson ' + key), who: who, body: h };
  }
  function ldAct(act, v) {
    var p;
    if (act === 'ld-step') {
      p = v.split(':');
      ui.ldStep = ui.ldStep || {};
      ui.ldStep[p[0]] = p[1] === '0' ? 0 : Math.max(0, (ui.ldStep[p[0]] || 0) + +p[1]);
      refreshSheet();
      return;
    }
    if (act === 'ld-go') {
      openSheet('ldiv:' + v);
      return;
    }
    if (act === 'ld-mum') {
      var back = ui.sheet;
      var go = function () {
        ui.ldMum = Date.now();
        openSheet(back);
      };
      if (hasPin('mum')) askPin('mum', 'check', go);
      else go();
      return;
    }
    p = v.split('|');
    var R = ldS(p[0]),
      E = R[p[1]] || (R[p[1]] = {});
    if (act === 'ld-hint') {
      E.h = 1;
    } else if (act === 'ld-chk') {
      var dom = p[1].replace(':', '-'),
        qe = document.getElementById('ldq-' + dom),
        re = document.getElementById('ldr-' + dom),
        qv = ((qe && qe.value) || '').replace(/[\s,]/g, ''),
        rv = ((re && re.value) || '').replace(/[\s,]/g, ''),
        a = +p[2],
        b = +p[3];
      if (!/^\d+$/.test(qv) || (rv && !/^\d+$/.test(rv))) {
        toast('Type the answer in figures');
        return;
      }
      E.q = qv;
      E.r = rv && +rv ? rv : '';
      E.n = (E.n || 0) + 1;
      E.ok = +qv === Math.floor(a / b) && (+rv || 0) === a % b ? 1 : 0;
      E.d = today();
      if (E.ok) toast('✓ Right');
    }
    save();
    refreshSheet();
  }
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

  // ---------- their work: Mum's review, the past-work report, and end-of-term exams ----------
  // Every piece of work the girls keep (written narrations, recordings, photos of pages, drawings, crafts, exam answers)
  // is gathered from where each part of the app keeps it. Mum's marks live in S.rv[id] = { s: seen time, n: note, k: kept ⭐ }.
  var KIDS = { emma: NM.emma, emily: NM.emily };
  var SUBJ = [
    ['bible', 'Bible'],
    ['lit', 'Literature and tales'],
    ['hist', 'History and citizenship'],
    ['geo', 'Geography'],
    ['sci', 'Science and nature'],
    ['eng', 'English: copywork, dictation, grammar, composition'],
    ['zh', '华文 · Chinese'],
    ['math', 'Maths'],
    ['poem', 'Poetry and recitation'],
    ['art', 'Picture study and drawing'],
    ['music', 'Music'],
    ['craft', 'Handicrafts and service'],
    ['exam', 'End-of-term exams'],
    ['other', 'Other']
  ];
  var SHORT = { bible: 'Bible', lit: 'literature', hist: 'history', geo: 'geography', sci: 'science and nature', eng: 'English', zh: 'Chinese', math: 'maths', poem: 'poetry and recitation', art: 'art', music: 'music', craft: 'handicrafts', exam: 'exams', other: 'other things' };
  var SUBJ_NAME = {};
  SUBJ.forEach(function (s) {
    SUBJ_NAME[s[0]] = s[1];
  });
  function curKid() {
    return KIDS[S.profile] ? S.profile : KIDS[ui.tab] ? ui.tab : '';
  }
  // A subject from a job's name or key. The order matters: the first match wins.
  function subjOf(s) {
    s = String(s || '');
    if (/^exam:|exam/i.test(s)) return 'exam';
    if (/recit|poem|poet|千家诗|古诗|memory verse|chinese poetry/i.test(s)) return 'poem';
    if (/bible|scripture|smyth|sunday reading|trial and triumph|出埃及|马太|诗篇/i.test(s)) return 'bible';
    if (/btp|btm|math|arithmetic|geometry|algebra|number/i.test(s)) return 'math';
    if (/华文|中文|chinese|^zh|zq:|听写|作文|周记|时事|口试|听力|识字|抄写|^oral|news|zw|故事|寓言|成语|小古文|搜神|史记|世说|神话/i.test(s)) return 'zh';
    if (/history|plutarch|citizenship|century|sejarah|island|mills|publicola|ancient|brit|sghist|annals/i.test(s)) return 'hist';
    if (/geograph|hillyer|elgeo|geo\b|mlrd_geo/i.test(s)) return 'geo';
    if (/science|nature|buckley|scie|epstein|object lesson|bass|plant/i.test(s)) return 'sci';
    if (/copy|cwph_|dict|grammar|composition|writing|english|eoral|aloud|handwriting|reading lesson/i.test(s)) return 'eng';
    if (/picture|artist|drawing|brush|art_/i.test(s)) return 'art';
    if (/music|composer|hymn|song|solfa|piano|sing|rhythm|dance/i.test(s)) return 'music';
    if (/craft|needle|clay|sloyd|service/i.test(s)) return 'craft';
    if (/myth|tale|aesop|fable|shakespeare|merchant|a2a|blue|book|read/i.test(s)) return 'lit';
    return 'other';
  }
  // Every job on the lists, with whose it is: id -> { label, who, open }
  var JOBS = null;
  function jobs() {
    if (JOBS) return JOBS;
    JOBS = {};
    ['emma', 'emily'].forEach(function (w) {
      var L = C.lists[w];
      if (!L) return;
      L.sections.forEach(function (sec) {
        (sec.items || []).forEach(function (it) {
          JOBS[it.id] = { label: it.label, who: w, open: it.open || '' };
        });
      });
      (L.loops || []).forEach(function (lk) {
        ((C.loops[lk] || {}).items || []).forEach(function (it) {
          if (!JOBS[it.id]) JOBS[it.id] = { label: it.label, who: w, open: it.open || '' };
        });
      });
    });
    return JOBS;
  }
  // Whose a book is: The older girl's books end in E or say so; otherwise whichever list opens it.
  function bookWho(key) {
    var B = BK[key];
    if (B && KIDS[B.who]) return B.who;
    if (/E$/.test(key)) return 'emma';
    var J = jobs(),
      w = '';
    Object.keys(J).forEach(function (id) {
      if (J[id].open === 'book:' + key) w = w && w !== J[id].who ? 'both' : J[id].who;
    });
    return w === 'both' ? '' : w;
  }
  function bookLabel(key, i) {
    var B = BK[key];
    if (!B) return key;
    var it = B.items[+i];
    return (B.book || B.label) + (it ? ' · ' + it.title : '');
  }
  // What a narration or recording key is about: { label, who, subj }
  function keyInfo(key) {
    var p = String(key).split(':'),
      J = jobs(),
      j;
    if (p[0] === 'narr') return keyInfo(p.slice(1).join(':'));
    if (p[0] === 'book') return { label: bookLabel(p[1], p[2]), who: bookWho(p[1]), subj: subjOf(p[1] + ' ' + ((BK[p[1]] || {}).label || '')) };
    if (p[0] === 'ub') return { label: 'My books · ' + ((((S.ub || {}).books || {})[p[1]] || {}).t || 'a book'), who: '', subj: 'lit' };
    if (p[0] === 'recite') {
      var list = (p[2] === 'zh' ? C.recitationZh : C.recitation) || {},
        r = (list[p[1]] || []).filter(function (x) {
          return x.id === p[3];
        })[0];
      return { label: 'Recitation · ' + (r ? r.title : p[3]), who: p[1], subj: 'poem' };
    }
    if (p[0] === 'aloud') return { label: 'Reading aloud', who: p[1], subj: 'eng' };
    if (p[0] === 'news') return { label: '时事 · news', who: p[1], subj: 'zh' };
    if (p[0] === 'oral') return { label: '口试 · Chinese oral' + (p[1] === 'read' ? ' · reading' : ''), who: 'emma', subj: 'zh' };
    if (p[0] === 'eoral') return { label: 'English oral' + (p[1] === 'read' ? ' · reading' : ''), who: 'emma', subj: 'eng' };
    if (p[0] === 'zw') return { label: '作文 · 说一说', who: 'emma', subj: 'zh' };
    if (p[0] === 'zq') return { label: '读后想一想 · ' + bookLabel(p[1], p[2]), who: bookWho(p[1]), subj: 'zh' };
    if (p[0] === 'exam') return { label: 'Exam · ' + examQLabel(p[1], p[2], p[3]), who: p[2], subj: 'exam' };
    j = J[key];
    if (j) return { label: j.label, who: j.who, subj: subjOf(j.label + ' ' + key + ' ' + j.open) };
    if (/^reading:|^mlrd_/.test(key)) return { label: narrLabel(key) || 'Reading', who: 'emily', subj: subjOf(key) };
    return { label: narrLabel(key) || key, who: '', subj: subjOf(key) };
  }
  function isoOfT(t) {
    return isoOf(new Date(+t));
  }
  function workItems() {
    var out = [];
    // written narrations
    Object.keys(S.narrT || {}).forEach(function (id) {
      var T = S.narrT[id] || {},
        inf = keyInfo(id);
      Object.keys(T).forEach(function (k) {
        var e = T[k];
        if (!e || !e.t) return;
        out.push({ id: 'nt:' + id + ':' + k, who: e.w || inf.who, d: e.d || isoOfT(k), t: +k, subj: inf.subj, kind: 'Written narration', title: inf.label, text: e.t });
      });
    });
    // recordings
    Object.keys(S.rec || {}).forEach(function (key) {
      var R = S.rec[key] || {},
        inf = keyInfo(key);
      Object.keys(R).forEach(function (id) {
        var e = R[id];
        if (!e || !e.t) return;
        var kind = /^recite/.test(key) ? 'Recitation' : /^narr/.test(key) ? 'Oral narration' : /^exam/.test(key) ? 'Exam answer, spoken' : 'Recording';
        out.push({ id: 'rec:' + id, who: e.w || inf.who, d: isoOfT(e.t), t: e.t, subj: inf.subj, kind: kind, title: inf.label, audio: { key: key, id: id } });
      });
    });
    // copywork (English and Chinese), with the passage and the photo of the page
    Object.keys(S.cw || {}).forEach(function (wz) {
      var z = S.cw[wz] || {},
        who = wz.replace(/Z$/, ''),
        zh = /Z$/.test(wz);
      Object.keys(z.log || {}).forEach(function (k) {
        var e = z.log[k],
          P = (z.b || {})[e.id] || {};
        if (!e) return;
        out.push({
          id: 'cw:' + wz + ':' + k,
          who: who,
          d: e.d || isoOfT(k),
          t: +k,
          subj: zh ? 'zh' : 'eng',
          kind: zh ? '抄写 · Chinese copywork' : 'Copywork',
          title: (P.s || '') + (e.fin ? '' : ' (part of the passage)'),
          text: (P.t || '') + (e.best ? '\n⭐ ' + e.best : '') + (e.care ? '\n🔁 ' + e.care : '') + (e.note ? '\n' + e.note : ''),
          photo: e.ph ? { key: 'cwph_' + wz + '_' + k, ent: e.ph } : null
        });
      });
    });
    // dictation (the older girl: English and 听写)
    Object.keys(S.dc || {}).forEach(function (nm) {
      var z = S.dc[nm] || {},
        zh = /Z$/.test(nm);
      Object.keys(z.log || {}).forEach(function (k) {
        var e = z.log[k],
          P = (z.b || {})[e.id] || {};
        if (!e) return;
        var miss = e.wrong ? '\n写错的字：' + e.wrong : e.miss && e.miss.length ? '\nWords to learn again: ' + e.miss.join(', ') : '\nNo mistakes.';
        out.push({ id: 'dc:' + nm + ':' + k, who: nm.replace(/Z$/, ''), d: e.d || isoOfT(k), t: +k, subj: zh ? 'zh' : 'eng', kind: zh ? '听写 · Chinese dictation' : 'Dictation', title: P.s || '', text: (P.t || '') + miss });
      });
    });
    // 作文 and 周记 (the older girl), photos of her pages
    var zw = (S.zw || {}).emma;
    if (zw)
      Object.keys(zw.log || {}).forEach(function (k) {
        var e = zw.log[k];
        if (!e) return;
        out.push({
          id: 'zw:' + k,
          who: 'emma',
          d: e.d || isoOfT(k),
          t: +k,
          subj: 'zh',
          kind: e.kind === 'zj' ? '周记 · journal' : '作文 · composition',
          title: e.kind === 'zcomp' && e.n ? '第' + e.n + '课' : '',
          photo: e.ph ? { key: 'cwph_zw_' + k, ent: e.ph } : null
        });
      });
    // drawings
    ['emma', 'emily'].forEach(function (who) {
      ((S.drawing || {})[who] || []).forEach(function (e) {
        if (!e || !e.t) return;
        out.push({ id: 'dr:' + who + ':' + e.t, who: who, d: isoOfT(e.t), t: e.t, subj: 'art', kind: 'Drawing', title: e.g || '', text: e.note || '', photo: e.photo ? { key: 'art_' + e.t, ent: artEnt(e.t) } : null });
      });
    });
    // handicraft photos
    Object.keys(S.craftPics || {}).forEach(function (k) {
      (S.craftPics[k] || []).forEach(function (e) {
        if (!e || !e.t) return;
        var cr = (C.crafts || {})[k.split(':')[0]] || {};
        out.push({ id: 'cp:' + k + ':' + e.t, who: e.who || '', d: isoOfT(e.t), t: e.t, subj: 'craft', kind: 'Handicraft', title: cr.title || k, photo: { key: 'art_' + e.t, ent: artEnt(e.t) } });
      });
    });
    // photos of maths working (Beauty & Truth)
    Object.keys(S.btp || {}).forEach(function (who) {
      var ph = (S.btp[who] || {}).ph || {};
      Object.keys(ph).forEach(function (k) {
        var e = ph[k];
        if (!e || !e.t) return;
        out.push({ id: 'bt:' + who + ':' + k, who: who, d: isoOfT(e.t), t: e.t, subj: 'math', kind: 'Maths working', title: 'Beauty & Truth', photo: { key: 'btph_' + who + '_' + k.replace(/[^a-z0-9]/gi, '_'), ent: e } });
      });
    });
    // written exam answers
    Object.keys(S.exam || {}).forEach(function (tk) {
      ['emma', 'emily'].forEach(function (who) {
        var X = (S.exam[tk] || {})[who];
        if (!X) return;
        Object.keys(X.a || {}).forEach(function (qid) {
          var a = X.a[qid];
          if (!a || (!a.t && !a.ph)) return;
          out.push({ id: 'ex:' + tk + ':' + who + ':' + qid, who: who, d: a.d, t: a.ts || isoD(a.d).getTime(), subj: 'exam', kind: 'Exam answer', title: examQLabel(tk, who, qid), text: a.t || '', photo: a.ph ? { key: 'exph_' + tk + '_' + who + '_' + qid, ent: a.ph } : null });
        });
      });
    });
    psleWork(out);
    return out.sort(function (a, b) {
      return b.t - a.t;
    });
  }
  // ---------- photos and sound for a piece of work ----------
  var WKPH = {};
  function wkPhoto(p) {
    var key = p.key;
    if (WKPH[key] === undefined) {
      WKPH[key] = null;
      blobLocal(key, p.ent).then(
        function (b) {
          WKPH[key] = b ? URL.createObjectURL(b) : false;
          if (b) refreshSheet();
        },
        function () {
          WKPH[key] = false;
        }
      );
    }
    return WKPH[key]
      ? '<img src="' + WKPH[key] + '" alt="Photo of the work" class="wk-photo" data-act="zoompic">'
      : WKPH[key] === false
        ? '<p class="small muted" style="margin:4px 0 0">The photo is on another iPad and has not reached this one yet.</p>'
        : '<p class="small muted" style="margin:4px 0 0">Loading the photo…</p>';
  }
  function wkAudio(a) {
    var u = recSrc({ id: a.id }, a.key);
    return (
      '<p class="print-only small">🎧 A recording, kept in the app.</p>' +
      (u
        ? '<audio class="no-print" controls preload="none" src="' + u + '"></audio>'
        : u === false
          ? '<p class="small muted no-print" style="margin:4px 0 0">The recording is on another iPad and has not reached this one yet.</p>'
          : '<p class="small muted no-print" style="margin:4px 0 0">Loading the recording…</p>')
    );
  }
  // Drawings and craft photos are now sent to the family account too, like the other photos.
  function artEnt(t) {
    return (S.artF || {})[t] || null;
  }
  function artShare(t) {
    S.artF = S.artF || {};
    if (!S.artF[t]) S.artF[t] = { t: +t };
    blobQueue('art_' + t, ['artF', String(t)]);
  }
  setTimeout(function () {
    // photos taken before this: send the ones this iPad has
    var ts = [];
    ['emma', 'emily'].forEach(function (w) {
      ((S.drawing || {})[w] || []).forEach(function (e) {
        if (e && e.photo) ts.push(e.t);
      });
    });
    Object.keys(S.craftPics || {}).forEach(function (k) {
      (S.craftPics[k] || []).forEach(function (e) {
        if (e && e.t) ts.push(e.t);
      });
    });
    ts.forEach(function (t) {
      if ((S.artF || {})[t]) return;
      vget('art_' + t)
        .then(function (b) {
          if (!b) return;
          artShare(t);
          save();
        })
        .catch(function () {});
    });
  }, 6000);

  // ---------- one piece of work, as a card ----------
  function rvOf(id) {
    return (S.rv || {})[id] || {};
  }
  function pieceHTML(it, mode) {
    var R = rvOf(it.id),
      review = mode === 'review';
    var h =
      '<div class="card wk-piece" style="--who:var(--' +
      (it.who || 'together') +
      ')"><div class="kicker">' +
      esc(fmtDate(it.d)) +
      ' · ' +
      esc(it.kind) +
      (it.who && mode !== 'report' ? ' · ' + KIDS[it.who] : '') +
      (R.k ? ' · ⭐' : '') +
      '</div>' +
      (it.title ? '<h3 style="margin:2px 0 4px">' + esc(it.title) + '</h3>' : '') +
      (it.text ? '<p style="margin:4px 0;white-space:pre-wrap">' + esc(it.text) + '</p>' : '') +
      (it.photo ? wkPhoto(it.photo) : '') +
      (it.audio ? wkAudio(it.audio) : '') +
      (R.n ? '<p class="small wk-note"><b>Mum:</b> ' + esc(R.n) + '</p>' : '');
    if (review)
      h +=
        '<div class="btns no-print" style="margin-top:8px">' +
        '<button class="btn small' + (R.s ? ' ghost' : '') + '" data-act="wk-seen" data-v="' + esc(it.id) + '">' + (R.s ? '✓ Seen' : 'Mark as seen') + '</button>' +
        '<button class="btn ghost small" data-act="wk-star" data-v="' + esc(it.id) + '">' + (R.k ? '⭐ Kept for the report' : '☆ Keep for the report') + '</button>' +
        '<button class="btn ghost small" data-act="wk-noteopen" data-v="' + esc(it.id) + '">' + (R.n ? 'Change note' : 'Add a note') + '</button>' +
        '</div>' +
        (ui.wkNote === it.id
          ? '<div class="no-print"><textarea id="wknote" rows="3" style="width:100%;font:inherit;padding:8px;border-radius:10px;border:1px solid var(--line,#ccc)" placeholder="A short note: what was good, what to come back to">' +
            esc(R.n || '') +
            '</textarea><div class="btns"><button class="btn small" data-act="wk-notesave" data-v="' +
            esc(it.id) +
            '">Save note</button></div></div>'
          : '');
    return h + '</div>';
  }

  // ---------- Mum's review: new work to look at ----------
  function workSheet() {
    var all = workItems(),
      f = ui.wkWho || 'all',
      tab = ui.wkTab || 'new';
    var mine = all.filter(function (it) {
      return f === 'all' || it.who === f;
    });
    var newer = mine.filter(function (it) {
      return !rvOf(it.id).s;
    });
    var list = tab === 'new' ? newer : tab === 'kept' ? mine.filter(function (it) { return rvOf(it.id).k; }) : mine;
    var shown = list.slice(0, ui.wkMore || 30);
    var seg = function (act, cur, opts) {
      return (
        '<div class="seg" role="group" style="margin:0 0 8px">' +
        opts
          .map(function (o) {
            return '<button data-act="' + act + '" data-v="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '">' + esc(o[1]) + '</button>';
          })
          .join('') +
        '</div>'
      );
    };
    var body =
      '<p class="small muted" style="margin:0 0 8px">Narrations, recordings, photos of pages, drawings and exam answers, newest first. Mark each one as seen, add a short note if you like, and ⭐ the pieces worth keeping: the report can show only those.</p>' +
      seg('wk-who', f, [['all', 'Both'], ['emma', NM.emma], ['emily', NM.emily]]) +
      seg('wk-tab', tab, [['new', 'New · ' + newer.length], ['kept', '⭐ Kept'], ['all', 'Everything']]) +
      '<div class="btns" style="margin:0 0 8px"><button class="btn small" data-act="sheet" data-v="report">📄 Make a report</button>' +
      (tab === 'new' && newer.length ? '<button class="btn ghost small" data-act="wk-allseen">' + (ui.wkAllSeen ? 'Tap again: mark all ' + newer.length + ' as seen' : 'Mark all as seen') + '</button>' : '') +
      '</div>';
    body += shown.length
      ? shown.map(function (it) {
          return pieceHTML(it, 'review');
        }).join('')
      : '<p class="empty">' + (tab === 'new' ? 'Nothing new. You have seen it all.' : 'Nothing here yet.') + '</p>';
    if (list.length > shown.length)
      body += '<div class="btns"><button class="btn ghost small" data-act="wk-more">Show more (' + (list.length - shown.length) + ' more)</button></div>';
    return { title: 'Their work', who: 'together', body: body };
  }
  function workCardHTML() {
    var n = workItems().filter(function (it) {
      return !rvOf(it.id).s;
    }).length;
    return (
      '<div class="card"><h3>Their work</h3><p class="small muted" style="margin:0 0 8px">Look over what the girls have done, add notes, and make a report for a term, a year or any dates, with the pieces of work at the back.</p><div class="btns">' +
      '<button class="btn small" data-act="sheet" data-v="work">Look at their work' + (n ? ' · ' + n + ' new' : '') + '</button>' +
      '<button class="btn ghost small" data-act="sheet" data-v="report">📄 Report</button>' +
      '<button class="btn ghost small" data-act="sheet" data-v="exam:emma">📝 ' + NM.emma + '’s exams</button>' +
      '<button class="btn ghost small" data-act="sheet" data-v="exam:emily">📝 ' + NM.emily + '’s exams</button>' +
      '</div></div>'
    );
  }

  // ---------- the report ----------
  function repState() {
    var r = ui.rep || (ui.rep = {});
    if (!r.who) r.who = KIDS[S.profile] ? S.profile : 'emma';
    if (!r.per) {
      var t = calInfo(today()).term || calTerms().slice(-1)[0];
      r.per = t ? 'term:' + t.id : 'year:' + today().slice(0, 4);
    }
    return r;
  }
  function repRange(r) {
    var p = r.per.split(':');
    if (p[0] === 'term') {
      var t = calTerms().filter(function (x) {
        return x.id === p[1];
      })[0];
      if (t) return { s: t.s, e: t.e, name: t.name || 'Term' };
    }
    if (p[0] === 'year') return { s: p[1] + '-01-01', e: p[1] + '-12-31', name: 'The year ' + p[1] };
    var s = r.from || today().slice(0, 4) + '-01-01',
      e = r.to || today();
    return { s: s, e: e, name: 'From ' + fmtLong(s) + ' to ' + fmtLong(e) };
  }
  function fmtLong(iso) {
    return isoD(iso).toLocaleDateString('en-SG', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function dayDates() {
    var m = {};
    S.days.forEach(function (d) {
      m[d.n] = d.date;
    });
    return m;
  }
  // Lessons ticked in the range, by subject, for one girl
  function tickCounts(who, rg) {
    var J = jobs(),
      dd = dayDates(),
      c = {};
    var inR = function (n) {
      var d = dd[n];
      return d && d >= rg.s && d <= rg.e;
    };
    var add = function (id, k) {
      var j = J[id];
      if (!j || j.who !== who) return;
      var s = subjOf(j.label + ' ' + id + ' ' + j.open);
      c[s] = (c[s] || 0) + k;
    };
    Object.keys(S.wk || {}).forEach(function (w) {
      var W = S.wk[w];
      Object.keys(W).forEach(function (id) {
        add(id, (W[id] || []).filter(inR).length);
      });
    });
    Object.keys(S.weeks || {}).forEach(function (w) {
      var W = S.weeks[w];
      Object.keys(W).forEach(function (id) {
        if (W[id] && inR(W[id])) add(id, 1);
      });
    });
    return c;
  }
  function schoolDaysIn(rg) {
    return S.days.filter(function (d) {
      return d.date >= rg.s && d.date <= rg.e;
    }).length;
  }
  // Books on her list and what she read of them in the range (dated ticks), or how far she has got
  function booksRead(who, rg) {
    var J = jobs(),
      seen = {},
      out = [];
    Object.keys(J).forEach(function (id) {
      var j = J[id],
        m = /^book:(.+)$/.exec(j.open || '');
      if (j.who !== who || !m || seen[m[1]] || !BK[m[1]]) return;
      seen[m[1]] = 1;
      var key = m[1],
        B = BK[key],
        rm = (S.ptr['read_' + key] || {}).m || {};
      var dated = Object.keys(rm)
        .filter(function (i) {
          return /^\d{4}-/.test(rm[i]) && rm[i] >= rg.s && rm[i] <= rg.e;
        })
        .map(Number)
        .sort(function (a, b) {
          return a - b;
        });
      var nRead = Object.keys(rm).length;
      if (!dated.length && !nRead) return;
      out.push({
        key: key,
        name: (B.book || B.label) + (B.author ? ', ' + B.author : ''),
        subj: subjOf(key + ' ' + B.label),
        dated: dated.map(function (i) {
          return B.items[i] ? B.items[i].title : '';
        }),
        nRead: nRead,
        of: B.items.length
      });
    });
    return out;
  }
  function reciteKnown(who) {
    var out = [];
    [
      [C.recitation, 'en'],
      [C.recitationZh, 'zh']
    ].forEach(function (p) {
      ((p[0] || {})[who] || []).forEach(function (r) {
        var st = (S.recite || {})[r.id] || {};
        if (st.known) out.push(r.title);
      });
    });
    return out;
  }
  function summaryHTML(who, rg, items, ticks) {
    var name = KIDS[who],
      n = schoolDaysIn(rg),
      cnt = function (f) {
        return items.filter(f).length;
      };
    var narrW = cnt(function (i) {
        return i.kind === 'Written narration';
      }),
      narrO = cnt(function (i) {
        return i.kind === 'Oral narration';
      }),
      ph = cnt(function (i) {
        return !!i.photo;
      }),
      rec = cnt(function (i) {
        return !!i.audio;
      });
    var narrTicks = 0,
      NL = {},
      dd = dayDates();
    Object.keys(C.loops || {}).forEach(function (lk) {
      if (/narr/i.test(lk + ' ' + C.loops[lk].name)) (C.loops[lk].items || []).forEach(function (x) { NL[x.id] = 1; });
    });
    Object.keys(S.weeks || {}).forEach(function (w) {
      Object.keys(S.weeks[w]).forEach(function (id) {
        var j = jobs()[id],
          d = dd[S.weeks[w][id]];
        if (j && j.who === who && NL[id] && d >= rg.s && d <= rg.e) narrTicks++;
      });
    });
    var s = [];
    s.push(name + ' had ' + n + ' school day' + (n === 1 ? '' : 's') + ' in this time.');
    if (narrTicks || narrW || narrO)
      s.push('She narrated ' + (narrTicks ? narrTicks + ' readings' : 'her readings') + (narrW ? ', and wrote ' + narrW + ' narration' + (narrW === 1 ? '' : 's') + ' down' : '') + (narrO ? ', and recorded ' + narrO + ' spoken' : '') + '.');
    var cw = cnt(function (i) {
        return /copywork/i.test(i.kind);
      }),
      dc = cnt(function (i) {
        return /dictation/i.test(i.kind);
      });
    if (cw || dc) s.push('Her copywork was kept ' + cw + ' time' + (cw === 1 ? '' : 's') + (dc ? ', and she did ' + dc + ' dictation' + (dc === 1 ? '' : 's') : '') + '.');
    var kn = reciteKnown(who);
    if (kn.length) s.push('She can say ' + kn.length + ' recitation' + (kn.length === 1 ? '' : 's') + ' by heart: ' + kn.join('; ') + '.');
    if (ph || rec) s.push('There are ' + (ph ? ph + ' photo' + (ph === 1 ? '' : 's') + ' of her work' : '') + (ph && rec ? ' and ' : '') + (rec ? rec + ' recording' + (rec === 1 ? '' : 's') : '') + ' at the back.');
    var top = SUBJ.filter(function (x) {
      return ticks[x[0]];
    })
      .sort(function (a, b) {
        return ticks[b[0]] - ticks[a[0]];
      })
      .slice(0, 3)
      .map(function (x) {
        return SHORT[x[0]];
      });
    if (top.length) s.push('Most of her lessons were in ' + top.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.');
    var notes = items.filter(function (i) {
      return rvOf(i.id).n;
    }).length;
    if (notes) s.push('Mum left ' + notes + ' note' + (notes === 1 ? '' : 's') + ' on her work, shown beside each piece.');
    return '<p style="margin:4px 0 0">' + esc(s.join(' ')) + '</p>';
  }
  function reportSheet() {
    var r = repState(),
      rg = repRange(r),
      who = r.who,
      on = r.subj || null;
    var items = workItems().filter(function (it) {
      return it.who === who && it.d >= rg.s && it.d <= rg.e && (!on || on[it.subj]);
    });
    var app = r.star
      ? items.filter(function (it) {
          return rvOf(it.id).k;
        })
      : items;
    var ticks = tickCounts(who, rg);
    // controls
    var years = {};
    S.days.forEach(function (d) {
      years[d.date.slice(0, 4)] = 1;
    });
    years[today().slice(0, 4)] = 1;
    var opts = calTerms()
      .map(function (t) {
        return ['term:' + t.id, (t.name || 'Term') + ' (' + fmtDate(t.s) + ' – ' + fmtDate(t.e) + ')'];
      })
      .concat(
        Object.keys(years)
          .sort()
          .map(function (y) {
            return ['year:' + y, 'The whole of ' + y];
          })
      )
      .concat([['range', 'Choose dates…']]);
    var ctl =
      '<div class="card no-print"><div class="seg" role="group" style="margin:0 0 8px">' +
      ['emma', 'emily']
        .map(function (w) {
          return '<button data-act="wk-repwho" data-v="' + w + '" aria-pressed="' + (who === w) + '">' + KIDS[w] + '</button>';
        })
        .join('') +
      '</div><label class="small" style="display:block">Period <select data-wk="per" style="font:inherit;font-size:16px;margin:4px 0 8px;max-width:100%">' +
      opts
        .map(function (o) {
          return '<option value="' + esc(o[0]) + '"' + (o[0] === r.per ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
        })
        .join('') +
      '</select></label>' +
      (r.per === 'range'
        ? '<div class="btns"><label class="small">From <input type="date" data-wk="from" value="' + esc(rg.s) + '"></label><label class="small">To <input type="date" data-wk="to" value="' + esc(rg.e) + '"></label></div>'
        : '') +
      '<details style="margin:6px 0"><summary class="small" style="cursor:pointer">Subjects: ' +
      (on ? Object.keys(on).length + ' chosen' : 'all') +
      '</summary><div style="display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:6px">' +
      SUBJ.map(function (s) {
        return '<label class="small"><input type="checkbox" data-wk="subj" value="' + s[0] + '"' + (!on || on[s[0]] ? ' checked' : '') + '> ' + esc(s[1]) + '</label>';
      }).join('') +
      '</div></details>' +
      '<label class="small"><input type="checkbox" data-wk="star"' + (r.star ? ' checked' : '') + '> At the back, only the pieces marked ⭐</label>' +
      '<div class="btns" style="margin-top:8px"><button class="btn small" data-act="wk-print">🖨 Print or save as PDF</button><button class="btn ghost small" data-act="sheet" data-v="work">Look at their work</button></div>' +
      '<p class="small muted" style="margin:6px 0 0">The summary is counted from the ticks, narrations, photos and recordings kept in the app. Recordings play here; on paper they are listed.</p></div>';
    // the report itself
    var rep =
      '<div class="wk-report"><p class="small muted" style="margin:0">' +
      esc(C.meta.brand) +
      '</p><h2 style="margin:2px 0 0;font-family:var(--f-display)">' +
      esc(KIDS[who]) +
      '’s work</h2><p style="margin:2px 0 10px"><b>' +
      esc(rg.name) +
      '</b> · ' +
      esc(fmtLong(rg.s)) +
      ' to ' +
      esc(fmtLong(rg.e)) +
      '</p><div class="card"><div class="kicker">Summary</div>' +
      summaryHTML(who, rg, items, ticks) +
      '</div>';
    var rows = SUBJ.filter(function (s) {
      if (on && !on[s[0]]) return false;
      return ticks[s[0]] || items.some(function (i) { return i.subj === s[0]; });
    });
    if (rows.length)
      rep +=
        '<div class="card"><div class="kicker">By subject</div><table class="wk-table"><tr><th>Subject</th><th>Lessons ticked</th><th>Pieces kept</th></tr>' +
        rows
          .map(function (s) {
            var k = items.filter(function (i) {
              return i.subj === s[0];
            }).length;
            return '<tr><td>' + esc(s[1]) + '</td><td>' + (ticks[s[0]] || 0) + '</td><td>' + k + '</td></tr>';
          })
          .join('') +
        '</table></div>';
    var bk = booksRead(who, rg).filter(function (b) {
      return !on || on[b.subj];
    });
    if (bk.length)
      rep +=
        '<div class="card"><div class="kicker">Books</div><ul style="margin:4px 0 0;padding-left:20px">' +
        bk
          .map(function (b) {
            return (
              '<li style="margin:4px 0"><b>' +
              esc(b.name) +
              '</b>' +
              (b.dated.length
                ? ': read in this time: ' + esc(b.dated.join('; '))
                : ': ' + b.nRead + ' of ' + b.of + ' read so far') +
              '</li>'
            );
          })
          .join('') +
        '</ul><p class="small muted" style="margin:6px 0 0">Chapters are dated from December 2026; before that the app only kept which were read.</p></div>';
    // exams in the range
    var ex = examsIn(who, rg);
    if (ex && (!on || on.exam)) rep += ex;
    // appendix
    rep += '<h2 class="wk-appendix" style="font-family:var(--f-display);margin:18px 0 4px">Appendix: the work itself</h2>';
    if (!app.length) rep += '<p class="empty">' + (r.star ? 'No pieces marked ⭐ in this time. Mark them in Their work.' : 'No pieces of work kept in this time.') + '</p>';
    SUBJ.forEach(function (s) {
      var g = app
        .filter(function (i) {
          return i.subj === s[0];
        })
        .sort(function (a, b) {
          return a.t - b.t;
        });
      if (!g.length) return;
      rep += '<h3 style="margin:14px 0 4px">' + esc(s[1]) + ' · ' + g.length + '</h3>' + g.map(function (it) {
        return pieceHTML(it, 'report');
      }).join('');
    });
    rep += '</div>';
    return { title: 'Report', who: who, wide: true, body: ctl + rep };
  }
  function examsIn(who, rg) {
    var h = '';
    Object.keys(S.exam || {}).forEach(function (tk) {
      var X = (S.exam[tk] || {})[who];
      if (!X || !X.qs) return;
      var ans = X.qs.filter(function (q) {
        var a = (X.a || {})[q.id] || {};
        return a.d && a.d >= rg.s && a.d <= rg.e;
      });
      if (!ans.length) return;
      h +=
        '<div class="card"><div class="kicker">' +
        esc(X.name || 'End-of-term exams') +
        '</div><ol style="margin:4px 0 0;padding-left:22px">' +
        ans
          .map(function (q) {
            var a = X.a[q.id];
            return '<li style="margin:6px 0"><b>' + esc(q.q) + '</b>' + (a.t ? '<br><span style="white-space:pre-wrap">' + esc(a.t) + '</span>' : '') + (a.m ? '<br><i>Mum: ' + esc(a.m) + '</i>' : '') + '</li>';
          })
          .join('') +
        '</ol><p class="small muted" style="margin:6px 0 0">Spoken answers and photos of written ones are in the appendix.</p></div>';
    });
    return h;
  }

  // ---------- end-of-term exams ----------
  // S.exam[termId][who] = { name, qs: [ {id, subj, q, src, form} ], a: { qid: { t, d, ts, ph, m } }, alt: { group: n } }
  function examTerm() {
    var t = calInfo(today()).term;
    if (!t) {
      var past = calTerms().filter(function (x) {
        return x.e < today();
      });
      t = past[past.length - 1] || null;
    }
    return t ? { id: t.id, name: t.name || 'This term', s: t.s, e: t.e } : { id: 'y' + today().slice(0, 4), name: (C.meta && C.meta.term) || 'This term', s: today().slice(0, 4) + '-01-01', e: today() };
  }
  function examQLabel(tk, who, qid) {
    var X = ((S.exam || {})[tk] || {})[who];
    var q = X && X.qs && X.qs.filter(function (x) {
      return x.id === qid;
    })[0];
    return q ? q.q : 'question';
  }
  function srcName(code) {
    var s = (window.EXAMS && EXAMS.src[code]) || null;
    return s ? s[0] : '';
  }
  function cleanTitle(t) {
    return String(t || '')
      .replace(/^(Lesson|Chapter)\s+[\dIVXLC]+[.:]?\s*/i, '')
      .replace(/^\d+\.\s*/, '')
      .replace(/^[^—]*—/, '')
      .replace(/\s*\((First|Second|Third) (Part|Half)\)\s*$/i, '')
      .replace(/^The Story of /, '')
      .trim();
  }
  // Chapters read this term: those ticked with a date in the term; before dates were kept, the last few ticked.
  function readThisTerm(key, T) {
    var rm = (S.ptr['read_' + key] || {}).m || {},
      idx = Object.keys(rm).map(Number);
    var dated = idx.filter(function (i) {
      return /^\d{4}-/.test(rm[i]) && rm[i] >= T.s && rm[i] <= T.e;
    });
    if (dated.length) return dated.sort(function (a, b) { return a - b; });
    if (!idx.length) {
      var p = (S.ptr['book_' + key] || {}).i || 0;
      for (var i = Math.max(0, p - 10); i < p; i++) idx.push(i);
    }
    return idx
      .sort(function (a, b) {
        return a - b;
      })
      .slice(-10);
  }
  function formQ(name, x, a) {
    var F = EXAMS.forms[name],
      q = F.q.replace('{x}', x).replace('{a}', a || '');
    // when the filled-in form is word for word the PNEU's question (e.g. Debussy this term), it is shown as the real one
    return { q: q, src: F.src, form: q === F.eg ? null : F.eg };
  }
  // Pick n questions for one book: real ones set on a chapter she read, else CM's form with a chapter she read.
  function bookQs(key, bankKey, T, form, n, formName) {
    var B = BK[key];
    if (!B || !B.items.length) return [];
    var read = readThisTerm(key, T);
    if (!read.length) return [];
    var bank = ((EXAMS.books[bankKey || key] || []).filter(function (r) {
      return r[1] <= form && read.indexOf(r[0]) >= 0;
    }));
    var out = [],
      used = {};
    // prefer the most recent chapters, and the harder (Form II) question where there is one
    bank
      .sort(function (a, b) {
        return b[0] - a[0] || b[1] - a[1];
      })
      .forEach(function (r) {
        if (out.length >= n || used[r[2]]) return;
        used[r[2]] = 1;
        out.push({ q: r[2], src: r[3], ch: r[0] });
      });
    var rest = read
      .filter(function (i) {
        return !out.some(function (o) { return o.ch === i; }) && cleanTitle(B.items[i].title) && !/introduct|preface|special lesson|list of kings|grown-ups/i.test(B.items[i].title);
      })
      .reverse();
    for (var k = 0; out.length < n && k < rest.length; k += 2) {
      var f = formQ(formName || (form > 1 ? 'account' : 'about'), cleanTitle(B.items[rest[k]].title));
      f.ch = rest[k];
      out.push(f);
    }
    return out;
  }
  function bibleQs(form, n) {
    var out = [];
    (C.bible.tracks || []).forEach(function (tr) {
      var p = S.ptr['bible_' + tr.id] ? S.ptr['bible_' + tr.id].i : 0,
        done = [];
      for (var i = Math.max(0, p - 8); i < p; i++) done.push(i);
      var bank = ((EXAMS.bible || {})[tr.id] || []).filter(function (r) {
        return r[1] <= form && done.indexOf(r[0]) >= 0;
      }).sort(function (a, b) {
        return b[0] - a[0] || b[1] - a[1];
      });
      var got = bank[0];
      if (got) out.push({ q: got[2], src: got[3], g: 'bible_' + tr.id, subj: 'bible', head: 'Bible · ' + tr.name });
      else if (done.length) {
        var L = tr.lessons[done[done.length - 1]];
        var f = formQ('about', L.title);
        f.g = 'bible_' + tr.id;
        f.subj = 'bible';
        f.head = 'Bible · ' + tr.name;
        out.push(f);
      }
    });
    return out.slice(0, n);
  }
  function composer() {
    // PNEU papers name the composer by surname: "Tell about some composition of Debussy you have heard."
    return String((C.music || {}).label || '').split(' (')[0].trim().split(' ').slice(-1)[0];
  }
  function buildExam(who, T) {
    var form = who === 'emma' ? 2 : 1,
      J = jobs(),
      qs = [],
      seenBook = {};
    qs = qs.concat(bibleQs(form, 2));
    // a question or two on each book she narrates from: the books on her list, books read on dates in this term,
    // and (for terms before dates were kept) the books the next term's lists replaced
    var cands = [];
    Object.keys(J).forEach(function (id) {
      var j = J[id],
        m = /^book:(.+)$/.exec(j.open || '');
      if (j.who === who && m) cands.push([m[1], j.label]);
    });
    Object.keys(BK).forEach(function (key) {
      var rm = (S.ptr['read_' + key] || {}).m || {};
      if (bookWho(key) === who && Object.keys(rm).some(function (i) { return /^\d{4}-/.test(rm[i]) && rm[i] >= T.s && rm[i] <= T.e; }))
        cands.push([key, BK[key].label]);
    });
    var BF = EXAMS.before || {};
    if (T.e <= (BF.until || '')) cands = cands.concat(BF[who] || []);
    cands.forEach(function (c) {
      if (seenBook[c[0]] || !BK[c[0]] || ZH_BOOK.test(c[0])) return;
      var key = c[0];
      seenBook[key] = 1;
      var B = BK[key],
        head = c[1],
        list;
      if (key === 'aesop' || key === 'blue') {
        if (seenBook._tales) return;
        seenBook._tales = 1;
        list = [{ q: EXAMS.tales.q, src: EXAMS.tales.src }];
        head = 'Tales';
      } else if (/^merchant|shak/i.test(key)) list = readThisTerm(key, T).length ? [formQ('scene', B.book)] : [];
      else if (/^publicola/i.test(key)) list = readThisTerm(key, T).length ? [formQ('know', 'Publicola')] : [];
      else if (/^a2a/.test(key)) {
        var names = readThisTerm(key, T)
          .map(function (i) {
            return cleanTitle(B.items[i].title);
          })
          .filter(function (x, i, a) {
            return x && !/introduct|statues/i.test(x) && a.indexOf(x) === i;
          })
          .slice(-4);
        list = names.length ? [formQ('myth', names.join(', '))] : [];
      } else if (/^sejarah/.test(key)) list = readThisTerm(key, T).length ? [formQ('one', 'from the Malay Annals')] : [];
      else list = bookQs(key, key, T, form, form > 1 && EXAMS.books[key] ? 2 : 1);
      list.forEach(function (q) {
        q.g = 'book_' + key;
        q.head = head;
        q.subj = subjOf(head + ' ' + key);
        qs.push(q);
      });
    });
    // The younger girl's nature reading (Bass)
    if (who === 'emily' && C.readings && C.readings.nature) {
      var R = C.readings.nature,
        p = (S.ptr['reading_nature'] || {}).i;
      if (p > 0) {
        var t = R.contents[p - 1];
        var nq = formQ('about', t);
        nq.g = 'nature';
        nq.head = 'Nature lore';
        nq.subj = 'sci';
        qs.push(nq);
      }
    }
    // picture study and music
    var pics = (C.pictures || {}).list || [];
    if (pics.length) {
      var pic = pics[(who === 'emma' ? 0 : 3) % pics.length];
      var pq = formQ('picture', pic.title, pic.artist);
      pq.g = 'picture';
      pq.head = 'Picture study';
      pq.subj = 'art';
      qs.push(pq);
    }
    if (composer()) {
      var mq = formQ(form > 1 ? 'music2' : 'music1', composer());
      mq.g = 'music';
      mq.head = 'Music';
      mq.subj = 'music';
      qs.push(mq);
    }
    var rq = formQ('recite', '');
    rq.g = 'recite';
    rq.head = 'Recitation';
    rq.subj = 'poem';
    rq.recite = 1;
    qs.push(rq);
    qs.forEach(function (q, i) {
      q.id = 'q' + i;
    });
    return qs;
  }
  function examState(who) {
    var T = examTerm();
    S.exam = S.exam || {};
    var E = S.exam[T.id] || (S.exam[T.id] = {});
    var X = E[who];
    if (!X || !X.qs) {
      X = E[who] = { name: 'End-of-term exams · ' + T.name, qs: buildExam(who, T), a: {} };
      save();
    }
    X.a = X.a || {};
    return { T: T, X: X };
  }
  function examSheet(who) {
    who = KIDS[who] ? who : curKid() || 'emma';
    var st = examState(who),
      T = st.T,
      X = st.X,
      done = X.qs.filter(function (q) {
        return (X.a[q.id] || {}).d || recList('exam:' + T.id + ':' + who + ':' + q.id).length;
      }).length,
      written = who === 'emma';
    var body =
      '<p style="margin:0 0 6px">' +
      (written
        ? 'One question on each book you read this term. Answer in writing, telling all you know, as you would narrate. Take one or two a day, not all at once.'
        : NM.emily + ' tells each answer aloud, the way she narrates. Mum writes down what she says, or records it. One or two a day is plenty.') +
      '</p><p class="small muted" style="margin:0 0 8px">' +
      done +
      ' of ' +
      X.qs.length +
      ' answered. The questions are from Charlotte Mason’s own PNEU exam papers (1921–23) where one was set on the same chapter; otherwise they use one of her question shapes with this term’s chapter.</p>';
    X.qs.forEach(function (q) {
      var a = X.a[q.id] || {},
        rk = 'exam:' + T.id + ':' + who + ':' + q.id,
        open = ui.exOpen === q.id;
      body +=
        '<div class="card' +
        (a.d ? ' ex-done' : '') +
        '"><div class="kicker">' +
        esc(q.head || '') +
        (a.d ? ' · ✓' : '') +
        '</div><p style="margin:2px 0 4px;font-size:19px;font-family:var(--f-display)">' +
        esc(q.q) +
        '</p><p class="srcline">' +
        (q.form ? 'CM’s question shape, from <i>' + esc(q.form) + '</i> · ' + esc(srcName(q.src)) : esc(srcName(q.src))) +
        '</p>';
      if (q.recite) {
        var pieces = ((C.recitation || {})[who] || []).concat((C.recitationZh || {})[who] || []);
        body += '<p class="small" style="margin:4px 0">' + pieces.map(function (r) { return esc(r.title); }).join(' · ') + '</p>';
      }
      body +=
        (a.t ? '<p style="margin:6px 0;white-space:pre-wrap">' + esc(a.t) + '</p>' : '') +
        (a.ph ? wkPhoto({ key: 'exph_' + T.id + '_' + who + '_' + q.id, ent: a.ph }) : '') +
        (a.m ? '<p class="small wk-note"><b>Mum:</b> ' + esc(a.m) + '</p>' : '');
      if (open) {
        body +=
          recBox(rk, written ? 'Record my answer (if I say it first)' : 'Record her answer') +
          '<textarea id="extxt" rows="' +
          (written ? 8 : 5) +
          '" style="width:100%;font:inherit;font-size:17px;padding:10px;border-radius:10px;border:1px solid var(--line,#ccc);margin-top:6px" placeholder="' +
          (written ? 'Write your answer here, or on paper and add a photo…' : 'What she said…') +
          '">' +
          esc(a.t || '') +
          '</textarea><div class="btns"><button class="btn small" data-act="ex-save" data-v="' +
          esc(who + '|' + q.id) +
          '">Save answer</button><label class="btn ghost small" style="cursor:pointer">📷 Photo of the page<input type="file" class="ex-phin" data-v="' +
          esc(who + '|' + q.id) +
          '" accept="image/*" capture="environment" style="display:none"></label>' +
          (q.g && !q.recite && !/^tales/i.test(q.head) ? '<button class="btn ghost small" data-act="ex-alt" data-v="' + esc(who + '|' + q.id) + '">A different question</button>' : '') +
          '<button class="btn ghost small" data-act="ex-open" data-v="">Close</button></div>';
        if (!KIDS[S.profile])
          body +=
            '<p class="small muted" style="margin:8px 0 2px">For Mum: a short mark or comment</p><input id="exmark" type="text" value="' +
            esc(a.m || '') +
            '" style="width:100%;font:inherit;padding:8px;border-radius:10px;border:1px solid var(--line,#ccc)" placeholder="e.g. Told it all, in order, with the names"><div class="btns"><button class="btn ghost small" data-act="ex-mark" data-v="' +
            esc(who + '|' + q.id) +
            '">Save Mum’s comment</button></div>';
      } else
        body +=
          '<div class="btns"><button class="btn small' +
          (a.d ? ' ghost' : '') +
          '" data-act="ex-open" data-v="' +
          q.id +
          '">' +
          (a.d ? 'Look again' : written ? 'Answer this' : 'Answer this aloud') +
          '</button></div>';
      body += '</div>';
    });
    body +=
      '<p class="small muted">Sources: PNEU examination papers, transcribed by AmblesideOnline (amblesideonline.org/pneu). Recitations: parents chose the pieces, as on the PNEU papers.</p>';
    return { title: '📝 ' + esc(KIDS[who]) + '’s exams · ' + esc(T.name), who: who, body: body };
  }
  // A card on the girl's page in the last 10 days of term, until every question is answered.
  function examBanner(who) {
    if (!KIDS[who] || !calOn()) return '';
    var t = calInfo(today()).term;
    if (!t || isoAdd(t.e, -10) > today()) return '';
    var E = ((S.exam || {})[t.id] || {})[who];
    var n = E && E.qs ? E.qs.length : 0,
      d = E && E.qs ? E.qs.filter(function (q) { return (E.a || {})[q.id] && E.a[q.id].d; }).length : 0;
    if (n && d >= n) return '';
    return (
      '<div class="card" style="--who:var(--' +
      who +
      ')"><div class="kicker">End of term</div><p style="margin:2px 0 8px">Exam week: a question on each book you read this term.' +
      (n ? ' ' + d + ' of ' + n + ' done.' : '') +
      '</p><div class="btns"><button class="btn small" data-act="sheet" data-v="exam:' +
      who +
      '">📝 My exams</button></div></div>'
    );
  }
  function exAct(act, v, el) {
    var p = String(v || '').split('|'),
      who = p[0],
      qid = p[1];
    if (act === 'ex-open') {
      ui.exOpen = v || null;
      refreshSheet();
      return;
    }
    var st = examState(who),
      X = st.X,
      a = X.a[qid] || (X.a[qid] = {});
    if (act === 'ex-save') {
      var ta = document.getElementById('extxt'),
        t = ta ? ta.value.trim() : '';
      a.t = t;
      a.d = a.d || today();
      a.ts = a.ts || Date.now();
      if (!t && !a.ph && !recList('exam:' + st.T.id + ':' + who + ':' + qid).length) delete a.d;
      save();
      ui.exOpen = null;
      toast('Answer saved');
      refreshSheet();
    } else if (act === 'ex-mark') {
      var mi = document.getElementById('exmark');
      a.m = mi ? mi.value.trim() : '';
      save();
      toast('Comment saved');
      refreshSheet();
    } else if (act === 'ex-alt') {
      // swap for another question on the same book: the next real one, or CM's form with another chapter
      var T = st.T,
        q = X.qs.filter(function (x) {
          return x.id === qid;
        })[0];
      if (!q) return;
      X.alt = X.alt || {};
      var nAlt = (X.alt[qid] = (X.alt[qid] || 0) + 1);
      var form = who === 'emma' ? 2 : 1,
        pool = [];
      if (/^book_/.test(q.g)) {
        var key = q.g.slice(5);
        pool = bookQs(key, key, T, form, 12);
      } else if (/^bible_/.test(q.g)) {
        var tid = q.g.slice(6),
          tr = C.bible.tracks.filter(function (x) { return x.id === tid; })[0],
          pi = S.ptr['bible_' + tid] ? S.ptr['bible_' + tid].i : 0;
        (EXAMS.bible[tid] || []).forEach(function (r) {
          if (r[1] <= form && r[0] < pi && r[0] >= pi - 8) pool.push({ q: r[2], src: r[3] });
        });
        for (var i = Math.max(0, pi - 8); i < pi; i++) pool.push(formQ('about', tr.lessons[i].title));
      } else if (q.g === 'picture') {
        ((C.pictures || {}).list || []).forEach(function (pc) {
          pool.push(formQ('picture', pc.title, pc.artist));
        });
      } else if (q.g === 'nature') {
        var R = C.readings.nature,
          pn = (S.ptr['reading_nature'] || {}).i || 0;
        for (var j = Math.max(0, pn - 8); j < pn; j++) pool.push(formQ('about', R.contents[j]));
      }
      pool = pool.filter(function (x) {
        return x.q !== q.q;
      });
      if (!pool.length) {
        toast('No other question for this one');
        return;
      }
      var nq = pool[(nAlt - 1) % pool.length];
      q.q = nq.q;
      q.src = nq.src;
      q.form = nq.form || null;
      save();
      refreshSheet();
    }
  }
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el && el.classList && el.classList.contains('ex-phin') && el.files && el.files[0]) {
      var p = el.getAttribute('data-v').split('|'),
        who = p[0],
        qid = p[1];
      var st = examState(who),
        a = st.X.a[qid] || (st.X.a[qid] = {}),
        key = 'exph_' + st.T.id + '_' + who + '_' + qid;
      shrinkPhoto(el.files[0]).then(function (b) {
        a.ph = { t: Date.now() };
        a.d = a.d || today();
        a.ts = a.ts || Date.now();
        save();
        vput(key, b).then(function () {
          blobQueue(key, ['exam', st.T.id, who, 'a', qid, 'ph']);
          WKPH[key] = URL.createObjectURL(b);
          toast('Photo kept');
          refreshSheet();
        });
      });
      return;
    }
    var k = el && el.getAttribute && el.getAttribute('data-wk');
    if (!k) return;
    var r = repState();
    if (k === 'per') r.per = el.value;
    else if (k === 'from') r.from = el.value;
    else if (k === 'to') r.to = el.value;
    else if (k === 'star') r.star = el.checked;
    else if (k === 'subj') {
      var on = r.subj || {};
      if (!r.subj)
        SUBJ.forEach(function (s) {
          on[s[0]] = 1;
        });
      if (el.checked) on[el.value] = 1;
      else delete on[el.value];
      r.subj = Object.keys(on).length === SUBJ.length ? null : on;
    }
    refreshSheet();
  });
  function wkAct(act, v, el) {
    var rv = function (id) {
      S.rv = S.rv || {};
      return S.rv[id] || (S.rv[id] = {});
    };
    switch (act) {
      case 'wk-who':
        ui.wkWho = v;
        ui.wkMore = 0;
        break;
      case 'wk-tab':
        ui.wkTab = v;
        ui.wkMore = 0;
        break;
      case 'wk-more':
        ui.wkMore = (ui.wkMore || 30) + 30;
        break;
      case 'wk-seen':
        var R = rv(v);
        if (R.s) delete R.s;
        else R.s = Date.now();
        save();
        break;
      case 'wk-star':
        var R2 = rv(v);
        if (R2.k) delete R2.k;
        else R2.k = 1;
        R2.s = R2.s || Date.now();
        save();
        break;
      case 'wk-noteopen':
        ui.wkNote = ui.wkNote === v ? null : v;
        break;
      case 'wk-notesave':
        var ta = document.getElementById('wknote'),
          R3 = rv(v);
        R3.n = ta ? ta.value.trim() : '';
        if (!R3.n) delete R3.n;
        R3.s = R3.s || Date.now();
        ui.wkNote = null;
        save();
        toast('Note saved');
        break;
      case 'wk-allseen':
        if (!ui.wkAllSeen) {
          ui.wkAllSeen = 1;
          break;
        }
        ui.wkAllSeen = 0;
        var f = ui.wkWho || 'all',
          now = Date.now();
        workItems().forEach(function (it) {
          if ((f === 'all' || it.who === f) && !rvOf(it.id).s) rv(it.id).s = now;
        });
        save();
        break;
      case 'wk-repwho':
        repState().who = v;
        break;
      case 'wk-print':
        document.body.classList.add('printing');
        setTimeout(function () {
          window.print();
          setTimeout(function () {
            document.body.classList.remove('printing');
          }, 500);
        }, 300);
        return;
    }
    refreshSheet();
  }
  // A small, quiet note of who wrote something that is not the book's own words.
  function srcTag(who, title) {
    return '<span class="srctag" title="' + esc(title || '') + '">' + esc(who) + '</span>';
  }
  // ---------- PSLE practice (the older girl): one part of a real school paper at a time; the Science topic map for Mum ----------
  // Papers are school year-end (P5) and prelim (P6) papers from sgexampapers.com (data/psle.js). Nothing is written by us:
  // she works on paper, marks it with the paper's own answers (or Mum does), corrects what she got wrong, and keeps a photo.
  // S.psle = { at: { 'eng:p5': { p: paper, s: part } }, log: { key: entry }, top: { topicId: date taught }, lvl: 'p5'|'p6' }
  // How many a week: S.rotN.psle (4 = each subject once a week, 1 = one subject a week, taking turns).
  var PS = window.PSLE || { subjects: {}, order: [], topics: [], names: {} };
  var PS_SUBJ = { eng: 'eng', math: 'math', sci: 'sci', zh: 'zh' };
  function psState() {
    var p = S.psle || (S.psle = {});
    if (!p.at) p.at = {};
    if (!p.log) p.log = {};
    if (!p.top) p.top = {};
    return p;
  }
  function psLvl() {
    var p = S.psle || {};
    if (p.lvl) return p.lvl;
    return today() >= '2028-01-01' ? 'p6' : 'p5';
  }
  function psPapers(sk) {
    var s = PS.subjects[sk];
    return s ? s.papers[psLvl()] || [] : [];
  }
  function psAt(sk) {
    var p = psState(),
      k = sk + ':' + psLvl();
    return p.at[k] || (p.at[k] = { p: 0, s: 0 });
  }
  function psPaperName(pp) {
    if (!pp) return '';
    if (pp.pick) return 'a P6 prelim paper you choose from the list';
    return (PS.names[pp.sc] || pp.sc) + ' · ' + (pp.x === 'sa2' ? 'P5 end-of-year paper' : 'P6 prelim paper') + ' · ' + pp.y;
  }
  function psTime(S1, sec) {
    if (sec.min) return 'about ' + sec.min + ' minutes';
    if (S1.perMark) return 'about ' + (S1.perMark === 1.5 ? '1½ minutes' : '1 minute') + ' a mark (count the marks for this part on the paper)';
    return '';
  }
  function psEntries(sk) {
    var L = psState().log;
    return Object.keys(L)
      .filter(function (k) {
        return !sk || L[k].sk === sk;
      })
      .map(function (k) {
        return { k: k, e: L[k] };
      })
      .sort(function (a, b) {
        return (b.e.ts || 0) - (a.e.ts || 0);
      });
  }
  function psTick(open) {
    var d = cur();
    if (!d) return;
    var wd = weekDone(d.w);
    var its = [];
    Object.keys(C.loops).forEach(function (lk) {
      C.loops[lk].items.forEach(function (li) {
        if (li.open === open) its.push(li);
      });
    });
    if (
      its.some(function (li) {
        return wd[li.id] === d.n;
      })
    )
      return;
    var nx = its.filter(function (li) {
      return !wd[li.id];
    })[0];
    if (nx) wd[nx.id] = d.n;
  }
  function psPhotoKey(k) {
    return 'psph_' + k;
  }
  function psleSheet(sk) {
    var S1 = PS.subjects[sk];
    if (!S1) return { title: 'PSLE practice', who: 'emma', body: '<p class="empty">Nothing here yet.</p>' };
    var P = psPapers(sk),
      at = psAt(sk);
    if (at.p >= P.length) at.p = 0;
    var pp = P[at.p],
      sec = S1.sections[at.s] || S1.sections[0],
      isKid = S.profile === 'emma',
      ph = ui.psPhoto && ui.psPhoto.sk === sk ? ui.psPhoto : null;
    var body =
      '<div class="card"><div class="kicker">' +
      esc(psLvl() === 'p6' ? 'P6 prelim papers' : 'P5 end-of-year papers') +
      ' · paper ' +
      (at.p + 1) +
      ' of ' +
      P.length +
      '</div><h3 style="margin:2px 0 6px">' +
      esc(psPaperName(pp)) +
      '</h3><div class="btns"><a class="btn ghost small" href="' +
      esc(pp ? pp.u : '#') +
      '" target="_blank" rel="noopener">📄 Open the paper</a></div>' +
      '<p class="small muted" style="margin:6px 0 0">From sgexampapers.com: real school papers, free to download. Print the pages for this part, or write your answers on paper.</p></div>';
    body +=
      '<div class="card"><div class="kicker">This time · part ' +
      (at.s + 1) +
      ' of ' +
      S1.sections.length +
      ' · ' +
      esc(sec.where) +
      '</div><h3 style="margin:2px 0 4px">' +
      esc(sec.label) +
      '</h3><p class="small" style="margin:0 0 8px">' +
      (sec.marks ? sec.marks + ' marks in the PSLE · ' : '') +
      esc(psTime(S1, sec)) +
      '</p><ol style="margin:0;padding-left:22px">' +
      '<li>Do only this part, on paper, in one go. The time is a guide, not a race.</li>' +
      '<li>If a question is about something you have not learnt yet, leave it, and write below what it is about.</li>' +
      '<li>Mark it with the answers at the back of the paper. If there are none, ask Mum.</li>' +
      '<li>Look again at each one you got wrong. Find out why, and write the right answer in a different colour.</li>' +
      '</ol>' +
      (S1.note ? '<p class="small muted" style="margin:8px 0 0">' + esc(S1.note) + '</p>' : '') +
      '</div>';
    body +=
      '<div class="card"><div class="kicker">My marks</div><div class="btns" style="align-items:center">' +
      '<input id="psgot" type="number" inputmode="numeric" min="0" placeholder="got" style="width:80px;font:inherit;font-size:18px;padding:8px;border-radius:10px;border:1px solid var(--line,#ccc)">' +
      '<span>out of</span><input id="psof" type="number" inputmode="numeric" min="0" value="' +
      (sec.marks || '') +
      '" style="width:80px;font:inherit;font-size:18px;padding:8px;border-radius:10px;border:1px solid var(--line,#ccc)"></div>' +
      '<label class="small" style="display:block;margin:10px 0 4px">Questions on things I have not learnt yet (what were they about?)</label>' +
      '<input id="psnot" type="text" placeholder="e.g. friction, the heart, reported speech" style="width:100%;font:inherit;font-size:17px;padding:8px;border-radius:10px;border:1px solid var(--line,#ccc)">' +
      '<div class="btns" style="align-items:center;margin-top:10px"><label class="btn ghost small" style="cursor:pointer">📷 Photo of my page<input type="file" class="ps-phin" data-v="' +
      sk +
      '" accept="image/*" capture="environment" style="display:none"></label>' +
      (ph ? '<img src="' + ph.url + '" alt="Photo of the page" class="cw-thumb">' : '') +
      '</div>' +
      (!isKid
        ? '<label class="small" style="display:block;margin:10px 0 4px">For Mum: a short note (optional)</label><input id="psmum" type="text" style="width:100%;font:inherit;font-size:16px;padding:8px;border-radius:10px;border:1px solid var(--line,#ccc)">'
        : '') +
      '<div class="btns" style="margin-top:10px"><button class="btn" data-act="ps-save" data-v="' +
      sk +
      '">Save, and done for this week</button><button class="btn ghost small" data-act="ps-skip" data-v="' +
      sk +
      '">This paper has no such part: skip it</button><button class="btn ghost small" data-act="ps-next" data-v="' +
      sk +
      '">Go to the next paper</button></div></div>';
    var mine = psEntries(sk).slice(0, 6);
    if (mine.length)
      body +=
        '<details class="card"><summary style="cursor:pointer;font-weight:800">My earlier ' +
        esc(S1.name) +
        ' practice (' +
        psEntries(sk).length +
        ')</summary><ul class="list">' +
        mine
          .map(function (x) {
            var e = x.e;
            return (
              '<li style="display:block"><div class="small muted">' +
              esc(fmtDate(e.d)) +
              ' · ' +
              esc(e.sec) +
              ' · ' +
              esc(e.paper) +
              '</div>' +
              (e.got !== undefined && e.got !== '' ? '<div>' + esc(String(e.got)) + (e.of ? ' out of ' + esc(String(e.of)) : '') + '</div>' : '') +
              (e.not ? '<div class="small">Not learnt yet: ' + esc(e.not) + '</div>' : '') +
              (e.m ? '<div class="small wk-note"><b>Mum:</b> ' + esc(e.m) + '</div>' : '') +
              (e.ph ? wkPhoto({ key: psPhotoKey(x.k), ent: e.ph }) : '') +
              '</li>'
            );
          })
          .join('') +
        '</ul></details>';
    body +=
      '<details class="card"><summary style="cursor:pointer;font-weight:800">For Mum</summary><p style="margin:8px 0 0">One short part a week, done carefully, is enough. Charlotte Mason’s way with mistakes: pick one or two, talk them over, and let her try that kind of question again later. Not every mistake. Topics she has not learnt yet are gathered in Grown-ups › PSLE.</p></details>';
    return { title: 'PSLE practice · ' + esc(S1.name), who: 'emma', body: body };
  }
  function psAdvance(sk, skipPaper) {
    var S1 = PS.subjects[sk],
      at = psAt(sk),
      P = psPapers(sk);
    if (skipPaper) {
      at.p = (at.p + 1) % Math.max(1, P.length);
      at.s = 0;
      return;
    }
    at.s++;
    if (at.s >= S1.sections.length) {
      at.s = 0;
      at.p = (at.p + 1) % Math.max(1, P.length);
    }
  }
  function psAct(act, v) {
    var sk = v,
      S1 = PS.subjects[sk];
    if (act === 'ps-freq') {
      S.rotN = S.rotN || {};
      S.rotN.psle = +v;
      save();
      refreshSheet();
      render();
      return;
    }
    if (act === 'ps-lvl') {
      psState().lvl = v || null;
      if (!v) delete S.psle.lvl;
      save();
      refreshSheet();
      return;
    }
    if (act === 'ps-top') {
      var t = psState().top;
      if (t[v]) delete t[v];
      else t[v] = today();
      save();
      refreshSheet();
      return;
    }
    if (!S1) return;
    if (act === 'ps-next') {
      psAdvance(sk, true);
      save();
      refreshSheet();
      return;
    }
    if (act === 'ps-skip') {
      psAdvance(sk);
      save();
      refreshSheet();
      return;
    }
    if (act === 'ps-save') {
      var val = function (id) {
        var el = document.getElementById(id);
        return el ? el.value.trim() : '';
      };
      var at = psAt(sk),
        P = psPapers(sk),
        sec = S1.sections[at.s] || S1.sections[0],
        lvl = psLvl(),
        k = sk + '_' + lvl + '_' + at.p + '_' + sec.id + '_' + Date.now(),
        e = {
          sk: sk,
          lvl: lvl,
          pi: at.p,
          sid: sec.id,
          sec: sec.label,
          paper: psPaperName(P[at.p]),
          u: P[at.p] ? P[at.p].u : '',
          d: today(),
          ts: Date.now()
        };
      var got = val('psgot'),
        of = val('psof'),
        not = val('psnot'),
        m = val('psmum');
      if (got !== '') e.got = +got;
      if (of !== '') e.of = +of;
      if (not) e.not = not;
      if (m) e.m = m;
      psState().log[k] = e;
      var ph = ui.psPhoto && ui.psPhoto.sk === sk ? ui.psPhoto : null;
      ui.psPhoto = null;
      if (ph) {
        e.ph = { t: Date.now() };
        vput(psPhotoKey(k), ph.blob).then(function () {
          blobQueue(psPhotoKey(k), ['psle', 'log', k, 'ph']);
          WKPH[psPhotoKey(k)] = ph.url;
          refreshSheet();
        });
      }
      psAdvance(sk);
      psTick('psle:' + sk);
      save();
      toast('Kept. Well done!');
      refreshSheet();
      render();
    }
  }
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.classList || !el.classList.contains('ps-phin') || !el.files || !el.files[0]) return;
    var sk = el.getAttribute('data-v');
    shrinkPhoto(el.files[0]).then(function (b) {
      if (ui.psPhoto && ui.psPhoto.url && !WKPH[ui.psPhoto.url]) URL.revokeObjectURL(ui.psPhoto.url);
      ui.psPhoto = { sk: sk, blob: b, url: URL.createObjectURL(b) };
      refreshSheet();
    });
  });
  // Pieces of PSLE practice for Their work and the report.
  function psleWork(out) {
    psEntries().forEach(function (x) {
      var e = x.e,
        S1 = PS.subjects[e.sk] || { name: '' };
      out.push({
        id: 'ps:' + x.k,
        who: 'emma',
        d: e.d,
        t: e.ts,
        subj: PS_SUBJ[e.sk] || 'other',
        kind: 'PSLE practice',
        title: S1.name + ' · ' + e.sec + ' · ' + e.paper,
        text:
          (e.got !== undefined ? 'Marks: ' + e.got + (e.of ? ' out of ' + e.of : '') + '. ' : '') +
          (e.not ? 'Not learnt yet: ' + e.not + '.' : ''),
        photo: e.ph ? { key: psPhotoKey(x.k), ent: e.ph } : null
      });
    });
  }
  // ---------- for Mum: how often, which papers, how it is going, and the Science topics ----------
  function psleCardHTML() {
    var n = ((S.rotN || {}).psle) || 4,
      lv = (S.psle || {}).lvl || '';
    var rows = PS.order
      .map(function (sk) {
        var es = psEntries(sk),
          last = es[0] ? es[0].e : null;
        return (
          '<li><span>' +
          esc(PS.subjects[sk].name) +
          ' · ' +
          es.length +
          ' part' +
          (es.length === 1 ? '' : 's') +
          ' done' +
          (last && last.got !== undefined && last.of ? ' · last ' + last.got + '/' + last.of : '') +
          '</span><button class="btn ghost small" data-act="sheet" data-v="psle:' +
          sk +
          '">Open</button></li>'
        );
      })
      .join('');
    var nots = psEntries().filter(function (x) {
      return x.e.not;
    });
    return (
      '<div class="card"><h3>' + NM.emma + '’s PSLE (' +
      (PS.psleYear || 2028) +
      ')</h3><p class="small muted" style="margin:0 0 8px">PSLE practice uses real school papers, one part at a time, on paper. From 4 Jan 2027 it is on ' + NM.emma + '’s list.</p>' +
      '<div class="kicker">How often</div><div class="seg" role="group" style="margin:4px 0 8px">' +
      '<button data-act="ps-freq" data-v="4" aria-pressed="' +
      (n === 4) +
      '">Each subject once a week</button><button data-act="ps-freq" data-v="1" aria-pressed="' +
      (n === 1) +
      '">One subject a week, taking turns</button></div>' +
      '<div class="kicker">Which papers</div><div class="seg" role="group" style="margin:4px 0 8px">' +
      '<button data-act="ps-lvl" data-v="" aria-pressed="' +
      !lv +
      '">By the year (P5 in 2027, P6 in 2028)</button><button data-act="ps-lvl" data-v="p5" aria-pressed="' +
      (lv === 'p5') +
      '">P5</button><button data-act="ps-lvl" data-v="p6" aria-pressed="' +
      (lv === 'p6') +
      '">P6</button></div>' +
      '<ul class="list">' +
      rows +
      '</ul>' +
      (nots.length
        ? '<details style="margin-top:6px"><summary style="cursor:pointer;font-weight:700">Not learnt yet, from her papers (' +
          nots.length +
          ')</summary><ul class="list">' +
          nots
            .slice(0, 30)
            .map(function (x) {
              return '<li style="display:block"><span class="small muted">' + esc(fmtDate(x.e.d)) + ' · ' + esc((PS.subjects[x.e.sk] || {}).name || '') + '</span><br>' + esc(x.e.not) + '</li>';
            })
            .join('') +
          '</ul></details>'
        : '') +
      '<div class="btns" style="margin-top:8px"><button class="btn small" data-act="sheet" data-v="pslesci">🔬 Science topics for PSLE</button></div></div>' +
      psqMumCard()
    );
  }
  function psleSciSheet() {
    var top = psState().top;
    var body =
      '<p class="small muted" style="margin:0 0 8px">Every topic in MOE’s 2023 Primary Science syllabus (P3 to P6), where ' + NM.emma + ' meets it in the app, and the Charlotte Mason and Sabbath Mood books that teach it. Tick a topic when she has learnt it. Books marked archive.org can be read or borrowed there with your account.</p>';
    var flagged = psEntries('sci')
      .filter(function (x) {
        return x.e.not;
      })
      .map(function (x) {
        return x.e.not.toLowerCase();
      })
      .join(' · ');
    PS.topics.forEach(function (t) {
      var done = top[t.id];
      body +=
        '<div class="card' +
        (done ? ' ex-done' : '') +
        '"><div class="kicker">' +
        esc(t.lv + ' · ' + t.th) +
        (done ? ' · ✓ learnt ' + esc(fmtDate(done)) : '') +
        '</div><p style="margin:2px 0 4px;font-weight:700">' +
        esc(t.t) +
        '</p>' +
        (t.app
          ? '<p class="small" style="margin:0 0 4px"><b>In the app:</b> ' + esc(t.app) + '</p>'
          : '<p class="small" style="margin:0 0 4px"><b>In the app:</b> not yet' + (t.mum ? ' (you decide when and how)' : '') + '</p>') +
        (t.gap ? '<p class="small" style="margin:0 0 4px">' + esc(t.gap) + '</p>' : '') +
        (t.more || [])
          .map(function (b) {
            return (
              '<p class="small" style="margin:0 0 2px">📖 <i>' +
              esc(b.t) +
              '</i>, ' +
              esc(b.by) +
              (b.n ? ' · ' + esc(b.n) : '') +
              (b.ia ? ' · <a href="' + esc(b.ia) + '" target="_blank" rel="noopener">archive.org</a>' : '') +
              (b.smh ? ' · <a href="' + esc(b.smh) + '" target="_blank" rel="noopener">Sabbath Mood guide</a>' : '') +
              '</p>'
            );
          })
          .join('') +
        '<div class="btns" style="margin-top:6px"><button class="btn ghost small" data-act="ps-top" data-v="' +
        t.id +
        '">' +
        (done ? 'Untick' : 'She has learnt this') +
        '</button></div></div>';
    });
    if (flagged)
      body =
        '<div class="card"><div class="kicker">From her Science papers: not learnt yet</div><p class="small" style="margin:0">' +
        esc(flagged) +
        '</p></div>' +
        body;
    return { title: 'Science topics for PSLE', who: 'together', body: body };
  }
  // ---------- PSLE questions on screen: real school papers cut into single questions, answered and marked here ----------
  // The questions (pictures cut from the scans), their answers and the schools' answer pages are locked with the family
  // code (data/psle/*.bin, made by tools/psle/bank.py from files kept on Mum's Mac). What is public (data/psle.js, PSLE.bank)
  // is only each question's topic, kind and marks, so the tracking works without the code.
  // Kinds: mcq (tap 1-4), short (type each part), tfn (True / False / Not possible to tell for each statement),
  // long (type the final answers; working on paper, a photo; Mum gives the marks), draw and open (on paper or typed; Mum marks).
  // Help: each question has its own help steps (locked with the answers, hs[id]), opened one at a time by her, part by part for
  // questions with several parts, so she stops as soon as she can do it. They lead her on with questions and never give the answer.
  // First try wrong: "Look again". Second try wrong: her next help step opens (or one tip for that kind of question if the
  // question has no steps). Third try wrong: kept for Mum.
  // The answer is never shown to her. Marks count the first try only.
  // S.psle.q[id] = { a: [typed], tr: tries, ok: true|false, fm: first-try marks, d, ts, ph: {t}, mm: Mum's marks, mn: Mum's note, hi: hint seen, hp: {part: help steps opened} }
  // S.psle.go[sk] = { list: [ids], i: index, d: date started, set: 'paper'|'focus' }   S.psle.focus[sk] = { by: 't'|'k', v: id }
  var PSB = (window.PSLE && window.PSLE.bank) || { papers: [] };
  var PSG = (window.PSLE && window.PSLE.guides) || { src: {} };
  var PSQ = { key: null, salt: null, loading: false, err: '', papers: {}, img: {}, pend: {} };
  var PSQ_SUBJ = { eng: 'eng', math: 'math', sci: 'sci', zh: 'zh' };
  function psqState() {
    var p = psState();
    if (!p.q) p.q = {};
    if (!p.go) p.go = {};
    if (!p.focus) p.focus = {};
    return p;
  }
  function psqPapers(sk) {
    var lv = psLvl();
    return PSB.papers.filter(function (p) {
      return p.subj === sk && p.lvl === lv;
    });
  }
  function psqItem(id) {
    for (var i = 0; i < PSB.papers.length; i++)
      for (var j = 0; j < PSB.papers[i].items.length; j++) if (PSB.papers[i].items[j].id === id) return { p: PSB.papers[i], it: PSB.papers[i].items[j] };
    return null;
  }
  function psqB64(s) {
    var b = atob(s),
      u = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return u;
  }
  function psqCode() {
    try {
      return localStorage.getItem('btcode');
    } catch (e) {
      return null;
    }
  }
  function psqUnlock(code) {
    if (PSQ.key) return Promise.resolve(PSQ.key);
    if (!code) return Promise.reject(new Error('nocode'));
    return fetch('data/bt/salt.txt')
      .then(function (r) {
        return r.text();
      })
      .then(function (salt) {
        return crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']).then(function (base) {
          return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: psqB64(salt.trim()), iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
        });
      })
      .then(function (k) {
        PSQ.key = k;
        return k;
      });
  }
  function psqFetch(name) {
    return fetch('data/psle/' + name + '.bin')
      .then(function (r) {
        if (!r.ok) throw new Error('missing');
        return r.arrayBuffer();
      })
      .then(function (buf) {
        var u = new Uint8Array(buf);
        return crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, PSQ.key, u.slice(12));
      });
  }
  // load a paper's answers (and then the pictures it needs); calls refreshSheet when something arrives
  function psqNeed(pid, imgs) {
    if (!PSQ.key) {
      if (PSQ.loading) return;
      var c = psqCode();
      if (!c) return;
      PSQ.loading = true;
      psqUnlock(c)
        .then(function () {
          PSQ.loading = false;
          refreshSheet();
        })
        .catch(function () {
          PSQ.loading = false;
          PSQ.err = 'The family code saved on this tablet did not open the papers.';
          refreshSheet();
        });
      return;
    }
    if (pid && !PSQ.papers[pid] && !PSQ.pend[pid]) {
      PSQ.pend[pid] = 1;
      psqFetch(pid)
        .then(function (b) {
          PSQ.papers[pid] = JSON.parse(new TextDecoder().decode(b));
          refreshSheet();
        })
        .catch(function () {
          PSQ.err = 'This paper could not be opened. Check the internet the first time, then it works offline.';
          refreshSheet();
        });
    }
    (imgs || []).forEach(function (f) {
      if (PSQ.img[f] || PSQ.pend[f]) return;
      PSQ.pend[f] = 1;
      psqFetch(f)
        .then(function (b) {
          PSQ.img[f] = URL.createObjectURL(new Blob([b], { type: 'image/png' }));
          refreshSheet();
        })
        .catch(function () {
          PSQ.pend[f] = 0;
        });
    });
  }
  function psqCodeCard() {
    return (
      '<div class="card"><h3>The family code</h3><p class="small" style="margin:0 0 8px">The PSLE questions come from school papers, so they are locked like the Beauty &amp; Truth pages. Type the family code once on this tablet.</p>' +
      (PSQ.err ? '<p class="small" style="color:#b00;margin:0 0 6px">' + esc(PSQ.err) + '</p>' : '') +
      '<div class="btns"><input id="psqcode" type="password" autocomplete="off" style="font:inherit;font-size:18px;padding:8px;border-radius:10px;border:1px solid #ccc;width:200px"><button class="btn" data-act="psq-code">Open</button></div></div>'
    );
  }
  // ----- marking -----
  function psqNorm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/\$|sgd|cm³|cm3|cm²|cm2|m²|m2|km|cm|mm|kg|ml|mℓ|ℓ|litres?|°|degrees?|%|\bg\b|\bm\b|\bl\b/g, ' ')
      .replace(/,(?=\d{3}\b)/g, '')
      .replace(/(\d)\s+(?=\d{3}\b)/g, '$1')
      .replace(/[.!?。！？]+$/, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function psqNum(s) {
    // "5 5/6" -> value and form; "0.38" -> value
    var m = /^(-?\d+)\s+(\d+)\/(\d+)$/.exec(s);
    if (m) return { v: +m[1] + m[2] / m[3], f: 'mixed' };
    m = /^(-?\d+)\/(\d+)$/.exec(s);
    if (m) return { v: m[1] / m[2], f: 'frac' };
    if (/^-?\d*\.?\d+$/.test(s)) return { v: +s, f: 'dec' };
    return null;
  }
  function psqSame(typed, want) {
    var alts = String(want).split('|');
    var t = psqNorm(typed);
    if (!t) return false;
    for (var i = 0; i < alts.length; i++) {
      var w = psqNorm(alts[i]);
      if (t === w) return true;
      var a = psqNum(t),
        b = psqNum(w);
      // numbers: same value and same form (a mixed number must be typed as a mixed number); 7.2 = 7.20
      if (a && b && a.f === b.f && Math.abs(a.v - b.v) < 1e-9) {
        if (a.f !== 'dec') {
          // fractions must be in the same (simplest) form
          if (t.replace(/\s+/g, ' ') === w.replace(/\s+/g, ' ')) return true;
        } else return true;
      }
    }
    return false;
  }
  function psqAuto(it, key) {
    return it.k === 'mcq' || it.k === 'mcqn' || it.k === 'short' || it.k === 'tfn' || it.k === 'syn' || (it.k === 'long' && key && key.a && key.a.length);
  }
  // check what she typed; returns per part true/false
  function psqCheck(it, key, got) {
    var A = key.a;
    if (it.k === 'mcq') return [String(got[0]) === String(A)];
    return (A || []).map(function (w, i) {
      if (w === '?') return null; // the school's key gives no answer: Mum looks
      return it.k === 'tfn' || it.k === 'mcqn' ? String(got[i]) === String(w) : psqSame(got[i], w);
    });
  }
  // ----- the question on screen -----
  function psqHint(it, sk) {
    var gs = PSG[sk] || [],
      g = null;
    var want = it.g || it.k;
    gs.forEach(function (x) {
      if (x.id === want) g = x;
    });
    if (!g)
      gs.forEach(function (x) {
        if (!g && x.mark === (it.k === 'mcq' ? 'auto' : 'mum')) g = x;
      });
    var h = g && g.hint ? g.hint : '';
    if (!h && g && g.steps && g.steps.length) h = g.steps[0].t;
    if (sk === 'math' && it.h && it.h.length) {
      gs.forEach(function (x) {
        if (x.id === it.h[0] && x.steps && x.steps.length) h += ' Try this way: ' + x.name.replace(/^Way: /, '') + '. ' + x.steps[0].t;
      });
    }
    return h;
  }
  function psqHelp(pid, id) {
    var P = PSQ.papers[pid],
      h = P && P.hs ? P.hs[id] : null;
    if (!h || !h.length) return null;
    return typeof h[0] === 'string' ? [['', h]] : h;
  }
  function psqHelpN(rec) {
    var n = 0;
    if (rec && rec.hp)
      Object.keys(rec.hp).forEach(function (k) {
        n += rec.hp[k] || 0;
      });
    return n;
  }
  function psqHelpHTML(pid, id, rec) {
    var H = psqHelp(pid, id);
    if (!H) return '';
    var sel = ui.psqPart && ui.psqPart.id === id ? ui.psqPart.pi : H.length === 1 ? 0 : -1;
    var out = '<div class="card" style="background:#fffbea;border-color:#f0d98c"><div style="font-weight:800">💡 Help, one step at a time</div>';
    if (H.length > 1) {
      out += '<p class="small muted" style="margin:4px 0 6px">Which part do you want help with? Open one step, try again, and open the next only if you need it.</p><div class="btns">';
      H.forEach(function (p, i) {
        var n = rec && rec.hp ? rec.hp[i] || 0 : 0;
        out += '<button class="btn small' + (i === sel ? '' : ' ghost') + '" data-act="psq-hpart" data-v="' + i + '">' + esc(p[0]) + (n ? ' · ' + n + '/' + p[1].length : '') + '</button>';
      });
      out += '</div>';
    } else out += '<p class="small muted" style="margin:4px 0 6px">Open one step, try again, and open the next only if you need it.</p>';
    if (sel >= 0 && H[sel]) {
      var steps = H[sel][1],
        n = rec && rec.hp ? Math.min(rec.hp[sel] || 0, steps.length) : 0;
      if (n) {
        out += '<ol style="margin:6px 0 0;padding-left:22px">';
        for (var i = 0; i < n; i++) out += '<li style="margin:4px 0">' + esc(steps[i]) + '</li>';
        out += '</ol>';
      }
      out +=
        n < steps.length
          ? '<div class="btns" style="margin-top:6px"><button class="btn ghost small" data-act="psq-help" data-v="' + sel + '">' + (n ? '💡 Next step (' + (n + 1) + ' of ' + steps.length + ')' : '💡 Show the first step' + (H.length > 1 ? ' for ' + esc(H[sel][0]) : '')) + '</button></div>'
          : '<p class="small muted" style="margin:6px 0 0">That is all the help for this' + (H.length > 1 ? ' part' : ' question') + '. Have a go, or ask Mum.</p>';
    }
    return out + '</div>';
  }
  // The words of a Chinese question picture (its instructions, questions and choices, not the reading passage), typed so that
  // they carry pinyin (02e-pinyin.js). Locked with the answers: rd[id] = lines; '# ' instruction, 'Q21 ' question,
  // '(1) ' choice, [word] underlined in the paper, {word} underlined and left without pinyin because its pinyin is the answer.
  function psqReadHTML(pid, id) {
    var P = PSQ.papers[pid],
      L = P && P.rd ? P.rd[id] : null;
    if (!L || !L.length) return '';
    var shut = ui.psqRdShut;
    return (
      '<div class="card psq-rd"><div class="btns" style="align-items:center;justify-content:space-between"><b>题目 · The questions, with pinyin</b><button class="btn ghost small" data-act="psq-rd">' +
      (shut ? 'Show' : 'Hide') +
      '</button></div>' +
      (shut
        ? ''
        : L.map(function (l) {
            var ins = l.indexOf('# ') === 0;
            return (
              '<p class="' + (ins ? 'ins' : /^(Q\d|第.题)/.test(l) ? 'q' : /^[(•]/.test(l) ? 'o' : '') + '">' +
              esc(ins ? l.slice(2) : l)
                .replace(/\{([^}]*)\}/g, '<u data-nopy>$1</u>')
                .replace(/\[([^\]]*)\]/g, '<u>$1</u>') +
              '</p>'
            );
          }).join('')) +
      '</div>'
    );
  }
  function psqInputs(it, key, rec, locked) {
    var dis = locked ? ' disabled' : '';
    var a = (rec && rec.a) || [];
    if (it.k === 'mcq')
      return (
        '<div class="btns" style="margin:8px 0">' +
        [1, 2, 3, 4]
          .map(function (n) {
            return '<button class="btn' + (String(a[0]) === String(n) ? '' : ' ghost') + '" style="min-width:64px;font-size:20px" data-act="psq-pick" data-v="' + n + '"' + dis + '>(' + n + ')</button>';
          })
          .join('') +
        '</div>'
      );
    var np = it.np || (key && key.a ? key.a.length : 1) || 1;
    var labels = it.pl || [];
    if (it.k === 'mcqn')
      return (
        '<div style="margin:8px 0">' +
        Array.apply(null, Array(np))
          .map(function (_, i) {
            return (
              '<div class="btns" style="align-items:center;margin:4px 0"><b style="min-width:3em">' +
              esc(labels[i] || String(i + 1)) +
              '</b>' +
              [1, 2, 3, 4]
                .map(function (n) {
                  return '<button class="btn small' + (String(a[i]) === String(n) ? '' : ' ghost') + '" style="min-width:52px" data-act="psq-tfn" data-v="' + i + ':' + n + '"' + dis + '>(' + n + ')</button>';
                })
                .join('') +
              '</div>'
            );
          })
          .join('') +
        '</div>'
      );
    if (it.k === 'tfn')
      return (
        '<div style="margin:8px 0">' +
        Array.apply(null, Array(np))
          .map(function (_, i) {
            return (
              '<div class="btns" style="align-items:center;margin:4px 0"><b style="min-width:5em">' +
              esc(labels[i] || 'Statement ' + (i + 1)) +
              '</b>' +
              ['T', 'F', 'N']
                .map(function (c) {
                  return '<button class="btn small' + (a[i] === c ? '' : ' ghost') + '" data-act="psq-tfn" data-v="' + i + ':' + c + '"' + dis + '>' + { T: 'True', F: 'False', N: 'Not possible to tell' }[c] + '</button>';
                })
                .join('') +
              '</div>'
            );
          })
          .join('') +
        '</div>'
      );
    if (it.k === 'draw' || it.k === 'open')
      return (
        '<p class="small" style="margin:8px 0 4px">' +
        (it.k === 'draw' || it.paper ? 'Do this one on paper, then take a photo of it.' : 'Write your answers below, or on paper and take a photo.') +
        '</p>' +
        (it.k === 'open' && !it.paper
          ? Array.apply(null, Array(np))
              .map(function (_, i) {
                var dv = ((ui.psqDraft || {})[it.id] || {})[i];
                return (
                  (np > 1 ? '<b style="display:block;margin-top:6px">' + esc(labels[i] || String(i + 1)) + '</b>' : '') +
                  '<textarea id="psq-t' +
                  i +
                  '" rows="' +
                  (np > 1 ? 2 : 4) +
                  '" style="width:100%;font:inherit;font-size:17px;padding:8px;border-radius:10px;border:1px solid #ccc"' +
                  dis +
                  '>' +
                  esc(dv !== undefined ? dv : a[i] || '') +
                  '</textarea>'
                );
              })
              .join('')
          : '')
      );
    var dr = (ui.psqDraft && ui.psqDraft[it.id]) || {};
    var out = '<div style="margin:8px 0">';
    for (var i = 0; i < np; i++)
      out +=
        '<div class="btns" style="align-items:center;margin:4px 0"><b style="min-width:3em">' +
        esc(labels[i] || (np > 1 ? '(' + String.fromCharCode(97 + i) + ')' : 'Ans:')) +
        '</b><input id="psq-t' +
        i +
        '" type="text" autocomplete="off" autocapitalize="off" value="' +
        esc(dr[i] !== undefined ? dr[i] : a[i] || '') +
        '" style="flex:1;min-width:120px;font:inherit;font-size:18px;padding:8px;border-radius:10px;border:1px solid #ccc"' +
        dis +
        '></div>';
    return out + '</div>' + (it.k === 'short' || it.k === 'long' ? '<p class="small muted" style="margin:0">Type the answer only. Leave out the unit ($, cm, kg …). A mixed number: 5 5/6.</p>' : '');
  }
  function psqGoList(sk) {
    var st = psqState(),
      g = st.go[sk];
    if (g && g.i < g.list.length) return g;
    // a new go: Mum's "practise this", or the next part of the current paper
    var f = st.focus[sk],
      list = [],
      set = 'paper',
      label = '';
    if (f) {
      PSB.papers
        .filter(function (p) {
          return p.subj === sk;
        })
        .forEach(function (p) {
          p.items.forEach(function (it) {
            var r = st.q[it.id];
            if ((f.by === 't' ? it.t === f.v : (it.g || it.k) === f.v || (it.h || []).indexOf(f.v) > -1) && (!r || r.ok === false)) list.push(it.id);
          });
        });
      list = list.slice(0, 8);
      set = 'focus';
      label = 'Practise this: ' + psqTopicName(sk, f.v);
    }
    if (!list.length) {
      var P = psqPapers(sk),
        at = psAt(sk);
      if (!P.length) return null;
      if (at.p >= P.length) at.p = 0;
      var pp = P[at.p],
        secs = pp.secs;
      if (at.s >= secs.length) at.s = 0;
      var sec = secs[at.s];
      list = pp.items
        .filter(function (it) {
          return it.sec === sec.id;
        })
        .map(function (it) {
          return it.id;
        });
      set = 'paper';
      label = (PS.names[pp.sc] || pp.sc) + ' ' + pp.y + ' · ' + sec.label;
    }
    g = st.go[sk] = { list: list, i: 0, d: today(), set: set, label: label };
    return g;
  }
  function psqAdvance(sk) {
    var P = psqPapers(sk),
      at = psAt(sk),
      pp = P[at.p];
    at.s++;
    if (!pp || at.s >= pp.secs.length) {
      at.s = 0;
      at.p = (at.p + 1) % Math.max(1, P.length);
    }
  }
  function psqTopicName(sk, id) {
    var n = id;
    (PSG[sk] || []).forEach(function (x) {
      if (x.id === id) n = x.name;
    });
    (PSG.mathTopics || []).forEach(function (x) {
      if (x.id === id) n = x.t;
    });
    (PS.topics || []).forEach(function (x) {
      if (x.id === id) n = x.t;
    });
    (PSG.engTopics || []).concat(PSG.zhTopics || []).forEach(function (x) {
      if (x.id === id) n = x.t;
    });
    return n;
  }
  function psqSheet(sk) {
    var S1 = PS.subjects[sk];
    if (!psqPapers(sk).length) return null; // no locked papers for this subject yet: the old way
    var st = psqState(),
      g = psqGoList(sk);
    var title = 'PSLE practice · ' + esc(S1.name);
    if (!PSQ.key && !psqCode()) return { title: title, who: 'emma', body: psqCodeCard() };
    var body = '';
    if (!g) return { title: title, who: 'emma', body: '<p class="empty">No papers yet.</p>' };
    var id = g.list[g.i],
      F = psqItem(id);
    psqNeed(F ? F.p.id : null, F ? [F.it.img] : []);
    var key = F && PSQ.papers[F.p.id] ? PSQ.papers[F.p.id].a[id] : null;
    body +=
      '<div class="card"><div class="kicker">' +
      esc(g.label || '') +
      '</div><div class="small muted">Question ' +
      (g.i + 1) +
      ' of ' +
      g.list.length +
      (F ? ' · ' + esc(psqTopicName(sk, F.it.t)) + ' · ' + F.it.m + ' mark' + (F.it.m === 1 ? '' : 's') : '') +
      '</div></div>';
    if (!F) return { title: title, who: 'emma', body: body };
    var it = F.it,
      rec = st.q[id] || null,
      done = rec && (rec.ok === true || rec.tr >= 3 || rec.sent);
    body +=
      '<div class="card" style="padding:8px">' +
      (PSQ.img[it.img] ? '<img src="' + PSQ.img[it.img] + '" alt="Question ' + it.n + '" style="width:100%;height:auto;display:block;background:#fff">' : '<p class="muted">Opening the question …</p>') +
      '</div>' +
      psqReadHTML(F.p.id, id);
    var fb = ui.psqFb && ui.psqFb.id === id ? ui.psqFb : null;
    body += '<div class="card">' + psqInputs(it, key, rec, done);
    if (it.k === 'long' || it.k === 'draw' || it.k === 'open')
      body +=
        '<div class="btns" style="align-items:center;margin-top:8px"><label class="btn ghost small" style="cursor:pointer">📷 Photo of my working<input type="file" class="psq-phin" data-v="' +
        id +
        '" accept="image/*" capture="environment" style="display:none"></label>' +
        (rec && rec.ph ? wkPhoto({ key: 'psq_' + id, ent: rec.ph }) : '') +
        '</div>';
    if (fb) body += '<p style="margin:10px 0 0;font-weight:700;color:' + (fb.good ? '#1a7f37' : '#a15c00') + '">' + esc(fb.msg) + '</p>' + (fb.hint ? '<p class="small" style="margin:4px 0 0">💡 ' + esc(fb.hint) + '</p>' : '');
    else if (rec && rec.ok === true) body += '<p style="margin:10px 0 0;font-weight:700;color:#1a7f37">✓ Right.</p>';
    else if (rec && done) body += '<p style="margin:10px 0 0" class="small">Kept for Mum to look at with you.</p>';
    if (psqExOk(rec)) body += psqExHTML(F.p.id, id);
    var helpHTML = done ? '' : psqHelpHTML(F.p.id, id, rec);
    var canAuto = key ? psqAuto(it, key) : it.k === 'mcq' || it.k === 'mcqn' || it.k === 'short' || it.k === 'tfn' || it.k === 'syn';
    body += '<div class="btns" style="margin-top:10px">';
    if (!done) body += canAuto ? '<button class="btn" data-act="psq-check">Check</button>' : '<button class="btn" data-act="psq-send">Done: Mum will mark it</button>';
    body +=
      (done || (rec && rec.tr >= 1) ? '<button class="btn' + (done ? '' : ' ghost') + '" data-act="psq-next">' + (g.i + 1 < g.list.length ? 'Next question' : 'Finish') + '</button>' : '') +
      (helpHTML || done ? '' : '<button class="btn ghost small" data-act="sheet" data-v="psg:' + sk + ':' + esc(it.g || it.k) + '">📘 How to answer this kind</button>') +
      '</div></div>' +
      helpHTML;
    if (g.i === 0 && !rec)
      body +=
        '<details class="card"><summary style="cursor:pointer;font-weight:800">How this works</summary><p class="small" style="margin:8px 0 0">Answer each question here. Stuck? Tap 💡 Help: it opens one step at a time, so open only as many as you need. If your answer is wrong, look again and try once more; after that the next help step opens, and you get one more try. You will not be shown the answer: Mum goes over the hard ones with you. Long questions: do the working on paper, type the final answers, and take a photo of your working. If a question is on something you have not learnt yet, say so to Mum and go on.</p></details>';
    body += '<div class="btns" style="margin-top:6px"><button class="btn ghost small" data-act="sheet" data-v="psqlist:' + sk + '">📋 Contents: every question</button><button class="btn ghost small" data-act="sheet" data-v="psg:' + sk + '">📘 All the ' + esc(S1.name) + ' guides</button></div>';
    return { title: title, who: 'emma', body: body };
  }
  function psqRead(it, key) {
    var got = [];
    if (it.k === 'mcq' || it.k === 'tfn' || it.k === 'mcqn') return ((psqState().q[it.id] || {}).a || []).slice();
    if (it.paper) return [];
    var np = it.np || (key && key.a ? key.a.length : 1) || 1;
    for (var i = 0; i < np; i++) {
      var el = document.getElementById('psq-t' + i);
      got.push(el ? el.value.trim() : '');
    }
    return got;
  }
  function psqCur(sk) {
    var g = psqState().go[sk];
    if (!g) return null;
    var F = psqItem(g.list[g.i]);
    return F ? { g: g, it: F.it, p: F.p, key: PSQ.papers[F.p.id] ? PSQ.papers[F.p.id].a[F.it.id] : null } : null;
  }
  function psqSk() {
    var t = ui.sheet || '';
    var m = /^psle:(\w+)/.exec(t);
    return m ? m[1] : null;
  }
  function psqAct(act, v) {
    var st = psqState();
    if (act === 'psq-code') {
      var el = document.getElementById('psqcode'),
        c = el ? el.value.trim() : '';
      if (!c) return;
      PSQ.loading = true;
      PSQ.err = '';
      psqUnlock(c)
        .then(function () {
          return psqFetch(PSB.papers[0].id);
        })
        .then(function () {
          PSQ.loading = false;
          try {
            localStorage.setItem('btcode', c);
          } catch (e) {}
          refreshSheet();
        })
        .catch(function () {
          PSQ.key = null;
          PSQ.loading = false;
          PSQ.err = 'That code did not open it. Check it and try again.';
          refreshSheet();
        });
      return;
    }
    if (act === 'psq-open') {
      var o = v.split('|'); // sk|id: do this one question now, then go back to where she was
      if (st.go[o[0]] && st.go[o[0]].set !== 'pick') (st.goBack || (st.goBack = {}))[o[0]] = st.go[o[0]];
      st.go[o[0]] = { list: [o[1]], i: 0, d: today(), set: 'pick', label: 'Chosen from the contents' };
      ui.psqFb = null;
      save();
      openSheet('psle:' + o[0]);
      return;
    }
    if (act === 'psq-rd') {
      ui.psqRdShut = !ui.psqRdShut;
      refreshSheet();
      return;
    }
    if (act === 'psq-exwhen') {
      st.exWhen = v;
      save();
      refreshSheet();
      return;
    }
    if (act === 'psq-focus') {
      var p = v.split(':'); // sk:by:id or sk: (clear)
      if (p[1]) st.focus[p[0]] = { by: p[1], v: p[2] };
      else delete st.focus[p[0]];
      delete st.go[p[0]];
      save();
      toast(p[1] ? 'Her next PSLE ' + PS.subjects[p[0]].name + ' practice will be on this.' : 'Back to the papers in order.');
      refreshSheet();
      return;
    }
    if (act === 'psq-mm') {
      var q = v.split('|'); // id|marks
      var r = st.q[q[0]] || (st.q[q[0]] = { a: [], tr: 0, d: today(), ts: Date.now() });
      r.mm = +q[1];
      var nt = document.getElementById('psqmn-' + q[0].replace(/[^\w-]/g, ''));
      if (nt && nt.value.trim()) r.mn = nt.value.trim();
      save();
      refreshSheet();
      return;
    }
    if (act === 'psq-key') {
      ui.psqKey = ui.psqKey === v ? null : v;
      refreshSheet();
      return;
    }
    var sk = psqSk();
    if (!sk) return;
    var C = psqCur(sk);
    if (!C) return;
    var it = C.it,
      id = it.id,
      rec = st.q[id] || (st.q[id] = { a: [], tr: 0, d: today(), ts: Date.now() });
    if (act === 'psq-hpart') {
      ui.psqPart = { id: id, pi: +v };
      refreshSheet();
      return;
    }
    if (act === 'psq-help') {
      var HH = psqHelp(C.p.id, id);
      if (!HH || !HH[+v]) return;
      if (!rec.hp) rec.hp = {};
      rec.hp[+v] = Math.min((rec.hp[+v] || 0) + 1, HH[+v][1].length);
      ui.psqPart = { id: id, pi: +v };
      save();
      refreshSheet();
      return;
    }
    if (act === 'psq-pick') {
      rec.a = [v];
      ui.psqFb = null;
      refreshSheet();
      return;
    }
    if (act === 'psq-tfn') {
      var tv = v.split(':');
      rec.a[+tv[0]] = tv[1];
      if (!rec.tr) rec.d = today();
      ui.psqFb = null;
      refreshSheet();
      return;
    }
    if (act === 'psq-check') {
      if (!C.key) {
        toast('Still opening the answers. Try again in a moment.');
        return;
      }
      var got = psqRead(it, C.key);
      if (
        !got.length ||
        got.some(function (x) {
          return x === '' || x === undefined;
        })
      ) {
        toast('Answer every part first.');
        return;
      }
      rec.a = got;
      var res = psqCheck(it, C.key, got),
        unk = res.filter(function (x) {
          return x === null;
        }).length,
        nOk = res.filter(function (x) {
          return x === true;
        }).length,
        all = nOk + unk === res.length;
      if (it.k === 'syn' && !all) {
        // a rewritten sentence can be right in more than one way: Mum decides, it is not counted wrong
        rec.a = got;
        rec.tr = (rec.tr || 0) + 1;
        rec.sent = 1;
        rec.ts = Date.now();
        save();
        ui.psqFb = { id: id, good: true, msg: 'Kept. It is not the same as the school’s answer, but there can be more than one right way: Mum will check it.' };
        refreshSheet();
        return;
      }
      if (unk && all) rec.sent = 1;
      rec.tr = (rec.tr || 0) + 1;
      rec.ts = Date.now();
      if (rec.tr === 1) rec.fm = Math.round((it.m * nOk) / Math.max(1, res.length - unk) * 2) / 2; // first try counts
      if (all) {
        rec.ok = true;
        ui.psqFb = { id: id, good: true, msg: unk ? '✓ Right, as far as the school’s answers go. Mum will check the one the answer sheet leaves out.' : rec.tr === 1 ? '✓ Right!' : '✓ Right this time. Well done for looking again.' };
      } else if (rec.tr === 1) {
        ui.psqFb = { id: id, good: false, msg: res.length > 1 ? 'Look again: ' + (res.length - nOk) + ' of these ' + (res.length - nOk === 1 ? 'is' : 'are') + ' not right yet.' : 'Look again.' };
      } else if (rec.tr === 2) {
        rec.hi = 1;
        var H2 = psqHelp(C.p.id, id);
        if (H2) {
          // open her next help step: the part she was on, else the first part that still has a step
          var pi = ui.psqPart && ui.psqPart.id === id ? ui.psqPart.pi : -1;
          if (!rec.hp) rec.hp = {};
          if (H2.length === res.length) {
            // help parts match the answer parts: go to the first part that is still wrong and has a step left
            for (var wi = 0; wi < res.length; wi++)
              if (res[wi] === false && (rec.hp[wi] || 0) < H2[wi][1].length) {
                pi = wi;
                break;
              }
          }
          if (pi < 0 || (rec.hp[pi] || 0) >= H2[pi][1].length)
            for (pi = 0; pi < H2.length && (rec.hp[pi] || 0) >= H2[pi][1].length; pi++);
          if (pi < H2.length) {
            rec.hp[pi] = (rec.hp[pi] || 0) + 1;
            ui.psqPart = { id: id, pi: pi };
            ui.psqFb = { id: id, good: false, msg: 'Not yet. A help step has opened below' + (H2.length > 1 ? ' (' + H2[pi][0] + ')' : '') + ': read it, then try once more.' };
          } else ui.psqFb = { id: id, good: false, msg: 'Not yet. Read your help steps below again, then try once more.' };
        } else ui.psqFb = { id: id, good: false, msg: 'Not yet. Here is one step that helps:', hint: psqHint(it, sk) };
      } else {
        rec.ok = false;
        ui.psqFb = { id: id, good: false, msg: 'Kept for Mum to look at with you. Go on to the next one.' };
      }
      if (it.k === 'long' && all) rec.ok = true;
      save();
      refreshSheet();
      return;
    }
    if (act === 'psq-send') {
      rec.a = psqRead(it, C.key);
      rec.sent = 1;
      rec.tr = (rec.tr || 0) + 1;
      rec.ts = Date.now();
      save();
      ui.psqFb = { id: id, good: true, msg: 'Kept. Mum will mark it.' };
      refreshSheet();
      return;
    }
    if (act === 'psq-next') {
      ui.psqFb = null;
      if (rec.ok !== true && !rec.sent && rec.tr && rec.tr < 3 && psqAuto(it, C.key)) rec.ok = false;
      C.g.i++;
      if (C.g.i >= C.g.list.length) {
        if (C.g.set === 'paper') psqAdvance(sk);
        delete st.go[sk];
        if (C.g.set === 'pick') {
          if (st.goBack && st.goBack[sk]) st.go[sk] = st.goBack[sk];
          if (st.goBack) delete st.goBack[sk];
          save();
          openSheet('psqlist:' + sk);
          return;
        }
        psTick('psle:' + sk);
        save();
        toast('Done for this time. Well done!');
        refreshSheet();
        render();
        return;
      }
      save();
      refreshSheet(true);
    }
  }
  // what she is typing is kept while the page redraws (a picture arriving redraws it)
  document.addEventListener('input', function (e) {
    var el = e.target,
      m = el && el.id ? /^psq-t(\d+)$/.exec(el.id) : null;
    if (!m) return;
    var sk = psqSk(),
      C = sk ? psqCur(sk) : null;
    if (!C) return;
    ui.psqDraft = ui.psqDraft || {};
    (ui.psqDraft[C.it.id] = ui.psqDraft[C.it.id] || {})[+m[1]] = el.value;
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.classList || !el.classList.contains('psq-phin') || !el.files || !el.files[0]) return;
    var id = el.getAttribute('data-v'),
      st = psqState(),
      rec = st.q[id] || (st.q[id] = { a: [], tr: 0, d: today(), ts: Date.now() });
    shrinkPhoto(el.files[0]).then(function (b) {
      var k = 'psq_' + id;
      rec.ph = { t: Date.now() };
      vput(k, b).then(function () {
        blobQueue(k, ['psle', 'q', id, 'ph']);
        WKPH[k] = URL.createObjectURL(b);
        save();
        refreshSheet();
      });
    });
  });
  // ----- guides -----
  function psgLine(l) {
    var s = PSG.src[l.s] || { k: 'own', t: '' };
    return '<li style="display:block;margin:3px 0">' + (s.k === 'moe' ? '✅ ' : '💡 ') + esc(l.t) + ' <span class="small muted">(' + esc(s.k === 'own' ? 'our suggestion' : s.t.split(',')[0]) + ')</span></li>';
  }
  function psgGuide(g) {
    var h = '<div class="card"><h3 style="margin:0 0 4px">' + esc(g.name) + '</h3>' + (g.what ? '<p style="margin:0 0 6px">' + esc(g.what) + '</p>' : '');
    if (g.when) h += '<div class="kicker">When to use it</div><ul style="margin:2px 0 6px;padding-left:18px;list-style:none">' + g.when.map(psgLine).join('') + '</ul>';
    if (g.steps) h += '<div class="kicker">Steps</div><ol style="margin:2px 0 6px;padding-left:4px;list-style:none">' + g.steps.map(psgLine).join('') + '</ol>';
    if (g.traps && g.traps.length) h += '<div class="kicker">Watch out</div><ul style="margin:2px 0 6px;padding-left:4px;list-style:none">' + g.traps.map(psgLine).join('') + '</ul>';
    if (g.marks) h += '<p class="small" style="margin:4px 0 0"><b>How it is marked:</b> ' + esc(g.marks) + '</p>';
    return h + '</div>';
  }
  function psgSources(lines) {
    var used = {};
    lines.forEach(function (l) {
      used[l.s] = 1;
    });
    return (
      '<details class="card"><summary style="cursor:pointer;font-weight:800">Where these come from</summary><p class="small">✅ = checked against SEAB, an MOE syllabus, or an MOE school’s own PSLE briefing for parents. 💡 = a tip from an exam-prep site, or our own suggestion. All written in our own words.</p><ul class="small">' +
      Object.keys(used)
        .map(function (k) {
          var s = PSG.src[k];
          if (!s || s.k === 'own') return '';
          return '<li>' + (s.k === 'moe' ? '✅ ' : '💡 ') + (s.u ? '<a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.t) + '</a>' : esc(s.t)) + '</li>';
        })
        .join('') +
      '</ul></details>'
    );
  }
  function psgAllLines(gs) {
    var out = [];
    gs.forEach(function (g) {
      ['steps', 'traps', 'when'].forEach(function (f) {
        (g[f] || []).forEach(function (l) {
          out.push(l);
        });
      });
    });
    return out;
  }
  function psgSheet(arg) {
    var p = String(arg || '').split(':'),
      sk = p[0],
      id = p[1],
      gs = PSG[sk] || [],
      S1 = PS.subjects[sk] || { name: '' };
    var body = '';
    if (id) {
      var g = null;
      gs.forEach(function (x) {
        if (x.id === id) g = x;
      });
      if (g) {
        body = psgGuide(g) + psgSources(psgAllLines([g]));
        return { title: 'How to answer · ' + esc(g.name), who: 'together', body: body };
      }
      var tl = sk === 'sci' && PSG.sciTopics ? PSG.sciTopics[id] : null;
      if (tl) {
        var tn = psqTopicName(sk, id);
        body = '<div class="card"><p style="margin:2px 0 4px;font-weight:700">' + esc(tn) + '</p><ul style="margin:0;padding-left:4px;list-style:none">' + tl.map(psgLine).join('') + '</ul></div>' + psgSources(tl);
        body += '<div class="btns"><button class="btn ghost small" data-act="sheet" data-v="psg:' + sk + '">📘 All the ' + esc(S1.name) + ' guides</button></div>';
        return { title: 'What to know · ' + esc(tn), who: 'together', body: body };
      }
    }
    body += '<p class="small muted" style="margin:0 0 8px">How to answer each kind of PSLE ' + esc(S1.name) + ' question, and what to know for each topic. ✅ checked against MOE or SEAB documents; 💡 a suggestion.</p>';
    body += gs.map(psgGuide).join('');
    var lines = psgAllLines(gs);
    if (sk === 'sci' && PSG.sciTopics) {
      body += '<h3 style="margin:14px 4px 6px">Topics: what to be able to say</h3>';
      (PS.topics || []).forEach(function (t) {
        var L = PSG.sciTopics[t.id];
        if (!L) return;
        lines = lines.concat(L);
        body += '<div class="card"><div class="kicker">' + esc(t.lv) + '</div><p style="margin:2px 0 4px;font-weight:700">' + esc(t.t) + '</p><ul style="margin:0;padding-left:4px;list-style:none">' + L.map(psgLine).join('') + '</ul></div>';
      });
    }
    if (sk === 'math' && PSG.mathTopics)
      body +=
        '<div class="card"><div class="kicker">MOE topics (2021 syllabus)</div><ul class="small" style="margin:4px 0 0;padding-left:18px">' +
        PSG.mathTopics
          .map(function (t) {
            return '<li>' + esc(t.lv + ' · ' + t.t) + '</li>';
          })
          .join('') +
        '</ul></div>';
    body += psgSources(lines);
    return { title: 'PSLE ' + esc(S1.name) + ' guides', who: 'together', body: body };
  }
  // ----- for Mum: how it is going, what to mark, practise this -----
  // ----- explanations (in the locked file with the answers: ex[id] = { t: [lines], by: 'claude' | 'key' }) -----
  function psqExOk(rec) {
    var w = psqState().exWhen || 'done';
    if (!rec || w === 'mum') return false;
    if (rec.ok === true || rec.mm !== undefined) return true;
    return w === 'done' && (rec.tr >= 3 || rec.sent || rec.ok === false);
  }
  function psqExHTML(pid, id) {
    var P = PSQ.papers[pid],
      e = P && P.ex ? P.ex[id] : null;
    if (!e) return '';
    return (
      '<div style="margin-top:10px;padding:10px;border-radius:12px;background:#f4f7fb"><b>💬 Why</b>' +
      e.t
        .map(function (l) {
          return '<p style="margin:4px 0 0">' + esc(l) + '</p>';
        })
        .join('') +
      '<p class="small muted" style="margin:6px 0 0">' +
      (e.by === 'key' ? 'From the school’s answer key.' : 'Explained by Claude: the answer is the school’s own; the working and words are Claude’s. Mum may want to check it.') +
      (e.s && e.s.length
        ? ' Sources: ' +
          e.s
            .map(function (k) {
              if (k === 'key') return 'the school’s answer key for this paper';
              var x = PSG.src[k];
              return x ? (x.u ? '<a href="' + esc(x.u) + '" target="_blank" rel="noopener">' + esc(x.t) + '</a>' : esc(x.t)) : esc(k);
            })
            .join('; ') +
          '.'
        : '') +
      '</p></div>'
    );
  }
  // ----- contents: every question of every paper, by paper or by topic, with how it went -----
  function psqStatus(it, r) {
    var s = psqStatus0(it, r),
      n = psqHelpN(r);
    if (n) s[1] += ' · ' + n + ' help step' + (n === 1 ? '' : 's');
    return s;
  }
  function psqStatus0(it, r) {
    if (!r || (!r.tr && !r.sent && r.mm === undefined)) return ['○', 'not tried', '#888'];
    if (r.mm !== undefined) return ['✎', 'Mum marked: ' + r.mm + '/' + it.m, r.mm === it.m ? '#1a7f37' : '#a15c00'];
    if (r.ok === true && r.tr === 1) return ['✓', 'right first time', '#1a7f37'];
    if (r.ok === true) return ['✓', 'right after ' + r.tr + ' tries', '#5a8f2a'];
    if (r.sent || ((it.k === 'long' || it.k === 'draw' || it.k === 'open') && r.tr)) return ['⏳', 'waiting for Mum to mark', '#2b6cb0'];
    if (r.ok === false || r.tr >= 3) return ['✗', 'not right yet', '#c0392b'];
    return ['…', 'started', '#a15c00'];
  }
  function psqListSheet(sk, by) {
    var S1 = PS.subjects[sk],
      st = psqState(),
      P = PSB.papers.filter(function (p) {
        return p.subj === sk;
      });
    by = by === 'topic' ? 'topic' : 'paper';
    var tot = { n: 0, tried: 0, first: 0, marks: 0, of: 0 };
    function row(p, it) {
      var r = st.q[it.id],
        s = psqStatus(it, r);
      return (
        '<li><span><b>' +
        (it.pl && it.pl.length > 1 ? 'Q' + it.pl[0] + '–' + it.pl[it.pl.length - 1] : 'Q' + it.n) +
        '</b> · ' +
        esc(by === 'topic' ? (PS.names[p.sc] || p.sc) + ' ' + p.y : psqTopicName(sk, it.t)) +
        ' · ' +
        it.m +
        ' mark' +
        (it.m === 1 ? '' : 's') +
        '<br><span class="small" style="color:' +
        s[2] +
        ';font-weight:700">' +
        s[0] +
        ' ' +
        esc(s[1]) +
        '</span></span><button class="btn ghost small" data-act="psq-open" data-v="' +
        sk +
        '|' +
        esc(it.id) +
        '">' +
        (s[1] === 'not tried' ? 'Try it' : 'Open') +
        '</button></li>'
      );
    }
    P.forEach(function (p) {
      p.items.forEach(function (it) {
        var r = st.q[it.id];
        tot.n++;
        if (r && (r.tr || r.sent)) tot.tried++;
        if (r && r.ok === true && r.tr === 1) tot.first++;
      });
    });
    var body =
      '<div class="card"><p style="margin:0"><b>' +
      tot.tried +
      ' of ' +
      tot.n +
      '</b> questions tried · <b>' +
      tot.first +
      '</b> right first time.</p><p class="small muted" style="margin:6px 0 0">○ not tried · ✓ right · ✗ not right yet · ⏳ waiting for Mum · ✎ Mum marked. Tap a question to do it now; afterwards you come back here.</p><div class="btns" style="margin-top:8px">' +
      [['paper', 'By paper'], ['topic', 'By topic']]
        .map(function (o) {
          return '<button class="btn small' + (by === o[0] ? '' : ' ghost') + '" data-act="sheet" data-v="psqlist:' + sk + ':' + o[0] + '">' + o[1] + '</button>';
        })
        .join('') +
      '</div></div>';
    if (by === 'paper')
      P.forEach(function (p) {
        body += '<div class="card"><h3 style="margin:0 0 4px">' + esc((PS.names[p.sc] || p.sc) + ' · ' + p.lvl.toUpperCase() + (p.x === 'prelim' ? ' prelim ' : ' end-of-year ') + p.y) + '</h3>';
        p.secs.forEach(function (sec) {
          var its = p.items.filter(function (it) {
            return it.sec === sec.id;
          });
          if (!its.length) return;
          body += '<div class="kicker" style="margin-top:8px">' + esc(sec.label) + '</div><ul class="list">' + its.map(function (it) { return row(p, it); }).join('') + '</ul>';
        });
        body += '</div>';
      });
    else {
      var groups = {},
        order = [];
      P.forEach(function (p) {
        p.items.forEach(function (it) {
          if (!groups[it.t]) {
            groups[it.t] = [];
            order.push(it.t);
          }
          groups[it.t].push([p, it]);
        });
      });
      order.sort(function (a, b) {
        return psqTopicName(sk, a).localeCompare(psqTopicName(sk, b));
      });
      order.forEach(function (t) {
        var g = groups[t],
          right = g.filter(function (x) {
            var r = st.q[x[1].id];
            return r && r.ok === true;
          }).length;
        body +=
          '<details class="card"><summary style="cursor:pointer;font-weight:800">' +
          esc(psqTopicName(sk, t)) +
          ' <span class="small muted">· ' +
          g.length +
          ' question' +
          (g.length === 1 ? '' : 's') +
          ', ' +
          right +
          ' right</span></summary><ul class="list">' +
          g
            .map(function (x) {
              return row(x[0], x[1]);
            })
            .join('') +
          '</ul><div class="btns"><button class="btn ghost small" data-act="sheet" data-v="psg:' +
          sk +
          ':' +
          esc(t) +
          '">📘 Guide for this topic</button></div></details>';
      });
    }
    return { title: 'PSLE contents · ' + esc(S1.name), who: 'emma', body: body };
  }
  function psqStats(sk) {
    var st = psqState(),
      by = { t: {}, k: {} },
      mark = [];
    PSB.papers
      .filter(function (p) {
        return p.subj === sk;
      })
      .forEach(function (p) {
        p.items.forEach(function (it) {
          var r = st.q[it.id];
          if (!r || !r.tr) return;
          var mine = r.mm !== undefined ? r.mm : r.fm !== undefined ? r.fm : null;
          if ((it.k === 'long' || it.k === 'draw' || it.k === 'open' || r.sent) && r.mm === undefined) mark.push({ p: p, it: it, r: r });
          [['t', it.t], ['k', it.g || it.k]].forEach(function (kv) {
            var o = by[kv[0]][kv[1]] || (by[kv[0]][kv[1]] = { n: 0, ok: 0, got: 0, of: 0 });
            o.n++;
            if (r.tr === 1 && r.ok === true) o.ok++;
            if (mine !== null) {
              o.got += mine;
              o.of += it.m;
            }
          });
        });
      });
    return { by: by, mark: mark };
  }
  function psqMumCard() {
    if (!PSB.papers.length) return '';
    var h = '<div class="card"><h3>PSLE questions: how it is going</h3><p class="small muted" style="margin:0 0 8px">Right first time, by topic and by kind of question. The weakest come first. “Practise this” makes her next go in that subject a set of up to 8 real questions on it, from any of the papers.</p>';
    PS.order.forEach(function (sk) {
      if (!psqPapers(sk).length && !PSB.papers.some(function (p) { return p.subj === sk; })) return;
      var s = psqStats(sk),
        f = psqState().focus[sk];
      var rows = [];
      ['t', 'k'].forEach(function (by) {
        Object.keys(s.by[by]).forEach(function (id) {
          var o = s.by[by][id];
          rows.push({ by: by, id: id, o: o, pc: o.n ? o.ok / o.n : 0 });
        });
      });
      rows.sort(function (a, b) {
        return a.pc - b.pc || b.o.n - a.o.n;
      });
      h +=
        '<details style="margin:6px 0"><summary style="cursor:pointer;font-weight:800">' +
        esc(PS.subjects[sk].name) +
        (s.mark.length ? ' · ' + s.mark.length + ' to mark' : '') +
        (f ? ' · practising ' + esc(psqTopicName(sk, f.v)) : '') +
        '</summary>' +
        (s.mark.length ? '<div class="btns" style="margin:6px 0"><button class="btn small" data-act="psq-markopen" data-v="' + sk + '">Mark her answers (' + s.mark.length + ')</button></div>' : '') +
        (f ? '<div class="btns" style="margin:6px 0"><button class="btn ghost small" data-act="psq-focus" data-v="' + sk + ':">Stop “practise this”: back to the papers</button></div>' : '') +
        (rows.length
          ? '<ul class="list">' +
            rows
              .map(function (r) {
                return (
                  '<li><span>' +
                  (r.by === 'k' ? '<i>' : '') +
                  esc(psqTopicName(sk, r.id)) +
                  (r.by === 'k' ? '</i>' : '') +
                  ' · ' +
                  r.o.ok +
                  '/' +
                  r.o.n +
                  ' right first time' +
                  (r.o.of ? ' · ' + r.o.got + '/' + r.o.of + ' marks' : '') +
                  '</span><button class="btn ghost small" data-act="psq-focus" data-v="' +
                  sk +
                  ':' +
                  r.by +
                  ':' +
                  esc(r.id) +
                  '">Practise this</button></li>'
                );
              })
              .join('') +
            '</ul><p class="small muted">Topics in plain type, kinds of question in <i>italics</i>.</p>'
          : '<p class="small muted">Nothing done yet.</p>') +
        '<div class="btns"><button class="btn ghost small" data-act="sheet" data-v="psqlist:' +
        sk +
        '">📋 Contents: every question</button><button class="btn ghost small" data-act="sheet" data-v="psg:' +
        sk +
        '">📘 The guides</button></div></details>';
    });
    var ew = psqState().exWhen || 'done';
    h +=
      '<p class="small" style="margin:10px 0 4px"><b>Explanations</b> (why the answer is right) show to her:</p><div class="btns">' +
      [['right', 'once she has it right, or you have marked it'], ['done', 'when she has finished it, right or not'], ['mum', 'only here, when you mark']]
        .map(function (o) {
          return '<button class="btn small' + (ew === o[0] ? '' : ' ghost') + '" data-act="psq-exwhen" data-v="' + o[0] + '">' + o[1] + '</button>';
        })
        .join('') +
      '</div>';
    return h + '</div>';
  }
  function psqMarkSheet(sk) {
    var s = psqStats(sk),
      body = '';
    if (!PSQ.key) {
      psqNeed();
      if (!psqCode()) return { title: 'Mark her answers', who: 'together', body: psqCodeCard() };
    }
    if (!s.mark.length) body = '<p class="empty">Nothing to mark.</p>';
    s.mark.slice(0, 10).forEach(function (x) {
      var it = x.it,
        r = x.r,
        P = PSQ.papers[x.p.id];
      psqNeed(x.p.id, [it.img].concat(P && ui.psqKey === it.id ? (P.kp[it.id] || []).map(function (n) { return x.p.id + '-k' + n; }) : []));
      var key = P ? P.a[it.id] : null,
        sid = it.id.replace(/[^\w-]/g, '');
      body +=
        '<div class="card"><div class="kicker">' +
        esc((PS.names[x.p.sc] || x.p.sc) + ' ' + x.p.y + ' · question ' + it.n + ' · ' + it.m + ' marks · ' + fmtDate(r.d)) +
        '</div>' +
        (PSQ.img[it.img] ? '<img src="' + PSQ.img[it.img] + '" style="width:100%;height:auto;background:#fff">' : '') +
        (r.a && r.a.join('') ? '<p><b>Her answer:</b> ' + esc(r.a.join(' · ')) + '</p>' : '') +
        (r.ph ? wkPhoto({ key: 'psq_' + it.id, ent: r.ph }) : '<p class="small muted">No photo of her working.</p>') +
        (key && key.a && key.a.length ? '<p><b>The paper’s answer:</b> ' + esc(key.a.join(' · ')) + '</p>' : '') +
        psqExHTML(x.p.id, it.id) +
        '<div class="btns"><button class="btn ghost small" data-act="psq-key" data-v="' +
        esc(it.id) +
        '">' +
        (ui.psqKey === it.id ? 'Hide' : 'Show') +
        ' the school’s worked answer</button></div>' +
        (ui.psqKey === it.id && P
          ? (P.kp[it.id] || [])
              .map(function (n) {
                var f = x.p.id + '-k' + n;
                return PSQ.img[f] ? '<img src="' + PSQ.img[f] + '" style="width:100%;height:auto;background:#fff;margin-top:6px">' : '<p class="muted">Opening …</p>';
              })
              .join('')
          : '') +
        '<input id="psqmn-' +
        sid +
        '" type="text" placeholder="A short note for her (optional)" style="width:100%;margin-top:8px;font:inherit;padding:8px;border-radius:10px;border:1px solid #ccc">' +
        '<div class="btns" style="margin-top:6px"><span class="small">Marks:</span>' +
        Array.apply(null, Array(it.m + 1))
          .map(function (_, m) {
            return '<button class="btn small ghost" data-act="psq-mm" data-v="' + esc(it.id) + '|' + m + '">' + m + '</button>';
          })
          .join('') +
        '</div></div>';
    });
    return { title: 'Mark her answers · ' + esc(PS.subjects[sk].name), who: 'together', body: body };
  }
  function toggleTick(id) {
    var d = cur();
    if (!d) return;
    var a = dList(d.w, id);
    var k = a.lastIndexOf(d.n);
    if (k >= 0) removeAt(id, k);
    else addToday(id);
  }

  function choose(pickId, listKey, liId) {
    var d = cur();
    var item = allDaily(listKey).filter(function (i) {
      return i.id === pickId;
    })[0];
    var chosen = d.picks[pickId] || (d.picks[pickId] = []);
    var wd = weekDone(d.w);
    var k = chosen.indexOf(liId);
    if (k >= 0) {
      chosen.splice(k, 1);
      if (wd[liId] === d.n) delete wd[liId];
      delete S.narrWritten[d.w + ':' + liId];
    } else {
      if (chosen.length >= item.n) {
        var drop = chosen.shift();
        if (wd[drop] === d.n) delete wd[drop];
        delete S.narrWritten[d.w + ':' + drop];
      }
      chosen.push(liId);
      wd[liId] = d.n;
    }
    save();
  }

  app.addEventListener('click', handle);
  document.addEventListener('click', function (e) {
    if (e.target.closest('.scrim') || e.target.closest('.vpop')) handle(e);
  });
  // With pinyin hidden, tapping a character shows its pinyin.
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('.nopy .py');
    if (c) c.classList.toggle('show');
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.getAttribute && el.getAttribute('data-calf')) {
      var cf = el.getAttribute('data-calf').split('|'),
        cc = calObj(),
        obj = cc[cf[0]][cf[1]];
      if (obj) {
        obj[cf[2]] = el.value.trim();
        if (cf[0] === 'off' && cf[2] === 's' && (!obj.e || obj.e < obj.s)) obj.e = obj.s;
        save();
        setTimeout(function () {
          refreshSheet();
          render();
        }, 0);
      }
      return;
    }
    if (el.id === 'zwphoto' && el.files && el.files[0]) {
      ui.zwKind = el.getAttribute('data-kind');
      shrinkPhoto(el.files[0]).then(function (b) {
        ui.zwPhotoBlob = b;
        if (ui.zwPhotoUrl) URL.revokeObjectURL(ui.zwPhotoUrl);
        ui.zwPhotoUrl = URL.createObjectURL(b);
        refreshSheet();
      });
      return;
    }
    if (el.id === 'ubfile' && el.files && el.files[0]) {
      ubImport(el.files[0]);
      el.value = '';
    }
    if (el.matches && el.matches('[data-act="bookpage"]')) {
      var pgn = parseInt(el.value, 10);
      S.ptr['page_' + el.getAttribute('data-k')] = { p: pgn > 0 ? pgn : 0 };
      save();
      refreshSheet();
      render();
      return;
    }
    if (el.id === 'cwphoto' && el.files && el.files[0]) {
      var nt0 = document.getElementById('cwnote');
      if (nt0 && ui.cwDraft) ui.cwDraft.note = nt0.value;
      shrinkPhoto(el.files[0]).then(function (b) {
        ui.cwPhotoBlob = b;
        if (ui.cwPhotoUrl) URL.revokeObjectURL(ui.cwPhotoUrl);
        ui.cwPhotoUrl = URL.createObjectURL(b);
        refreshSheet();
      });
      return;
    }
    if (el.matches('[data-act="scmplan"]')) {
      var pk2 = el.getAttribute('data-k');
      ui.scmPlan[pk2] = el.value;
      refreshSheet();
    }
    if (el.matches('[data-act="scmpack"]')) {
      ui.scmPack = el.value;
      refreshSheet();
    }
    if (el.matches('[data-act="scmq"]')) {
      ui.scmQ = el.value;
      refreshSheet();
    }
    if (el.matches('[data-act="svcidea"]')) {
      var sv2 = (S.service = S.service || {});
      (sv2[el.getAttribute('data-v')] = sv2[el.getAttribute('data-v')] || {}).idea = el.value;
      if (!sv2[el.getAttribute('data-v')].stage && el.value) sv2[el.getAttribute('data-v')].stage = 1;
      save();
      refreshSheet();
    }
    if (el.matches('[data-act="posset"]')) {
      setPtr(el.getAttribute('data-k'), +el.value);
      toast('Updated');
      render();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && ui.sheet) closeSheet();
  });

  function confirmReplace(w) {
    if (ui.scmRep === w) {
      ui.scmRep = null;
      return true;
    }
    ui.scmRep = w;
    toast('There is already a card there. Tap Put it in again to replace it.');
    return false;
  }

  window.SDapp = {
    S: function () {
      return S;
    },
    save: function () {
      save();
    },
    refresh: function (top) {
      refreshSheet(top);
    },
    esc: esc,
    today: today,
    toast: function (m) {
      toast(m);
    },
    tick: function (id) {
      var d = cur();
      if (id && d && !doneToday(id)) addToday(id);
      else save();
    },
    // for the Beauty & Truth placement check (btp.js)
    mnoteHTML: function (key, showAdd) { return mnoteHTML(key, showAdd); },
    mumSeen: function () { ui.mumAt = Date.now(); },
    askPin: function (who, then) {
      askPin(who, 'check', then);
    },
    hasPin: function (who) {
      return hasPin(who);
    },
    openSheet: function (v) {
      openSheet(v);
    },
    shrinkPhoto: function (f) {
      return shrinkPhoto(f);
    },
    putFile: function (k, blob, path) {
      return vput(k, blob).then(function () {
        blobQueue(k, path);
      });
    },
    getFile: function (k, ent) {
      return blobLocal(k, ent);
    }
  };
  function handle(e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act'),
      v = el.getAttribute('data-v');
    if (act === 'scrim') {
      if (e.target === el) closeSheet();
      return;
    }
    if (el.tagName === 'SELECT' || el.tagName === 'FORM' || el.tagName === 'INPUT') return;
    if (act.indexOf('sq-') === 0) {
      sqAct(act, v, el);
      return;
    }
    if (act.indexOf('bm-') === 0) {
      bmAct(act);
      return;
    }
    if (act.indexOf('rd-') === 0) {
      rdAct(act, v, el);
      return;
    }
    if (act.indexOf('mt-') === 0) {
      mtAct(act, v, el);
      return;
    }
    if (act.indexOf('wk-') === 0) {
      wkAct(act, v, el);
      return;
    }
    if (act.indexOf('ex-') === 0) {
      exAct(act, v, el);
      return;
    }
    if (act.indexOf('ps-') === 0) {
      psAct(act, v, el);
      return;
    }
    if (act === 'psq-markopen') {
      if (hasPin('mum'))
        askPin('mum', 'check', function () {
          openSheet('psqmark:' + v);
        });
      else openSheet('psqmark:' + v);
      return;
    }
    if (act.indexOf('psq-') === 0) {
      psqAct(act, v, el);
      return;
    }
    if (act.indexOf('bk-') === 0) {
      bkAct(act, v);
      return;
    }
    if (act.indexOf('tb-') === 0) {
      if (window.SDTBL) window.SDTBL.act(act, v, el);
      return;
    }
    if (act.indexOf('bp-') === 0 || act.indexOf('su-') === 0) {
      if (window.SDBTP) window.SDBTP.act(act, v, el);
      return;
    }
    if (act.indexOf('bt-') === 0) {
      if (window.SDBTM) window.SDBTM.act(act, v, el);
      return;
    }
    if (act.indexOf('ld-') === 0) {
      ldAct(act, v);
      return;
    }
    if (act.indexOf('gap-') === 0) {
      gapAct(act, v);
      return;
    }
    if (act.indexOf('nm-') === 0 || act.indexOf('nq-') === 0) {
      nmAct(act, v, el);
      return;
    }
    if (act.indexOf('zi-') === 0) {
      ziAct(act, v, el);
      return;
    }
    if (/^cal[a-z]+$/.test(act)) {
      calAct(act, v);
      return;
    }
    if (/^link(add|play|del)$/.test(act)) {
      linkAct(act, v);
      return;
    }
    if (/^(cw|dc)[a-z]+$/.test(act)) {
      cwAct(act, v, el, ui.sheetArg && ui.sheetArg.tick);
      return;
    }
    switch (act) {
      case 'mn-edit':
        if (mumFresh() || !hasPin('mum')) { ui.mumAt = Date.now(); ui.mnEdit = v; refreshSheet(); break; }
        (function (sh, sa, k) { askPin('mum', 'check', function () { ui.mumAt = Date.now(); ui.mnEdit = k; openSheet(sh, sa); }); })(ui.sheet, ui.sheetArg, v);
        break;
      case 'mn-save':
        var mnT = document.getElementById('mn-text');
        mnRec()[v] = ((mnT && mnT.value) || '').trim();
        ui.mnEdit = null; save(); refreshSheet(); toast(mnRec()[v] ? 'Note saved' : 'Note removed');
        break;
      case 'mn-del': mnRec()[v] = ''; ui.mnEdit = null; save(); refreshSheet(); toast('Note removed'); break;
      case 'mn-cancel': ui.mnEdit = null; refreshSheet(); break;
      case 'solfa-vid': ui.solfaVid = { from: Math.min(S.ptr.solfa ? S.ptr.solfa.i : 0, C.solfa.lessons.length), k: +v }; refreshSheet(true); break;
      case 'solfa-restart': solfaRead(); delete vposRec()[v]; solfaV.dirty = false; save(); refreshSheet(); break;
      case 'setprofile':
        (function () {
          var go = function () {
            S.profile = v;
            ui.tab = null;
            save();
            if (ui.sheet) closeSheet();
            else render();
          };
          var need = pinFor(v);
          if (hasPin(need) && S.profile !== v) askPin(need, 'check', go);
          else go();
        })();
        break;
      case 'pinkey':
        pinKey(v);
        break;
      case 'pinset':
        askPin(v, 'set', function () {
          openSheet('settings');
        });
        break;
      case 'pinrm':
        if (S.pins) delete S.pins[v];
        save();
        toast(PIN_WHO[v] + '’s PIN removed');
        refreshSheet();
        break;
      case 'syncin':
      case 'syncnew':
        (function () {
          var e1 = document.getElementById('sync-email'),
            p1 = document.getElementById('sync-pass');
          if (!window.SDsync) return;
          var m = document.getElementById('sync-msg');
          if (m) m.textContent = 'Connecting…';
          window.SDsync[act === 'syncin' ? 'signIn' : 'signUp'](
            ((e1 && e1.value) || '').trim(),
            p1 ? p1.value : ''
          ).then(
            function () {
              refreshSheet();
              render();
            },
            function (err) {
              if (m) m.textContent = err;
            }
          );
        })();
        break;
      case 'syncout':
        if (window.SDsync)
          window.SDsync.signOut().then(function () {
            refreshSheet();
          });
        break;
      case 'tab':
        ui.tab = v;
        ui.weekView = null;
        stopTimer();
        render();
        window.scrollTo(0, 0);
        break;
      case 'startday':
        startDay();
        break;
      case 'startweek':
        S.forceNewWeek = true;
        startDay();
        break;
      case 'sunread': var SR = S.sunread || (S.sunread = { next: 1, days: {} }); SR.days = SR.days || {}; SR.days[today()] = SR.next; SR.next++; save(); render(); toast('Chapter ' + SR.days[today()] + ' read'); break;
      case 'sunundo': var SU = S.sunread; if (SU && SU.days && SU.days[today()]) { SU.next = SU.days[today()]; delete SU.days[today()]; save(); render(); } break;
      case 'sunnext': var SN = S.sunread || (S.sunread = { next: 1, days: {} }); SN.next = Math.max(1, (SN.next || 1) + (+v)); save(); render(); break;
      case 'keepday':
        S.keepDay = today();
        save();
        render();
        break;
      case 'tick':
        if (!cur()) {
          toast('Start a school day first');
          return;
        }
        toggleTick(v);
        render();
        if (el.getAttribute('data-stay')) refreshSheet();
        break;
      case 'timer':
        startTimer(el.getAttribute('data-id'), +el.getAttribute('data-mins'));
        break;
      case 'sheet':
        if (v === 'settings' && hasPin('mum')) {
          askPin('mum', 'check', function () {
            openSheet('settings');
          });
          break;
        }
        openSheet(v, { tick: el.getAttribute('data-tick'), label: el.getAttribute('data-label') });
        break;
      case 'pick':
        if (!cur()) {
          toast('Start a school day first');
          return;
        }
        openSheet('pick', { pick: v, list: el.getAttribute('data-list') });
        break;
      case 'choose':
        choose(el.getAttribute('data-p'), el.getAttribute('data-list'), v);
        refreshSheet();
        render();
        break;
      case 'written':
        var d = cur();
        var k = d.w + ':' + v;
        if (S.narrWritten[k]) delete S.narrWritten[k];
        else S.narrWritten[k] = true;
        save();
        refreshSheet();
        render();
        break;
      case 'close':
        closeSheet();
        break;
      case 'back':
        navBack();
        break;
      case 'say-all':
        sayAll();
        break;
      case 'say-word':
        sayWord(v);
        break;
      case 'say-try':
        sayTry(v === 'zh');
        break;
      case 'ptr':
        var key = el.getAttribute('data-k');
        var p = S.ptr[key] || { i: 0 };
        // "Learned it · next poem" and "Lesson done · next" tick the one she has just done in its list
        if ((key === 'chinese' || key === 'solfa') && el.getAttribute('data-d') === '1') {
          var pl = (S.ptr[key] = p).log || (p.log = {});
          var pn = ptrLen(key) || 1,
            pi = key === 'solfa' ? p.i || 0 : (((p.i || 0) % pn) + pn) % pn;
          if (!pl[pi]) pl[pi] = today();
        }
        setPtr(key, (p.i || 0) + +el.getAttribute('data-d'), ptrLen(key));
        refreshSheet(1);
        render();
        break;
      case 'setptr':
        var sk = el.getAttribute('data-k');
        if (ui.poemUpto === sk) {
          var sp = S.ptr[sk] || (S.ptr[sk] = { i: 0 });
          if (!sp.log) sp.log = {};
          for (var si = 0; si <= +v; si++) if (!sp.log[si]) sp.log[si] = 'earlier';
          ui.poemUpto = null;
          setPtr(sk, +v + 1, ptrLen(sk));
          toast('Poems 1–' + (+v + 1) + ' marked as read');
        } else setPtr(sk, +v, ptrLen(sk));
        refreshSheet(1);
        render();
        break;
      case 'poemlist':
        var lk2 = el.getAttribute('data-k');
        ui.poemListOpen = ui.poemListOpen === lk2 ? null : lk2;
        break;
      case 'poemsupto':
        var uk = el.getAttribute('data-k');
        ui.poemUpto = ui.poemUpto === uk ? null : uk;
        refreshSheet();
        break;
      case 'togglezhen':
        S.ptr.chineseEn = S.ptr.chineseEn === false;
        save();
        refreshSheet();
        break;
      case 'zoompic':
        el.parentNode.classList.toggle('big');
        break;
      case 'pichide':
        ui.picHide = v === '' ? null : +v;
        refreshSheet();
        break;
      case 'picmore':
        ui.picMore = v === '' ? null : +v;
        refreshSheet();
        break;
      case 'audpick':
        apicker.setAttribute('data-for', v);
        apicker.click();
        break;
      case 'recgo':
        recToggle(v);
        break;
      case 'narrsave':
        (function () {
          var ta = document.getElementById('narrtxt'),
            t = ta ? ta.value.trim() : '';
          if (!t) {
            toast('Nothing written yet');
            return;
          }
          var all = S.narrT || (S.narrT = {}),
            T = all[v] || (all[v] = {});
          var ne = (T[String(Date.now())] = { d: today(), t: t });
          if (curKid()) ne.w = curKid(); // whose narration it is, for the report
          ui.narrDraft = null;
          save();
          toast('Written narration saved');
          refreshSheet();
        })();
        break;
      case 'narrdel':
        var nd = v.split('|');
        if (ui.narrDel !== nd[1]) {
          ui.narrDel = nd[1];
          refreshSheet();
          break;
        }
        ui.narrDel = null;
        if (S.narrT && S.narrT[nd[0]]) delete S.narrT[nd[0]][nd[1]];
        save();
        refreshSheet();
        break;
      case 'recall':
        ui.recOpen = ui.recOpen === v ? null : v;
        refreshSheet();
        break;
      case 'recdel':
        var rp = v.split('|');
        if (recDel !== rp[1]) {
          recDel = rp[1];
          refreshSheet();
          break;
        }
        recDel = null;
        recRemove(rp[0], rp[1]);
        refreshSheet();
        break;
      case 'auddel':
        vdel(v);
        if (aurls[v]) {
          URL.revokeObjectURL(aurls[v]);
          delete aurls[v];
        }
        refreshSheet();
        break;
      case 'wordsedit':
        ui.wordsEdit = v || null;
        refreshSheet();
        break;
      case 'wordssave':
        var ta = document.getElementById('mywords');
        (S.lyrics = S.lyrics || {})[v] = ta ? ta.value.trim() : '';
        save();
        ui.wordsEdit = null;
        toast('Words saved');
        refreshSheet();
        break;
      case 'bibletrack':
        ui.bibleTrack = v;
        refreshSheet();
        break;
      case 'biblelang':
        ui.bibleLang = v;
        refreshSheet();
        break;
      case 'bmkv':
        bmkSet('v', v);
        applyBmk(document.querySelector('.sheet-body'));
        break;
      case 'vref':
        showVerses(v);
        break;
      case 'pyset':
        (function () {
          var a = v.split(':');
          S.pyPref = S.pyPref || {};
          S.pyPref[a[0]] = a.length > 1 ? a[1] === '1' : !pyOn(a[0]);
          save();
          if (a[0] === 'ins') render();
          refreshSheet();
        })();
        break;
      case 'newshint':
        (function () {
          S.newsH = S.newsH || {};
          var H = newsH(v);
          S.newsH[v] = { h: H.h + 1, a: recList(v).length, t: 0, d: isoDay() };
          save();
          refreshSheet();
        })();
        break;
      case 'newstry':
        (function () {
          S.newsH = S.newsH || {};
          var H = newsH(v);
          H.t = 1;
          S.newsH[v] = H;
          save();
          refreshSheet();
        })();
        break;
      case 'newsdone':
        (function () {
          var p = v.split('|'),
            R = newsRead(p[0]);
          if (R[p[1]]) delete R[p[1]];
          else R[p[1]] = isoDay();
          save();
          refreshSheet();
          render();
        })();
        break;
      case 'newswk':
        (function () {
          var p = v.split('|');
          ui.newsWk = ui.newsWk || {};
          ui.newsWk[p[0]] = +p[1];
          refreshSheet();
        })();
        break;
      case 'vpoplang':
        showVerses(document.getElementById('vpop').getAttribute('data-v'), v);
        break;
      case 'vpopclose':
        hideVerses();
        break;
      case 'vpopbg':
        if (e.target === el) hideVerses();
        break;
      case 'lookopen':
        ui.lookOpen = ui.lookOpen === v ? null : v;
        break;
      case 'bmks':
        bmkSet('s', +v);
        applyBmk(document.querySelector('.sheet-body'));
        break;
      case 'bmkgo':
        applyBmk(document.querySelector('.sheet-body'), true);
        break;
      case 'bmkclear':
        delete S.ptr[bmkKey()];
        save();
        applyBmk(document.querySelector('.sheet-body'));
        break;
      case 'biblestep':
        delete S.ptr['bmk_' + v];
        var bk = 'bible_' + v;
        var bp = S.ptr[bk] || { i: 0 };
        if (el.getAttribute('data-d') === '1') {
          var blg = ((S.ptr[bk] = bp).log = bp.log || {});
          if (!blg[bp.i || 0]) blg[bp.i || 0] = today();
        }
        setPtr(bk, bp.i + +el.getAttribute('data-d'), ptrLen(bk));
        refreshSheet(1);
        render();
        break;
      case 'reciteopen':
        ui.reciteOpen = ui.reciteOpen || {};
        ui.reciteOpen[v] = !ui.reciteOpen[v];
        refreshSheet();
        break;
      case 'recitepractise':
        var st = S.recite[v] || (S.recite[v] = {});
        st.count = (st.count || 0) + 1;
        save();
        toast('Practised ✓');
        refreshSheet();
        render();
        break;
      case 'reciteknown':
        var st2 = S.recite[v] || (S.recite[v] = {});
        st2.known = !st2.known;
        save();
        refreshSheet();
        render();
        break;
      case 'setsong':
        S.songCur[el.getAttribute('data-k')] = v;
        (S.songCurM = S.songCurM || {})[el.getAttribute('data-k')] = today().slice(0, 7);
        save();
        refreshSheet();
        render();
        break;
      case 'drawadd':
        ui.drawAdd = { who: el.getAttribute('data-who'), g: el.getAttribute('data-g') };
        ui.drawPhoto = null;
        ui.drawView = null;
        refreshSheet();
        var sb0 = document.querySelector('.sheet-body');
        if (sb0) sb0.scrollTop = 0;
        break;
      case 'drawcancel':
        ui.drawAdd = null;
        ui.drawPhoto = null;
        refreshSheet();
        break;
      case 'drawphoto':
        var n0 = document.getElementById('draw-note'),
          g0 = document.getElementById('draw-goal');
        if (ui.drawAdd) {
          ui.drawAdd.note = n0 ? n0.value : '';
          ui.drawAdd.g = g0 ? g0.value : ui.drawAdd.g;
        }
        ppicker.click();
        break;
      case 'drawsave':
        var A = ui.drawAdd;
        if (!A) break;
        var dd = cur();
        var gEl = document.getElementById('draw-goal'),
          nEl = document.getElementById('draw-note');
        var entry = { g: gEl ? gEl.value : A.g, n: dd ? dd.n : 0, t: Date.now(), note: nEl ? nEl.value.trim() : '' };
        var finish = function () {
          (S.drawing[A.who] = S.drawing[A.who] || []).push(entry);
          save();
          ui.drawAdd = null;
          ui.drawPhoto = null;
          toast('Drawing saved');
          refreshSheet();
        };
        if (ui.drawPhoto) {
          var pb = ui.drawPhoto.blob;
          vput('art_' + entry.t, pb)
            .then(function () {
              entry.photo = true;
              artUrls['art_' + entry.t] = URL.createObjectURL(pb);
              artShare(entry.t);
              finish();
            })
            .catch(function () {
              toast('The photo could not be kept, saved without it');
              finish();
            });
        } else finish();
        break;
      case 'drawview':
        ui.drawView = v ? { who: el.getAttribute('data-who') || (ui.drawView && ui.drawView.who), t: +v } : null;
        ui.drawDel = null;
        refreshSheet();
        break;
      case 'drawdel':
        var who = el.getAttribute('data-who');
        var t = +el.getAttribute('data-t');
        if (ui.drawDel !== t) {
          ui.drawDel = t;
          refreshSheet();
          break;
        }
        S.drawing[who] = (S.drawing[who] || []).filter(function (x) {
          return x.t !== t;
        });
        vdel('art_' + t);
        save();
        ui.drawDel = null;
        ui.drawView = null;
        toast('Removed');
        refreshSheet();
        break;
      case 'craftgo':
        var ck = el.getAttribute('data-k');
        var CL = craftData(ck);
        ui.craftView = { key: ck, i: Math.max(0, Math.min(CL.lessons.length - 1, +v)) };
        refreshSheet(1);
        break;
      case 'picadd':
        ui.picFor = { k: el.getAttribute('data-k'), who: el.getAttribute('data-who') };
        ppicker.click();
        break;
      case 'picview':
        ui.picView = v ? { k: el.getAttribute('data-k'), t: +v } : null;
        ui.picDel = null;
        refreshSheet();
        break;
      case 'picdel':
        if (ui.picDel !== +v) {
          ui.picDel = +v;
          refreshSheet();
          break;
        }
        (function () {
          var pk = el.getAttribute('data-k');
          var m = S.craftPics || {};
          m[pk] = (m[pk] || []).filter(function (x) {
            return x.t !== +v;
          });
          ui.picView = null;
          ui.picDel = null;
          save();
          toast('Photo removed');
          refreshSheet();
        })();
        break;
      case 'crafthere':
        (S.craft = S.craft || {})[el.getAttribute('data-k')] = +v;
        ui.craftView = null;
        save();
        refreshSheet(1);
        break;
      case 'craftdone':
        var ck2 = el.getAttribute('data-k');
        var CL2 = craftData(ck2);
        var cp = (S.craft = S.craft || {});
        var ci = cp[ck2] == null ? CL2.start || 0 : cp[ck2];
        var clg = (S.ptr['craft_' + ck2] = S.ptr['craft_' + ck2] || { i: 0 });
        (clg.log = clg.log || {})[ci] = today();
        cp[ck2] = Math.min(CL2.lessons.length - 1, ci + 1);
        ui.craftView = null;
        save();
        toast(ci + 1 >= CL2.lessons.length ? 'That was the last lesson!' : 'Well done! Next lesson is ready');
        refreshSheet(1);
        break;
      case 'brushtrack':
        (S.craftTrack = S.craftTrack || {}).brush = v;
        ui.craftView = null;
        save();
        refreshSheet(1);
        break;
      case 'crafttrack':
        (S.craftTrack = S.craftTrack || {}).sloyd = v;
        ui.craftView = null;
        save();
        refreshSheet();
        break;
      case 'needlewho':
        ui.needleWho = v;
        ui.craftView = null;
        refreshSheet();
        break;
      case 'svcstage':
        var sv = (S.service = S.service || {});
        var se = sv[v] || (sv[v] = {});
        se.stage = ((se.stage || 0) + 1) % 4;
        save();
        refreshSheet();
        break;
      case 'scmview':
        ui.scmView = v;
        ui.scmPlan = null;
        refreshSheet(1);
        break;
      case 'scmknow':
        ui.scmPlan = null;
        ui.scmMoving = true;
        refreshSheet();
        break;
      case 'scmcancel':
        ui.scmPlan = null;
        ui.scmMoving = false;
        refreshSheet();
        break;
      case 'scmmove':
        (function () {
          var B = scmBox(),
            p = ui.scmPlan,
            day = isoDay();
          if (!p) return;
          B.undo = JSON.parse(
            JSON.stringify({ slots: B.slots, nums: B.nums, nextNum: B.nextNum, queue: B.queue || [], day: day })
          );
          var D = B.slots.daily,
            OE = B.slots[p.oe],
            W = B.slots[p.wd];
          if (W && W.cards.length) {
            (B.nums[p.num] = B.nums[p.num] || []).push({ cards: W.cards, since: day });
          }
          B.slots[p.wd] = OE && OE.cards.length ? { cards: OE.cards, since: day } : null;
          B.slots[p.oe] = D && D.cards.length ? { cards: D.cards, since: day } : null;
          B.slots.daily = p.next
            ? {
                cards: (C.scm.bank || [])
                  .filter(function (c) {
                    var n = scmCard(p.next);
                    return c.id === p.next || (n && n.of > 1 && c.ref === n.ref && !whereIs(c.id));
                  })
                  .sort(function (a, b2) {
                    return a.part - b2.part;
                  })
                  .map(function (c) {
                    return c.id;
                  }),
                since: day
              }
            : null;
          if (p.next) {
            var all = B.slots.daily.cards;
            B.queue = (B.queue || []).filter(function (x) {
              return all.indexOf(x) < 0;
            });
          }
          if (W && W.cards.length && p.num === String(B.nextNum)) B.nextNum = B.nextNum >= 31 ? 1 : B.nextNum + 1;
          (B.log = B.log || []).push({ day: day, plan: p });
          ui.scmPlan = null;
          ui.scmMoving = false;
          save();
          toast('Cards moved along');
          refreshSheet(1);
        })();
        break;
      case 'scmdel':
        if (ui.scmDel !== v + ':' + el.getAttribute('data-k')) {
          ui.scmDel = v + ':' + el.getAttribute('data-k');
          refreshSheet();
          break;
        }
        (function () {
          var B = scmBox(),
            gone;
          if (v.indexOf('n') === 0 && v !== 'odd') {
            var arr = B.nums[v.slice(1)] || [];
            gone = arr.splice(+el.getAttribute('data-k'), 1)[0];
          } else {
            gone = B.slots[v];
            B.slots[v] = null;
          }
          if (gone) {
            (B.trash = B.trash || []).unshift({ where: v, entry: gone, out: isoDay() });
            B.trash = B.trash.slice(0, 10);
          }
          ui.scmDel = null;
          save();
          toast('Taken out. You can put it back from The box.');
          refreshSheet();
        })();
        break;
      case 'scmback':
        (function () {
          var B = scmBox(),
            t = (B.trash || [])[+v];
          if (!t) return;
          if (t.where.indexOf('n') === 0 && t.where !== 'odd')
            (B.nums[t.where.slice(1)] = B.nums[t.where.slice(1)] || []).push(t.entry);
          else {
            if (B.slots[t.where] && B.slots[t.where].cards.length) {
              toast(slotLabel(t.where) + ' already has a card. Take it out first.');
              return;
            }
            B.slots[t.where] = t.entry;
          }
          B.trash.splice(+v, 1);
          save();
          toast('Put back');
          refreshSheet();
        })();
        break;
      case 'scmrestore':
        (function () {
          var B = scmBox(),
            ST = C.scm.start,
            e;
          if (v.indexOf('n') === 0 && v !== 'odd') {
            (ST.nums[v.slice(1)] || []).forEach(function (x) {
              if (
                x.cards.some(function (id) {
                  return !whereIs(id);
                })
              )
                (B.nums[v.slice(1)] = B.nums[v.slice(1)] || []).push(JSON.parse(JSON.stringify(x)));
            });
          } else {
            e = ST.slots[v];
            if (B.slots[v] && B.slots[v].cards.length) {
              toast(slotLabel(v) + ' already has a card. Take it out first, or put this one in elsewhere.');
              return;
            }
            B.slots[v] = JSON.parse(JSON.stringify(e));
          }
          save();
          toast('Put back');
          refreshSheet();
        })();
        break;
      case 'scmundo':
        (function () {
          var B = scmBox();
          if (!B.undo) return;
          var u = B.undo;
          B.slots = u.slots;
          B.nums = u.nums;
          B.nextNum = u.nextNum;
          B.queue = u.queue;
          B.undo = null;
          save();
          toast('Last move undone');
          refreshSheet();
        })();
        break;
      case 'scmadd':
        (function () {
          var B = scmBox();
          var id = document.getElementById('scm-add-card').value,
            w = document.getElementById('scm-add-where').value;
          if (!id) return;
          var ids = [id];
          var c = scmCard(id);
          if (c && c.of > 1)
            ids = (C.scm.bank || [])
              .filter(function (x) {
                return x.ref === c.ref && (x.id === id || !whereIs(x.id));
              })
              .sort(function (a, b2) {
                return a.part - b2.part;
              })
              .map(function (x) {
                return x.id;
              });
          var e = { cards: ids, since: isoDay() };
          if (w.indexOf('n') === 0 && w !== 'odd') (B.nums[w.slice(1)] = B.nums[w.slice(1)] || []).push(e);
          else {
            if (B.slots[w] && B.slots[w].cards.length && !confirmReplace(w)) return;
            B.slots[w] = e;
          }
          save();
          toast('Put in ' + (w.indexOf('n') === 0 && w !== 'odd' ? 'behind ' + w.slice(1) : slotLabel(w)));
          refreshSheet();
        })();
        break;
      case 'scmqueue':
        (function () {
          var B = scmBox();
          B.queue = B.queue || [];
          if (B.queue.indexOf(v) < 0) B.queue.push(v);
          save();
          toast('Added to the verses waiting to learn');
          refreshSheet();
        })();
        break;
      case 'showverse':
        ui.showVerse[v] = !ui.showVerse[v];
        refreshSheet();
        break;
      case 'saidverse':
        var dk = isoDay();
        var m = S.said[dk] || (S.said[dk] = {});
        if (m[v]) delete m[v];
        else m[v] = true;
        save();
        refreshSheet();
        render();
        break;
      case 'toloop':
        var ls = document.getElementById('loop-' + v);
        if (ls) ls.scrollIntoView({ behavior: 'smooth', block: 'start' });
        break;
      case 'box':
        if (!cur()) {
          toast('Start a school day first');
          return;
        }
        var ba = dList(cur().w, v);
        var bk = +el.getAttribute('data-k');
        if (ba[bk]) removeAt(v, bk);
        else addToday(v);
        render();
        break;
      case 'addday':
        if (!cur()) {
          toast('Start a school day first');
          return;
        }
        addToday(v);
        render();
        break;
      case 'dtog':
        (function () {
          var p = v.split(':'),
            w = +p[0],
            n = +p[1],
            id = p.slice(2).join(':'),
            a = wkd(w)[id] || (wkd(w)[id] = []),
            k = a.indexOf(n);
          if (k >= 0) a.splice(k, 1);
          else if (a.length >= 5) {
            toast('Already 5 this week');
            return;
          } else a.push(n);
          save();
          refreshSheet();
          render();
        })();
        break;
      case 'ltog':
        (function () {
          var p = v.split(':'),
            w = +p[0],
            n = +p[1],
            id = p.slice(2).join(':'),
            wd = weekDone(w);
          if (wd[id] === n) {
            delete wd[id];
            delete S.narrWritten[w + ':' + id];
          } else wd[id] = n;
          save();
          refreshSheet();
          render();
        })();
        break;
      case 'esvsave':
      case 'esvsoon':
      case 'esvclear':
        esvAct(act);
        break;
      case 'ltquiet':
        ltQuiet(v);
        break;
      case 'tday':
        (function () {
          var d = cur();
          if (!d) {
            toast('Start a school day first');
            return;
          }
          var a = dList(d.w, v),
            k = a.lastIndexOf(d.n);
          if (k >= 0) removeAt(v, k);
          else addToday(v);
          render();
          if (ui.sheet) refreshSheet();
        })();
        break;
      case 'txgo':
        if (ui.tx) {
          ui.tx.i = +v;
          save();
          refreshSheet();
          if (ui.tx.i < ui.tx.q.length) txSay(ui.tx.i);
        }
        break;
      case 'txsay':
        if (ui.tx) txSay(ui.tx.i);
        break;
      case 'zwtab':
        ui.zwTab = v;
        ui.zwSee = null;
        refreshSheet(true);
        break;
      case 'zwsee':
        ui.zwSee = v ? +v : null;
        ui.zwTab = 'now';
        refreshSheet(true);
        break;
      case 'zwdone':
        (function () {
          var a = v.split('|'),
            z = zwState();
          z.done[+a[0]] = today();
          ui.zwSee = null;
          save();
          toast('第' + a[0] + '课做完了！');
          // also tick 作文 on today's list
          if (a[1]) {
            var bt = document.createElement('button');
            bt.setAttribute('data-act', 'loopdone');
            bt.setAttribute('data-v', a[1]);
            app.appendChild(bt);
            bt.click();
            bt.remove();
          }
          refreshSheet(true);
        })();
        break;
      case 'zwsave':
        (function () {
          var z = zwState(),
            k = String(Date.now()),
            e = { d: today(), kind: v };
          if (v === 'zcomp') e.n = ui.zwSee || zwNext();
          z.log[k] = e;
          var bl = ui.zwPhotoBlob;
          ui.zwPhotoBlob = null;
          if (ui.zwPhotoUrl) {
            URL.revokeObjectURL(ui.zwPhotoUrl);
            ui.zwPhotoUrl = null;
          }
          if (bl) {
            e.ph = { t: Date.now() };
            vput('cwph_zw_' + k, bl).then(function () {
              blobQueue('cwph_zw_' + k, ['zw', 'emma', 'log', k, 'ph']);
              save();
              refreshSheet();
            });
          }
          save();
          toast('照片存好了 · Photo saved');
          refreshSheet();
        })();
        break;
      case 'ztxmode':
        ui.ztxMode = v;
        ui.cwZi = null;
        refreshSheet(true);
        break;
      case 'zdctab':
        ui.zdcTab = v || null;
        refreshSheet(true);
        break;
      case 'zdczi':
        (function () {
          var t = el && el.textContent;
          ui.cwZi = ui.cwZi === t ? null : t;
          refreshSheet();
        })();
        break;
      case 'zdcgo':
        if (ui.zdc) {
          ui.zdc.step = +v;
          ui.zdc.i = 0;
          ui.cwZi = null;
          hzStop();
          refreshSheet(true);
          if (+v === 1) zdcSay();
        }
        break;
      case 'zdcnext':
        if (ui.zdc) {
          ui.zdc.i++;
          refreshSheet();
          zdcSay();
        }
        break;
      case 'zdcsay':
        zdcSay();
        break;
      case 'zdcwrong':
        if (ui.zdc) {
          ui.zdc.wrong[v] = !ui.zdc.wrong[v];
          refreshSheet();
        }
        break;
      case 'zdcfirst':
        (function () {
          var z = dcState(true),
            k = bankList(z.b)[0];
          if (cwOK(z.b[v])) z.b[v].o = (k ? (k.o != null ? k.o : k.a) : Date.now()) - 1;
          ui.zdc = null;
          save();
          refreshSheet();
        })();
        break;
      case 'zdcrm':
        if (ui.cwRm !== v) {
          ui.cwRm = v;
          refreshSheet();
          break;
        }
        ui.cwRm = null;
        (function () {
          var z = dcState(true);
          delete z.b[v];
          ui.zdc = null;
          save();
          refreshSheet();
        })();
        break;
      case 'zdcsave':
        (function () {
          var z = dcState(true),
            P = bankList(z.b)[0],
            st = ui.zdc;
          if (!P || !st) return;
          var wrong = Object.keys(st.wrong)
            .filter(function (k) {
              return st.wrong[k];
            })
            .map(function (k) {
              return P.t.charAt(+k);
            });
          ZW = 'emma';
          var zz = ziState();
          wrong.forEach(function (c) {
            if (zz.w[c]) ziGrade(zz.w, c, false);
            else if (zz.r[c]) ziGrade(zz.r, c, false);
          });
          z.log[String(Date.now())] = {
            id: P.id,
            d: today(),
            wrong: wrong.join(''),
            n: P.t.replace(/[^\u3400-\u9fff]/g, '').length
          };
          if (v === 'done') z.b[P.id].done = Date.now();
          ui.zdc = null;
          save();
          toast(v === 'done' ? '存好了。真棒！' : '存好了，明天再来。');
          refreshSheet(true);
        })();
        break;
      case 'txwrong':
        (function () {
          var R = ui.tx;
          if (!R) return;
          ZW = 'emma';
          var z = ziState(),
            x = R.q[+v];
          R.wrong[v] = !R.wrong[v];
          if (R.wrong[v]) ziGrade(z.w, x.c, false);
          save();
          refreshSheet();
        })();
        break;
      case 'gramtap':
        (function () {
          var p = v.split('|'),
            st = ui.gram[p[0]];
          if (!st) return;
          if (st.sel[p[1]]) delete st.sel[p[1]];
          else st.sel[p[1]] = 1;
          if (st.res !== 'show') st.res = '';
          refreshSheet();
        })();
        break;
      case 'gramcheck':
        (function () {
          var st = ui.gram[v];
          if (!st) return;
          var q = v.split(':'),
            G = window.GRAMMAR,
            L = G.lessons.filter(function (x) {
              return x.n === q[0];
            })[0],
            T = gramToks(L.ex[+q[1]].s[+q[2]]);
          var ok = T.every(function (t, k) {
            return !!st.sel[k] === !!t.a;
          });
          st.res = ok ? 'ok' : 'no';
          refreshSheet();
        })();
        break;
      case 'gramshow':
        if (ui.gram[v]) {
          ui.gram[v].res = 'show';
          refreshSheet();
        }
        break;
      case 'grampick':
        (function () {
          var p = v.split('|');
          var st = ui.gram[p[0]];
          if (st) {
            st.res = p[1];
            refreshSheet();
          }
        })();
        break;
      case 'gramhide':
        ui.gramHide = !ui.gramHide;
        refreshSheet();
        break;
      case 'gramgo':
        ui.gramView = +v;
        ui.gramHide = false;
        refreshSheet(1);
        break;
      case 'gramdone':
        (function () {
          var G = window.GRAMMAR,
            g = gramState(),
            k = +v,
            L = G.lessons[k],
            d = cur();
          if (g.done[L.n]) {
            delete g.done[L.n];
          } else {
            g.done[L.n] = today();
            if (k >= g.i) g.i = Math.min(G.lessons.length - 1, k + 1);
            ui.gramView = null;
            if (d) {
              var wd = weekDone(d.w);
              C.loops.L_eeng &&
                C.loops.L_eeng.items.forEach(function (li) {
                  if (li.open === 'lang:egram' && !wd[li.id]) wd[li.id] = d.n;
                });
            }
            toast('Lesson ' + L.n + ' done');
          }
          save();
          refreshSheet(1);
          render();
        })();
        break;
      case 'eostart':
        ui.eoEnd = Date.now() + 300000;
        eoClock();
        refreshSheet();
        break;
      case 'eogo':
        ui.eoView = +v;
        ui.eoEnd = null;
        refreshSheet(1);
        break;
      case 'eodone':
        (function () {
          var O = window.ORAL_EN,
            st = eoState(),
            k = +v,
            id = 'eo' + (k + 1),
            d = cur();
          if (st.done[id]) delete st.done[id];
          else {
            st.done[id] = today();
            if (k >= st.i % O.sets.length) st.i = k + 1;
            ui.eoView = null;
            ui.eoEnd = null;
            if (d) {
              var wd = weekDone(d.w);
              Object.keys(C.loops).forEach(function (lk) {
                C.loops[lk].items.forEach(function (li) {
                  if (li.open === 'eoral:emma' && !wd[li.id]) wd[li.id] = d.n;
                });
              });
            }
            toast('English oral done');
          }
          save();
          refreshSheet(1);
          render();
        })();
        break;
      case 'orstart':
        ui.orEnd = Date.now() + 600000;
        oralClock();
        refreshSheet();
        break;
      case 'orgo':
        ui.orView = +v;
        ui.orEnd = null;
        refreshSheet(1);
        break;
      case 'ordone':
        (function () {
          var O = window.ORAL,
            st = oralState(),
            k = +v,
            c = O.clips[k],
            d = cur();
          if (st.done[c.v]) delete st.done[c.v];
          else {
            st.done[c.v] = today();
            if (k >= st.i % O.clips.length) st.i = k + 1;
            ui.orView = null;
            ui.orEnd = null;
            if (d) {
              var wd = weekDone(d.w);
              Object.keys(C.loops).forEach(function (lk) {
                C.loops[lk].items.forEach(function (li) {
                  if (li.open === 'oral:emma' && !wd[li.id]) wd[li.id] = d.n;
                });
              });
            }
            toast('口试练习 done');
          }
          save();
          refreshSheet(1);
          render();
        })();
        break;
      case 'lisplay':
        (function () {
          var D = window.LISTEN,
            st = S.listen || (S.listen = { i: 0, done: {} }),
            i = ui.liView != null ? ui.liView : st.i % D.items.length,
            r = (ui.li = ui.li || {})[i] || (ui.li[i] = { plays: 0, ans: {} });
          if (r.plays >= 2) return;
          r.plays++;
          ziTTS(D.items[i].x.replace(/\n/g, '。'));
          refreshSheet();
        })();
        break;
      case 'lisans':
        (function () {
          var D = window.LISTEN,
            st = S.listen || (S.listen = { i: 0, done: {} }),
            i = ui.liView != null ? ui.liView : st.i % D.items.length,
            p = v.split('|'),
            r = (ui.li = ui.li || {})[i] || (ui.li[i] = { plays: 0, ans: {} });
          r.ans[+p[0]] = +p[1];
          refreshSheet();
        })();
        break;
      case 'lisgo':
        ui.liView = +v;
        refreshSheet(1);
        break;
      case 'lisdone':
        (function () {
          var D = window.LISTEN,
            st = S.listen || (S.listen = { i: 0, done: {} }),
            k = +v,
            d = cur();
          if (st.done[k]) delete st.done[k];
          else {
            st.done[k] = today();
            if (k >= st.i % D.items.length) st.i = k + 1;
            ui.liView = null;
            if (d) {
              var wd = weekDone(d.w);
              Object.keys(C.loops).forEach(function (lk) {
                C.loops[lk].items.forEach(function (li) {
                  if (li.open === 'listen:emma' && !wd[li.id]) wd[li.id] = d.n;
                });
              });
            }
            toast('听力 done');
          }
          save();
          refreshSheet(1);
          render();
        })();
        break;
      case 'ubmark':
        (function () {
          var p = v.split('|'),
            id = (ui.sheet || '').split(':')[1],
            b = ubState().books[id];
          if (!b) return;
          b.mark = { c: +p[0], p: +p[1] };
          ui.ubScroll = null;
          save();
          toast('📍 Place marked');
          refreshSheet();
        })();
        break;
      case 'ubch':
        ui.ubCh = +v;
        refreshSheet(1);
        break;
      case 'ubdone':
        (function () {
          var p = v.split('|'),
            b = ubState().books[p[0]],
            c = +p[1],
            B = UBC[p[0]];
          if (!b || !B) return;
          b.read = b.read || {};
          b.read[c] = today();
          if (c + 1 < B.chapters.length) {
            b.mark = { c: c + 1, p: 0 };
            ui.ubCh = c + 1;
          }
          ubTick(b.item);
          save();
          render();
          refreshSheet(1);
          toast('Chapter done');
        })();
        break;
      case 'ubdel':
        (function () {
          var u = ubState(),
            b = u.books[v];
          if (!b || !confirm('Remove “' + b.t + '” from the app? Her place in it is lost.')) return;
          delete u.books[v];
          delete UBC[v];
          vdel(ubKey(v));
          if (window.SDsync && SDsync.signedIn && SDsync.signedIn()) SDsync.blobDel(ubKey(v), b.n || 1);
          save();
          ubApply();
          refreshSheet();
          render();
        })();
        break;
      case 'lqans':
      case 'lqsub':
      case 'lqagain':
      case 'lqlast':
      case 'lqkey':
        lqAct(act, v);
        break;
      case 'litab':
        ui.liTab = v;
        refreshSheet(1);
        break;
      case 'lrgo':
        ui.lrView = +v;
        refreshSheet(1);
        break;
      case 'lrdone':
        (function () {
          var st = S.listen || (S.listen = { i: 0, done: {} }),
            d = cur();
          st.real = st.real || {};
          if (st.real[v]) delete st.real[v];
          else {
            st.real[v] = today();
            ui.lrView = null;
            if (d) {
              var wd = weekDone(d.w);
              Object.keys(C.loops).forEach(function (lk) {
                C.loops[lk].items.forEach(function (li) {
                  if (li.open === 'listen:emma' && !wd[li.id]) wd[li.id] = d.n;
                });
              });
            }
            toast('听力 done');
          }
          save();
          refreshSheet(1);
          render();
        })();
        break;
      case 'fullview':
        ui.full = !ui.full;
        render();
        window.scrollTo(0, 0);
        break;
      case 'loopdone':
        var cd2 = cur();
        if (!cd2) {
          toast('Start a school day first');
          return;
        }
        var wdd = weekDone(cd2.w);
        if (wdd[v]) {
          delete wdd[v];
          delete S.narrWritten[cd2.w + ':' + v];
        } else wdd[v] = cd2.n;
        save();
        render();
        if (ui.sheet && /^(reciteone|loop:|lang:|gap:)/.test(ui.sheet)) refreshSheet();
        break;
      case 'stayweek':
        S.stayWeek = true;
        startDay();
        break;
      case 'stretchstep':
        ui.stretchStep = (ui.stretchStep || 0) + +el.getAttribute('data-d');
        stopTimer();
        refreshSheet(1);
        break;
      case 'stretchgo':
        ui.stretchStep = +v;
        stopTimer();
        refreshSheet();
        break;
      case 'bookstep':
        (function () {
          var bk = el.getAttribute('data-k');
          var B = BK[bk];
          if (!B) return;
          setPtr('book_' + bk, bookIndex(bk) + +el.getAttribute('data-d'), B.items.length);
          refreshSheet(1);
          render();
        })();
        break;
      case 'bookgo':
        (function () {
          var bk = el.getAttribute('data-k');
          var B = BK[bk];
          if (!B) return;
          setPtr('book_' + bk, +v, B.items.length);
          refreshSheet(1);
          render();
        })();
        break;
      case 'bookdone':
        (function () {
          var bk = el.getAttribute('data-k');
          var B = BK[bk];
          if (!B) return;
          var i0 = bookIndex(bk);
          readMap(bk)[i0] = today(); // the date it was read (older ticks are 1)
          setPtr('book_' + bk, i0 + 1, B.items.length);
          refreshSheet(1);
          render();
        })();
        break;
      case 'booklist':
        var bl = el.getAttribute('data-k');
        ui.bookListOpen = ui.bookListOpen === bl ? null : bl;
        break;
      case 'bookupto':
        (function () {
          // Ticks this one and every one before it; leaves later ones as they are. The list stays open.
          var bk = el.getAttribute('data-k'),
            m = readMap(bk);
          for (var q = 0; q <= +v; q++) m[q] = 1;
          ui.bookListOpen = bk;
          save();
          refreshSheet();
          render();
          toast('Marked read up to ' + (+v + 1));
        })();
        break;
      case 'bookread':
        if (el.getAttribute('data-in') === 'list') ui.bookListOpen = el.getAttribute('data-k');
        (function () {
          var m = readMap(el.getAttribute('data-k'));
          if (m[v]) delete m[v];
          else m[v] = today();
          save();
          refreshSheet();
          render();
        })();
        break;
      case 'partread':
        (function () {
          var ss = selState(el.getAttribute('data-k'));
          ss.read[v] = 1;
          ss.cur = null;
          save();
          refreshSheet(1);
          render();
        })();
        break;
      case 'partunread':
        (function () {
          var ss = selState(el.getAttribute('data-k'));
          delete ss.read[v];
          ss.cur = v;
          save();
          refreshSheet();
          render();
        })();
        break;
      case 'partnext':
        (function () {
          var ss = selState(el.getAttribute('data-k'));
          ss.cur = null;
          save();
          refreshSheet(1);
          render();
        })();
        break;
      case 'partgo':
        (function () {
          var ss = selState(el.getAttribute('data-k'));
          ss.cur = v;
          save();
          refreshSheet(1);
        })();
        break;
      case 'seladd':
        (function () {
          (ui.selOpen = ui.selOpen || {})[el.getAttribute('data-k')] = true;
          var ss = selState(el.getAttribute('data-k'));
          if (ss.list.indexOf(+v) < 0) ss.list.push(+v);
          save();
          refreshSheet();
          render();
        })();
        break;
      case 'selrm':
        (function () {
          (ui.selOpen = ui.selOpen || {})[el.getAttribute('data-k')] = true;
          var ss = selState(el.getAttribute('data-k'));
          ss.list = ss.list.filter(function (x) {
            return x !== +v;
          });
          if (ss.cur && ss.cur.split(':')[0] === v) ss.cur = null;
          save();
          refreshSheet();
          render();
        })();
        break;
      case 'selreadall':
        (function () {
          (ui.selOpen = ui.selOpen || {})[el.getAttribute('data-k')] = true;
          var bk = el.getAttribute('data-k');
          var ss = selState(bk);
          var P = partsOf(bk, +v);
          var all = storyReadCount(bk, +v) === P.length;
          for (var q = 0; q < P.length; q++) {
            if (all) delete ss.read[v + ':' + q];
            else ss.read[v + ':' + q] = 1;
          }
          save();
          refreshSheet();
          render();
        })();
        break;
      case 'readstep':
        var rk = el.getAttribute('data-k');
        var ri = readingIndex(rk);
        if (el.getAttribute('data-d') === '1') {
          var rl = S.ptr['reading_' + rk].log || (S.ptr['reading_' + rk].log = {});
          if (!rl[ri]) rl[ri] = today();
        }
        S.ptr['reading_' + rk].i = Math.max(
          0,
          Math.min(C.readings[rk].contents.length - 1, ri + +el.getAttribute('data-d'))
        );
        save();
        refreshSheet(1);
        render();
        break;
      case 'vidpick':
        vpicker.setAttribute('data-for', v);
        vpicker.click();
        break;
      case 'viddel':
        vdel(v).then(function () {
          if (vurls[v]) URL.revokeObjectURL(vurls[v]);
          delete vurls[v];
          vhave[v] = false;
          refreshSheet();
        });
        break;
      case 'weeknav':
        ui.weekView = +v;
        render();
        break;
      case 'newweek':
        S.forceNewWeek = !S.forceNewWeek;
        save();
        refreshSheet();
        break;
      case 'undoday':
        if (el.getAttribute('data-confirm') !== '1') {
          el.setAttribute('data-confirm', '1');
          el.textContent = 'Tap again to remove Day ' + cur().n;
          var note = document.getElementById('undo-note');
          if (note) note.textContent = 'This deletes the ticks recorded on that day.';
          return;
        }
        var gone = S.days.pop();
        Object.keys(S.weeks[gone.w] || {}).forEach(function (id) {
          if (S.weeks[gone.w][id] === gone.n) delete S.weeks[gone.w][id];
        });
        save();
        toast('Day ' + gone.n + ' removed');
        refreshSheet();
        render();
        break;
      case 'backupcopy':
        var txt = JSON.stringify(S);
        var ta = document.getElementById('backup-text');
        var bn = document.getElementById('backup-note');
        var done = function () {
          if (bn) bn.textContent = 'Backup copied. Paste it into Notes to keep it safe.';
        };
        if (navigator.clipboard && navigator.clipboard.writeText)
          navigator.clipboard.writeText(txt).then(done, function () {
            ta.value = txt;
            ta.select();
            if (bn) bn.textContent = 'Select all of the text above and copy it.';
          });
        else {
          ta.value = txt;
          ta.select();
          if (bn) bn.textContent = 'Select all of the text above and copy it.';
        }
        break;
      case 'restore':
        var raw = (document.getElementById('backup-text').value || '').trim();
        var rn = document.getElementById('backup-note');
        try {
          var obj = JSON.parse(raw);
          if (!obj || !Array.isArray(obj.days)) throw 0;
          S = obj;
          Object.keys(defaults).forEach(function (k2) {
            if (S[k2] === undefined) S[k2] = defaults[k2];
          });
          save();
          toast('Backup restored');
          closeSheet();
        } catch (x) {
          if (rn) {
            rn.style.color = 'var(--warn)';
            rn.textContent = 'That text is not a backup from this app. Paste the whole backup and try again.';
          }
        }
        break;
    }
  }

  // Pictures that cannot load (offline before first view) show a short note instead.
  document.addEventListener(
    'error',
    function (e) {
      var img = e.target;
      if (!img || img.tagName !== 'IMG') return;
      var msg = img.getAttribute('data-fallback');
      if (!msg) {
        img.style.visibility = 'hidden';
        return;
      }
      var p = document.createElement('p');
      p.className = 'muted small';
      p.textContent = msg;
      img.replaceWith(p);
    },
    true
  );
  render();
})();
