/* The table: things to move about on the screen, for when the real ones aren't to hand.
   Coins (US, as the guides use them), sticks and bundles of ten, beads and chains of ten, two-colour counters,
   dice, number cards, dot cards, fraction strips and blocks. Each lesson keeps its own table, for each girl.
   Nothing on the table counts for her or gives answers: it is only her own things to arrange. */
(function () {
  var A = function () { return window.SDapp; };
  var T = { key: null, who: null, sel: null, kinds: null };
  var COIN = { penny: ['1¢', '#c07a3a', 34], nickel: ['5¢', '#a9a9a9', 40], dime: ['10¢', '#b8b8b8', 31], quarter: ['25¢', '#c4c4c4', 46], half: ['50¢', '#cfcfcf', 52] };
  var BLOCKC = ['#d62828', '#1d4ed8', '#16a34a', '#eab308', '#9333ea', '#f97316', '#ffffff', '#db2777'];
  function store() {
    var S = A().S(); S.tbl = S.tbl || {}; S.tbl[T.who] = S.tbl[T.who] || {};
    return S.tbl[T.who][T.key] = S.tbl[T.who][T.key] || [];
  }
  function save() { A().save(); }
  function esc(s) { return A().esc(s); }
  function art(it) {
    var k = it.k;
    if (COIN[k]) { var c = COIN[k]; return '<span class="tb-coin" style="width:' + c[2] + 'px;height:' + c[2] + 'px;background:' + c[1] + '">' + c[0] + '</span>'; }
    if (k === 'dollar') return '<span class="tb-bill">$1</span>';
    if (k === 'stick') return '<span class="tb-stick"></span>';
    if (k === 'bundle') return '<span class="tb-bundle">' + new Array(11).join('<i></i>') + '<b></b></span>';
    if (k === 'bead') return '<span class="tb-bead" style="background:' + (it.c || '#d62828') + '"></span>';
    if (k === 'chain') return '<span class="tb-chain">' + new Array(11).join('<i style="background:' + (it.c || '#d62828') + '"></i>') + '</span>';
    if (k === 'counter') return '<span class="tb-counter" style="background:' + (it.f ? '#facc15' : '#dc2626') + '"></span>';
    if (k === 'die') return '<span class="tb-die">' + pips(it.v || 1) + '</span>';
    if (k === 'num') return '<span class="tb-card">' + esc(String(it.v)) + '</span>';
    if (k === 'dots') return '<span class="tb-card tb-dots">' + dots(it.v) + '</span>';
    if (k === 'frac') { var w = Math.round(240 / it.v); return '<span class="tb-frac" style="width:' + w + 'px;background:' + BLOCKC[(it.v - 1) % 8] + '33">' + (it.v === 1 ? '1' : '<sup>1</sup>&frasl;<sub>' + it.v + '</sub>') + '</span>'; }
    if (k === 'block') return '<span class="tb-block" style="background:' + (it.c || '#d62828') + '"></span>';
    return '?';
  }
  function pips(n) {
    var P = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n] || [4], h = '';
    for (var i = 0; i < 9; i++) h += '<i' + (P.indexOf(i) >= 0 ? ' class="on"' : '') + '></i>';
    return h;
  }
  function dots(n) { var h = ''; for (var i = 0; i < n; i++) h += '<i></i>'; return h; }
  // what can go on the table: the guides' everyday things for each year
  var SETS = {
    y1: [['penny', 'Penny'], ['nickel', 'Nickel'], ['dime', 'Dime'], ['quarter', 'Quarter'], ['half', 'Half dollar'], ['dollar', '$1 bill'], ['stick', 'Stick'], ['bundle', 'Bundle of 10'], ['bead', 'Bead'], ['chain', 'Chain of 10'], ['counter', 'Counter'], ['die', 'Die']],
    y5: [['counter', 'Counter'], ['bead', 'Bead'], ['die', 'Die'], ['block', 'Block'], ['penny', 'Penny'], ['dime', 'Dime'], ['quarter', 'Quarter'], ['dollar', '$1 bill']]
  };
  function html(who, key, set) {
    T.who = who; T.key = key; T.set = set || 'y5';
    var items = store(), sel = T.sel != null && items[T.sel] ? items[T.sel] : null, set0 = SETS[T.set] || SETS.y5;
    var h = '<div class="tb-pal">' + set0.map(function (x) { return '<button class="tb-add" data-act="tb-add" data-v="' + x[0] + '">' + art({ k: x[0], v: 1 }) + '<small>' + esc(x[1]) + '</small></button>'; }).join('') + '</div>';
    h += '<details class="tb-more"><summary>Cards and strips</summary><div class="tb-pal">' +
      (T.set === 'y1' ? '<span class="small muted">Number cards</span>' + range(0, 20).map(function (n) { return '<button class="tb-add" data-act="tb-add" data-v="num:' + n + '">' + n + '</button>'; }).join('') +
        '<span class="small muted">Dot cards</span>' + range(1, 10).map(function (n) { return '<button class="tb-add" data-act="tb-add" data-v="dots:' + n + '">' + n + '</button>'; }).join('') : '') +
      '<span class="small muted">Fraction strips</span>' + [1, 2, 3, 4, 5, 6, 8, 10, 12].map(function (n) { return '<button class="tb-add" data-act="tb-add" data-v="frac:' + n + '">' + (n === 1 ? '1 whole' : '1/' + n) + '</button>'; }).join('') +
      '<span class="small muted">Colours</span>' + BLOCKC.map(function (c, i) { return '<button class="tb-add" data-act="tb-col" data-v="' + i + '" style="background:' + c + ';width:28px;height:28px;border-radius:50%"></button>'; }).join('') + '</div></details>';
    h += '<div class="tb-tools">' + (sel ? selTools(sel) : '<span class="small muted">Tap a thing to add it. Drag things about. Tap one to choose it.</span>') +
      '<button class="bt-inkb" data-act="tb-clear">Clear the table</button></div>';
    h += '<div class="tb-mat" data-tbk="' + esc(key) + '">' + items.map(function (it, i) { return '<span class="tb-it' + (i === T.sel ? ' sel' : '') + '" data-i="' + i + '" style="left:' + it.x + '%;top:' + it.y + '%">' + art(it) + '</span>'; }).join('') + '</div>';
    setTimeout(init, 0);
    return h;
  }
  function range(a, b) { var o = []; for (var i = a; i <= b; i++) o.push(i); return o; }
  function selTools(it) {
    var h = '';
    if (it.k === 'bundle' || it.k === 'chain') h += '<button class="bt-inkb" data-act="tb-break">Untie into 10</button>';
    if (it.k === 'stick' || it.k === 'bead') h += '<button class="bt-inkb" data-act="tb-ten">Tie 10 together</button>';
    if (it.k === 'counter') h += '<button class="bt-inkb" data-act="tb-flip">Turn over</button>';
    if (it.k === 'die') h += '<button class="bt-inkb" data-act="tb-roll">Roll</button>';
    return h + '<button class="bt-inkb" data-act="tb-copy">One more</button><button class="bt-inkb" data-act="tb-copy10">Ten more</button><button class="bt-inkb" data-act="tb-del">Take away</button>';
  }
  function place(items) {   // a free spot, in rows from the top left
    for (var y = 4; y < 90; y += 12) for (var x = 3; x < 90; x += 9) {
      if (!items.some(function (it) { return Math.abs(it.x - x) < 7 && Math.abs(it.y - y) < 9; })) return { x: x, y: y };
    }
    return { x: 5 + Math.random() * 80, y: 5 + Math.random() * 80 };
  }
  var COL = 0;
  function act(a, v) {
    var items = store(), it = T.sel != null ? items[T.sel] : null, p;
    switch (a) {
      case 'tb-add':
        var kv = String(v).split(':'); p = place(items);
        items.push({ k: kv[0], v: kv[1] ? +kv[1] : (kv[0] === 'die' ? 1 + Math.floor(Math.random() * 6) : 1), c: BLOCKC[COL], x: p.x, y: p.y });
        T.sel = items.length - 1; break;
      case 'tb-col': COL = +v; if (it && (it.k === 'bead' || it.k === 'block' || it.k === 'chain')) it.c = BLOCKC[COL]; break;
      case 'tb-del': if (it) { items.splice(T.sel, 1); T.sel = null; } break;
      case 'tb-copy': if (it) { p = place(items); items.push({ k: it.k, v: it.v, c: it.c, f: it.f, x: p.x, y: p.y }); T.sel = items.length - 1; } break;
      case 'tb-copy10': if (it) { for (var j = 0; j < 10; j++) { p = place(items); items.push({ k: it.k, v: it.k === 'die' ? 1 + Math.floor(Math.random() * 6) : it.v, c: it.c, f: it.f, x: p.x, y: p.y }); } } break;
      case 'tb-flip': if (it) it.f = !it.f; break;
      case 'tb-roll': if (it) it.v = 1 + Math.floor(Math.random() * 6); break;
      case 'tb-break':
        if (it) { var one = it.k === 'bundle' ? 'stick' : 'bead', x0 = it.x, y0 = it.y, c0 = it.c; items.splice(T.sel, 1); for (var i = 0; i < 10; i++) items.push({ k: one, c: c0, x: Math.min(95, x0 + (i % 5) * 4), y: Math.min(92, y0 + Math.floor(i / 5) * 8) }); T.sel = null; }
        break;
      case 'tb-ten':
        if (it) {
          var same = []; items.forEach(function (o, i) { if (o.k === it.k && same.length < 10) same.push(i); });
          if (same.length < 10) { A().toast('You need 10 ' + (it.k === 'stick' ? 'sticks' : 'beads') + ' on the table to tie them together.'); return; }
          var x1 = it.x, y1 = it.y, c1 = it.c; same.sort(function (a, b) { return b - a; }).forEach(function (i) { items.splice(i, 1); });
          items.push({ k: it.k === 'stick' ? 'bundle' : 'chain', c: c1, x: x1, y: y1 }); T.sel = items.length - 1;
        }
        break;
      case 'tb-clear':
        if (!items.length) return;
        if (T.sure !== 'clear') { T.sure = 'clear'; A().toast('Tap Clear the table again to take everything off.'); setTimeout(function () { T.sure = null; }, 4000); return; }
        T.sure = null; items.length = 0; T.sel = null; break;
      case 'tb-sel': T.sel = T.sel === +v ? null : +v; break;
    }
    save(); A().refresh();
  }
  function init() {
    document.querySelectorAll('.tb-mat').forEach(function (mat) {
      if (mat._on) return; mat._on = 1;
      var drag = null;
      mat.addEventListener('pointerdown', function (e) {
        var el = e.target.closest('.tb-it'); if (!el) return;
        var r = mat.getBoundingClientRect(), i = +el.getAttribute('data-i');
        drag = { el: el, i: i, sx: e.clientX, sy: e.clientY, moved: false, r: r, ox: parseFloat(el.style.left), oy: parseFloat(el.style.top) };
        try { el.setPointerCapture(e.pointerId); } catch (er) {}
        e.preventDefault();
      });
      mat.addEventListener('pointermove', function (e) {
        if (!drag) return;
        var dx = (e.clientX - drag.sx) / drag.r.width * 100, dy = (e.clientY - drag.sy) / drag.r.height * 100;
        if (Math.abs(dx) + Math.abs(dy) > 1) drag.moved = true;
        drag.el.style.left = Math.max(0, Math.min(96, drag.ox + dx)) + '%'; drag.el.style.top = Math.max(0, Math.min(94, drag.oy + dy)) + '%';
      });
      var up = function () {
        if (!drag) return;
        var items = store(), it = items[drag.i];
        if (it) { it.x = parseFloat(drag.el.style.left); it.y = parseFloat(drag.el.style.top); }
        var wasTap = !drag.moved; drag = null;
        save();
        if (wasTap) act('tb-sel', String(items.indexOf(it)));
      };
      mat.addEventListener('pointerup', up); mat.addEventListener('pointercancel', up);
    });
  }
  window.SDTBL = { html: html, act: act };
})();
