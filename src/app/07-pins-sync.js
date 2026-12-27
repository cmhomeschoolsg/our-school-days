  // ---------- PINs (kept in the synced state) and the hook the sync module uses ----------
  var PIN_WHO = { emma: NM.emma, emily: NM.emily, mum: 'Mum' };
  function pinFor(profile) {
    return { emma: 'emma', emily: 'emily', together: 'mum', all: 'mum' }[profile] || 'mum';
  }
  function hasPin(who) {
    return !!(S.pins && S.pins[who] && S.pins[who].h);
  }
  function sha(text) {
    try {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (b) {
        return Array.prototype.map
          .call(new Uint8Array(b), function (x) {
            return ('0' + x.toString(16)).slice(-2);
          })
          .join('');
      });
    } catch (e) {
      return Promise.resolve(text);
    }
  }
  var pinLock = { n: 0, until: 0 };
  // Ask for a PIN, then run `then`. mode 'check' or 'set' (enter twice).
  function askPin(who, mode, then) {
    ui.pin = { who: who, mode: mode || 'check', then: then, a: '', first: null, msg: '' };
    openSheet('pin');
  }
  function pinSheet() {
    var P = ui.pin;
    var title =
      P.mode === 'set'
        ? P.first == null
          ? 'New PIN for ' + PIN_WHO[P.who]
          : 'Type it again'
        : PIN_WHO[P.who] + '’s PIN';
    var dots = '';
    for (var k = 0; k < 4; k++)
      dots += '<span class="box' + (k < P.a.length ? ' f' : '') + '" style="width:44px;height:44px"></span>';
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'];
    var body =
      '<div class="card" style="display:flex;flex-direction:column;align-items:center;gap:14px"><h3 style="margin:0">' +
      esc(title) +
      '</h3><div class="boxes">' +
      dots +
      '</div>' +
      '<p class="small" style="margin:0;min-height:1.4em;color:var(--warn)">' +
      esc(P.msg) +
      '</p>' +
      '<div style="display:grid;grid-template-columns:repeat(3,72px);gap:10px">' +
      keys
        .map(function (k) {
          return k
            ? '<button class="btn ghost" style="height:64px;font-size:24px" data-act="pinkey" data-v="' +
                k +
                '">' +
                k +
                '</button>'
            : '<span></span>';
        })
        .join('') +
      '</div></div>';
    return {
      title: P.mode === 'set' ? 'Set a PIN' : 'Who is this?',
      who: P.who === 'emily' ? 'emily' : P.who === 'emma' ? 'emma' : 'together',
      body: body
    };
  }
  function pinKey(k) {
    var P = ui.pin;
    if (!P) return;
    if (Date.now() < pinLock.until) {
      P.msg = 'Too many tries. Wait ' + Math.ceil((pinLock.until - Date.now()) / 1000) + ' seconds.';
      refreshSheet();
      return;
    }
    if (k === '⌫') P.a = P.a.slice(0, -1);
    else if (P.a.length < 4) P.a += k;
    P.msg = '';
    if (P.a.length < 4) {
      refreshSheet();
      return;
    }
    var entered = P.a;
    P.a = '';
    if (P.mode === 'set') {
      if (P.first == null) {
        P.first = entered;
        refreshSheet();
        return;
      }
      if (P.first !== entered) {
        P.first = null;
        P.msg = 'Those didn’t match. Start again.';
        refreshSheet();
        return;
      }
      var salt = Math.random().toString(36).slice(2, 10);
      sha(salt + entered).then(function (h) {
        S.pins = S.pins || {};
        S.pins[P.who] = { s: salt, h: h };
        save();
        toast(PIN_WHO[P.who] + '’s PIN is set');
        var t = P.then;
        ui.pin = null;
        closeSheet(true);
        if (t) t();
      });
      return;
    }
    var rec = S.pins && S.pins[P.who];
    if (!rec) {
      var t0 = P.then;
      ui.pin = null;
      closeSheet(true);
      if (t0) t0();
      return;
    }
    sha(rec.s + entered).then(function (h) {
      if (h === rec.h) {
        pinLock.n = 0;
        var t = P.then;
        ui.pin = null;
        closeSheet(true);
        if (t) t();
      } else {
        pinLock.n++;
        if (pinLock.n >= 5) {
          pinLock.until = Date.now() + 60000;
          pinLock.n = 0;
        }
        P.msg = 'That PIN isn’t right.';
        refreshSheet();
      }
    });
  }
  // The sync module (sync.js) talks to the app through this.
  window.SD = {
    state: function () {
      return S;
    },
    stored: function () {
      try {
        localStorage.setItem(KEY, JSON.stringify(S));
      } catch (e) {}
    },
    replace: function (obj) {
      S = obj;
      Object.keys(defaults).forEach(function (k) {
        if (S[k] === undefined) S[k] = defaults[k];
      });
    },
    redraw: function () {
      var a = document.activeElement;
      var typing = a && (a.tagName === 'TEXTAREA' || a.tagName === 'INPUT');
      if (typing) return;
      if (window.SDdrawing) {
        window.SDredrawWanted = 1; // she is writing on a board: wait until the pen lifts
        return;
      }
      render();
      if (ui.sheet && ui.sheet !== 'pin') refreshSheet();
    },
    toast: function (m) {
      toast(m);
    },
    signedIn: function () {
      ui.blobErr = null;
      blobPump();
    }
  };
  function syncCardHTML() {
    var Y = window.SDsync;
    var body = '<div class="card"><h3>Sync between devices</h3>';
    if (!Y)
      return (
        body +
        '<p class="small muted" style="margin:0">Syncing is starting up. If this stays, open the app with internet once.</p></div>'
      );
    var st = Y.status();
    if (!st.available)
      return (
        body +
        '<p class="small muted" style="margin:0">' +
        esc(st.note || 'Syncing works in the family web address of the app.') +
        '</p></div>'
      );
    if (st.user) {
      body +=
        '<p style="margin:0 0 6px">✓ Signed in as <b>' +
        esc(st.user) +
        '</b>. ' +
        (st.online
          ? 'Ticks and progress are shared between all your devices.'
          : 'Offline now: changes are kept and will sync when there is internet.') +
        '</p>' +
        '<p class="small muted" style="margin:0 0 8px">' +
        (st.pending
          ? st.pending + ' change' + (st.pending > 1 ? 's' : '') + ' waiting to sync. '
          : 'Everything is synced. ') +
        (st.last
          ? 'Last sync ' + new Date(st.last).toLocaleTimeString('en-SG', { hour: 'numeric', minute: '2-digit' }) + '.'
          : '') +
        '</p>' +
        '<div class="btns"><button class="btn ghost small" data-act="syncout">Sign this device out</button></div>';
    } else {
      body +=
        '<p class="small" style="margin:0 0 8px">Sign this device in to the family account once. After that it stays signed in and the girls only use their PINs.</p>' +
        '<div style="display:flex;flex-direction:column;gap:8px;max-width:420px"><input type="text" id="sync-email" autocomplete="username" inputmode="email" autocapitalize="off" placeholder="Family email" value="' +
        esc(st.lastEmail || '') +
        '"><input type="password" id="sync-pass" autocomplete="current-password" placeholder="Family app password"></div>' +
        '<p class="small" id="sync-msg" style="margin:6px 0;color:var(--warn)">' +
        esc(st.error || '') +
        '</p>' +
        '<div class="btns"><button class="btn small" data-act="syncin">Sign in</button><button class="btn ghost small" data-act="syncnew">First time: create the family account</button></div>' +
        '<p class="small muted" style="margin:8px 0 0">Use a new password just for this app, at least 8 characters, not your Gmail password.</p>';
    }
    return body + '</div>';
  }
  function pinCardHTML() {
    var rows = ['mum', 'emma', 'emily']
      .map(function (w) {
        return (
          '<li><span><b>' +
          PIN_WHO[w] +
          '</b> · <span class="muted">' +
          (hasPin(w) ? 'PIN set' : 'no PIN yet') +
          '</span></span><span class="btns" style="flex:none"><button class="btn ghost small" data-act="pinset" data-v="' +
          w +
          '">' +
          (hasPin(w) ? 'Change' : 'Set PIN') +
          '</button>' +
          (hasPin(w) ? '<button class="btn ghost small" data-act="pinrm" data-v="' + w + '">Remove</button>' : '') +
          '</span></li>'
        );
      })
      .join('');
    return (
      '<div class="card"><h3>PINs</h3><p class="small muted" style="margin:0 0 8px">' + NM.emma + ' and ' + NM.emily + ' type their PIN to open their own list. Mum’s PIN guards this Grown-ups page and the Together and Everything lists. PINs are shared by all your synced devices.</p><ul class="list">' +
      rows +
      '</ul></div>'
    );
  }

