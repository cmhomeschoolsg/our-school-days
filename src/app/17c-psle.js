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
