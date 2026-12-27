  // ---------- My books: books Mum adds (txt, epub, pdf), read in the app ----------
  // The book is turned into chapters on the iPad and kept there (and in the family's own cloud copy), never in the public app files.
  var UBC = {};
  function ubState() {
    var u = S.ub || (S.ub = { books: {} });
    u.books = u.books || {};
    return u;
  }
  function ubKey(id) {
    return 'ub_' + id;
  }
  function ubNorm(t) {
    return String(t || '')
      .toLowerCase()
      .replace(/[^a-z0-9一-鿿]+/g, '');
  }
  function ubLoad(id) {
    if (UBC[id]) return Promise.resolve(UBC[id]);
    return blobLocal(ubKey(id), ubState().books[id]).then(function (b) {
      if (!b) return null;
      return b.text().then(function (t) {
        UBC[id] = JSON.parse(t);
        return UBC[id];
      });
    });
  }
  function eachJob(fn) {
    // every job on the girls' lists, and every item of their weekly lists
    ['emma', 'emily'].forEach(function (who) {
      var L = C.lists[who];
      if (!L) return;
      L.sections.forEach(function (s) {
        s.items.forEach(function (it) {
          if (it.pick)
            (C.loops[it.pick] ? C.loops[it.pick].items : []).forEach(function (li) {
              fn(li, who);
            });
          else fn(it, who);
        });
      });
    });
  }
  function ubApply() {
    // a job that has a book opens the book
    var map = {},
      u = ubState();
    Object.keys(u.books).forEach(function (id) {
      if (u.books[id].item) map[u.books[id].item] = id;
    });
    eachJob(function (it) {
      if (it._open0 === undefined) it._open0 = it.open || '';
      if (map[it.id]) it.open = 'ub:' + map[it.id];
      else if (/^ub:/.test(it.open || '')) it.open = it._open0 || undefined;
    });
  }
  function ubJobName(itemId) {
    var n = '';
    eachJob(function (it, who) {
      if (it.id === itemId) n = NM[who === 'emma' ? 'emma' : 'emily'] + ' · ' + it.label;
    });
    return n;
  }
  function ubTick(itemId) {
    // finishing a chapter ticks the job it belongs to, once
    var d = cur();
    if (!d || !itemId) return;
    var isLoop = false;
    Object.keys(C.loops).forEach(function (lk) {
      C.loops[lk].items.forEach(function (li) {
        if (li.id === itemId) isLoop = true;
      });
    });
    if (isLoop) {
      var wd = weekDone(d.w);
      if (!wd[itemId]) wd[itemId] = d.n;
    } else if (!doneToday(itemId)) addToday(itemId);
  }
  // --- turning a file into chapters ---
  var UB_HEAD =
    /^(chapter|book|part|lesson|section|canto|stave)\s+([0-9]+|[ivxlcdm]+|[a-z]+(-[a-z]+)?)\b.{0,90}$|^第[一二三四五六七八九十百千零〇两\d]+[章回节篇课卷部]/i;
  function ubChapters(paras, heads) {
    var ch = [],
      cur0 = null;
    paras.forEach(function (p, i) {
      var isH = heads ? !!heads[i] : p.length < 100 && UB_HEAD.test(p);
      if (isH) {
        cur0 = { t: p, p: [] };
        ch.push(cur0);
      } else {
        if (!cur0) {
          cur0 = { t: 'Beginning', p: [] };
          ch.push(cur0);
        }
        cur0.p.push(p);
      }
    });
    ch = ch.filter(function (c) {
      return c.p.length && !(c.t === 'Beginning' && c.p.join(' ').length < 400 && /contents|目录/i.test(c.p.join(' ')));
    });
    if (ch.length >= 2) return ch;
    var out = [],
      buf = [],
      n = 0; // no headings: parts of about 2,500 words
    paras.forEach(function (p) {
      buf.push(p);
      n += p.split(/\s+/).length + (p.match(/[一-鿿]/g) || []).length / 2;
      if (n > 2500) {
        out.push({ t: 'Part ' + (out.length + 1), p: buf });
        buf = [];
        n = 0;
      }
    });
    if (buf.length) out.push({ t: 'Part ' + (out.length + 1), p: buf });
    return out;
  }
  function ubJoin(lines) {
    return lines
      .join('\n')
      .replace(/\s*\n\s*/g, function () {
        return ' ';
      })
      .replace(/([一-鿿，。！？；：、]) (?=[一-鿿])/g, '$1')
      .trim();
  }
  function ubParseTxt(text) {
    text = text.replace(/\r\n?/g, '\n');
    var s = text.search(/\*\*\* ?START OF (THE|THIS) PROJECT GUTENBERG[^\n]*\n/i);
    if (s >= 0) text = text.slice(text.indexOf('\n', s) + 1);
    var e = text.search(/\*\*\* ?END OF (THE|THIS) PROJECT GUTENBERG/i);
    if (e >= 0) text = text.slice(0, e);
    var paras = text
      .split(/\n\s*\n/)
      .map(function (p) {
        return ubJoin(p.split('\n'));
      })
      .filter(Boolean);
    return { chapters: ubChapters(paras) };
  }
  function ubScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = res;
      s.onerror = function () {
        rej('Could not load the reader for this kind of file. Are you online?');
      };
      document.head.appendChild(s);
    });
  }
  function ubParseEpub(buf) {
    var dp = new DOMParser();
    return (window.JSZip ? Promise.resolve() : ubScript('vendor/jszip.min.js'))
      .then(function () {
        return JSZip.loadAsync(buf);
      })
      .then(function (zip) {
        function read(p) {
          var f = zip.file(p) || zip.file(decodeURIComponent(p));
          return f ? f.async('string') : Promise.resolve('');
        }
        function resolve(from, rel) {
          var parts = from.split('/');
          parts.pop();
          rel.split('/').forEach(function (x) {
            if (x === '..') parts.pop();
            else if (x && x !== '.') parts.push(x);
          });
          return parts.join('/');
        }
        return read('META-INF/encryption.xml')
          .then(function (enc) {
            if (enc && /EncryptedData/.test(enc) && !/font/i.test(enc))
              throw 'This book has copy protection (DRM), so it cannot be opened here. A DRM-free EPUB, a PDF or a text file will work.';
            return read('META-INF/container.xml');
          })
          .then(function (x) {
            var opfPath = dp.parseFromString(x, 'application/xml').querySelector('rootfile').getAttribute('full-path');
            return read(opfPath).then(function (ox) {
              var opf = dp.parseFromString(ox, 'application/xml'),
                man = {};
              [].forEach.call(opf.getElementsByTagName('item'), function (it) {
                man[it.getAttribute('id')] = {
                  h: resolve(opfPath, it.getAttribute('href')),
                  t: it.getAttribute('media-type') || '',
                  p: it.getAttribute('properties') || ''
                };
              });
              var tEl = opf.getElementsByTagNameNS('*', 'title')[0],
                title = tEl ? tEl.textContent.trim() : '';
              var spineEl = opf.getElementsByTagName('spine')[0];
              var spine = [].map
                .call(opf.getElementsByTagName('itemref'), function (r) {
                  return man[r.getAttribute('idref')];
                })
                .filter(function (m) {
                  return m && /html/.test(m.t);
                });
              var nav = Object.keys(man)
                  .map(function (k) {
                    return man[k];
                  })
                  .filter(function (m) {
                    return /\bnav\b/.test(m.p);
                  })[0],
                ncx = spineEl && man[spineEl.getAttribute('toc')],
                titles = {};
              var tocP = nav
                ? read(nav.h).then(function (h) {
                    var d = dp.parseFromString(h, 'text/html');
                    [].forEach.call(d.querySelectorAll('nav a'), function (a) {
                      var hr = (a.getAttribute('href') || '').split('#')[0];
                      if (hr) {
                        var k = resolve(nav.h, hr);
                        if (titles[k] == null) titles[k] = a.textContent.replace(/\s+/g, ' ').trim();
                      }
                    });
                  })
                : ncx
                  ? read(ncx.h).then(function (h) {
                      var d = dp.parseFromString(h, 'application/xml');
                      [].forEach.call(d.getElementsByTagName('navPoint'), function (np) {
                        var c = np.getElementsByTagName('content')[0],
                          l = np.getElementsByTagName('text')[0];
                        if (c) {
                          var k = resolve(ncx.h, (c.getAttribute('src') || '').split('#')[0]);
                          if (titles[k] == null) titles[k] = l ? l.textContent.trim() : '';
                        }
                      });
                    })
                  : Promise.resolve();
              return tocP
                .then(function () {
                  return Promise.all(
                    spine.map(function (m) {
                      return read(m.h).then(function (h) {
                        return { h: m.h, html: h };
                      });
                    })
                  );
                })
                .then(function (docs) {
                  var ch = [],
                    cur0 = null;
                  docs.forEach(function (d) {
                    var doc = dp.parseFromString(d.html, 'text/html'),
                      ps = [];
                    [].forEach.call(
                      doc.body
                        ? doc.body.querySelectorAll('p, h1, h2, h3, h4, li, pre, div.line, div.stanza > div')
                        : [],
                      function (el) {
                        if (el.querySelector('p, li')) return;
                        var t = el.textContent.replace(/\s+/g, ' ').trim();
                        if (t) ps.push(t);
                      }
                    );
                    if (!ps.length) return;
                    var t = titles[d.h];
                    if (t != null || !cur0) {
                      var hh = doc.querySelector('h1, h2, h3');
                      cur0 = {
                        t: t || (hh ? hh.textContent.replace(/\s+/g, ' ').trim() : 'Part ' + (ch.length + 1)),
                        p: []
                      };
                      ch.push(cur0);
                      if (ps[0] === cur0.t) ps.shift();
                    }
                    cur0.p = cur0.p.concat(ps);
                  });
                  ch = ch.filter(function (c) {
                    return c.p.length;
                  });
                  if (ch.length < 2) {
                    var all = [];
                    ch.forEach(function (c) {
                      all = all.concat(c.p);
                    });
                    ch = ubChapters(all);
                  }
                  return { title: title, chapters: ch };
                });
            });
          });
      });
  }
  function ubParsePdf(buf) {
    return import('./vendor/pdfjs/pdf.min.mjs')
      .then(function (pdfjs) {
        pdfjs.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.mjs';
        return pdfjs.getDocument({ data: buf }).promise;
      })
      .then(function (pdf) {
        var pages = [];
        function page(i) {
          if (i > pdf.numPages) return Promise.resolve();
          return pdf
            .getPage(i)
            .then(function (pg) {
              return pg.getTextContent();
            })
            .then(function (tc) {
              var lines = [],
                line = '',
                lastY = null;
              tc.items.forEach(function (it) {
                if (!('str' in it)) return;
                var y = Math.round(it.transform[5]);
                if (lastY != null && Math.abs(y - lastY) > 3 && line.trim()) {
                  lines.push(line);
                  line = '';
                }
                line += it.str;
                lastY = y;
                if (it.hasEOL) {
                  if (line.trim()) lines.push(line);
                  line = '';
                  lastY = null;
                }
              });
              if (line.trim()) lines.push(line);
              lines = lines
                .map(function (l) {
                  return l.replace(/\s+/g, ' ').trim();
                })
                .filter(function (l) {
                  return l && !/^\d{1,4}$/.test(l);
                });
              var maxLen = Math.max.apply(
                  null,
                  lines
                    .map(function (l) {
                      return l.length;
                    })
                    .concat([1])
                ),
                paras = [],
                buf2 = [];
              lines.forEach(function (l) {
                buf2.push(l.replace(/-$/, '­'));
                if (/[.!?"”’:。！？」]$/.test(l) && l.length < maxLen * 0.8) {
                  paras.push(buf2.join(' ').replace(/­ /g, ''));
                  buf2 = [];
                }
              });
              if (buf2.length) paras.push(buf2.join(' ').replace(/­ /g, ''));
              pages.push(paras);
              ubNote('Reading page ' + i + ' of ' + pdf.numPages + '…');
              return page(i + 1);
            });
        }
        return page(1)
          .then(function () {
            return pdf.getOutline().catch(function () {
              return null;
            });
          })
          .then(function (outline) {
            if (!outline || outline.length < 2) {
              var all = [];
              pages.forEach(function (p) {
                all = all.concat(p);
              });
              return { chapters: ubChapters(all) };
            }
            return Promise.all(
              outline.map(function (o) {
                var dp2 = typeof o.dest === 'string' ? pdf.getDestination(o.dest) : Promise.resolve(o.dest);
                return dp2
                  .then(function (dest) {
                    return dest && dest[0] ? pdf.getPageIndex(dest[0]) : -1;
                  })
                  .catch(function () {
                    return -1;
                  })
                  .then(function (pi) {
                    return { t: o.title, pi: pi };
                  });
              })
            ).then(function (marks) {
              marks = marks
                .filter(function (m) {
                  return m.pi >= 0;
                })
                .sort(function (a, b) {
                  return a.pi - b.pi;
                });
              var ch = [];
              if (marks.length && marks[0].pi > 0)
                ch.push({ t: 'Beginning', p: [].concat.apply([], pages.slice(0, marks[0].pi)) });
              marks.forEach(function (m, k) {
                var end = k + 1 < marks.length ? marks[k + 1].pi : pages.length;
                ch.push({ t: m.t, p: [].concat.apply([], pages.slice(m.pi, Math.max(end, m.pi + 1))) });
              });
              return {
                chapters: ch.filter(function (c) {
                  return c.p.length;
                })
              };
            });
          });
      });
  }
  function ubNote(t) {
    ui.ubMsg = t;
    var el = document.getElementById('ubmsg');
    if (el) el.textContent = t;
  }
  function ubImport(file) {
    var item = (document.getElementById('ubjob') || {}).value || '',
      nm = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
    var ext = (file.name.split('.').pop() || '').toLowerCase();
    ubNote('Opening ' + file.name + '…');
    var p =
      ext === 'epub'
        ? file.arrayBuffer().then(ubParseEpub)
        : ext === 'pdf'
          ? file.arrayBuffer().then(ubParsePdf)
          : file.arrayBuffer().then(function (ab) {
              var t = new TextDecoder('utf-8').decode(ab);
              if ((t.match(/�/g) || []).length > 20) {
                try {
                  t = new TextDecoder('gb18030').decode(ab);
                } catch (e) {}
              }
              return ubParseTxt(t);
            });
    p.then(function (B) {
      if (!B || !B.chapters || !B.chapters.length)
        throw 'No text was found in this file. (A scanned PDF has pictures of pages, not text.)';
      var id = Date.now().toString(36),
        title = (B.title || nm).slice(0, 120);
      var blob = new Blob([JSON.stringify({ chapters: B.chapters })], { type: 'application/json' });
      UBC[id] = { chapters: B.chapters };
      return vput(ubKey(id), blob).then(function () {
        var u = ubState();
        if (item)
          Object.keys(u.books).forEach(function (k) {
            if (u.books[k].item === item) u.books[k].item = '';
          }); // one book per job
        u.books[id] = {
          t: title,
          item: item,
          ch: B.chapters.length,
          src: ext,
          at: today(),
          mark: { c: 0, p: 0 },
          read: {}
        };
        blobQueue(ubKey(id), ['ub', 'books', id]);
        save();
        ubApply();
        ubNote('Added “' + title + '”: ' + B.chapters.length + ' chapters.');
        refreshSheet();
        render();
      });
    }).catch(function (e) {
      ubNote(String((e && e.message) || e));
    });
  }
  function ubCardHTML() {
    var u = ubState(),
      ids = Object.keys(u.books),
      jobs = [];
    var okLoop = {};
    Object.keys(C.loops).forEach(function (lk) {
      if (/narrat|read|story|故事|阅读|literature/i.test(C.loops[lk].name))
        C.loops[lk].items.forEach(function (li) {
          okLoop[li.id] = 1;
        });
    });
    eachJob(function (it, who) {
      if (/^book:/.test(it._open0 || it.open || '')) return;
      if (
        okLoop[it.id] ||
        (!it.pick &&
          /read|literature|evening|history|geograph|science|plutarch|shakespeare|故事|阅读|晚读/i.test(it.label))
      )
        jobs.push([it.id, NM[who === 'emma' ? 'emma' : 'emily'] + ' · ' + it.label]);
    });
    return (
      '<div class="card"><h3>Books to read in the app</h3><p class="small muted" style="margin:0 0 8px">Add a book as a text file, an EPUB (without copy protection) or a PDF with real text. It is split into chapters; the girls read it here, mark where they stop, keep sentences for copywork, and narrate at the end of each chapter. Books stay on your iPads and your family’s cloud copy only.</p>' +
      (ids.length
        ? '<ul class="list" style="margin:0 0 10px">' +
          ids
            .map(function (id) {
              var b = u.books[id];
              return (
                '<li style="display:block"><b>' +
                esc(b.t) +
                '</b> · ' +
                b.ch +
                ' chapters · ' +
                esc(b.item ? ubJobName(b.item) : 'not on a list yet') +
                (b.mark ? ' · at chapter ' + (b.mark.c + 1) : '') +
                '<div class="btns" style="margin-top:4px"><button class="btn ghost small" data-act="sheet" data-v="ub:' +
                id +
                '">Open</button><button class="btn ghost small" data-act="ubdel" data-v="' +
                id +
                '">Remove</button></div></li>'
              );
            })
            .join('') +
          '</ul>'
        : '') +
      '<label class="small" style="display:block;margin-bottom:4px">For which job?</label><select id="ubjob" style="width:100%;font:inherit;padding:8px;border-radius:10px;margin-bottom:8px"><option value="">(choose later)</option>' +
      jobs
        .map(function (j) {
          return '<option value="' + esc(j[0]) + '">' + esc(j[1]) + '</option>';
        })
        .join('') +
      '</select>' +
      '<label class="btn small" style="cursor:pointer">📚 Add a book<input type="file" id="ubfile" accept=".txt,.epub,.pdf,text/plain,application/epub+zip,application/pdf" style="display:none"></label>' +
      '<p id="ubmsg" class="small" style="margin:8px 0 0">' +
      esc(ui.ubMsg || '') +
      '</p></div>'
    );
  }
  function ubSheet(id) {
    var b = ubState().books[id],
      who = 'together';
    if (!b) return { title: 'Book', who: who, body: '<p class="empty">This book has been removed.</p>' };
    if (b.item)
      eachJob(function (it, w) {
        if (it.id === b.item) who = w;
      });
    var B = UBC[id];
    if (!B) {
      if (!ui.ubLoading) {
        ui.ubLoading = id;
        ubLoad(id).then(
          function (x) {
            ui.ubLoading = null;
            ui.ubFail = x ? null : id;
            refreshSheet();
          },
          function () {
            ui.ubLoading = null;
            ui.ubFail = id;
            refreshSheet();
          }
        );
      }
      return {
        title: esc(b.t),
        who: who,
        body:
          '<p class="muted">' +
          (ui.ubFail === id
            ? 'This book could not be fetched. It may still be uploading from the other iPad; try again when both are online.'
            : 'Opening the book…') +
          '</p>'
      };
    }
    var m = b.mark || { c: 0, p: 0 },
      n = B.chapters.length,
      c = Math.max(0, Math.min(n - 1, ui.ubCh != null ? ui.ubCh : m.c)),
      ch = B.chapters[c],
      read = b.read || {};
    var body =
      '<div class="card"><div class="kicker">' +
      esc(b.t) +
      ' · chapter ' +
      (c + 1) +
      ' of ' +
      n +
      (read[c] ? ' · ✓ read' : '') +
      '</div><h3 style="margin:2px 0 6px">' +
      esc(ch.t) +
      '</h3>' +
      '<details><summary class="small" style="cursor:pointer;font-weight:700">All chapters</summary><ol style="margin:6px 0 0;padding-left:22px">' +
      B.chapters
        .map(function (x, k) {
          return (
            '<li><button class="lbl" data-act="ubch" data-v="' +
            k +
            '" style="text-align:left">' +
            (read[k] ? '✓ ' : '') +
            (m.c === k ? '📍 ' : '') +
            esc(x.t) +
            '</button></li>'
          );
        })
        .join('') +
      '</ol></details>' +
      '<p class="small muted" style="margin:6px 0 0">Tap the paragraph where you stop, to mark your place.</p></div>';
    body +=
      '<div class="card ub-text">' +
      ch.p
        .map(function (p, k) {
          var here = m.c === c && m.p === k && k > 0;
          return (
            (here ? '<div class="ub-mark" id="ubmark">📍 You stopped here</div>' : '') +
            '<p class="ub-p' +
            (/[一-鿿]/.test(p) ? ' zh' : '') +
            '" data-act="ubmark" data-v="' +
            c +
            '|' +
            k +
            '">' +
            esc(p) +
            '</p>'
          );
        })
        .join('') +
      '</div>';
    var P = (window.PROMPTS || {})[ubNorm(b.t)],
      pr = P && P.ch && P.ch[c];
    body +=
      '<div class="card"><div class="kicker">End of the chapter · tell it back' + (pr ? srcTag('question by Claude', 'Written by Claude after reading this chapter; not the author’s words') : '') + '</div><p style="margin:2px 0 8px;font-size:18px">' +
      esc(
        pr ||
          'Close the book and tell this chapter back in your own words: what happened, in order, with the names and the best parts.'
      ) +
      '</p>' +
      narrBtn('ub:' + id + ':' + c, b.t + ' · ' + ch.t) +
      '<div class="btns">' +
      cwBtn('ub:' + id + ':' + c, /[一-鿿]/.test(ch.p[0] || '')) +
      '</div>' +
      '<div class="nav" style="margin-top:8px"><button class="btn ghost small" data-act="ubch" data-v="' +
      (c - 1) +
      '"' +
      (c ? '' : ' disabled') +
      '>‹ Chapter before</button><button class="btn small" data-act="ubdone" data-v="' +
      id +
      '|' +
      c +
      '">' +
      (read[c] ? '✓ Read · next chapter ›' : 'Finished this chapter ›') +
      '</button></div></div>';
    if (ui.ubScroll !== id + ':' + c) {
      ui.ubScroll = id + ':' + c;
      setTimeout(function () {
        var el = document.getElementById('ubmark');
        if (el) el.scrollIntoView({ block: 'center' });
      }, 120);
    }
    return { title: esc(b.t), who: who, body: body };
  }
