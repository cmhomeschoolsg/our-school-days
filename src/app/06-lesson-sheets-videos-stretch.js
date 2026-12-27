  // ---------- simple lesson sheets (handicrafts, Book of Centuries, service) ----------
  function centurySheet() {
    var B = C.century;
    return {
      title: 'Book of Centuries',
      who: 'together',
      body:
        '<div class="card" style="background:var(--sunk)"><p style="margin:0"><b>' +
        esc(B.start) +
        '</b></p></div>' +
        '<div class="card"><ol style="margin:0;padding-left:22px;display:flex;flex-direction:column;gap:10px">' +
        B.steps
          .map(function (st) {
            return '<li><b>' + esc(st.t) + '.</b> ' + esc(st.d) + '</li>';
          })
          .join('') +
        '</ol></div>' +
        (B.print
          ? '<div class="card"><h3 style="margin:0 0 6px">Print the book</h3><p style="margin:0 0 8px">' +
            esc(B.print.about) +
            '</p>' +
            B.print.vols
              .map(function (v) {
                return (
                  '<p style="margin:10px 0 4px"><b>' +
                  esc(v.title) +
                  '</b> <span class="small muted">(' +
                  v.sheets +
                  ' sheets)</span></p><div class="btns" style="margin:0 0 4px"><a class="btn" href="' +
                  v.booklet +
                  '" target="_blank" rel="noopener">🖨 Booklet to print and fold</a><a class="btn ghost" href="' +
                  v.a5 +
                  '" target="_blank" rel="noopener">A5 pages in order</a></div><details><summary class="small">Which page is which</summary><div style="columns:3 140px;column-gap:16px;margin-top:6px;font-size:14px">' +
                  v.index
                    .map(function (r) {
                      return (
                        '<div>' + esc(r[0]) + ' <span class="muted">p. ' + r[1] + '–' + (r[1] + 1) + '</span></div>'
                      );
                    })
                    .join('') +
                  '</div></details>'
                );
              })
              .join('') +
            '<ul style="margin:10px 0 8px;padding-left:20px">' +
            B.print.how
              .map(function (x) {
                return '<li>' + esc(x) + '</li>';
              })
              .join('') +
            '</ul><p class="small muted" style="margin:8px 0 0">For home, there is also <a href="' +
            B.print.big +
            '" target="_blank" rel="noopener">the larger book on Miss Bernau’s plan</a> (' +
            B.print.bigPages +
            ' A4 pages).</p></div>'
          : '') +
        '<p class="small muted">' +
        esc(B.source) +
        '</p>'
    };
  }
  function serviceSheet() {
    var V = C.service;
    var st = S.service || (S.service = {});
    var body =
      '<p style="margin:0">' +
      esc(V.intro) +
      '</p><div class="rows">' +
      V.people
        .map(function (p, k) {
          var e = st[k] || {};
          var stage = e.stage || 0;
          var labels = ['Not started', 'Idea chosen', 'Making', 'Wrapped ✓'];
          return (
            '<div class="row' +
            (stage === 3 ? ' done' : '') +
            '"><span class="emoji" aria-hidden="true">🎁</span><div class="lbl" style="cursor:default"><b>' +
            esc(p) +
            '</b><input type="text" data-act="svcidea" data-v="' +
            k +
            '" value="' +
            esc(e.idea || '') +
            '" placeholder="Present idea" aria-label="Present idea for ' +
            esc(p) +
            '" style="margin-top:4px"></div><button class="btn small' +
            (stage === 3 ? '' : ' ghost') +
            '" data-act="svcstage" data-v="' +
            k +
            '">' +
            labels[stage] +
            '</button></div>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="card"><h3>Ideas</h3>' +
      V.ideas
        .map(function (g) {
          return (
            '<p style="margin:8px 0 2px"><b>' +
            esc(g.from) +
            '</b></p><ul style="margin:0;padding-left:20px">' +
            g.list
              .map(function (x) {
                return '<li>' + esc(x) + '</li>';
              })
              .join('') +
            '</ul>'
          );
        })
        .join('') +
      '</div>';
    return { title: 'Christmas presents', who: 'together', body: body };
  }
  function craftSheet(key, L, extraTop) {
    var pos = (S.craft = S.craft || {});
    var who = L.who || 'together';
    var idx = Math.max(0, Math.min(L.lessons.length - 1, pos[key] == null ? L.start || 0 : pos[key]));
    var view = ui.craftView && ui.craftView.key === key ? ui.craftView.i : idx;
    var les = L.lessons[view];
    ui.craftShown = { key: key, i: view };
    var done = L.lessons.filter(function (x, k) {
      return !x.skip && k < idx;
    }).length;
    var body = extraTop || '';
    if (L.intro) body += '<p style="margin:0">' + esc(L.intro) + '</p>';
    if (done) body += '<p class="small muted" style="margin:0">' + done + ' finished so far.</p>';
    function yt(id, label) {
      return (
        '<a class="btn" href="https://www.youtube.com/watch?v=' +
        id +
        '" target="_blank" rel="noopener">▶ ' +
        label +
        '</a>'
      );
    }
    body +=
      '<div class="card"><div class="nav"><button class="btn ghost small" data-act="craftgo" data-k="' +
      key +
      '" data-v="' +
      (view - 1) +
      '"' +
      (view <= 0 ? ' disabled' : '') +
      ' aria-label="Previous lesson">‹</button><div class="kicker" style="text-align:center">' +
      (les.skip
        ? 'Read first'
        : 'Lesson ' +
          L.lessons.slice(0, view + 1).filter(function (x) {
            return !x.skip;
          }).length +
          ' of ' +
          L.lessons.filter(function (x) {
            return !x.skip;
          }).length) +
      (view === idx ? ' · you are here' : '') +
      '</div><button class="btn ghost small" data-act="craftgo" data-k="' +
      key +
      '" data-v="' +
      (view + 1) +
      '"' +
      (view >= L.lessons.length - 1 ? ' disabled' : '') +
      ' aria-label="Next lesson">›</button></div>' +
      '<h3 style="margin-top:8px">' +
      esc(les.title) +
      '</h3>' +
      (les.forWho ? '<p class="small muted" style="margin:-4px 0 8px">' + esc(les.forWho) + '</p>' : '') +
      (les.video || les.video2
        ? '<div class="btns" style="margin:0 0 10px">' +
          (les.video ? yt(les.video, 'Watch the lesson') : '') +
          (les.video2 ? yt(les.video2, 'Watch along (live class)') : '') +
          '</div>'
        : '') +
      (les.intro ? '<p style="margin:0 0 8px"><i>' + esc(les.intro) + '</i></p>' : '') +
      (les.need ? '<p style="margin:0 0 8px"><b>You need:</b> ' + esc(les.need) + '</p>' : '') +
      (les.img
        ? les.img
            .map(function (im) {
              return (
                '<figure style="margin:8px 0"><img src="' +
                im.src +
                '" alt="' +
                esc(im.alt || '') +
                '" style="max-width:100%;border-radius:8px;background:#fff" loading="lazy"><figcaption class="small muted">' +
                esc(im.cap || '') +
                '</figcaption></figure>'
              );
            })
            .join('')
        : '') +
      (les.steps && les.steps.length
        ? '<ol style="margin:0;padding-left:22px;display:flex;flex-direction:column;gap:8px">' +
          les.steps
            .map(function (x) {
              return '<li>' + esc(x) + '</li>';
            })
            .join('') +
          '</ol>'
        : '') +
      (les.sections
        ? les.sections
            .map(function (sec) {
              return (
                '<h4 style="margin:14px 0 6px;font-size:16px">' +
                esc(sec.h) +
                '</h4><ol style="margin:0;padding-left:22px;display:flex;flex-direction:column;gap:6px">' +
                sec.list
                  .map(function (x) {
                    return '<li>' + esc(x) + '</li>';
                  })
                  .join('') +
                '</ol>'
              );
            })
            .join('')
        : '') +
      (les.text
        ? les.text
            .map(function (x) {
              return Array.isArray(x)
                ? '<p style="margin:8px 0"><b>' + esc(x[0]) + '.</b> ' + esc(x[1]) + '</p>'
                : '<p style="margin:8px 0">' + esc(x) + '</p>';
            })
            .join('')
        : '') +
      (les.links
        ? '<div class="btns" style="margin:10px 0 0">' +
          les.links
            .map(function (l) {
              return (
                '<a class="btn ghost small" href="' +
                esc(l[1]) +
                '" target="_blank" rel="noopener">' +
                esc(l[0]) +
                ' ↗</a>'
              );
            })
            .join('') +
          '</div>'
        : '') +
      (les.tip
        ? '<p class="small" style="background:var(--sunk);padding:8px 10px;border-radius:8px;margin:10px 0 0">' +
          esc(les.tip) +
          '</p>'
        : '') +
      (les.src ? '<p class="small muted" style="margin:10px 0 0">' + esc(les.src) + '</p>' : '') +
      '</div>';
    body += lessonPicsHTML(key + ':' + view, L.who);
    if (view === idx)
      body +=
        '<div class="btns"><button class="btn" data-act="craftdone" data-k="' +
        key +
        '">' +
        (les.skip ? 'I’ve read it ✓' : 'I finished this one ✓') +
        '</button></div>';
    else
      body +=
        '<div class="btns"><button class="btn ghost" data-act="crafthere" data-k="' +
        key +
        '" data-v="' +
        view +
        '">Make this my lesson</button><button class="btn ghost" data-act="craftgo" data-k="' +
        key +
        '" data-v="' +
        idx +
        '">Back to my lesson</button></div>';
    body += seqListHTML(
      'craft_' + key,
      L.lessons.map(function (x) {
        return x.title;
      }),
      { cur: idx, before: idx, go: 'craftgo', goK: key }
    );
    if (L.source && L.source !== les.src) body += '<p class="small muted">' + esc(L.source) + '</p>';
    return { title: L.title, who: who, body: body };
  }
  function lessonPicsHTML(pk, onlyWho) {
    var pics = (S.craftPics && S.craftPics[pk]) || [];
    var kids = onlyWho === 'emma' || onlyWho === 'emily' ? [onlyWho] : ['emma', 'emily'];
    var open = ui.picView;
    var h = '<div class="card"><h3 style="margin:0 0 6px">Finished work</h3>';
    if (open && open.k === pk) {
      var px = pics.filter(function (x) {
        return x.t === open.t;
      })[0];
      if (px)
        return (
          h +
          '<div class="pic">' +
          artImg(px.t, '') +
          '</div><p class="small muted" style="margin:6px 0">' +
          NM[px.who === 'emma' ? 'emma' : 'emily'] +
          (px.n ? ' · day ' + px.n : '') +
          '</p><div class="btns"><button class="btn ghost small" data-act="picview" data-k="' +
          pk +
          '">Back</button><button class="btn ghost small" data-act="picdel" data-k="' +
          pk +
          '" data-v="' +
          px.t +
          '">' +
          (ui.picDel === px.t ? 'Tap again to remove' : 'Remove photo') +
          '</button></div></div>'
        );
    }
    h += kids
      .map(function (w) {
        var mine = pics.filter(function (x) {
          return x.who === w;
        });
        return (
          '<div style="margin:6px 0"><div class="nav"><b style="color:var(--' +
          w +
          ')">' +
          NM[w === 'emma' ? 'emma' : 'emily'] +
          '</b><button class="btn ghost small" data-act="picadd" data-k="' +
          pk +
          '" data-who="' +
          w +
          '">📷 Add photo</button></div>' +
          (mine.length
            ? '<div class="thumbs" style="margin-top:6px">' +
              mine
                .map(function (x) {
                  return (
                    '<button data-act="picview" data-k="' +
                    pk +
                    '" data-v="' +
                    x.t +
                    '" aria-label="Open photo">' +
                    artImg(x.t, 'thumb') +
                    '</button>'
                  );
                })
                .join('') +
              '</div>'
            : '<p class="small muted" style="margin:4px 0 0">No photo yet.</p>') +
          '</div>'
        );
      })
      .join('');
    return h + '</div>';
  }
  function craftData(key) {
    return (C.crafts || {})[key];
  }
  function lessonsSheet(key) {
    var C2 = C.crafts || {};
    var real = key,
      top = '';
    function seg(opts, cur, act) {
      return (
        '<div class="seg" role="group" style="margin-bottom:4px">' +
        opts
          .map(function (o) {
            return (
              '<button data-act="' +
              act +
              '" data-v="' +
              o[0] +
              '" class="' +
              (o[0] === cur ? 'on' : '') +
              '" aria-pressed="' +
              (o[0] === cur) +
              '">' +
              esc(o[1]) +
              '</button>'
            );
          })
          .join('') +
        '</div>'
      );
    }
    if (key === 'brush') {
      real = (S.craftTrack && S.craftTrack.brush) || 'brush';
      top = seg(
        [
          ['brush', 'Brushwork videos (Hudson)'],
          ['brushm', 'Brush drawing (Mallam)'],
          ['brushpr', 'Parents’ Review steps']
        ],
        real,
        'brushtrack'
      );
    }
    if (key === 'needle') {
      var nw = ui.needleWho || (S.profile === 'emma' ? 'emma' : 'emily');
      real = 'needle_' + nw;
      top = seg(
        [
          ['emily', NM.emily],
          ['emma', NM.emma]
        ],
        nw,
        'needlewho'
      );
    }
    var L = C2[real];
    if (!L)
      return {
        title: 'Handicraft',
        who: 'together',
        body: '<div class="card"><p style="margin:0">The lessons for this handicraft are being added.</p></div>'
      };
    return craftSheet(real, L, top);
  }

  // ---------- videos kept on this iPad (picked once from Photos, stored in the app) ----------
  var vdb = null,
    vurls = {},
    vhave = {};
  function vopen() {
    if (vdb) return vdb;
    vdb = new Promise(function (res, rej) {
      try {
        var r = indexedDB.open('schooldays-videos', 1);
        r.onupgradeneeded = function () {
          r.result.createObjectStore('v');
        };
        r.onsuccess = function () {
          res(r.result);
        };
        r.onerror = function () {
          rej(r.error);
        };
      } catch (e) {
        rej(e);
      }
    });
    return vdb;
  }
  function vget(id) {
    return vopen().then(function (db) {
      return new Promise(function (res) {
        var q = db.transaction('v').objectStore('v').get(id);
        q.onsuccess = function () {
          res(q.result || null);
        };
        q.onerror = function () {
          res(null);
        };
      });
    });
  }
  function vput(id, blob) {
    return vopen().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction('v', 'readwrite');
        t.objectStore('v').put(blob, id);
        t.oncomplete = res;
        t.onerror = function () {
          rej(t.error);
        };
        t.onabort = function () {
          rej(t.error);
        };
      });
    });
  }
  function vdel(id) {
    return vopen().then(function (db) {
      return new Promise(function (res) {
        var t = db.transaction('v', 'readwrite');
        t.objectStore('v').delete(id);
        t.oncomplete = res;
        t.onerror = res;
      });
    });
  }
  function videoSlot(id, bundled) {
    return videoSlot0(id, bundled) + linkSlot(id);
  }
  function videoSlot0(id, bundled) {
    if (bundled && !vurls[id]) {
      // A video that comes with the app: play it from the app, and keep a copy on the iPad for offline use.
      if (vhave[id] === undefined) {
        vhave[id] = 'loading';
        vget(id)
          .then(function (b) {
            if (b) {
              vurls[id] = URL.createObjectURL(b);
              vhave[id] = true;
              refreshSheet();
            } else {
              vhave[id] = false;
              fetch(bundled)
                .then(function (r) {
                  return r.ok ? r.blob() : null;
                })
                .then(function (bl) {
                  if (bl) return vput(id, bl);
                })
                .catch(function () {});
            }
          })
          .catch(function () {
            vhave[id] = false;
          });
      }
      return (
        '<video src="' +
        esc(bundled) +
        '" controls playsinline preload="metadata" style="width:100%;border-radius:10px;background:#000;margin-top:8px"></video>'
      );
    }
    if (vurls[id] && bundled)
      return (
        '<video src="' +
        vurls[id] +
        '" controls playsinline preload="metadata" style="width:100%;border-radius:10px;background:#000;margin-top:8px"></video>'
      );
    if (vurls[id])
      return (
        '<div class="vid"><video src="' +
        vurls[id] +
        '" controls playsinline preload="metadata" style="width:100%;border-radius:10px;background:#000;margin-top:8px"></video><div class="btns" style="margin-top:6px"><button class="btn ghost small" data-act="vidpick" data-v="' +
        id +
        '">Change video</button><button class="btn ghost small" data-act="viddel" data-v="' +
        id +
        '">Remove</button></div></div>'
      );
    if (vhave[id] === undefined) {
      vhave[id] = 'loading';
      vget(id)
        .then(function (b) {
          if (b) {
            vurls[id] = URL.createObjectURL(b);
            vhave[id] = true;
          } else vhave[id] = false;
          refreshSheet();
        })
        .catch(function () {
          vhave[id] = false;
        });
    }
    if (vhave[id] === 'loading') return '<p class="small muted" style="margin:8px 0 0">Looking for the video…</p>';
    return (
      '<div class="card no-say" style="margin-top:8px;background:var(--sunk)"><p class="small" style="margin:0 0 8px">🎬 No video yet. Add it once from Photos and it stays in the app on this iPad, ready to play without wifi.</p><button class="btn small" data-act="vidpick" data-v="' +
      id +
      '">Add video from Photos</button><p class="small" data-vidmsg="' +
      id +
      '" style="margin:6px 0 0"></p></div>'
    );
  }
  var vpicker = document.createElement('input');
  vpicker.type = 'file';
  vpicker.accept = 'video/*';
  vpicker.hidden = true;
  document.body.appendChild(vpicker);
  vpicker.addEventListener('change', function () {
    var id = vpicker.getAttribute('data-for');
    var f = vpicker.files && vpicker.files[0];
    vpicker.value = '';
    if (!id || !f) return;
    var msg = document.querySelector('[data-vidmsg="' + id + '"]');
    if (msg) msg.textContent = 'Saving the video…';
    vput(id, f)
      .then(function () {
        if (vurls[id]) URL.revokeObjectURL(vurls[id]);
        vurls[id] = URL.createObjectURL(f);
        vhave[id] = true;
        toast('Video saved');
        refreshSheet();
      })
      .catch(function () {
        var m = document.querySelector('[data-vidmsg="' + id + '"]');
        if (m) {
          m.style.color = 'var(--warn)';
          m.textContent = 'The iPad did not have room to keep this video. Try a shorter video, or free up some space.';
        }
      });
  });

  // ---------- video links: paste a YouTube, TikTok or other link once; it syncs to every iPad ----------
  function ytId(u) {
    var m = String(u).match(
      /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/
    );
    return m ? m[1] : null;
  }
  function linkHost(u) {
    var m = String(u).match(/^https?:\/\/(?:www\.|m\.)?([^\/?#]+)/i);
    return m ? m[1] : u;
  }
  function linkSlot(id, label) {
    var L = (S.links && S.links[id]) || {},
      keys = Object.keys(L).sort();
    var h = '<div class="vlink">';
    keys.forEach(function (k) {
      var it = L[k],
        yid = ytId(it.u),
        // On a song page a YouTube link shows its video straight away (17 Dec, Mum), with no Play button to find.
        show = /^song_/.test(id),
        play = show || ui.linkPlay === id + '|' + k;
      h +=
        '<div class="vlink-row"><span class="small"><b>' +
        esc(it.t || (yid ? 'YouTube video' : linkHost(it.u))) +
        '</b> <span class="muted">' +
        esc(linkHost(it.u)) +
        '</span></span><span class="btns" style="margin:0">' +
        (yid && !show
          ? '<button class="btn small" data-act="linkplay" data-v="' +
            esc(id + '|' + k) +
            '">' +
            (play ? 'Close' : '▶ Play here') +
            '</button>'
          : '') +
        '<a class="btn ' +
        (yid ? 'ghost ' : '') +
        'small" style="text-decoration:none" href="' +
        esc(it.u) +
        '" target="_blank" rel="noopener">' +
        (yid ? 'Open in YouTube ↗' : '▶ Open video ↗') +
        '</a>' +
        '<button class="btn ghost small" data-act="linkdel" data-v="' +
        esc(id + '|' + k) +
        '">' +
        (ui.linkDel === id + '|' + k ? 'Tap again to remove' : 'Remove') +
        '</button></span></div>' +
        (play && yid
          ? '<div class="vlink-frame"><iframe src="https://www.youtube.com/embed/' +
            yid +
            '?playsinline=1&rel=0" title="' +
            esc(it.t || 'Video') +
            '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>'
          : '');
    });
    var d = (ui.linkDraft || {})[id] || {};
    h +=
      '<div class="vlink-add"><input type="url" inputmode="url" autocapitalize="off" autocorrect="off" id="lnk_' +
      esc(id) +
      '" data-link="' +
      esc(id) +
      '" value="' +
      esc(d.u || '') +
      '" placeholder="Paste a video link (YouTube, TikTok…)">' +
      '<input type="text" id="lnkt_' +
      esc(id) +
      '" data-linkt="' +
      esc(id) +
      '" value="' +
      esc(d.t || '') +
      '" placeholder="Name (optional)">' +
      '<button class="btn small" data-act="linkadd" data-v="' +
      esc(id) +
      '">' +
      (keys.length ? '＋ Add another link' : '＋ Save link') +
      '</button></div>' +
      '<p class="small muted" style="margin:4px 0 0">' +
      (label || 'Links are saved to the family account, so they show on every iPad. They need internet to play.') +
      '</p></div>';
    return h;
  }
  function linkAct(act, v) {
    var a, id, k;
    if (act === 'linkadd') {
      id = v;
      var inp = document.getElementById('lnk_' + id),
        tin = document.getElementById('lnkt_' + id),
        u = inp ? inp.value.trim() : '';
      if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u;
      if (!/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(u)) {
        toast('That doesn’t look like a link');
        return;
      }
      S.links = S.links || {};
      (S.links[id] || (S.links[id] = {}))[String(Date.now())] = { u: u, t: tin ? tin.value.trim() : '' };
      if (ui.linkDraft) delete ui.linkDraft[id];
      save();
      toast('Link saved');
      refreshSheet();
    } else if (act === 'linkplay') {
      ui.linkPlay = ui.linkPlay === v ? null : v;
      refreshSheet();
    } else if (act === 'linkdel') {
      if (ui.linkDel !== v) {
        ui.linkDel = v;
        refreshSheet();
        return;
      }
      ui.linkDel = null;
      a = v.split('|');
      id = a[0];
      k = a[1];
      if (S.links && S.links[id]) {
        delete S.links[id][k];
        save();
      }
      refreshSheet();
    }
  }
  function linksSheet(id) {
    var label = id;
    (function walk(o) {
      if (Array.isArray(o)) o.forEach(walk);
      else if (o && typeof o === 'object') {
        if (o.id === id && o.label) label = o.label;
        for (var k in o) if (typeof o[k] === 'object') walk(o[k]);
      }
    })(C.lists);
    return {
      title: label,
      who: 'together',
      body:
        '<div class="card"><h3 style="margin-top:0">Videos for ' +
        esc(label) +
        '</h3>' +
        linkSlot('item_' + id) +
        '</div>'
    };
  }

  // ---------- stretching ----------
  function stretchSheet(tickId) {
    var st = C.stretch.steps;
    var i = Math.max(0, Math.min(st.length - 1, ui.stretchStep || 0));
    var step = st[i];
    var body =
      '<div class="card pic"><div class="nav"><span class="kicker">Step ' +
      (i + 1) +
      ' of ' +
      st.length +
      '</span>' +
      (step.secs
        ? '<button class="timer" data-act="timer" data-id="stretch-' +
          i +
          '" data-mins="' +
          step.secs / 60 +
          '" data-label="⏱ ' +
          step.secs +
          ' sec">⏱ ' +
          step.secs +
          ' sec</button>'
        : '') +
      '</div>' +
      '<h3>' +
      esc(step.title) +
      (step.sides ? ' <span class="small muted">(each side)</span>' : '') +
      '</h3>' +
      '<img src="' +
      esc(step.img) +
      '" alt="' +
      esc(step.title) +
      ' instructions from the leaflet" style="background:#fff">' +
      '</div><div class="nav"><button class="btn ghost" data-act="stretchstep" data-d="-1"' +
      (i === 0 ? ' disabled' : '') +
      '>‹ Back</button>' +
      (i < st.length - 1
        ? '<button class="btn" data-act="stretchstep" data-d="1">Next: ' + esc(st[i + 1].title) + ' ›</button>'
        : tickButton(tickId, 'Stretching done', 'All done ✓')) +
      '</div>' +
      '<div class="card"><ul class="list">' +
      st
        .map(function (x, k) {
          return (
            '<li class="' +
            (k === i ? 'cur' : '') +
            '"><span>' +
            (k + 1) +
            '. ' +
            esc(x.title) +
            '</span><button class="btn ghost small" data-act="stretchgo" data-v="' +
            k +
            '">Go</button></li>'
          );
        })
        .join('') +
      '</ul><p class="small muted">' +
      esc(C.stretch.source) +
      '</p></div>';
    return { title: 'Stretching', who: 'together', body: body };
  }

  // ---------- readings ----------
  function readingIndex(key) {
    var R = C.readings[key];
    var p = S.ptr['reading_' + key];
    if (!p) {
      p = S.ptr['reading_' + key] = { i: Math.max(0, R.contents.indexOf(R.start)) };
      save();
    }
    return Math.max(0, Math.min(R.contents.length - 1, p.i));
  }
  function readingSheet(key) {
    var R = C.readings[key];
    if (R.pending)
      return {
        title: esc(R.label),
        who: 'together',
        body:
          '<div class="card"><div class="kicker">' +
          esc(R.label) +
          '</div><h3>' +
          esc(R.book) +
          '</h3><p style="margin:0">' +
          esc(R.pending) +
          '</p></div>'
      };
    var i = readingIndex(key);
    var title = R.contents[i];
    var ch = R.chapters[title];
    var body =
      '<div class="card"><div class="kicker">' +
      esc(R.author) +
      ' · ' +
      esc(R.book) +
      ' · chapter ' +
      (i + 1) +
      ' of ' +
      R.contents.length +
      '</div><h3>' +
      esc(title) +
      '</h3>';
    if (!ch) body += '<p class="muted" style="margin:0">This chapter has not been added to the app yet.</p></div>';
    else {
      var paras = ch.text.split(/\n\s*\n/);
      var photos = ch.photos || [];
      body +=
        '<div class="bible-text" style="display:flex;flex-direction:column;gap:10px">' +
        paras
          .map(function (pp) {
            var h = '<p style="margin:0;white-space:pre-line">' + esc(pp) + '</p>';
            photos
              .filter(function (ph) {
                return ph.after === pp.trim();
              })
              .forEach(function (ph) {
                h +=
                  '<figure class="pic" style="margin:6px 0"><img src="' +
                  esc(ph.img) +
                  '" alt="' +
                  esc(ph.caption) +
                  '" loading="lazy" data-fallback="This photo could not load."><figcaption class="small" style="font-family:var(--f-body);margin-top:6px">' +
                  esc(ph.caption) +
                  ' <span class="muted">' +
                  esc(ph.credit) +
                  '</span></figcaption></figure>';
              });
            return h;
          })
          .join('') +
        '</div></div>';
      if (ch.local && ch.local.length)
        body +=
          '<div class="card"><div class="kicker">Here in Singapore</div>' +
          ch.local
            .map(function (n) {
              return (
                '<h3 style="font-size:18px;margin-top:10px">' +
                esc(n.title) +
                '</h3><p style="margin:0">' +
                esc(n.text) +
                '</p>'
              );
            })
            .join('') +
          (ch.refs
            ? '<p class="small muted" style="margin-top:10px">Sources: ' + esc(ch.refs.join('; ')) + '.</p>'
            : '') +
          '</div>';
    }
    body +=
      narrBtn('read:' + key + ':' + i, R.label + ' · ' + title) +
      (ch ? '<div class="btns">' + cwBtn('read:' + key + ':' + i) + '</div>' : '');
    body +=
      '<div class="nav"><button class="btn ghost small" data-act="readstep" data-k="' +
      key +
      '" data-d="-1">‹ Previous chapter</button><button class="btn small" data-act="readstep" data-k="' +
      key +
      '" data-d="1">Finished · next chapter ›</button></div>' +
      seqListHTML('reading_' + key, R.contents, { unit: 'chapter', cur: i, read: true }) +
      '<p class="small muted">' +
      esc(R.source) +
      '</p>';
    return { title: esc(R.label), who: 'together', body: body };
  }

