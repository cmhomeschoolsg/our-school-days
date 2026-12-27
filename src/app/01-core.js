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

