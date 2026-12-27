  // ---------- read aloud (the younger girl) ----------
  // The younger girl can't read on her own yet, so on her pages the tablet's own voice reads the words to her:
  // 🔊 at the top reads the page from what is on the screen, and tapping any words reads from there
  // to the end of that card (tapping one Chinese character says just that character).
  // Chinese is read with a Chinese voice, English with an English one; pinyin is never read out.
  // It is the iPad's built-in speech: free, works offline, nothing leaves the iPad. The words on the page are never changed.
  // Pages that are not hers to listen to: pages that already have their own 🔊 (maths, 识字), and Mum's pages.
  // The Bible page is left out too (Mum's ask, 17 Dec 2026): a stray tap there started the voice and moved
  // her away from her 📍 place; there the taps are for marking where you stopped.
  // In the reading lessons a tapped word is said on its own, and 🔊 Hear it says the word she is learning.
  var SAY_NOT = {
    btp: 1,
    bible: 1,
    btm: 1,
    zi: 1,
    ms: 1,
    settings: 1,
    pin: 1,
    work: 1,
    report: 1,
    dayed: 1
  };
  var SAY_SKIP = 'button,a,input,select,textarea,script,style,rt,rp,svg,canvas,iframe,div.py,.py>b,.verse-num,.vn,sup,.no-say,[aria-hidden="true"]';
  var SAY_TAP_NOT = 'button,a,input,select,textarea,label,summary,canvas,svg,iframe,.btn,.iconbtn,.seg,[data-act]:not(.scrim)';
  var SAY_CONT_SKIP = '.muted,.en,.kicker,summary,.list,figcaption';
  var sayRun = { gen: 0, on: false, el: null, keep: [] };

  function sayFor(name, r) {
    if (!window.speechSynthesis || SAY_NOT[String(name).split(':')[0]]) return false;
    return ui.tab === 'emily' || (r && r.who === 'emily');
  }
  function sayHeadBtn() {
    return '<button class="iconbtn" data-act="say-all" aria-label="Read to me" title="Read to me">🔊</button>';
  }

  function sayInline(d) {
    return /^(inline|ruby|contents)/.test(d);
  }
  // The words of the page, in reading order, grouped by the paragraph, line or poem they belong to.
  function sayBlocks(box) {
    var out = [],
      disp = new Map(),
      w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, null),
      n,
      last = null;
    function dOf(el) {
      var d = disp.get(el);
      if (d === undefined) {
        d = getComputedStyle(el).display;
        disp.set(el, d);
      }
      return d;
    }
    function blockOf(el) {
      while (el && el !== box) {
        var d = dOf(el);
        var up = el.parentElement;
        // a block inside an inline box (each character with its pinyin above it) belongs to the line around it
        if (!sayInline(d) && !(up && up !== box && sayInline(dOf(up)))) return el;
        el = up;
      }
      return box;
    }
    while ((n = w.nextNode())) {
      var p = n.parentElement;
      if (!p || !n.nodeValue.trim() || p.closest(SAY_SKIP)) continue;
      if (!p.getClientRects().length || getComputedStyle(p).visibility === 'hidden') continue;
      if (sayPinyin(n.nodeValue)) continue;
      var b = blockOf(p);
      // words in two different tags (verses side by side) still need a space between them
      if (last && last.el === b)
        last.t += (/[A-Za-z0-9.,;:!?'"’”)]$/.test(last.t) && /^[A-Za-z0-9‘“"'(]/.test(n.nodeValue) && p !== last.p ? ' ' : '') + n.nodeValue;
      else out.push((last = { el: b, t: n.nodeValue }));
      last.p = p;
    }
    return out;
  }

  var SAY_HAN = /[㐀-鿿豈-﫿]/;
  var SAY_TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i;
  // pinyin on its own (a line or word of it): not read out
  function sayPinyin(t) {
    if (SAY_HAN.test(t) || !SAY_TONE.test(t)) return false;
    var ws = t.split(/\s+/).filter(Boolean);
    return (
      ws.filter(function (w) {
        return SAY_TONE.test(w);
      }).length *
        2 >=
      ws.length
    );
  }
  // Split a piece of text into Chinese and English parts, each read with its own voice.
  function sayParts(text, poemish) {
    var lines = poemish ? text.split(/\n+/) : [text.replace(/\s*\n\s*/g, ' ')];
    var out = [];
    lines.forEach(function (line) {
      var runs = [],
        re = /([㐀-鿿豈-﫿　-〿＀-￯]+)|([^㐀-鿿豈-﫿　-〿＀-￯]+)/g,
        m;
      while ((m = re.exec(line))) runs.push({ zh: !!m[1], t: m[0] });
      // numbers and marks between Chinese words go with the Chinese; pinyin is not read
      var merged = [];
      runs.forEach(function (r) {
        if (!r.zh && SAY_TONE.test(r.t)) {
          // a line of pinyin is left out; a pinyin word beside an English meaning is left out on its own
          var ws = r.t.split(/\s+/).filter(Boolean),
            toned = ws.filter(function (w) {
              return SAY_TONE.test(w);
            }).length;
          r.t =
            toned * 2 >= ws.length
              ? ' '
              : r.t
                  .split(/(\s+)/)
                  .filter(function (w) {
                    return !SAY_TONE.test(w);
                  })
                  .join('');
        }
        if (!r.zh && !/[A-Za-z]/.test(r.t)) {
          var prev = merged[merged.length - 1];
          if (prev) prev.t += r.t;
          else merged.push({ zh: false, t: r.t, loose: true });
          return;
        }
        var pv = merged[merged.length - 1];
        if (pv && pv.loose) {
          pv.zh = r.zh;
          pv.t += r.t;
          pv.loose = false;
        } else if (pv && pv.zh === r.zh) pv.t += r.t;
        else merged.push({ zh: r.zh, t: r.t });
      });
      merged.forEach(function (r) {
        var t = r.t.replace(/\p{Extended_Pictographic}\uFE0F?/gu, ' ').replace(/\s+/g, ' ').trim();
        if (!/[A-Za-z0-9㐀-鿿豈-﫿]/.test(t)) return;
        // long paragraphs are said a sentence or two at a time, so no voice cuts off halfway
        var bits = t.match(r.zh ? /[^。！？；]+[。！？；」”]*/g : /[^.!?;]+[.!?;'"’”)]*\s*/g) || [t],
          cur = '';
        bits.forEach(function (b) {
          if (cur && (cur + b).length > 180) {
            out.push({ zh: r.zh, t: cur.trim() });
            cur = '';
          }
          cur += b;
        });
        if (cur.trim()) out.push({ zh: r.zh, t: cur.trim() });
      });
    });
    return out;
  }

  // Which voice: the one Mum chose on this iPad (Grown-ups › Read-aloud voices), otherwise the most natural one
  // the iPad has. Downloaded "Enhanced" and "Premium" voices sound much more natural than the small built-in ones.
  // The joke voices and the old robotic ones are never used.
  var sayV = {};
  function sayAll0() {
    try {
      return (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    } catch (e) {
      return [];
    }
  }
  function sayLangOk(v, zh) {
    var l = String(v.lang).replace('_', '-');
    return zh ? /^(zh|cmn)/i.test(l) && !/HK|yue/i.test(l) : /^en/i.test(l);
  }
  function sayOdd(v) {
    return /eloquence|speech\.synthesis\.voice|novelty/i.test(v.voiceURI || '') ||
      /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Kathy|Ralph|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/.test(v.name || '');
  }
  function sayQual(v) {
    var t = (v.voiceURI || '') + ' ' + (v.name || '');
    return /premium/i.test(t) ? 3 : /enhanced|neural|natural/i.test(t) ? 2 : 1;
  }
  function sayQualName(v) {
    return ['', 'basic', 'better (Enhanced)', 'best (Premium)'][sayQual(v)];
  }
  // this language's voices, best first: quality, then the accent we prefer, then voices on the iPad itself
  function sayVoices(zh) {
    var pref = zh ? [/zh-CN|zh-Hans|zh-SG|cmn/i, /zh-TW/i] : [/en-GB/i, /en-SG|en-AU|en-IE|en-NZ/i, /en-US/i];
    var rank = function (v) {
      var l = String(v.lang).replace('_', '-'),
        a = pref.length;
      for (var i = 0; i < pref.length; i++)
        if (pref[i].test(l)) {
          a = i;
          break;
        }
      return sayQual(v) * 100 - a * 10 + (v.localService ? 1 : 0);
    };
    return sayAll0()
      .filter(function (v) {
        return sayLangOk(v, zh) && !sayOdd(v);
      })
      .sort(function (x, y) {
        return rank(y) - rank(x);
      });
  }
  function sayChosen(zh) {
    try {
      return localStorage.getItem('sayVoice_' + (zh ? 'zh' : 'en')) || '';
    } catch (e) {
      return '';
    }
  }
  function sayVoice(zh) {
    var k = zh ? 'zh' : 'en';
    if (sayV[k]) return sayV[k];
    var want = sayChosen(zh),
      all = sayAll0(),
      v =
        (want &&
          all.filter(function (x) {
            return x.voiceURI === want;
          })[0]) ||
        sayVoices(zh)[0] ||
        null;
    if (v) sayV[k] = v;
    return v;
  }
  // the other 🔊 buttons in the app (maths, 识字) use the same voices
  window.SDsayVoice = sayVoice;
  if (window.speechSynthesis && speechSynthesis.addEventListener)
    speechSynthesis.addEventListener('voiceschanged', function () {
      sayV = {};
      if (ui.sheet === 'settings' && document.querySelector('[data-sayvoice]') && !document.querySelector('[data-sayvoice] option'))
        refreshSheet();
    });

  // Grown-ups › Read-aloud voices: pick the English and the Chinese voice on this iPad, and try them.
  function sayVoiceCard() {
    if (!window.speechSynthesis) return '';
    var sel = function (zh) {
      var vs = sayVoices(zh),
        cur = sayVoice(zh);
      if (!vs.length) return '<p class="small muted" style="margin:0">No ' + (zh ? 'Chinese' : 'English') + ' voice on this iPad yet.</p>';
      return (
        '<select data-sayvoice="' + (zh ? 'zh' : 'en') + '" style="max-width:100%;font-size:16px;padding:6px">' +
        vs
          .map(function (v) {
            return (
              '<option value="' + esc(v.voiceURI) + '"' + (cur && cur.voiceURI === v.voiceURI ? ' selected' : '') + '>' +
              esc(v.name.replace(/\s*\((Enhanced|Premium)\)/i, '') + ' · ' + v.lang + ' · ' + sayQualName(v)) +
              '</option>'
            );
          })
          .join('') +
        '</select>'
      );
    };
    var noGood = function (zh) {
      return sayVoices(zh).some(function (v) {
        return sayQual(v) > 1;
      });
    };
    return (
      '<div class="card"><h3>🔊 Read-aloud voices (this iPad)</h3><p class="small muted" style="margin:0 0 8px">The voices that read ' + NM.emily + '\'s pages to her. They are the iPad\'s own voices: free, and they work without internet.</p>' +
      '<p style="margin:0 0 4px"><b>English</b></p><div class="btns" style="margin:0 0 10px">' + sel(false) +
      '<button class="btn ghost small" data-act="say-try" data-v="en">▶ Try</button></div>' +
      '<p style="margin:0 0 4px"><b>中文 · Chinese</b></p><div class="btns" style="margin:0 0 10px">' + sel(true) +
      '<button class="btn ghost small" data-act="say-try" data-v="zh">▶ Try</button></div>' +
      (noGood(false) && noGood(true)
        ? ''
        : '<p class="small muted" style="margin:0">For a more natural voice, download one on the iPad: Settings › Accessibility › Spoken Content › Voices, then English or Chinese, and pick a voice marked Enhanced or Premium (it downloads once). Then close and reopen this app and choose it here.</p>') +
      '</div>'
    );
  }
  function sayTry(zh) {
    sayQueue([
      {
        el: null,
        parts: [zh ? { zh: true, t: '床前明月光，疑是地上霜。' } : { zh: false, t: 'There was once a little Kid whose growing horns made him think he was a grown-up Billy Goat.' }]
      }
    ]);
  }
  document.addEventListener('change', function (e) {
    var el = e.target,
      k = el && el.getAttribute && el.getAttribute('data-sayvoice');
    if (!k) return;
    try {
      localStorage.setItem('sayVoice_' + k, el.value);
    } catch (er) {}
    sayV = {};
    sayTry(k === 'zh');
  });

  function sayMark(el) {
    if (sayRun.el && sayRun.el !== el) sayRun.el.classList.remove('saying');
    sayRun.el = el;
    if (!el) return;
    el.classList.add('saying');
    var r = el.getBoundingClientRect();
    if (r.top < 70 || r.bottom > window.innerHeight - 20)
      try {
        el.scrollIntoView({ block: r.height > window.innerHeight * 0.6 ? 'start' : 'center', behavior: 'smooth' });
      } catch (e) {}
  }
  function sayBtnShow(on) {
    var b = document.querySelector('.sheet-head [data-act="say-all"]');
    if (b) {
      b.textContent = on ? '⏹' : '🔊';
      b.setAttribute('aria-label', on ? 'Stop reading' : 'Read to me');
      b.classList.toggle('on', on);
    }
  }
  // Stop our reading only: other voices (maths, 识字) look after themselves.
  function sayStop() {
    if (!sayRun.on) return;
    sayRun.gen++;
    sayRun.on = false;
    sayRun.keep = [];
    try {
      speechSynthesis.cancel();
    } catch (e) {}
    sayMark(null);
    sayBtnShow(false);
  }
  // Read a list of { el, parts } one after the other.
  function sayQueue(items) {
    var ss = window.speechSynthesis;
    if (!ss) {
      toast('This tablet has no voice for reading.');
      return;
    }
    sayStop();
    try {
      ss.cancel();
    } catch (e) {}
    var q = [];
    items.forEach(function (it) {
      it.parts.forEach(function (p) {
        q.push({ el: it.el, p: p });
      });
    });
    if (!q.length) return;
    var gen = ++sayRun.gen,
      k = 0;
    sayRun.on = true;
    sayBtnShow(true);
    var next = function () {
      if (gen !== sayRun.gen) return;
      if (k >= q.length) {
        sayRun.on = false;
        sayMark(null);
        sayBtnShow(false);
        return;
      }
      var x = q[k++];
      // the iPad voice clips a very short Chinese phrase unless it ends with a stop
      var t = x.p.zh && !/[。！？，；」”]$/.test(x.p.t) ? x.p.t + '。' : x.p.t;
      var u = new SpeechSynthesisUtterance(t),
        v = sayVoice(x.p.zh);
      u.lang = v ? v.lang : x.p.zh ? 'zh-CN' : 'en-GB';
      if (v) u.voice = v;
      u.rate = x.p.slow ? 0.75 : x.p.zh ? 0.85 : 0.9;
      // Safari can drop an utterance halfway if nothing holds on to it
      sayRun.keep = sayRun.keep.concat([u]).slice(-4);
      u.onend = function () {
        setTimeout(next, x.p.zh ? 220 : 120);
      };
      u.onerror = function (e) {
        if (e && (e.error === 'interrupted' || e.error === 'canceled')) return;
        setTimeout(next, 50);
      };
      if (x.el) sayMark(x.el);
      ss.speak(u);
    };
    next();
  }

  // Tapped words: read from there to the end of that card. 🔊: read on to the end of the page,
  // leaving out notes for Mum, lists to pick from and anything folded away.
  function sayFrom(blocks, i, tapped) {
    // reading lessons: a tapped word (or line) is said on its own, slowly
    if (tapped && blocks[i].el.closest('.rd-col,.rd-big,.rd-strip,.rd-slots')) {
      sayWord(blocks[i].t, blocks[i].el);
      return;
    }
    var start = blocks[i],
      sec = tapped ? start.el.closest('.card,details,.zh-col') : null,
      inDet = start.el.closest('details'),
      items = [];
    for (var j = i; j < blocks.length; j++) {
      var b = blocks[j];
      if (j > i) {
        if (sec && !sec.contains(b.el)) break;
        if (tapped && !sec && b.el.closest('.card,details')) break;
        if (b.el.closest(SAY_CONT_SKIP)) continue;
        if (!tapped && b.el.closest('details') && b.el.closest('details') !== inDet) continue;
      } else if (!tapped && b.el.closest(SAY_CONT_SKIP)) continue;
      var poemish = /pre/.test(getComputedStyle(b.el).whiteSpace);
      items.push({ el: b.el, parts: sayParts(b.t, poemish) });
    }
    sayQueue(items);
  }

  // one word or line, said slowly (reading lessons)
  function sayWord(t, el) {
    var parts = sayParts(String(t || ''), false);
    parts.forEach(function (p) {
      p.slow = true;
    });
    sayQueue([{ el: el || null, parts: parts }]);
  }
  function sayWordBtn(t, label) {
    return (
      '<button class="btn ghost small" data-act="say-word" data-v="' + esc(t) + '">🔊 ' + (label || 'Hear it') + '</button>'
    );
  }

  // 🔊 at the top: read from the first words on the screen to the end of the page.
  function sayAll() {
    if (sayRun.on) {
      sayStop();
      return;
    }
    var body = document.querySelector('.scrim .sheet-body');
    if (!body) return;
    var blocks = sayBlocks(body),
      head = document.querySelector('.scrim .sheet-head'),
      top = head ? head.getBoundingClientRect().bottom + 4 : 0;
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      if (b.el.closest(SAY_CONT_SKIP)) continue;
      if (b.el.getBoundingClientRect().bottom > top) break;
    }
    if (i >= blocks.length) i = 0;
    if (!blocks.length) return;
    if (!sayAll.told) {
      sayAll.told = true;
      toast('Tap any words to hear them');
    }
    sayFrom(blocks, i, false);
  }

  // Tapping words on the younger girl's page reads them.
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var body = t.closest('.scrim .sheet-body');
    if (!body || !body.hasAttribute('data-say') || t.closest(SAY_TAP_NOT)) return;
    // one Chinese character with its pinyin: say just that character
    var py = t.closest('.py');
    if (py && !py.matches('div.py')) {
      var ch = (py.querySelector('i') || py).textContent.trim();
      if (SAY_HAN.test(ch)) {
        sayQueue([{ el: py, parts: [{ zh: true, t: ch }] }]);
        return;
      }
    }
    if (t.closest(SAY_SKIP)) return;
    var blocks = sayBlocks(body);
    // the deepest block holding the tap
    var best = -1;
    for (var j = 0; j < blocks.length; j++)
      if (blocks[j].el === t || blocks[j].el.contains(t)) {
        if (best < 0 || blocks[best].el.contains(blocks[j].el)) best = j;
      }
    if (best < 0) return;
    sayFrom(blocks, best, true);
  });
