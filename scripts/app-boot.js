/* IF App loader. scripts/app-split.mjs puts this text into the six app pages of the published site.
   It gets the app in two compressed packs instead of about 75 files. The packs are compressed by the build and unpacked here, so they
   stay small also through a server that does not compress (ru.intellectfirst.com). Every download has a time limit without data, is
   tried again, then tried as a plain file; after that the page says what is wrong and offers "Try again". It never waits for ever.
   A pack is text: parts that begin with a line "//@@ <number> <name>". The parts of all packs run in the order of their numbers. */
(function (PACKS) {
  var STALL = 15000, TRIES = 3, doc = document, box = doc.getElementById('ifboot'), line = box && box.querySelector('span'), btn = box && box.querySelector('button');
  var SITE = 'https://' + 'intellectfirst.com', RU = location.hostname === 'ru.intellectfirst.com';   // the relay rewrites links in plain files; packs are done here
  var lang = 'en'; try { lang = localStorage.getItem('if.lang') || lang; } catch (e) {}
  var T = { en: ['Loading…', 'Your connection is slow. Still loading…', 'No internet connection. Connect and try again.', 'IF App could not be loaded: the connection is too weak. Try again.', 'Try again'],
    ru: ['Загрузка…', 'Соединение медленное. Загрузка продолжается…', 'Нет подключения к интернету. Подключитесь и попробуйте ещё раз.', 'Не удалось загрузить IF App: слишком слабое соединение. Попробуйте ещё раз.', 'Попробовать ещё раз'],
    kk: ['Жүктелуде…', 'Байланыс баяу. Жүктеу жалғасуда…', 'Интернет байланысы жоқ. Қосылып, қайталап көріңіз.', 'IF App жүктелмеді: байланыс тым әлсіз. Қайталап көріңіз.', 'Қайталап көру'] }[lang] || null;
  if (!T) T = ['Loading…', 'Your connection is slow. Still loading…', 'No internet connection. Connect and try again.', 'IF App could not be loaded: the connection is too weak. Try again.', 'Try again'];

  function get(url, packed, fresh, onData) {
    var ac = window.AbortController ? new AbortController() : null, timer, stop, late = new Promise(function (ok, no) { stop = no; });
    var arm = function () { clearTimeout(timer); timer = setTimeout(function () { stop(new Error('slow')); if (ac) ac.abort(); }, STALL); };
    arm();
    var work = fetch(url, { credentials: 'same-origin', cache: fresh ? 'reload' : 'default', signal: ac ? ac.signal : undefined }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      if (!r.body || !r.body.getReader) return r.blob();
      var rd = r.body.getReader(), parts = [];
      return (function next() { return rd.read().then(function (x) { if (x.done) return new Blob(parts); arm(); parts.push(x.value); if (onData) onData(x.value.length); return next(); }); })();
    }).then(function (b) { return packed ? new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).text() : new Response(b).text(); });
    work.catch(function () {});
    return Promise.race([work, late]).then(function (t) { clearTimeout(timer); return RU ? t.split(SITE).join(location.origin) : t; }, function (e) { clearTimeout(timer); throw e; });
  }
  /** The text of a pack "name.hash": from its compressed, never-changing copy, or as the last try from the plain copy /app/content/name.txt. */
  function text(ref, onData, check) {
    var canUnpack = !!window.DecompressionStream, n = 0, plain = '/app/content/' + ref.replace(/\.\w+$/, '') + '.txt';
    return (function again() {
      n++; var bin = canUnpack && n < TRIES;
      return get(bin ? '/app/_v/' + ref + '.bin' : plain + (n > 1 && !canUnpack ? '?t=' + n : ''), bin, n > 1, onData)
        .then(function (t) { if (check && t.slice(0, 5) !== '//@@ ') throw new Error('not a pack'); return t; })
        .catch(function (e) { if (n >= TRIES) throw e; return new Promise(function (ok) { setTimeout(ok, n * 1000); }).then(again); });
    })();
  }
  function runAll(texts) {
    var parts = []; texts.forEach(function (t) { t.split(/^(?=\/\/@@ \d+ )/m).forEach(function (p) { var m = p.match(/^\/\/@@ (\d+) (\S+)\n/); if (m) parts.push([+m[1], m[2], p.slice(m[0].length)]); }); });
    parts.sort(function (a, b) { return a[0] - b[0]; });
    // the page is already read: what the parts leave for DOMContentLoaded is done when all of them have run, as on an ordinary page
    var ready = [], add = doc.addEventListener;
    doc.addEventListener = function (type, f) { if (type === 'DOMContentLoaded') ready.push(f); else return add.apply(doc, arguments); };
    parts.forEach(function (p) { var css = /\.css$/.test(p[1]), el = doc.createElement(css ? 'style' : 'script'); el.textContent = p[2] + (css ? '' : '\n//# sourceURL=/' + p[1]); doc.head.appendChild(el); if (!css) el.remove(); });
    delete doc.addEventListener;
    ready.forEach(function (f) { try { f.call(doc, new Event('DOMContentLoaded')); } catch (e) { setTimeout(function () { throw e; }); } });
  }
  window.IFLoad = {
    text: function (ref) { return text(ref); },
    run: function (ref) { return text(ref, null, true).then(function (t) { runAll([t]); }); },
    /** For the offline copy: the service worker keeps the file, nothing is unpacked. */
    keep: function (ref) { return fetch('/app/_v/' + ref + '.bin', { priority: 'low' }).then(function (r) { return r.blob(); }); }
  };

  var busy = false, done = {};
  function start() {
    if (busy) return; busy = true;
    var had = 0, all = PACKS.reduce(function (n, p) { return n + p[1]; }, 0), slow = false, say = function () { if (line) line.textContent = (slow ? T[1] : T[0]) + (had && window.DecompressionStream ? ' ' + Math.min(99, Math.round(had / all * 100)) + '%' : ''); };
    var timer = setTimeout(function () { slow = true; say(); }, 8000), offer = setTimeout(function () { if (btn && busy) { btn.onclick = function () { location.reload(); }; btn.hidden = false; } }, 20000);
    say(); if (btn) { btn.hidden = true; btn.textContent = T[4]; btn.onclick = start; }
    Promise.all(PACKS.map(function (p) {
      return done[p[0]] ? done[p[0]] : text(p[0], function (n) { had += n; say(); }, true).then(function (t) { done[p[0]] = t; return t; });
    })).then(function (texts) {
      clearTimeout(timer); clearTimeout(offer);
      var go = function () { runAll(texts); done = {}; if (window.IFLate) window.IFLate();
        setTimeout(function () { if (box && box.isConnected) { say = function () {}; line.textContent = T[3]; btn.hidden = false; btn.onclick = function () { location.reload(); }; } }, 6000); };   // the app did not draw anything
      if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', go); else go();
    }, function () {
      clearTimeout(timer); clearTimeout(offer); busy = false;
      if (line) { line.textContent = navigator.onLine === false ? T[2] : T[3]; line.setAttribute('role', 'alert'); }
      if (btn) { btn.onclick = start; btn.hidden = false; btn.focus(); }
    });
  }
  window.addEventListener('online', function () { if (btn && !btn.hidden && box.isConnected) start(); });
  start();
})
