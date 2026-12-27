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
