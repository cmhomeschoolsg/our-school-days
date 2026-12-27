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

