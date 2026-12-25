/* IF IELTS EDGE Tip Bank: search, skill filters (?skill=reading) and links to one tip (#R-03). Nothing is saved. */
(function () {
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var q = document.getElementById('q'), count = document.getElementById('count'), tools = document.querySelector('.tools');
  var buttons = $$('.tools button'), tips = $$('.tip'), sections = $$('.skillsec'), skill = 'all';
  var norm = function (s) { return s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim(); };
  var texts = tips.map(function (t) { return norm(t.textContent); });

  function show() {
    var v = norm(q.value), n = 0;
    tips.forEach(function (t, i) {
      var ok = (skill === 'all' || t.dataset.skill === skill) && (!v || texts[i].indexOf(v) >= 0);
      t.classList.toggle('hidden', !ok); if (ok) n++;
    });
    sections.forEach(function (s) { s.classList.toggle('hidden', !s.querySelector('.tip:not(.hidden)')); });
    count.textContent = n ? n + ' of ' + tips.length + ' tips shown' : 'No tips match. Try another word or choose All.';
  }
  function setSkill(k) {
    skill = buttons.some(function (b) { return b.dataset.f === k; }) ? k : 'all';
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.f === skill)); });
    show();
  }
  function openTip() {
    var id = ''; try { id = decodeURIComponent(location.hash.slice(1)).toUpperCase(); } catch (e) {}
    $$('.tip.target').forEach(function (t) { t.classList.remove('target'); });
    var t = tips.filter(function (x) { return x.id === id; })[0]; if (!t) return;
    if (t.classList.contains('hidden')) { q.value = ''; setSkill('all'); }
    document.documentElement.style.setProperty('--tools', tools.offsetHeight + 12 + 'px');
    t.classList.add('target'); t.focus({ preventScroll: true }); t.scrollIntoView();
  }
  q.addEventListener('input', show);
  buttons.forEach(function (b) { b.addEventListener('click', function () {
    setSkill(b.dataset.f);
    try { history.replaceState(history.state, '', location.pathname + (skill === 'all' ? '' : '?skill=' + skill)); } catch (e) {}
    $$('.tip.target').forEach(function (t) { t.classList.remove('target'); });
  }); });
  window.addEventListener('hashchange', openTip);
  setSkill(new URLSearchParams(location.search).get('skill') || 'all');
  openTip();
})();
