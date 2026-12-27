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

