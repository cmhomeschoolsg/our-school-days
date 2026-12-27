  // ---------- 拼音 over Chinese instructions and questions (27 Dec 2026: the older girl could not read some of them) ----------
  // Every Chinese instruction, question, button and heading gets its pinyin on top by itself, on every page, when the
  // page is shown; nothing has to be typed in the page's own text. Mum can turn it off in Grown-ups › Pinyin ("ins").
  // Left without it on purpose: reading texts that have their own pinyin switch (.ruby), passages for copywork and
  // dictation, 识字 characters she is being tested on, the 朗读 passage, and a word whose pinyin is the answer
  // (put data-nopy on any part that must stay bare).
  var PYX_HAN = /[㐀-鿿]+/;
  var PYX_SKIP = '.emoji,.tzg,.cw-u,.cw-prev,[class*="zi-"],ruby,.ruby,.py,.pyl,.zh-line,textarea,select,input,script,style,svg,iframe,[data-nopy],[contenteditable]';
  var PYX_NOT = { settings: 1, work: 1, report: 1, psqmark: 1, pin: 1, ltmins: 1, dayed: 1, pick: 1 }; // Mum's own pages
  // A question about a sound or a tone: the characters it asks about, in “ ”, stay bare.
  var PYX_SOUND = /第几声|平舌|翘舌|[a-z] ?还是/;
  // Words the pinyin library reads wrongly in our own wording (the reading is for the whole phrase, one per character).
  // To mend another: add 'the phrase': 'its pinyin' here.
  var PYX_FIX = {
    车长: 'chē zhǎng', 长什么: 'zhǎng shén me', 长得: 'zhǎng de', 中间: 'zhōng jiān', 声量: 'shēng liàng', 夹菜: 'jiā cài',
    差点: 'chà diǎn', 倒一杯: 'dào yì bēi', 倒车: 'dào chē', 重写: 'chóng xiě', 重读: 'chóng dú', 更生动: 'gèng shēng dòng',
    空两格: 'kòng liǎng gé', 一句读: 'yí jù dú', 好好学习: 'hǎo hǎo xué xí', 睡不着: 'shuì bù zháo',
    背到: 'bēi dào', 背回: 'bēi huí', 背上车: 'bēi shàng chē', 背他: 'bēi tā', 背起: 'bēi qǐ', 背二十: 'bēi èr shí',
    得满头: 'de mǎn tóu', 教学生: 'jiāo xué shēng', 种上: 'zhòng shàng', 还书: 'huán shū', 还瓶子: 'huán píng zi', 还碗: 'huán wǎn'
  };
  // Little words that change with their neighbours: b = the character before, n = the one after ('' at an end).
  var PYX_RULE = {
    得: function (b, n) {
      if (!b) return n && !/[到分第]/.test(n) ? 'de' : 'dé';
      if (n === '到' && /[看找做听买吃想办]/.test(b)) return 'de';
      return /[获取夺难值赢心所不]/.test(b) || (n && /[到了分满零第]/.test(n) && !/[觉记懂显变认]/.test(b)) ? 'dé' : 'de';
    },
    地: function (b, n) {
      if (!b && !n) return 'dì';
      return /[方点上下区铁球图板址带毯震位理里]/.test(n) || /[草湿的各当土工场陆内外天基营何]/.test(b) ? 'dì' : 'de';
    },
    了: function (b, n) {
      return (n && /[解结]/.test(n) && b !== '为') || b === '不' ? 'liǎo' : 'le';
    },
    只: function (b) {
      return b && /[一二两三四五六七八九十几这那每船]/.test(b) ? 'zhī' : 'zhǐ';
    },
    子: function (b, n) {
      return !b || /[电女男亲孔王父母弟君才]/.test(b) || n === '女' ? 'zǐ' : 'zi';
    },
    教: function (b, n) {
      return n && !/[练育室学师材训科堂授]/.test(n) && b !== '请' && b !== '说' ? 'jiāo' : b || n ? 'jiào' : 'jiāo';
    }
  };
  function pyxRead(t) {
    var cs = Array.from(t);
    var a = window.pinyinPro.pinyin(t, { type: 'array' });
    if (a.length !== cs.length) return null;
    cs.forEach(function (c, i) {
      if (PYX_RULE[c]) a[i] = PYX_RULE[c](cs[i - 1] || '', cs[i + 1] || '');
    });
    Object.keys(PYX_FIX).forEach(function (w) {
      for (var k = t.indexOf(w); k > -1; k = t.indexOf(w, k + 1))
        PYX_FIX[w].split(' ').forEach(function (p, i) {
          a[k + i] = p;
        });
    });
    return a;
  }
  function pyxRun(t) {
    var a = pyxRead(t);
    if (!a) return esc(t);
    return Array.from(t)
      .map(function (c, i) {
        return '<ruby class="pyx">' + esc(c) + '<rt>' + esc(a[i]) + '</rt></ruby>';
      })
      .join('');
  }
  function pyxHTML(t) {
    var bare = PYX_SOUND.test(t);
    return t
      .split(bare ? /(“[^”]*”)/ : /(?!)/)
      .map(function (s) {
        if (bare && s.charAt(0) === '“') return '<span data-nopy>' + esc(s) + '</span>'; // marked, so a second pass leaves it too
        return s
          .split(/([㐀-鿿]+)/)
          .map(function (r) {
            return PYX_HAN.test(r) ? pyxRun(r) : esc(r);
          })
          .join('');
      })
      .join('');
  }
  function pyx(root) {
    if (!root || !root.isConnected || !pyOn('ins')) return;
    if (root.nodeType !== 1) root = root.parentElement;
    if (!root || !PYX_HAN.test(root.textContent)) return;
    if (ui.sheet && PYX_NOT[ui.sheet.split(':')[0]] && root.closest('.scrim')) return;
    if (!window.pinyinPro) {
      pinyinReady(function () {
        if (window.pinyinPro) pyx(root);
      });
      return;
    }
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null),
      list = [],
      n;
    while ((n = w.nextNode())) if (PYX_HAN.test(n.nodeValue) && !n.parentElement.closest(PYX_SKIP)) list.push(n);
    list.forEach(function (t) {
      var s = document.createElement('span');
      s.className = 'pyxs';
      s.innerHTML = pyxHTML(t.nodeValue);
      t.replaceWith(s);
    });
  }
  // whatever is put on the page later (a loaded text, a small message, a new part of the list)
  if (window.MutationObserver)
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        m.addedNodes.forEach(function (n) {
          if (n.nodeType === 3 || (n.nodeType === 1 && !/\bpyx/.test(n.className))) pyx(n);
        });
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
