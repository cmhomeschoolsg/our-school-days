
  // ---------- ESV for memory verses and the Bible pieces in recitation (9 Dec 2026, Mum's yes) ----------
  // The ESV belongs to Crossway. Their free ESV API (api.esv.org) lets a non-commercial app show it, with these rules:
  // the key is Mum's own and must not be shared, so it is typed into each iPad and is never in this (public) code;
  // an iPad may keep at most 500 verses (we keep at most ESV_MAX); Crossway's notice and a link to esv.org go
  // on every page that shows it. No AI may read the ESV text, so Claude never fetches it: only the iPads do.
  // Without a key, or offline before a verse is saved, the KJV shows as before, labelled "KJV for now".
  // Nothing here is in S: the key and the saved verses stay on this iPad and are not synced or backed up.
  var ESV_KEYN = 'nfam-esv-key',
    ESV_CN = 'nfam-esv-cache',
    ESV_MAX = 450,
    esvWait = {};
  var ESV_NOTICE =
    'Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), © 2001 by Crossway, a publishing ministry of Good News Publishers. ESV Text Edition: 2025. The ESV text may not be quoted in any publication made available to the public by a Creative Commons license. The ESV may not be translated in whole or in part into any other language. Used by permission. All rights reserved.';
  function esvKey() {
    try {
      return localStorage.getItem(ESV_KEYN) || '';
    } catch (e) {
      return '';
    }
  }
  function esvOn() {
    return !!esvKey();
  }
  function esvAll() {
    try {
      return JSON.parse(localStorage.getItem(ESV_CN) || '{}') || {};
    } catch (e) {
      return {};
    }
  }
  function esvPut(all) {
    try {
      localStorage.setItem(ESV_CN, JSON.stringify(all));
    } catch (e) {}
  }
  function esvCount(all) {
    var n = 0;
    for (var k in all) n += (all[k].vs || []).length;
    return n;
  }
  // "Mark 12:30, 31" -> "Mark 12:30,31"; "Ephesians 2:8–10" -> "Ephesians 2:8-10"
  function esvQ(ref) {
    return String(ref || '')
      .replace(/[–—]/g, '-')
      .replace(/\s*,\s*/g, ',')
      .replace(/\s+/g, ' ')
      .trim();
  }
  // The saved verses for a reference, [{c, v, t}], or null
  function esvCached(ref) {
    var all = esvAll(),
      e = all[esvQ(ref)];
    if (!e) return null;
    if (Date.now() - (e.u || 0) > 864e5) {
      e.u = Date.now();
      esvPut(all);
    }
    return e.vs;
  }
  // API text -> verses. Verse numbers come as [16]; a new chapter may come as [3:1] or as a lower number.
  function esvSplit(j) {
    var out = [];
    (j.passages || []).forEach(function (s, i) {
      var p = j.parsed && j.parsed[i] ? j.parsed[i][0] : j.parsed && j.parsed[0] ? j.parsed[0][0] : 0,
        c = Math.floor(p / 1000) % 1000 || 1,
        lastV = 0,
        pre = '',
        parts = String(s).split(/\[(\d+)(?::(\d+))?\]/);
      pre = parts[0].replace(/\s+/g, ' ').trim();
      for (var k = 1; k < parts.length; k += 3) {
        var v;
        if (parts[k + 1]) {
          c = +parts[k];
          v = +parts[k + 1];
        } else {
          v = +parts[k];
          if (v < lastV) c++;
        }
        lastV = v;
        var t = (parts[k + 2] || '').replace(/\s+/g, ' ').trim();
        if (pre) {
          t = pre + ' ' + t;
          pre = '';
        }
        if (t) out.push({ c: c, v: v, t: t });
      }
    });
    return out;
  }
  function esvFetch(ref) {
    var q = esvQ(ref),
      key = esvKey();
    if (!key) return Promise.reject(new Error('nokey'));
    if (esvWait[q]) return esvWait[q];
    var url =
      'https://api.esv.org/v3/passage/text/?q=' +
      encodeURIComponent(q) +
      '&include-passage-references=false&include-verse-numbers=true&include-first-verse-numbers=true' +
      '&include-footnotes=false&include-footnote-body=false&include-headings=false&include-short-copyright=false' +
      '&include-copyright=false&include-passage-horizontal-lines=false&include-heading-horizontal-lines=false' +
      '&include-selahs=true&indent-paragraphs=0&indent-poetry=false&indent-declares=0&indent-psalm-doxology=0&line-length=0';
    esvWait[q] = fetch(url, { headers: { Authorization: 'Token ' + key } })
      .then(function (r) {
        if (r.status === 401 || r.status === 403) throw new Error('badkey');
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      })
      .then(function (j) {
        var vs = esvSplit(j);
        if (!vs.length) throw new Error('empty');
        var all = esvAll();
        all[q] = { vs: vs, u: Date.now() };
        // Keep the iPad under Crossway's limit: drop the verses not used for the longest time.
        while (esvCount(all) > ESV_MAX) {
          var old = null;
          for (var k in all) if (k !== q && (!old || (all[k].u || 0) < (all[old].u || 0))) old = k;
          if (!old) break;
          delete all[old];
        }
        esvPut(all);
        delete esvWait[q];
        return vs;
      })
      .catch(function (e) {
        delete esvWait[q];
        throw e;
      });
    return esvWait[q];
  }
  function esvNoticeHTML() {
    return (
      '<p class="small muted esv-note no-say" style="margin:8px 0 0">' +
      esc(ESV_NOTICE) +
      ' <a href="https://www.esv.org" target="_blank" rel="noopener">esv.org</a></p>'
    );
  }
  function kjvForNow(why) {
    return (
      '<p class="small muted no-say" style="margin:4px 0 0">KJV for now' +
      (why === 'badkey'
        ? ': the ESV key on this iPad was not accepted (Grown-ups › ESV).'
        : ': the ESV shows once this iPad is online.') +
      '</p>'
    );
  }
  // Memory card text: the ESV if saved, else a placeholder filled by esvFill, else the KJV.
  function scmTextFor(c) {
    var ref = c.vv ? c.ref.split(':')[0] + ':' + c.vv : c.ref;
    if (!esvOn()) return '<div class="scm-text">' + esc(c.text) + '</div>';
    var vs = esvCached(ref);
    if (vs) return '<div class="scm-text esv">' + esc(vsJoin(vs)) + '</div>';
    return (
      '<div class="scm-text" data-esv="' +
      esc(ref) +
      '" data-kjv="' +
      esc(c.text) +
      '"><span class="muted">Loading the ESV…</span></div>'
    );
  }
  function vsJoin(vs) {
    return vs
      .map(function (x) {
        return x.t;
      })
      .join(' ');
  }
  // Fill [data-esv] cards on the page (not inside a closed list entry: those fill when opened).
  function esvFill(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('[data-esv]').forEach(function (el) {
      var d = el.closest('details');
      if (d && !d.open) return;
      var ref = el.getAttribute('data-esv'),
        kjv = el.getAttribute('data-kjv') || '';
      el.removeAttribute('data-esv');
      function asKjv(why) {
        el.innerHTML = esc(kjv) + kjvForNow(why);
      }
      if (navigator.onLine === false) return asKjv();
      esvFetch(ref).then(
        function (vs) {
          el.classList.add('esv');
          el.textContent = vsJoin(vs);
        },
        function (e) {
          asKjv(e && e.message);
        }
      );
    });
  }
  document.addEventListener(
    'toggle',
    function (e) {
      if (e.target && e.target.tagName === 'DETAILS' && e.target.open) esvFill(e.target);
    },
    true
  );
  // A Bible passage shown with data-lang="esv" (recitation): the ESV, or the KJV with a label.
  function esvPassage(ref) {
    var vs = esvCached(ref);
    if (vs) return Promise.resolve(vs);
    if (navigator.onLine === false) return Promise.reject(new Error('offline'));
    return esvFetch(ref);
  }
  // Save the verses due soon while there is internet: today's memory cards and the recitation Bible pieces.
  function esvRefsSoon() {
    var refs = [];
    try {
      scmToday().forEach(function (g) {
        g.entries.forEach(function (e) {
          e.cards.forEach(function (id) {
            var c = scmCard(id);
            if (c) refs.push(c.vv ? c.ref.split(':')[0] + ':' + c.vv : c.ref);
          });
        });
      });
    } catch (e) {}
    ['emma', 'emily'].forEach(function (who) {
      ((C.recitation && C.recitation[who]) || []).forEach(function (r) {
        if (r.ref && (r.lang || 'en') === 'en') refs.push(r.ref);
      });
    });
    return refs.filter(function (r, i) {
      return refs.indexOf(r) === i && !esvCached(r);
    });
  }
  function esvSaveSoon(done) {
    var refs = esvRefsSoon().slice(0, 30),
      i = 0,
      got = 0,
      err = '';
    function next() {
      if (i >= refs.length || !esvOn() || navigator.onLine === false) return done && done(got, refs.length, err);
      esvFetch(refs[i++]).then(
        function () {
          got++;
          setTimeout(next, 1100);
        },
        function (e) {
          err = (e && e.message) || 'error';
          if (err === 'badkey') return done && done(got, refs.length, err);
          setTimeout(next, 1100);
        }
      );
    }
    next();
  }
  setTimeout(function () {
    if (esvOn() && navigator.onLine !== false) esvSaveSoon();
  }, 5000);
  // Grown-ups › ESV
  function esvCardHTML() {
    var on = esvOn(),
      n = esvCount(esvAll());
    return (
      '<div class="card" data-noundo><h3>ESV for memory verses</h3><p class="small muted" style="margin:0 0 8px">' +
      'Memory verses and the Bible pieces in recitation show the ESV, fetched from Crossway with your own free key from ' +
      '<a href="https://api.esv.org/" target="_blank" rel="noopener">api.esv.org</a>. Paste it once on each iPad. ' +
      'Each iPad keeps the verses it has shown (at most ' +
      ESV_MAX +
      ', Crossway’s rule), so they work offline. Bible lessons stay in the KJV, as Smyth’s questions follow it.</p>' +
      (on
        ? '<p style="margin:0 0 8px">✓ A key is saved on this iPad. ' + n + ' ESV verses saved here.</p>'
        : '<p style="margin:0 0 8px">No key on this iPad yet, so the KJV shows.</p>') +
      '<div class="btns"><input id="esv-key" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' +
      (on ? 'Paste a new key to change it' : 'Paste your ESV key here') +
      '" style="flex:1;min-width:200px"><button class="btn small" data-act="esvsave">Save and test</button>' +
      (on
        ? '<button class="btn ghost small" data-act="esvsoon">Save this week’s verses now</button><button class="btn ghost small" data-act="esvclear">Remove the key and saved verses</button>'
        : '') +
      '</div><p id="esv-msg" class="small" style="margin:6px 0 0"></p></div>'
    );
  }
  function esvMsg(t) {
    var m = document.getElementById('esv-msg');
    if (m) m.textContent = t;
  }
  function esvAct(a) {
    if (a === 'esvsave') {
      var inp = document.getElementById('esv-key'),
        k = ((inp && inp.value) || '').replace(/^\s*Token\s+/i, '').trim();
      if (!k) return esvMsg(esvOn() ? 'Paste a new key first.' : 'Paste your key first.');
      var before = esvKey();
      try {
        localStorage.setItem(ESV_KEYN, k);
      } catch (e) {}
      esvMsg('Testing…');
      delete esvWait[esvQ('John 11:35')];
      esvFetch('John 11:35').then(
        function () {
          if (before && before !== k) esvPut({});
          esvMsg('✓ It works. ESV verses will show now.');
          setTimeout(function () {
            refreshSheet();
            esvSaveSoon();
          }, 1500);
        },
        function (e) {
          var why = e && e.message;
          if (why === 'badkey') {
            try {
              if (before) localStorage.setItem(ESV_KEYN, before);
              else localStorage.removeItem(ESV_KEYN);
            } catch (x) {}
            esvMsg('That key was not accepted. Copy it again from api.esv.org (Application Keys › Copy) and paste it here.');
          } else
            esvMsg(
              'Saved, but the test could not reach esv.org (' +
                (navigator.onLine === false ? 'no internet' : why || 'error') +
                '). Try again with internet.'
            );
        }
      );
    } else if (a === 'esvsoon') {
      esvMsg('Saving…');
      esvSaveSoon(function (got, of, err) {
        esvMsg(
          err === 'badkey'
            ? 'The key was not accepted.'
            : of
              ? 'Saved ' + got + ' of ' + of + ' passages.' + (err ? ' Some could not load; try again later.' : '')
              : 'This week’s verses are already saved.'
        );
      });
    } else if (a === 'esvclear') {
      try {
        localStorage.removeItem(ESV_KEYN);
        localStorage.removeItem(ESV_CN);
      } catch (e) {}
      refreshSheet();
    }
  }
  // Before the ESV change each iPad keeps a copy of all ticks (rule 8). The ESV changes nothing in S.
  (function esvBackup() {
    try {
      if (!localStorage.getItem('nfam-schooldays-before-esv'))
        localStorage.setItem('nfam-schooldays-before-esv', JSON.stringify({ at: new Date().toISOString(), S: S }));
    } catch (e) {}
  })();
