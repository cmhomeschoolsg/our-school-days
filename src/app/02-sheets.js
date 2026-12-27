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
