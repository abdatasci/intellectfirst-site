/* Test centres: when a student finishes a test, the result is saved straight to their profile and the teachers'
   results page. No code to copy and send. Loaded into every test centre page after it opens. */
(function () {
  'use strict';
  if (window.__ifAutosave) return; window.__ifAutosave = true;
  var sent = {};
  function css() {
    if (document.getElementById('ifas-css')) return;
    var s = document.createElement('style'); s.id = 'ifas-css';
    s.textContent = '.ifas{margin:14px 0;padding:14px 16px;border-radius:12px;font:15px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;border:1px solid #cfe3d6;background:#eef7f1;color:#1d4d33}' +
      '.ifas.wait{background:#f4f1ea;border-color:#e4dccd;color:#3b4354}.ifas.no{background:#fbf3df;border-color:#ecd9a8;color:#5c4511}.ifas b{display:block;font-size:16px;margin-bottom:2px}.ifas a{color:inherit;font-weight:700}' +
      '.ifr.ifas-done{display:none}#ifas-toast{position:fixed;left:12px;right:12px;bottom:max(16px,env(safe-area-inset-bottom));z-index:2147482000;max-width:560px;margin:0 auto;padding:14px 16px;border-radius:14px;background:#14532d;color:#fff;font:600 15px/1.4 system-ui,-apple-system,sans-serif;box-shadow:0 12px 30px -10px rgba(0,0,0,.5);display:none}';
    document.head.appendChild(s);
  }
  function note(container, cls, html) {
    css();
    var n = container.querySelector('.ifas'); if (!n) { n = document.createElement('div'); container.insertBefore(n, container.firstChild); }
    n.className = 'ifas ' + cls; n.innerHTML = html; return n;
  }
  function toast(msg) {
    css(); var t = document.getElementById('ifas-toast'); if (!t) { t = document.createElement('div'); t.id = 'ifas-toast'; document.body.appendChild(t); }
    t.textContent = msg; t.style.display = 'block'; clearTimeout(t._h); t._h = setTimeout(function () { t.style.display = 'none'; }, 12000);
    t.onclick = function () { t.style.display = 'none'; };
  }
  function save(container, p) {
    if (!p || !p.s) return;
    var key = (p.id || '') + '|' + JSON.stringify(p.s);
    if (sent[key]) return; sent[key] = 1;
    note(container, 'wait', '<b>Saving your result\u2026</b>');
    var go = function () {
      return fetch('/api/tests/legacy', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ p: p }) });
    };
    var ready = window.NFIdentity && NFIdentity.getUser ? NFIdentity.getUser().catch(function () {}) : Promise.resolve();
    ready.then(go).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, status: r.status, d: d }; }); }).then(function (x) {
      if (x.ok) {
        var d = x.d;
        note(container, '', '<b>\u2713 ' + (d.matched ? 'Saved to your profile and your teacher\u2019s results' : 'Sent to your teacher\u2019s results') + '</b>' + (d.matched || !d.anon ? '' : 'Check that your full name is written at the top of the test, so it is added to your profile. ') + 'Score ' + d.score + ' / ' + d.max +
          (d.aiSpeak ? '. Your speaking was marked by AI' + (d.aiMarked ? ', and your writing too.' : '.') + (d.comment ? ' ' + d.comment : '') : d.aiMarked ? '. Your writing was marked by AI.' : d.pending ? '. Your teacher will mark the ' + (d.spOut ? 'speaking' : 'writing') + '.' : '.') + ' No need to send anything.');
        var box = container.querySelector('.ifr'); if (box) box.classList.add('ifas-done');
        toast('\u2713 Sent to your teacher. Score ' + d.score + ' / ' + d.max + (d.pending ? ' (speaking or writing still to be marked)' : '') + '. It is in your account and the bot\u2019s \u201cMy results\u201d.');
      } else if (x.status === 401) {
        delete sent[key];
        note(container, 'no', '<b>Sign in to save this result automatically</b><a href="/me/#/login" target="_blank" rel="noopener">Sign in</a> with your IF Academy account, then press the button again. Or send the message below to your teacher.');
      } else {
        delete sent[key];
        note(container, 'no', '<b>Could not save automatically</b>Send the message below to your teacher instead.');
      }
    }).catch(function () { delete sent[key]; note(container, 'no', '<b>No internet?</b> Send the message below to your teacher, or try again.'); });
  }
  // answers typed while the voice service was down (speakai.js keeps them) go with the test for the teacher to mark
  function fill(p) { if (p && !p.sp && Array.isArray(window.__ifSpTyped)) p.sp = window.__ifSpTyped; return p; }
  function examiner() {
    if (window.IFExaminer) return Promise.resolve(window.IFExaminer);
    return new Promise(function (ok) { var x = document.createElement('script'); x.src = '/tests/examiner.js?v=9'; x.onload = function () { ok(window.IFExaminer || null); }; x.onerror = function () { ok(null); }; document.head.appendChild(x); });
  }
  function hook() {
    if (!window.IFR || window.IFR.__as) return !!window.IFR;
    var orig = window.IFR.box;
    window.IFR.box = function (container, p) {
      var r = orig.apply(this, arguments);
      try { go2(container, fill(p)); } catch (e) {}
      return r;
    };
    window.IFR.__as = true;
    return true;
  }
  // for test pages without the result box: IFAutosave.run(container, p)
  function go2(container, p) {
    var sp = p && Array.isArray(p.s) && p.s.some(function (x) { return x && /speak/i.test(x[0]) && x[1] == null && x[2] > 0; });
    if (sp && !p.sp && !p.__spk) {
      p.__spk = 1;
      examiner().then(function (E) { return E ? E.run(document.body, { lv: p.lv, title: [p.t, p.c].filter(Boolean).join(' ') }) : null; })
        .then(function (ans) { if (ans) p.sp = ans; delete p.__spk; save(container, p); })
        .catch(function () { delete p.__spk; save(container, p); });
    } else save(container, p);
  }
  window.IFAutosave = { save: save, run: function (container, p) { go2(container, fill(p)); } };
  if (!hook()) { var n = 0, t = setInterval(function () { if (hook() || ++n > 100) clearInterval(t); }, 200); }
})();
