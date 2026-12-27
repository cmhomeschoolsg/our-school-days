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

