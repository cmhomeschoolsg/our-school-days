  function toggleTick(id) {
    var d = cur();
    if (!d) return;
    var a = dList(d.w, id);
    var k = a.lastIndexOf(d.n);
    if (k >= 0) removeAt(id, k);
    else addToday(id);
  }

  function choose(pickId, listKey, liId) {
    var d = cur();
    var item = allDaily(listKey).filter(function (i) {
      return i.id === pickId;
    })[0];
    var chosen = d.picks[pickId] || (d.picks[pickId] = []);
    var wd = weekDone(d.w);
    var k = chosen.indexOf(liId);
    if (k >= 0) {
      chosen.splice(k, 1);
      if (wd[liId] === d.n) delete wd[liId];
      delete S.narrWritten[d.w + ':' + liId];
    } else {
      if (chosen.length >= item.n) {
        var drop = chosen.shift();
        if (wd[drop] === d.n) delete wd[drop];
        delete S.narrWritten[d.w + ':' + drop];
      }
      chosen.push(liId);
      wd[liId] = d.n;
    }
    save();
  }

  app.addEventListener('click', handle);
  document.addEventListener('click', function (e) {
    if (e.target.closest('.scrim') || e.target.closest('.vpop')) handle(e);
  });
  // With pinyin hidden, tapping a character shows its pinyin.
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('.nopy .py');
    if (c) c.classList.toggle('show');
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.getAttribute && el.getAttribute('data-calf')) {
      var cf = el.getAttribute('data-calf').split('|'),
        cc = calObj(),
        obj = cc[cf[0]][cf[1]];
      if (obj) {
        obj[cf[2]] = el.value.trim();
        if (cf[0] === 'off' && cf[2] === 's' && (!obj.e || obj.e < obj.s)) obj.e = obj.s;
        save();
        setTimeout(function () {
          refreshSheet();
          render();
        }, 0);
      }
      return;
    }
    if (el.id === 'zwphoto' && el.files && el.files[0]) {
      ui.zwKind = el.getAttribute('data-kind');
      shrinkPhoto(el.files[0]).then(function (b) {
        ui.zwPhotoBlob = b;
        if (ui.zwPhotoUrl) URL.revokeObjectURL(ui.zwPhotoUrl);
        ui.zwPhotoUrl = URL.createObjectURL(b);
        refreshSheet();
      });
      return;
    }
    if (el.id === 'ubfile' && el.files && el.files[0]) {
      ubImport(el.files[0]);
      el.value = '';
    }
    if (el.matches && el.matches('[data-act="bookpage"]')) {
      var pgn = parseInt(el.value, 10);
      S.ptr['page_' + el.getAttribute('data-k')] = { p: pgn > 0 ? pgn : 0 };
      save();
      refreshSheet();
      render();
      return;
    }
    if (el.id === 'cwphoto' && el.files && el.files[0]) {
      var nt0 = document.getElementById('cwnote');
      if (nt0 && ui.cwDraft) ui.cwDraft.note = nt0.value;
      shrinkPhoto(el.files[0]).then(function (b) {
        ui.cwPhotoBlob = b;
        if (ui.cwPhotoUrl) URL.revokeObjectURL(ui.cwPhotoUrl);
        ui.cwPhotoUrl = URL.createObjectURL(b);
        refreshSheet();
      });
      return;
    }
    if (el.matches('[data-act="scmplan"]')) {
      var pk2 = el.getAttribute('data-k');
      ui.scmPlan[pk2] = el.value;
      refreshSheet();
    }
    if (el.matches('[data-act="scmpack"]')) {
      ui.scmPack = el.value;
      refreshSheet();
    }
    if (el.matches('[data-act="scmq"]')) {
      ui.scmQ = el.value;
      refreshSheet();
    }
    if (el.matches('[data-act="svcidea"]')) {
      var sv2 = (S.service = S.service || {});
      (sv2[el.getAttribute('data-v')] = sv2[el.getAttribute('data-v')] || {}).idea = el.value;
      if (!sv2[el.getAttribute('data-v')].stage && el.value) sv2[el.getAttribute('data-v')].stage = 1;
      save();
      refreshSheet();
    }
    if (el.matches('[data-act="posset"]')) {
      setPtr(el.getAttribute('data-k'), +el.value);
      toast('Updated');
      render();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && ui.sheet) closeSheet();
  });

  function confirmReplace(w) {
    if (ui.scmRep === w) {
      ui.scmRep = null;
      return true;
    }
    ui.scmRep = w;
    toast('There is already a card there. Tap Put it in again to replace it.');
    return false;
  }

  window.SDapp = {
    S: function () {
      return S;
    },
    save: function () {
      save();
    },
    refresh: function (top) {
      refreshSheet(top);
    },
    esc: esc,
    today: today,
    toast: function (m) {
      toast(m);
    },
    tick: function (id) {
      var d = cur();
      if (id && d && !doneToday(id)) addToday(id);
      else save();
    },
    // for the Beauty & Truth placement check (btp.js)
    mnoteHTML: function (key, showAdd) { return mnoteHTML(key, showAdd); },
    mumSeen: function () { ui.mumAt = Date.now(); },
    askPin: function (who, then) {
      askPin(who, 'check', then);
    },
    hasPin: function (who) {
      return hasPin(who);
    },
    openSheet: function (v) {
      openSheet(v);
    },
    shrinkPhoto: function (f) {
      return shrinkPhoto(f);
    },
    putFile: function (k, blob, path) {
      return vput(k, blob).then(function () {
        blobQueue(k, path);
      });
    },
    getFile: function (k, ent) {
      return blobLocal(k, ent);
    }
  };
  function handle(e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act'),
      v = el.getAttribute('data-v');
    if (act === 'scrim') {
      if (e.target === el) closeSheet();
      return;
    }
    if (el.tagName === 'SELECT' || el.tagName === 'FORM' || el.tagName === 'INPUT') return;
    if (act.indexOf('sq-') === 0) {
      sqAct(act, v, el);
      return;
    }
    if (act.indexOf('bm-') === 0) {
      bmAct(act);
      return;
    }
    if (act.indexOf('rd-') === 0) {
      rdAct(act, v, el);
      return;
    }
    if (act.indexOf('mt-') === 0) {
      mtAct(act, v, el);
      return;
    }
    if (act.indexOf('wk-') === 0) {
      wkAct(act, v, el);
      return;
    }
    if (act.indexOf('ex-') === 0) {
      exAct(act, v, el);
      return;
    }
    if (act.indexOf('ps-') === 0) {
      psAct(act, v, el);
      return;
    }
    if (act === 'psq-markopen') {
      if (hasPin('mum'))
        askPin('mum', 'check', function () {
          openSheet('psqmark:' + v);
        });
      else openSheet('psqmark:' + v);
      return;
    }
    if (act.indexOf('psq-') === 0) {
      psqAct(act, v, el);
      return;
    }
    if (act.indexOf('bk-') === 0) {
      bkAct(act, v);
      return;
    }
    if (act.indexOf('tb-') === 0) {
      if (window.SDTBL) window.SDTBL.act(act, v, el);
      return;
    }
    if (act.indexOf('bp-') === 0 || act.indexOf('su-') === 0) {
      if (window.SDBTP) window.SDBTP.act(act, v, el);
      return;
    }
    if (act.indexOf('bt-') === 0) {
      if (window.SDBTM) window.SDBTM.act(act, v, el);
      return;
    }
    if (act.indexOf('ld-') === 0) {
      ldAct(act, v);
      return;
    }
    if (act.indexOf('gap-') === 0) {
      gapAct(act, v);
      return;
    }
    if (act.indexOf('nm-') === 0 || act.indexOf('nq-') === 0) {
      nmAct(act, v, el);
      return;
    }
    if (act.indexOf('zi-') === 0) {
      ziAct(act, v, el);
      return;
    }
    if (/^cal[a-z]+$/.test(act)) {
      calAct(act, v);
      return;
    }
    if (/^link(add|play|del)$/.test(act)) {
      linkAct(act, v);
      return;
    }
    if (/^(cw|dc)[a-z]+$/.test(act)) {
      cwAct(act, v, el, ui.sheetArg && ui.sheetArg.tick);
      return;
    }
    switch (act) {
      case 'mn-edit':
        if (mumFresh() || !hasPin('mum')) { ui.mumAt = Date.now(); ui.mnEdit = v; refreshSheet(); break; }
        (function (sh, sa, k) { askPin('mum', 'check', function () { ui.mumAt = Date.now(); ui.mnEdit = k; openSheet(sh, sa); }); })(ui.sheet, ui.sheetArg, v);
        break;
      case 'mn-save':
        var mnT = document.getElementById('mn-text');
        mnRec()[v] = ((mnT && mnT.value) || '').trim();
        ui.mnEdit = null; save(); refreshSheet(); toast(mnRec()[v] ? 'Note saved' : 'Note removed');
        break;
      case 'mn-del': mnRec()[v] = ''; ui.mnEdit = null; save(); refreshSheet(); toast('Note removed'); break;
      case 'mn-cancel': ui.mnEdit = null; refreshSheet(); break;
      case 'solfa-vid': ui.solfaVid = { from: Math.min(S.ptr.solfa ? S.ptr.solfa.i : 0, C.solfa.lessons.length), k: +v }; refreshSheet(true); break;
      case 'solfa-restart': solfaRead(); delete vposRec()[v]; solfaV.dirty = false; save(); refreshSheet(); break;
      case 'setprofile':
        (function () {
          var go = function () {
            S.profile = v;
            ui.tab = null;
            save();
            if (ui.sheet) closeSheet();
            else render();
          };
          var need = pinFor(v);
          if (hasPin(need) && S.profile !== v) askPin(need, 'check', go);
          else go();
        })();
        break;
      case 'pinkey':
        pinKey(v);
        break;
      case 'pinset':
        askPin(v, 'set', function () {
          openSheet('settings');
        });
        break;
      case 'pinrm':
        if (S.pins) delete S.pins[v];
        save();
        toast(PIN_WHO[v] + '’s PIN removed');
        refreshSheet();
        break;
      case 'syncin':
      case 'syncnew':
        (function () {
          var e1 = document.getElementById('sync-email'),
            p1 = document.getElementById('sync-pass');
          if (!window.SDsync) return;
          var m = document.getElementById('sync-msg');
          if (m) m.textContent = 'Connecting…';
          window.SDsync[act === 'syncin' ? 'signIn' : 'signUp'](
            ((e1 && e1.value) || '').trim(),
            p1 ? p1.value : ''
          ).then(
            function () {
              refreshSheet();
              render();
            },
            function (err) {
              if (m) m.textContent = err;
            }
          );
        })();
        break;
      case 'syncout':
        if (window.SDsync)
          window.SDsync.signOut().then(function () {
            refreshSheet();
          });
        break;
      case 'tab':
        ui.tab = v;
        ui.weekView = null;
        stopTimer();
        render();
        window.scrollTo(0, 0);
        break;
      case 'startday':
        startDay();
        break;
      case 'startweek':
        S.forceNewWeek = true;
        startDay();
        break;
      case 'sunread': var SR = S.sunread || (S.sunread = { next: 1, days: {} }); SR.days = SR.days || {}; SR.days[today()] = SR.next; SR.next++; save(); render(); toast('Chapter ' + SR.days[today()] + ' read'); break;
      case 'sunundo': var SU = S.sunread; if (SU && SU.days && SU.days[today()]) { SU.next = SU.days[today()]; delete SU.days[today()]; save(); render(); } break;
      case 'sunnext': var SN = S.sunread || (S.sunread = { next: 1, days: {} }); SN.next = Math.max(1, (SN.next || 1) + (+v)); save(); render(); break;
      case 'keepday':
        S.keepDay = today();
        save();
        render();
        break;
      case 'tick':
        if (!cur()) {
          toast('Start a school day first');
          return;
        }
        toggleTick(v);
        render();
        if (el.getAttribute('data-stay')) refreshSheet();
        break;
      case 'timer':
        startTimer(el.getAttribute('data-id'), +el.getAttribute('data-mins'));
        break;
      case 'sheet':
        if (v === 'settings' && hasPin('mum')) {
          askPin('mum', 'check', function () {
            openSheet('settings');
          });
          break;
        }
        openSheet(v, { tick: el.getAttribute('data-tick'), label: el.getAttribute('data-label') });
        break;
      case 'pick':
        if (!cur()) {
          toast('Start a school day first');
          return;
        }
        openSheet('pick', { pick: v, list: el.getAttribute('data-list') });
        break;
      case 'choose':
        choose(el.getAttribute('data-p'), el.getAttribute('data-list'), v);
        refreshSheet();
        render();
        break;
      case 'written':
        var d = cur();
        var k = d.w + ':' + v;
        if (S.narrWritten[k]) delete S.narrWritten[k];
        else S.narrWritten[k] = true;
        save();
        refreshSheet();
        render();
        break;
      case 'close':
        closeSheet();
        break;
      case 'back':
        navBack();
        break;
      case 'say-all':
        sayAll();
        break;
      case 'say-word':
        sayWord(v);
        break;
      case 'say-try':
        sayTry(v === 'zh');
        break;
      case 'ptr':
        var key = el.getAttribute('data-k');
        var p = S.ptr[key] || { i: 0 };
        // "Learned it · next poem" and "Lesson done · next" tick the one she has just done in its list
        if ((key === 'chinese' || key === 'solfa') && el.getAttribute('data-d') === '1') {
          var pl = (S.ptr[key] = p).log || (p.log = {});
          var pn = ptrLen(key) || 1,
            pi = key === 'solfa' ? p.i || 0 : (((p.i || 0) % pn) + pn) % pn;
          if (!pl[pi]) pl[pi] = today();
        }
        setPtr(key, (p.i || 0) + +el.getAttribute('data-d'), ptrLen(key));
        refreshSheet(1);
        render();
        break;
      case 'setptr':
        var sk = el.getAttribute('data-k');
        if (ui.poemUpto === sk) {
          var sp = S.ptr[sk] || (S.ptr[sk] = { i: 0 });
          if (!sp.log) sp.log = {};
          for (var si = 0; si <= +v; si++) if (!sp.log[si]) sp.log[si] = 'earlier';
          ui.poemUpto = null;
          setPtr(sk, +v + 1, ptrLen(sk));
          toast('Poems 1–' + (+v + 1) + ' marked as read');
        } else setPtr(sk, +v, ptrLen(sk));
        refreshSheet(1);
        render();
        break;
      case 'poemlist':
        var lk2 = el.getAttribute('data-k');
        ui.poemListOpen = ui.poemListOpen === lk2 ? null : lk2;
        break;
      case 'poemsupto':
        var uk = el.getAttribute('data-k');
        ui.poemUpto = ui.poemUpto === uk ? null : uk;
        refreshSheet();
        break;
      case 'togglezhen':
        S.ptr.chineseEn = S.ptr.chineseEn === false;
        save();
        refreshSheet();
        break;
      case 'zoompic':
        el.parentNode.classList.toggle('big');
        break;
      case 'pichide':
        ui.picHide = v === '' ? null : +v;
        refreshSheet();
        break;
      case 'picmore':
        ui.picMore = v === '' ? null : +v;
        refreshSheet();
        break;
      case 'audpick':
        apicker.setAttribute('data-for', v);
        apicker.click();
        break;
      case 'recgo':
        recToggle(v);
        break;
      case 'narrsave':
        (function () {
          var ta = document.getElementById('narrtxt'),
            t = ta ? ta.value.trim() : '';
          if (!t) {
            toast('Nothing written yet');
            return;
          }
          var all = S.narrT || (S.narrT = {}),
            T = all[v] || (all[v] = {});
          var ne = (T[String(Date.now())] = { d: today(), t: t });
          if (curKid()) ne.w = curKid(); // whose narration it is, for the report
          ui.narrDraft = null;
          save();
          toast('Written narration saved');
          refreshSheet();
        })();
        break;
      case 'narrdel':
        var nd = v.split('|');
        if (ui.narrDel !== nd[1]) {
          ui.narrDel = nd[1];
          refreshSheet();
          break;
        }
        ui.narrDel = null;
        if (S.narrT && S.narrT[nd[0]]) delete S.narrT[nd[0]][nd[1]];
        save();
        refreshSheet();
        break;
      case 'recall':
        ui.recOpen = ui.recOpen === v ? null : v;
        refreshSheet();
        break;
      case 'recdel':
        var rp = v.split('|');
        if (recDel !== rp[1]) {
          recDel = rp[1];
          refreshSheet();
          break;
        }
        recDel = null;
        recRemove(rp[0], rp[1]);
        refreshSheet();
        break;
      case 'auddel':
        vdel(v);
        if (aurls[v]) {
          URL.revokeObjectURL(aurls[v]);
          delete aurls[v];
        }
        refreshSheet();
        break;
      case 'wordsedit':
        ui.wordsEdit = v || null;
        refreshSheet();
        break;
      case 'wordssave':
        var ta = document.getElementById('mywords');
        (S.lyrics = S.lyrics || {})[v] = ta ? ta.value.trim() : '';
        save();
        ui.wordsEdit = null;
        toast('Words saved');
        refreshSheet();
        break;
      case 'bibletrack':
        ui.bibleTrack = v;
        refreshSheet();
        break;
      case 'biblelang':
        ui.bibleLang = v;
        refreshSheet();
        break;
      case 'bmkv':
        bmkSet('v', v);
        applyBmk(document.querySelector('.sheet-body'));
        break;
      case 'vref':
        showVerses(v);
        break;
      case 'pyset':
        (function () {
          var a = v.split(':');
          S.pyPref = S.pyPref || {};
          S.pyPref[a[0]] = a.length > 1 ? a[1] === '1' : !pyOn(a[0]);
          save();
          if (a[0] === 'ins') render();
          refreshSheet();
        })();
        break;
      case 'newshint':
        (function () {
          S.newsH = S.newsH || {};
          var H = newsH(v);
          S.newsH[v] = { h: H.h + 1, a: recList(v).length, t: 0, d: isoDay() };
          save();
          refreshSheet();
        })();
        break;
      case 'newstry':
        (function () {
          S.newsH = S.newsH || {};
          var H = newsH(v);
          H.t = 1;
          S.newsH[v] = H;
          save();
          refreshSheet();
        })();
        break;
      case 'newsdone':
        (function () {
          var p = v.split('|'),
            R = newsRead(p[0]);
          if (R[p[1]]) delete R[p[1]];
          else R[p[1]] = isoDay();
          save();
          refreshSheet();
          render();
        })();
        break;
      case 'newswk':
        (function () {
          var p = v.split('|');
          ui.newsWk = ui.newsWk || {};
          ui.newsWk[p[0]] = +p[1];
          refreshSheet();
        })();
        break;
      case 'vpoplang':
        showVerses(document.getElementById('vpop').getAttribute('data-v'), v);
        break;
      case 'vpopclose':
        hideVerses();
        break;
      case 'vpopbg':
        if (e.target === el) hideVerses();
        break;
      case 'lookopen':
        ui.lookOpen = ui.lookOpen === v ? null : v;
        break;
      case 'bmks':
        bmkSet('s', +v);
        applyBmk(document.querySelector('.sheet-body'));
        break;
      case 'bmkgo':
        applyBmk(document.querySelector('.sheet-body'), true);
        break;
      case 'bmkclear':
        delete S.ptr[bmkKey()];
        save();
        applyBmk(document.querySelector('.sheet-body'));
        break;
      case 'biblestep':
        delete S.ptr['bmk_' + v];
        var bk = 'bible_' + v;
        var bp = S.ptr[bk] || { i: 0 };
        if (el.getAttribute('data-d') === '1') {
          var blg = ((S.ptr[bk] = bp).log = bp.log || {});
          if (!blg[bp.i || 0]) blg[bp.i || 0] = today();
        }
        setPtr(bk, bp.i + +el.getAttribute('data-d'), ptrLen(bk));
        refreshSheet(1);
        render();
        break;
      case 'reciteopen':
        ui.reciteOpen = ui.reciteOpen || {};
        ui.reciteOpen[v] = !ui.reciteOpen[v];
        refreshSheet();
        break;
      case 'recitepractise':
        var st = S.recite[v] || (S.recite[v] = {});
        st.count = (st.count || 0) + 1;
        save();
        toast('Practised ✓');
        refreshSheet();
        render();
        break;
      case 'reciteknown':
        var st2 = S.recite[v] || (S.recite[v] = {});
        st2.known = !st2.known;
        save();
        refreshSheet();
        render();
        break;
      case 'setsong':
        S.songCur[el.getAttribute('data-k')] = v;
        (S.songCurM = S.songCurM || {})[el.getAttribute('data-k')] = today().slice(0, 7);
        save();
        refreshSheet();
        render();
        break;
      case 'drawadd':
        ui.drawAdd = { who: el.getAttribute('data-who'), g: el.getAttribute('data-g') };
        ui.drawPhoto = null;
        ui.drawView = null;
        refreshSheet();
        var sb0 = document.querySelector('.sheet-body');
        if (sb0) sb0.scrollTop = 0;
        break;
      case 'drawcancel':
        ui.drawAdd = null;
        ui.drawPhoto = null;
        refreshSheet();
        break;
      case 'drawphoto':
        var n0 = document.getElementById('draw-note'),
          g0 = document.getElementById('draw-goal');
        if (ui.drawAdd) {
          ui.drawAdd.note = n0 ? n0.value : '';
          ui.drawAdd.g = g0 ? g0.value : ui.drawAdd.g;
        }
        ppicker.click();
        break;
      case 'drawsave':
        var A = ui.drawAdd;
        if (!A) break;
        var dd = cur();
        var gEl = document.getElementById('draw-goal'),
          nEl = document.getElementById('draw-note');
        var entry = { g: gEl ? gEl.value : A.g, n: dd ? dd.n : 0, t: Date.now(), note: nEl ? nEl.value.trim() : '' };
        var finish = function () {
          (S.drawing[A.who] = S.drawing[A.who] || []).push(entry);
          save();
          ui.drawAdd = null;
          ui.drawPhoto = null;
          toast('Drawing saved');
          refreshSheet();
        };
        if (ui.drawPhoto) {
          var pb = ui.drawPhoto.blob;
          vput('art_' + entry.t, pb)
            .then(function () {
              entry.photo = true;
              artUrls['art_' + entry.t] = URL.createObjectURL(pb);
              artShare(entry.t);
              finish();
            })
            .catch(function () {
              toast('The photo could not be kept, saved without it');
              finish();
            });
        } else finish();
        break;
      case 'drawview':
        ui.drawView = v ? { who: el.getAttribute('data-who') || (ui.drawView && ui.drawView.who), t: +v } : null;
        ui.drawDel = null;
        refreshSheet();
        break;
      case 'drawdel':
        var who = el.getAttribute('data-who');
        var t = +el.getAttribute('data-t');
        if (ui.drawDel !== t) {
          ui.drawDel = t;
          refreshSheet();
          break;
        }
        S.drawing[who] = (S.drawing[who] || []).filter(function (x) {
          return x.t !== t;
        });
        vdel('art_' + t);
        save();
        ui.drawDel = null;
        ui.drawView = null;
        toast('Removed');
        refreshSheet();
        break;
      case 'craftgo':
        var ck = el.getAttribute('data-k');
        var CL = craftData(ck);
        ui.craftView = { key: ck, i: Math.max(0, Math.min(CL.lessons.length - 1, +v)) };
        refreshSheet(1);
        break;
      case 'picadd':
        ui.picFor = { k: el.getAttribute('data-k'), who: el.getAttribute('data-who') };
        ppicker.click();
        break;
      case 'picview':
        ui.picView = v ? { k: el.getAttribute('data-k'), t: +v } : null;
        ui.picDel = null;
        refreshSheet();
        break;
      case 'picdel':
        if (ui.picDel !== +v) {
          ui.picDel = +v;
          refreshSheet();
          break;
        }
        (function () {
          var pk = el.getAttribute('data-k');
          var m = S.craftPics || {};
          m[pk] = (m[pk] || []).filter(function (x) {
            return x.t !== +v;
          });
          ui.picView = null;
          ui.picDel = null;
          save();
          toast('Photo removed');
          refreshSheet();
        })();
        break;
      case 'crafthere':
        (S.craft = S.craft || {})[el.getAttribute('data-k')] = +v;
        ui.craftView = null;
        save();
        refreshSheet(1);
        break;
      case 'craftdone':
        var ck2 = el.getAttribute('data-k');
        var CL2 = craftData(ck2);
        var cp = (S.craft = S.craft || {});
        var ci = cp[ck2] == null ? CL2.start || 0 : cp[ck2];
        var clg = (S.ptr['craft_' + ck2] = S.ptr['craft_' + ck2] || { i: 0 });
        (clg.log = clg.log || {})[ci] = today();
        cp[ck2] = Math.min(CL2.lessons.length - 1, ci + 1);
        ui.craftView = null;
        save();
        toast(ci + 1 >= CL2.lessons.length ? 'That was the last lesson!' : 'Well done! Next lesson is ready');
        refreshSheet(1);
        break;
      case 'brushtrack':
        (S.craftTrack = S.craftTrack || {}).brush = v;
        ui.craftView = null;
        save();
        refreshSheet(1);
        break;
      case 'crafttrack':
        (S.craftTrack = S.craftTrack || {}).sloyd = v;
        ui.craftView = null;
        save();
        refreshSheet();
        break;
      case 'needlewho':
        ui.needleWho = v;
        ui.craftView = null;
        refreshSheet();
        break;
      case 'svcstage':
        var sv = (S.service = S.service || {});
        var se = sv[v] || (sv[v] = {});
        se.stage = ((se.stage || 0) + 1) % 4;
        save();
        refreshSheet();
        break;
      case 'scmview':
        ui.scmView = v;
        ui.scmPlan = null;
        refreshSheet(1);
        break;
      case 'scmknow':
        ui.scmPlan = null;
        ui.scmMoving = true;
        refreshSheet();
        break;
      case 'scmcancel':
        ui.scmPlan = null;
        ui.scmMoving = false;
        refreshSheet();
        break;
      case 'scmmove':
        (function () {
          var B = scmBox(),
            p = ui.scmPlan,
            day = isoDay();
          if (!p) return;
          B.undo = JSON.parse(
            JSON.stringify({ slots: B.slots, nums: B.nums, nextNum: B.nextNum, queue: B.queue || [], day: day })
          );
          var D = B.slots.daily,
            OE = B.slots[p.oe],
            W = B.slots[p.wd];
          if (W && W.cards.length) {
            (B.nums[p.num] = B.nums[p.num] || []).push({ cards: W.cards, since: day });
          }
          B.slots[p.wd] = OE && OE.cards.length ? { cards: OE.cards, since: day } : null;
          B.slots[p.oe] = D && D.cards.length ? { cards: D.cards, since: day } : null;
          B.slots.daily = p.next
            ? {
                cards: (C.scm.bank || [])
                  .filter(function (c) {
                    var n = scmCard(p.next);
                    return c.id === p.next || (n && n.of > 1 && c.ref === n.ref && !whereIs(c.id));
                  })
                  .sort(function (a, b2) {
                    return a.part - b2.part;
                  })
                  .map(function (c) {
                    return c.id;
                  }),
                since: day
              }
            : null;
          if (p.next) {
            var all = B.slots.daily.cards;
            B.queue = (B.queue || []).filter(function (x) {
              return all.indexOf(x) < 0;
            });
          }
          if (W && W.cards.length && p.num === String(B.nextNum)) B.nextNum = B.nextNum >= 31 ? 1 : B.nextNum + 1;
          (B.log = B.log || []).push({ day: day, plan: p });
          ui.scmPlan = null;
          ui.scmMoving = false;
          save();
          toast('Cards moved along');
          refreshSheet(1);
        })();
        break;
      case 'scmdel':
        if (ui.scmDel !== v + ':' + el.getAttribute('data-k')) {
          ui.scmDel = v + ':' + el.getAttribute('data-k');
          refreshSheet();
          break;
        }
        (function () {
          var B = scmBox(),
            gone;
          if (v.indexOf('n') === 0 && v !== 'odd') {
            var arr = B.nums[v.slice(1)] || [];
            gone = arr.splice(+el.getAttribute('data-k'), 1)[0];
          } else {
            gone = B.slots[v];
            B.slots[v] = null;
          }
          if (gone) {
            (B.trash = B.trash || []).unshift({ where: v, entry: gone, out: isoDay() });
            B.trash = B.trash.slice(0, 10);
          }
          ui.scmDel = null;
          save();
          toast('Taken out. You can put it back from The box.');
          refreshSheet();
        })();
        break;
      case 'scmback':
        (function () {
          var B = scmBox(),
            t = (B.trash || [])[+v];
          if (!t) return;
          if (t.where.indexOf('n') === 0 && t.where !== 'odd')
            (B.nums[t.where.slice(1)] = B.nums[t.where.slice(1)] || []).push(t.entry);
          else {
            if (B.slots[t.where] && B.slots[t.where].cards.length) {
              toast(slotLabel(t.where) + ' already has a card. Take it out first.');
              return;
            }
            B.slots[t.where] = t.entry;
          }
          B.trash.splice(+v, 1);
          save();
          toast('Put back');
          refreshSheet();
        })();
        break;
      case 'scmrestore':
        (function () {
          var B = scmBox(),
            ST = C.scm.start,
            e;
          if (v.indexOf('n') === 0 && v !== 'odd') {
            (ST.nums[v.slice(1)] || []).forEach(function (x) {
              if (
                x.cards.some(function (id) {
                  return !whereIs(id);
                })
              )
                (B.nums[v.slice(1)] = B.nums[v.slice(1)] || []).push(JSON.parse(JSON.stringify(x)));
            });
          } else {
            e = ST.slots[v];
            if (B.slots[v] && B.slots[v].cards.length) {
              toast(slotLabel(v) + ' already has a card. Take it out first, or put this one in elsewhere.');
              return;
            }
            B.slots[v] = JSON.parse(JSON.stringify(e));
          }
          save();
          toast('Put back');
          refreshSheet();
        })();
        break;
      case 'scmundo':
        (function () {
          var B = scmBox();
          if (!B.undo) return;
          var u = B.undo;
          B.slots = u.slots;
          B.nums = u.nums;
          B.nextNum = u.nextNum;
          B.queue = u.queue;
          B.undo = null;
          save();
          toast('Last move undone');
          refreshSheet();
        })();
        break;
      case 'scmadd':
        (function () {
          var B = scmBox();
          var id = document.getElementById('scm-add-card').value,
            w = document.getElementById('scm-add-where').value;
          if (!id) return;
          var ids = [id];
          var c = scmCard(id);
          if (c && c.of > 1)
            ids = (C.scm.bank || [])
              .filter(function (x) {
                return x.ref === c.ref && (x.id === id || !whereIs(x.id));
              })
              .sort(function (a, b2) {
                return a.part - b2.part;
              })
              .map(function (x) {
                return x.id;
              });
          var e = { cards: ids, since: isoDay() };
          if (w.indexOf('n') === 0 && w !== 'odd') (B.nums[w.slice(1)] = B.nums[w.slice(1)] || []).push(e);
          else {
            if (B.slots[w] && B.slots[w].cards.length && !confirmReplace(w)) return;
            B.slots[w] = e;
          }
          save();
          toast('Put in ' + (w.indexOf('n') === 0 && w !== 'odd' ? 'behind ' + w.slice(1) : slotLabel(w)));
          refreshSheet();
        })();
        break;
      case 'scmqueue':
        (function () {
          var B = scmBox();
          B.queue = B.queue || [];
          if (B.queue.indexOf(v) < 0) B.queue.push(v);
          save();
          toast('Added to the verses waiting to learn');
          refreshSheet();
        })();
        break;
      case 'showverse':
        ui.showVerse[v] = !ui.showVerse[v];
        refreshSheet();
        break;
      case 'saidverse':
        var dk = isoDay();
        var m = S.said[dk] || (S.said[dk] = {});
        if (m[v]) delete m[v];
        else m[v] = true;
        save();
        refreshSheet();
        render();
        break;
      case 'toloop':
        var ls = document.getElementById('loop-' + v);
        if (ls) ls.scrollIntoView({ behavior: 'smooth', block: 'start' });
        break;
      case 'box':
        if (!cur()) {
          toast('Start a school day first');
          return;
        }
        var ba = dList(cur().w, v);
        var bk = +el.getAttribute('data-k');
        if (ba[bk]) removeAt(v, bk);
        else addToday(v);
        render();
        break;
      case 'addday':
        if (!cur()) {
          toast('Start a school day first');
          return;
        }
        addToday(v);
        render();
        break;
      case 'dtog':
        (function () {
          var p = v.split(':'),
            w = +p[0],
            n = +p[1],
            id = p.slice(2).join(':'),
            a = wkd(w)[id] || (wkd(w)[id] = []),
            k = a.indexOf(n);
          if (k >= 0) a.splice(k, 1);
          else if (a.length >= 5) {
            toast('Already 5 this week');
            return;
          } else a.push(n);
          save();
          refreshSheet();
          render();
        })();
        break;
      case 'ltog':
        (function () {
          var p = v.split(':'),
            w = +p[0],
            n = +p[1],
            id = p.slice(2).join(':'),
            wd = weekDone(w);
          if (wd[id] === n) {
            delete wd[id];
            delete S.narrWritten[w + ':' + id];
          } else wd[id] = n;
          save();
          refreshSheet();
          render();
        })();
        break;
      case 'esvsave':
      case 'esvsoon':
      case 'esvclear':
        esvAct(act);
        break;
      case 'ltquiet':
        ltQuiet(v);
        break;
      case 'tday':
        (function () {
          var d = cur();
          if (!d) {
            toast('Start a school day first');
            return;
          }
          var a = dList(d.w, v),
            k = a.lastIndexOf(d.n);
          if (k >= 0) removeAt(v, k);
          else addToday(v);
          render();
          if (ui.sheet) refreshSheet();
        })();
        break;
      case 'txgo':
        if (ui.tx) {
          ui.tx.i = +v;
          save();
          refreshSheet();
          if (ui.tx.i < ui.tx.q.length) txSay(ui.tx.i);
        }
        break;
      case 'txsay':
        if (ui.tx) txSay(ui.tx.i);
        break;
      case 'zwtab':
        ui.zwTab = v;
        ui.zwSee = null;
        refreshSheet(true);
        break;
      case 'zwsee':
        ui.zwSee = v ? +v : null;
        ui.zwTab = 'now';
        refreshSheet(true);
        break;
      case 'zwdone':
        (function () {
          var a = v.split('|'),
            z = zwState();
          z.done[+a[0]] = today();
          ui.zwSee = null;
          save();
          toast('第' + a[0] + '课做完了！');
          // also tick 作文 on today's list
          if (a[1]) {
            var bt = document.createElement('button');
            bt.setAttribute('data-act', 'loopdone');
            bt.setAttribute('data-v', a[1]);
            app.appendChild(bt);
            bt.click();
            bt.remove();
          }
          refreshSheet(true);
        })();
        break;
      case 'zwsave':
        (function () {
          var z = zwState(),
            k = String(Date.now()),
            e = { d: today(), kind: v };
          if (v === 'zcomp') e.n = ui.zwSee || zwNext();
          z.log[k] = e;
          var bl = ui.zwPhotoBlob;
          ui.zwPhotoBlob = null;
          if (ui.zwPhotoUrl) {
            URL.revokeObjectURL(ui.zwPhotoUrl);
            ui.zwPhotoUrl = null;
          }
          if (bl) {
            e.ph = { t: Date.now() };
            vput('cwph_zw_' + k, bl).then(function () {
              blobQueue('cwph_zw_' + k, ['zw', 'emma', 'log', k, 'ph']);
              save();
              refreshSheet();
            });
          }
          save();
          toast('照片存好了 · Photo saved');
          refreshSheet();
        })();
        break;
      case 'ztxmode':
        ui.ztxMode = v;
        ui.cwZi = null;
        refreshSheet(true);
        break;
      case 'zdctab':
        ui.zdcTab = v || null;
        refreshSheet(true);
        break;
      case 'zdczi':
        (function () {
          var t = el && el.textContent;
          ui.cwZi = ui.cwZi === t ? null : t;
          refreshSheet();
        })();
        break;
      case 'zdcgo':
        if (ui.zdc) {
          ui.zdc.step = +v;
          ui.zdc.i = 0;
          ui.cwZi = null;
          hzStop();
          refreshSheet(true);
          if (+v === 1) zdcSay();
        }
        break;
      case 'zdcnext':
        if (ui.zdc) {
          ui.zdc.i++;
          refreshSheet();
          zdcSay();
        }
        break;
      case 'zdcsay':
        zdcSay();
        break;
      case 'zdcwrong':
        if (ui.zdc) {
          ui.zdc.wrong[v] = !ui.zdc.wrong[v];
          refreshSheet();
        }
        break;
      case 'zdcfirst':
        (function () {
          var z = dcState(true),
            k = bankList(z.b)[0];
          if (cwOK(z.b[v])) z.b[v].o = (k ? (k.o != null ? k.o : k.a) : Date.now()) - 1;
          ui.zdc = null;
          save();
          refreshSheet();
        })();
        break;
      case 'zdcrm':
        if (ui.cwRm !== v) {
          ui.cwRm = v;
          refreshSheet();
          break;
        }
        ui.cwRm = null;
        (function () {
          var z = dcState(true);
          delete z.b[v];
          ui.zdc = null;
          save();
          refreshSheet();
        })();
        break;
      case 'zdcsave':
        (function () {
          var z = dcState(true),
            P = bankList(z.b)[0],
            st = ui.zdc;
          if (!P || !st) return;
          var wrong = Object.keys(st.wrong)
            .filter(function (k) {
              return st.wrong[k];
            })
            .map(function (k) {
              return P.t.charAt(+k);
            });
          ZW = 'emma';
          var zz = ziState();
          wrong.forEach(function (c) {
            if (zz.w[c]) ziGrade(zz.w, c, false);
            else if (zz.r[c]) ziGrade(zz.r, c, false);
          });
          z.log[String(Date.now())] = {
            id: P.id,
            d: today(),
            wrong: wrong.join(''),
            n: P.t.replace(/[^\u3400-\u9fff]/g, '').length
          };
          if (v === 'done') z.b[P.id].done = Date.now();
          ui.zdc = null;
          save();
          toast(v === 'done' ? '存好了。真棒！' : '存好了，明天再来。');
          refreshSheet(true);
        })();
        break;
      case 'txwrong':
        (function () {
          var R = ui.tx;
          if (!R) return;
          ZW = 'emma';
          var z = ziState(),
            x = R.q[+v];
          R.wrong[v] = !R.wrong[v];
          if (R.wrong[v]) ziGrade(z.w, x.c, false);
          save();
          refreshSheet();
        })();
        break;
      case 'gramtap':
        (function () {
          var p = v.split('|'),
            st = ui.gram[p[0]];
          if (!st) return;
          if (st.sel[p[1]]) delete st.sel[p[1]];
          else st.sel[p[1]] = 1;
          if (st.res !== 'show') st.res = '';
          refreshSheet();
        })();
        break;
      case 'gramcheck':
        (function () {
          var st = ui.gram[v];
          if (!st) return;
          var q = v.split(':'),
            G = window.GRAMMAR,
            L = G.lessons.filter(function (x) {
              return x.n === q[0];
            })[0],
            T = gramToks(L.ex[+q[1]].s[+q[2]]);
          var ok = T.every(function (t, k) {
            return !!st.sel[k] === !!t.a;
          });
          st.res = ok ? 'ok' : 'no';
          refreshSheet();
        })();
        break;
      case 'gramshow':
        if (ui.gram[v]) {
          ui.gram[v].res = 'show';
          refreshSheet();
        }
        break;
      case 'grampick':
        (function () {
          var p = v.split('|');
          var st = ui.gram[p[0]];
          if (st) {
            st.res = p[1];
            refreshSheet();
          }
        })();
        break;
      case 'gramhide':
        ui.gramHide = !ui.gramHide;
        refreshSheet();
        break;
      case 'gramgo':
        ui.gramView = +v;
        ui.gramHide = false;
        refreshSheet(1);
        break;
      case 'gramdone':
        (function () {
          var G = window.GRAMMAR,
            g = gramState(),
            k = +v,
            L = G.lessons[k],
            d = cur();
          if (g.done[L.n]) {
            delete g.done[L.n];
          } else {
            g.done[L.n] = today();
            if (k >= g.i) g.i = Math.min(G.lessons.length - 1, k + 1);
            ui.gramView = null;
            if (d) {
              var wd = weekDone(d.w);
              C.loops.L_eeng &&
                C.loops.L_eeng.items.forEach(function (li) {
                  if (li.open === 'lang:egram' && !wd[li.id]) wd[li.id] = d.n;
                });
            }
            toast('Lesson ' + L.n + ' done');
          }
          save();
          refreshSheet(1);
          render();
        })();
        break;
      case 'eostart':
        ui.eoEnd = Date.now() + 300000;
        eoClock();
        refreshSheet();
        break;
      case 'eogo':
        ui.eoView = +v;
        ui.eoEnd = null;
        refreshSheet(1);
        break;
      case 'eodone':
        (function () {
          var O = window.ORAL_EN,
            st = eoState(),
            k = +v,
            id = 'eo' + (k + 1),
            d = cur();
          if (st.done[id]) delete st.done[id];
          else {
            st.done[id] = today();
            if (k >= st.i % O.sets.length) st.i = k + 1;
            ui.eoView = null;
            ui.eoEnd = null;
            if (d) {
              var wd = weekDone(d.w);
              Object.keys(C.loops).forEach(function (lk) {
                C.loops[lk].items.forEach(function (li) {
                  if (li.open === 'eoral:emma' && !wd[li.id]) wd[li.id] = d.n;
                });
              });
            }
            toast('English oral done');
          }
          save();
          refreshSheet(1);
          render();
        })();
        break;
      case 'orstart':
        ui.orEnd = Date.now() + 600000;
        oralClock();
        refreshSheet();
        break;
      case 'orgo':
        ui.orView = +v;
        ui.orEnd = null;
        refreshSheet(1);
        break;
      case 'ordone':
        (function () {
          var O = window.ORAL,
            st = oralState(),
            k = +v,
            c = O.clips[k],
            d = cur();
          if (st.done[c.v]) delete st.done[c.v];
          else {
            st.done[c.v] = today();
            if (k >= st.i % O.clips.length) st.i = k + 1;
            ui.orView = null;
            ui.orEnd = null;
            if (d) {
              var wd = weekDone(d.w);
              Object.keys(C.loops).forEach(function (lk) {
                C.loops[lk].items.forEach(function (li) {
                  if (li.open === 'oral:emma' && !wd[li.id]) wd[li.id] = d.n;
                });
              });
            }
            toast('口试练习 done');
          }
          save();
          refreshSheet(1);
          render();
        })();
        break;
      case 'lisplay':
        (function () {
          var D = window.LISTEN,
            st = S.listen || (S.listen = { i: 0, done: {} }),
            i = ui.liView != null ? ui.liView : st.i % D.items.length,
            r = (ui.li = ui.li || {})[i] || (ui.li[i] = { plays: 0, ans: {} });
          if (r.plays >= 2) return;
          r.plays++;
          ziTTS(D.items[i].x.replace(/\n/g, '。'));
          refreshSheet();
        })();
        break;
      case 'lisans':
        (function () {
          var D = window.LISTEN,
            st = S.listen || (S.listen = { i: 0, done: {} }),
            i = ui.liView != null ? ui.liView : st.i % D.items.length,
            p = v.split('|'),
            r = (ui.li = ui.li || {})[i] || (ui.li[i] = { plays: 0, ans: {} });
          r.ans[+p[0]] = +p[1];
          refreshSheet();
        })();
        break;
      case 'lisgo':
        ui.liView = +v;
        refreshSheet(1);
        break;
      case 'lisdone':
        (function () {
          var D = window.LISTEN,
            st = S.listen || (S.listen = { i: 0, done: {} }),
            k = +v,
            d = cur();
          if (st.done[k]) delete st.done[k];
          else {
            st.done[k] = today();
            if (k >= st.i % D.items.length) st.i = k + 1;
            ui.liView = null;
            if (d) {
              var wd = weekDone(d.w);
              Object.keys(C.loops).forEach(function (lk) {
                C.loops[lk].items.forEach(function (li) {
                  if (li.open === 'listen:emma' && !wd[li.id]) wd[li.id] = d.n;
                });
              });
            }
            toast('听力 done');
          }
          save();
          refreshSheet(1);
          render();
        })();
        break;
      case 'ubmark':
        (function () {
          var p = v.split('|'),
            id = (ui.sheet || '').split(':')[1],
            b = ubState().books[id];
          if (!b) return;
          b.mark = { c: +p[0], p: +p[1] };
          ui.ubScroll = null;
          save();
          toast('📍 Place marked');
          refreshSheet();
        })();
        break;
      case 'ubch':
        ui.ubCh = +v;
        refreshSheet(1);
        break;
      case 'ubdone':
        (function () {
          var p = v.split('|'),
            b = ubState().books[p[0]],
            c = +p[1],
            B = UBC[p[0]];
          if (!b || !B) return;
          b.read = b.read || {};
          b.read[c] = today();
          if (c + 1 < B.chapters.length) {
            b.mark = { c: c + 1, p: 0 };
            ui.ubCh = c + 1;
          }
          ubTick(b.item);
          save();
          render();
          refreshSheet(1);
          toast('Chapter done');
        })();
        break;
      case 'ubdel':
        (function () {
          var u = ubState(),
            b = u.books[v];
          if (!b || !confirm('Remove “' + b.t + '” from the app? Her place in it is lost.')) return;
          delete u.books[v];
          delete UBC[v];
          vdel(ubKey(v));
          if (window.SDsync && SDsync.signedIn && SDsync.signedIn()) SDsync.blobDel(ubKey(v), b.n || 1);
          save();
          ubApply();
          refreshSheet();
          render();
        })();
        break;
      case 'lqans':
      case 'lqsub':
      case 'lqagain':
      case 'lqlast':
      case 'lqkey':
        lqAct(act, v);
        break;
      case 'litab':
        ui.liTab = v;
        refreshSheet(1);
        break;
      case 'lrgo':
        ui.lrView = +v;
        refreshSheet(1);
        break;
      case 'lrdone':
        (function () {
          var st = S.listen || (S.listen = { i: 0, done: {} }),
            d = cur();
          st.real = st.real || {};
          if (st.real[v]) delete st.real[v];
          else {
            st.real[v] = today();
            ui.lrView = null;
            if (d) {
              var wd = weekDone(d.w);
              Object.keys(C.loops).forEach(function (lk) {
                C.loops[lk].items.forEach(function (li) {
                  if (li.open === 'listen:emma' && !wd[li.id]) wd[li.id] = d.n;
                });
              });
            }
            toast('听力 done');
          }
          save();
          refreshSheet(1);
          render();
        })();
        break;
      case 'fullview':
        ui.full = !ui.full;
        render();
        window.scrollTo(0, 0);
        break;
      case 'loopdone':
        var cd2 = cur();
        if (!cd2) {
          toast('Start a school day first');
          return;
        }
        var wdd = weekDone(cd2.w);
        if (wdd[v]) {
          delete wdd[v];
          delete S.narrWritten[cd2.w + ':' + v];
        } else wdd[v] = cd2.n;
        save();
        render();
        if (ui.sheet && /^(reciteone|loop:|lang:|gap:)/.test(ui.sheet)) refreshSheet();
        break;
      case 'stayweek':
        S.stayWeek = true;
        startDay();
        break;
      case 'stretchstep':
        ui.stretchStep = (ui.stretchStep || 0) + +el.getAttribute('data-d');
        stopTimer();
        refreshSheet(1);
        break;
      case 'stretchgo':
        ui.stretchStep = +v;
        stopTimer();
        refreshSheet();
        break;
      case 'bookstep':
        (function () {
          var bk = el.getAttribute('data-k');
          var B = BK[bk];
          if (!B) return;
          setPtr('book_' + bk, bookIndex(bk) + +el.getAttribute('data-d'), B.items.length);
          refreshSheet(1);
          render();
        })();
        break;
      case 'bookgo':
        (function () {
          var bk = el.getAttribute('data-k');
          var B = BK[bk];
          if (!B) return;
          setPtr('book_' + bk, +v, B.items.length);
          refreshSheet(1);
          render();
        })();
        break;
      case 'bookdone':
        (function () {
          var bk = el.getAttribute('data-k');
          var B = BK[bk];
          if (!B) return;
          var i0 = bookIndex(bk);
          readMap(bk)[i0] = today(); // the date it was read (older ticks are 1)
          setPtr('book_' + bk, i0 + 1, B.items.length);
          refreshSheet(1);
          render();
        })();
        break;
      case 'booklist':
        var bl = el.getAttribute('data-k');
        ui.bookListOpen = ui.bookListOpen === bl ? null : bl;
        break;
      case 'bookupto':
        (function () {
          // Ticks this one and every one before it; leaves later ones as they are. The list stays open.
          var bk = el.getAttribute('data-k'),
            m = readMap(bk);
          for (var q = 0; q <= +v; q++) m[q] = 1;
          ui.bookListOpen = bk;
          save();
          refreshSheet();
          render();
          toast('Marked read up to ' + (+v + 1));
        })();
        break;
      case 'bookread':
        if (el.getAttribute('data-in') === 'list') ui.bookListOpen = el.getAttribute('data-k');
        (function () {
          var m = readMap(el.getAttribute('data-k'));
          if (m[v]) delete m[v];
          else m[v] = today();
          save();
          refreshSheet();
          render();
        })();
        break;
      case 'partread':
        (function () {
          var ss = selState(el.getAttribute('data-k'));
          ss.read[v] = 1;
          ss.cur = null;
          save();
          refreshSheet(1);
          render();
        })();
        break;
      case 'partunread':
        (function () {
          var ss = selState(el.getAttribute('data-k'));
          delete ss.read[v];
          ss.cur = v;
          save();
          refreshSheet();
          render();
        })();
        break;
      case 'partnext':
        (function () {
          var ss = selState(el.getAttribute('data-k'));
          ss.cur = null;
          save();
          refreshSheet(1);
          render();
        })();
        break;
      case 'partgo':
        (function () {
          var ss = selState(el.getAttribute('data-k'));
          ss.cur = v;
          save();
          refreshSheet(1);
        })();
        break;
      case 'seladd':
        (function () {
          (ui.selOpen = ui.selOpen || {})[el.getAttribute('data-k')] = true;
          var ss = selState(el.getAttribute('data-k'));
          if (ss.list.indexOf(+v) < 0) ss.list.push(+v);
          save();
          refreshSheet();
          render();
        })();
        break;
      case 'selrm':
        (function () {
          (ui.selOpen = ui.selOpen || {})[el.getAttribute('data-k')] = true;
          var ss = selState(el.getAttribute('data-k'));
          ss.list = ss.list.filter(function (x) {
            return x !== +v;
          });
          if (ss.cur && ss.cur.split(':')[0] === v) ss.cur = null;
          save();
          refreshSheet();
          render();
        })();
        break;
      case 'selreadall':
        (function () {
          (ui.selOpen = ui.selOpen || {})[el.getAttribute('data-k')] = true;
          var bk = el.getAttribute('data-k');
          var ss = selState(bk);
          var P = partsOf(bk, +v);
          var all = storyReadCount(bk, +v) === P.length;
          for (var q = 0; q < P.length; q++) {
            if (all) delete ss.read[v + ':' + q];
            else ss.read[v + ':' + q] = 1;
          }
          save();
          refreshSheet();
          render();
        })();
        break;
      case 'readstep':
        var rk = el.getAttribute('data-k');
        var ri = readingIndex(rk);
        if (el.getAttribute('data-d') === '1') {
          var rl = S.ptr['reading_' + rk].log || (S.ptr['reading_' + rk].log = {});
          if (!rl[ri]) rl[ri] = today();
        }
        S.ptr['reading_' + rk].i = Math.max(
          0,
          Math.min(C.readings[rk].contents.length - 1, ri + +el.getAttribute('data-d'))
        );
        save();
        refreshSheet(1);
        render();
        break;
      case 'vidpick':
        vpicker.setAttribute('data-for', v);
        vpicker.click();
        break;
      case 'viddel':
        vdel(v).then(function () {
          if (vurls[v]) URL.revokeObjectURL(vurls[v]);
          delete vurls[v];
          vhave[v] = false;
          refreshSheet();
        });
        break;
      case 'weeknav':
        ui.weekView = +v;
        render();
        break;
      case 'newweek':
        S.forceNewWeek = !S.forceNewWeek;
        save();
        refreshSheet();
        break;
      case 'undoday':
        if (el.getAttribute('data-confirm') !== '1') {
          el.setAttribute('data-confirm', '1');
          el.textContent = 'Tap again to remove Day ' + cur().n;
          var note = document.getElementById('undo-note');
          if (note) note.textContent = 'This deletes the ticks recorded on that day.';
          return;
        }
        var gone = S.days.pop();
        Object.keys(S.weeks[gone.w] || {}).forEach(function (id) {
          if (S.weeks[gone.w][id] === gone.n) delete S.weeks[gone.w][id];
        });
        save();
        toast('Day ' + gone.n + ' removed');
        refreshSheet();
        render();
        break;
      case 'backupcopy':
        var txt = JSON.stringify(S);
        var ta = document.getElementById('backup-text');
        var bn = document.getElementById('backup-note');
        var done = function () {
          if (bn) bn.textContent = 'Backup copied. Paste it into Notes to keep it safe.';
        };
        if (navigator.clipboard && navigator.clipboard.writeText)
          navigator.clipboard.writeText(txt).then(done, function () {
            ta.value = txt;
            ta.select();
            if (bn) bn.textContent = 'Select all of the text above and copy it.';
          });
        else {
          ta.value = txt;
          ta.select();
          if (bn) bn.textContent = 'Select all of the text above and copy it.';
        }
        break;
      case 'restore':
        var raw = (document.getElementById('backup-text').value || '').trim();
        var rn = document.getElementById('backup-note');
        try {
          var obj = JSON.parse(raw);
          if (!obj || !Array.isArray(obj.days)) throw 0;
          S = obj;
          Object.keys(defaults).forEach(function (k2) {
            if (S[k2] === undefined) S[k2] = defaults[k2];
          });
          save();
          toast('Backup restored');
          closeSheet();
        } catch (x) {
          if (rn) {
            rn.style.color = 'var(--warn)';
            rn.textContent = 'That text is not a backup from this app. Paste the whole backup and try again.';
          }
        }
        break;
    }
  }

  // Pictures that cannot load (offline before first view) show a short note instead.
  document.addEventListener(
    'error',
    function (e) {
      var img = e.target;
      if (!img || img.tagName !== 'IMG') return;
      var msg = img.getAttribute('data-fallback');
      if (!msg) {
        img.style.visibility = 'hidden';
        return;
      }
      var p = document.createElement('p');
      p.className = 'muted small';
      p.textContent = msg;
      img.replaceWith(p);
    },
    true
  );
  render();
})();
