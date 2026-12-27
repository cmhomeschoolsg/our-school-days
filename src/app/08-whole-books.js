  // ---------- whole books: Aesop, 中国寓言, Blue Fairy Book, Our Island Story, Elementary Geography ----------
  var BK = window.BOOKS || {};
  // The older girl reads the same Chinese books herself, with her own place in each book.
  ['zh', 'xgw', 'cy', 'jr', 'ssj', 'sj', 'ss', 'qjs', 'gs', 'sh'].forEach(function (k) {
    if (BK[k] && !BK[k + 'E'])
      BK[k + 'E'] = {
        label: BK[k].label,
        book: BK[k].book,
        unit: BK[k].unit,
        source: BK[k].source,
        items: BK[k].items
      };
  });
  // The older girl reads Our Island Story too, with her own place in it.
  if (BK.island && !BK.islandE)
    BK.islandE = {
      label: BK.island.label,
      book: BK.island.book,
      author: BK.island.author,
      unit: BK.island.unit,
      source: BK.island.source,
      items: BK.island.items,
      who: 'emma'
    };
  var ZH_BOOK = /^(zh|xgw|cy|jr|ssj|sj|ss|qjs|gs|sh)E?$/;
  var ZH_EN = [
    "A farmer in the state of Song had a tree stump in his field. A hare running past hit the stump, broke its neck and died. So the farmer put down his plough and waited by the stump, hoping to get another hare. He never got one, and all Song laughed at him. Han Feizi says that ruling today's people with the old kings' ways is the same kind of thing as waiting by the stump.",
    'A man of Song worried that his young rice plants were growing too slowly, so he pulled each one up a little. He came home worn out and said, "I am so tired today! I helped the plants grow." His son ran to look, and the plants had all withered. Mencius says that few people do not try to hurry their plants: some give up and do not even weed them, and some pull them up, which does no good and does them harm.',
    'A man of Chu was crossing the river when his sword fell from the boat into the water. He quickly cut a mark on the side of the boat and said, "This is where my sword fell." When the boat stopped, he jumped into the water at the mark to look for it. The boat had moved, but the sword had not.',
    'When the house of Fan fell, a man found a great bell and wanted to carry it off, but it was too big. He smashed it with a hammer, and it rang out. Afraid that others would hear and take it, he covered his own ears.',
    'A man of Chu who sold shields and spears boasted that his shield was so strong nothing could pierce it, and that his spear was so sharp it could pierce anything. Someone asked, "What if your spear struck your shield?" He had no answer.',
    'A man of Zheng measured his foot at home to buy shoes, then left the measurement on his seat. At the market he found he had forgotten it and went home to fetch it. By the time he came back the market had closed. Someone asked why he did not just try the shoes on. He said he trusted the measurement more than his own feet.',
    'A man in Chu gave his servants a jug of wine. They agreed that whoever drew a snake on the ground first would drink it. The first to finish held the jug in his left hand and began adding feet to his snake with his right. Before he was done, another man finished, took the jug and said, "Snakes have no feet! How can you give it feet?" and drank the wine.',
    'A tiger caught a fox. The fox said Heaven had made him leader of all the animals, and told the tiger to walk behind him and see. Every animal that saw them ran away. The tiger did not know they were afraid of him, and thought they were afraid of the fox.',
    'A clam opened its shell in the sun and a snipe pecked at it, so the clam shut on the bird\'s beak. The snipe said, "If it doesn\'t rain today or tomorrow, there will be a dead clam." The clam said, "If I don\'t let you go today or tomorrow, there will be a dead snipe." Neither would let go, and a fisherman came by and caught them both.',
    'King Xuan of Qi liked to hear the yu played by three hundred musicians together. Mr. Nanguo asked to play for him and was paid like the others. When the king died, the next king liked to hear them play one at a time, and Mr. Nanguo ran away.',
    'A man of Chu went to Zheng to sell a pearl. He made a box for it of precious wood, perfumed it and decorated it with jewels and jade. A man of Zheng bought the box and gave back the pearl. The man of Chu was good at selling boxes, but not at selling pearls.',
    'Lord Ye loved dragons and had them painted and carved all over his house. A real dragon heard of it and came down, putting its head in at the window and its tail into the hall. Lord Ye ran away in terror. He did not really love dragons, only things that looked like dragons.',
    "A man lost his axe and suspected his neighbour's son. The way the boy walked, his face, his words and everything he did looked like a thief's. Later the man found the axe while digging in the valley. When he saw the boy again, nothing he did looked like a thief's at all.",
    'A young man from Shouling went to Handan to learn the way people walked there. He did not learn it, forgot his own way of walking too, and had to crawl home.',
    'An old man of Song loved his monkeys, but food ran short. He said, "I\'ll give you three acorns in the morning and four in the evening." The monkeys stood up in anger. Then he said, "Four in the morning and three in the evening." The monkeys lay down, pleased. Nothing had really changed, yet they were angry and then happy.',
    'A man was driving north, though he wanted to go to Chu in the south. He said his horse was good, he had plenty of money and his driver was skilled. "The better these are," he was told, "the farther you will be from Chu."',
    'Geng Lei told the King of Wei he could bring down a bird just by pulling his bowstring. A wild goose flew over from the east, he plucked the string, and it fell. He explained that it flew slowly and cried sadly, because an old wound hurt and it had long been away from its flock. At the sound of the string it flew up in fright, the wound opened, and it fell.',
    'A man of Qi worried that the sky would fall and the earth would sink, so much that he could not eat or sleep. Another man went to explain that the sky is only gathered air, the sun, moon and stars are only shining things in it, and the earth is only heaped-up soil. Both men were relieved and very happy.',
    "Zengzi's wife was going to market and their son cried to go with her. She told him to go home and she would kill the pig for him when she came back. When she returned, Zengzi went to catch the pig. She said she had only been joking. Zengzi said a parent must not joke like that with a child: if a mother deceives her child, the child learns to deceive and stops trusting her. So he killed the pig and cooked it for the boy.",
    'Yi Qiu was the best go player in the land. He taught two pupils. One gave it his whole attention and listened only to Yi Qiu. The other listened too, but kept thinking that a swan was coming and of taking his bow to shoot it. He did not learn as well as the first. Was it because he was less clever? No, it was not.',
    'An old man near the border lost his horse, which ran off to the Hu people. When people came to comfort him, his father said, "Who says this is not good luck?" Months later the horse came back with a fine Hu horse. When people congratulated him, the father said, "Who says this is not bad luck?" His son loved riding, fell and broke his leg. People came to comfort him, and the father said, "Who says this is not good luck?" A year later the Hu invaded, the strong young men all went to fight, and nine in ten of the border people died. Because the son was lame, father and son were both spared.',
    'Confucius met two boys arguing about the sun. One said it is nearer at sunrise, because it looks as big as a carriage cover then and as small as a plate at noon. The other said it is nearer at noon, because sunrise feels cool and noon feels as hot as putting your hand in hot water. Confucius could not say who was right, and the boys laughed, "Who says you know so much?"',
    'A frog in a shallow well boasted to a great turtle from the Eastern Sea how happy he was in his little well, and invited him in. The turtle could not even get one leg in. He told the frog that the sea was so wide and deep that years of floods or droughts never changed it. The frog was astonished and did not know what to say.',
    'There had never been a donkey in Qian until someone brought one by boat and left it at the foot of a hill. A tiger thought the big animal was some kind of god and watched it from the woods. When it brayed, the tiger fled in fear. Slowly it got used to the donkey and came closer and closer, until the donkey lost its temper and kicked it. The tiger was pleased: "So that is all it can do!" It leapt on the donkey and ate it. Liu Zongyuan ends by saying that if the donkey had not shown how little it could do, the tiger would never have dared to eat it.',
    "Old Yugong, nearly ninety, lived facing two great mountains that blocked the way. He set out with his family to dig them away, carrying the earth and stones to the sea. A neighbour's young boy came skipping to help. A wise old man laughed at him, but Yugong said that his sons and grandsons would go on digging for ever, while the mountains would never grow taller. The gods heard, Heaven was moved by his determination, and the mountains were carried away."
  ];
  var PICKED = { blue: true }; // books read as chosen stories in ~10-minute parts, not in order
  var PART_WORDS = 1300; // parts of at most ~10 minutes reading aloud at ~130 words a minute
  function bookIndex(key) {
    var B = BK[key];
    if (!B) return 0;
    var p = S.ptr['book_' + key] || (S.ptr['book_' + key] = { i: 0 });
    return Math.max(0, Math.min(B.items.length - 1, p.i || 0));
  }
  function readMap(key) {
    var r = S.ptr['read_' + key];
    if (!r || !r.m) {
      r = S.ptr['read_' + key] = { m: {} };
    }
    return r.m;
  }
  // A book that moved to a new key keeps her place and her ticks, once.
  // The younger girl's Hillyer was a chapter list from Mum's copy (AO chapters 47, 49-53); now the whole 1924 text, where they are Stories 45, 47-51.
  var BOOK_MOVES = [{ from: 'hillyerHM', to: 'hillyer24M', map: [45, 47, 48, 49, 50, 51], start: 45 }];
  function bookMoves() {
    var changed = false;
    BOOK_MOVES.forEach(function (mv) {
      if (!BK[mv.to] || S.ptr['moved_' + mv.from]) return;
      var old = (S.ptr['read_' + mv.from] || {}).m || {},
        m = readMap(mv.to);
      Object.keys(old).forEach(function (i) {
        var j = mv.map[+i];
        if (j != null && m[j] == null) m[j] = old[i];
      });
      if (!S.ptr['book_' + mv.to]) {
        var oi = (S.ptr['book_' + mv.from] || {}).i;
        S.ptr['book_' + mv.to] = { i: oi != null && mv.map[oi] != null ? mv.map[oi] : mv.start };
      }
      S.ptr['moved_' + mv.from] = 1;
      changed = true;
    });
    if (changed) save();
  }
  function blockWords(b) {
    return String(b.p || b.verse || b.lines || '')
      .split(/\s+/)
      .filter(Boolean).length;
  }
  var PARTS = {};
  function partsOf(key, i) {
    var k = key + ':' + i;
    if (PARTS[k]) return PARTS[k];
    var blocks = BK[key].items[i].blocks;
    var total = blocks.reduce(function (t, b) {
      return t + blockWords(b);
    }, 0);
    var n = Math.max(1, Math.ceil(total / PART_WORDS));
    var target = total / n;
    var parts = [[]],
      acc = 0;
    blocks.forEach(function (b, j) {
      parts[parts.length - 1].push(b);
      acc += blockWords(b);
      var next = blocks[j + 1];
      if (next && !next.img && parts.length < n && acc >= target * parts.length) parts.push([]);
    });
    PARTS[k] = parts.map(function (bl) {
      var w = bl.reduce(function (t, b) {
        return t + blockWords(b);
      }, 0);
      return { blocks: bl, mins: Math.max(1, Math.round(w / 130)) };
    });
    return PARTS[k];
  }
  function selState(key) {
    var s = S.ptr['sel_' + key];
    if (!s || !s.list) {
      s = S.ptr['sel_' + key] = { list: [], read: {}, cur: null };
    }
    return s;
  }
  function selCurrent(key, unreadOnly) {
    var s = selState(key);
    if (s.cur && !(unreadOnly && s.read[s.cur])) {
      var c = s.cur.split(':');
      var ci = +c[0],
        cp = +c[1];
      if (s.list.indexOf(ci) >= 0 && cp < partsOf(key, ci).length) return { i: ci, p: cp };
    }
    for (var a = 0; a < s.list.length; a++) {
      var P = partsOf(key, s.list[a]);
      for (var q = 0; q < P.length; q++) if (!s.read[s.list[a] + ':' + q]) return { i: s.list[a], p: q };
    }
    return s.list.length
      ? { i: s.list[s.list.length - 1], p: partsOf(key, s.list[s.list.length - 1]).length - 1, allDone: true }
      : null;
  }
  function storyReadCount(key, i) {
    var s = selState(key),
      P = partsOf(key, i),
      n = 0;
    for (var q = 0; q < P.length; q++) if (s.read[i + ':' + q]) n++;
    return n;
  }
  function zhEnT(key, t) {
    var z = (window.ZHEN || {})[String(key).replace(/E$/, '') + ':' + t];
    return z && z.t ? z.t : '';
  }
  function bookPeek(key) {
    if (key === 'fables') key = 'aesop';
    var B = BK[key];
    if (!B) return '';
    if (PICKED[key]) {
      var c = selCurrent(key, true);
      if (!c) return 'Choose the tales to read';
      if (c.allDone) return 'All chosen tales read · choose more';
      var P = partsOf(key, c.i);
      return B.items[c.i].title + (P.length > 1 ? ' · part ' + (c.p + 1) + ' of ' + P.length : '');
    }
    if (!B.items.length) {
      var pg0 = (S.ptr['page_' + key] || {}).p;
      return B.book + (pg0 ? ' · from page ' + pg0 : '');
    }
    var t0 = B.items[bookIndex(key)].title,
      e0 = zhEnT(key, t0);
    return t0 + (e0 ? ' · ' + e0 : '');
  }
  // "Here in Singapore": notes beside the book's text (data/local-notes.js), never in place of it
  // Mum's notes, comments and reminders for a girl on one page (a maths step or a book chapter). Mum writes them
  // behind her PIN; the girl sees them on that page. key names the girl and the page.
  function mnRec() { S.mnote = S.mnote || {}; return S.mnote; }
  function mumFresh() { return ui.mumAt && Date.now() - ui.mumAt < 30 * 60000; }
  function mnoteHTML(key, showAdd) {
    var t = mnRec()[key];
    if (ui.mnEdit === key)
      return '<div class="card" style="background:#fff7d6;border-color:#e8c96a"><div class="kicker">Note from Mum</div><textarea id="mn-text" class="input" rows="3" style="width:100%;font-size:17px" placeholder="A comment, a reminder, something to look out for…">' + esc(t || '') + '</textarea>' +
        '<div class="btns" style="margin-top:6px"><button class="btn small" data-act="mn-save" data-v="' + esc(key) + '">Save</button><button class="btn ghost small" data-act="mn-cancel">Cancel</button>' + (t ? '<button class="btn ghost small" data-act="mn-del" data-v="' + esc(key) + '">Remove the note</button>' : '') + '</div></div>';
    if (t)
      return '<div class="card" style="background:#fff7d6;border-color:#e8c96a"><div class="kicker">📝 Note from Mum</div><p style="margin:0;white-space:pre-wrap;font-size:17px">' + esc(t) + '</p>' + (showAdd ? '<button class="btn ghost small" style="margin-top:6px" data-act="mn-edit" data-v="' + esc(key) + '">Change</button>' : '') + '</div>';
    return showAdd ? '<p style="margin:6px 0"><button class="btn ghost small" data-act="mn-edit" data-v="' + esc(key) + '">📝 Mum: add a note here</button></p>' : '';
  }
  function localHTML(key, i) {
    var L = window.LOCAL && window.LOCAL[key] && window.LOCAL[key][i];
    if (!L || !L.notes || !L.notes.length) return '';
    return (
      '<div class="card"><div class="kicker">Here in Singapore' + srcTag('note by Claude', 'Written by Claude for this book, checked against the sources named below') + '</div>' +
      L.notes.map(function (n) { return '<h3 style="font-size:18px;margin-top:10px">' + esc(n.title) + '</h3><p style="margin:0">' + esc(n.text) + '</p>'; }).join('') +
      (L.refs && L.refs.length ? '<p class="small muted" style="margin-top:10px">Checked against: ' + esc(L.refs.join('; ')) + '.</p>' : '') +
      '</div>'
    );
  }
  function blockHTML(b) {
    if (b.p != null) return '<p style="margin:0">' + esc(b.p) + '</p>';
    if (b.verse != null)
      return '<p style="margin:0 0 0 1.2em;white-space:pre-line;font-style:italic">' + esc(b.verse) + '</p>';
    if (b.img)
      return (
        '<figure class="pic bpic" style="margin:6px 0"><img src="' +
        esc(b.img) +
        '" alt="' +
        esc(b.caption || 'Picture from the book') +
        '" loading="lazy" data-act="zoompic" data-fallback="This picture could not load.">' +
        (b.caption
          ? '<figcaption class="small muted" style="font-family:var(--f-body);margin-top:6px;text-align:center">' +
            esc(b.caption) +
            '</figcaption>'
          : '') +
        '</figure>'
      );
    if (b.lines != null)
      return (
        '<p style="margin:0;white-space:pre-line">' +
        (b.sp ? '<b>' + esc(b.sp) + '.</b>\n' : '') +
        esc(b.lines) +
        '</p>'
      );
    if (b.dir) return '<p class="muted" style="margin:0;font-style:italic">[' + esc(b.dir) + ']</p>';
    // a picture's caption or a footnote, kept where the book has it (the picture itself is not in the app)
    if (b.cap) return '<p class="small muted" style="margin:0;padding-left:10px;border-left:3px solid #ddd">' + esc(b.cap) + '</p>';
    if (b.sub) return '<h3 style="font-size:19px;margin:8px 0 0">' + esc(b.sub) + '</h3>';
    if (b.part) return '<div class="kicker" style="margin-top:4px">' + esc(b.part) + '</div>';
    if (b.by) return '<p class="small muted" style="margin:0;text-align:right">' + esc(b.by) + '</p>';
    return '';
  }
  // Books read in order (Aesop, 中国寓言, Our Island Story, Elementary Geography): previous / finished, plus a list with read marks.
  function bookNav(key, B, i) {
    var u = B.unit || 'chapter';
    var rm = readMap(key);
    var nRead = Object.keys(rm).length;
    var isRead = !!rm[i];
    return (
      '<div class="row' +
      (isRead ? ' done' : '') +
      '" style="border:1px solid var(--line);border-radius:var(--r)"><button class="check" data-act="bookread" data-k="' +
      key +
      '" data-v="' +
      i +
      '" aria-pressed="' +
      isRead +
      '" aria-label="Mark as read">✓</button><button class="lbl" data-act="bookread" data-k="' +
      key +
      '" data-v="' +
      i +
      '"><b>' +
      (ZH_BOOK.test(key) ? (isRead ? '读过了 ✓' : '读完了就打勾') : isRead ? 'Read ✓' : 'Tick when read') +
      '</b><span class="meta">' +
      nRead +
      ' of ' +
      B.items.length +
      ' read in this book</span></button></div>' +
      '<div class="nav"><button class="btn ghost small" data-act="bookstep" data-k="' +
      key +
      '" data-d="-1"' +
      (i === 0 ? ' disabled' : '') +
      '>' +
      (ZH_BOOK.test(key) ? '‹ 上一篇' : '‹ Previous') +
      '</button>' +
      '<button class="btn small" data-act="bookstep" data-k="' +
      key +
      '" data-d="1"' +
      (i >= B.items.length - 1 ? ' disabled' : '') +
      '>' +
      (ZH_BOOK.test(key) ? '下一篇 ›' : 'Next ' + esc(u) + ' ›') +
      '</button></div>' +
      '<details class="card"' +
      (ui.bookListOpen === key ? ' open' : '') +
      '><summary style="cursor:pointer;font-weight:800" data-act="booklist" data-k="' +
      key +
      '">All ' +
      B.items.length +
      ' in this book · ' +
      nRead +
      ' read · jump to one</summary><p class="small muted" style="margin:6px 0 0">“Read up to here” ticks that ' +
      esc(u) +
      ' and every one before it.</p><ol class="list" style="margin-top:10px">' +
      B.items
        .map(function (it, k) {
          var r = !!rm[k];
          return (
            '<li class="' +
            (k === i ? 'cur' : '') +
            '"><span>' +
            (r ? '<b style="color:var(--who)">✓</b> ' : '') +
            (k + 1) +
            '. ' +
            esc(it.title) +
            (zhEnT(key, it.title) ? ' <span class="small muted">' + esc(zhEnT(key, it.title)) + '</span>' : '') +
            '</span><span class="btns" style="flex:none"><button class="btn ghost small" data-act="bookupto" data-k="' +
            key +
            '" data-v="' +
            k +
            '">Read up to here</button><button class="btn ghost small" data-act="bookread" data-in="list" data-k="' +
            key +
            '" data-v="' +
            k +
            '" aria-pressed="' +
            r +
            '">' +
            (r ? 'Unmark' : 'Mark read') +
            '</button><button class="btn ghost small" data-act="bookgo" data-k="' +
            key +
            '" data-v="' +
            k +
            '">' +
            (k === i ? 'Reading' : 'Go') +
            '</button></span></li>'
          );
        })
        .join('') +
      '</ol></details>'
    );
  }
  function ownBookBody(key) {
    var B = BK[key],
      body;
    if (!B.items.length) {
      var pg = (S.ptr['page_' + key] || {}).p || '';
      body =
        '<div class="card"><div class="kicker">' +
        esc(B.book) +
        ' · ' +
        esc(B.author) +
        '</div><h3>Read from your own book</h3>' +
        '<label class="small" style="display:block;margin:6px 0 4px">Page where you stopped</label><input type="number" inputmode="numeric" min="1" data-act="bookpage" data-k="' +
        key +
        '" value="' +
        esc(String(pg)) +
        '" style="width:120px;font:inherit;font-size:18px;padding:8px;border-radius:10px;border:1px solid var(--line,#ccc)"></div>';
      return (
        body +
        narrBtn('book:' + key + ':p' + (pg || 0), B.label + ' · ' + B.book + (pg ? ' · to page ' + pg : '')) +
        '<p class="small muted">' +
        esc(B.source) +
        '</p>'
      );
    }
    var i = bookIndex(key),
      it = B.items[i],
      r = readMap(key)[i];
    body =
      '<div class="card"><div class="kicker">' +
      esc(B.book) +
      ' · ' +
      esc(B.author) +
      ' · ' +
      esc(B.unit) +
      ' ' +
      (i + 1) +
      ' of ' +
      B.items.length +
      (r ? ' · ✓ read' : '') +
      '</div><h3>' +
      esc(it.title) +
      '</h3><p style="margin:0">' +
      (B.url ? 'Read this ' + esc(B.unit) + ' in the book (online, or your own copy).' : 'Read this ' + esc(B.unit) + ' in your own book.') +
      '</p>' +
      (it.note ? '<p class="small" style="margin:6px 0 0">' + esc(it.note) + '</p>' : '') +
      (B.url
        ? '<div class="btns" style="margin-top:8px"><a class="btn ghost small" href="' +
          esc(B.url) +
          '" target="_blank" rel="noopener">Open it online</a></div>'
        : '') +
      '</div>';
    return (
      body +
      narrBtn('book:' + key + ':' + i, B.label + ' · ' + it.title) +
      bookNav(key, B, i) +
      '<p class="small muted">' +
      esc(B.source) +
      '</p>'
    );
  }
  function englishBookBody(key) {
    var B = BK[key];
    if (B.own) return ownBookBody(key);
    var i = bookIndex(key);
    var it = B.items[i];
    var r = readMap(key)[i];
    var body =
      '<div class="card"><div class="kicker">' +
      esc(B.book) +
      (B.author ? ' · ' + esc(B.author) : '') +
      ' · ' +
      esc(B.unit) +
      ' ' +
      (i + 1) +
      ' of ' +
      B.items.length +
      (r ? ' · ✓ read' : '') +
      '</div><h3>' +
      esc(it.title) +
      '</h3>' +
      (it.note ? '<p class="small muted" style="margin:0 0 8px">' + esc(it.note) + '</p>' : '') +
      '<div class="bible-text" style="display:flex;flex-direction:column;gap:10px">' +
      it.blocks.map(blockHTML).join('') +
      '</div></div>' +
      localHTML(key, i) +
      mnoteHTML('b|' + S.profile + '|' + key + '|' + i, true);
    return (
      body +
      narrBtn('book:' + key + ':' + i, B.label + ' · ' + it.title) +
      '<div class="btns">' +
      cwBtn('book:' + key + ':' + i) +
      '</div>' +
      bookNav(key, B, i) +
      '<p class="small muted">' +
      esc(B.source) +
      '</p>'
    );
  }
  // Tales: Mum chooses the stories; long ones are cut into parts of about 10 minutes; each part is marked read.
  function pickedBookBody(key) {
    var B = BK[key];
    var s = selState(key);
    var c = selCurrent(key);
    var body = '';
    if (!c)
      body +=
        '<div class="card"><h3>Choose the tales to read</h3><p style="margin:0">Tap <b>Add</b> on the tales you want, in the order you want them. Long tales are cut into parts of about 10 minutes, and each part is ticked off when it is read.</p></div>';
    else if (c.allDone)
      body +=
        '<div class="card"><h3>All the chosen tales are read</h3><p style="margin:0">Add more tales from the list below.</p></div>';
    else {
      var P = partsOf(key, c.i);
      var part = P[c.p];
      body +=
        '<div class="card"><div class="kicker">' +
        esc(B.book) +
        (P.length > 1 ? ' · part ' + (c.p + 1) + ' of ' + P.length : '') +
        ' · about ' +
        part.mins +
        ' min</div><h3>' +
        esc(B.items[c.i].title) +
        '</h3>' +
        (c.p > 0 ? '<p class="small muted" style="margin:0 0 8px">Continued from part ' + c.p + '.</p>' : '') +
        '<div class="bible-text" style="display:flex;flex-direction:column;gap:10px">' +
        part.blocks.map(blockHTML).join('') +
        '</div>' +
        (c.p < P.length - 1
          ? '<p class="small muted" style="margin:10px 0 0">To be continued in part ' + (c.p + 2) + '.</p>'
          : '<p class="small muted" style="margin:10px 0 0">The end of the tale.</p>') +
        '</div>' +
        narrBtn(
          'book:' + key + ':' + c.i + ':' + c.p,
          B.items[c.i].title + (P.length > 1 ? ' · part ' + (c.p + 1) : '')
        ) +
        '<div class="btns">' +
        cwBtn('tale:' + key + ':' + c.i + ':' + c.p) +
        '</div>' +
        (s.read[c.i + ':' + c.p]
          ? '<div class="nav"><button class="btn ghost small" data-act="partunread" data-k="' +
            key +
            '" data-v="' +
            c.i +
            ':' +
            c.p +
            '">Untick this part</button><button class="btn small" data-act="partnext" data-k="' +
            key +
            '">Next unread part ›</button></div>'
          : '<div class="nav"><span></span><button class="btn small" data-act="partread" data-k="' +
            key +
            '" data-v="' +
            c.i +
            ':' +
            c.p +
            '">✓ Read · next part ›</button></div>');
    }
    if (s.list.length) {
      body +=
        '<div class="card"><div class="kicker">Our chosen tales</div><ul class="list" style="margin-top:8px">' +
        s.list
          .map(function (i) {
            var P = partsOf(key, i);
            var done = storyReadCount(key, i);
            var chips = P.map(function (pt, q) {
              var rd = !!s.read[i + ':' + q];
              var on = c && !c.allDone && c.i === i && c.p === q;
              return (
                '<button class="box' +
                (rd ? ' f' : '') +
                (on ? ' t' : '') +
                '" style="width:auto;min-width:38px;padding:0 8px;font-size:14px" data-act="partgo" data-k="' +
                key +
                '" data-v="' +
                i +
                ':' +
                q +
                '" aria-label="Part ' +
                (q + 1) +
                (rd ? ', read' : '') +
                '">' +
                (rd ? '✓' : q + 1) +
                '</button>'
              );
            }).join('');
            return (
              '<li style="flex-wrap:wrap"><span style="flex:1 1 200px"><b>' +
              esc(BK[key].items[i].title) +
              '</b><br><span class="small muted">' +
              P.length +
              (P.length > 1 ? ' parts' : ' part') +
              ' · ' +
              done +
              ' read</span></span><span class="boxes" style="flex-wrap:wrap">' +
              chips +
              '</span><button class="btn ghost small" data-act="selrm" data-k="' +
              key +
              '" data-v="' +
              i +
              '">Remove</button></li>'
            );
          })
          .join('') +
        '</ul><p class="small muted" style="margin:8px 0 0">Tap a part number to read it. Tap a ✓ to open a part already read, and untick it there if needed.</p></div>';
    }
    body +=
      '<details class="card"' +
      (!c || (ui.selOpen && ui.selOpen[key]) ? ' open' : '') +
      '><summary style="cursor:pointer;font-weight:800">All ' +
      B.items.length +
      ' tales · choose which to read</summary><ol class="list" style="margin-top:10px">' +
      B.items
        .map(function (it, k) {
          var P = partsOf(key, k);
          var mins = P.reduce(function (t, x) {
            return t + x.mins;
          }, 0);
          var inList = s.list.indexOf(k) >= 0;
          var done = storyReadCount(key, k);
          var all = done === P.length;
          return (
            '<li style="flex-wrap:wrap"><span style="flex:1 1 200px">' +
            (all ? '<b style="color:var(--who)">✓</b> ' : '') +
            esc(it.title) +
            '<br><span class="small muted">about ' +
            mins +
            ' min · ' +
            P.length +
            (P.length > 1 ? ' parts' : ' part') +
            (done && !all ? ' · ' + done + ' read' : '') +
            '</span></span><span class="btns" style="flex:none">' +
            '<button class="btn ghost small" data-act="selreadall" data-k="' +
            key +
            '" data-v="' +
            k +
            '">' +
            (all ? 'Unmark' : 'Mark read') +
            '</button>' +
            '<button class="btn small' +
            (inList ? ' ghost' : '') +
            '" data-act="' +
            (inList ? 'selrm' : 'seladd') +
            '" data-k="' +
            key +
            '" data-v="' +
            k +
            '">' +
            (inList ? 'Remove' : 'Add') +
            '</button></span></li>'
          );
        })
        .join('') +
      '</ol></details>';
    return body + '<p class="small muted">' + esc(B.source) + '</p>';
  }
  function zhPara(toks) {
    return '<div class="pyrow" style="margin-bottom:.9em">' + rubyHTML(toks) + '</div>';
  }
  function zhFableBody(key) {
    key = key || 'zh';
    var self = /E$/.test(key),
      B = BK[key];
    var i = bookIndex(key);
    var f = B.items[i];
    var r = readMap(key)[i];
    var pyOff = !pyOn('story');
    var en = f.en || (/^zh/.test(key) ? ZH_EN[i] : '');
    var ZE = (window.ZHEN || {})[key.replace(/E$/, '') + ':' + f.title] || {};
    var body =
      '<div class="card"><div class="kicker">' +
      esc(B.label) +
      ' · 第 ' +
      (i + 1) +
      ' ' +
      (B.unit || '篇') +
      '，共 ' +
      B.items.length +
      ' ' +
      (B.unit || '篇') +
      ' · ' +
      esc(f.src) +
      (r ? ' · ✓ 读过了' : '') +
      '</div>' +
      '<div class="zh-line' +
      (pyOff ? ' nopy' : '') +
      '" style="margin:6px 0 2px"><div class="py">' +
      esc(f.py) +
      '</div><div class="hz" style="font-size:32px;font-weight:700">' +
      esc(f.title) +
      '</div></div>' +
      (ZE.t ? '<p style="margin:2px 0 4px;font-size:18px"><b>' + esc(ZE.t) + '</b></p>' : '') +
      (ZE.tw && ZE.tw.length
        ? '<p class="zh-tw">' +
          ZE.tw
            .map(function (w) {
              return '<span><b>' + esc(w[0]) + '</b> <i>' + esc(w[1]) + '</i> ' + esc(w[2]) + '</span>';
            })
            .join('') +
          '</p>'
        : '') +
      (f.ctx ? '<p class="small muted" style="margin:4px 0 0">' + esc(f.ctx) + '</p>' : '') +
      '</div>';
    if (f.pic)
      body +=
        '<figure class="pic bpic card" style="margin:0"><img src="' +
        esc(f.pic.img) +
        '" alt="' +
        esc(f.title) +
        '" loading="lazy" data-act="zoompic" data-fallback="这张图没有加载出来。"><figcaption class="small muted" style="margin-top:6px">' +
        esc(f.pic.credit) +
        '</figcaption></figure>';
    // 原文 and 白话 side by side (one above the other on a narrow screen)
    body +=
      '<div class="card"><div class="btns" style="margin:0 0 8px">' +
      pyBtn('story') +
      '</div><div class="zh-pair">' +
      '<div class="zh-col"><div class="kicker">原文 · ' +
      esc(f.src) +
      '</div><div class="poem zh ruby' +
      (pyOff ? ' nopy' : '') +
      '" style="font-size:21px">' +
      f.orig.map(zhPara).join('') +
      '</div>' +
      '<div class="btns" style="margin-top:8px">' +
      cwBtn('zhs:' + key + ':' + i + ':orig', true) +
      '</div></div>' +
      '<div class="zh-col"><div class="kicker">白话 · today’s Chinese</div><div class="poem zh ruby' +
      (pyOff ? ' nopy' : '') +
      '" style="font-size:21px">' +
      f.bai.map(zhPara).join('') +
      '</div>' +
      '<div class="btns" style="margin-top:8px">' +
      cwBtn('zhs:' + key + ':' + i + ':bai', true) +
      '</div></div></div>' +
      '<p class="small muted" style="margin:8px 0 0">白话是Claude根据原文逐句翻译的。' +
      esc(
        [
          '原文据维基文库《' + f.page.split('/')[0] + '》',
          f.norm && f.norm.length ? '旧字改为通行写法：' + f.norm.join('，') : '',
          f.fix || ''
        ]
          .filter(Boolean)
          .join('。')
      ) +
      '。</p>' +
      (en
        ? '<details class="zh-en"><summary>English · 读完以后再看 (after you have read it)</summary><p>' +
          esc(en) +
          '</p><p class="muted">Written by Claude to tell what happens; not a published translation.</p></details>'
        : '') +
      '</div>';
    body +=
      '<div class="card"><div class="kicker">字词 · Hard words in the old text</div><ul class="list" style="margin-top:6px">' +
      f.notes
        .map(function (n, j) {
          var e = ZE.n && ZE.n[j];
          return (
            '<li style="display:block"><span style="font-family:var(--f-zh);font-size:20px;font-weight:700">' +
            esc(n[0]) +
            '</span> <span style="color:var(--who);font-weight:700">' +
            esc(n[1]) +
            '</span> <span>· ' +
            esc(n[2]) +
            '</span>' +
            (e ? '<br><span class="small" style="color:var(--muted)">' + esc(e) + '</span>' : '') +
            '</li>'
          );
        })
        .join('') +
      '</ul>' +
      (ZE.n
        ? '<p class="small muted" style="margin:6px 0 0">English meanings written by Claude from the Chinese notes.</p>'
        : '') +
      '</div>';
    if (self) body += zhStoryQs(key, i);
    return (
      body +
      narrBtn('book:' + key + ':' + i, B.label + ' · ' + f.title) +
      bookNav(key, B, i) +
      '<p class="small muted">' +
      esc(B.source) +
      '</p>'
    );
  }
  // ---------- read aloud: 10 minutes from one of her books, recorded ----------
  function aloudSheet(who, tickId) {
    var d = cur(),
      n = d ? d.n : 1,
      zh = n % 2 === 0,
      key = 'aloud:' + who + ':' + today();
    var body =
      '<div class="card"><div class="kicker">Today · ' +
      (zh ? '中文' : 'English') +
      '</div>' +
      (zh
        ? '<p style="font-family:var(--f-zh);font-size:19px;margin:4px 0 6px">读10分钟给自己听：今天的中文故事，或者中文晚读的书。</p><p class="small muted" style="margin:0">Read 10 minutes aloud from today’s 中文故事 or your Chinese evening book.</p>'
        : '<p style="margin:4px 0 6px">Read 10 minutes aloud from one of today’s narration books, or your evening book.</p>') +
      '<p class="small muted" style="margin:8px 0 0">Tomorrow is ' +
      (zh ? 'English' : '中文') +
      '.</p></div>' +
      '<div class="card"><div class="kicker">How</div><ul style="margin:4px 0 0;padding-left:20px"><li>Read slowly. Say every word as it is on the page.</li><li>If you skip or change a word, go back and read the sentence again.</li><li>Record it, then Mum can listen later.</li></ul></div>' +
      '<div class="card">' +
      recBox(key, 'Record my reading') +
      '</div>' +
      '<div class="btns">' +
      tickButton(tickId, 'Read aloud today', 'I read aloud') +
      '</div>' +
      '<details class="card"><summary style="cursor:pointer;font-weight:800">For Mum</summary><p style="margin:8px 0 0">The point is to catch skipped or changed words, which silent reading hides. Listen to the recording and note one or two words she skipped or misread; she reads that sentence again next time. English and 中文 take turns, one a day.</p></details>';
    return { title: 'Read aloud', who: who, body: body };
  }

