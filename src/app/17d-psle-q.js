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
