  // ---------- Long division: four short lessons Emma does on her own (Dec 2026) ----------
  // Dividing by a two- and three-digit number. She missed Beauty & Truth's own long-division lessons (AR Y3 T3 W6,
  // AR Y4 T2 W10) when she came from another maths course. The teaching words are ours (see claude/decisions.md).
  // Working stays on paper: the page shows one worked example a step at a time, then sums she works in her book and
  // types only the answer. One small hint per sum (the first guess, never the answer). The answers stay hidden from
  // her; Mum sees them with her PIN. Rows come from the loop L_eldiv (items marked once: gone once done in an
  // earlier week); a review of three sums comes every 4th week after the last lesson.
  var LD_LESSONS = {
    1: {
      name: 'Dividing by a two-digit number',
      intro: [
        'A bakery has 744 pineapple tarts to pack into boxes of 24. How many boxes will it fill? You could count them out one box at a time, but that would take all afternoon. Long division is the quick way.',
        'It is like the short division you know, but 24 is too big to divide by in your head, so you write the working down. You do the same four things again and again:',
        '<b>Divide.</b> How many 24s are in the first part of the number? Make a good guess by thinking of 24 as about 20.',
        '<b>Multiply</b> your guess by 24.',
        '<b>Subtract.</b> What is left must be smaller than 24.',
        '<b>Bring down</b> the next figure, and begin again.',
        'Get your maths book and a pencil. Tap “Next step” and copy the example into your book as it grows.'
      ],
      ex: [744, 24],
      exEnd: 'The bakery fills 31 boxes.',
      sums: [[682, 22], [943, 41], [875, 21], [1548, 43], { t: 'A school hall has 1302 chairs set out in rows of 21. How many rows are there?', a: 1302, b: 21 }]
    },
    2: {
      name: 'When the guess is wrong, and noughts',
      intro: [
        'A guess is only a guess. Thinking of 37 as 40 sometimes gives a guess that is too small, and sometimes one that is too big. The working tells you at once:',
        'If the <b>multiply</b> gives more than you have, the guess is <b>too big</b>. Rub it out and try one less.',
        'If what is left after you <b>subtract</b> is as big as the divisor, or bigger, the guess is <b>too small</b>. Try one more.',
        'And if the divisor will not go into the number at all, write <b>0</b> in the answer and bring down the next figure. Never skip a place.',
        'Copy the example into your book, one step at a time.'
      ],
      ex: [1702, 37],
      sums: [[1225, 35], [2958, 17], [6527, 32], [4896, 16], { t: 'A durian seller packs 1000 durians into baskets of 45. How many baskets are full, and how many durians are left over?', a: 1000, b: 45 }]
    },
    3: {
      name: 'On your own',
      intro: [
        'Today there is no example. Work each sum in your book: divide, multiply, subtract, bring down.',
        'Before you type an answer, check it: multiply your answer by the divisor and add the remainder. You should get the number you started with.'
      ],
      sums: [[3456, 27], [7000, 56], [5213, 49], [9999, 33], { t: 'A ferry can carry 64 cars. 1500 cars are waiting. How many full trips can it make, and how many cars are left for one more trip?', a: 1500, b: 64 }],
      narrate: 'When you have finished, tell Mum in your own words how you do long division, and what you do when a guess is too big or too small.'
    },
    4: {
      name: 'Dividing by a three-digit number',
      intro: [
        'The same four steps work when you divide by a three-digit number. Now think of the divisor as so many hundreds: 209 is about 200, and 253 is about 300.',
        'Your guess will be wrong more often, so watch the multiply and the subtract closely, just as you learned.',
        'Copy the example into your book, one step at a time.'
      ],
      ex: [7524, 209],
      sums: [[8750, 125], [9614, 253], [6000, 312], [23456, 112], { t: 'A printer has 4500 sheets of paper. Each book needs 144 sheets. How many books can it print, and how many sheets are left?', a: 4500, b: 144 }]
    }
  };
  function ldS(who) {
    var a = (S.ldiv = S.ldiv || {});
    return a[who] || (a[who] = {});
  }
  function ldRound(b) {
    var p = b >= 100 ? 100 : 10;
    return Math.max(p, Math.round(b / p) * p);
  }
  function ldFmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }
  // The working, step by step, the way it is done on paper. Each step: the part being divided, every guess tried, the figure kept.
  function ldWork(a, b) {
    var D = String(a).split('').map(Number),
      i = 0,
      cur = D[0],
      steps = [];
    while (cur < b && i < D.length - 1) {
      i++;
      cur = cur * 10 + D[i];
    }
    for (var j = i; j < D.length; j++) {
      if (j > i) cur = cur * 10 + D[j];
      var rb = ldRound(b),
        g = Math.min(9, Math.floor(cur / rb)),
        tries = [g];
      while (g * b > cur) tries.push(--g);
      while (cur - g * b >= b) tries.push(++g);
      steps.push({ end: j, cur: cur, rb: rb, tries: tries, q: g, prod: g * b, rem: cur - g * b, first: j === i, lead: i });
      cur = cur - g * b;
    }
    return { a: a, b: b, D: D, steps: steps, q: Math.floor(a / b), r: a % b };
  }
  // A picture of the working in a fixed-width box, as far as step k (each division step has 3 parts: guess, multiply, subtract & bring down)
  function ldPic(W, upto) {
    var bs = String(W.b),
      off = bs.length + 2,
      width = off + W.D.length + 1,
      lines = [],
      qline = new Array(width).join(' ').split('');
    function put(row, txt, endCol) {
      var s = row.split('');
      while (s.length < width) s.push(' ');
      for (var c = 0; c < txt.length; c++) s[off + endCol - txt.length + 1 + c] = txt[c];
      return s.join('');
    }
    var body = [];
    var parts = 0;
    W.steps.forEach(function (st, k) {
      if (parts >= upto) return;
      qline[off + st.end] = String(st.q);
      parts++;
      if (parts >= upto) return;
      body.push(put('', String(st.prod), st.end));
      body.push(put('', new Array(Math.max(String(st.cur).length, String(st.prod).length) + 1).join('-'), st.end));
      parts++;
      if (parts >= upto) return;
      var nx = W.steps[k + 1];
      body.push(nx ? put('', String(nx.cur), nx.end) : put('', String(st.rem), st.end));
      parts++;
    });
    lines.push(qline.join('').replace(/\s+$/, ''));
    lines.push(new Array(off + 1).join(' ') + new Array(W.D.length + 1).join('_'));
    lines.push(bs + ' )' + W.D.join(''));
    // the first product sits under the part being divided, which starts at the left
    lines = lines.concat(body);
    return lines.join('\n');
  }
  // What to say at each part of the worked example
  function ldSay(W, k) {
    var st = W.steps[Math.floor(k / 3)],
      part = k % 3,
      b = W.b,
      t = [];
    if (part === 0) {
      if (st.first && st.lead > 0)
        t.push(b + ' will not go into ' + String(W.a).slice(0, st.lead) + ', so start with ' + st.cur + ', the first part that is big enough.');
      else if (!st.first) t.push('Now you have ' + st.cur + '.');
      if (st.cur < b) {
        t.push(b + ' will not go into ' + st.cur + ' at all, so write 0 in the answer.');
        return t.join(' ');
      }
      t.push('Divide: ' + b + ' is about ' + st.rb + '. ' + st.rb + ' goes into ' + st.cur + ' about ' + (st.tries[0] === 1 ? 'once' : st.tries[0] + ' times') + '.');
      if (st.tries.length > 1) {
        var g0 = st.tries[0];
        if (g0 * b > st.cur) t.push('But ' + g0 + ' × ' + b + ' = ' + g0 * b + ', which is more than ' + st.cur + ': too big.');
        else t.push('But ' + g0 + ' × ' + b + ' = ' + g0 * b + ', and ' + st.cur + ' − ' + g0 * b + ' = ' + (st.cur - g0 * b) + ', which is not smaller than ' + b + ': too small.');
        for (var m = 1; m < st.tries.length - 1; m++) {
          var gm = st.tries[m];
          t.push('Try ' + gm + ': ' + gm + ' × ' + b + ' = ' + gm * b + (gm * b > st.cur ? ', still too big.' : ', and ' + (st.cur - gm * b) + ' is left, still too small.'));
        }
        t.push('Try ' + st.q + '.');
      }
      t.push('Write ' + st.q + ' in the answer, above the last figure of ' + st.cur + '.');
    } else if (part === 1) {
      t.push('Multiply: ' + st.q + ' × ' + b + ' = ' + st.prod + '. Write it under ' + st.cur + '.');
    } else {
      t.push('Subtract: ' + st.cur + ' − ' + st.prod + ' = ' + st.rem + '.' + (st.rem ? ' ' + st.rem + ' is smaller than ' + b + ', good.' : ''));
      var nx = W.steps[Math.floor(k / 3) + 1];
      if (nx) t.push('Bring down the ' + W.D[nx.end] + ' to make ' + nx.cur + '.');
      else t.push(st.rem ? 'There are no more figures to bring down, so ' + st.rem + ' is the remainder.' : 'Nothing is left over.');
    }
    return t.join(' ');
  }
  // The one hint for a sum: where to start and what to think of the divisor as. Never the guess itself.
  function ldHint(a, b) {
    var st = ldWork(a, b).steps[0];
    return 'Start with ' + st.cur + (st.lead > 0 ? ', the first part of ' + ldFmt(a) + ' that ' + b + ' will go into' : '') + '. Think of ' + b + ' as about ' + st.rb + '. About how many ' + st.rb + 's are in ' + st.cur + '? Try that, then multiply and check what is left.';
  }
  // Review sums: three a time, the same all week (made from the week number), two- and three-digit divisors
  function ldReview(w) {
    var s = (w * 9301 + 49297) % 233280,
      rnd = function (lo, hi) {
        s = (s * 9301 + 49297) % 233280;
        return lo + Math.floor((s / 233280) * (hi - lo + 1));
      },
      out = [];
    [[12, 49], [51, 98], [101, 399]].forEach(function (r) {
      var b = rnd(r[0], r[1]),
        q = rnd(b > 99 ? 12 : 21, b > 99 ? 89 : 299),
        a = b * q + rnd(0, b - 1);
      out.push([a, b]);
    });
    return out;
  }
  function ldMum() {
    return ui.ldMum && Date.now() - ui.ldMum < 30 * 60000;
  }
  function ldSheet(who, n, tickId) {
    who = who === 'emily' ? 'emily' : 'emma';
    var d = cur(),
      w = d ? d.w : 0,
      R = ldS(who),
      mum = ldMum(),
      isRev = n === 'r',
      L = isRev ? null : LD_LESSONS[+n] || LD_LESSONS[1],
      key = isRev ? 'r' + w : String(+n || 1),
      open = 'ldiv:' + who + ':' + (isRev ? 'r' : +n || 1),
      h = '';
    ui.ldStep = ui.ldStep || {};
    h +=
      '<p class="small muted" style="margin:0 0 10px">' +
      [1, 2, 3, 4]
        .map(function (k) {
          return String(k) === key
            ? '<b>Lesson ' + k + '</b>'
            : '<button class="btn ghost small" data-act="ld-go" data-v="' + who + ':' + k + '">Lesson ' + k + '</button>';
        })
        .join(' ') +
      '</p>';
    if (isRev)
      h += '<div class="card"><h3>Long division · review</h3><p style="margin:0">Three sums to keep long division fresh. Work them in your book: divide, multiply, subtract, bring down. Check each one by multiplying back before you type it.</p></div>';
    else {
      h += '<div class="card"><div class="kicker">Lesson ' + key + ' · about 10 minutes</div><h3 style="margin:2px 0 8px">' + esc(L.name) + '</h3>';
      L.intro.forEach(function (p, i) {
        h += /^<b>/.test(p) && i > 0 ? '<p style="margin:0 0 6px;padding-left:14px">• ' + p + '</p>' : '<p style="margin:0 0 8px">' + p + '</p>';
      });
      h += '</div>';
      if (L.ex) {
        var W = ldWork(L.ex[0], L.ex[1]),
          total = W.steps.length * 3,
          k = Math.min(ui.ldStep[key] || 0, total);
        h +=
          '<div class="card" data-noundo><h3 style="margin:0 0 6px">Example: ' +
          ldFmt(W.a) +
          ' ÷ ' +
          W.b +
          '</h3><pre style="font-family:Menlo,Consolas,monospace;font-size:22px;line-height:1.15;margin:0 0 8px;padding:10px;background:var(--card2,#f6f3ee);border-radius:8px;overflow-x:auto">' +
          esc(ldPic(W, k)) +
          '</pre>';
        if (k > 0) h += '<p style="margin:0 0 8px">' + esc(ldSay(W, k - 1)) + '</p>';
        if (k >= total)
          h +=
            '<p style="margin:0 0 8px"><b>So ' + ldFmt(W.a) + ' ÷ ' + W.b + ' = ' + W.q + (W.r ? ' remainder ' + W.r : '') + '.</b> ' + (L.exEnd ? esc(L.exEnd) + ' ' : '') + 'Check it: ' + W.q + ' × ' + W.b + (W.r ? ' + ' + W.r : '') + ' = ' + ldFmt(W.a) + '.</p>';
        h +=
          '<div class="btns">' +
          (k < total ? '<button class="btn" data-act="ld-step" data-v="' + key + ':1">' + (k ? 'Next step' : 'Start') + '</button>' : '') +
          (k ? '<button class="btn ghost small" data-act="ld-step" data-v="' + key + ':-1">Back a step</button>' : '') +
          (k >= total ? '<button class="btn ghost small" data-act="ld-step" data-v="' + key + ':0">See it again from the start</button>' : '') +
          '</div></div>';
      }
    }
    var sums = isRev ? ldReview(w) : L.sums;
    h += '<div class="card"><h3 style="margin:0 0 4px">' + (isRev ? 'Sums' : 'Now you') + '</h3><p class="small muted" style="margin:0 0 10px">Work each one in your book. Type only the answer and the remainder (leave the remainder empty if there is none).' + (mum ? '' : ' If you are stuck, one hint is there for each sum.') + '</p>';
    sums.forEach(function (x, i) {
      var a = x.a || x[0],
        b = x.b || x[1],
        id = key + ':' + i,
        E = R[id] || {},
        q = Math.floor(a / b),
        r = a % b,
        hintOpen = E.h;
      h +=
        '<div style="border-top:1px solid var(--line,#e5e0d8);padding:10px 0">' +
        '<p style="margin:0 0 6px"><b>' +
        (i + 1) +
        '.</b> ' +
        (x.t ? esc(x.t) + ' <span class="muted">(' + ldFmt(a) + ' ÷ ' + b + ')</span>' : '<span style="font-size:20px">' + ldFmt(a) + ' ÷ ' + b + '</span>') +
        '</p>';
      if (E.ok)
        h += '<p style="margin:0;color:var(--who)"><b>✓ ' + esc(E.q) + (E.r ? ' remainder ' + esc(E.r) : '') + '</b>' + (E.n > 1 ? ' <span class="small muted">(' + E.n + ' tries)</span>' : '') + '</p>';
      else
        h +=
          '<div class="btns" style="align-items:center">' +
          '<input id="ldq-' + id.replace(':', '-') + '" inputmode="numeric" autocomplete="off" placeholder="answer" style="width:110px;font-size:18px" value="' + esc(E.q || '') + '">' +
          '<span>remainder</span><input id="ldr-' + id.replace(':', '-') + '" inputmode="numeric" autocomplete="off" placeholder="none" style="width:80px;font-size:18px" value="' + esc(E.r || '') + '">' +
          '<button class="btn small" data-act="ld-chk" data-v="' + who + '|' + id + '|' + a + '|' + b + '">Check</button>' +
          (!hintOpen && !mum ? '<button class="btn ghost small" data-act="ld-hint" data-v="' + who + '|' + id + '">Hint</button>' : '') +
          '</div>' +
          (E.n && !E.ok
            ? '<p class="small" style="margin:6px 0 0">' +
              (E.n >= 3
                ? 'Leave this one for Mum to look at with you, and go on to the next.'
                : 'Not yet. Multiply your answer by ' + b + ' and add your remainder. Do you get ' + ldFmt(a) + '? Find the step that went wrong and try again.') +
              '</p>'
            : '');
      if (hintOpen) h += '<p class="small" style="margin:6px 0 0">💡 ' + esc(ldHint(a, b)) + '</p>';
      if (mum)
        h +=
          '<p class="small muted" style="margin:6px 0 0">For Mum: ' +
          q +
          (r ? ' remainder ' + r : '') +
          (E.n ? ' · she tried ' + E.n + ' time' + (E.n > 1 ? 's' : '') + (E.ok ? '' : ', last “' + esc(E.q || '') + (E.r ? ' r ' + esc(E.r) : '') + '”') : ' · not tried yet') +
          (E.h ? ' · used the hint' : '') +
          '</p>';
      h += '</div>';
    });
    h += '</div>';
    if (L && L.narrate) h += '<div class="card"><p style="margin:0">🗣 ' + esc(L.narrate) + '</p></div>';
    h +=
      '<div class="card"><div class="btns">' +
      loopTickFor(open, 'Lesson done') +
      (mum ? '<span class="small muted">Mum’s answers are showing for 30 minutes.</span>' : '<button class="btn ghost small" data-act="ld-mum">For Mum: show the answers</button>') +
      '</div></div>';
    return { title: 'Long division' + (isRev ? ' · review' : ' · lesson ' + key), who: who, body: h };
  }
  function ldAct(act, v) {
    var p;
    if (act === 'ld-step') {
      p = v.split(':');
      ui.ldStep = ui.ldStep || {};
      ui.ldStep[p[0]] = p[1] === '0' ? 0 : Math.max(0, (ui.ldStep[p[0]] || 0) + +p[1]);
      refreshSheet();
      return;
    }
    if (act === 'ld-go') {
      openSheet('ldiv:' + v);
      return;
    }
    if (act === 'ld-mum') {
      var back = ui.sheet;
      var go = function () {
        ui.ldMum = Date.now();
        openSheet(back);
      };
      if (hasPin('mum')) askPin('mum', 'check', go);
      else go();
      return;
    }
    p = v.split('|');
    var R = ldS(p[0]),
      E = R[p[1]] || (R[p[1]] = {});
    if (act === 'ld-hint') {
      E.h = 1;
    } else if (act === 'ld-chk') {
      var dom = p[1].replace(':', '-'),
        qe = document.getElementById('ldq-' + dom),
        re = document.getElementById('ldr-' + dom),
        qv = ((qe && qe.value) || '').replace(/[\s,]/g, ''),
        rv = ((re && re.value) || '').replace(/[\s,]/g, ''),
        a = +p[2],
        b = +p[3];
      if (!/^\d+$/.test(qv) || (rv && !/^\d+$/.test(rv))) {
        toast('Type the answer in figures');
        return;
      }
      E.q = qv;
      E.r = rv && +rv ? rv : '';
      E.n = (E.n || 0) + 1;
      E.ok = +qv === Math.floor(a / b) && (+rv || 0) === a % b ? 1 : 0;
      E.d = today();
      if (E.ok) toast('✓ Right');
    }
    save();
    refreshSheet();
  }
