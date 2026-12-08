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
      m = f ? ltOpts(f.key).mins : null;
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
  // the ⏱ for any list row: a job on a girl's list, or a piece in one of her loops
  function ltBtnFor(x) {
    if (ltFind(x.id)) return ltRowBtn(x);
    for (var lk in C.loops) {
      var Lp = C.loops[lk];
      if (
        Lp.items.some(function (li) {
          return li === x;
        })
      ) {
        var p = ltLoopParent(Lp);
        return p ? ltRowBtn(p, x) : '';
      }
    }
    return '';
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
    var same = lt && lt.id === id && (lt.li || '') === (liId || '') && !lt.up;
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
      up: 0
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
  // the job is ticked (on the list or inside its page): the timer goes
  function ltIsDone() {
    if (!lt) return false;
    var d = cur();
    if (!d) return false;
    if (lt.li) return weekDone(d.w)[lt.li] === d.n;
    return doneToday(lt.id);
  }
  function ltTick() {
    if (!lt) return;
    if (ltIsDone()) {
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
        '<span class="lt-msg">⏰ <b>Time’s up.</b> Finish your sentence, then tick it.</span>' +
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
    if (ltIsDone()) ltStop();
    else ltShow();
  }

  // Grown-ups › Lesson timer: each girl's minutes, and the chime
  function ltCardHTML() {
    return (
      '<div class="card"><h3>Lesson timer</h3><p class="small muted" style="margin:0 0 8px">When a girl opens a job on her Today list, a small countdown shows how long is left, with a soft chime at the end. Change the minutes for each job here.</p><div class="btns"><button class="btn ghost small" data-act="sheet" data-v="ltmins:emma">Emma’s minutes</button><button class="btn ghost small" data-act="sheet" data-v="ltmins:emily">Emily’s minutes</button></div></div>'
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
          (!dflt && it.pick ? '<span class="small muted"> · each piece has its own</span>' : '') +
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
  function ltSetMins(key, id, val) {
    S.lt = S.lt || {};
    var o = (S.lt[key] = S.lt[key] || {});
    o.mins = o.mins || {};
    val = String(val).trim();
    if (val === '') delete o.mins[id];
    else o.mins[id] = Math.max(0, Math.min(120, Math.round(+val) || 0));
    save();
  }
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.matches || !el.matches('[data-act="ltset"]')) return;
    ltSetMins(el.getAttribute('data-k'), el.getAttribute('data-v'), el.value);
    render();
  });
  function ltQuiet(key) {
    S.lt = S.lt || {};
    var o = (S.lt[key] = S.lt[key] || {});
    if (o.quiet) delete o.quiet;
    else o.quiet = 1;
    save();
    refreshSheet();
  }
