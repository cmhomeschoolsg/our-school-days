  // ---------- Long division: four short lessons the older girl does on her own (Dec 2026) ----------
  // Dividing by a two- and three-digit number. She missed Beauty & Truth's own long-division lessons (AR Y3 T3 W4-W5,
  // AR Y4 T3 W1-W2) when she came from another maths course. The words are ours; the method is B&T's (checked against
  // her guides 18 Dec 2026): estimate the answer first, write the table of the divisor (1x to 9x) at the side, then
  // Divide, Multiply, Subtract, Compare, Bring down, saying what each number stands for (tens, hundreds...), write 0 when
  // the divisor will not go in, and check by multiplying (adding the remainder).
  // Working stays on paper: the page shows one worked example a step at a time, then sums she works in her book and
  // types only the answer. One small hint per sum (never the answer). The answers stay hidden from her; Mum sees them
  // with her PIN. Rows come from the loop L_eldiv (items marked once: gone once done in an earlier week); a review of
  // three sums comes every 4th week after the last lesson.
  var LD_STEPS = [
    '<b>Estimate</b> the answer, and write the <b>table</b> of the divisor at the side of your page (1 × 24 down to 9 × 24).',
    '<b>Divide.</b> Find the biggest number in your table that is not more than the part you are dividing.',
    '<b>Multiply</b> and write the product underneath.',
    '<b>Subtract.</b>',
    '<b>Compare.</b> What is left must be smaller than the divisor.',
    '<b>Bring down</b> the next figure, and begin again at Divide.'
  ];
  var LD_LESSONS = {
    1: {
      name: 'Dividing by a two-digit number',
      intro: [
        'A bakery has 744 pineapple tarts to pack into boxes of 24. How many boxes will it fill? You could count them out one box at a time, but that would take all afternoon. Long division is the quick way.',
        'It is the short division you know, with the working written down, because 24 is too big to divide by in your head. Say what each number stands for as you go: 74 here means 74 tens. These are the steps:'
      ].concat(LD_STEPS).concat(['Get your maths book and a pencil. Tap “Start” and copy the example into your book as it grows.']),
      ex: [744, 24],
      est: '24 is close to 25, and 744 is close to 750. There are 30 twenty-fives in 750, so the answer will be about 30.',
      exEnd: 'The bakery fills 31 boxes. Our estimate, 30, was close.',
      sums: [[682, 22], [1548, 43], { t: 'A school hall has 1302 chairs set out in rows of 21. How many rows are there?', a: 1302, b: 21 }]
    },
    2: {
      name: 'Noughts in the answer, and checking each step',
      intro: [
        'Two things catch people out in long division.',
        'The first is a <b>nought</b>. When the divisor will not go into the part you have, write <b>0</b> in the answer, then bring down the next figure. Never skip a place, or every figure after it will be in the wrong place.',
        'The second is a wrong figure. The <b>Compare</b> step catches it. If what is left after you subtract is as big as the divisor, or bigger, your figure was too small: try one more. If the multiply gives more than you have, it was too big: try one less. Your table of the divisor stops most of these mistakes before they happen.',
        'Copy the example into your book, one step at a time.'
      ],
      ex: [7548, 37],
      est: '37 is about 40, and 7548 is about 8000. 8000 ÷ 40 = 200, so the answer will be about 200.',
      exEnd: 'Our estimate, 200, was close.',
      sums: [[6527, 32], [4896, 16], { t: 'A durian seller packs 1000 durians into baskets of 45. How many baskets are full, and how many durians are left over?', a: 1000, b: 45 }]
    },
    3: {
      name: 'On your own',
      intro: [
        'Today there is no example. For each sum, in your book: estimate, write the table of the divisor, then Divide, Multiply, Subtract, Compare, Bring down.',
        'Before you type an answer, check it: multiply your answer by the divisor and add the remainder. You should get the number you started with.'
      ],
      sums: [[5213, 49], [9999, 33], { t: 'A ferry can carry 64 cars. 1500 cars are waiting. How many full trips can it make, and how many cars are left for one more trip?', a: 1500, b: 64 }],
      narrate: 'When you have finished, tell Mum in your own words how you do long division: the steps, and what the table and the Compare step are for.'
    },
    4: {
      name: 'Dividing by a three-digit number',
      intro: [
        'The steps do not change when the divisor has three figures. The table helps even more now: write 1 × 209 down to 9 × 209 before you start, and you will never have to guess.',
        'Copy the example into your book, one step at a time.'
      ],
      ex: [7524, 209],
      est: '209 is about 200, and 7524 is about 7600. 7600 ÷ 200 = 38, so the answer will be a little under 38.',
      exEnd: 'Our estimate was close.',
      sums: [[8750, 125], [23456, 112], { t: 'A printer has 4500 sheets of paper. Each book needs 144 sheets. How many books can it print, and how many sheets are left?', a: 4500, b: 144 }]
    }
  };
  function ldS(who) {
    var a = (S.ldiv = S.ldiv || {});
    return a[who] || (a[who] = {});
  }
  function ldFmt(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }
  var LD_PLACE = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands'];
  // The working, step by step, the way it is done on paper. Each step: the part being divided, the figure from the table.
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
      var g = Math.floor(cur / b);
      steps.push({ end: j, cur: cur, q: g, prod: g * b, rem: cur - g * b, first: j === i, lead: i, place: LD_PLACE[D.length - 1 - j] || '' });
      cur = cur - g * b;
    }
    return { a: a, b: b, D: D, steps: steps, q: Math.floor(a / b), r: a % b };
  }
  function ldTable(b) {
    var out = [];
    for (var k = 1; k <= 9; k++) out.push(k + ' × ' + b + ' = ' + k * b);
    return out.join('\n');
  }
  // A picture of the working in a fixed-width box, as far as part `upto` (each division step has 3 parts: divide, multiply, subtract & bring down)
  function ldPic(W, upto) {
    var bs = String(W.b),
      off = bs.length + 2,
      width = off + W.D.length + 1,
      lines = [],
      qline = new Array(width).join(' ').split('');
    function put(txt, endCol) {
      var s = new Array(width).join(' ').split('');
      for (var c = 0; c < txt.length; c++) s[off + endCol - txt.length + 1 + c] = txt[c];
      return s.join('');
    }
    var body = [],
      parts = 0;
    W.steps.forEach(function (st, k) {
      if (parts >= upto) return;
      qline[off + st.end] = String(st.q);
      parts++;
      if (parts >= upto) return;
      body.push(put(String(st.prod), st.end));
      body.push(put(new Array(Math.max(String(st.cur).length, String(st.prod).length) + 1).join('-'), st.end));
      parts++;
      if (parts >= upto) return;
      var nx = W.steps[k + 1];
      body.push(nx ? put(String(nx.cur), nx.end) : put(String(st.rem), st.end));
      parts++;
    });
    lines.push(qline.join('').replace(/\s+$/, ''));
    lines.push(new Array(off + 1).join(' ') + new Array(W.D.length + 1).join('_'));
    lines.push(bs + ' )' + W.D.join(''));
    return lines.concat(body).join('\n');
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
      if (st.place) t.push(st.cur + ' here means ' + st.cur + ' ' + (st.cur === 1 && st.place !== 'ones' ? st.place.replace(/s$/, '') : st.place === 'ones' && st.cur === 1 ? 'one' : st.place) + '.');
      if (!st.q) {
        t.push('Divide: ' + b + ' will not go into ' + st.cur + ' at all, so write 0 in the answer, above the last figure of ' + st.cur + '.');
        return t.join(' ');
      }
      t.push('Divide: look at your table. The biggest number in it that is not more than ' + st.cur + ' is ' + st.prod + ', which is ' + st.q + ' × ' + b + '. Write ' + st.q + ' in the answer, above the last figure of ' + st.cur + '.');
    } else if (part === 1) {
      t.push('Multiply: ' + st.q + ' × ' + b + ' = ' + st.prod + '. Write it under ' + st.cur + '.');
    } else {
      t.push('Subtract: ' + st.cur + ' − ' + st.prod + ' = ' + st.rem + '.');
      t.push(st.rem ? 'Compare: ' + st.rem + ' is smaller than ' + b + ', good.' : 'Compare: nothing is left.');
      var nx = W.steps[Math.floor(k / 3) + 1];
      if (nx) t.push('Bring down the ' + W.D[nx.end] + ' to make ' + nx.cur + '.');
      else t.push(st.rem ? 'There are no more figures to bring down, so ' + st.rem + ' is the remainder.' : 'There are no more figures to bring down, so there is no remainder.');
    }
    return t.join(' ');
  }
  // The one hint for a sum: where to start and to use the table. Never a figure of the answer.
  function ldHint(a, b) {
    var st = ldWork(a, b).steps[0];
    return 'Write the table of ' + b + 's first: 1 × ' + b + ', 2 × ' + b + ', and so on up to 9 × ' + b + '. Then start with ' + st.cur + (st.lead > 0 ? ', the first part of ' + ldFmt(a) + ' that ' + b + ' will go into' : '') + ', and find the biggest number in your table that is not more than ' + st.cur + '.';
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
      h += '<div class="card"><h3>Long division · review</h3><p style="margin:0">Three sums to keep long division fresh. Work them in your book: estimate, write the table of the divisor, then Divide, Multiply, Subtract, Compare, Bring down. Check each one by multiplying back before you type it.</p></div>';
    else {
      h += '<div class="card"><div class="kicker">Lesson ' + key + ' · about 10 minutes</div><h3 style="margin:2px 0 8px">' + esc(L.name) + '</h3>';
      L.intro.forEach(function (p, i) {
        h += /^<b>/.test(p) && i > 0 ? '<p style="margin:0 0 6px;padding-left:14px">• ' + p + '</p>' : '<p style="margin:0 0 8px">' + p + '</p>';
      });
      h += '</div>';
      if (L.ex) {
        var W = ldWork(L.ex[0], L.ex[1]),
          total = W.steps.length * 3 + 1,
          k = Math.min(ui.ldStep[key] || 0, total);
        h +=
          '<div class="card" data-noundo><h3 style="margin:0 0 6px">Example: ' +
          ldFmt(W.a) +
          ' ÷ ' +
          W.b +
          '</h3><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start;margin:0 0 8px"><pre style="flex:1 1 200px;font-family:Menlo,Consolas,monospace;font-size:22px;line-height:1.15;margin:0;padding:10px;background:var(--card2,#f6f3ee);border-radius:8px;overflow-x:auto">' +
          esc(ldPic(W, Math.max(0, k - 1))) +
          '</pre>' +
          (k ? '<pre style="flex:0 0 auto;font-family:Menlo,Consolas,monospace;font-size:15px;line-height:1.35;margin:0;padding:10px;border:1px dashed var(--line,#d8d2c8);border-radius:8px">Table of ' + W.b + 's\n' + esc(ldTable(W.b)) + '</pre>' : '') +
          '</div>';
        if (k === 1) h += '<p style="margin:0 0 8px">Estimate: ' + esc(L.est) + ' Then write the table of ' + W.b + 's at the side of your page, as here.</p>';
        else if (k > 1) h += '<p style="margin:0 0 8px">' + esc(ldSay(W, k - 2)) + '</p>';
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
    h += '<div class="card"><h3 style="margin:0 0 4px">' + (isRev ? 'Sums' : 'Now you') + '</h3><p class="small muted" style="margin:0 0 10px">Work each one in your book, with its estimate and the table of the divisor at the side. Type only the answer and the remainder (leave the remainder empty if there is none).' + (mum ? '' : ' If you are stuck, one hint is there for each sum.') + '</p>';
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
