  // ---------- copywork and prepared dictation, from the books in the app ----------
  // Passages are chosen from real books (Mason: the child copies fine sentences from books, and keeps the verses she loves).
  function cwBlocksText(b) {
    return b.p != null ? b.p : b.verse != null ? b.verse : b.lines != null ? b.lines : null;
  }
  // The paragraphs of a reading, for choosing a passage. Units are sentences in prose and lines in verse.
  function cwSource(src) {
    var p = String(src).split(':'),
      out = { title: '', paras: [], verse: false };
    try {
      if (p[0] === 'book') {
        var B = BK[p[1]],
          it = B.items[+p[2]];
        out.title = B.book + ' · ' + it.title;
        it.blocks.forEach(function (b) {
          var t = cwBlocksText(b);
          if (t) out.paras.push({ t: t, verse: b.verse != null || b.lines != null });
        });
      } else if (p[0] === 'tale') {
        var B2 = BK[p[1]],
          P = partsOf(p[1], +p[2])[+p[3]];
        out.title = B2.book + ' · ' + B2.items[+p[2]].title;
        P.blocks.forEach(function (b) {
          var t = cwBlocksText(b);
          if (t) out.paras.push({ t: t, verse: b.verse != null });
        });
      } else if (p[0] === 'read') {
        var R = C.readings[p[1]],
          ti = R.contents[+p[2]],
          ch = R.chapters[ti];
        out.title = R.book + ' · ' + ti;
        ch.text.split(/\n\s*\n/).forEach(function (t) {
          if (t.trim()) out.paras.push({ t: t.trim() });
        });
      } else if (p[0] === 'ub') {
        var UB = UBC[p[1]],
          ub0 = ubState().books[p[1]],
          uch = UB && UB.chapters[+p[2]];
        if (uch) {
          out.title = ub0.t + ' · ' + uch.t;
          uch.p.forEach(function (t) {
            out.paras.push({ t: t });
          });
        }
      } else if (p[0] === 'zhs') {
        var BZ = BK[p[1]],
          fz = BZ.items[+p[2]],
          part = p[3] === 'orig' ? fz.orig : fz.bai;
        out.title = BZ.label + ' · ' + fz.title + (p[3] === 'orig' ? ' · 原文' : '');
        part.forEach(function (para) {
          out.paras.push({
            t: para
              .map(function (x) {
                return x[0];
              })
              .join('')
          });
        });
      } else if (p[0] === 'bible' && p[1] === 'esv') {
        var er = p.slice(2).join(':'),
          ev = esvCached(er);
        out.title = er + ' (ESV)';
        if (ev)
          ev.forEach(function (x) {
            out.paras.push({ t: x.t });
          });
        else
          esvPassage(er).then(function () {
            refreshSheet();
          });
      } else if (p[0] === 'bible') {
        var rr = parseRef(p.slice(2).join(':')),
          bb = BIB[p[1]];
        out.title = rr ? refLabel(rr, p[1]) : '';
        if (rr && bb)
          passage(bb, rr).forEach(function (x) {
            out.paras.push({ t: x.t });
          });
        else
          loadBible(p[1]).then(function () {
            refreshSheet();
          });
      } else if (p[0] === 'tang') {
        var CP = C.chinese.poems[+p[1]];
        out.title = '唐诗 · ' + CP.title;
        out.verse = true;
        out.paras.push({
          t: CP.lines
            .map(function (l) {
              return l[0];
            })
            .join('\n'),
          verse: true
        });
      } else if (p[0] === 'rec') {
        var rc = reciteList(p[1], p[2]).filter(function (x) {
          return x.id === p.slice(3).join(':');
        })[0];
        if (rc) {
          out.title = rc.title;
          out.verse = true;
          cwRecText(rc)
            .split(/\n\s*\n/)
            .forEach(function (t) {
              if (t.trim()) out.paras.push({ t: t.trim(), verse: true });
            });
        }
      } else if (p[0] === 'poem') {
        var Q = C.poets[p[1]],
          poem = Q.poems[+p[2]];
        out.title = Q.poet + ' · ' + poem.title;
        out.verse = true;
        poem.text.split(/\n\s*\n/).forEach(function (t) {
          out.paras.push({ t: t, verse: true });
        });
      }
    } catch (e) {}
    out.zh = out.paras.some(function (x) {
      return /[\u4e00-\u9fff]/.test(x.t);
    });
    out.paras.forEach(function (x) {
      x.zh = out.zh;
    });
    return out;
  }
  // The words of a recitation piece, for picking lines to copy.
  function cwRecText(r) {
    try {
      if (r.poem) {
        var P = C.poets[r.poem[0]];
        var po = P.poems.filter(function (q) {
          return q.title === r.poem[1];
        })[0];
        return po ? po.text : '';
      }
      if (r.hymn) return C.hymnText[r.hymn].text;
      if (r.hymnZh) return C.hymnTextZh[r.hymnZh].text;
      if (r.cpoem) {
        var cp = C.chinese.poems.filter(function (q) {
          return q.title === r.cpoem;
        })[0];
        return cp
          ? cp.lines
              .map(function (l) {
                return l[0];
              })
              .join('\n')
          : '';
      }
      if (r.ruby)
        return r.ruby
          .map(function (v) {
            return v[1]
              .map(function (x) {
                return x[0];
              })
              .join('');
          })
          .join('\n');
    } catch (e) {}
    return '';
  }
  function cwUnits(para) {
    // Chinese: each phrase up to a comma or full stop can be picked on its own.
    if (para.zh && !para.verse) {
      var mz = para.t.match(/[^，。！？；：]+[，。！？；：]*[”’」』）]*/g) || [para.t];
      return mz
        .map(function (x) {
          return x.trim();
        })
        .filter(Boolean);
    }
    if (para.verse)
      return para.t.split('\n').filter(function (l) {
        return l.trim();
      });
    var m = para.t.match(/[^.!?]+(?:[.!?]+["'’”)\]]*|$)\s*/g) || [para.t];
    return m
      .map(function (x) {
        return x.trim();
      })
      .filter(Boolean);
  }
  function cwBtn(src, zh) {
    return (
      '<button class="btn ghost small" data-act="cwpickopen" data-v="' +
      esc(src) +
      '">✒️ ' +
      (zh ? '选句子 · Keep phrases for 抄写 or 听写' : 'Keep a passage for copywork or dictation') +
      '</button>'
    );
  }
  // A passage with no words can be left behind when it is removed on one tablet while another tablet still changes it
  // (for example "Do this one next"): syncing then keeps that one change and nothing else. Such leftovers are never shown.
  function cwOK(x) {
    return !!(x && typeof x.t === 'string' && x.t.trim() && x.t.trim() !== 'undefined');
  }
  function cwState(who) {
    S.cw = S.cw || {};
    var z = S.cw[who] || (S.cw[who] = {});
    z.b = z.b || {};
    z.log = z.log || {};
    return z;
  }
  function dcState(zh) {
    S.dc = S.dc || {};
    var nm = zh ? 'emmaZ' : 'emma',
      z = S.dc[nm] || (S.dc[nm] = {});
    z.b = z.b || {};
    z.st = z.st || {};
    z.log = z.log || {};
    z.sw = z.sw || {};
    z.opt = z.opt || {};
    return z;
  }
  function bankList(b, all) {
    return Object.keys(b)
      .filter(function (id) {
        return cwOK(b[id]);
      })
      .map(function (id) {
        return { id: id, t: b[id].t, s: b[id].s, a: b[id].a, done: b[id].done, o: b[id].o };
      })
      .filter(function (x) {
        return all || !x.done;
      })
      .sort(function (x, y) {
        return (x.o != null ? x.o : x.a) - (y.o != null ? y.o : y.a);
      });
  }
  function cwPickSheet(src) {
    var S0 = cwSource(src),
      sel = ui.cwSel && ui.cwSel.src === src ? ui.cwSel.sel : {};
    var picked = [];
    var body =
      '<p class="small muted" style="margin:0">' +
      (S0.zh
        ? '点你要的句子或短语。Tap the phrases or sentences you want; each one stops at a comma or full stop.'
        : 'Tap the sentences you want' + (S0.verse ? ' (or the lines of verse)' : '') + '.') +
      ' Choose a few that are beautifully written, or that you love.</p><div class="card"><div class="kicker">' +
      esc(S0.title) +
      '</div>' +
      (S0.zh || !S0.paras.length ? '' : '') +
      (!S0.paras.length ? '<p class="small muted">Loading…</p>' : '') +
      S0.paras
        .map(function (para, pi) {
          return (
            '<p class="cw-pp' +
            (para.verse ? ' verse' : '') +
            '">' +
            cwUnits(para)
              .map(function (u, ui2) {
                var k = pi + '.' + ui2,
                  on = !!sel[k];
                if (on) picked.push({ k: k, u: u, verse: para.verse, zh: para.zh, pi: pi });
                return (
                  '<span class="cw-u' +
                  (on ? ' on' : '') +
                  (para.zh ? ' zh' : '') +
                  '" data-act="cwsel" data-v="' +
                  k +
                  '">' +
                  esc(u) +
                  '</span>' +
                  (para.verse ? '<br>' : para.zh ? '' : ' ')
                );
              })
              .join('') +
            '</p>'
          );
        })
        .join('') +
      '</div>';
    var text = cwJoin(picked),
      words = text ? (S0.zh ? text.replace(/[^\u4e00-\u9fff]/g, '').length : text.split(/\s+/).length) : 0;
    body +=
      '<div class="card cw-sticky"><div class="kicker">' +
      (S0.zh ? '你选的 · ' + words + ' 个字' : 'Your passage · ' + words + ' words') +
      '</div>' +
      (text
        ? '<p class="cw-prev' + (S0.zh ? ' zh' : '') + '">' + esc(text) + '</p>'
        : '<p class="small muted" style="margin:0">Nothing chosen yet.</p>') +
      (text
        ? '<div class="btns">' +
          (S0.zh
            ? '<button class="btn small" data-act="cwadd" data-v="copy:emmaZ">' + NM.emma + ' 的抄写</button><button class="btn small" data-act="cwadd" data-v="copy:emilyZ">' + NM.emily + ' 的抄写</button><button class="btn small" data-act="cwadd" data-v="dict:emmaZ">' + NM.emma + ' 的听写</button>'
            : '<button class="btn small" data-act="cwadd" data-v="copy:emma">Add to ' + NM.emma + '’s copywork</button><button class="btn small" data-act="cwadd" data-v="copy:emily">Add to ' + NM.emily + '’s copywork</button><button class="btn small" data-act="cwadd" data-v="dict:emma">Add to ' + NM.emma + '’s dictation</button>') +
          '<button class="btn ghost small" data-act="cwclear">Clear</button></div>'
        : '') +
      '<p class="small muted" style="margin:6px 0 0">A copywork passage can be a sentence or two, or a verse. For dictation, a paragraph is about right.</p></div>';
    if (ui.cwBack)
      body +=
        '<div class="btns"><button class="btn ghost small" data-act="cwback">‹ Back to the reading</button></div>';
    return { title: 'Keep a passage', who: 'together', body: body };
  }
  function cwJoin(picked) {
    picked.sort(function (a, b) {
      var x = a.k.split('.'),
        y = b.k.split('.');
      return +x[0] - +y[0] || +x[1] - +y[1];
    });
    var out = '',
      lastP = null;
    picked = picked.filter(function (p) {
      return p.u && String(p.u).trim();
    });
    picked.forEach(function (p) {
      if (out) out += p.verse ? (p.pi !== lastP ? '\n\n' : '\n') : p.pi !== lastP ? '\n\n' : p.zh ? '' : ' ';
      out += p.u;
      lastP = p.pi;
    });
    return out;
  }
  function cwAddTo(dest) {
    if (!ui.cwSel) return;
    var S0 = cwSource(ui.cwSel.src),
      picked = [];
    Object.keys(ui.cwSel.sel).forEach(function (k) {
      var a = k.split('.'),
        para = S0.paras[+a[0]];
      if (para) picked.push({ k: k, u: cwUnits(para)[+a[1]], verse: para.verse, zh: para.zh, pi: +a[0] });
    });
    var text = cwJoin(picked);
    if (!text || !text.trim()) {
      toast('Choose a sentence first');
      return;
    }
    var d = dest.split(':'),
      zh = /Z$/.test(d[1]),
      z = d[0] === 'dict' ? dcState(zh) : cwState(d[1]),
      id = 'p' + Date.now();
    z.b[id] = { t: text, s: S0.title, a: Date.now() };
    save();
    ui.cwSel = null;
    toast(
      d[0] === 'dict'
        ? zh
          ? '加到 ' + NM.emma + ' 的听写了'
          : 'Added to ' + NM.emma + '’s dictation'
        : zh
          ? '加到 ' + NM[/^emma/.test(d[1]) ? 'emma' : 'emily'] + ' 的抄写了'
          : 'Added to ' + NM[d[1] === 'emma' ? 'emma' : 'emily'] + '’s copywork'
    );
    refreshSheet();
  }
  // 田字格: one box per character, with the dashed cross; punctuation gets its own box, as in a Chinese exercise book.
  // act: tapping a box sends act with its index; marks: {index: class}.
  function tzgHTML(text, act, marks, big) {
    var i = -1;
    return (
      '<div class="tzg' +
      (big ? ' big' : '') +
      '">' +
      Array.prototype.map
        .call(String(text), function (ch) {
          i++;
          if (ch === '\n') return '<span class="tzg-br"></span>';
          if (/\s/.test(ch)) return '';
          var hz = /[\u3400-\u9fff]/.test(ch),
            cls = (hz ? '' : ' p') + (marks && marks[i] ? ' ' + marks[i] : '');
          return (
            '<i class="tzg-c' +
            cls +
            '"' +
            (act && hz ? ' data-act="' + act + '" data-v="' + i + '"' : '') +
            '>' +
            esc(ch) +
            '</i>'
          );
        })
        .join('') +
      '</div>'
    );
  }
  // Watching a character's strokes inside copywork or dictation.
  function cwZiBox(c) {
    if (!c) return '';
    if (!HZ[c]) {
      hzLoad(c, function () {
        refreshSheet();
      });
      return '<p class="small muted">Loading ' + esc(c) + '…</p>';
    }
    return (
      '<div class="cw-zi">' +
      ziWriteHTML(c) +
      '<div class="btns" style="justify-content:center"><button class="btn ghost small" data-act="cwzi" data-v="">Close</button></div></div>'
    );
  }
  var CWZ_CHECKS = [
    ['strokes', '每一笔都写对了 · every stroke is right'],
    ['box', '字在格子中间，大小一样 · each character sits in the middle of its box, all the same size'],
    ['punct', '标点也写了 · the punctuation is there too'],
    ['neat', '写得工工整整 · neat and careful']
  ];
  // Words as tappable spans; punctuation stays outside the tap.
  function cwWords(text, act, marks) {
    // Words become tappable; everything else (spaces, punctuation, line breaks) is kept as it is.
    return String(text)
      .split(/([A-Za-z’'\-]+)/)
      .map(function (piece, i) {
        if (i % 2 === 0) return esc(piece).replace(/\n/g, '<br>');
        var k = piece.replace(/[’']/g, "'").toLowerCase(),
          cls = marks && marks[k] ? ' ' + marks[k] : '';
        return (
          '<span class="cw-w' + cls + '" data-act="' + act + '" data-v="' + esc(piece) + '">' + esc(piece) + '</span>'
        );
      })
      .join('');
  }
  function wordFocus(w, act) {
    if (!w) return '';
    return (
      '<div class="cw-focus"><div class="cw-fw">' +
      esc(w) +
      '</div><p class="small" style="margin:6px 0">Look at it until you can see it with your eyes shut. Then shut your eyes and see it.</p><div class="btns" style="justify-content:center"><button class="btn small" data-act="' +
      act +
      '">I can see it ✓</button></div></div>'
    );
  }
  var CW_CHECKS = [
    ['words', 'Is every word there, spelt just as it is in the book?'],
    ['marks', 'Are the capitals, commas and full stops all in their places?'],
    ['line', 'Do your letters sit on the line, tall letters tall and small letters small?'],
    ['space', 'Are the spaces between your words even?']
  ];
  function copySheet(who0, tickId) {
    var zh = ui.cwLang === 'zh',
      who = who0 + (zh ? 'Z' : '');
    var z = cwState(who),
      L = bankList(z.b),
      tab = ui.cwTab || 'today',
      name = NM[who0 === 'emma' ? 'emma' : 'emily'];
    var body =
      '<div class="seg" role="group" style="margin-bottom:8px">' +
      [
        ['en', 'English'],
        ['zh', '中文抄写']
      ]
        .map(function (t) {
          return (
            '<button data-act="cwlang" data-v="' +
            t[0] +
            '" aria-pressed="' +
            ((zh ? 'zh' : 'en') === t[0]) +
            '">' +
            t[1] +
            '</button>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="seg" role="group" style="margin-bottom:10px">' +
      [
        ['today', 'Today'],
        ['bank', 'Passages (' + L.length + ')'],
        ['past', 'My copywork']
      ]
        .map(function (t) {
          return (
            '<button data-act="cwtab" data-v="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + '</button>'
          );
        })
        .join('') +
      '</div>';
    if (tab === 'today' && zh) {
      var PZ = L[0];
      if (!PZ)
        body +=
          '<div class="card"><h3>还没有句子 · No passage yet</h3><p style="margin:0">打开一个中文故事、圣经、诗或背诵的内容，点 <b>✒️ 选句子</b>，选一两句你喜欢的。Open a Chinese story, the Chinese Bible, a poem or a recitation piece, tap <b>✒️ 选句子</b>, and choose a phrase or two you love.</p></div>';
      else {
        var drz =
          ui.cwDraft && ui.cwDraft.id === PZ.id && ui.cwDraft.who === who
            ? ui.cwDraft
            : (ui.cwDraft = { id: PZ.id, who: who, chk: {}, best: null, care: null });
        body +=
          '<div class="card"><div class="kicker">' +
          esc(PZ.s) +
          '</div>' +
          tzgHTML(PZ.t, 'cwzit', null, who0 === 'emily') +
          cwZiBox(ui.cwZi) +
          '</div>' +
          '<div class="card"><h3 style="margin-top:0">1. 看 · Look</h3><p style="margin:0">先读一遍。哪个字不会写，点一下，看它的笔顺。Read it aloud. Tap any character you are not sure how to write to watch its strokes.</p>' +
          '<h3>2. 写 · Write</h3><p style="margin:0">在田字格本子上，一格写一个字，标点也占一格。慢慢写，写得工整。In your 田字格 book: one character to a box, and each punctuation mark gets its own box too. Slowly and neatly.</p>' +
          '<h3>3. 对一对 · Check your own work</h3><p style="margin:0 0 8px">把本子放在旁边，一个字一个字地对。Put your book beside it and check it character by character.</p>' +
          CWZ_CHECKS.map(function (c) {
            var v = drz.chk[c[0]];
            return (
              '<div class="cw-chk"><span>' +
              esc(c[1]) +
              '</span><span class="seg"><button data-act="cwchk" data-v="' +
              c[0] +
              ':y" aria-pressed="' +
              (v === 'y') +
              '">Yes</button><button data-act="cwchk" data-v="' +
              c[0] +
              ':n" aria-pressed="' +
              (v === 'n') +
              '">Not yet</button></span></div>'
            );
          }).join('') +
          '<textarea id="cwnote" rows="2" style="width:100%;margin-top:8px;font:inherit;padding:8px;border-radius:10px;border:1px solid var(--line)" placeholder="我写得好的地方，下次要注意的地方 · What I did well, and what I will do better">' +
          esc(drz.note || '') +
          '</textarea>' +
          '<div class="btns" style="margin-top:8px;align-items:center"><label class="btn ghost small" style="cursor:pointer">📷 Photo of my page<input type="file" id="cwphoto" accept="image/*" capture="environment" style="display:none"></label>' +
          (ui.cwPhotoUrl ? '<img src="' + ui.cwPhotoUrl + '" alt="Photo of the page" class="cw-thumb">' : '') +
          '</div>' +
          '<div class="btns" style="margin-top:10px"><button class="btn small" data-act="cwsave" data-v="' +
          who +
          ':done">Save · 抄完了</button><button class="btn ghost small" data-act="cwsave" data-v="' +
          who +
          ':more">Save · 明天接着抄</button></div></div>';
      }
    } else if (tab === 'today') {
      var P = L[0];
      if (!P)
        body +=
          '<div class="card"><h3>No passage yet</h3><p style="margin:0">Open one of your readings (a fable, a tale, a poem, a chapter) and tap <b>✒️ Keep a passage</b> under it. Choose a sentence or two that you love.</p></div>';
      else {
        var dr =
          ui.cwDraft && ui.cwDraft.id === P.id && ui.cwDraft.who === who
            ? ui.cwDraft
            : (ui.cwDraft = { id: P.id, who: who, chk: {}, best: null, care: null });
        var marks = {};
        if (dr.best) marks[dr.best.toLowerCase()] = 'best';
        if (dr.care) marks[dr.care.toLowerCase()] = 'care';
        body +=
          '<div class="card"><div class="kicker">' +
          esc(P.s) +
          '</div><div class="cw-big' +
          (who === 'emily' ? ' big2' : '') +
          '">' +
          cwWords(P.t, 'cwword', marks) +
          '</div>' +
          wordFocus(ui.cwFocus, 'cwfocusoff') +
          '</div>' +
          '<div class="card"><h3 style="margin-top:0">1. Look</h3><p style="margin:0">Read it through. Tap any word you are not sure how to write; it shows by itself. Look at it, shut your eyes and see it.</p>' +
          '<h3>2. Write</h3><p style="margin:0">Copy it slowly and beautifully, every capital and comma just as it is. About ten minutes is plenty; if it is long, finish it tomorrow.</p>' +
          '<h3>3. Look at your own work</h3><p style="margin:0 0 8px">Put your page beside the passage and look at it word by word.</p>' +
          CW_CHECKS.map(function (c) {
            var v = dr.chk[c[0]];
            return (
              '<div class="cw-chk"><span>' +
              esc(c[1]) +
              '</span><span class="seg"><button data-act="cwchk" data-v="' +
              c[0] +
              ':y" aria-pressed="' +
              (v === 'y') +
              '">Yes</button><button data-act="cwchk" data-v="' +
              c[0] +
              ':n" aria-pressed="' +
              (v === 'n') +
              '">Not yet</button></span></div>'
            );
          }).join('') +
          '<div class="btns" style="margin-top:10px"><button class="btn ' +
          (ui.cwMode === 'best' ? '' : 'ghost ') +
          'small" data-act="cwmode" data-v="best">⭐ Tap the word you wrote best</button><button class="btn ' +
          (ui.cwMode === 'care' ? '' : 'ghost ') +
          'small" data-act="cwmode" data-v="care">🔁 Tap a word to take more care with</button></div>' +
          (dr.best || dr.care
            ? '<p class="small" style="margin:6px 0 0">' +
              (dr.best
                ? '⭐ Best: <b>' + esc(dr.best) + '</b> <button class="btn ghost small" data-act="cwunmark" data-v="best" aria-label="Take off the best mark">✕</button>'
                : '') +
              (dr.best && dr.care ? ' · ' : '') +
              (dr.care
                ? '🔁 More care next time: <b>' + esc(dr.care) + '</b> <button class="btn ghost small" data-act="cwunmark" data-v="care" aria-label="Take off the more care mark">✕</button>'
                : '') +
              '<br><span class="muted">Tapped the wrong word? Tap ✕, or choose again.</span>' +
              '</p>'
            : '') +
          '<textarea id="cwnote" rows="2" style="width:100%;margin-top:8px;font:inherit;padding:8px;border-radius:10px;border:1px solid var(--line)" placeholder="What I did well, and what I will do better (you can use the 🎤 on the keyboard)">' +
          esc(dr.note || '') +
          '</textarea>' +
          '<div class="btns" style="margin-top:8px;align-items:center"><label class="btn ghost small" style="cursor:pointer">📷 Photo of my page<input type="file" id="cwphoto" accept="image/*" capture="environment" style="display:none"></label>' +
          (ui.cwPhotoUrl ? '<img src="' + ui.cwPhotoUrl + '" alt="Photo of the page" class="cw-thumb">' : '') +
          '</div>' +
          '<div class="btns" style="margin-top:10px"><button class="btn small" data-act="cwsave" data-v="' +
          who +
          ':done">Save · I finished this passage</button><button class="btn ghost small" data-act="cwsave" data-v="' +
          who +
          ':more">Save · I’ll finish it tomorrow</button></div></div>';
      }
    } else if (tab === 'bank') {
      body +=
        '<p class="small muted" style="margin:0 0 8px">The first passage is today’s. Add passages with <b>✒️ Keep a passage</b> under any reading.</p>' +
        (L.length
          ? '<ul class="list">' +
            L.map(function (x, i) {
              return (
                '<li style="display:block"><div class="small muted">' +
                esc(x.s) +
                '</div><p style="margin:4px 0;white-space:pre-line' +
                (zh ? ';font-family:var(--f-zh);font-size:20px' : '') +
                '">' +
                esc(x.t) +
                '</p><div class="btns">' +
                (i
                  ? '<button class="btn ghost small" data-act="cwfirst" data-v="' +
                    who +
                    ':' +
                    x.id +
                    '">Do this one next</button>'
                  : '<span class="small">Today’s</span>') +
                '<button class="btn ghost small" data-act="cwrm" data-v="' +
                who +
                ':' +
                x.id +
                '">' +
                (ui.cwRm === x.id ? 'Tap again to remove' : 'Remove') +
                '</button></div></li>'
              );
            }).join('') +
            '</ul>'
          : '<p class="empty">No passages waiting.</p>');
    } else {
      var keys = Object.keys(z.log).sort().reverse();
      body += keys.length
        ? '<ul class="list">' +
          keys
            .map(function (k) {
              var e = z.log[k],
                P2 = z.b[e.id] || {},
                ok = (zh ? CWZ_CHECKS : CW_CHECKS).filter(function (c) {
                  return e.chk && e.chk[c[0]] === 'y';
                }).length;
              return (
                '<li style="display:block"><div class="nav"><span class="small"><b>' +
                esc(fmtDate(e.d)) +
                '</b> · ' +
                (e.fin ? 'finished the passage' : 'part of the passage') +
                ' · ' +
                ok +
                ' of 4 checks “yes”</span></div><p class="small" style="margin:4px 0;white-space:pre-line">' +
                esc((P2.t || '').slice(0, 140)) +
                ((P2.t || '').length > 140 ? '…' : '') +
                '</p>' +
                (e.best || e.care
                  ? '<p class="small" style="margin:0">' +
                    (e.best ? '⭐ ' + esc(e.best) : '') +
                    (e.best && e.care ? ' · ' : '') +
                    (e.care ? '🔁 ' + esc(e.care) : '') +
                    '</p><div class="btns" style="margin-top:4px">' +
                    [
                      ['swap', e.best && e.care ? 'Swap ⭐ and 🔁' : e.care ? '🔁 was really my best ⭐' : '⭐ really needs more care 🔁'],
                      ['best', e.best ? 'Take off ⭐' : ''],
                      ['care', e.care ? 'Take off 🔁' : '']
                    ]
                      .filter(function (f) {
                        return f[1];
                      })
                      .map(function (f) {
                        var fv = who + ':' + k + ':' + f[0];
                        return (
                          '<button class="btn ghost small" data-act="cwfix" data-v="' + fv + '">' +
                          (ui.cwFix === fv ? 'Tap again to change' : f[1]) +
                          '</button>'
                        );
                      })
                      .join('') +
                    '</div>'
                  : '') +
                (e.note ? '<p class="small" style="margin:4px 0 0;font-style:italic">' + esc(e.note) + '</p>' : '') +
                (e.ph ? cwPhoto(who, k, e.ph) : '') +
                '</li>'
              );
            })
            .join('') +
          '</ul>'
        : '<p class="empty">Nothing yet.</p>';
    }
    if (tickId) body += '<div class="btns">' + (zh ? tickButton(tickId, '抄写 done', '我抄写完了 · I did my 抄写') : tickButton(tickId, 'Copywork done', 'I did my copywork')) + '</div>';
    body += '<p class="small muted">“Slow and beautiful work.” Charlotte Mason, Home Education, p. 238.</p>';
    return { title: (zh ? '中文抄写 · ' : 'Copywork · ') + name, who: who0, body: body };
  }
  var cwPhUrl = {};
  function cwPhoto(who, k, ent) {
    var key = 'cwph_' + who + '_' + k;
    if (cwPhUrl[key] === undefined) {
      cwPhUrl[key] = null;
      blobLocal(key, ent).then(function (b) {
        cwPhUrl[key] = b ? URL.createObjectURL(b) : false;
        if (b) refreshSheet();
      });
    }
    return cwPhUrl[key]
      ? '<img src="' + cwPhUrl[key] + '" alt="Photo of the page" class="cw-thumb" data-act="zoompic">'
      : cwPhUrl[key] === false
        ? '<p class="small muted" style="margin:4px 0 0">The photo is on another iPad.</p>'
        : '';
  }
  // Shrink a photo so it is quick to keep and to send.
  function shrinkPhoto(file) {
    return new Promise(function (res) {
      var img = new Image(),
        u = URL.createObjectURL(file);
      img.onload = function () {
        var s = Math.min(1, 1400 / Math.max(img.width, img.height)),
          c = document.createElement('canvas');
        c.width = Math.round(img.width * s);
        c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        c.toBlob(
          function (b) {
            res(b || file);
          },
          'image/jpeg',
          0.75
        );
      };
      img.onerror = function () {
        res(file);
      };
      img.src = u;
    });
  }
  function cwSave(who, fin, tickId) {
    var z = cwState(who),
      dr = ui.cwDraft;
    if (!dr) return;
    var nt = document.getElementById('cwnote');
    if (nt) dr.note = nt.value.trim();
    var k = String(Date.now()),
      e = { id: dr.id, d: today(), chk: dr.chk, fin: fin ? 1 : 0 };
    if (dr.best) e.best = dr.best;
    if (dr.care) e.care = dr.care;
    if (dr.note) e.note = dr.note;
    var after = function () {
      z.log[k] = e;
      if (fin && z.b[dr.id]) z.b[dr.id].done = Date.now();
      if (tickId && !doneToday(tickId)) addToday(tickId);
      save();
      ui.cwDraft = null;
      ui.cwMode = null;
      ui.cwFocus = null;
      if (ui.cwPhotoUrl) {
        URL.revokeObjectURL(ui.cwPhotoUrl);
        ui.cwPhotoUrl = null;
      }
      toast(fin ? 'Saved. Well done!' : 'Saved. Carry on tomorrow');
      refreshSheet(true);
    };
    if (ui.cwPhotoBlob) {
      var key = 'cwph_' + who + '_' + k,
        bl = ui.cwPhotoBlob;
      ui.cwPhotoBlob = null;
      e.ph = { t: Date.now() };
      vput(key, bl).then(function () {
        after();
        blobQueue(key, ['cw', who, 'log', k, 'ph']);
      }, after);
    } else after();
  }

  // ---------- prepared dictation (the older girl) ----------
  // Home Education, Part V: the child studies the passage until she can see the words she is unsure of with her eyes shut;
  // then it is given clause by clause; a word written wrongly is studied and written again correctly.
  function dcClauses(text) {
    var raw = text.replace(/\s+/g, ' ').match(/[^,;:.!?]+(?:[,;:.!?]+["'’”)\]]*|$)/g) || [text],
      out = [];
    raw.forEach(function (c) {
      c = c.trim();
      if (!c) return;
      var w = c.split(' ');
      if (w.length > 12) {
        var mid = Math.floor(w.length / 2),
          best = -1;
        for (var d = 0; d < mid; d++) {
          [mid - d, mid + d].forEach(function (i) {
            if (
              best < 0 &&
              i > 2 &&
              i < w.length - 2 &&
              /^(and|but|that|which|who|when|where|while|for|as|because)$/i.test(w[i])
            )
              best = i;
          });
        }
        if (best > 0) {
          out.push(w.slice(0, best).join(' '));
          c = w.slice(best).join(' ');
        }
      }
      if (out.length && out[out.length - 1].split(' ').length < 3 && !/[.!?]["'’”]*$/.test(out[out.length - 1]))
        out[out.length - 1] += ' ' + c;
      else out.push(c);
    });
    return out;
  }
  function enSay(t, done) {
    try {
      var ss = window.speechSynthesis;
      ss.cancel();
      var u = new SpeechSynthesisUtterance(t);
      u.lang = /^en/i.test(navigator.language || '') ? navigator.language : 'en-GB';
      u.rate = 0.85;
      var ev = window.SDsayVoice && window.SDsayVoice(false);
      if (ev) {
        u.voice = ev;
        u.lang = ev.lang;
      }
      enSay.u = u;
      if (done) u.onend = done;
      ss.speak(u);
    } catch (e) {
      if (done) done();
    }
  }
  function dictSheet(tickId) {
    var z = dcState(),
      L = bankList(z.b),
      P = L[0],
      tab = ui.dcTab;
    var st = P ? z.st[P.id] || (z.st[P.id] = {}) : null;
    if (!tab) tab = !P ? 'bank' : st.ready ? 'dict' : 'prep';
    var body =
      '<div class="seg" role="group" style="margin-bottom:10px">' +
      [
        ['prep', '1 · Prepare'],
        ['dict', '2 · Dictation'],
        ['check', '3 · Check'],
        ['bank', 'Passages (' + L.length + ')'],
        ['past', 'Past']
      ]
        .map(function (t) {
          return (
            '<button data-act="dctab" data-v="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + '</button>'
          );
        })
        .join('') +
      '</div>';
    var noP =
      '<div class="card"><h3>No passage yet</h3><p style="margin:0">Open a reading and tap <b>✒️ Keep a passage</b> under it. Choose a paragraph and add it to ' + NM.emma + '’s dictation.</p></div>';
    if (tab === 'prep') {
      if (!P) body += noP;
      else {
        var sw = st.w || {},
          keep = {};
        // Words missed in earlier dictations are marked to watch.
        (P.t.match(/[A-Za-z’'\-]+/g) || []).forEach(function (w) {
          var k = w.replace(/[’']/g, "'").toLowerCase();
          if (z.sw[k] && z.sw[k].m && !z.sw[k].ok) keep[k] = 'watch';
        });
        Object.keys(sw).forEach(function (k) {
          keep[k] = sw[k] === 2 ? 'known' : 'study';
        });
        var studyN = Object.keys(sw).filter(function (k) {
            return sw[k] !== 2;
          }).length,
          knownN = Object.keys(sw).length - studyN;
        body +=
          '<div class="card"><div class="kicker">' +
          esc(P.s) +
          '</div><div class="cw-big">' +
          cwWords(P.t, 'dcword', keep) +
          '</div>' +
          (ui.dcStudy ? dcStudyHTML(ui.dcStudy) : '') +
          '</div>' +
          '<div class="card"><p style="margin:0">Read the passage carefully. <b>Tap every word you are not sure you can spell.</b> Then study each one: look at it until you can see it with your eyes shut. Notice the capitals and the stops too.</p>' +
          (Object.keys(keep).some(function (k) {
            return keep[k] === 'watch';
          })
            ? '<p class="small" style="margin:6px 0 0"><span class="cw-w watch">underlined</span> words were hard in an earlier dictation.</p>'
            : '') +
          '<p class="small muted" style="margin:6px 0 0">' +
          studyN +
          ' to study · ' +
          knownN +
          ' learnt</p>' +
          '<div class="btns" style="margin-top:8px"><button class="btn small" data-act="dcready">' +
          (st.ready ? '✓ Ready since ' + esc(fmtDate(st.ready)) : 'I’m ready for dictation') +
          '</button></div></div>';
      }
    } else if (tab === 'dict') {
      if (!P) body += noP;
      else {
        var cl = dcClauses(P.t),
          run = ui.dcRun && ui.dcRun.id === P.id ? ui.dcRun : null,
          by = (run && run.by) || ui.dcBy || 'mum',
          rep = z.opt.rep || 'any';
        if (!run) {
          body +=
            '<div class="card"><h3 style="margin-top:0">Who reads it?</h3><div class="seg"><button data-act="dcby" data-v="mum" aria-pressed="' +
            (by === 'mum') +
            '">Mum reads</button><button data-act="dcby" data-v="ipad" aria-pressed="' +
            (by === 'ipad') +
            '">The iPad reads</button></div>' +
            '<p class="small" style="margin:8px 0 0">' +
            (by === 'mum'
              ? 'Mum holds the iPad so only she can see it, and reads each part when ' + NM.emma + ' is ready. Say the words; don’t say the commas and stops: ' + NM.emma + ' puts those in herself.'
              : 'The words stay hidden. The iPad says one part at a time; tap <b>Ready</b> when you have written it.') +
            '</p>' +
            '<p class="small muted" style="margin:6px 0 0">' +
            cl.length +
            ' parts.' +
            (st.ready ? '' : ' ' + NM.emma + ' hasn’t marked the passage as prepared yet.') +
            '</p>' +
            '<div class="btns" style="margin-top:8px"><button class="btn" data-act="dcstart" data-v="' +
            by +
            '">Begin</button></div></div>';
        } else {
          var i = run.i,
            last = i >= cl.length - 1;
          body +=
            '<div class="card dc-run"><div class="kicker">Part ' +
            (i + 1) +
            ' of ' +
            cl.length +
            '</div>' +
            (run.by === 'mum'
              ? '<p class="small muted" style="margin:0 0 6px">For Mum’s eyes only</p><div class="cw-big">' +
                esc(cl[i]) +
                '</div>'
              : '<div class="dc-hid">🔈</div>' +
                (rep === 'none'
                  ? ''
                  : '<div class="btns" style="justify-content:center"><button class="btn ghost" data-act="dcagain"' +
                    (rep === 'once' && run.r[i] >= 1 ? ' disabled' : '') +
                    '>🔁 Say it again</button></div>')) +
            '<div class="btns" style="justify-content:center;margin-top:10px">' +
            (last
              ? '<button class="btn" data-act="dcfin">Finished · now check it ›</button>'
              : '<button class="btn" data-act="dcnext">' +
                (run.by === 'mum' ? 'Next part ›' : 'Ready · next part ›') +
                '</button>') +
            '</div>' +
            '<div class="btns" style="justify-content:center"><button class="btn ghost small" data-act="dcstop">Stop</button></div></div>';
        }
        body +=
          '<details class="card"><summary style="cursor:pointer;font-weight:700">For Mum: saying it again</summary><p class="small" style="margin:6px 0">Mason gave each part “repeated once”, instead of the usual three or four times with questions, so that the child listens with full attention the first time. Choose what suits ' + NM.emma + '; the app notes how often each part was asked for again.</p><div class="seg">' +
          [
            ['any', 'As often as needed'],
            ['once', 'Once'],
            ['none', 'Not at all']
          ]
            .map(function (o) {
              return (
                '<button data-act="dcrep" data-v="' +
                o[0] +
                '" aria-pressed="' +
                (rep === o[0]) +
                '">' +
                o[1] +
                '</button>'
              );
            })
            .join('') +
          '</div></details>';
      }
    } else if (tab === 'check') {
      if (!P) body += noP;
      else {
        var miss = ui.dcMiss && ui.dcMiss.id === P.id ? ui.dcMiss : (ui.dcMiss = { id: P.id, w: {} });
        var mk = {};
        Object.keys(miss.w).forEach(function (k) {
          mk[k] = 'miss';
        });
        body +=
          '<div class="card"><p style="margin:0 0 8px">Put your page beside the passage and check it word by word. <b>Tap each word you wrote wrongly.</b></p><div class="cw-big">' +
          cwWords(P.t, 'dcmiss', mk) +
          '</div></div>';
        var mw = Object.keys(miss.w);
        if (ui.dcLearn)
          body +=
            '<div class="card"><h3 style="margin-top:0">Learn the words you missed</h3>' +
            mw
              .map(function (k) {
                return (
                  '<div class="dc-learn"><span class="cw-fw" style="font-size:30px">' +
                  esc(miss.w[k]) +
                  '</span><span class="small">Look at it, shut your eyes and see it, then write it correctly on your page.</span></div>'
                );
              })
              .join('') +
            '<div class="btns"><button class="btn" data-act="dcsave">I’ve written them correctly · save</button></div></div>';
        else
          body +=
            '<div class="btns"><button class="btn" data-act="' +
            (mw.length ? 'dclearn' : 'dcsave') +
            '">' +
            (mw.length ? 'Done checking · ' + mw.length + ' to learn ›' : 'Every word right · save') +
            '</button></div>';
      }
    } else if (tab === 'bank') {
      body +=
        '<p class="small muted" style="margin:0 0 8px">The first passage is the one being prepared. Add passages with <b>✒️ Keep a passage</b> under any reading.</p>' +
        (L.length
          ? '<ul class="list">' +
            L.map(function (x, i) {
              return (
                '<li style="display:block"><div class="small muted">' +
                esc(x.s) +
                ' · ' +
                x.t.split(/\s+/).length +
                ' words</div><p style="margin:4px 0;white-space:pre-line">' +
                esc(x.t) +
                '</p><div class="btns">' +
                (i
                  ? '<button class="btn ghost small" data-act="dcfirst" data-v="' + x.id + '">Do this one next</button>'
                  : '<span class="small">Now</span>') +
                '<button class="btn ghost small" data-act="dcrm" data-v="' +
                x.id +
                '">' +
                (ui.cwRm === x.id ? 'Tap again to remove' : 'Remove') +
                '</button></div></li>'
              );
            }).join('') +
            '</ul>'
          : '<p class="empty">No passages waiting.</p>');
    } else {
      var keys = Object.keys(z.log).sort().reverse(),
        hard = Object.keys(z.sw)
          .filter(function (k) {
            return z.sw[k].m;
          })
          .sort(function (a, b) {
            return z.sw[b].m - z.sw[a].m;
          });
      body +=
        (hard.length
          ? '<div class="card"><div class="kicker">Words to keep an eye on</div><p style="margin:4px 0 0">' +
            hard
              .map(function (k) {
                return (
                  '<span class="dc-chip">' + esc(z.sw[k].w || k) + (z.sw[k].m > 1 ? ' ×' + z.sw[k].m : '') + '</span>'
                );
              })
              .join(' ') +
            '</p></div>'
          : '') +
        (keys.length
          ? '<ul class="list">' +
            keys
              .map(function (k) {
                var e = z.log[k],
                  P2 = z.b[e.id] || {};
                return (
                  '<li style="display:block"><span class="small"><b>' +
                  esc(fmtDate(e.d)) +
                  '</b> · ' +
                  (e.by === 'ipad' ? 'read by the iPad' : 'read by Mum') +
                  ' · ' +
                  (e.miss && e.miss.length ? e.miss.length + ' wrong: ' + esc(e.miss.join(', ')) : 'every word right') +
                  (e.rep ? ' · asked again ' + e.rep + '×' : '') +
                  '</span><p class="small muted" style="margin:4px 0 0">' +
                  esc((P2.t || '').slice(0, 120)) +
                  '…</p></li>'
                );
              })
              .join('') +
            '</ul>'
          : '<p class="empty">No dictations yet.</p>');
    }
    if (tickId) body += '<div class="btns">' + tickButton(tickId, 'Done', 'I did it') + '</div>';
    body += '<p class="small muted">Charlotte Mason, Home Education, Part V, “Spelling and Dictation”.</p>';
    return { title: 'Dictation · ' + NM.emma, who: 'emma', body: body };
  }
  function dcStudyHTML(w) {
    var hid = ui.dcHide;
    return (
      '<div class="cw-focus"><div class="cw-fw">' +
      (hid ? '<span class="muted">· · ·</span>' : esc(w)) +
      '</div><p class="small" style="margin:6px 0">' +
      (hid
        ? 'Shut your eyes and see the word. Spell it in your head.'
        : 'Look at it until you can see it with your eyes shut.') +
      '</p><div class="btns" style="justify-content:center">' +
      (hid
        ? '<button class="btn ghost small" data-act="dcshow">Show me again</button><button class="btn small" data-act="dcknow">I know it ✓</button>'
        : '<button class="btn small" data-act="dchide">I can see it · hide it</button>') +
      '<button class="btn ghost small" data-act="dcunstudy">Not a hard word</button></div></div>'
    );
  }
  function dcSay() {
    var z = dcState(),
      P = bankList(z.b)[0],
      r = ui.dcRun;
    if (!P || !r || r.by !== 'ipad') return;
    enSay(dcClauses(P.t)[r.i]);
  }
  function cwAct(act, v, el, tickId) {
    var z, P, k, a;
    switch (act) {
      case 'cwpickopen':
        ui.cwBack = ui.sheet ? { name: ui.sheet, arg: ui.sheetArg } : null;
        ui.cwSel = { src: v, sel: {} };
        openSheet('cwpick:' + v);
        var sb = document.querySelector('.sheet-body');
        if (sb) sb.scrollTop = 0;
        break;
      case 'cwsel':
        if (!ui.cwSel) ui.cwSel = { src: ui.sheet.slice(7), sel: {} };
        if (ui.cwSel.sel[v]) delete ui.cwSel.sel[v];
        else ui.cwSel.sel[v] = 1;
        refreshSheet();
        break;
      case 'cwclear':
        if (ui.cwSel) ui.cwSel.sel = {};
        refreshSheet();
        break;
      case 'cwadd':
        cwAddTo(v);
        break;
      case 'cwback':
        if (ui.cwBack) {
          var bk = ui.cwBack;
          ui.cwBack = null;
          openSheet(bk.name, bk.arg);
        }
        break;
      case 'cwtab':
        ui.cwTab = v;
        refreshSheet(true);
        break;
      case 'cwlang':
        ui.cwLang = v;
        ui.cwDraft = null;
        ui.cwZi = null;
        refreshSheet(true);
        break;
      case 'cwzit':
        (function () {
          var t = el && el.textContent;
          ui.cwZi = ui.cwZi === t ? null : t;
          refreshSheet();
        })();
        break;
      case 'cwzi':
        ui.cwZi = v || null;
        hzStop();
        refreshSheet();
        break;
      case 'cwword':
        if (ui.cwMode && ui.cwDraft) {
          // Tapping the word that already has this mark takes it off; one word can't be both best and needing care.
          var cwOther = ui.cwMode === 'best' ? 'care' : 'best',
            cwSame = function (x) {
              return x && x.replace(/[’']/g, "'").toLowerCase() === v.replace(/[’']/g, "'").toLowerCase();
            };
          if (cwSame(ui.cwDraft[ui.cwMode])) ui.cwDraft[ui.cwMode] = null;
          else {
            ui.cwDraft[ui.cwMode] = v;
            if (cwSame(ui.cwDraft[cwOther])) ui.cwDraft[cwOther] = null;
          }
          ui.cwMode = null;
        } else ui.cwFocus = v;
        refreshSheet();
        break;
      case 'cwunmark': // take a mark off before saving
        if (ui.cwDraft) ui.cwDraft[v] = null;
        refreshSheet();
        break;
      case 'cwfix': // change the marks on copywork already saved: who:entry:what
        a = v.split(':');
        z = cwState(a[0]);
        var fe = z.log[a[1]];
        if (!fe) break;
        if (ui.cwFix !== v) {
          ui.cwFix = v;
          refreshSheet();
          break;
        }
        ui.cwFix = null;
        if (a[2] === 'best') delete fe.best;
        else if (a[2] === 'care') delete fe.care;
        else if (a[2] === 'swap') {
          var fb = fe.best;
          if (fe.care) fe.best = fe.care;
          else delete fe.best;
          if (fb) fe.care = fb;
          else delete fe.care;
        }
        save();
        refreshSheet();
        break;
      case 'cwfocusoff':
        ui.cwFocus = null;
        refreshSheet();
        break;
      case 'cwchk':
        a = v.split(':');
        if (ui.cwDraft) {
          ui.cwDraft.chk[a[0]] = ui.cwDraft.chk[a[0]] === a[1] ? null : a[1];
        }
        refreshSheet();
        break;
      case 'cwmode':
        ui.cwMode = ui.cwMode === v ? null : v;
        refreshSheet();
        break;
      case 'cwsave':
        a = v.split(':');
        cwSave(a[0], a[1] === 'done', tickId);
        break;
      case 'cwfirst':
        a = v.split(':');
        z = cwState(a[0]);
        k = bankList(z.b)[0];
        if (cwOK(z.b[a[1]])) z.b[a[1]].o = (k ? (k.o != null ? k.o : k.a) : Date.now()) - 1;
        save();
        refreshSheet();
        break;
      case 'cwrm':
        a = v.split(':');
        if (ui.cwRm !== a[1]) {
          ui.cwRm = a[1];
          refreshSheet();
          break;
        }
        ui.cwRm = null;
        z = cwState(a[0]);
        delete z.b[a[1]];
        save();
        refreshSheet();
        break;
      case 'dctab':
        ui.dcTab = v;
        ui.dcStudy = null;
        refreshSheet(true);
        break;
      case 'dcword':
        z = dcState();
        P = bankList(z.b)[0];
        if (!P) break;
        var st = z.st[P.id] || (z.st[P.id] = {});
        st.w = st.w || {};
        k = v.replace(/[’']/g, "'").toLowerCase();
        if (!st.w[k]) st.w[k] = 1;
        save();
        ui.dcStudy = v;
        ui.dcHide = false;
        refreshSheet();
        break;
      case 'dchide':
        ui.dcHide = true;
        refreshSheet();
        break;
      case 'dcshow':
        ui.dcHide = false;
        refreshSheet();
        break;
      case 'dcknow':
      case 'dcunstudy':
        z = dcState();
        P = bankList(z.b)[0];
        if (P && ui.dcStudy) {
          var st2 = z.st[P.id] || (z.st[P.id] = {});
          st2.w = st2.w || {};
          k = ui.dcStudy.replace(/[’']/g, "'").toLowerCase();
          if (act === 'dcknow') st2.w[k] = 2;
          else delete st2.w[k];
          save();
        }
        ui.dcStudy = null;
        ui.dcHide = false;
        refreshSheet();
        break;
      case 'dcready':
        z = dcState();
        P = bankList(z.b)[0];
        if (P) {
          (z.st[P.id] || (z.st[P.id] = {})).ready = today();
          save();
          ui.dcTab = 'dict';
        }
        refreshSheet(true);
        break;
      case 'dcby':
        ui.dcBy = v;
        refreshSheet();
        break;
      case 'dcstart':
        z = dcState();
        P = bankList(z.b)[0];
        if (!P) break;
        ui.dcRun = { id: P.id, by: v, i: 0, r: {} };
        refreshSheet();
        dcSay();
        break;
      case 'dcnext':
        if (ui.dcRun) {
          ui.dcRun.i++;
          refreshSheet();
          dcSay();
        }
        break;
      case 'dcagain':
        if (ui.dcRun) {
          ui.dcRun.r[ui.dcRun.i] = (ui.dcRun.r[ui.dcRun.i] || 0) + 1;
          refreshSheet();
          dcSay();
        }
        break;
      case 'dcstop':
        ui.dcRun = null;
        try {
          speechSynthesis.cancel();
        } catch (e) {}
        refreshSheet();
        break;
      case 'dcfin':
        ui.dcDone = ui.dcRun;
        ui.dcRun = null;
        ui.dcTab = 'check';
        refreshSheet(true);
        break;
      case 'dcrep':
        z = dcState();
        z.opt.rep = v;
        save();
        refreshSheet();
        break;
      case 'dcmiss':
        z = dcState();
        P = bankList(z.b)[0];
        if (!P) break;
        if (!ui.dcMiss || ui.dcMiss.id !== P.id) ui.dcMiss = { id: P.id, w: {} };
        k = v.replace(/[’']/g, "'").toLowerCase();
        if (ui.dcMiss.w[k]) delete ui.dcMiss.w[k];
        else ui.dcMiss.w[k] = v;
        ui.dcLearn = false;
        refreshSheet();
        break;
      case 'dclearn':
        ui.dcLearn = true;
        refreshSheet();
        break;
      case 'dcsave':
        z = dcState();
        P = bankList(z.b)[0];
        if (!P) break;
        var mw = ui.dcMiss && ui.dcMiss.id === P.id ? ui.dcMiss.w : {},
          run = ui.dcDone && ui.dcDone.id === P.id ? ui.dcDone : null,
          rep = 0;
        if (run)
          Object.keys(run.r).forEach(function (i) {
            rep += run.r[i];
          });
        var e = {
          id: P.id,
          d: today(),
          by: run ? run.by : ui.dcBy || 'mum',
          miss: Object.keys(mw).map(function (x) {
            return mw[x];
          })
        };
        if (rep) e.rep = rep;
        z.log[String(Date.now())] = e;
        Object.keys(mw).forEach(function (x) {
          var s2 = z.sw[x] || (z.sw[x] = { m: 0 });
          s2.m++;
          s2.w = mw[x];
          s2.d = today();
        });
        z.b[P.id].done = Date.now();
        if (tickId && !doneToday(tickId)) addToday(tickId);
        save();
        ui.dcMiss = null;
        ui.dcLearn = false;
        ui.dcDone = null;
        ui.dcTab = null;
        toast('Dictation saved');
        refreshSheet(true);
        break;
      case 'dcfirst':
        z = dcState();
        k = bankList(z.b)[0];
        if (cwOK(z.b[v])) z.b[v].o = (k ? (k.o != null ? k.o : k.a) : Date.now()) - 1;
        save();
        refreshSheet();
        break;
      case 'dcrm':
        if (ui.cwRm !== v) {
          ui.cwRm = v;
          refreshSheet();
          break;
        }
        ui.cwRm = null;
        z = dcState();
        delete z.b[v];
        save();
        refreshSheet();
        break;
    }
  }

  // Jom Cakap Melayu runs in its own page inside the app; it keeps its progress here, so it syncs with the rest.
  window.SDms = {
    get: function () {
      return S.ms ? JSON.stringify(S.ms) : null;
    },
    set: function (json) {
      try {
        S.ms = JSON.parse(json);
        save();
      } catch (e) {}
    }
  };
