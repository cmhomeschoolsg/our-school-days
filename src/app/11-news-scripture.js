  // ---------- 时事: the monthly news, one story a week (data/news.js) ----------
  // Help is held back: hints stay hidden until she taps 我不太确定, and the next hint opens only after another try.
  function newsWeeks() {
    var N = window.NEWS;
    if (!N) return [];
    var t = isoDay();
    return N.weeks.filter(function (w) {
      return w.from <= t;
    });
  }
  function newsRead(who) {
    S.newsRead = S.newsRead || {};
    return S.newsRead[who] || (S.newsRead[who] = {});
  }
  function newsPick(who) {
    var W = newsWeeks();
    if (!W.length) return -1;
    ui.newsWk = ui.newsWk || {};
    if (ui.newsWk[who] != null && ui.newsWk[who] < W.length) return ui.newsWk[who];
    var R = newsRead(who);
    for (var i = Math.max(0, W.length - 4); i < W.length; i++) if (!R[W[i].id]) return i; // the earliest of the last 4 not read yet
    return W.length - 1;
  }
  function newsH(key) {
    S.newsH = S.newsH || {};
    return S.newsH[key] || { h: 0, a: 0, t: 0 };
  }
  function newsCat(id) {
    var b = (window.NEWS.bank || []).filter(function (c) {
      return c.id === id;
    })[0];
    return b ? b.zh : id;
  }
  function newsSheet(who) {
    var N = window.NEWS,
      W = newsWeeks();
    if (!N || !W.length) return { title: '时事', who: who, body: '<p class="empty">No news yet this month.</p>' };
    var i = newsPick(who),
      w = W[i],
      A = w[who],
      self = who === 'emma',
      pyOff = !pyOn('story'),
      R = newsRead(who);
    var d = w.from.split('-'),
      title = A.title.split('').map(function (c, k) {
        return [c, A.tpy[k] || ''];
      });
    var body =
      '<div class="card"><div class="kicker">时事 · ' +
      +d[1] +
      '月' +
      +d[2] +
      '日这一周 · ' +
      esc(newsCat(w.cat)) +
      (R[w.id] ? ' · ✓ 读过了' : '') +
      '</div>' +
      '<div class="zh ruby" style="font-size:26px;font-weight:700;margin-top:4px">' +
      rubyHTML(title) +
      '</div></div>';
    body +=
      '<div class="card"><div class="kicker">' +
      (self ? '先自己读一遍' : '读给' + NM.emily + '听，她也可以指着拼音读') +
      '</div>' +
      '<div class="btns" style="margin:4px 0 8px">' +
      pyBtn('story') +
      '</div>' +
      '<div class="poem zh ruby' +
      (pyOff ? ' nopy' : '') +
      '" style="font-size:21px">' +
      A.text.map(zhPara).join('') +
      '</div>' +
      (A.words
        ? '<details class="zh-en"><summary>生词 · 有不认识的字词再看</summary><ul class="list" style="margin-top:6px">' +
          A.words
            .map(function (x) {
              return (
                '<li style="display:block"><span style="font-family:var(--f-zh);font-size:18px;font-weight:700">' +
                esc(x[0]) +
                '</span> <span style="color:var(--who);font-weight:700">' +
                esc(x[1]) +
                '</span> · ' +
                esc(x[2]) +
                '</li>'
              );
            })
            .join('') +
          '</ul></details>'
        : '') +
      '<p class="small muted" style="margin:6px 0 0">这篇新闻是Claude根据下面的报道写的，只用报道里有的内容。</p></div>';
    body +=
      '<div class="card"><div class="kicker">第一步 · 讲一讲</div><p style="margin:2px 0 0">' +
      (self ? '不看文章，把这则新闻讲给妈妈听：发生了什么事？在哪里？谁？结果怎样？' : '把这个故事讲给妈妈听。') +
      '</p>' +
      narrBtn('news:' + who + ':' + w.id, '时事 · ' + A.title) +
      '</div>';
    var used = [];
    A.qs.forEach(function (q, k) {
      var key = 'news:' + who + ':' + w.id + ':' + k,
        H = newsH(key),
        tries = recList(key).length;
      if (H.h) used.push('第' + (k + 1) + '题 ' + H.h + '个');
      var h =
        '<div class="card"><div class="kicker">第' +
        (k + 2) +
        '步 · ' +
        (q.s === 'cm' ? '📖 想一想' : '🎤 口试练习') +
        '</div>' +
        '<p style="font-family:var(--f-zh);font-size:20px;margin:4px 0 8px">' +
        esc(q.q) +
        '</p>' +
        recBox(key, '说一说 · record your answer');
      if (H.h)
        h +=
          '<ol class="small" style="margin:8px 0 0;padding-left:20px">' +
          q.h
            .slice(0, H.h)
            .map(function (x) {
              return '<li style="font-family:var(--f-zh);font-size:16px;margin-bottom:4px">' + esc(x) + '</li>';
            })
            .join('') +
          '</ol>';
      if (H.h < q.h.length) {
        if (!H.h)
          h +=
            '<div class="btns"><button class="btn ghost small" data-act="newshint" data-v="' +
            esc(key) +
            '">我不太确定</button></div>';
        else if (tries > H.a || H.t)
          h +=
            '<div class="btns"><button class="btn ghost small" data-act="newshint" data-v="' +
            esc(key) +
            '">还是不确定，再给一点提示</button></div>';
        else
          h +=
            '<p class="small muted" style="margin:6px 0 0">先用这个提示试着说一次。说完以后，如果还需要，才可以看下一个提示。</p><div class="btns"><button class="btn ghost small" data-act="newstry" data-v="' +
            esc(key) +
            '">我试着说了</button></div>';
      }
      body += h + '</div>';
    });
    var G = N.guide;
    body +=
      '<details class="card"><summary style="cursor:pointer;font-weight:800">怎么回答 · how to answer</summary><ol style="margin:8px 0 0;padding-left:20px">' +
      G[self ? 'emma' : 'emily']
        .map(function (x) {
          return (
            '<li style="font-family:var(--f-zh);font-size:17px;margin-bottom:4px"><b>' +
            esc(x[0]) +
            '</b>　' +
            esc(x[1]) +
            '</li>'
          );
        })
        .join('') +
      '</ol>' +
      (self ? '<p style="font-family:var(--f-zh);font-size:16px;margin:6px 0 0">' + esc(G.emma_tips) + '</p>' : '') +
      '</details>';
    body +=
      '<details class="card"><summary style="cursor:pointer;font-weight:800">For Mum</summary>' +
      G.mum
        .map(function (x) {
          return '<p style="margin:8px 0 0"><b>' + esc(x[0]) + '.</b> ' + esc(x[1]) + '</p>';
        })
        .join('') +
      '<p class="small muted" style="margin:10px 0 0">Hints used this week: ' +
      (used.length ? esc(used.join('，')) : 'none') +
      '.</p>' +
      '<p class="small muted" style="margin:8px 0 0">' +
      G.refs.map(esc).join('<br>') +
      '</p></details>';
    body +=
      '<div class="card"><div class="kicker">报道来源 · sources</div><ul class="list" style="margin-top:6px">' +
      w.src
        .map(function (x) {
          return (
            '<li style="display:block"><a href="' +
            esc(x[1]) +
            '" target="_blank" rel="noopener">' +
            esc(x[0]) +
            '</a></li>'
          );
        })
        .join('') +
      '</ul></div>';
    body +=
      '<div class="btns"><button class="btn' +
      (R[w.id] ? ' ghost' : '') +
      '" data-act="newsdone" data-v="' +
      esc(who + '|' + w.id) +
      '">' +
      (R[w.id] ? '✓ 读完了（再点一下取消）' : '这篇读完了 · done') +
      '</button></div>';
    body +=
      '<div class="nav" style="margin-top:10px"><button class="btn ghost small" data-act="newswk" data-v="' +
      esc(who + '|' + (i - 1)) +
      '"' +
      (i ? '' : ' disabled') +
      '>‹ 上一篇</button><span class="small muted">' +
      (i + 1) +
      ' / ' +
      W.length +
      '</span><button class="btn ghost small" data-act="newswk" data-v="' +
      esc(who + '|' + (i + 1)) +
      '"' +
      (i < W.length - 1 ? '' : ' disabled') +
      '>下一篇 ›</button></div>';
    return { title: '时事 · ' + NM[self ? 'emma' : 'emily'], who: who, body: body };
  }
  function bookSheet(key) {
    if (key === 'fables') key = 'aesop';
    var B = BK[key];
    if (!B) return { title: '', body: '<p class="empty">This book has not loaded.</p>' };
    if (ZH_BOOK.test(key)) {
      var selfR = /E$/.test(key);
      return {
        title: esc(B.label) + (selfR ? ' · 自己读' : ''),
        who: selfR ? 'emma' : 'emily',
        body: zhFableBody(key)
      };
    }
    if (PICKED[key]) return { title: esc(B.label), who: 'emily', body: pickedBookBody(key) };
    return { title: esc(B.label), who: B.who || 'emily', body: englishBookBody(key) };
  }

  // ---------- Scripture memory (Simply Charlotte Mason system, real calendar, KJV cards) ----------
  var WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var SCMB = null;
  function scmCard(id) {
    if (!SCMB) {
      SCMB = {};
      (C.scm.bank || []).forEach(function (c) {
        SCMB[c.id] = c;
      });
    }
    return SCMB[id];
  }
  function scmBox() {
    if (!S.scm) {
      S.scm = JSON.parse(JSON.stringify(C.scm.start));
      S.scm.queue = [];
      S.scm.log = [];
      save();
    }
    if (!scmBox.clean) {
      scmBox.clean = 1;
      var ch = false; // passages that used to be split over several cards are now one card
      Object.keys(S.scm.slots || {}).forEach(function (k) {
        var sl = S.scm.slots[k];
        if (sl && sl.cards) {
          var f = sl.cards.filter(function (id) {
            return scmCard(id);
          });
          if (f.length !== sl.cards.length) {
            sl.cards = f;
            ch = true;
          }
        }
      });
      if (S.scm.queue) {
        var q = S.scm.queue.filter(function (id) {
          return scmCard(id);
        });
        if (q.length !== S.scm.queue.length) {
          S.scm.queue = q;
          ch = true;
        }
      }
      if (ch) save();
    }
    return S.scm;
  }
  function isoDay(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function sinceLabel(x) {
    if (!x) return '';
    if (/^\d{4}$/.test(x)) return x;
    var p = x.split('-');
    return +p[2] + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0];
  }
  function sinceVal(x) {
    return !x ? 0 : /^\d{4}$/.test(x) ? +x * 10000 : +x.replace(/-/g, '');
  }
  function slotLabel(k) {
    if (k === 'daily') return 'Daily';
    if (k === 'odd') return 'Odd';
    if (k === 'even') return 'Even';
    if (k.indexOf('wd') === 0) return WD[+k.slice(2)];
    return k;
  }
  function ordDay(n) {
    return (
      n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th')
    );
  }
  function packName(c) {
    return c.pack === 'NCC' ? 'New Creation Church' + (c.cat ? ' · ' + c.cat : '') : 'Pack ' + c.pack;
  }
  function cardRef(c) {
    return (
      (c.vv ? c.ref.split(':')[0] + ':' + c.vv : c.ref) +
      (c.of ? ' (card ' + c.part + ' of ' + c.of + ')' : '') +
      (c.label ? ' · ' + c.label : '')
    );
  }
  function whereIs(id) {
    var B = scmBox();
    for (var k in B.slots) if (B.slots[k] && B.slots[k].cards.indexOf(id) >= 0) return slotLabel(k);
    for (var n in B.nums)
      if (
        B.nums[n].some(function (e) {
          return e.cards.indexOf(id) >= 0;
        })
      )
        return 'Day ' + n;
    if ((B.queue || []).indexOf(id) >= 0) return 'Waiting to learn';
    return null;
  }
  function scmToday() {
    var B = scmBox(),
      d = new Date(),
      dm = d.getDate();
    return [
      {
        key: 'daily',
        title: 'Daily',
        note: 'The new verse. Read it aloud.',
        entries: B.slots.daily ? [B.slots.daily] : []
      },
      {
        key: dm % 2 ? 'odd' : 'even',
        title: dm % 2 ? 'Odd' : 'Even',
        note: 'Today is the ' + ordDay(dm) + '.',
        entries: B.slots[dm % 2 ? 'odd' : 'even'] ? [B.slots[dm % 2 ? 'odd' : 'even']] : []
      },
      {
        key: 'wd' + d.getDay(),
        title: WD[d.getDay()],
        note: '',
        entries: B.slots['wd' + d.getDay()] ? [B.slots['wd' + d.getDay()]] : []
      },
      { key: 'n' + dm, title: 'The ' + ordDay(dm), note: '', entries: B.nums[String(dm)] || [] }
    ];
  }
  function scmCount() {
    return scmToday().reduce(function (t, g) {
      return (
        t +
        g.entries.reduce(function (u, e) {
          return u + e.cards.length;
        }, 0)
      );
    }, 0);
  }
  function scmText(c) {
    return scmTextFor(c); // the ESV when this iPad has a key (11b-esv.js), else the KJV
  }
  function scmEsvWords(c) {
    var vs = esvOn() && esvCached(c.vv ? c.ref.split(':')[0] + ':' + c.vv : c.ref);
    return vs ? vsJoin(vs) : '';
  }
  function scmCardHTML(id, open, said) {
    var c = scmCard(id);
    if (!c) return '<div class="vcard"><span class="ref">' + esc(id) + '</span></div>';
    var shown = open || ui.showVerse[id];
    return (
      '<div class="vcard' +
      (said ? ' said' : '') +
      '"><div class="nav"><span class="ref">' +
      esc(cardRef(c)) +
      '</span>' +
      (open
        ? ''
        : '<button class="btn ghost small" data-act="showverse" data-v="' +
          id +
          '">' +
          (shown ? 'Hide the words' : 'Show the words') +
          '</button>') +
      '</div>' +
      (shown ? scmText(c) : '') +
      '</div>'
    );
  }
  function oldestOf(keys) {
    var B = scmBox(),
      best = keys[0],
      bv = Infinity;
    keys.forEach(function (k) {
      var e = B.slots[k];
      var v = e && e.cards.length ? sinceVal(e.since) : -1;
      if (v < bv) {
        bv = v;
        best = k;
      }
    });
    return best;
  }
  function scmMovePlan() {
    var B = scmBox(),
      p = ui.scmPlan;
    if (!p) {
      var wds = [];
      for (var k = 0; k < 7; k++) wds.push('wd' + k);
      var unused = (C.scm.bank || []).filter(function (c) {
        return !whereIs(c.id);
      });
      p = ui.scmPlan = {
        oe: oldestOf(['odd', 'even']),
        wd: oldestOf(wds),
        num: String(B.nextNum || 1),
        next: (B.queue && B.queue[0]) || (unused[0] && unused[0].id) || ''
      };
    }
    function sel(name, opts, val) {
      return (
        '<select data-act="scmplan" data-k="' +
        name +
        '" style="width:auto;max-width:100%">' +
        opts
          .map(function (o) {
            return (
              '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>'
            );
          })
          .join('') +
        '</select>'
      );
    }
    function names(e) {
      return e && e.cards.length
        ? e.cards
            .map(function (id) {
              var c = scmCard(id);
              return c ? c.ref : id;
            })
            .filter(function (x, i, a) {
              return a.indexOf(x) === i;
            })
            .join(', ')
        : 'empty';
    }
    var wdOpts = WD.map(function (n, k) {
      return ['wd' + k, n + ' (' + names(B.slots['wd' + k]) + ')'];
    });
    var numOpts = [];
    for (var n = 1; n <= 31; n++)
      numOpts.push([
        String(n),
        n +
          ' (' +
          (B.nums[String(n)] || []).length +
          ' card' +
          ((B.nums[String(n)] || []).length === 1 ? '' : 's') +
          ')'
      ]);
    var bankOpts = [['', 'Choose later']]
      .concat(
        (B.queue || []).map(function (id) {
          return [id, '★ ' + cardRef(scmCard(id))];
        })
      )
      .concat(
        (C.scm.bank || [])
          .filter(function (c) {
            return !whereIs(c.id);
          })
          .map(function (c) {
            return [c.id, packName(c) + ' · ' + cardRef(c)];
          })
      );
    return (
      '<div class="card" style="border:2px solid var(--who)"><h3 style="margin:0 0 8px">Moving the cards along</h3>' +
      '<p style="margin:0 0 6px">1. <b>' +
      esc(names(B.slots.daily)) +
      '</b> goes behind ' +
      sel(
        'oe',
        [
          ['odd', 'Odd (' + names(B.slots.odd) + ')'],
          ['even', 'Even (' + names(B.slots.even) + ')']
        ],
        p.oe
      ) +
      '</p>' +
      '<p style="margin:0 0 6px">2. <b>' +
      esc(names(B.slots[p.oe])) +
      '</b> goes behind ' +
      sel('wd', wdOpts, p.wd) +
      '</p>' +
      '<p style="margin:0 0 6px">3. <b>' +
      esc(names(B.slots[p.wd])) +
      '</b> goes behind number ' +
      sel('num', numOpts, p.num) +
      '</p>' +
      '<p style="margin:0 0 10px">4. The new Daily verse: ' +
      sel('next', bankOpts, p.next) +
      '</p>' +
      '<p class="small muted" style="margin:0 0 8px">The card that has been longest in Odd/Even and in the weekdays is suggested, and the next number in turn. Change any of them if you like.</p>' +
      '<div class="btns"><button class="btn" data-act="scmmove">Move the cards</button><button class="btn ghost" data-act="scmcancel">Not yet</button></div></div>'
    );
  }
  function versesSheet(tickId) {
    var B = scmBox();
    var view = ui.scmView || 'today';
    var dkey = isoDay();
    var said = (S.said[dkey] = S.said[dkey] || {});
    var body =
      '<div class="seg" role="group">' +
      [
        ['today', 'Today'],
        ['box', 'The box'],
        ['bank', 'Verse bank']
      ]
        .map(function (o) {
          return (
            '<button data-act="scmview" data-v="' +
            o[0] +
            '" aria-pressed="' +
            (view === o[0]) +
            '">' +
            o[1] +
            '</button>'
          );
        })
        .join('') +
      '</div>';
    if (view === 'today') {
      var d = new Date();
      body +=
        '<p class="small muted" style="margin:0">' +
        WD[d.getDay()] +
        ', ' +
        d.getDate() +
        ' ' +
        MONTHS[d.getMonth()] +
        (esvOn() ? ' · ESV' : ' · KJV') +
        '</p>';
      scmToday().forEach(function (g) {
        body +=
          '<div><div class="kicker" style="margin-bottom:4px">' +
          esc(g.title) +
          (g.note
            ? ' <span class="muted" style="text-transform:none;letter-spacing:0">· ' + esc(g.note) + '</span>'
            : '') +
          '</div>';
        var ids = [];
        g.entries.forEach(function (e) {
          ids = ids.concat(e.cards);
        });
        body += ids.length
          ? '<div style="display:flex;flex-direction:column;gap:8px">' +
            ids
              .map(function (id) {
                return scmCardHTML(id, g.key === 'daily', said[id]);
              })
              .join('') +
            '</div>'
          : '<p class="small muted" style="margin:0">No card here yet.</p>';
        body += '</div>';
      });
      if (ui.scmPlan || ui.scmMoving) body += scmMovePlan();
      else
        body +=
          '<div class="btns"><button class="btn ghost" data-act="scmknow">We know the Daily verse ›</button></div>';
      body += '<div class="btns">' + tickButton(tickId, 'Scripture memory done', 'We said our verses') + '</div>';
      body +=
        '<details class="card"><summary><b>How the box works</b></summary><ol style="margin:8px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:6px">' +
        C.scm.how
          .map(function (x) {
            return '<li>' + esc(x) + '</li>';
          })
          .join('') +
        '</ol></details>';
    } else if (view === 'box') {
      var rows = [
        ['daily', B.slots.daily],
        ['odd', B.slots.odd],
        ['even', B.slots.even]
      ];
      for (var k = 0; k < 7; k++) rows.push(['wd' + k, B.slots['wd' + k]]);
      function entryHTML(where, e, idx) {
        return (
          '<div class="vcard"><div class="nav"><span class="ref">' +
          e.cards
            .map(function (id) {
              var c = scmCard(id);
              return esc(c ? cardRef(c) : id);
            })
            .join('<br>') +
          '</span><span class="small muted">since ' +
          esc(sinceLabel(e.since)) +
          '</span></div>' +
          '<div class="btns" style="margin-top:6px"><button class="btn ghost small" data-act="scmdel" data-v="' +
          where +
          '" data-k="' +
          idx +
          '">' +
          (ui.scmDel === where + ':' + idx ? 'Tap again to take out' : 'Take out') +
          '</button></div></div>'
        );
      }
      body +=
        '<div class="card"><h3 style="margin:0 0 8px">Daily, Odd, Even and the week</h3>' +
        rows
          .map(function (r) {
            return (
              '<div style="margin:8px 0"><div class="kicker">' +
              esc(slotLabel(r[0])) +
              '</div>' +
              (r[1] && r[1].cards.length
                ? entryHTML(r[0], r[1], 0)
                : '<p class="small muted" style="margin:2px 0">Empty</p>') +
              '</div>'
            );
          })
          .join('') +
        '</div>';
      var nh = '';
      for (var n = 1; n <= 31; n++) {
        var es = B.nums[String(n)] || [];
        nh +=
          '<div style="margin:8px 0"><div class="kicker">' +
          n +
          (String(n) === String(B.nextNum)
            ? ' <span class="muted" style="text-transform:none">· next to fill</span>'
            : '') +
          '</div>' +
          (es.length
            ? es
                .map(function (e, i) {
                  return entryHTML('n' + n, e, i);
                })
                .join('')
            : '<p class="small muted" style="margin:2px 0">Empty</p>') +
          '</div>';
      }
      body +=
        '<details class="card"' +
        (ui.scmNumsOpen ? ' open' : '') +
        '><summary><b>The numbers, 1 to 31</b></summary>' +
        nh +
        '</details>';
      if (B.undo)
        body +=
          '<div class="card"><p style="margin:0 0 6px">The cards were last moved along on ' +
          esc(sinceLabel(B.undo.day)) +
          '.</p><button class="btn ghost small" data-act="scmundo">Undo that move</button></div>';
      var lost = [];
      var ST = C.scm.start;
      Object.keys(ST.slots).forEach(function (k) {
        var e = ST.slots[k];
        if (
          e &&
          e.cards.some(function (id) {
            return !whereIs(id);
          })
        )
          lost.push({ where: k, entry: e });
      });
      Object.keys(ST.nums).forEach(function (n) {
        ST.nums[n].forEach(function (e) {
          if (
            e.cards.some(function (id) {
              return !whereIs(id);
            })
          )
            lost.push({ where: 'n' + n, entry: e });
        });
      });
      if (lost.length)
        body +=
          '<div class="card"><h3 style="margin:0 0 6px">Missing from your box</h3><p class="small muted" style="margin:0 0 6px">These were in your box at the start and are not in it now.</p>' +
          lost
            .map(function (t) {
              return (
                '<div class="vcard"><div class="nav"><span class="ref">' +
                t.entry.cards
                  .map(function (id) {
                    var c = scmCard(id);
                    return esc(c ? cardRef(c) : id);
                  })
                  .join('<br>') +
                '</span><button class="btn small" data-act="scmrestore" data-v="' +
                t.where +
                '">Put back in ' +
                esc(t.where.indexOf('n') === 0 && t.where !== 'odd' ? t.where.slice(1) : slotLabel(t.where)) +
                '</button></div><p class="small muted" style="margin:4px 0 0">There since ' +
                esc(sinceLabel(t.entry.since)) +
                '.</p></div>'
              );
            })
            .join('') +
          '</div>';
      if ((B.trash || []).length)
        body +=
          '<div class="card"><h3 style="margin:0 0 6px">Taken out</h3>' +
          B.trash
            .map(function (t, i) {
              return (
                '<div class="vcard"><div class="nav"><span class="ref">' +
                t.entry.cards
                  .map(function (id) {
                    var c = scmCard(id);
                    return esc(c ? cardRef(c) : id);
                  })
                  .join('<br>') +
                '</span><button class="btn small" data-act="scmback" data-v="' +
                i +
                '">Put back in ' +
                esc(t.where.indexOf('n') === 0 && t.where !== 'odd' ? t.where.slice(1) : slotLabel(t.where)) +
                '</button></div><p class="small muted" style="margin:4px 0 0">Was there since ' +
                esc(sinceLabel(t.entry.since)) +
                '; taken out ' +
                esc(sinceLabel(t.out)) +
                '.</p></div>'
              );
            })
            .join('') +
          '</div>';
      body +=
        '<div class="card"><h3 style="margin:0 0 6px">Put in a verse you already know</h3><div class="btns"><select id="scm-add-card" style="max-width:100%">' +
        (C.scm.bank || [])
          .filter(function (c) {
            return !whereIs(c.id);
          })
          .map(function (c) {
            return '<option value="' + c.id + '">' + esc(packName(c)) + ' · ' + esc(cardRef(c)) + '</option>';
          })
          .join('') +
        '</select><select id="scm-add-where" style="width:auto">' +
        (function () {
          var o = '';
          for (var n = 1; n <= 31; n++) o += '<option value="n' + n + '">Behind ' + n + '</option>';
          WD.forEach(function (w, k) {
            o += '<option value="wd' + k + '">' + w + '</option>';
          });
          return (
            o + '<option value="odd">Odd</option><option value="even">Even</option><option value="daily">Daily</option>'
          );
        })() +
        '</select><button class="btn small" data-act="scmadd">Put it in</button></div></div>';
    } else {
      var q = (ui.scmQ || '').toLowerCase(),
        pk = ui.scmPack || '';
      body +=
        '<div class="btns"><input type="search" id="scm-q" data-act="scmq" placeholder="Search, e.g. Proverbs or love" value="' +
        esc(ui.scmQ || '') +
        '" style="flex:1;min-width:160px"><select data-act="scmpack" style="width:auto"><option value="">All packs</option>' +
        (function () {
          var o = '';
          for (var i = 1; i <= 12; i++)
            o += '<option value="' + i + '"' + (String(i) === pk ? ' selected' : '') + '>Pack ' + i + '</option>';
          o += '<option value="NCC"' + (pk === 'NCC' ? ' selected' : '') + '>New Creation Church</option>';
          return o;
        })() +
        '</select></div>';
      if ((B.queue || []).length)
        body +=
          '<p class="small" style="margin:0"><b>Waiting to learn:</b> ' +
          B.queue
            .map(function (id) {
              return esc(scmCard(id) ? cardRef(scmCard(id)) : id);
            })
            .join('; ') +
          '</p>';
      var list = (C.scm.bank || []).filter(function (c) {
        return (
          (!pk || String(c.pack) === pk) &&
          (!q || (c.ref + ' ' + c.text + ' ' + scmEsvWords(c) + ' ' + (c.label || '') + ' ' + (c.cat || '')).toLowerCase().indexOf(q) >= 0)
        );
      });
      body +=
        '<div style="display:flex;flex-direction:column;gap:8px">' +
        list
          .slice(0, 120)
          .map(function (c) {
            var w = whereIs(c.id);
            return (
              '<details class="vcard"><summary><span class="ref">' +
              esc(cardRef(c)) +
              '</span> <span class="small muted">' +
              esc(packName(c)) +
              (w ? ' · ' + esc(w) : '') +
              '</span></summary>' +
              scmText(c) +
              (w
                ? ''
                : '<div class="btns" style="margin-top:6px"><button class="btn small" data-act="scmqueue" data-v="' +
                  c.id +
                  '">Learn this next</button></div>') +
              '</details>'
            );
          })
          .join('') +
        '</div>';
      if (list.length > 120) body += '<p class="small muted">Showing the first 120. Search to narrow it down.</p>';
    }
    body += esvOn()
      ? '<p class="small muted">' +
        esc(C.scm.src.replace(/^Verses in the King James Version \(public domain\)\. /, '')) +
        '</p>' +
        esvNoticeHTML()
      : '<p class="small muted">' + esc(C.scm.src) + '</p>';
    return { title: 'Scripture memory', who: 'together', body: body };
  }

