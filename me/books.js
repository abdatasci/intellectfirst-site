/* IF Library: the IF Academy coursebooks (PDF) with their paired lesson slides (director, 10 Dec 2026).
   Teachers: the whole library; read the student's and teacher's book; assign a book (and its slides) to groups and
   individual students. Students: the books assigned to their classes. Reading only; downloading appears when the
   director turns it on. The administrator uploads the PDF files here. Server: netlify/lib/library.mjs. */
(function () {
  'use strict';
  var PDFJS = '/me/vendor/pdfjs/';   // pdf.js 3.11.174 (Apache-2.0), kept on the site so the reader does not depend on a CDN
  var LIB = null, CS = 4 * 1024 * 1024;
  function M() { return window.IFME; }
  function mb(n) { return n >= 1048576 ? Math.round(n / 1048576) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  async function load(fresh) { if (!LIB || fresh) LIB = await M().api('library'); return LIB; }
  function cover(b) {
    var e = M().esc;
    return '<div class="bkcover"><span class="bkc-k">Intellect First Academy</span><b>' + e(b.title) + '</b><span class="bkc-l">' + e(b.level) + (b.cefr ? '<br><i>CEFR ' + e(b.cefr) + '</i>' : '') + '</span>' + (b.sub ? '<span class="bkc-s">' + e(b.sub) + '</span>' : '') + '</div>';
  }
  function pairs(books) { var by = {}, out = []; books.forEach(function (b) { var p = by[b.pair]; if (!p) { p = by[b.pair] = { key: b.pair, s: null, t: null, any: b }; out.push(p); } p[b.ed] = b; }); return out; }

  async function vLibrary() {
    var me = M(), e = me.esc; me.setNav('classroom');
    me.view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span></p>';
    var L;
    try { L = await load(true); } catch (err) { me.view.innerHTML = '<div class="empty" style="margin-top:30px">The library could not be opened. Please sign in again.</div>'; return; }
    var ps = pairs(L.books), fam = '', q = '';
    var h = '<div class="page-top"><p class="eyebrow">IF Online Classroom</p><h1>' + (L.staff ? 'IF Library' : 'My coursebooks') + '</h1><p class="sub">' +
      (L.staff ? 'Every IF Academy coursebook with its lesson slides. Open a book, then assign it to your groups and individual students: they see it at once.' : 'The books your teacher chose for your class. They open here to read.') + '</p></div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0 14px"><a class="btn ghost sm" href="#/classroom">← Classes and slides</a></div>';
    if (L.admin) h += '<section class="panel wide bkadmin"><h3 style="margin:0 0 4px">Administrator: book files</h3><p class="small"><b id="bkready">' + L.books.filter(function (b) { return b.ready; }).length + '</b> of ' + L.books.length +
      ' PDF files are in the library. Choose the “IF Academy - … Book.pdf” files (many at once); each goes to its own book by its file name.</p>' +
      '<div class="row" style="gap:10px;flex-wrap:wrap;align-items:center;margin-top:8px"><label class="btn sm" style="cursor:pointer">Upload PDF files<input type="file" id="bkup" accept="application/pdf,.pdf" multiple hidden></label>' +
      '<label class="small" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="bkdl"' + (L.download ? ' checked' : '') + '> Teachers and students may download the books</label></div><div id="bkprog" class="small" style="margin-top:8px"></div></section>';
    if (L.staff) h += '<div class="libbar bkbar"><label class="dd"><span>Course type</span><select id="bkfam"><option value="">All (' + ps.length + ')</option>' + L.families.map(function (f) { var n = ps.filter(function (p) { return p.any.fam === f; }).length; return n ? '<option>' + e(f) + '</option>' : ''; }).join('') + '</select></label><label class="dd q"><span>Search</span><input id="bkq" type="search" placeholder="Book or level"></label></div>';
    h += '<div id="bkgrid"></div>';
    me.view.innerHTML = h;
    var draw = function () {
      var list = ps.filter(function (p) { return (!fam || p.any.fam === fam) && (!q || (p.any.title + ' ' + p.any.level + ' ' + p.any.cefr + ' ' + p.any.sub + ' ' + p.any.fam).toLowerCase().indexOf(q) >= 0); });
      if (!list.length) { document.getElementById('bkgrid').innerHTML = '<div class="empty" style="margin-top:14px">' + (L.staff ? 'No book found.' : 'Your teacher has not chosen a coursebook for your class yet.') + '</div>'; return; }
      var groups = L.families.filter(function (f) { return list.some(function (p) { return p.any.fam === f; }); });
      document.getElementById('bkgrid').innerHTML = groups.map(function (f) {
        return '<h3 class="bkfam">' + e(f) + '</h3><div class="bkgrid">' + list.filter(function (p) { return p.any.fam === f; }).map(function (p) {
          var b = p.any, s = p.s, t = p.t, deck = (s || t).deck, to = s ? L.classes.filter(function (c) { return c.library.indexOf(s.id) >= 0; }) : [];
          var read = function (x, label, cls) { return x ? (x.ready ? '<a class="btn ' + cls + 'sm" href="#/books/read/' + x.id + '">' + label + '</a>' : '<span class="btn ghost sm off" title="The PDF is not in the library yet">' + label + ' · soon</span>') : ''; };
          return '<article class="bkcard">' + cover(b) + '<div class="bkinfo"><h4>' + e(b.title) + '</h4><p class="small">' + e(b.level) + (b.cefr ? ' · ' + e(b.cefr) : '') + (b.sub ? ' · ' + e(b.sub) : '') + ((s || t).pages ? ' · ' + (s || t).pages + ' pages' : '') + '</p>' +
            '<div class="bkbtns">' + read(s, '📖 Student’s book', '') + (L.staff ? read(t, '🎓 Teacher’s book', 'ghost ') : '') +
            (deck ? '<a class="btn ghost sm" href="#/classroom/' + e(deck) + '">🖥 Slides: ' + e(me.bname(deck)) + '</a>' : (L.staff ? '<span class="small bknod">Slides: not made yet</span>' : '')) +
            (L.staff && s ? '<button class="btn gold sm" data-assign="' + s.id + '">Assign to a class</button>' : '') + '</div>' +
            (to.length ? '<p class="bkto">Assigned to: ' + to.map(function (c) { return '<span class="chip2">' + e(c.label) + '</span>'; }).join(' ') + '</p>' : '') + '</div></article>';
        }).join('') + '</div>';
      }).join('');
      document.querySelectorAll('[data-assign]').forEach(function (bt) { bt.onclick = function () { assign(bt.dataset.assign, vLibrary); }; });
    };
    draw();
    var fs = document.getElementById('bkfam'), qs = document.getElementById('bkq');
    if (fs) fs.onchange = function () { fam = fs.value; draw(); };
    if (qs) qs.oninput = function () { q = qs.value.trim().toLowerCase(); draw(); };
    if (L.admin) {
      document.getElementById('bkdl').onchange = function () { var on = this.checked; me.api('library/settings', { method: 'PUT', body: { download: on } }).then(function () { L.download = on; me.toast(on ? 'Books can be downloaded now' : 'Books are read-only again'); }).catch(function () { me.toast('Could not save'); }); };
      document.getElementById('bkup').onchange = function () { upload([].slice.call(this.files), L).then(function () { vLibrary(); }); this.value = ''; };
    }
  }

  /* Assign one student's book to the teacher's groups and individual students (and, when the book has slides, make them the class's slides). */
  function assign(id, done) {
    var me = M(), e = me.esc, L = LIB, b = L.books.filter(function (x) { return x.id === id; })[0]; if (!b) return;
    if (!L.classes.length) { me.modal('<h2>Assign “' + e(b.title) + '”</h2><p class="sub">You have no classes yet. The administrator adds your groups and individual students in IF Admin.</p>'); return; }
    me.modal('<h2>Assign “' + e(b.title) + (b.cefr ? ' · ' + e(b.cefr) : '') + '”</h2><p class="sub">Tick the groups and individual students who use this book. They can read it in IF Online Classroom straight away.</p>' +
      '<div class="bkcls">' + L.classes.map(function (c) { return '<label><input type="checkbox" value="' + e(c.id) + '"' + (c.library.indexOf(id) >= 0 ? ' checked' : '') + '> <span>' + e(c.label) + '</span>' + (c.library.length ? '<small>' + c.library.length + ' book' + (c.library.length === 1 ? '' : 's') + '</small>' : '') + '</label>'; }).join('') + '</div>' +
      (b.deck ? '<label class="bkdeck"><input type="checkbox" id="bkdk" checked> Also use the slides “' + e(me.bname(b.deck)) + '” for these classes</label>' : '<p class="small" style="margin-top:10px">This book has no slides yet; the class keeps its present slides.</p>') +
      '<div class="row" style="gap:8px;margin-top:16px"><button class="btn" id="bksave">Save</button><button class="btn ghost" id="bkcancel">Cancel</button></div>');
    document.getElementById('bkcancel').onclick = me.closeModal;
    document.getElementById('bksave').onclick = async function () {
      var bt = this; bt.disabled = true; var boxes = [].slice.call(document.querySelectorAll('.bkcls input')), deck = b.deck && document.getElementById('bkdk').checked ? b.deck : '', n = 0;
      try {
        for (var i = 0; i < boxes.length; i++) {
          var c = L.classes.filter(function (x) { return x.id === boxes[i].value; })[0], had = c.library.indexOf(id) >= 0, want = boxes[i].checked;
          if (had === want && !(want && deck && c.deckBook !== deck)) continue;
          var books = c.library.filter(function (x) { return x !== id; }); if (want) books.push(id);
          var r = await me.api('library/assign', { method: 'POST', body: { class: c.id, books: books, deck: want ? deck : '' } });
          c.library = r.library; c.deckBook = r.deckBook; n++;
        }
        me.closeModal(); me.toast(n ? 'Saved: the classes see their books now' : 'Nothing changed'); if (done) done();
      } catch (err) { bt.disabled = false; me.toast('Could not save. Please try again.'); }
    };
  }

  /* Administrator: send the chosen PDF files in 4 MB pieces; a file finds its book by its file name. */
  async function upload(files, L) {
    var me = M(), box = document.getElementById('bkprog'), norm = function (s) { return String(s).toLowerCase().replace(/\.pdf$/, '').replace(/[^a-z0-9]+/g, ''); };
    var by = {}; L.books.forEach(function (b) { by[norm(b.file)] = b; });
    var ok = 0, skipped = [];
    for (var f = 0; f < files.length; f++) {
      var file = files[f], b = by[norm(file.name)];
      if (!b) { skipped.push(file.name); continue; }
      var n = Math.ceil(file.size / CS);
      try {
        for (var i = 0; i < n; i++) {
          box.textContent = 'Uploading ' + (f + 1) + ' of ' + files.length + ': ' + file.name + ' · ' + Math.round(i / n * 100) + '%';
          var tries = 0, res;
          do { res = await fetch('/api/school/library/up/' + b.id + '?part=' + i, { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/octet-stream' }, body: file.slice(i * CS, (i + 1) * CS) }).catch(function () { return null; }); } while ((!res || !res.ok) && ++tries < 3);
          if (!res || !res.ok) throw new Error('piece');
        }
        var fin = await fetch('/api/school/library/up/' + b.id + '?parts=' + n + '&size=' + file.size, { method: 'PUT', credentials: 'same-origin' });
        if (!fin.ok) throw new Error('index');
        ok++;
      } catch (err) { skipped.push(file.name + ' (upload failed)'); }
    }
    me.toast(ok + ' book' + (ok === 1 ? '' : 's') + ' uploaded' + (skipped.length ? ', ' + skipped.length + ' skipped' : ''));
    if (skipped.length) alertList(skipped);
  }
  function alertList(list) { var me = M(); setTimeout(function () { me.modal('<h2>Files not added</h2><p class="sub">These files did not match a book in the library, or their upload failed:</p><ul class="small">' + list.map(function (x) { return '<li>' + me.esc(x) + '</li>'; }).join('') + '</ul>'); }, 400); }

  /* ---------- the reader: pages are drawn from small ranges of the file; nothing is saved on the device ---------- */
  function script(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function rangeOf(id, a, b) { return fetch('/api/school/library/file/' + id + '?r=bytes=' + a + '-' + b, { credentials: 'same-origin' }).then(function (r) { if (r.status !== 206) throw new Error('range ' + r.status); return r.arrayBuffer(); }); }
  var READER = null;
  async function vRead(id) {
    var me = M(), e = me.esc; me.setNav('classroom');
    me.view.innerHTML = '<p style="margin-top:30px"><span class="spin"></span></p>';
    var L; try { L = await load(); } catch (err) { return me.go('#/'); }
    var b = L.books.filter(function (x) { return x.id === id; })[0];
    if (!b) { me.view.innerHTML = '<div class="empty" style="margin-top:30px">This book is not in your library. <a href="#/books">Back to the library</a></div>'; return; }
    if (!b.ready) { me.view.innerHTML = '<div class="empty" style="margin-top:30px">The PDF of this book is not in the library yet. <a href="#/books">Back to the library</a></div>'; return; }
    me.view.innerHTML = '<div class="bkread"><div class="bkrbar"><a class="btn ghost sm" href="#/books">← Library</a><b class="bkrt">' + e(b.title) + (b.cefr ? ' · ' + e(b.cefr) : '') + (b.ed === 't' ? ' · Teacher’s book' : '') + '</b>' +
      '<span class="bkrnav"><button class="btn ghost sm" id="bkzo" aria-label="Smaller">−</button><button class="btn ghost sm" id="bkzi" aria-label="Bigger">+</button><label class="small">Page <input id="bkpg" type="number" min="1" value="1" class="inp sm" style="width:74px"> / <span id="bkpn">…</span></label>' +
      (L.download ? '<button class="btn sm" id="bkdown">⬇ Download</button>' : '') + (b.deck ? '<a class="btn ghost sm" href="#/classroom/' + e(b.deck) + '">🖥 Slides</a>' : '') + '</span></div>' +
      '<div class="bkpages" id="bkpages"><p class="small" style="padding:30px"><span class="spin"></span> Opening the book…</p></div></div>';
    try {
      if (!window.pdfjsLib) await script(PDFJS + 'pdf.min.js');
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js';
      var tr = new window.pdfjsLib.PDFDataRangeTransport(b.size, new Uint8Array(0));
      tr.requestDataRange = function (begin, end) { var go = function (left) { rangeOf(id, begin, end - 1).then(function (buf) { tr.onDataRange(begin, new Uint8Array(buf)); }, function () { if (left) setTimeout(function () { go(left - 1); }, 800); }); }; go(3); };
      var task = window.pdfjsLib.getDocument({ range: tr, length: b.size, rangeChunkSize: 262144, disableAutoFetch: true, disableStream: true });
      var pdf = await task.promise, box = document.getElementById('bkpages'); if (!box) { task.destroy(); return; }
      if (READER) try { READER.destroy(); } catch (err) {}
      READER = task;
      var first = await pdf.getPage(1), vp = first.getViewport({ scale: 1 }), ratio = vp.height / vp.width, zoom = 1, live = {};
      document.getElementById('bkpn').textContent = pdf.numPages;
      box.innerHTML = ''; box.oncontextmenu = function (ev) { ev.preventDefault(); };
      for (var n = 1; n <= pdf.numPages; n++) { var d = document.createElement('div'); d.className = 'bkpage'; d.dataset.n = n; d.style.aspectRatio = '1 / ' + ratio; box.appendChild(d); }
      var width = function () { return Math.min(box.clientWidth - 4, 920) * zoom; };
      var size = function () { box.style.setProperty('--bkw', width() + 'px'); };
      var render = async function (d) {
        var n = +d.dataset.n; if (live[n]) return; live[n] = 1;
        try {
          var page = await pdf.getPage(n), w = width(), dpr = Math.min(window.devicePixelRatio || 1, 2), v = page.getViewport({ scale: w / page.getViewport({ scale: 1 }).width * dpr });
          var cv = document.createElement('canvas'); cv.width = Math.round(v.width); cv.height = Math.round(v.height);
          await page.render({ canvasContext: cv.getContext('2d'), viewport: v }).promise;
          if (live[n]) { d.innerHTML = ''; d.appendChild(cv); }
        } catch (err) { delete live[n]; }
      };
      var drop = function (d) { var n = +d.dataset.n; if (!live[n]) return; delete live[n]; d.innerHTML = ''; };
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (x) { if (x.isIntersecting) render(x.target); else if (Object.keys(live).length > 10) drop(x.target); });
        var top = [].slice.call(box.children).filter(function (d) { var r = d.getBoundingClientRect(); return r.bottom > 140; })[0];
        var pg = document.getElementById('bkpg'); if (top && pg && document.activeElement !== pg) pg.value = top.dataset.n;
      }, { rootMargin: '900px 0px' });
      size(); [].forEach.call(box.children, function (d) { io.observe(d); });
      var redo = function () { size(); Object.keys(live).forEach(function (n) { var d = box.children[n - 1]; delete live[n]; d.innerHTML = ''; io.unobserve(d); io.observe(d); }); };
      document.getElementById('bkzi').onclick = function () { zoom = Math.min(2, zoom + .2); redo(); };
      document.getElementById('bkzo').onclick = function () { zoom = Math.max(.6, zoom - .2); redo(); };
      document.getElementById('bkpg').onchange = function () { var n = Math.max(1, Math.min(pdf.numPages, +this.value || 1)); box.children[n - 1].scrollIntoView({ block: 'start' }); window.scrollBy(0, -130); };
      var dn = document.getElementById('bkdown');
      if (dn) dn.onclick = async function () {
        dn.disabled = true; var parts = [], step = 2 * 1024 * 1024;
        try { for (var a = 0; a < b.size; a += step) { dn.textContent = '⬇ ' + Math.round(a / b.size * 100) + '%'; parts.push(await rangeOf(id, a, Math.min(b.size, a + step) - 1)); }
          var url = URL.createObjectURL(new Blob(parts, { type: 'application/pdf' })), l = document.createElement('a'); l.href = url; l.download = 'IF Academy - ' + b.title + ' ' + b.level + (b.ed === 't' ? ' - Teacher Book' : ' - Student Book') + '.pdf'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
        } catch (err) { me.toast('The download stopped. Please try again.'); }
        dn.disabled = false; dn.textContent = '⬇ Download';
      };
    } catch (err) {
      var bx = document.getElementById('bkpages'); if (bx) bx.innerHTML = '<div class="empty">The book could not be opened. Check your connection and try again.</div>';
    }
  }

  window.IFBooks = { view: function (sub, id) { if (READER && sub !== 'read') { try { READER.destroy(); } catch (e) {} READER = null; } return sub === 'read' && id ? vRead(id) : vLibrary(); } };
})();
