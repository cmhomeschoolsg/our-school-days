  // ---------- The younger girl's reading lessons (Charlotte Mason: reading at sight, then by sound, then the whole poem) ----------
  var RD = window.READING || { poems: [], proper: [], method: { steps: [], notes: [] } };
  var RD_PROPER = {};
  (RD.proper || []).forEach(function (w) {
    RD_PROPER[w] = 1;
  });
  var RD_TICK = 'm_reading';
  // Whose lessons are open: The younger girl learns every word of each poem; the older girl, who reads fluently, builds only the longer, less common words.
  var RDW = 'emily';
  var RD_EMMA = (function () {
    var E = RD.emma || { list: [], poems: [] };
    var by = {};
    RD.poems.concat(E.poems || []).forEach(function (p) {
      by[p.id] = p;
    });
    return (E.list || [])
      .map(function (id) {
        return by[id];
      })
      .filter(Boolean);
  })();
  function rdPer() {
    var r = rdState();
    return r.per || (RDW === 'emma' && RD.emma && RD.emma.per) || RD.per || 10;
  }
  function rdPoems() {
    return RDW === 'emma' ? RD_EMMA : RD.poems;
  }
  function rdWith(who, fn) {
    var keep = RDW;
    RDW = who || 'emily';
    try {
      return fn();
    } finally {
      RDW = keep;
    }
  }
  function rdTeach(k) {
    return (
      RDW !== 'emma' ||
      (k.replace(/[^A-Za-z]/g, '').length >= ((RD.emma && RD.emma.minLen) || 5) && rdLvl(k) === 9 && !RD_PROPER[k])
    );
  }
  function rdState() {
    var key = RDW === 'emma' ? 'rdEmma' : 'rd';
    var r = S[key] || (S[key] = {});
    if (!r.known) r.known = {};
    if (!r.fam) r.fam = {};
    if (!r.done) r.done = {};
    if (!r.log) r.log = {};
    if (!r.again) r.again = {};
    return r;
  }
  // How common a word is: its Dolch level (0 = pre-primer … 4 = third grade), or 9 if it is not on the list.
  var RD_LVL = {};
  ((RD.common && RD.common.levels) || []).forEach(function (L, i) {
    L.words.forEach(function (w) {
      RD_LVL[w] = i;
    });
  });
  function rdLvl(k) {
    return RD_LVL[k] != null ? RD_LVL[k] : 9;
  }
  function rdAgainList() {
    var a = rdState().again;
    return Object.keys(a).sort(function (x, y) {
      return a[x] - a[y];
    });
  }
  function rdShuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }
  // A word as printed in the poem, without the punctuation around it. "thro'" keeps its apostrophe.
  function rdTok(raw) {
    var t = String(raw).replace(/^[^A-Za-z]+/, '');
    if (/^thro'/i.test(t)) return t.slice(0, 5);
    return t.replace(/[^A-Za-z]+$/, '');
  }
  function rdKey(t) {
    return RD_PROPER[t] ? t : t.toLowerCase();
  }
  function rdLines(p) {
    if (p._lines) return p._lines;
    p._lines = p.text
      .split('\n')
      .filter(function (l) {
        return l.trim();
      })
      .map(function (l) {
        return {
          raw: l,
          toks: l
            .split(/\s+/)
            .map(rdTok)
            .filter(Boolean)
            .map(function (t) {
              return { t: t, k: rdKey(t) };
            })
        };
      });
    return p._lines;
  }
  function rdWords(p) {
    var ck = '_w_' + RDW;
    if (p[ck]) return p[ck];
    var seen = {},
      out = [];
    (p.order || [])
      .concat(
        rdLines(p).reduce(function (a, l) {
          return a.concat(
            l.toks.map(function (x) {
              return x.k;
            })
          );
        }, [])
      )
      .forEach(function (k) {
        if (!seen[k]) {
          seen[k] = 1;
          out.push(k);
        }
      });
    return (p[ck] = out.filter(rdTeach));
  }
  function rdKnows(k) {
    return !rdTeach(k) || !!rdState().known[k];
  }
  function rdIdx() {
    var r = rdState();
    var P = rdPoems();
    if (r.cur != null && r.cur >= 0 && r.cur < P.length && !r.done[P[r.cur].id]) return r.cur;
    for (var i = 0; i < P.length; i++) if (!r.done[P[i].id]) return i;
    return P.length - 1;
  }
  function rdPoem() {
    return rdPoems()[rdIdx()];
  }
  function rdNew(p) {
    return rdWords(p).filter(function (k) {
      return !rdKnows(k);
    });
  }
  function rdFamTodo(p) {
    if (RDW === 'emma') return [];
    var r = rdState();
    return (p.fam || [])
      .map(function (f, i) {
        return i;
      })
      .filter(function (i) {
        return !r.fam[p.id + ':' + i] && rdKnows(p.fam[i].from);
      });
  }
  function rdLastKind(p) {
    var r = rdState(),
      best = null,
      bt = 0;
    Object.keys(r.log).forEach(function (t) {
      var e = r.log[t];
      if (e && e.p === p.id && +t > bt) {
        bt = +t;
        best = e.k;
      }
    });
    return best;
  }
  function rdKinds(p) {
    return {
      sight: rdNew(p).length > 0 || rdAgainList().length > 0,
      sound: rdFamTodo(p).length > 0,
      poem: rdNew(p).length === 0 && !rdState().done[p.id]
    };
  }
  // Mason gives the sound lesson on the day after a sight lesson; the poem comes when every word is known.
  function rdSuggest(p) {
    var k = rdKinds(p);
    if (k.sound && rdLastKind(p) === 'sight') return 'sound';
    if (k.sight) return 'sight';
    if (k.sound) return 'sound';
    if (k.poem) return 'poem';
    return 'sight';
  }
  function rdKnownCount() {
    return Object.keys(rdState().known).length;
  }
  function rdMark(k, src, p) {
    var r = rdState();
    if (r.known[k]) return;
    var d = cur();
    r.known[k] = { n: d ? d.n : 0, d: today(), p: p ? p.id : '', s: src };
    if (ui.rd) (src === 'f' ? ui.rd.fw : ui.rd.learnt).push(k);
  }

  function rdStart(kind) {
    var p = rdPoem();
    var r = rdState();
    var L = { kind: kind, pid: p.id, steps: [], si: 0, learnt: [], fw: [], col: 'down', date: today() };
    var before = Object.keys(r.known);
    if (kind === 'sight') {
      var warm = rdWords(p).filter(rdKnows);
      if (warm.length < 12)
        warm = warm.concat(
          rdShuffle(
            before.filter(function (k) {
              return warm.indexOf(k) < 0;
            })
          ).slice(0, 12 - warm.length)
        );
      warm = warm.filter(function (k) {
        return !r.again[k];
      });
      if (warm.length) L.steps.push({ t: 'warm', words: rdShuffle(warm) });
      var per = rdPer();
      var again = rdAgainList().slice(0, per);
      again.forEach(function (w) {
        L.steps.push({ t: 'word', w: w, ph: 'look', again: true });
      });
      var pos = rdWords(p);
      rdNew(p)
        .sort(function (a, b) {
          return rdLvl(a) - rdLvl(b) || pos.indexOf(a) - pos.indexOf(b);
        })
        .slice(0, Math.max(per - again.length, again.length ? 3 : per))
        .forEach(function (w) {
          L.steps.push({ t: 'word', w: w, ph: 'look' });
        });
      L.steps.push({ t: 'column' });
      L.steps.push({ t: 'lines', li: 0 });
      L.steps.push({ t: 'end' });
    } else if (kind === 'sound') {
      L.steps.push({ t: 'column' });
      rdFamTodo(p).forEach(function (i) {
        L.steps.push({ t: 'fam', f: i, made: [], cut: false });
      });
      L.steps.push({ t: 'end' });
    } else {
      L.steps.push({ t: 'lines', li: 0, all: true });
      L.steps.push({ t: 'reveal' });
      L.steps.push({ t: 'end' });
    }
    ui.rd = L;
    ui.rdView = 'today';
  }
  function rdById(id) {
    var L = rdPoems();
    for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i];
    return null;
  }
  function rdLP() {
    return (ui.rd && rdById(ui.rd.pid)) || rdPoem();
  }
  function rdStep() {
    return ui.rd && ui.rd.steps[ui.rd.si];
  }
  function rdNext() {
    if (!ui.rd) return;
    var s = rdStep();
    if (s) s.x = null;
    ui.rd.si = Math.min(ui.rd.si + 1, ui.rd.steps.length - 1);
    refreshSheet(true);
  }

  // ---------- what each step shows ----------
  function rdBig(text, extra) {
    return '<div class="rd-big' + (extra ? ' ' + extra : '') + '">' + esc(text) + '</div>';
  }
  function rdWordStep(s, p) {
    var w = s.w,
      h = '';
    if (s.ph === 'look') {
      h +=
        '<p class="rd-say">' +
        (s.again ? 'A word to look at again. ' : '') +
        'Mum says the word. Look at it until you would know it again.</p>' +
        rdBig(w) +
        '<div class="btns" style="justify-content:center">' +
        sayWordBtn(w) +
        '</div>' +
        '<div class="btns rd-go"><button class="btn" data-act="rd-ph" data-v="build">I know it by heart — hide it</button><button class="btn ghost small" data-act="rd-knew">I knew this one already</button></div>';
      return h;
    }
    if (s.ph === 'build') {
      if (!s.x) {
        var chars = w.split('');
        var letters = chars.filter(function (c) {
          return /[A-Za-z]/.test(c);
        });
        var pool = 'abcdefghijklmnoprstuwy'.split('').filter(function (c) {
          return w.toLowerCase().indexOf(c) < 0;
        });
        var extra = rdShuffle(pool).slice(0, letters.length < 4 ? 2 : 3);
        s.x = {
          tiles: rdShuffle(letters.concat(extra)).map(function (c, i) {
            return { c: c, i: i, used: false };
          }),
          got: 0
        };
      }
      var X = s.x,
        k = 0;
      var slots = w
        .split('')
        .map(function (c) {
          if (!/[A-Za-z]/.test(c)) return '<span class="rd-slot fixed">' + esc(c) + '</span>';
          var filled = k < X.got;
          k++;
          return '<span class="rd-slot' + (filled ? ' f' : '') + '">' + (filled ? esc(c) : '') + '</span>';
        })
        .join('');
      var done = X.got >= w.replace(/[^A-Za-z]/g, '').length;
      h +=
        '<p class="rd-say">' +
        (done ? 'You made it from memory!' : 'Now make the word with the letters.') +
        '</p>' +
        '<div class="btns" style="justify-content:center">' +
        sayWordBtn(w) +
        '</div>' +
        (ui.rdPeek ? rdBig(w, 'peek') : '') +
        '<div class="rd-slots" aria-label="The word so far">' +
        slots +
        '</div>';
      if (!done)
        h +=
          '<div class="rd-tiles">' +
          X.tiles
            .map(function (t) {
              return (
                '<button class="rd-tile"' +
                (t.used ? ' disabled' : '') +
                ' data-act="rd-letter" data-v="' +
                t.i +
                '">' +
                esc(t.c) +
                '</button>'
              );
            })
            .join('') +
          '</div>' +
          '<div class="btns rd-go"><button class="btn ghost small" data-act="rd-peek">👀 Peek</button></div>';
      else
        h +=
          '<div class="btns rd-go"><button class="btn" data-act="rd-ph" data-v="find">Now find it among the words</button></div>';
      return h;
    }
    // find: every copy of the word among the loose words
    if (!s.x) {
      var others = rdWords(p).filter(function (k2) {
        return k2 !== w;
      });
      var more = Object.keys(rdState().known).filter(function (k2) {
        return k2 !== w && others.indexOf(k2) < 0;
      });
      var pick = rdShuffle(others).slice(0, 5);
      if (pick.length < 5) pick = pick.concat(rdShuffle(more).slice(0, 5 - pick.length));
      if (pick.length < 5) {
        var nxt = rdPoems()[(rdIdx() + 1) % rdPoems().length];
        pick = pick.concat(
          rdShuffle(
            rdWords(nxt).filter(function (k2) {
              return k2 !== w && pick.indexOf(k2) < 0;
            })
          ).slice(0, 5 - pick.length)
        );
      }
      s.x = {
        cards: rdShuffle([w, w, w].concat(pick)).map(function (c, i) {
          return { c: c, i: i, f: false };
        })
      };
    }
    var left = s.x.cards.filter(function (c) {
      return c.c === w && !c.f;
    }).length;
    h +=
      '<p class="rd-say">' +
      (left ? 'Find every “' + esc(w) + '”. There are ' + left + ' more.' : 'All found!') +
      '</p>' +
      '<div class="btns" style="justify-content:center">' +
      sayWordBtn(w) +
      '</div>' +
      '<div class="rd-cards">' +
      s.x.cards
        .map(function (c) {
          return (
            '<button class="rd-card' +
            (c.f ? ' f' : '') +
            '"' +
            (c.f ? ' disabled' : '') +
            ' data-act="rd-find" data-v="' +
            c.i +
            '">' +
            esc(c.c) +
            '</button>'
          );
        })
        .join('') +
      '</div>';
    if (!left)
      h +=
        '<div class="btns rd-go"><button class="btn" data-act="rd-learnt">' +
        (rdNextIsWord() ? 'Next word ›' : 'Read the column ›') +
        '</button></div>';
    return h;
  }
  function rdNextIsWord() {
    var n = ui.rd.steps[ui.rd.si + 1];
    return n && n.t === 'word';
  }
  function rdColumn(p) {
    var words = rdWords(p).filter(rdKnows);
    var c = ui.rd.col;
    if (c === 'up') words = words.slice().reverse();
    else if (c === 'mixed') words = ui.rd.mix || (ui.rd.mix = rdShuffle(words));
    return (
      '<p class="rd-say">Read each word as Mum points to it' +
      (ui.rd.kind === 'sound' ? ' — a quick warm-up before the word families.' : '.') +
      '</p>' +
      '<div class="seg" role="group" style="align-self:flex-start">' +
      [
        ['down', 'Down'],
        ['up', 'Up'],
        ['mixed', 'Mixed']
      ]
        .map(function (o) {
          return (
            '<button data-act="rd-col" data-v="' + o[0] + '" aria-pressed="' + (c === o[0]) + '">' + o[1] + '</button>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="rd-col">' +
      words
        .map(function (w) {
          return '<span>' + esc(w) + '</span>';
        })
        .join('') +
      '</div>' +
      '<div class="btns rd-go"><button class="btn" data-act="rd-next">I read them all ›</button></div>'
    );
  }
  function rdLinesStep(s, p) {
    var lines = rdLines(p);
    var usable = lines
      .map(function (l, i) {
        return i;
      })
      .filter(function (i) {
        return lines[i].toks.some(function (x) {
          return rdKnows(x.k);
        });
      });
    if (!usable.length)
      return '<p class="rd-say">No line has a word you know yet.</p><div class="btns rd-go"><button class="btn" data-act="rd-next">Go on ›</button></div>';
    var pos = Math.min(s.li, usable.length - 1);
    var L = lines[usable[pos]];
    if (!s.x || s.x.line !== usable[pos]) {
      var slots = L.toks.map(function (x) {
        return { t: x.t, k: x.k, known: rdKnows(x.k), f: !rdKnows(x.k) };
      });
      s.x = {
        line: usable[pos],
        slots: slots,
        tray: rdShuffle(
          slots
            .map(function (x, i) {
              return x.known ? { t: x.t, i: i, used: false } : null;
            })
            .filter(Boolean)
        )
      };
    }
    var X = s.x;
    var done = X.slots.every(function (x) {
      return x.f;
    });
    var hasCounter = X.slots.some(function (x) {
      return !x.known;
    });
    var h =
      '<div class="kicker">Line ' +
      (pos + 1) +
      ' of ' +
      usable.length +
      '</div>' +
      '<details class="rd-mum"><summary>Mum: the line to say</summary><p>' +
      esc(L.raw) +
      '</p></details>' +
      '<div class="btns" style="justify-content:center">' +
      sayWordBtn(L.raw, 'Hear the line') +
      '</div>' +
      '<p class="rd-say">' +
      (done
        ? 'Now read it to Mum.'
        : 'Mum says the line. Lay out the words in order.' +
          (hasCounter ? ' A counter ● stands for a word you will learn soon.' : '')) +
      '</p>' +
      '<div class="rd-strip">' +
      X.slots
        .map(function (x) {
          return x.f
            ? x.known
              ? '<span class="rd-card f">' + esc(x.t) + '</span>'
              : '<span class="rd-counter" title="A word to learn soon">●</span>'
            : '<span class="rd-card empty"></span>';
        })
        .join('') +
      '</div>';
    if (!done)
      h +=
        '<div class="rd-cards">' +
        X.tray
          .map(function (c, j) {
            return (
              '<button class="rd-card"' +
              (c.used ? ' disabled' : '') +
              ' data-act="rd-place" data-v="' +
              j +
              '">' +
              esc(c.t) +
              '</button>'
            );
          })
          .join('') +
        '</div>';
    else
      h +=
        '<div class="btns rd-go">' +
        (pos < usable.length - 1
          ? '<button class="btn" data-act="rd-line">Next line ›</button>'
          : '<button class="btn" data-act="rd-next">' + (s.all ? 'See the poem ›' : 'Finish ›') + '</button>') +
        '</div>';
    if (!done && pos < usable.length - 1)
      h += '<div class="btns"><button class="btn ghost small" data-act="rd-line">Skip this line</button></div>';
    if (!done && pos === usable.length - 1)
      h += '<div class="btns"><button class="btn ghost small" data-act="rd-next">Enough lines for today</button></div>';
    return h;
  }
  function rdFamStep(s, p) {
    var F = p.fam[s.f];
    var onset = F.from.slice(0, F.from.length - F.rime.length);
    var h =
      '<p class="rd-say">' +
      (!s.cut
        ? 'Read “' + esc(F.from) + '”. Say it slowly. What is left when the beginning is taken away?'
        : 'Put a new beginning on “' + esc(F.rime) + '” and read the new word. Talk about what it means.') +
      '</p>';
    h +=
      '<div class="rd-big rd-fam">' +
      (s.cut ? '<span class="rd-gone">' + esc(onset) + '</span>' : esc(onset)) +
      '<b>' +
      esc(F.rime) +
      '</b></div>';
    if (!s.cut)
      return (
        h +
        '<div class="btns rd-go"><button class="btn" data-act="rd-cut">Take away “' +
        esc(onset) +
        '”</button></div>'
      );
    var left = F.on.filter(function (o) {
      return s.made.indexOf(o) < 0;
    });
    h +=
      '<div class="rd-tiles">' +
      rdShuffleStable(s, F.on)
        .map(function (o) {
          var used = s.made.indexOf(o) >= 0;
          return (
            '<button class="rd-tile wide"' +
            (used ? ' disabled' : '') +
            ' data-act="rd-onset" data-v="' +
            esc(o) +
            '">' +
            esc(o) +
            '</button>'
          );
        })
        .join('') +
      '</div>';
    if (s.made.length)
      h +=
        '<div class="rd-col">' +
        [F.from]
          .concat(
            s.made.map(function (o) {
              return o + F.rime;
            })
          )
          .map(function (w, i) {
            return (
              '<span>' +
              (i ? '<i>' + esc(w.slice(0, w.length - F.rime.length)) + '</i>' + esc(F.rime) : esc(w)) +
              (i && rdLvl(w) < 9 ? '<sup class="rd-cw" title="A common word">★</sup>' : '') +
              '</span>'
            );
          })
          .join('') +
        '</div>' +
        (s.made.some(function (o) {
          return rdLvl(o + F.rime) < 9;
        })
          ? '<p class="small muted" style="margin:0;text-align:center">★ one of the common (Dolch) words</p>'
          : '');
    if (!left.length)
      h +=
        '<div class="btns rd-go"><button class="btn" data-act="rd-famdone">' +
        (ui.rd.steps[ui.rd.si + 1].t === 'fam' ? 'Next family ›' : 'Finish ›') +
        '</button></div>';
    return h;
  }
  function rdShuffleStable(s, arr) {
    return s.order || (s.order = rdShuffle(arr));
  }
  function rdReveal(p) {
    var id = (RDW === 'emma' ? 'rde_' : 'rd_') + p.id;
    return (
      '<p class="rd-say">Here is the poem you have been learning. Read it to Mum, clearly and beautifully.</p>' +
      '<div class="card"><div class="kicker">' +
      esc(p.by) +
      '</div><h3>' +
      esc(p.title) +
      '</h3><div class="poem rd-poem">' +
      esc(p.text) +
      '</div></div>' +
      '<div class="card"><h3 style="font-size:18px">Your reading</h3>' +
      rdRecButton(id) +
      audioSlot(id) +
      '</div>' +
      '<div class="btns rd-go"><button class="btn" data-act="rd-poemdone">I read the whole poem ✓</button></div>'
    );
  }
  var rdRec = null;
  function rdRecButton(id) {
    if (!(navigator.mediaDevices && window.MediaRecorder)) return '';
    var on = rdRec && rdRec.id === id;
    return (
      '<div class="btns"><button class="btn' +
      (on ? '' : ' ghost') +
      '" data-act="rd-rec" data-v="' +
      id +
      '">' +
      (on ? '■ Stop recording' : '🎙 Record your reading') +
      '</button></div>'
    );
  }
  function rdRecToggle(id) {
    if (rdRec) {
      var R = rdRec;
      rdRec = null;
      try {
        R.mr.stop();
      } catch (e) {}
      return;
    }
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
        var mr = types.length ? new MediaRecorder(stream, { mimeType: types[0] }) : new MediaRecorder(stream);
        var chunks = [];
        mr.ondataavailable = function (e) {
          if (e.data && e.data.size) chunks.push(e.data);
        };
        mr.onstop = function () {
          stream.getTracks().forEach(function (t) {
            t.stop();
          });
          var blob = new Blob(chunks, { type: mr.mimeType || types[0] || 'audio/mp4' });
          var key = 'aud_' + id;
          vput(key, blob)
            .then(function () {
              if (aurls[key]) URL.revokeObjectURL(aurls[key]);
              aurls[key] = URL.createObjectURL(blob);
              toast('Recording saved');
              refreshSheet();
            })
            .catch(function () {
              toast('The recording could not be saved');
            });
        };
        rdRec = { id: id, mr: mr };
        mr.start();
        refreshSheet();
      })
      .catch(function () {
        toast('The microphone is not available. Allow it in Settings, or add a recording from Files.');
      });
  }
  function rdEnd(p) {
    var L = ui.rd;
    var learnt = L.learnt,
      fw = L.fw;
    var h = '<div class="rd-done"><div class="rd-big">Well read!</div>';
    if (learnt.length) h += '<p>New words today: <b>' + learnt.map(esc).join(', ') + '</b></p>';
    if (fw.length) h += '<p>Words made by sound: <b>' + fw.map(esc).join(', ') + '</b></p>';
    if (L.kind === 'poem' && rdState().done[p.id])
      h += '<p>You have read <b>' + esc(p.title) + '</b>. The next poem starts tomorrow.</p>';
    h += '<p class="small muted">' + rdKnownCount() + ' words in your word book so far.</p></div>';
    var logged = !!L.logged;
    h +=
      '<div class="btns rd-go">' +
      (logged
        ? '<span class="small muted">Lesson saved' + (doneToday(RD_TICK) ? ' and ticked for today ✓' : '') + '</span>'
        : '<button class="btn" data-act="rd-finish">Finish the lesson ✓</button>') +
      '</div>';
    return h;
  }
  function rdFinish() {
    var L = ui.rd;
    if (!L || L.logged) return;
    var r = rdState();
    var d = cur();
    if (L.learnt.length || L.fw.length || L.kind !== 'sight')
      r.log[String(Date.now())] = {
        n: d ? d.n : 0,
        d: today(),
        p: L.pid,
        k: L.kind,
        w: L.learnt.slice(),
        f: L.fw.slice()
      };
    L.logged = true;
    if (d && !doneToday(RD_TICK)) addToday(RD_TICK);
    else save();
    render();
    refreshSheet(true);
  }

  // ---------- the sheet ----------
  function rdPeekFor(who) {
    return rdWith(who, rdPeek);
  }
  function rdPeek() {
    var p = rdPoem();
    if (!p) return '';
    if (rdState().done[p.id]) return 'All the poems are read';
    var w = rdWords(p),
      k = w.filter(rdKnows).length;
    return 'Poem ' + (rdIdx() + 1) + ' · ' + k + ' of ' + w.length + ' words';
  }
  function rdTabs(view) {
    return (
      '<div class="seg" role="group" aria-label="Reading">' +
      [
        ['today', 'Today'],
        ['words', 'Words'],
        ['poems', 'Poems'],
        ['record', 'Record'],
        ['how', 'How']
      ]
        .map(function (o) {
          return (
            '<button data-act="rd-view" data-v="' +
            o[0] +
            '" aria-pressed="' +
            (view === o[0]) +
            '">' +
            o[1] +
            '</button>'
          );
        })
        .join('') +
      '</div>'
    );
  }
  function rdToday(p0) {
    if (RDW === 'emily' && !rdKnownCount() && !ui.rdNoPlace)
      return '<div class="card"><h3>Before the first lesson</h3><p style="margin:0 0 10px">Know some words already? A quick check finds where to begin.</p><div class="btns"><button class="btn" data-act="rd-view" data-v="place">Do the placement check</button><button class="btn ghost" data-act="rd-noplace">Start lessons from the beginning</button></div></div>';
    var keep = ui.rd && ui.rd.date === today() && (ui.rd.pid === p0.id || ui.rd.kind === 'poem');
    if (!keep) rdStart(rdSuggest(p0));
    var p = rdLP();
    var w = rdWords(p),
      k = w.filter(rdKnows).length;
    var head =
      '<div class="kicker">Poem ' +
      (rdPoems().indexOf(p) + 1) +
      ' of ' +
      rdPoems().length +
      ' · ' +
      k +
      ' of ' +
      w.length +
      ' words known</div>' +
      '<div class="rd-dots" aria-hidden="true">' +
      w
        .map(function (x) {
          return '<i class="' + (rdKnows(x) ? 'f' : '') + '"></i>';
        })
        .join('') +
      '</div>';
    var L = ui.rd;
    var kinds = rdKinds(rdPoem());
    var names = { sight: 'New words', sound: 'Word families', poem: 'The poem' };
    var pick =
      '<div class="seg" role="group" aria-label="Kind of lesson">' +
      ['sight', 'sound', 'poem']
        .map(function (o) {
          var ok = kinds[o];
          return (
            '<button data-act="rd-kind" data-v="' +
            o +
            '" aria-pressed="' +
            (L.kind === o) +
            '"' +
            (ok ? '' : ' disabled') +
            '>' +
            names[o] +
            '</button>'
          );
        })
        .join('') +
      '</div>';
    var s = rdStep();
    var body = '';
    if (!s) body = '<p class="rd-say">Nothing left to do in this poem.</p>';
    else if (s.t === 'warm')
      body =
        '<p class="rd-say">Warm-up: read each word as Mum points to it. Tap any word you have forgotten; it comes back to be learnt again next lesson.</p><div class="rd-cards">' +
        s.words
          .map(function (x) {
            var ag = !!rdState().again[x];
            return (
              '<button class="rd-card' +
              (ag ? ' ag' : '') +
              '" data-act="rd-againw" data-v="' +
              esc(x) +
              '" aria-pressed="' +
              ag +
              '">' +
              esc(x) +
              '</button>'
            );
          })
          .join('') +
        '</div><div class="btns rd-go"><button class="btn" data-act="rd-next">On to the new words ›</button></div>';
    else if (s.t === 'word')
      body =
        '<div class="kicker">Word ' +
        ui.rd.steps.filter(function (x, i) {
          return x.t === 'word' && i <= ui.rd.si;
        }).length +
        ' of ' +
        ui.rd.steps.filter(function (x) {
          return x.t === 'word';
        }).length +
        '</div>' +
        rdWordStep(s, p);
    else if (s.t === 'column') body = rdColumn(p);
    else if (s.t === 'lines') body = rdLinesStep(s, p);
    else if (s.t === 'fam') body = rdFamStep(s, p);
    else if (s.t === 'reveal') body = rdReveal(p);
    else if (s.t === 'end') body = rdEnd(p);
    var stop =
      s && s.t !== 'end' && L.kind === 'sight'
        ? '<div class="btns" style="justify-content:flex-end"><button class="btn ghost small" data-act="rd-stop">Stop here for today</button></div>'
        : '';
    return head + pick + '<div class="rd-stage">' + body + '</div>' + stop;
  }
  function rdChip(k) {
    var r = rdState();
    var ag = !!r.again[k];
    return (
      '<button class="rd-chip' +
      (r.known[k].s === 'f' ? ' snd' : '') +
      (ag ? ' ag' : '') +
      '" data-act="' +
      (ui.rdManage ? 'rd-forget' : 'rd-againw') +
      '" data-v="' +
      esc(k) +
      '"' +
      (ui.rdManage ? '' : ' aria-pressed="' + ag + '"') +
      '>' +
      esc(k) +
      '</button>'
    );
  }
  function rdWordBook() {
    var r = rdState();
    var keys = Object.keys(r.known);
    var h =
      '<p style="margin:0"><b>' +
      keys.length +
      '</b> words you can read. ' +
      (ui.rdManage
        ? 'Tap a word to take it out of your book altogether.'
        : 'Tap a word you have forgotten to learn it again next lesson.') +
      '</p>';
    if (RD.common && RDW === 'emily') {
      h +=
        '<div class="card"><h3 style="font-size:18px">Common words</h3>' +
        RD.common.levels
          .map(function (L) {
            var k = L.words.filter(rdKnows).length;
            return (
              '<details class="rd-lvl"><summary><span>' +
              esc(L.name) +
              '</span><span class="rd-bar"><i style="width:' +
              Math.round((100 * k) / L.words.length) +
              '%"></i></span><b>' +
              k +
              '/' +
              L.words.length +
              '</b></summary><p class="small" style="margin:6px 0 0">Not yet: ' +
              esc(
                L.words
                  .filter(function (w) {
                    return !rdKnows(w);
                  })
                  .join(', ') || 'none — all known!'
              ) +
              '</p></details>'
            );
          })
          .join('') +
        '<p class="small muted" style="margin:8px 0 0">' +
        esc(RD.common.src) +
        '</p><div class="btns" style="margin-top:8px"><button class="btn ghost small" data-act="rd-view" data-v="place">Placement check</button></div></div>';
    }
    var ag = rdAgainList();
    if (ag.length) h += '<p class="small" style="margin:0"><b>To look at again:</b> ' + esc(ag.join(', ')) + '</p>';
    rdPoems().forEach(function (p) {
      var mine = keys.filter(function (k) {
        return r.known[k].p === p.id;
      });
      if (!mine.length) return;
      var sight = mine.filter(function (k) {
          return r.known[k].s !== 'f';
        }),
        snd = mine.filter(function (k) {
          return r.known[k].s === 'f';
        });
      h +=
        '<div class="card"><div class="kicker">' +
        esc(p.title) +
        '</div><div class="rd-chips">' +
        sight.concat(snd).map(rdChip).join('') +
        '</div></div>';
    });
    var ids = {};
    rdPoems().forEach(function (p) {
      ids[p.id] = 1;
    });
    var other = keys.filter(function (k) {
      return !ids[r.known[k].p];
    });
    var placed = other.filter(function (k) {
        return r.known[k].s === 'p';
      }),
      rest = other.filter(function (k) {
        return r.known[k].s !== 'p';
      });
    if (placed.length)
      h +=
        '<div class="card"><div class="kicker">From the placement check</div><div class="rd-chips">' +
        placed
          .sort(function (a, b) {
            return rdLvl(a) - rdLvl(b);
          })
          .map(rdChip)
          .join('') +
        '</div></div>';
    if (rest.length)
      h +=
        '<div class="card"><div class="kicker">Other words</div><div class="rd-chips">' +
        rest.map(rdChip).join('') +
        '</div></div>';
    h +=
      '<p class="small muted">Filled words you read at sight; outlined words you made by sound in the word families; dashed words are to be looked at again.</p>';
    h +=
      '<div class="btns"><button class="btn ghost small" data-act="rd-manage">' +
      (ui.rdManage ? 'Done' : 'Take out a word') +
      '</button></div>';
    return h;
  }
  function rdPoemsView() {
    var r = rdState();
    var ci = rdIdx();
    return (
      '<div class="card"><ul class="list">' +
      rdPoems()
        .map(function (p, i) {
          var w = rdWords(p),
            k = w.filter(rdKnows).length;
          var fd = (p.fam || []).filter(function (f, j) {
            return r.fam[p.id + ':' + j];
          }).length;
          var st = r.done[p.id]
            ? '✓ read'
            : k + '/' + w.length + ' words · ' + fd + '/' + (p.fam || []).length + ' families';
          return (
            '<li class="' +
            (i === ci ? 'cur' : '') +
            '"><span><b>' +
            (i + 1) +
            '. ' +
            esc(p.title) +
            '</b> <span class="small muted">' +
            esc(p.by) +
            ' · ' +
            st +
            '</span></span>' +
            '<span class="btns" style="flex:none">' +
            (r.done[p.id]
              ? '<button class="btn ghost small" data-act="rd-again" data-v="' + i + '">Read again</button>'
              : (i === ci
                  ? '<span class="small">Learning now</span>'
                  : '<button class="btn ghost small" data-act="rd-go" data-v="' + i + '">Learn next</button>') +
                '<button class="btn ghost small" data-act="rd-knowpoem" data-v="' +
                i +
                '">' +
                (ui.rdKnowAsk === i ? 'Tap again to confirm' : 'I know it') +
                '</button>') +
            '</span></li>'
          );
        })
        .join('') +
      '</ul></div>' +
      '<p class="small muted" style="margin:0">' +
      (RDW === 'emma'
        ? 'You build the longer, less common words of each poem; the short everyday words count as known.'
        : 'Poems run from the most common words to the least. If you can already read a poem, tap “I know it”: its words go into your word book and it is marked read.') +
      '</p>' +
      '<div class="card"><h3 style="font-size:18px">New words in one lesson</h3><div class="seg" role="group">' +
      [3, 5, 8, 10]
        .map(function (n) {
          var on = rdPer() === n;
          return '<button data-act="rd-per" data-v="' + n + '" aria-pressed="' + on + '">' + n + '</button>';
        })
        .join('') +
      '</div><p class="small muted" style="margin:6px 0 0">Mason aims at about ten a day. ' +
      (RDW === 'emma' ? 'Fewer is fine when the words are long.' : 'Fewer is fine while you are beginning.') +
      '</p></div>' +
      '<p class="small muted">Poem texts: ' +
      esc(
        Array.from(
          new Set(
            rdPoems().map(function (p) {
              return p.src.split('. ')[0].split(', Project')[0];
            })
          )
        ).join('; ')
      ) +
      '.</p>'
    );
  }
  function rdRecordView() {
    var r = rdState();
    var ts = Object.keys(r.log).sort(function (a, b) {
      return b - a;
    });
    if (!ts.length) return '<p class="muted">Lessons will be listed here once you finish one.</p>';
    var byId = {};
    rdPoems().forEach(function (p) {
      byId[p.id] = p;
    });
    var names = { sight: 'New words', sound: 'Word families', poem: 'Read the poem', place: 'Placement check: read' };
    return (
      '<div class="card"><ul class="list">' +
      ts
        .map(function (t) {
          var e = r.log[t];
          var p = byId[e.p];
          var det =
            (e.w && e.w.length ? e.w.join(', ') : '') +
            (e.f && e.f.length ? (e.w && e.w.length ? ' · ' : '') + 'by sound: ' + e.f.join(', ') : '');
          return (
            '<li style="display:block"><b>' +
            esc(fmtDate(e.d)) +
            (e.n ? ' · Day ' + e.n : '') +
            '</b> — ' +
            esc(names[e.k] || e.k) +
            ', ' +
            esc(p ? p.title : e.p ? e.p : e.w.length + ' words') +
            (det ? '<br><span class="small">' + esc(det) + '</span>' : '') +
            '</li>'
          );
        })
        .join('') +
      '</ul></div>'
    );
  }
  function rdHow() {
    var M = RD.method;
    return (
      '<div class="card"><h3>How a reading lesson goes</h3><ol style="margin:0;padding-left:22px;display:flex;flex-direction:column;gap:6px">' +
      M.steps
        .map(function (x) {
          return '<li><b>' + esc(x[0]) + '.</b> ' + esc(x[1]) + '</li>';
        })
        .join('') +
      '</ol>' +
      '<ul style="margin:10px 0 0;padding-left:20px">' +
      M.notes
        .map(function (x) {
          return '<li>' + esc(x) + '</li>';
        })
        .join('') +
      '</ul><p class="small muted" style="margin:8px 0 0">' +
      esc(M.src) +
      '</p></div>'
    );
  }
  function rdPlaceStart() {
    var lv = RD.common.levels.map(function (L) {
      return rdShuffle(
        L.words.filter(function (w) {
          return !rdKnows(w);
        })
      );
    });
    ui.rdPlace = { lv: lv, l: 0, i: 0, miss: 0, got: [], not: [], over: false };
  }
  function rdPlaceView() {
    if (!RD.common) return '<p>No word list.</p>';
    var P = ui.rdPlace;
    if (!P)
      return '<div class="card"><h3>Placement check</h3><p style="margin:0 0 8px">Read the common words one at a time, easiest first. Tap <b>I read it</b> only if you read it straight away without sounding it out. The check stops by itself when a level gets too hard.</p><p class="small muted" style="margin:0 0 10px">Words you know go into your word book, so lessons skip them. About 5 to 10 minutes; you can stop at any time and keep what you have done.</p><div class="btns"><button class="btn" data-act="rd-pstart">Start the check</button></div></div>';
    while (P.l < P.lv.length && P.i >= P.lv[P.l].length) {
      P.l++;
      P.i = 0;
      P.miss = 0;
    }
    if (P.over || P.l >= P.lv.length) {
      var lvlName = P.l < RD.common.levels.length ? RD.common.levels[P.l].name : '';
      return (
        '<div class="rd-done"><div class="rd-big">Check done</div><p>You read <b>' +
        P.got.length +
        '</b> common words' +
        (P.not.length ? ' and have <b>' + P.not.length + '</b> to learn' : '') +
        '.' +
        (P.over && lvlName ? ' The ' + esc(lvlName.toLowerCase()) + ' words are where you are now.' : '') +
        '</p>' +
        (P.not.length ? '<p class="small">Not yet: ' + esc(P.not.join(', ')) + '</p>' : '') +
        '<p class="small muted">The words you read are in your word book. Your lessons will teach the rest as they come up in the poems.</p></div>' +
        '<div class="btns rd-go"><button class="btn" data-act="rd-view" data-v="today">Back to today</button><button class="btn ghost small" data-act="rd-pdone">Close the check</button></div>'
      );
    }
    var L = RD.common.levels[P.l],
      w = P.lv[P.l][P.i];
    var left = P.lv.slice(P.l).reduce(function (t, a, j) {
      return t + a.length - (j === 0 ? P.i : 0);
    }, 0);
    return (
      '<div class="rd-stage"><div class="kicker">' +
      esc(L.name) +
      ' · ' +
      left +
      ' words left to check</div>' +
      rdBig(w) +
      '<div class="btns rd-go"><button class="btn" data-act="rd-pans" data-v="1">I read it</button><button class="btn ghost" data-act="rd-pans" data-v="0">Not yet</button></div></div>' +
      '<div class="btns" style="justify-content:flex-end"><button class="btn ghost small" data-act="rd-pstop">Stop the check here</button></div>'
    );
  }
  function rdPlaceAns(ok) {
    var P = ui.rdPlace;
    var w = P.lv[P.l][P.i];
    var r = rdState();
    if (ok) {
      P.got.push(w);
      if (!r.known[w]) {
        var d = cur();
        r.known[w] = { n: d ? d.n : 0, d: today(), p: '', s: 'p' };
      }
      delete r.again[w];
      P.miss = 0;
    } else {
      P.not.push(w);
      P.miss++;
    }
    P.i++;
    // Stop when she misses five in a row, or more than half of a level once ten have been tried.
    var tried = P.i,
      missedHere = P.not.filter(function (x) {
        return P.lv[P.l].indexOf(x) >= 0;
      }).length;
    if (P.miss >= 5 || (tried >= 10 && missedHere > tried / 2)) P.over = true;
    save();
  }
  function rdPlaceFinish() {
    var P = ui.rdPlace;
    if (!P || P.logged) return;
    P.logged = true;
    if (P.got.length || P.not.length) {
      var d = cur();
      rdState().log[String(Date.now())] = { n: d ? d.n : 0, d: today(), p: '', k: 'place', w: P.got.slice(), f: [] };
      save();
    }
  }
