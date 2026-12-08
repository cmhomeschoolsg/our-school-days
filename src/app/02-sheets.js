  // ---------- sheets ----------
  function openSheet(name, arg, rerender) {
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
      '"><div class="sheet-head"><h2>' +
      r.title +
      '</h2><div class="sheet-tools">' +
      (say ? sayHeadBtn() : '') +
      '<button class="iconbtn" data-act="close" aria-label="Close">✕</button></div></div><div class="sheet-body"' +
      (say ? ' data-say="1"' : '') +
      '>' +
      r.body +
      '</div></div>';
    document.body.appendChild(scrim);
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
    ui.bmkJump = !rerender && name === 'bible';
    fillRefs(body);
    if (ui.bmkJump)
      setTimeout(function () {
        applyBmk(body, true);
        ui.bmkJump = false;
      }, 600);
  }
  function closeSheet() {
    sayStop();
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
      case 'work':
        return workSheet();
      case 'report':
        return reportSheet();
      case 'exam':
        return examSheet(parts[1]);
      case 'psle':
        return psleSheet(parts[1]);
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
      case 'numq':
        return nqSheet(tickId, parts[1]);
      case 'zi':
        return ziSheet(tickId, parts[1]);
      case 'narr':
        return narrSheet(name.slice(5), arg && arg.label);
      case 'copy':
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
  // Every poem of the term, with the ones already read ticked, and a way to pick the place again.
  function poemListHTML(who, key) {
    var P = C.poets[who];
    var p = ptr(key);
    var len = P.poems.length;
    var ci = ((p.i % len) + len) % len;
    var log = p.log || {};
    var nRead = Object.keys(log).length;
    return (
      '<details class="card"' +
      (ui.poemUpto === key || ui.poemListOpen === key ? ' open' : '') +
      '><summary style="cursor:pointer;font-weight:800" data-act="poemlist" data-k="' +
      key +
      '">All ' +
      len +
      ' poems · ' +
      nRead +
      ' read</summary><p class="small muted" style="margin:6px 0 8px">Tap a poem to make it today\'s poem. Ticks show the poems read, with the date.</p><ul class="list">' +
      P.poems
        .map(function (q, k) {
          return (
            '<li class="' +
            (k === ci ? 'cur' : '') +
            '"><span>' +
            (log[k] ? '✓ ' : '') +
            '<b>' +
            (k + 1) +
            '. ' +
            esc(q.title) +
            '</b>' +
            (/^\d{4}-/.test(log[k] || '') ? ' <span class="small muted">' + esc(fmtDate(log[k])) + '</span>' : '') +
            '</span>' +
            (k === ci
              ? '<span class="small">Today</span>'
              : '<button class="btn ghost small" data-act="setptr" data-k="' +
                key +
                '" data-v="' +
                k +
                '">Read this</button>') +
            '</li>'
          );
        })
        .join('') +
      '</ul><div class="btns" style="margin-top:8px"><button class="btn ghost small" data-act="poemsupto" data-k="' +
      key +
      '">' +
      (ui.poemUpto === key ? 'Now tap the last poem you read' : 'Mark poems already read…') +
      '</button></div></details>'
    );
  }
  function poemSheet(which, tickId) {
    if (which === 'together') {
      return {
        title: 'Poetry together',
        who: 'together',
        body:
          '<p class="small muted" style="margin:0">One poem from each girl\'s poet. These are the same poems as on their own lists: a poem read here counts there too, and the other way round.</p>' +
          poemCard('emma', 'poem_emma', 'For Emma · ' + C.poets.emma.poet) +
          poemListHTML('emma', 'poem_emma') +
          poemCard('emily', 'poem_emily', 'For Emily · ' + C.poets.emily.poet) +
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
      '.</p><ul class="list" style="margin-top:10px">' +
      CH.poems
        .map(function (q, k) {
          return (
            '<li class="' +
            (k === i ? 'cur' : '') +
            '"><span><b style="font-family:var(--f-zh)">' +
            esc(q.title) +
            '</b> <span class="muted small">' +
            esc(q.en) +
            '</span></span><button class="btn ghost small" data-act="setptr" data-k="chinese" data-v="' +
            k +
            '">Go</button></li>'
          );
        })
        .join('') +
      '</ul><p class="small muted">' +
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
