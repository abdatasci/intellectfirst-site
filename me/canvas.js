/* Interactive lessons in the online classroom: one lesson step as tasks that every student does on their own screen.
   The room (app.js, room-ui.js) keeps the call, chat and slides; this file only fills the lesson area.
   Rules and answers are on the server (netlify/lib/canvas.mjs): this page gets the open step without its answers.
     IFCanvas.mount({ root, teach, home: open with the homework, call(body) → view, media(file) → address, moved(rev), nudge(), live(), slides(), toast })
   Every tile can be used in three ways: drag it, tap it and then tap its place, or Tab and Enter on a keyboard. */
(function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const svg = d => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const I = { ok: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), no: svg('<path d="M7 7l10 10M17 7L7 17"/>'), back: svg('<path d="M15 5l-7 7 7 7"/>'), next: svg('<path d="M9 5l7 7-7 7"/>'), up: svg('<path d="M6 15l6-6 6 6"/>'), down: svg('<path d="M6 9l6 6 6-6"/>'), clock: svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>'), eye: svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'), reset: svg('<path d="M4 11a8 8 0 1 1 2.3 5.7M4 4v7h7"/>'), people: svg('<circle cx="9" cy="8.5" r="3.5"/><path d="M2.8 19.5c.5-3.6 3-5.5 6.2-5.5s5.7 1.9 6.2 5.5M16 5.3a3.5 3.5 0 0 1 0 6.4M18 14.6c1.9.8 3 2.5 3.3 4.9"/>'), x: svg('<path d="M6 6l12 12M18 6L6 18"/>'), book: svg('<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5V20"/>'), home: svg('<path d="M4 11l8-7 8 7M6 9.5V20h12V9.5"/>'), list: svg('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'), ear: svg('<path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14a2 2 0 0 1 2-2h1v7H6a2 2 0 0 1-2-2zM20 14a2 2 0 0 0-2-2h-1v7h1a2 2 0 0 0 2-2z"/>'), talk: svg('<path d="M4 5.5h16v10.5H11l-4.5 3.8V16H4z"/>'), solo: svg('<circle cx="12" cy="8" r="3.8"/><path d="M5 20c.6-4 3.4-6 7-6s6.4 2 7 6"/>'), minus: svg('<path d="M6 12h12"/>'), plus: svg('<path d="M12 6v12M6 12h12"/>'), fit: svg('<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'), lock: svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>') };
  const PLAY = svg('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'), PAUSE = svg('<path d="M9 6v12M15 6v12" stroke-width="3.5"/>');
  const WITH = { teacher: 'With your teacher', solo: 'On your own', pairs: 'In pairs', groups: 'In groups', class: 'Whole class' }, TALKY = { cover: 1, talk: 1, roles: 1 }, MARKED = { match: 1, gap: 1, order: 1, sort: 1, choice: 1 };
  const VER = '11';   // the player's version: the same number as PLAYER in netlify/lib/canvas.mjs and CVER in me/app.js (tests/qa/lesson-canvas/rules.mjs checks it)
  const store = { get(k) { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } }, set(k, v) { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

  function mount(o) {
    const root = o.root, teach = o.teach; let V = null, L = {}, T = teach, tryIt = '', boardT = 0, tryN = 0, sel = null, seq = 0, dead = false, skew = 0, drawer = '', tickT = 0, pollT = 0, busy = false, again = false, lost = false, sig = '', drag = null, checking = false, nudgeT = 0, typed = 0;
    root.innerHTML = '<div class="cv-in"><div class="cv-top"><div class="cv-prog" role="img"></div><div class="cv-zm" role="group" aria-label="Size, only on your screen"><button type="button" data-z="-" aria-label="Smaller">' + I.minus + '</button><button type="button" data-z="0" title="Fit the whole task" aria-label="Fit the whole task. Now 100%"><b>100%</b>' + I.fit + '</button><button type="button" data-z="+" aria-label="Larger">' + I.plus + '</button></div></div><div class="cv-mid"><div class="cv-vid" hidden></div><div class="cv-body" tabindex="-1"><div class="cv-sheet"></div></div></div><div class="cv-pod" role="region" aria-label="Podcast" hidden></div><div class="cv-bar"></div></div><div class="cv-say" role="status" aria-live="polite"></div>';
    const inn = root.querySelector('.cv-in'), body = root.querySelector('.cv-body'), sheet = root.querySelector('.cv-sheet'), bar = root.querySelector('.cv-bar'), prog = root.querySelector('.cv-prog'), sayEl = root.querySelector('.cv-say');
    const say = t => { sayEl.textContent = ''; setTimeout(() => { sayEl.textContent = t; }, 30); };
    const mediaOf = f => o.media(f, HW && HW.l);
    let sureOf = '', sureT = 0; const armed = (b, t) => { b.classList.add('sure'); (b.querySelector('span') || b).textContent = t; };
    let HW = null, homeList = false;   // a homework task: { l: lesson, s: step }. The student opens it alone, also after the lesson
    root.classList.toggle('teach', !!teach);

    /* ---------- the server ---------- */
    async function load(req) {
      if (dead) return; if (busy && !req) { again = true; return; } busy = !req || busy;
      const mine = HW; try { const v = await o.call(req || (mine ? { op: 'look', hw: mine.l, step: mine.s } : null)); lost = false; if (!dead && mine === HW && fresher(v)) apply(v); return v; }
      catch (e) { if (e.status && e.status < 500 && req) throw e; lost = true; netUi(); if (req) throw e; }
      finally { if (!req) { busy = false; if (again) { again = false; load(); } } }
    }
    /* Answers go out by themselves. What could not be sent stays in this browser and is sent when the internet is back. */
    /* here() = the task on the screen: a late answer about the task before says nothing about what was just placed in this one. */
    const here = () => V && V.open ? pkey(V.step.id, V.ep) : ''; const pkey = (s, ep) => 'ifc:cv:' + V.lesson.id + ':' + s + ':' + ep, pend = {}; let saveT = 0, sending = false;
    function changed() { if (teach) { remark(); keepOwn(); return; } const k = pkey(V.step.id, V.ep); pend[k] = { op: 'save', step: V.step.id, ep: V.ep, seq: ++seq, a: L.a, hw: HW ? HW.l : undefined }; store.set(k, pend[k]); remark(); L.dirty = true; clearTimeout(saveT); saveT = setTimeout(flush, 500); netUi(); }
    /** A mark belongs to the answer that got it: change the answer, and only that mark goes. */
    function remark() { if (!L.m) return; const a = L.a || {}, m = {}; for (const id in L.m) if (flat(a[id]) === flat((L.at || {})[id])) m[id] = L.m[id]; L.m = Object.keys(m).length ? m : null; }
    const marks = m => { L.m = m && Object.keys(m).length ? m : null; L.at = JSON.parse(JSON.stringify(L.a || {})); };
    async function flush() {
      clearTimeout(saveT); if (sending || dead) return; sending = true;
      try {
        for (const k of Object.keys(pend)) {
          const p = pend[k], mine = HW; let v; try { v = await o.call(p); } catch (e) { if (e.status && e.status < 500 && e.status !== 401 && e.status !== 408 && e.status !== 429) { delete pend[k]; store.set(k, null); continue; } lost = true; saveT = setTimeout(flush, 3000); break; }
          lost = false; if (pend[k] === p) { delete pend[k]; store.set(k, null); if (k === here()) L.dirty = false; } if (!dead && mine === HW && (p.hw ? HW && HW.l === p.hw && HW.s === p.step : !HW) && fresher(v)) apply(v); tell();
        }
      } finally { sending = false; if (Object.keys(pend).length && !lost && !dead) { clearTimeout(saveT); saveT = setTimeout(flush, 200); } netUi(); }   // something was changed while the last answer was on its way
    }
    /* ---------- the teacher's own copy of a task ----------
       The teacher can do every task too: on a practice copy in this browser, which counts for nobody. "Show my student" sends the
       words on it (never marks) to the students as an example to look at. Their own answers, tries and marks stay as they are.
       T = this screen only looks (the answers are open, or it is a question of opinion that the students answer). */
    const OPINION = s => s.type === 'poll' || s.type === 'rank' || s.type === 'sort' && !!s.open, tkey = v => 'ifc:cvt:' + v.lesson.id + ':' + v.step.id + ':' + v.ep;
    const setT = () => { const s = V && V.open && V.step; T = !!teach && !(s && !V.shown && !V.gapShown && (MARKED[s.type] && !s.open || OPINION(s) && tryIt === tkey(V))); root.classList.toggle('own', !!teach && !T); };
    function keepOwn() { store.set(tkey(V), L.a == null ? null : L.a); if (!V.board) return; const at = tkey(V); clearTimeout(boardT); boardT = setTimeout(() => { if (!dead && V.open && tkey(V) === at && V.board) showOwn(true); }, 250); }
    const showOwn = on => boss({ op: 'board', on, step: V.step.id, a: L.a });
    async function own(what) {
      if (what === 'try') { tryIt = tryIt === tkey(V) ? '' : tkey(V); sel = null; if (!tryIt && V.board) showOwn(false); return redraw(); }
      if (what === 'clear') { L = {}; sel = null; pg = 0; keepOwn(); redraw(); return say('Your copy is empty again.'); }
      if (what === 'show') { if (V.step.type === 'rank' && !Array.isArray(L.a)) L.a = V.step.items.map(x => x.id); clearTimeout(boardT); const on = !V.board; if (await showOwn(on)) say(on ? 'Shown as an example.' : 'Only you can see your copy now.'); return; }
      const n = ++tryN, at = tkey(V), a = JSON.parse(JSON.stringify(A())); let v; try { v = await o.call({ op: 'try', step: V.step.id, a }); } catch (e) { return o.toast && o.toast('Not checked. Please try again.'); }
      if (dead || n !== tryN || !v || !v.tried || !V.open || tkey(V) !== at) return; L.m = v.tried; L.at = a; remark(); redraw(); const g = Object.values(v.tried).filter(Boolean).length; say(g + ' of ' + count(V.step) + ' right.');
    }
    /** The line above the task on the teacher's screen: who works on what, and what the teacher can do here. */
    function ownBar(s) {
      if (!teach || !(MARKED[s.type] || OPINION(s))) return ''; const kid = V.single ? (V.people[0] || {}).n || 'Your student' : 'The students', b = (k, t, more) => '<button type="button" class="cv-b soft" data-own="' + k + '"' + (more || '') + '>' + t + '</button>', wrap = (t, r) => '<div class="cv-own-bar' + (V.board && !T ? ' shown' : '') + '" role="group" aria-label="Your copy of the task"><p>' + t + '</p>' + (r ? '<div>' + r + '</div>' : '') + '</div>';
      if (V.shown || V.gapShown) return wrap('<b>' + (MARKED[s.type] && !s.open ? V.step.lines && V.shown < s.left.length ? V.shown + ' of ' + s.left.length + ' arrows are shown.' : s.type === 'gap' && !V.shown ? V.gapShown + ' of ' + count(s) + ' words are shown.' : 'The answers are open for everyone.' : 'The result is open for everyone.') + '</b> Reset closes the task and clears it for everyone.');
      if (T) return wrap('<b>' + esc(kid) + (V.single ? ' answers this.' : ' answer this.') + '</b> ' + (V.single ? 'The answer shows here on your screen.' : 'You can show the result later.'), b('try', 'Try it myself'));
      const n = MARKED[s.type] ? Object.keys(A()).length : 0, P = pagesOf(s), good = L.m ? Object.values(L.m).filter(Boolean).length : -1;
      return wrap(I.solo + '<span><b>' + (V.board ? esc(kid) + (V.single ? ' sees' : ' see') + ' your copy.' : 'Your copy: try it here.') + '</b> ' + (V.board ? 'It is an example to look at. ' : 'Only you can see it. ') + esc(kid) + (V.single ? ' answers' : ' answer') + ' on ' + (V.single ? 'another screen.' : 'their own screens.') + (good >= 0 ? ' <strong>' + good + ' of ' + count(s) + ' right.</strong>' : '') + '</span>',
        (pg < P.length - 1 ? '<button type="button" class="cv-b soft" data-b="pgn">Next ' + (NAME[s.type] || '').toLowerCase() + '</button>' : '') + (MARKED[s.type] && !s.open ? b('check', 'Check mine', n ? '' : ' disabled') : b('try', 'Back to ' + (V.single ? 'the student' : 'the students'))) + (MARKED[s.type] ? b('clear', 'Clear mine', n ? '' : ' disabled') : '') + b('show', V.board ? 'Stop showing' : V.single ? 'Show my student' : 'Show the class', ' aria-pressed="' + !!V.board + '"'));
    }
    /** The teacher's example on a student's screen: only to look at. */
    function boardHtml(s) {
      const c = V.board && V.board.cells; if (teach || !c || V.answers) return ''; const by = Object.fromEntries(c.map(x => [x.id, x.t])), li = (l, t) => '<li><span>' + esc(l) + '</span>' + (t ? '<b>' + esc(t) + '</b>' : '') + '</li>'; let h = '';
      if (s.type === 'gap') h = s.items.filter(it => slotsOf(s, it).some(id => by[id])).map(it => '<li><span>' + esc(it.t).replace(/\{(\d+)\}/g, (_, g) => by[it.id + '.' + g] ? '<b>' + esc(by[it.id + '.' + g]) + '</b>' : '____') + '</span></li>').join('');
      else if (s.type === 'rank' || s.type === 'poll') h = c.map((x, i) => li((s.type === 'rank' ? i + 1 + '. ' : '') + x.t)).join('');
      else if (s.type === 'order') h = c.map(x => li('', x.t)).join(''); else h = [...(s.left || s.items)].filter(x => by[x.id]).map(x => li(x.t, by[x.id])).join('');
      return '<aside class="cv-board" aria-label="Your teacher’s example"><p><b>Your teacher’s example</b> Only to look at. Your own answers are below.</p>' + (h ? '<ul>' + h + '</ul>' : '<p class="cv-none">Your teacher is starting. Watch here.</p>') + '</aside>';
    }
    function tell() { clearTimeout(nudgeT); nudgeT = setTimeout(() => o.nudge && o.nudge(), 250); }   // "something changed" for the teacher's page: no names and no answers in it
    async function send(op, more) {
      clearTimeout(saveT); const k = pkey(V.step.id, V.ep), m = Object.assign({ op, step: V.step.id, ep: V.ep, seq: ++seq, a: L.a, hw: HW ? HW.l : undefined }, more), mine = HW;
      if (checking) return; checking = true; paintBar();
      try { while (sending) await new Promise(r => setTimeout(r, 40)); delete pend[k]; const v = await o.call(m); store.set(k, null); lost = false; if (mine !== HW) return; const cur = k === here(); if (cur) L.dirty = false; apply(v, cur); tell(); return v; }
      catch (e) { if (!e.status || e.status >= 500) { pend[k] = Object.assign(m, { op: 'save' }); store.set(k, pend[k]); lost = true; saveT = setTimeout(flush, 3000); say('No internet. Your answers are safe on this device.'); } else o.toast && o.toast('That did not work. Please try again.'); }
      finally { checking = false; paintBar(); netUi(); }
    }
    async function boss(req) { try { const v = await load(req); if (v && o.moved) o.moved(v.rev); return v; } catch (e) { o.toast && o.toast('Not done: no connection. Please try again.'); } }

    /** An answer from the server that was overtaken by a newer one is not shown. */
    const fresher = v => !V || !V.open || !v.open || v.rev > V.rev || v.rev === V.rev && (teach ? v.now >= V.now : v.ep !== V.ep || v.step.id !== V.step.id || v.mine.seq >= V.mine.seq);

    /* ---------- a new view from the server ---------- */
    function apply(v, mine) {
      const was = V, sameStep = was && was.open && v.open && was.step.id === v.step.id && was.ep === v.ep && was.lesson.id === v.lesson.id;
      V = v; skew = (v.now || Date.now()) - Date.now();
      if (teach && v.open && !sameStep) { clearTimeout(boardT); tryN++; L = { a: store.get(tkey(v)) || undefined }; sel = null; } setT();
      if (!v.open) { player(null); sig = ''; prog.innerHTML = ''; bar.innerHTML = ''; sheet.innerHTML = '<div class="cv-wait"><b>The interactive lesson has not started yet</b><p>It opens here when your teacher starts it.</p></div>'; return; }
      if (!teach) {
        const m = v.mine;
        if (!sameStep) { const p = store.get(pkey(v.step.id, v.ep)); L = { a: m.a }; marks(m.m); seq = m.seq; sel = null; if (p && p.seq > m.seq && !v.answers) { L.a = p.a; remark(); seq = p.seq; pend[pkey(v.step.id, v.ep)] = p; clearTimeout(saveT); saveT = setTimeout(flush, 200); } }
        else { seq = Math.max(seq, m.seq); if (!L.dirty || v.answers || mine) { if (flat(m.a) !== flat(L.a) && !L.dirty || v.answers) L.a = m.a; marks(m.m); } }
        if (v.said === 'reset' && was) say('Your teacher has cleared this task. You can start it again.');
      }
      const s2 = sigOf(v);
      if (s2 !== sig && drag && drag.on && sameStep) later = true; else if (s2 !== sig) { if (drag) done(); const newStep = !sameStep; if (newStep) pg = Math.max(0, pagesOf(v.step).findIndex(q => q.some(id => A()[id] === undefined))); sig = s2; paint(newStep); if (newStep && was) { scr().scrollTop = scr().scrollLeft = 0; say('Now: ' + v.step.title); } else if (!teach && v.answers && !(was || {}).answers) say('The answers are open.'); else if (!teach && v.arrows && Object.keys(v.arrows).length > Object.keys((was || {}).arrows || {}).length) { const l = v.step.left[Object.keys(v.arrows).length - 1], g = v.arrows[l.id]; say(l.t + ': ' + (v.step.right.find(q => g.includes(q.id)) || {}).t); } else if (!teach && v.board && !(was || {}).board) say('Your teacher is showing an example.'); }
      player(v); paintBar(); if (teach && V.open && !was && !drawer && root.clientWidth >= 1000 && store.get('ifc:cv:guide') !== 0) openDrawer('key', true); else if (teach && drawer) paintDrawer(!sameStep && drawer === 'key'); tick(); netUi();
    }
    /** Everything that the step shows. The step is drawn again only when this has changed, so nothing moves under a finger. */
    const sigOf = v => teach ? JSON.stringify([T, v.board ? 1 : 0, flat(L.a), flat(L.m), v.step.id, v.ep, v.shown, v.gapShown, v.results, v.quote, v.wait, v.single, v.card, v.before, v.single && v.people.map(p => [p.n, p.text, v.step.open && p.cells]), v.rev && v.lesson.id, v.step.type === 'study' && v.steps.map(x => x.hw), v.long, v.step.id && v.quote ? (v.people.find(p => p.uid === v.quote) || {}).text : '']) : JSON.stringify([v.step.id, v.ep, v.board, v.arrows, v.gapHints, v.answers ? 1 : 0, v.backs, v.results, v.role, v.quote, v.model, v.wait, v.single, v.before, v.step.say, v.step.type === 'study' && v.home, flat(L.a), flat(L.m), [v.mine.tries, v.mine.done]]);
    const flat = a => JSON.stringify(a && typeof a === 'object' && !Array.isArray(a) ? Object.entries(a).sort((x, y) => x[0] < y[0] ? -1 : 1) : a);   // the server may send the same answers in another order
    let later = false;   // something changed while a tile was being dragged: drawn when it is dropped

    /* ---------- drawing a step ---------- */
    /* A long task is shown in small sets, one at a time (the sets come from the server; sentences and questions are cut here).
       The answers stay one list for the whole step, so nothing changes for saving, checking and the teacher's panel. */
    let pg = 0;
    const cut = (l, max) => { const n = Math.ceil(l.length / max), out = []; for (let i = 0, at = 0; i < n; i++) { const size = Math.ceil((l.length - at) / (n - i)); out.push(l.slice(at, at + size)); at += size; } return out; };
    /** Four sentences at a time; one is never left alone at the end (the same rule as on the server). */
    const fours = l => l.length % 4 === 1 ? cut(l, 4) : l.reduce((o, x, i) => { if (i % 4) o[o.length - 1].push(x); else o.push([x]); return o; }, []);
    const slotsOf = (s, it) => s.type === 'gap' ? [...it.t.matchAll(/\{(\d+)\}/g)].map(m => it.id + '.' + m[1]) : [it.id];
    /** The answer places of every set: [[ids], [ids]]. */
    const pagesOf = s => { if (T || !MARKED[s.type] || s.type === 'sort') return []; if (s.type === 'match') return s.sets ? s.sets.map(q => q.left) : [s.left.map(x => x.id)]; return (s.sets ? s.sets.map(q => q.items.map(i => s.items.find(x => x.id === i))) : s.type === 'gap' ? fours(s.items) : cut(s.items, 1)).map(l => l.flatMap(it => slotsOf(s, it))); };
    /** The step with only the set that is open now. */
    function part(s, n) {
      const P = pagesOf(s); if (P.length < 2) return s; const ids = P[n], q = s.sets && s.sets[n];
      if (s.type === 'match') return { ...s, left: s.left.filter(x => ids.includes(x.id)), right: s.right.filter(x => !q || q.tiles.includes(x.id)) };
      return { ...s, items: s.items.filter(it => slotsOf(s, it).some(id => ids.includes(id))), bank: q ? q.bank : s.bank, from: s.items.findIndex(it => slotsOf(s, it).includes(ids[0])) };
    }
    const toPage = (n, focus) => { const k = pagesOf(V.step).length; pg = Math.max(0, Math.min(k - 1, n)); sel = null; redraw(); scr().scrollTop = 0; say('Part ' + (pg + 1) + ' of ' + k); if (focus) { const e = body.querySelector('.cv-main button:not([disabled]):not([data-pg]),.cv-main input'); if (e) e.focus({ preventScroll: true }); } };
    const NAME = { match: 'Set', gap: 'Part', order: 'Sentence', choice: 'Question' };
    function dots(s) { const P = pagesOf(s); if (P.length < 2) return ''; return '<nav class="cv-dots" aria-label="Parts of this task">' + P.map((ids, i) => { const a = A(), full = ids.every(id => a[id] !== undefined), bad = ids.some(id => mk(id) === false), good = ids.every(id => mk(id)); return '<button type="button" data-pg="' + i + '" data-has="' + esc(ids.join(' ')) + '"' + (i === pg ? ' aria-current="true"' : '') + ' class="' + (bad ? 'no' : good ? 'ok' : full ? 'in' : '') + '" aria-label="' + NAME[s.type] + ' ' + (i + 1) + (bad ? ', something to change' : good ? ', all right' : full ? ', filled' : '') + '"><span>' + (bad ? '!' : good ? I.ok : i + 1) + '</span></button>'; }).join('') + '</nav>'; }

    const st = () => V.step, A = () => (L.a && typeof L.a === 'object' && !Array.isArray(L.a)) ? L.a : (L.a = {});
    const ansOf = () => teach ? (V.shown && MARKED[st().type] && !st().open ? V.key : st().type === 'gap' && V.gapShown ? { gaps: Object.fromEntries(st().items.flatMap(it => slotsOf(st(), it)).slice(0, V.gapShown).map(id => [id, V.key.gaps[id]])) } : null) : V.answers || (V.gapHints ? { gaps: V.gapHints } : null);
    const gapSeen = new Set(), gapMark = (id, word) => { const k = V.step.id + ' ' + V.ep + ' ' + id, fresh = !gapSeen.has(k); gapSeen.add(k); return '<mark class="cv-gap-revealed' + (fresh ? ' cv-gap-fresh' : '') + '" data-gap-answer="' + esc(id) + '">' + esc(word) + '</mark>'; };
    const locked = () => teach ? T : !!V.answers || V.wait || (MARKED[st().type] && !st().open && V.mine.tries >= 3);
    const flag = ok => ok === undefined ? '' : ok ? '<span class="cv-fl ok">' + I.ok + '<i>Right</i></span>' : '<span class="cv-fl no">' + I.no + '<i>Not yet</i></span>';
    const mk = id => !T && L.m ? L.m[id] : undefined, cls = id => { const m = mk(id); return m === undefined ? '' : m ? ' ok' : ' no'; };
    const pic = l => l.img ? '<img src="' + esc(mediaOf(l.img)) + '" alt="">' : '';
    const tok = (id, t, extra, kind) => '<button type="button" class="cv-tok' + (kind ? ' ' + kind : '') + (sel && sel.tok === String(id) ? ' on' : '') + '" data-tok="' + esc(id) + '" aria-pressed="' + !!(sel && sel.tok === String(id)) + '"' + (locked() ? ' disabled' : '') + (extra || '') + '>' + esc(t) + '</button>';
    const zone = (id, inner, label, filled) => '<button type="button" class="cv-zone' + (filled ? ' in' : '') + (sel && sel.zone === id ? ' on' : '') + cls(id) + '" data-zone="' + esc(id) + '" aria-label="' + esc(label) + '"' + (locked() ? ' disabled' : '') + '>' + inner + '</button>';
    const why = (a, id) => a && a.why && a.why[id] ? '<p class="cv-why">' + esc(a.why[id]) + '</p>' : '';
    const right = t => '<span class="cv-right">' + I.ok + '<span><i>Answer: </i>' + esc(t) + '</span></span>';

    const LET = 'abcdefghijklmnop';
    function linesHtml(s) {
      const a = A(), used = Object.values(a), nth = id => LET[s.right.findIndex(r => r.id === id)] || '', open = teach ? (V.shown ? Object.fromEntries(s.left.slice(0, V.shown).map(l => [l.id, V.key.pairs[l.id][0]])) : {}) : Object.fromEntries(Object.entries(V.arrows || (V.answers || {}).pairs || {}).map(([l, r]) => [l, r[0]]));
      const mate = l => open[l.id] || (T ? '' : a[l.id]) || '', mark = l => open[l.id] ? 'ok' : mk(l.id) === undefined ? '' : mk(l.id) ? 'ok' : 'no';
      return '<div class="cv-lwrap"><div class="cv-lines' + (Math.max(...s.left.map(l => l.t.length)) > 34 ? ' long' : '') + '"><svg aria-hidden="true"></svg><ol class="cv-lw" aria-label="Words">' + s.left.map((l, i) => { const m = mate(l), k = mark(l), t = l.t + ': ' + (m ? 'match ' + nth(m) + ', ' + s.right.find(r => r.id === m).t : 'no match yet') + (k === 'ok' ? ', right' : k === 'no' ? ', not yet' : ''), inner = '<i>' + (i + 1) + '</i><b>' + esc(l.t) + '</b><span class="cv-mate' + (k ? ' ' + k : '') + '">' + (m ? nth(m) : '') + (k ? k === 'ok' ? I.ok : I.no : '') + '</span>';
        return '<li data-lw="' + esc(l.id) + '">' + (T ? '<div class="cv-zone" role="group" aria-label="' + esc(t) + '">' + inner + '</div>' : zone(l.id, inner, t, m).replace('data-zone', 'data-lz data-zone')) + '</li>'; }).join('') + '</ol><ol class="cv-ld" aria-label="Definitions">' +
        s.right.map((r, i) => { const inner = '<i>' + LET[i] + '</i><span>' + esc(r.t) + '</span>', on = sel && sel.tok === r.id; return '<li data-ld="' + esc(r.id) + '">' + (T ? '<div class="cv-tok">' + inner + '</div>' : '<button type="button" class="cv-tok' + (on ? ' on' : '') + (used.includes(r.id) ? ' mated' : '') + '" data-tok="' + esc(r.id) + '" aria-pressed="' + !!on + '"' + (locked() ? ' disabled' : '') + '>' + inner + '</button>') + '</li>'; }).join('') + '</ol></div></div>' +
        (V.answers && V.answers.why ? s.left.map(l => why(V.answers, l.id)).join('') : '');
    }
    /** Pictures to name: large pictures with a letter, and a bank of words. */
    function picsHtml(s) {
      const a = A(), ans = ansOf(), used = Object.values(a), name = id => (s.right.find(r => r.id === id) || {}).t || '';
      return (ans && !teach ? '' : '<div class="cv-bank' + (sel ? ' picking' : '') + '"><p><b>Word bank</b> <span>' + (T ? '' : sel && sel.tok != null ? 'Now tap a picture for “' + esc(name(sel.tok)) + '”.' : sel ? 'Now tap a word for this picture.' : 'Tap a word, then a picture. Or drag it.') + '</span></p><div class="cv-tray flat" data-home="1" role="group" aria-label="Word bank">' + s.right.map(r => T ? '<span class="cv-tok">' + esc(r.t) + '</span>' : used.includes(r.id) ? '<span class="cv-tok used" aria-hidden="true">' + esc(r.t) + '</span>' : tok(r.id, r.t)).join('') + '</div></div>') +
        '<ul class="cv-pics">' + s.left.map(l => { const v = a[l.id], good = ans && ans.pairs[l.id]; return '<li class="' + cls(l.id).trim() + '"><figure><img src="' + esc(mediaOf(l.img)) + '" alt="' + esc(l.alt || 'Picture ' + l.t) + '"><i>' + esc(l.t) + '</i></figure>' + (T ? good ? right(name(good[0])) : '<span class="cv-zone ghost"></span>' : zone(l.id, v ? esc(name(v)) : '<em>What is it?</em>', 'Picture ' + l.t + ': ' + (v ? name(v) : 'no word yet'), v) + flag(mk(l.id)) + (good && !(L.m || {})[l.id] ? right(name(good[0])) : '')) + '</li>'; }).join('') + '</ul>';
    }

    const turned = new Set();   // cards that have made their turn: drawing the step again does not turn them again
    const R = {
      cover: s => '<div class="cv-cover">' + (s.img ? '' : ART) + '<p class="cv-lead">' + esc(s.lead) + '</p><ul class="cv-goals" aria-label="In this lesson">' + (s.goals || []).map(g => '<li>' + I.ok + '<span>' + esc(g) + '</span></li>').join('') + '</ul></div>',
      match(s) {
        if (s.lines) return linesHtml(s); if (s.pics) return picsHtml(s);
        const a = A(), ans = ansOf(), used = Object.values(a), name = id => (s.right.find(r => r.id === id) || {}).t || '';
        /* words on the left, meanings on the right; a meaning that is chosen moves beside its word. Free meanings fill the other rows. */
        const pairs = s.reuse ? '' : (s.sets && T ? s.sets.map(q => ({ left: s.left.filter(x => q.left.includes(x.id)), right: s.right.filter(x => q.tiles.includes(x.id)) })) : [s]).map(q => {
          const row = q.right.map(r => r.id); q.left.forEach((l, i) => { const v = ans && T ? ans.pairs[l.id].find(x => row.includes(x)) : a[l.id], j = v ? row.indexOf(v) : -1; if (j >= 0) { row[j] = row[i]; row[i] = v; } });
          return '<ul class="cv-rows">' + q.left.map((l, i) => { const v = a[l.id], good = ans && ans.pairs[l.id], on = T ? !!good : !!v, shown = row[i];
            return '<li class="cv-row' + (on ? ' in' : '') + (T && good ? ' ok' : cls(l.id)) + '">' + (T ? '<span class="cv-l">' + pic(l) + esc(l.t) + '</span>' : zone(l.id, pic(l) + '<b>' + esc(l.t) + '</b>', l.t + ': ' + (v ? name(v) : 'no match yet'), v)) + '<span class="cv-link" aria-hidden="true"></span>' +
              (shown ? (T || on && locked() ? '<span class="cv-tok' + (on ? ' mated' : '') + '">' + esc(name(shown)) + '</span>' : tok(shown, name(shown), '', on ? 'mated' : 'loose')) : '<span class="cv-tok gone"></span>') + flag(mk(l.id)) + (good && !T && !(L.m || {})[l.id] ? right(name(good[0])) : '') + why(ans, l.id) + '</li>'; }).join('') +
            (row.length > q.left.length && !ans ? '<li class="cv-more">' + row.slice(q.left.length).filter(Boolean).map(id => T ? '<span class="cv-tok">' + esc(name(id)) + '</span>' : tok(id, name(id), '', 'loose')).join('') + '</li>' : '') + '</ul>'; }).join('');
        if (!s.reuse) return '<div class="cv-pairs">' + pairs + '</div>';
        return '<div class="cv-two"><ul class="cv-rows many">' + s.left.map(l => { const v = a[l.id], good = ans && ans.pairs[l.id];
          return '<li class="cv-row' + (v ? ' in' : '') + '"><span class="cv-l">' + pic(l) + esc(l.t) + '</span><span class="cv-r">' + (T ? (good ? right(name(good[0])) : '<span class="cv-zone ghost"></span>') : zone(l.id, v ? esc(name(v)) : '<em>Choose a match</em>', l.t + ': ' + (v ? name(v) : 'no match yet'), v) + flag(mk(l.id)) + (good && !(L.m || {})[l.id] ? right(name(good[0])) : '')) + why(ans, l.id) + '</span></li>'; }).join('') +
          '</ul>' + (ans ? '' : '<div class="cv-tray" data-home="1" role="group" aria-label="Matches to choose from">' + s.right.map(r => tok(r.id, r.t, '', 'loose')).join('') + '</div>') + '</div>';
      },
      gap(s) {
        const a = A(), ans = ansOf(), placed = T && ans ? ans.gaps : a, left = s.bank ? s.bank.slice() : []; const here = s.sets ? s.items.flatMap(it => slotsOf(s, it)) : Object.keys(placed); here.forEach(g => { const i = left.indexOf(placed[g]); if (i >= 0) left.splice(i, 1); });   // each set has its own words: an answer in another set uses none of these
        return bank() + '<ol class="cv-items cv-gaps" style="counter-reset:q ' + (s.from || 0) + '">' + gapList() + '</ol>';
        /* The words stand above the sentences, in mixed order. A word that is used keeps its place, so nothing below it moves. */
        function bank() {
          if (s.box) return '<div class="cv-bank still' + (V.answers ? ' over' : '') + '"><p><b>Words to use</b></p><ul class="cv-tray">' + s.box.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div>';
          if (!s.bank) return ''; const free = left.slice();
          return '<div class="cv-bank' + (sel ? ' picking' : '') + '"><p><b>Word bank</b> <span>' + (T ? '' : sel && sel.tok != null ? 'Now tap a gap for “' + esc(sel.tok) + '”.' : sel ? 'Now tap a word for this gap.' : !left.length ? 'Every word is used. Tap a gap to take its word out.' : 'Tap a word, then a gap. Or drag it.') + '</span></p><div class="cv-tray flat" data-home="1" role="group" aria-label="Word bank">' +
            s.bank.map(t => { const i = free.indexOf(t); if (i >= 0) free.splice(i, 1); return T ? '<span class="cv-tok' + (i < 0 ? ' used' : '') + '">' + esc(t) + '</span>' : i >= 0 ? tok(t, t) : '<span class="cv-tok used" aria-hidden="true">' + esc(t) + '</span>'; }).join('') + '</div></div>';
        }
        function gapList() { return s.items.map((it, n) => '<li><span class="cv-txt">' + esc(it.t).replace(/\{(\d+)\}/g, (_, g) => { const id = it.id + '.' + g, v = a[id], good = ans && ans.gaps[id];
            if (T) return good !== undefined && good !== null ? '<span class="cv-reveal-slot">' + gapMark(id, good) + '</span>' : '<span class="cv-reveal-slot"><span class="cv-blank"></span></span>';
            const f = flag(mk(id)) + (good !== undefined && good !== null && !(L.m || {})[id] ? gapMark(id, good) : '');
            return (s.bank ? zone(id, v ? esc(v) : '<em>&nbsp;</em>', 'Gap ' + (n + 1) + ': ' + (v || 'empty'), v) : '<input class="cv-in-t' + cls(id) + '" data-gap="' + esc(id) + '" value="' + esc(v || '') + '" aria-label="Sentence ' + (n + 1) + ', gap" maxlength="80" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"' + (locked() ? ' disabled' : '') + '>') + f; }) + '</span>' + why(ans, it.id) + '</li>').join(''); }
      },
      order(s) {
        const a = A(), ans = ansOf();
        return '<ol class="cv-items cv-ord" style="counter-reset:q ' + (s.from || 0) + '">' + s.items.map((it, n) => { const v = a[it.id] || [], good = ans && ans.orders[it.id];
          if (T) return '<li>' + (good ? right(good[0]) : '<div class="cv-tray flat">' + it.tiles.map(t => '<span class="cv-tok">' + esc(t) + '</span>').join('') + '</div>') + (it.hint ? '<p class="cv-hint">' + esc(it.hint) + '</p>' : '') + why(ans, it.id) + '</li>';
          return '<li>' + (it.hint ? '<p class="cv-hint">' + esc(it.hint) + '</p>' : '') + '<div class="cv-line' + cls(it.id) + '" data-line="' + esc(it.id) + '" role="group" aria-label="Sentence ' + (n + 1) + ', your order">' + (v.length ? v.map((x, i) => '<button type="button" class="cv-tok" data-placed="' + esc(it.id) + '" data-i="' + i + '" aria-label="' + esc(it.tiles[x]) + ', place ' + (i + 1) + ' of ' + v.length + '. Arrow keys move it, Enter takes it out"' + (locked() ? ' disabled' : '') + '>' + esc(it.tiles[x]) + '</button>').join('') : '<span class="cv-none">Your sentence</span>') + '</div>' + flag(mk(it.id)) +
            (ans ? (!(L.m || {})[it.id] ? right(good[0]) : '') : '<div class="cv-tray flat" data-back="' + esc(it.id) + '" role="group" aria-label="Words for sentence ' + (n + 1) + '">' + it.tiles.map((t, i) => v.includes(i) ? '' : '<button type="button" class="cv-tok" data-add="' + esc(it.id) + '" data-i="' + i + '"' + (locked() ? ' disabled' : '') + '>' + esc(t) + '</button>').join('') + '</div>') + why(ans, it.id) + '</li>'; }).join('') + '</ol>';
      },
      sort(s) {
        const res = s.open && !V.single && (teach ? V.shown : true) && V.results;
        if (res) return '<ul class="cv-tally">' + res.cards.map(c => { const sum = Math.max(1, c.c.reduce((x, y) => x + y, 0)); return '<li><b>' + esc((s.items.find(x => x.id === c.id) || {}).t) + '</b><div>' + s.cols.map((k, i) => c.c[i] ? '<span class="c' + i + '" style="flex-grow:' + c.c[i] / sum * 100 + '">' + esc(k.t) + ' ' + c.c[i] + '</span>' : '').join('') + '</div></li>'; }).join('') + '</ul><p class="cv-hint">Nobody sees who chose what.</p>';
        const kid = T && V.single && s.open && V.people[0], picked = kid ? Object.fromEntries(kid.cells.map(c => [c.id, (s.cols.find(k => k.t === c.t) || {}).id])) : null;
        const a = A(), ans = ansOf(), at = id => picked ? picked[id] : T ? (ans ? ans.cols[id][0] : undefined) : a[id];
        return '<div class="cv-tray flat" data-home="1" role="group" aria-label="Cards to sort">' + (s.items.filter(x => !at(x.id)).slice(0, T ? 99 : 4).map(x => T ? '<span class="cv-tok">' + esc(x.t) + '</span>' : tok(x.id, x.t)).join('') || '<span class="cv-none">Every card is sorted</span>') + (T ? '' : (n => n > 4 ? '<span class="cv-left">' + (n - 4) + ' more to come</span>' : '')(s.items.filter(x => !at(x.id)).length)) + '</div>' +
          '<div class="cv-cols" style="--c:' + s.cols.length + '">' + s.cols.map(c => '<section class="cv-col c' + s.cols.indexOf(c) + '" data-col="' + esc(c.id) + '">' + (T ? '<h3>' + esc(c.t) + '</h3>' : '<button type="button" class="cv-colh" data-zone="' + esc(c.id) + '"' + (locked() ? ' disabled' : '') + '>' + esc(c.t) + '</button>') + '<div>' +
            s.items.filter(x => at(x.id) === c.id).map(x => { const m = mk(x.id); return '<div class="cv-put' + cls(x.id) + '">' + (T ? '<span class="cv-tok">' + esc(x.t) + '</span>' : tok(x.id, x.t)) + flag(m) + (ans && !T && !m ? right((s.cols.find(k => k.id === ans.cols[x.id][0]) || {}).t) : '') + why(ans, x.id) + '</div>'; }).join('') + '</div></section>').join('') + '</div>' +
          (ans && !T ? s.items.filter(x => !a[x.id]).map(x => '<p class="cv-miss">' + esc(x.t) + right((s.cols.find(k => k.id === ans.cols[x.id][0]) || {}).t) + '</p>').join('') : '');
      },
      choice(s) {
        const a = A(), ans = ansOf();
        return '<ol class="cv-items cv-qs" style="counter-reset:q ' + (s.from || 0) + '">' + s.items.map(it => '<li><fieldset class="cv-ch"><legend>' + esc(it.t) + '</legend>' + it.o.map((t, i) => { const on = a[it.id] === i, good = ans && ans.right[it.id].includes(i);
          return '<label class="cv-opt' + (on ? ' on' + cls(it.id) : '') + (good ? ' good' : '') + '"><input type="radio" name="cv-' + esc(it.id) + '" data-ch="' + esc(it.id) + '" value="' + i + '"' + (on ? ' checked' : '') + (locked() ? ' disabled' : '') + '><i class="cv-abc" aria-hidden="true">' + 'ABCDEF'[i] + '</i><span>' + esc(t) + '</span>' + (on ? flag(mk(it.id)) : '') + (good ? '<span class="cv-fl ok">' + I.ok + '<i>Answer</i></span>' : '') + '</label>'; }).join('') + why(ans, it.id) + '</fieldset></li>').join('') + '</ol>';
      },
      reveal: s => '<div class="cv-cards">' + s.cards.map((c, i) => { const open = teach ? !!(V.shown || {})[c.id] : !!(V.backs || {})[c.id], back = teach ? (V.key.backs || {})[c.id] || c.back : (V.backs || {})[c.id], k = V.step.id + ' ' + V.ep + ' ' + c.id, now = open && !turned.has(k); if (now) turned.add(k); else if (!open) turned.delete(k);
        return (teach && !open ? '<button type="button" data-card="' + esc(c.id) + '" aria-label="Show card ' + (i + 1) + '"' : '<div') + ' class="cv-card' + (open ? ' open' : '') + (now ? ' now' : '') + '"><span class="cv-n">' + (i + 1) + '</span><span class="cv-f">' + esc(c.front) + '</span><span class="cv-bk">' + (open ? esc(back) : teach ? 'Tap to show everyone' : '?') + '</span></' + (teach && !open ? 'button' : 'div') + '>'; }).join('') + '</div>',
      poll(s) {
        const one = V.single, r = V.results, show = !one && (teach ? V.shown : r), kid = one && T && V.people[0], a = kid ? s.options.indexOf(kid.text) : L.a, max = show ? Math.max(1, ...r.now, ...(r.before || [])) : 1, n = show ? r.now.reduce((x, y) => x + y, 0) : 0;
        return '<fieldset class="cv-ch cv-poll"><legend>' + esc(s.q) + '</legend>' + s.options.map((t, i) => '<label class="cv-opt' + (a === i ? ' on' : '') + '">' + (T ? '' : '<input type="radio" name="cv-poll" data-poll value="' + i + '"' + (a === i ? ' checked' : '') + (!teach && V.wait || show ? ' disabled' : '') + '><i class="cv-abc" aria-hidden="true"></i>') + '<span>' + esc(t) + '</span>' + (one && V.before === i ? '<small class="cv-was">before</small>' : '') +
          (show ? '<span class="cv-votes">' + (r.before ? '<span class="was"><b style="width:' + r.before[i] / max * 100 + '%"></b><i>before ' + r.before[i] + '</i></span>' : '') + '<span><b style="width:' + r.now[i] / max * 100 + '%"></b><i>' + (r.before ? 'now ' : '') + r.now[i] + '</i></span></span>' : '') + '</label>').join('') + '</fieldset>' + (show ? '<p class="cv-hint">' + n + (n === 1 ? ' vote' : ' votes') + '. Nobody sees who voted for what.</p>' : teach && !T ? '' : one ? '<p class="cv-hint">' + (T ? (a >= 0 ? esc(kid.n) + ' has chosen. Ask why.' : 'Your student’s choice shows here.') : a == null ? 'Choose one. Your teacher sees your choice.' : 'Your teacher sees your choice. You can still change it.') + '</p>' : T ? '' : '<p class="cv-hint">' + (a == null ? 'Choose one. You can change your vote until the result is shown.' : 'Your vote is in. You can still change it.') + '</p>');
      },
      rank(s) {
        const r = V.results, show = !V.single && (teach ? V.shown : r); let a = Array.isArray(L.a) ? L.a : s.items.map(x => x.id); const nm = id => (s.items.find(x => x.id === id) || {}).t;
        if (T && V.single) { const kid = V.people[0], l = kid && kid.text ? kid.text.split(' › ') : null; return '<ol class="cv-rank">' + (l || s.items.map(x => x.t)).map((t, i) => '<li data-n="' + (l ? i + 1 : '·') + '"><span>' + esc(t) + '</span></li>').join('') + '</ol><p class="cv-hint">' + (l ? esc(kid.n) + '’s order.' : 'Your student’s order shows here.') + '</p>'; }
        if (T) return '<ol class="cv-rank">' + (show ? r.order : s.items).map((x, i) => '<li data-n="' + (show ? i + 1 : '·') + '"><span>' + esc(x.t) + '</span></li>').join('') + '</ol>' + (show ? '<p class="cv-hint">The class order, from ' + r.n + (r.n === 1 ? ' list.' : ' lists.') + '</p>' : '');
        return '<div class="' + (show ? 'cv-two even' : '') + '"><ol class="cv-rank" aria-label="Your order">' + a.map((id, i) => '<li data-n="' + (i + 1) + '" data-rank="' + esc(id) + '"><span>' + esc(nm(id)) + '</span><button type="button" data-mv="-1" data-id="' + esc(id) + '" aria-label="Move up: ' + esc(nm(id)) + '"' + (i && !show && (teach || !V.wait) ? '' : ' disabled') + '>' + I.up + '</button><button type="button" data-mv="1" data-id="' + esc(id) + '" aria-label="Move down: ' + esc(nm(id)) + '"' + (i < a.length - 1 && !show && (teach || !V.wait) ? '' : ' disabled') + '>' + I.down + '</button></li>').join('') + '</ol>' +
          (show ? '<div><h3>The class order</h3><ol class="cv-rank flat">' + r.order.map((x, i) => '<li data-n="' + (i + 1) + '"><span>' + esc(x.t) + '</span></li>').join('') + '</ol></div>' : '') + '</div>';
      },
      roles(s) {
        const c = V.role, task = '<ul class="cv-task">' + (s.task || []).map((t, i) => '<li data-n="' + (i + 1) + '">' + esc(t) + '</li>').join('') + '</ul>';
        const card = (c, head) => '<div class="cv-role"><i class="cv-av" aria-hidden="true">' + esc((c.name || '?').replace(/^(the|an?) /i, '')[0].toUpperCase()) + '</i><small>' + I.lock + ' ' + head + '</small><h3>' + esc(c.name) + '</h3>' + (c.text || []).map(t => '<p>' + esc(t) + '</p>').join('') + '</div>';
        if (teach && V.card) return '<p class="cv-scene">' + esc(s.scene) + '</p><div class="cv-two role">' + card(V.card, 'Your card. Your student can’t see it') + '<div>' + task + '</div></div>';
        if (teach) return '<p class="cv-scene">' + esc(s.scene) + '</p>' + task + '<p class="cv-hint">' + I.lock + ' Every student sees only their own card.</p>';
        return '<p class="cv-scene">' + esc(s.scene) + '</p><div class="cv-two role">' + card(c, 'Only you see this card' + (c.group ? ' · Group ' + c.group : '')) + '<div>' + task + '<p class="cv-mates">' + (c.with.length ? 'With you: ' + c.with.map(w => '<b>' + esc(w.n) + '</b> (' + esc(w.as) + ')').join(', ') : 'Your group is joining.') + '</p></div></div>';
      },
      talk: s => s.play ? '<ul class="cv-play n' + s.play.length + '">' + s.play.map(g => '<li>' + (g.qr ? '<img src="' + esc(mediaOf(g.qr)) + '" alt="QR code for ' + esc(g.name) + '" width="150" height="150">' : '') + '<div><h3>' + esc(g.name) + '</h3><small>' + esc(g.facts || '') + '</small><p>' + esc(g.t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>') + '</p><a class="cv-b" href="' + esc(g.url) + '" target="_blank" rel="noopener"><span>Play ' + esc(g.name) + '</span>' + I.next + '</a></div></li>').join('') + '</ul>' : '<ul class="cv-prompts n' + (s.prompts || []).length + '">' + (s.prompts || []).map(t => '<li>' + I.talk + '<span>' + esc(t) + '</span></li>').join('') + '</ul>' + (s.rounds ? '<ol class="cv-rounds">' + s.rounds.map((r, i) => { const on = V.timer && V.timer.step === s.id && V.timer.t === r.t; return '<li class="' + (on ? 'on' : '') + '">' + I.clock + '<b>' + esc(r.t) + '</b><span>' + clock(r.secs) + '</span>' + (teach ? '<button type="button" data-secs="' + r.secs + '" data-t="' + esc(r.t) + '">Start</button>' : '') + '</li>'; }).join('') + '</ol>' : ''),
      write(s) {
        const n = w => (String(w || '').trim().match(/\S+/g) || []).length, q = teach ? (V.quote ? (V.people.find(p => p.uid === V.quote) || {}).text : '') : V.quote, model = teach ? V.shown && V.key.model : V.model;
        return '<p class="cv-q">' + esc(s.q) + '</p>' + (teach ? '<p class="cv-hint">' + I.lock + (V.single ? ' Your student’s text shows here when it is sent.</p>' + (V.people[0] && V.people[0].text ? '<blockquote class="cv-quote"><small>' + esc(V.people[0].n) + '</small>' + esc(V.people[0].text) + '</blockquote>' : '') : ' Answers are private. Open Class to read them, or to show one without a name.</p>') : '<textarea class="cv-ta" rows="4" maxlength="1500" aria-label="Your answer"' + (V.wait ? ' disabled' : '') + '>' + esc(typeof L.a === 'string' ? L.a : '') + '</textarea><p class="cv-hint"><span>' + I.lock + ' Only your teacher can read this.</span><span class="cv-wc">' + n(L.a) + (s.words ? ' of about ' + s.words : '') + ' words</span></p>') +
          (q ? '<blockquote class="cv-quote"><small>From the class</small>' + esc(q) + '</blockquote>' : '') + (model ? '<blockquote class="cv-quote model"><small>One possible answer</small>' + esc(model) + '</blockquote>' : '');
      },
      study: s => homeRows() + '<ul class="cv-study">' + s.items.map(x => '<li><b>' + esc(x.ref) + '</b><span>' + esc(x.what) + '</span><i class="' + (x.must ? 'must' : '') + '">' + (x.must ? 'Please do' : x.skip ? 'Not needed' : 'If you like') + '</i></li>').join('') + '</ul>'
    };
    /** Homework from the lesson: a student opens it here, the teacher sees what is set. */
    function homeRows() {
      const l = teach ? V.steps.filter(x => x.hw).map(x => ({ title: x.title, kind: x.home, mins: x.mins, n: x.done })) : V.home || []; if (!l.length) return '';
      return '<ul class="cv-study cv-hw" aria-label="Homework">' + l.map(x => '<li><b>' + (x.kind === 'listening' ? 'Listening' : 'Reading') + '</b><span>' + esc(x.title) + ' <small>about ' + x.mins + ' min</small></span>' + (teach ? '<i class="must">' + (x.n ? x.n + ' done' : 'Set') + '</i>' : '<button type="button" class="cv-b' + (x.done ? ' soft' : '') + '" data-hw="' + esc(x.step) + '" data-l="' + esc(x.lesson) + '">' + (x.done ? I.ok + 'Done' : 'Open') + '</button>') + '</li>').join('') + '</ul>';
    }
    /** Every homework task of this class, for a student who comes in without the teacher. */
    async function homePage() {
      homeList = true; HW = null; let l = []; try { l = (await o.homework()).home || []; } catch (e) { o.toast && o.toast('Your homework did not open. Please try again.'); } if (dead || !homeList) return;
      player(null); V = { open: false, home: l }; sig = ''; prog.innerHTML = ''; bar.dataset.h = ''; bar.innerHTML = '<span class="cv-sp"></span><button type="button" class="cv-b soft" data-b="live"><span>To the lesson</span></button>'; inn.dataset.type = 'home'; inn.classList.remove('talky', 'pic');
      sheet.innerHTML = '<header class="cv-head"><div><p class="cv-meta"><b>At home</b></p><h2>Your homework</h2><p class="cv-do">Do it on your own. Your teacher sees your answers.</p></div></header><div class="cv-main">' + (l.length ? homeRows() : '<p class="cv-none">There is no homework right now.</p>') + '</div>';
    }
    function openHome(l, s) { clearTimeout(saveT); flush(); player(null); homeList = false; HW = l ? { l, s } : null; V = { open: false }; sig = ''; L = {}; load(); }
    const clock = n => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');

    /** Where we are on the way through this lesson: the number of the step, and how many there are. */
    const way = () => V.steps.filter((x, i) => x.on || i === V.at), place = () => teach ? [way().indexOf(V.steps[V.at]) + 1, way().length] : [V.at + 1, V.of], near = d => { for (let i = V.at + d; V.steps[i]; i += d) if (V.steps[i].on) return V.steps[i]; };
    function paint(fresh) {
      setT(); const s = V.step, was = !fresh && scr().scrollTop > 0 && body.querySelector('.cv-main'), top = was ? was.getBoundingClientRect().top : 0, f = document.activeElement, keep = f && body.contains(f) ? keyOf(f) : null, caret = f && f.selectionStart, tab = body.querySelector('.cv-text'), sc = tab ? tab.scrollTop : 0;
      inn.dataset.type = s.type; inn.classList.toggle('talky', !!TALKY[s.type]); inn.classList.toggle('pic', !!s.img); if (pg >= pagesOf(s).length) pg = 0;
      const [at, n] = place(); prog.hidden = !!HW; prog.setAttribute('aria-label', 'Step ' + at + ' of ' + n); prog.innerHTML = '<div><i style="width:' + Math.max(3, (at - 1) / Math.max(1, n - 1) * 100) + '%"></i></div><span>' + at + ' / ' + n + '</span>';
      const cover = s.type === 'cover', meta = cover ? '' : (s.with ? '<span>' + (s.with === 'solo' ? I.solo : I.people) + esc(teach && s.with === 'teacher' ? 'You and your student' : WITH[s.with]) + '</span>' : '') + (s.mins ? '<span>' + I.clock + s.mins + ' min</span>' : '') + (s.page ? '<span>' + I.list + esc(s.page) + '</span>' : '');
      const listen = s.listen ? '<div class="cv-listen">' + I.ear + (s.listen.audio ? '<audio controls preload="metadata" controlslist="nodownload" src="' + esc(mediaOf(s.listen.audio)) + '"></audio>' + (s.listen.plays ? '<span>Listen ' + (s.listen.plays === 2 ? 'twice' : s.listen.plays === 1 ? 'once' : s.listen.plays + ' times') + '</span>' : '') : '<span>' + (teach ? 'Read this aloud. The script is in the Guide.' : 'Listen: your teacher reads this aloud.') + '</span>') + '</div>' : '';
      const audio = s.media && !['youtube', 'video'].includes(s.media.kind) ? '<button type="button" class="cv-b soft cv-openpod" data-m="open"' + (P && P.shut === false ? ' hidden' : '') + '>' + I.ear + '<span>Open the podcast</span></button>' : '';
      const img = s.img ? '<figure class="cv-img"><img src="' + esc(mediaOf(s.img)) + '" alt="' + esc(s.alt || 'Picture for this task') + '"></figure>' : '', text = s.text ? '<article class="cv-text" tabindex="0" aria-label="Reading text"><h3>' + esc(s.text.title) + '</h3>' + s.text.paras.map(p => '<p>' + esc(p) + '</p>').join('') + '</article>' : '';
      const example = boardHtml(s), main = ownBar(s) + (V.wait ? '' : example) + '<div class="cv-main">' + audio + listen + (s.text ? dots(s) : '') + (R[s.type] || (() => ''))(part(s, pg)) + '</div>';
      sheet.innerHTML = '<header class="cv-head"><div><p class="cv-meta"><b>' + esc(HW ? 'Homework · ' + (s.stage || '') : cover ? 'Lesson ' + (V.lesson.unit || '') + (V.lesson.level ? ' · ' + V.lesson.level : '') : s.stage || '') + '</b>' + meta + '</p><h2>' + esc(s.title) + '</h2>' + (s.say ? '<p class="cv-do">' + esc(s.say) + '</p>' : '') + '</div><div class="cv-big" aria-hidden="true" hidden></div>' + (s.text ? '' : dots(s)) + '</header>' +
        (img || text ? '<div class="cv-split' + (img && !text ? ' pic' : '') + '">' + img + text + '<div class="cv-side">' + main + '</div></div>' : main) + (s.phrases ? '<ul class="cv-phr" aria-label="Useful language">' + s.phrases.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul>' : '') + (!teach && V.wait ? '<div class="cv-hold" role="status"><b>Eyes on your teacher</b><p>Your answers are saved. The task comes back in a moment.</p>' + example + '</div>' : '');
      if (watch) { watch.disconnect(); const b = sheet.querySelector('.cv-lines'); if (b) watch.observe(b); watch.observe(sheet); } arrows(); under();
      if (keep) { const e = body.querySelector(keep); if (e && !e.disabled) { e.focus({ preventScroll: true }); if (caret != null && e.setSelectionRange && /INPUT|TEXTAREA/.test(e.tagName) && e.type !== 'radio') try { e.setSelectionRange(caret, caret); } catch (x) {} } else body.focus({ preventScroll: true }); }
      { const k = body.querySelector('.cv-bank') || s.type === 'sort' && body.querySelector('.cv-tray[data-home]'); if (k && k.offsetHeight * Z > scr().clientHeight * .55) k.classList.add('flow'); const w = body.querySelector('.cv-two>.cv-tray'); if (w && w.offsetHeight * Z > scr().clientHeight * .4) w.classList.add('flow'); }   // under a film on a phone, a bank or a tray of cards that stays on top would hide every gap or column
      if (was) scr().scrollTop += body.querySelector('.cv-main').getBoundingClientRect().top - top;   // an example that opens above the task moves nothing under a finger
      if (!fresh && sc) { const t = body.querySelector('.cv-text'); if (t) t.scrollTop = sc; } sheet.classList.toggle('fresh', !!fresh); tick();
    }
    function keyOf(e) { for (const k of ['data-own', 'data-tok', 'data-zone', 'data-gap', 'data-card', 'data-pg']) if (e.hasAttribute(k)) return '[' + k + '="' + CSS.escape(e.getAttribute(k)) + '"]'; if (e.dataset.ch) return '[data-ch="' + CSS.escape(e.dataset.ch) + '"][value="' + e.value + '"]'; if (e.dataset.poll !== undefined) return '[data-poll][value="' + e.value + '"]'; if (e.dataset.mv) return '[data-mv="' + e.dataset.mv + '"][data-id="' + CSS.escape(e.dataset.id) + '"]'; if (e.dataset.placed) return '[data-placed="' + CSS.escape(e.dataset.placed) + '"][data-i="' + e.dataset.i + '"]'; if (e.dataset.add) return '[data-add="' + CSS.escape(e.dataset.add) + '"][data-i="' + e.dataset.i + '"]'; return e.tagName === 'TEXTAREA' ? 'textarea' : null; }
    const redraw = () => { setT(); sig = sigOf(V); paint(false); paintBar(); };

    /* ---------- the bar under the step ---------- */
    function paintBar() {
      if (!V || !V.open) return; const s = V.step, f = document.activeElement, fk = f && bar.contains(f) ? f.dataset.b : ''; let h = '';
      if (teach) {
        const done = V.people.filter(p => p.done).length, on = V.people.filter(p => p.on).length, sh = s.type === 'reveal' ? s.cards.every(c => (V.shown || {})[c.id]) : s.lines ? V.shown >= s.left.length : V.shown, can = (MARKED[s.type] && !s.open) || (V.single ? ['reveal'] : ['poll', 'rank', 'reveal', 'sort']).includes(s.type) || (s.type === 'write' && V.key.model);
        const word = { poll: ['Show the result', 'Result shown'], rank: ['Show the class order', 'Class order shown'], reveal: ['Show all cards', 'All cards shown'], write: ['Show a model', 'Model shown'] }[s.type] || (s.type === 'sort' && s.open && ['Show the result', 'Result shown']) || s.lines && ['Next arrow <i>' + ((V.shown || 0) + 1) + ' of ' + s.left.length + '</i>', 'All arrows shown'] || s.type === 'gap' && ['Next word <i>' + ((V.gapShown || 0) + 1) + ' of ' + count(s) + '</i>', 'All words shown'] || ['Show answers', 'Answers shown'];
        h = '<button type="button" class="cv-ib" data-b="prev" aria-label="Previous step"' + (near(-1) ? '' : ' disabled') + '>' + I.back + '</button><button type="button" class="cv-ib wide" data-b="list" aria-expanded="' + (drawer === 'steps') + '" aria-label="All steps">' + I.list + '<span>' + place().join(' / ') + '</span></button><span class="cv-tm"></span>' +
          '<span class="cv-sp"></span>' + (s.secs ? '<button type="button" class="cv-b soft" data-b="time">' + I.clock + '<span>' + (V.timer && V.timer.step === s.id ? 'Stop' : clock(s.secs)) + '</span></button>' : '') +
          (can ? '<button type="button" class="cv-b soft" data-b="show"' + (sh ? ' disabled' : '') + '>' + I.eye + '<span>' + word[sh ? 1 : 0] + '</span></button>' : '') + (MARKED[s.type] || ['poll', 'rank', 'reveal', 'write'].includes(s.type) ? '<button type="button" class="cv-b soft" data-b="reset" title="Clear this step for everyone" aria-label="Reset this step">' + I.reset + '<span>Reset</span></button>' : '') +
          '<button type="button" class="cv-b soft" data-b="guide" title="Notes, timing and answers. Only you see them" aria-label="Teacher guide" aria-expanded="' + (drawer === 'key') + '">' + I.book + '<span>Guide</span></button><button type="button" class="cv-b soft" data-b="class" aria-expanded="' + (drawer === 'class') + '">' + (V.single ? (done ? I.ok : I.solo) + '<span>' + esc((V.people[0] || {}).n || 'Student') + '</span>' : I.people + '<span><i>Class </i>' + done + ' / ' + on + '</span>') + '</button><button type="button" class="cv-b" data-b="next" aria-label="Next step"' + (near(1) ? '' : ' disabled') + '><span>Next</span>' + I.next + '</button>';
      } else {
        const m = V.mine, marked = MARKED[s.type] && !s.open, total = count(s), n = marked || s.type === 'sort' ? Object.keys(A()).length : 0, good = L.m ? Object.values(L.m).filter(Boolean).length : 0;
        h = (HW ? '<button type="button" class="cv-b soft" data-b="homes">' + I.back + '<span>Homework</span></button>' : '') + '<span class="cv-tm"></span><span class="cv-net"></span><span class="cv-sp"></span>';
        const P = pagesOf(s), a = marked ? A() : {}, full = P[pg] && P[pg].every(id => a[id] !== undefined), bad = P.findIndex(q => q.some(id => mk(id) === false)), checked = L.m && Object.keys(a).every(id => id in L.m), left = 3 - m.tries, next = '<button type="button" class="cv-b' + (full ? '' : ' soft') + '" data-b="pgn"><span>Next ' + (NAME[s.type] || '').toLowerCase() + '</span>' + I.next + '</button>';
        const fb = (ok, big, small) => '<span class="cv-fb ' + (ok ? 'ok' : 'no') + '"><i>' + (ok ? I.ok : I.reset) + '</i><span class="cv-res"><b>' + big + '</b>' + (small ? ' <small>' + small + '</small>' : '') + '</span></span>'; let tone = '';
        if (V.answers) { h += fb(good === total, good + ' of ' + total + ' right', 'The answers are open.') + (pg < P.length - 1 ? next.replace(' soft', '') : ''); tone = good === total ? 'ok' : 'no'; }
        else if (marked) {
          if (checked && good === total) { h += fb(1, 'Well done. All right!', ''); tone = 'ok'; }
          else if (checked) { h += fb(0, good + ' of ' + total + ' right', left > 0 ? 'Change the marked ones. ' + (left === 1 ? 'One more try.' : left + ' more tries.') : 'Your answers are in.'); tone = 'no'; if (left > 0) h += bad >= 0 && bad !== pg ? '<button type="button" class="cv-b" data-b="fix">Show me</button>' : '<button type="button" class="cv-b" data-b="check" disabled>Check again</button>'; }
          else if (m.tries >= 3) h += '<span class="cv-res">Your answers are in</span>';
          else if (pg < P.length - 1 && n < total) h += next;
          else h += '<button type="button" class="cv-b" data-b="check"' + (n && !checking && !V.wait ? '' : ' disabled') + '>' + (checking ? 'Checking' : m.tries ? 'Check again' : 'Check') + (n < total ? ' (' + n + ' of ' + total + ')' : '') + '</button>';
        }
        bar.dataset.tone = tone;
        if (marked || V.answers) ; else if (['write', 'rank', 'sort'].includes(s.type) && !V.results) h += '<button type="button" class="cv-b" data-b="hand"' + (checking || V.wait || (s.type === 'write' && !String(L.a || '').trim()) || (s.type === 'sort' && !n) ? ' disabled' : '') + '>' + (m.done && !L.dirty ? I.ok + '<span>Sent</span>' : '<span>Send to my teacher</span>') + '</button>';
        else if (['talk', 'roles'].includes(s.type)) h += '<button type="button" class="cv-b' + (m.done ? ' soft' : '') + '" data-b="ready" aria-pressed="' + !!m.done + '">' + (m.done ? I.ok : '') + '<span>' + (m.done ? 'Ready' : 'I’m ready') + '</span></button>';
      }
      if (bar.dataset.h !== h) { bar.dataset.h = h; bar.innerHTML = h; const q = sureOf && sureOf === V.step.id && bar.querySelector('[data-b=reset]'); if (q) armed(q, 'Clear answers?');   // the second tap still counts when an answer comes in between
        if (fk) { const b = bar.querySelector('[data-b="' + fk + '"]'); if (b && !b.disabled) b.focus(); else body.focus({ preventScroll: true }); } tick(); netUi(); }
    }
    const ART = '<svg class="cv-art" viewBox="0 0 420 300" aria-hidden="true"><path d="M24 210C10 120 70 34 178 26s214 40 220 128-60 122-170 124S38 290 24 210z" fill="#FBF1D9"/><path d="M66 74h176a22 22 0 0 1 22 22v72a22 22 0 0 1-22 22H142l-34 30v-30H66a22 22 0 0 1-22-22V96a22 22 0 0 1 22-22z" fill="#fff" stroke="#0B1930" stroke-width="5" stroke-linejoin="round"/><path d="M78 112h132M78 136h150M78 160h84" stroke="#CBD5E3" stroke-width="9" stroke-linecap="round"/><path d="M250 138h108a20 20 0 0 1 20 20v58a20 20 0 0 1-20 20h-14v26l-30-26h-64a20 20 0 0 1-20-20v-58a20 20 0 0 1 20-20z" fill="#E4B54F" stroke="#0B1930" stroke-width="5" stroke-linejoin="round"/><circle cx="274" cy="188" r="8" fill="#0B1930"/><circle cx="304" cy="188" r="8" fill="#0B1930"/><circle cx="334" cy="188" r="8" fill="#0B1930"/></svg>';
    const count = s => s.type === 'match' ? s.left.length : s.type === 'gap' ? s.items.reduce((n, x) => n + (x.t.match(/\{\d+\}/g) || []).length, 0) : MARKED[s.type] ? s.items.length : 0;
    function netUi() { const e = bar.querySelector('.cv-net'); if (!e) { if (teach) root.classList.toggle('lost', lost); return; } const w = Object.keys(pend).length; const t = lost ? (w ? 'No internet. Your answers are safe here and go out when it is back.' : 'No internet. Trying again.') : ''; if (e.textContent !== t) e.textContent = t; root.classList.toggle('lost', lost); }
    function tick() {
      clearTimeout(tickT); const e = bar.querySelector('.cv-tm'), t = V && V.timer, big = body.querySelector('.cv-big'); if (big) { const s = V.open && V.step, on = t && s && t.step === s.id, all = on ? t.secs : s && s.secs, left = on ? Math.max(0, Math.ceil((t.end - (Date.now() + skew)) / 1000)) : all; big.hidden = !all; if (all) { big.className = 'cv-big' + (on ? ' on' : '') + (on && left <= 10 ? ' low' : ''); big.style.setProperty('--p', on ? left / all : 1); big.innerHTML = '<b>' + (on && !left ? 'Time!' : clock(left)) + '</b><small>' + esc(on ? t.t || 'to talk' : 'to talk') + '</small>'; } } if (!e) return; if (!t || !V.open || t.step !== V.step.id) { e.textContent = ''; e.className = 'cv-tm'; return; }
      const left = Math.max(0, Math.ceil((t.end - (Date.now() + skew)) / 1000)); e.className = 'cv-tm on' + (left <= 10 ? ' low' : ''); e.innerHTML = I.clock + '<b>' + (left ? clock(left) : 'Time!') + '</b>' + (t.t ? '<span>' + esc(t.t) + '</span>' : ''); if (left === 10 || left === 0) { if (e.dataset.said !== String(left)) { e.dataset.said = left; say(left ? 'Ten seconds left' : 'Time is up'); } }
      if (left) tickT = setTimeout(tick, 250);
    }

    /* ---------- the teacher's side panel: only on the teacher's own screen ---------- */
    let dr = null;
    function openDrawer(k, quiet) { drawer = drawer === k ? '' : k; if (k !== 'steps') store.set('ifc:cv:guide', drawer === 'key' ? 1 : 0); if (!drawer) { if (dr) dr.remove(); dr = null; paintBar(); return; } if (!dr) { dr = document.createElement('aside'); dr.className = 'cv-dr'; root.appendChild(dr); } paintDrawer(true); paintBar(); if (quiet) return; const b = dr.querySelector('button'); if (b) b.focus(); }
    function paintDrawer(first) {
      const s = V.step, f = document.activeElement, fk = f && dr.contains(f) ? f.dataset.k : '', top = dr.scrollTop, tab = (k, t) => '<button type="button" role="tab" data-k="t' + k + '" data-tab="' + k + '" aria-selected="' + (drawer === k) + '">' + t + '</button>'; let h;
      dr.setAttribute('aria-label', drawer === 'steps' ? 'All steps' : drawer === 'key' ? 'Teacher guide' : 'Class');
      if (drawer === 'steps') h = '<div class="cv-dh"><b>Lesson ' + esc(V.lesson.unit) + '</b><button type="button" class="cv-ib" data-k="x" data-close aria-label="Close">' + I.x + '</button></div>' + lengths() + '<ol class="cv-steps">' + V.steps.map((x, i) => '<li><button type="button" data-k="s' + i + '" data-go="' + esc(x.id) + '"' + (i === V.at ? ' aria-current="step"' : '') + (x.on ? '' : ' class="off"') + '><span>' + (i + 1) + '</span><b>' + esc(x.title) + '</b><small>' + esc([x.hw ? 'Homework' : V.steps.some(q => q.ext) && x.type !== 'study' ? (x.ext ? 'Extra' : 'Core') : '', x.stage, x.mins ? x.mins + ' min' : '', x.done ? x.done + ' done' : ''].filter(Boolean).join(' · ')) + '</small></button></li>').join('') + '</ol>';
      else {
        h = '<div class="cv-dh"><div role="tablist">' + tab('class', 'Class') + tab('key', 'Teacher guide') + '</div><button type="button" class="cv-ib" data-k="x" data-close aria-label="Close">' + I.x + '</button></div>';
        if (drawer === 'key') { const k = V.key, a = k; h += '<div class="cv-key">' + guide(s, k) + (k.script ? '<h4>Read aloud</h4><p class="scr">' + esc(k.script) + '</p>' : '') + keyList(s, a) + (k.model ? '<h4>Model answer</h4><p>' + esc(k.model) + '</p>' : '') + (k.cards ? '<h4>Role cards</h4>' + k.cards.map(c => '<p><b>' + esc(c.name) + '.</b> ' + esc((c.text || []).join(' ')) + '</p>').join('') : '') + (k.backs ? '<h4>Cards</h4><ol>' + s.cards.map(c => '<li>' + esc(k.backs[c.id] || c.back || '') + '</li>').join('') + '</ol>' : '') + '</div>'; }
        else h += '<p class="cv-priv">' + I.lock + ' Only on your screen. Do not share this window.</p><div class="cv-tools"><button type="button" data-k="w" data-wait aria-pressed="' + V.wait + '">' + (V.wait ? 'Give the screens back' : 'Eyes on me') + '</button>' + (s.type === 'roles' ? '<button type="button" data-k="g" data-regroup>' + (V.single ? 'Swap cards' : 'New groups') + '</button>' : '') + '<button type="button" data-k="1" data-single aria-pressed="' + !!V.single + '">One student</button><button type="button" data-k="o" data-over>Start lesson again</button></div>' +
          (V.people.length ? '<ul class="cv-ppl">' + V.people.map(p => '<li><div class="cv-ph"><b>' + esc(p.n) + '</b><span class="' + (p.on ? 'here' : '') + '">' + (p.on ? 'here' : 'away') + '</span>' + (p.group && !V.single ? '<span>Group ' + (p.group[0] + 1) + ', ' + esc((V.key.cards[p.group[1]] || {}).name) + '</span>' : '') + (p.total && !s.open ? '<span class="sc">' + p.right + ' / ' + p.total + (p.tries ? ' · checked ' + p.tries : p.cells.length ? ' · working' : '') + '</span>' : p.done ? '<span class="sc">' + (['talk', 'roles'].includes(s.type) ? 'ready' : 'sent') + '</span>' : '') + '</div>' +
            (p.cells.length ? '<ul class="cv-cells">' + p.cells.map(c => '<li class="' + (c.ok === undefined ? '' : c.ok ? 'ok' : 'no') + '">' + (c.ok === undefined ? '' : c.ok ? I.ok : I.no) + '<span><small>' + esc(label(s, c.id)) + '</small>' + esc(c.t) + '</span></li>').join('') + '</ul>' : '') + (p.text ? '<p class="cv-pt">' + esc(p.text) + '</p>' : '') +
            '<div class="cv-pa">' + (s.type === 'write' && p.text && !V.single ? '<button type="button" data-k="q' + esc(p.uid) + '" data-quote="' + esc(p.uid) + '">' + (V.quote === p.uid ? 'Stop showing' : 'Show without the name') + '</button>' : '') + (p.cells.length || p.text || p.done ? '<button type="button" data-k="r' + esc(p.uid) + '" data-one="' + esc(p.uid) + '" aria-label="Reset this step for ' + esc(p.n) + '">Reset for ' + esc(p.n) + '</button>' : '') + '</div>' +
            '<div class="cv-all" role="img" aria-label="' + esc('Whole lesson: ' + p.all.map(x => title(x.id) + ' ' + (x.done ? x.right + ' of ' + x.total : 'not checked')).join(', ')) + '">' + p.all.map(x => '<i title="' + esc(title(x.id)) + '" class="' + (x.done ? 'd' : '') + '"><u style="height:' + (x.total ? x.right / x.total * 100 : 0) + '%"></u></i>').join('') + '</div></li>').join('') + '</ul>' : '<p class="cv-none">Nobody has opened the lesson yet. Students see it as soon as they join.</p>');
      }
      dr.innerHTML = h; dr.scrollTop = first ? 0 : top; used(); if (fk) { const b = dr.querySelector('[data-k="' + CSS.escape(fk) + '"]'); if (b) b.focus({ preventScroll: true }); }
    }
    /** 60 or 90 minutes: the extension steps are left out, or taken in. */
    function lengths() {
      const sum = f => V.steps.filter(f).reduce((n, x) => n + (x.mins || 0), 0); if (!V.steps.some(x => x.ext)) return '';
      const core = sum(x => !x.ext && !x.hw), all = sum(x => !x.hw), b = (on, t, n) => '<button type="button" data-k="l' + on + '" data-long="' + on + '" aria-pressed="' + (V.long === !!on) + '"><b>' + t + '</b><small>' + n + ' min planned</small></button>';
      return '<div class="cv-long" role="group" aria-label="Length of this lesson">' + b(0, 'Core lesson', core) + b(1, 'With extension', all) + '</div>';
    }
    /** The teacher's guide to this step. Everything in it comes from key.json, which the server sends to the teacher only. */
    function guide(s, k) {
      const x = V.steps[V.at], ul = l => '<ul class="cv-ask">' + [].concat(l).map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>', sec = (t, v, c) => v && v.length ? '<h4' + (c ? ' class="' + c + '"' : '') + '>' + t + '</h4>' + (Array.isArray(v) ? ul(v) : '<p>' + esc(v) + '</p>') : '', nx = near(1);
      const way = V.steps.filter(q => q.on && q.type !== 'study'), sum = l => l.reduce((n, q) => n + (q.mins || 0), 0), before = sum(way.filter(q => V.steps.indexOf(q) < V.at));
      return '<p class="cv-priv">' + I.lock + ' Only on your screen. Do not share this window.</p><div class="cv-time"><p><b>' + (V.steps.some(q => q.ext) ? (x.ext ? 'Extra' : 'Core') + ' · ' : '') + (x.mins || 0) + ' min</b>' + (x.talk ? ' <span>students speak ' + x.talk + '</span>' : '') + '</p><p class="cv-used" data-plan="' + before + '" data-all="' + sum(way) + '" data-mins="' + (x.mins || 0) + '"></p></div>' + lengths() +
        (x.home ? '<button type="button" class="cv-b soft" data-k="hw" data-home="' + esc(x.id) + '" aria-pressed="' + x.hw + '">' + I.home + '<span>' + (x.hw ? 'Do it in class' : 'Set as homework') + '</span></button>' + (x.hw ? '<p>Students find it under “At home”, also after the lesson.</p>' : '') : '') +
        sec('What to do', k.notes) + (V.single ? sec('With one student', k.solo) : '') + sec('Ask next', k.prompts) + sec('Easier', k.easier, 'e') + sec('Harder', k.harder, 'd') + (V.single ? '' : sec('If only one student comes', k.solo)) + (nx ? '<p class="cv-nx">Next: <b>' + esc(nx.title) + '</b>' + (nx.mins ? ', ' + nx.mins + ' min' : '') + '</p>' : '');
    }
    /** The clock in the guide: this step, and the whole lesson against the plan. */
    function used() {
      const e = dr && dr.querySelector('.cv-used'); if (!e || !V.open || !V.began) return; const now = Date.now() + skew, m = t => Math.max(0, Math.floor((now - t) / 60000)), here = m(V.since), all = m(V.began), late = all - (+e.dataset.plan + Math.min(here, +e.dataset.mins));
      const h = 'This step: <b class="' + (here > +e.dataset.mins ? 'late' : '') + '">' + here + ' of ' + e.dataset.mins + ' min</b><br>Lesson: <b>' + all + ' of ' + e.dataset.all + ' min</b>' + (late >= 3 ? ', ' + late + ' behind the plan' : late <= -3 ? ', ' + -late + ' ahead of the plan' : ''); if (e.innerHTML !== h) e.innerHTML = h;
    }
    const title = id => (V.steps.find(x => x.id === id) || {}).title || '';
    function label(s, id) { if (s.type === 'match') return s.left.find(x => x.id === id).t; if (s.type === 'gap') { const p = id.split('.'), n = s.items.findIndex(x => x.id === p.slice(0, -1).join('.')); return 'Sentence ' + (n + 1); } if (s.type === 'order') return 'Sentence ' + (s.items.findIndex(x => x.id === id) + 1); return s.items.find(x => x.id === id).t; }
    function keyList(s, a) {
      const li = (id, t) => '<li><small>' + esc(label(s, id)) + '</small>' + esc(t) + (a.why && a.why[id] ? '<em>' + esc(a.why[id]) + '</em>' : '') + '</li>'; if (!MARKED[s.type] || s.open) return ''; let h = '';
      if (s.type === 'match') h = s.left.map(l => li(l.id, a.pairs[l.id].map(r => (s.right.find(x => x.id === r) || {}).t).join(' / '))).join('');
      if (s.type === 'gap') h = Object.keys(a.gaps).map(g => li(g, a.gaps[g])).join('');
      if (s.type === 'order') h = s.items.map(x => li(x.id, a.orders[x.id].join(' / '))).join('');
      if (s.type === 'sort') h = s.items.map(x => li(x.id, a.cols[x.id].map(c => s.cols.find(k => k.id === c).t).join(' / '))).join('');
      if (s.type === 'choice') h = s.items.map(x => li(x.id, a.right[x.id].map(i => x.o[i]).join(' / '))).join('');
      return '<h4>Answers</h4><ul class="cv-kl">' + h + '</ul>';
    }

    /* ---------- zoom ----------
       Everybody has a size of their own: it is never sent, and it stays when the teacher moves on. The sheet is only drawn larger and
       the lesson area scrolls over it, so answers, arrows and places keep their positions and nothing is laid out again. */
    const ZOOMS = [.5, .65, .8, 1, 1.25, 1.5, 2, 2.5, 3], zm = root.querySelector('.cv-zm'); let Z = 1, pinch = null, pan = null;
    function zoom(z, x, y, quiet) {
      z = Math.max(.5, Math.min(3, z)); if (Math.abs(z - 1) < .03) z = 1; if (z === Z) return; const s = scr(), at = Z < 1 || z < 1 ? s.scrollTop / Math.max(1, s.scrollHeight - s.clientHeight) : -1, b = s.getBoundingClientRect(), r = sheet.getBoundingClientRect(); if (x == null) { x = b.left + b.width / 2; y = b.top + b.height / 2; }
      const u = (x - r.left) / Z, w = (y - r.top) / Z; Z = z; sheet.style.transform = z === 1 ? '' : 'scale(' + z + ')'; sheet.style.width = sheet.style.minHeight = z < 1 ? 100 / z + '%' : ''; sheet.style.marginRight = z < 1 ? 100 - 100 / z + '%' : ''; under(); root.classList.toggle('zoomed', z > 1);   // smaller than 100%: more of the task fits, over the full width
      const q = sheet.getBoundingClientRect(); if (at < 0) { s.scrollLeft += q.left + u * z - x; s.scrollTop += q.top + w * z - y; } else { s.scrollLeft = 0; s.scrollTop = at * (s.scrollHeight - s.clientHeight); arrows(); } if (z === 1) s.scrollLeft = 0;
      const t = Math.round(z * 100) + '%', f = zm.querySelector('[data-z="0"]'); f.innerHTML = '<b>' + t + '</b>' + (z === 1 ? I.fit : ''); f.setAttribute('aria-label', z === 1 ? 'Fit the whole task. Now 100%' : 'Back to 100%. Now ' + t); f.title = z === 1 ? 'Fit the whole task' : 'Back to 100%'; zm.querySelector('[data-z="-"]').disabled = z === .5; zm.querySelector('[data-z="+"]').disabled = z === 3; if (!quiet) say('Size ' + t);
    }
    const zoomBy = d => zoom(d ? d > 0 ? ZOOMS.find(q => q > Z + .02) || 3 : [...ZOOMS].reverse().find(q => q < Z - .02) || .5 : Z === 1 ? fit() : 1);
    /** A smaller sheet leaves no empty room below it. */
    const under = () => { sheet.style.marginBottom = Z < 1 ? -Math.floor(sheet.offsetHeight * (1 - Z)) + 'px' : ''; };
    /** The largest size at which the whole task is on the screen, down to a half. */
    function fit() { const s = scr(); let z = .95; for (; z > .5; z = Math.round((z - .05) * 100) / 100) { sheet.style.width = 100 / z + '%'; sheet.style.minHeight = '0'; if (sheet.offsetHeight * z <= s.clientHeight + 1) break; } sheet.style.width = sheet.style.minHeight = ''; return z; }
    zm.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; e.stopPropagation(); zoomBy({ '-': -1, '+': 1 }[b.dataset.z] || 0); if (b.disabled) zm.querySelector('[data-z="0"]').focus({ preventScroll: true }); });
    const two = e => { const [a, b] = e.touches; return { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 }; };
    body.addEventListener('touchstart', e => { if (e.touches.length !== 2) return; if (drag) done(); const t = two(e); pinch = { d: Math.max(20, t.d), z: Z, x: t.x, y: t.y }; }, { passive: true });
    body.addEventListener('touchmove', e => { if (!pinch || e.touches.length !== 2) return; if (e.cancelable) e.preventDefault(); const t = two(e), s = scr(); s.scrollLeft -= t.x - pinch.x; s.scrollTop -= t.y - pinch.y; pinch.x = t.x; pinch.y = t.y; zoom(pinch.z * t.d / pinch.d, t.x, t.y, true); }, { passive: false });
    const pinchEnd = e => { if (pinch && e.touches.length < 2) { pinch = null; block = Date.now(); say('Size ' + Math.round(Z * 100) + '%'); } }; body.addEventListener('touchend', pinchEnd); body.addEventListener('touchcancel', pinchEnd);
    body.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); zoom(Z * Math.exp(-Math.max(-40, Math.min(40, e.deltaY)) / 120), e.clientX, e.clientY, true); }, { passive: false });
    /* the mouse moves an enlarged sheet by its empty places; a finger scrolls it as usual */
    body.addEventListener('mousedown', e => { if (Z <= 1 || e.button || e.target.closest('button,input,textarea,label,a,audio,.cv-text')) return; pan = { x: e.clientX, y: e.clientY }; root.classList.add('panning'); e.preventDefault(); body.focus({ preventScroll: true }); });
    const panMove = e => { if (!pan) return; const s = scr(); s.scrollLeft -= e.clientX - pan.x; s.scrollTop -= e.clientY - pan.y; pan = { x: e.clientX, y: e.clientY }; }, panEnd = () => { pan = null; root.classList.remove('panning'); }; addEventListener('mousemove', panMove); addEventListener('mouseup', panEnd);
    function zoomKey(e) {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'radio' || e.ctrlKey || e.metaKey || e.altKey) return false;
      if (e.key === '+' || e.key === '=') zoomBy(1); else if (e.key === '-' || e.key === '_') zoomBy(-1); else if (e.key === '0') zoomBy(0);
      else if (Z > 1 && /^Arrow/.test(e.key) && !e.target.closest('[data-placed],[role=radio],input')) { const s = scr(), d = 70; s.scrollLeft += { ArrowLeft: -d, ArrowRight: d }[e.key] || 0; s.scrollTop += { ArrowUp: -d, ArrowDown: d }[e.key] || 0; } else return false;
      e.preventDefault(); return true;
    }

    /* ---------- matching with arrows ----------
       Both columns stand still in the order of the book. A match is an arrow from the word to its meaning; the arrows are measured in the
       sheet's own units, so they stay on their cards at every size. */
    function arrows() {
      const box = sheet.querySelector('.cv-lines'); if (!box) return; const g = box.querySelector('svg'), B = (q, id) => box.querySelector('[' + q + '="' + CSS.escape(id) + '"]'), at = e => { let x = 0, y = 0, n = e; while (n && n !== box) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: e.offsetWidth, h: e.offsetHeight }; };
      const L2 = links(V.step); g.setAttribute('viewBox', '0 0 ' + box.offsetWidth + ' ' + box.offsetHeight); g.style.width = box.offsetWidth + 'px'; g.style.height = box.offsetHeight + 'px';
      g.innerHTML = L2.map(l => { const a = B('data-lw', l.l), b = B('data-ld', l.r); if (!a || !b) return ''; const p = at(a), q = at(b), x1 = p.x + p.w + 2, y1 = p.y + p.h / 2, x2 = q.x - 3, y2 = q.y + q.h / 2, d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d, h = Math.min(13, d * .4), bx = x2 - ux * h, by = y2 - uy * h;
        return '<g class="' + l.c + (l.fresh ? ' fresh' : '') + '" data-from="' + esc(l.l) + '" data-to="' + esc(l.r) + '"><path pathLength="1" d="M' + [x1, y1].map(n => n.toFixed(1)) + 'L' + [bx, by].map(n => n.toFixed(1)) + '"/><polygon points="' + [[x2, y2], [bx - uy * h * .55, by + ux * h * .55], [bx + uy * h * .55, by - ux * h * .55]].map(c => c.map(n => n.toFixed(1))).join(' ') + '"/></g>'; }).join('');
    }
    /** The arrows to draw: the teacher's, one after another, and the person's own. */
    function links(s) {
      const a = A(), open = teach ? (V.shown && V.key.pairs ? Object.fromEntries(s.left.slice(0, V.shown).map(l => [l.id, V.key.pairs[l.id]])) : {}) : V.arrows || (V.answers ? V.answers.pairs : {}), out = [];
      for (const l of s.left) { const good = open[l.id], v = !T && a[l.id]; if (v && !(good && good.includes(v))) out.push({ l: l.id, r: v, c: 'me' + (mk(l.id) === false || good ? ' no' : mk(l.id) ? ' ok' : '') }); if (good) out.push({ l: l.id, r: good[0], c: 'key', fresh: !drawn[V.ep + l.id] }); }
      setTimeout(() => { for (const id in open) drawn[V.ep + id] = 1; }, 0); return out;
    }
    sheet.addEventListener('animationend', e => { const c = e.target.closest('.cv-card.now'), g = e.animationName === 'cv-pop' && e.target.closest('g.fresh'); if (c) c.classList.remove('now'); if (g) g.classList.remove('fresh'); if (e.animationName === 'cv-gap-pop') e.target.classList.remove('cv-gap-fresh'); });   // a card turns once and an arrow is drawn once: browsers can start a finished animation again inside a size container
    const drawn = {}, watch = window.ResizeObserver ? new ResizeObserver(() => { if (!dead) { arrows(); under(); } }) : null;

    /* ---------- moving tiles ---------- */
    /** Puts a tile in a place, for tapping, dragging and the keyboard alike. */
    function put(t, z) {
      const s = V.step, a = A(); if (locked()) return; sel = null;
      if (s.type === 'match') { if (!s.reuse) for (const k in a) if (a[k] === t) delete a[k]; a[z] = t; say(s.left.find(x => x.id === z).t + ': ' + s.right.find(x => x.id === t).t); }
      else if (s.type === 'gap') { a[z] = t; say(t + ' is in the gap'); }
      else if (s.type === 'sort') { a[t] = z; say(s.items.find(x => x.id === t).t + ', in ' + s.cols.find(x => x.id === z).t); }
      changed(); redraw(); const n = body.querySelector('.cv-tray .cv-tok:not([disabled]),.cv-tok.loose:not([disabled])'); if (n && document.activeElement === body) n.focus({ preventScroll: true });
      if (s.type === 'sort') sortInView('.cv-tray');
    }
    function take(z) { const s = V.step, a = A(); if (locked()) return; if (s.type === 'sort' ? a[z] : a[z] !== undefined) { delete a[z]; changed(); say('Taken out'); } sel = null; redraw(); }
    /** What scrolls: the task, or on a low phone screen the film and the task together (canvas.css, .has-vid .cv-mid). */
    function scr() { return getComputedStyle(body).overflowY === 'visible' ? body.parentElement : body; }
    /** On a small screen the word bank can lie over the only empty gap: after a word is picked, bring a gap into sight. */
    function gapInView() { const k = body.querySelector('.cv-bank'); if (!k || !sel || sel.tok == null) return; const Z = [...body.querySelectorAll('.cv-zone:not(.in):not([disabled])')], b = scr().getBoundingClientRect(), hid = z => { const r = z.getBoundingClientRect(); return r.bottom > b.bottom - 6 ? r.bottom - b.bottom + 14 : r.top < k.getBoundingClientRect().bottom + 2 ? -1 : 0; }; if (!Z.length || Z.some(z => !hid(z))) return; for (let n = 0; n < 30 && hid(Z[0]) ; n++) { const t = scr().scrollTop, d = hid(Z[0]); scr().scrollTop += d > 0 ? Math.min(d, 60) : k.getBoundingClientRect().top > b.top + 2 ? 40 : -40; if (scr().scrollTop === t) break; } }
    function pickTok(t) { if (V.step.type === 'match' && !V.step.reuse && !(sel && sel.zone != null)) { const z = Object.keys(A()).find(k => A()[k] === t); if (z && !(sel && sel.tok === t)) { delete A()[z]; changed(); } } if (sel && sel.zone != null) return put(t, sel.zone); sel = sel && sel.tok === t ? null : { tok: t }; redraw(); gapInView(); if (sel) sortInView('.cv-cols'); if (sel) say('Chosen. Now choose its place.'); }
    /** The same for cards to sort, when their tray doesn't stay on top: first the columns, then the next card. */
    function sortInView(q) { if (V.step.type !== 'sort' || !body.querySelector('.cv-tray.flow')) return; const e = body.querySelector(q); if (e) scr().scrollTop += e.getBoundingClientRect().top - scr().getBoundingClientRect().top - 8; }
    function pickZone(z) { const s = V.step, a = A(); if (sel && sel.tok != null) return put(sel.tok, z); if (s.type === 'sort') return; if (a[z] !== undefined) return take(z); sel = sel && sel.zone === z ? null : { zone: z }; redraw(); if (sel) say('Now choose what goes here.'); }
    function line(id, from, to) { const a = A(), v = (a[id] || []).slice(); const [x] = v.splice(from, 1); if (to >= 0) v.splice(to, 0, x); if (v.length) a[id] = v; else delete a[id]; changed(); redraw(); const n = body.querySelector('[data-placed="' + CSS.escape(id) + '"][data-i="' + Math.min(Math.max(to, to < 0 ? from : 0), Math.max(0, v.length - 1)) + '"]') || body.querySelector('[data-add="' + CSS.escape(id) + '"]'); if (n) n.focus({ preventScroll: true }); }
    function add(id, i, at) { const a = A(), v = (a[id] || []).slice(); if (v.includes(i)) return; v.splice(at == null ? v.length : at, 0, i); a[id] = v; changed(); redraw(); const n = body.querySelector('[data-add="' + CSS.escape(id) + '"]') || body.querySelector('[data-placed="' + CSS.escape(id) + '"]'); if (n && document.activeElement === body) n.focus({ preventScroll: true }); }
    function rank(id, d) { const s = V.step, a = Array.isArray(L.a) ? L.a.slice() : s.items.map(x => x.id), i = a.indexOf(id), j = Math.max(0, Math.min(a.length - 1, i + d)); if (i === j) return; a.splice(i, 1); a.splice(j, 0, id); L.a = a; changed(); redraw(); say('Now number ' + (j + 1)); const b = body.querySelector('[data-id="' + CSS.escape(id) + '"][data-mv="' + (d < 0 ? -1 : 1) + '"]'); const t = b && !b.disabled ? b : body.querySelector('[data-id="' + CSS.escape(id) + '"]:not([disabled])'); if (t) t.focus({ preventScroll: true }); }

    /* dragging with a finger, a pen or the mouse; a short press without moving stays a tap */
    let block = 0;
    root.addEventListener('pointerdown', e => {
      block = 0;   // only the click that belongs to the drop itself is swallowed, never the next press
      if (e.button || drag || T) return; const b = e.target.closest('.cv-tok,.cv-rank>li[data-rank],.cv-lines [data-zone]'); if (!b || b.disabled || e.target.closest('[data-mv]') || locked() || (b.dataset.rank && !teach && V.results)) return;
      drag = { b, id: e.pointerId, x: e.clientX, y: e.clientY, on: false, touch: e.pointerType === 'touch', at: Date.now() };
    });
    function over(x, y) { const g = drag.g; g.hidden = true; const e = document.elementFromPoint(x, y); g.hidden = false; return e && root.contains(e) ? e : null; }
    function insertAt(lineEl, x, y) { const k = [...lineEl.querySelectorAll('.cv-tok:not(.lift)')]; for (let i = 0; i < k.length; i++) { const r = k[i].getBoundingClientRect(); if (y < r.top || (y <= r.bottom && x < r.left + r.width / 2)) return i; } return k.length; }
    addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', cancel); body.addEventListener('touchmove', e => { if (drag && drag.on) e.preventDefault(); }, { passive: false });
    function mv(e) {
      if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) {
        if (Math.hypot(dx, dy) < 7) return;
        const tray = drag.b.closest('.cv-tray'), side = tray && tray.scrollWidth > tray.clientWidth + 2;   // on a phone the tray scrolls sideways and the page up and down: only the other direction starts a drag
        if (drag.touch && (side ? Math.abs(dx) > Math.abs(dy) : scr().scrollHeight > scr().clientHeight + 2 && Math.abs(dy) > Math.abs(dx) * 1.6 && !drag.b.dataset.rank)) { drag = null; return; }
        const r = drag.b.getBoundingClientRect(); drag.on = true; drag.ox = drag.x - r.left; drag.oy = drag.y - r.top; const g = drag.g = drag.b.cloneNode(true); g.className = 'cv-tok cv-ghost'; g.removeAttribute('data-tok'); g.style.width = r.width / Z + 'px'; root.appendChild(g); drag.b.classList.add('lift'); root.classList.add('dragging'); try { root.setPointerCapture(drag.id); } catch (x) {}
      }
      e.preventDefault(); const R0 = root.getBoundingClientRect(); drag.g.style.transform = 'translate(' + (e.clientX - R0.left - drag.ox) + 'px,' + (e.clientY - R0.top - drag.oy) + 'px)' + (Z === 1 ? '' : ' scale(' + Z + ')');
      root.querySelectorAll('.hot').forEach(x => x.classList.remove('hot')); const t = target(e); if (t) t.classList.add('hot');
      drag.px = e.clientX; drag.py = e.clientY; edge(); if (!drag.t) drag.t = setInterval(edge, 30);
    }
    /** A tile that is held at the edge moves the task along, also while the hand is still. */
    function edge() {
      if (!drag || !drag.on) return; const s = scr(), b = s.getBoundingClientRect(), x = drag.px, y = drag.py; if (y < b.top + 20) s.scrollTop -= 7; else if (y > b.bottom - 20) s.scrollTop += 7;
      if (Z > 1) { if (x < b.left + 28) s.scrollLeft -= 7; else if (x > b.right - 28) s.scrollLeft += 7; }
    }
    function target(e) { const el = over(e.clientX, e.clientY), d = drag.b.dataset, s = V.step; if (!el) return null; if (d.lz !== undefined) { const l = el.closest('[data-ld]'); return l && l.querySelector('.cv-tok'); } if (V.step.lines) { const l = el.closest('[data-lw]'); return l && l.querySelector('.cv-zone'); } if (d.rank) return el.closest('li[data-rank]'); if (d.placed || d.add) { const l = el.closest('.cv-line,[data-back]'), id = d.placed || d.add; return l && (l.dataset.line === id || l.dataset.back === id) ? l : null; } const row = s.type === 'match' && el.closest('.cv-row'); return (row && row.querySelector('.cv-zone')) || el.closest(s.type === 'sort' ? '.cv-col' : '.cv-zone') || el.closest('[data-home]'); }
    function done() { clearInterval(drag.t); if (drag.g) drag.g.remove(); drag.b.classList.remove('lift'); root.classList.remove('dragging'); root.querySelectorAll('.hot').forEach(x => x.classList.remove('hot')); drag = null; if (later) { later = false; setTimeout(() => { if (!dead && V && V.open) redraw(); }, 0); } }
    function cancel(e) { if (drag && e.pointerId === drag.id) done(); }
    function up(e) {
      if (!drag || e.pointerId !== drag.id) return; if (!drag.on) { drag = null; return; }
      const t = target(e), d = drag.b.dataset, s = V.step, at = t && t.classList.contains('cv-line') ? insertAt(t, e.clientX, e.clientY) : 0; done(); block = Date.now(); if (locked()) return;
      if (d.rank) { if (t && t.dataset.rank !== d.rank) { const a = Array.isArray(L.a) ? L.a : s.items.map(x => x.id); rank(d.rank, a.indexOf(t.dataset.rank) - a.indexOf(d.rank)); } return; }
      if (d.add) { if (t && t.dataset.line) add(d.add, +d.i, at); return; } if (d.placed) { line(d.placed, +d.i, t && t.dataset.line ? at : -1); return; }
      if (!t) return; if (d.lz !== undefined) return put(t.dataset.tok, d.zone); if (t.dataset.home) { if (s.type === 'sort') take(d.tok); return; } put(d.tok, t.dataset.col || t.dataset.zone);
    }

    /* ---------- taps, typing, keys ---------- */
    root.addEventListener('click', e => {
      if (Date.now() - block < 350) { e.preventDefault(); e.stopPropagation(); return; }
      const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; if (d.m) return pressMedia(d.m);
      if (d.own) return own(d.own); if (d.tok !== undefined) return pickTok(d.tok); if (d.zone !== undefined) return pickZone(d.zone); if (d.add) return add(d.add, +d.i); if (d.placed) return line(d.placed, +d.i, -1); if (d.mv) return rank(d.id, +d.mv);
      if (d.card) return boss({ op: 'reveal', card: d.card, step: V.step.id }); if (d.secs) return boss({ op: 'timer', secs: +d.secs, t: d.t, step: V.step.id });
      if (d.close !== undefined) { const w = drawer === 'steps' ? 'list' : drawer === 'key' ? 'guide' : 'class'; openDrawer(drawer); const x = bar.querySelector('[data-b="' + w + '"]'); if (x) x.focus(); return; }
      if (d.tab) { drawer = d.tab; paintDrawer(true); const x = dr.querySelector('[data-tab="' + d.tab + '"]'); if (x) x.focus(); return paintBar(); }
      if (d.go) { openDrawer(drawer); return boss({ op: 'go', step: d.go }); } if (d.wait !== undefined) return boss({ op: 'wait', on: !V.wait }); if (d.single !== undefined) return boss({ op: 'single', on: !V.single }); if (d.regroup !== undefined) return boss({ op: 'regroup', step: V.step.id });
      if (d.quote) return boss({ op: 'show', uid: d.quote, step: V.step.id }); if (d.one) return boss({ op: 'reset', uid: d.one, step: V.step.id });
      if (d.over !== undefined || d.b === 'reset') { if (b.classList.contains('sure')) return (sureOf = ''), clearTimeout(sureT), (bar.dataset.h = ''), boss(d.b ? { op: 'reset', step: V.step.id } : { op: 'open', lesson: V.lesson.id, fresh: true }); armed(b, d.b ? 'Clear answers?' : 'Clear every answer? Tap again'); if (d.b) sureOf = V.step.id; say('Tap again to clear the answers'); clearTimeout(sureT); sureT = setTimeout(() => { sureOf = ''; bar.dataset.h = ''; paintBar(); if (dr) paintDrawer(); }, 3500); return; }
      if (d.pg !== undefined) return toPage(+d.pg); if (d.b === 'pgn') return toPage(pg + 1, true); if (d.b === 'fix') return toPage(pagesOf(V.step).findIndex(q => q.some(id => mk(id) === false)), true);
      if (d.b === 'prev' || d.b === 'next') return boss({ op: 'go', step: near(d.b === 'next' ? 1 : -1).id }); if (d.b === 'list') return openDrawer('steps'); if (d.b === 'class') return openDrawer('class'); if (d.b === 'guide') return openDrawer('key');
      if (d.long !== undefined) return boss({ op: 'plan', long: d.long === '1' }).then(v => v && say(v.long ? 'With extension.' : 'Core lesson.')); if (d.home) return boss({ op: 'home', step: d.home, on: b.getAttribute('aria-pressed') !== 'true' }).then(v => v && say('Changed.'));
      if (d.hw) return openHome(d.l, d.hw); if (d.b === 'homes') return homePage(); if (d.b === 'live') return o.leave ? o.leave() : openHome();
      if (d.b === 'show') return boss({ op: 'reveal', step: V.step.id, n: V.step.lines ? (V.shown || 0) + 1 : V.step.type === 'gap' ? (V.gapShown || 0) + 1 : undefined }); if (d.b === 'time') return boss({ op: 'timer', secs: V.timer && V.timer.step === V.step.id ? 0 : V.step.secs, step: V.step.id });
      if (d.b === 'check' || d.b === 'hand') { if (V.step.type === 'rank' && !Array.isArray(L.a)) L.a = V.step.items.map(x => x.id); return send('check').then(v => { if (v && L.m && d.b === 'check') { redraw(); const g = Object.values(L.m).filter(Boolean).length; say(g + ' of ' + count(V.step) + ' right.' + (V.mine.tries < 3 && g < count(V.step) ? ' Change the others and check again.' : '')); } }); } if (d.b === 'ready') return send('ready', { on: !V.mine.done });
    });
    root.addEventListener('input', () => { typed = Date.now(); });
    root.addEventListener('input', e => { const t = e.target; if (t.dataset.gap) { if (t.value.trim()) A()[t.dataset.gap] = t.value; else delete A()[t.dataset.gap]; if (mk(t.dataset.gap) !== undefined || t.classList.contains('no') || t.classList.contains('ok')) { t.classList.remove('ok', 'no'); const f = t.nextElementSibling; if (f && f.classList.contains('cv-fl')) f.remove(); } changed(); sig = ''; paintBar(); const own = body.querySelector('.cv-own-bar'); if (own) own.outerHTML = ownBar(V.step); } else if (t.classList.contains('cv-ta')) { L.a = t.value; changed(); const n = (t.value.trim().match(/\S+/g) || []).length; body.querySelector('.cv-wc').textContent = n + (V.step.words ? ' of about ' + V.step.words : '') + ' words'; paintBar(); } });
    root.addEventListener('change', e => { const t = e.target; if (t.dataset.ch) { A()[t.dataset.ch] = +t.value; changed(); redraw(); } else if (t.dataset.poll !== undefined) { L.a = +t.value; changed(); redraw(); } });
    root.addEventListener('keydown', e => {
      const t = e.target, d = t.dataset || {}; if (zoomKey(e)) { e.stopPropagation(); return; } if (e.key === 'Escape') { if (sel) { sel = null; redraw(); e.stopPropagation(); } else if (drawer) { const w = drawer === 'steps' ? 'list' : drawer === 'key' ? 'guide' : 'class'; openDrawer(drawer); const x = bar.querySelector('[data-b="' + w + '"]'); if (x) x.focus(); e.stopPropagation(); } return; }
      if (d.placed && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { const v = A()[d.placed], i = +d.i, j = i + (e.key === 'ArrowLeft' ? -1 : 1); if (j >= 0 && j < v.length) line(d.placed, i, j); e.preventDefault(); }
      if ((d.zone !== undefined || d.placed || d.tok !== undefined) && (e.key === 'Delete' || e.key === 'Backspace')) { if (d.placed) line(d.placed, +d.i, -1); else if (d.zone !== undefined && V.step.type !== 'sort') take(d.zone); else if (V.step.type === 'sort') take(d.tok); e.preventDefault(); }
      if (e.key === 'Enter' && d.gap) { const all = [...body.querySelectorAll('[data-gap]')], n = all[all.indexOf(t) + 1]; if (n) n.focus(); e.preventDefault(); }
      e.stopPropagation();   // the slides' own keys stay out of the lesson
    });

    /* ---------- video and podcasts, inside the lesson ----------
       The player stands beside the step and not in it, so it goes on playing while answers are saved and drawn. When the teacher
       starts, stops or moves it, everybody's player does the same (view.play: where it was, and when). Volume, and a pause of
       one's own, stay with each person. The provider's own player is used as it is, with nothing on top of it. */
    const vid = root.querySelector('.cv-vid'), pod = root.querySelector('.cv-pod'); let P = null;
    const mmss = n => { n = Math.max(0, Math.round(n || 0)); return clock(n); }, loud = () => { const v = store.get('ifc:cv:vol'); return v == null ? 80 : v; };
    const YT_WHY = { 2: 'The address of this video is wrong.', 5: 'This browser cannot play the video.', 100: 'This video is no longer on YouTube.', 101: 'The owner does not allow this video outside YouTube.', 150: 'The owner does not allow this video outside YouTube.', 153: 'YouTube did not accept this page.' };
    const credit = m => '<p class="cv-by"><b>' + esc(m.title || '') + '</b>' + (m.by ? ' ' + esc(m.by) : '') + (m.end ? ' · ' + mmss(m.start || 0) + ' to ' + mmss(m.end) : '') + '</p>';
    const volume = () => '<label class="cv-vol">' + svg('<path d="M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6"/>') + '<input type="range" min="0" max="100" step="5" value="' + loud() + '" aria-label="Volume, only for you" data-vol></label>';
    function player(v) {
      const m = v && v.open && v.step.media, id = m ? v.lesson.id + '|' + v.step.id : '';
      if (P && P.id !== id) { P.end(); P = null; vid.hidden = pod.hidden = true; vid.innerHTML = pod.innerHTML = ''; inn.classList.remove('has-vid'); }
      if (!m) return; if (!P) { P = m.kind === 'youtube' ? tube(m) : m.kind === 'video' ? film(m) : m.kind === 'podcast' ? cast(m) : frame(m); P.id = id; P.n = 0; paintOpen(); }   // the step was drawn while the last podcast was still open
      if (v.play && v.play.step === v.step.id && v.play.n !== P.n) { const first = !P.n; P.n = v.play.n; P.want = v.play; if (!teach || first) follow(); }
    }
    /** Where everybody should be now. */
    const should = () => { const w = P.want; return w.pos + (w.on ? Math.max(0, (Date.now() + skew - w.at) / 1000) : 0); };
    function follow() {
      if (!P || !P.want || !P.ready) return; const w = P.want, m = P.m, to = should(); if (m.end && to >= m.end) { P.pause(); return; }
      if (P.open && w.on) P.open(); if (Math.abs(P.time() - to) > 1.2) P.seek(to); w.on ? P.play() : P.pause(); clearTimeout(P.t);
      if (w.on) P.t = setTimeout(() => { if (!P || P.want !== w) return; mediaSay(P.playing() ? '' : P.asked ? 'It is still not playing. The provider may be slow or blocked on this internet connection.' + (teach ? ' Your notes say what to do without it.' : ' Your teacher can help.') : teach ? 'It has not started yet. One tap may help.' : 'The class is listening now. Your browser needs one tap to start the sound.', !P.playing()); if (P.playing() && Math.abs(P.time() - should()) > 1.5) P.seek(should()); }, 2200); else mediaSay('');   // a browser may refuse to start sound without a tap
    }
    function mediaSay(t, join) { const e = root.querySelector('.cv-msay'); if (!e) return; const h = t ? '<span>' + esc(t) + '</span>' + (join ? '<button type="button" class="cv-b" data-m="join">Join in</button>' : '') : ''; if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } }
    /** The teacher's player moved: everybody else's follows. Small steps of the clock are not news. */
    function lead(on) { if (!teach || !P) return; const pos = P.time(), w = P.want; if (w && w.on === on && Math.abs(should() - pos) < 1.2) return; P.want = { on, pos, at: Date.now() + skew }; clearTimeout(P.lt); P.lt = setTimeout(() => { if (P) boss({ op: 'play', step: V.step.id, on, pos: P.time() }).then(v => { if (v && v.play && P) P.n = v.play.n; }); }, 120); }
    function pressMedia(k) {
      if (!P) return; if (k === 'join') { P.asked = true; follow(); if (P.want && P.want.on) P.play(); mediaSay(''); return; }
      if (k === 'open') { P.open(); return pod.querySelector('button').focus(); } if (k === 'close') { P.pause(); P.shut = true; pod.hidden = true; paintOpen(); const b = body.querySelector('[data-m=open]'); if (b) b.focus(); return; }
      if (k === 'toggle') { P.playing() ? P.pause() : P.play(); return; } if (k === 'again') { P.seek(P.m.start || 0); P.play(); if (teach) { P.want = null; lead(true); } return; } if (k === 'back' || k === 'fwd') { P.seek(Math.max(P.m.start || 0, P.time() + (k === 'back' ? -10 : 10))); if (teach) lead(P.playing()); }
    }
    root.addEventListener('input', e => { if (e.target.dataset.vol !== undefined) { store.set('ifc:cv:vol', +e.target.value); if (P && P.vol) P.vol(+e.target.value); } if (e.target.dataset.seek !== undefined && P) { P.seek(+e.target.value); if (teach) lead(P.playing()); } });
    let ytLoading = null;
    function ytApi() { return ytLoading = ytLoading || new Promise((yes, no) => { if (window.YT && YT.Player) return yes(); const was = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { if (was) was(); yes(); }; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { ytLoading = null; no(); }; document.head.appendChild(s); setTimeout(no, 12000); }); }
    function tube(m) {
      let y = null, st = -1; inn.classList.add('has-vid'); vid.hidden = false; vid.innerHTML = '<div class="cv-yt"><div></div></div><div class="cv-vb">' + credit(m) + (teach ? '<button type="button" class="cv-b soft" data-m="again">' + I.reset + '<span>From the start</span></button>' : '') + volume() + '</div><div class="cv-msay" role="status"></div>';
      const me = { m, ready: false, time: () => y && me.ready ? y.getCurrentTime() || 0 : 0, playing: () => st === 1 || st === 3, play: () => y && y.playVideo(), pause: () => y && y.pauseVideo(), seek: s => y && y.seekTo(s, true), vol: n => y && y.setVolume && y.setVolume(n), end() { clearTimeout(me.t); clearTimeout(me.lt); me.gone = true; try { y && y.destroy(); } catch (e) {} } };
      const bad = t => { if (!me.gone && P === me) mediaSay(t + (teach ? ' Use the text or your own voice, and tell the director which lesson it was.' : ' Your teacher can help.')); };
      ytApi().then(() => { if (me.gone) return; y = new YT.Player(vid.querySelector('.cv-yt>div'), { host: 'https://www.youtube-nocookie.com', videoId: m.id, width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0, start: Math.floor(m.start || 0), end: m.end ? Math.ceil(m.end) : undefined, cc_load_policy: m.captions ? 1 : undefined, cc_lang_pref: 'en', origin: location.origin },
        events: { onReady() { if (me.gone) return; me.ready = true; me.vol(loud()); const f = vid.querySelector('iframe'); if (f) f.title = 'Video: ' + (m.title || ''); follow(); }, onStateChange(e) { st = e.data; if (me.gone) return; if (st === 1) { mediaSay(''); lead(true); } if (st === 2 || st === 0) lead(false); }, onError(e) { bad(YT_WHY[e.data] || 'The video did not open.'); } } }); }, () => bad('YouTube does not open on this internet connection.'));
      return me;
    }
    /** A film file from a publisher who gives it free (Voice of America): the browser plays it, with its own buttons. It stops at the end of the clip. */
    function film(m) {
      inn.classList.add('has-vid'); vid.hidden = false; vid.innerHTML = '<div class="cv-yt"><video controls playsinline preload="metadata"></video></div><div class="cv-vb">' + credit(m) + (teach ? '<button type="button" class="cv-b soft" data-m="again">' + I.reset + '<span>From the start</span></button>' : '') + volume() + '</div><div class="cv-msay" role="status"></div>';
      const a = vid.querySelector('video'), from = m.start || 0; a.setAttribute('aria-label', 'Video: ' + (m.title || '')); a.volume = loud() / 100;
      const me = { m, ready: false, time: () => me.ready ? a.currentTime : from, playing: () => !a.paused, play() { const p = a.play(); if (p) p.catch(() => {}); }, pause: () => a.pause(), seek(s) { if (me.ready) a.currentTime = s; }, vol: n => { a.volume = n / 100; }, end() { clearTimeout(me.t); clearTimeout(me.lt); me.gone = true; a.pause(); a.removeAttribute('src'); a.load(); } };
      a.addEventListener('loadedmetadata', () => { if (me.gone) return; me.ready = true; if (from) a.currentTime = from; follow(); });
      a.addEventListener('play', () => { if (m.end && a.currentTime >= m.end - .3) a.currentTime = from; });
      a.addEventListener('timeupdate', () => { if (m.end && a.currentTime >= m.end && !a.paused) a.pause(); });
      a.addEventListener('playing', () => { if (me.gone) return; mediaSay(''); lead(true); }); a.addEventListener('pause', () => { if (!me.gone && !a.seeking) lead(false); }); a.addEventListener('seeked', () => { if (!me.gone && P === me && P.want) lead(!a.paused); });
      a.addEventListener('error', () => { if (!me.gone && P === me) mediaSay('The film did not open on this internet connection.' + (teach ? ' Read the script aloud, and tell the director which lesson it was.' : ' Your teacher can help.')); });
      a.src = m.src; return me;
    }
    function paintOpen() { const e = body.querySelector('.cv-openpod'); if (e) e.hidden = !(P && P.shut !== false); }
    function cast(m) {
      const own = !/^https:/.test(m.src), a = new Audio(); a.preload = 'metadata'; a.src = own ? mediaOf(m.src) : m.src; a.volume = loud() / 100; const from = m.start || 0;
      pod.innerHTML = '<button type="button" class="cv-ib play" data-m="toggle" aria-label="Play">' + PLAY + '</button><button type="button" class="cv-ib" data-m="back" aria-label="Back 10 seconds">' + I.reset + '</button><div class="cv-pm">' + credit(m) + '<div class="cv-ps"><span class="cv-pt1">0:00</span><input type="range" data-seek aria-label="Place in the podcast" min="' + from + '" max="' + (m.end || from + 60) + '" step="1" value="' + from + '"><span class="cv-pt2"></span></div></div>' + volume() + '<button type="button" class="cv-ib" data-m="close" aria-label="Close the podcast">' + I.x + '</button><div class="cv-msay" role="status"></div>';
      const sk = pod.querySelector('[data-seek]'), me = { m, shut: true, ready: true, time: () => a.currentTime || from, playing: () => !a.paused, play() { me.open(); if (a.currentTime < from) a.currentTime = from; const p = a.play(); if (p) p.catch(() => {}); }, pause: () => a.pause(), seek(s) { if (a.readyState) a.currentTime = s; else a.addEventListener('loadedmetadata', () => { a.currentTime = me.want && P === me ? should() : s; }, { once: true }); show(); }, vol: n => { a.volume = n / 100; }, open() { me.shut = false; pod.hidden = false; paintOpen(); }, end() { clearTimeout(me.t); clearTimeout(me.lt); me.gone = true; a.pause(); a.removeAttribute('src'); a.load(); } };
      const show = () => { if (me.gone) return; const t = me.time(); sk.value = t; sk.setAttribute('aria-valuetext', mmss(t)); pod.querySelector('.cv-pt1').textContent = mmss(t - from); pod.querySelector('.cv-pt2').textContent = mmss((m.end || a.duration || 0) - from); }, btn = () => { const b = pod.querySelector('[data-m=toggle]'); b.innerHTML = a.paused ? PLAY : PAUSE; b.setAttribute('aria-label', a.paused ? 'Play' : 'Pause'); };
      a.addEventListener('loadedmetadata', () => { if (!m.end) sk.max = Math.floor(a.duration) || 60; if (!a.currentTime && from) a.currentTime = from; show(); }); a.addEventListener('timeupdate', () => { if (m.end && a.currentTime >= m.end && !a.paused) a.pause(); show(); });
      a.addEventListener('playing', () => { if (me.gone) return; btn(); mediaSay(''); lead(true); }); a.addEventListener('pause', () => { if (me.gone) return; btn(); lead(false); }); a.addEventListener('error', () => { if (!me.gone && P === me) { me.open(); mediaSay('The podcast did not open.' + (teach ? ' Read the script aloud, and tell the director which lesson it was.' : ' Your teacher can help.')); } }); setTimeout(show, 0);
      return me;
    }
    /** A podcast that may be played only in the provider's own small player: everybody starts it themselves. */
    function frame(m) { const no = () => {}, me = { m, shut: true, ready: false, time: () => 0, playing: () => false, play: no, pause: no, seek: no, open() { me.shut = false; pod.hidden = false; if (!pod.querySelector('iframe')) pod.querySelector('.cv-fr').innerHTML = '<iframe' + (h => h ? ' style="height:' + h + 'px"' : '')(/libsyn/.test(m.src) ? 128 : /omny\.fm/.test(m.src) ? 180 : /storycorps/.test(m.src) ? 200 : /npr\.org/.test(m.src) ? 290 : 0) + ' src="' + esc(m.src) + '" title="' + esc('Podcast: ' + (m.title || '')) + '" allow="encrypted-media; autoplay" loading="lazy"></iframe>'; paintOpen(); }, end: no }; pod.innerHTML = '<div class="cv-pm cv-own">' + credit(m) + '<p class="cv-by">Press play yourself.</p><div class="cv-fr"></div></div><button type="button" class="cv-ib" data-m="close" aria-label="Close the podcast">' + I.x + '</button>'; const shut = me.pause; me.pause = () => { shut(); const f = pod.querySelector('.cv-fr'); if (f) f.innerHTML = ''; }; return me; }

    /* ---------- staying up to date ---------- */
    const online = () => { flush(); if (!homeList) load(); }, seen = () => { if (!document.hidden) online(); }; addEventListener('online', online); document.addEventListener('visibilitychange', seen);
    /* The live connection says when something changed. Without it (or when a message was lost) this asks by itself: often only while there is no live connection. */
    let asked = Date.now(); const clockT = teach ? setInterval(used, 5000) : 0; pollT = setInterval(() => { const up = o.live && o.live() && !lost; if (document.hidden || Date.now() - asked < (up ? 20000 : 2900)) return; asked = Date.now(); if (!homeList) load(); }, 1000);
    if (o.home) homePage(); else load();
    return { poke(rev) { if (homeList || HW || rev && V && V.open && rev <= V.rev) return; load(); }, stop() { dead = true; if (watch) watch.disconnect(); removeEventListener('mousemove', panMove); removeEventListener('mouseup', panEnd); clearInterval(clockT); player(null); clearTimeout(tickT); clearInterval(pollT); clearTimeout(saveT); clearTimeout(nudgeT); removeEventListener('online', online); document.removeEventListener('visibilitychange', seen); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); if (dr) dr.remove(); root.innerHTML = ''; }, view: () => V, slides: o.slides, v: VER,
      /** Somebody is in the middle of something here: moving a tile, typing, listening, an answer on its way, homework, an opinion task tried out. Then a newer player waits. */
      busy: () => !!(drag || checking || sending || busy || sel || Object.keys(pend).length || HW || homeList || tryIt && V && V.open && tryIt === tkey(V) || P && (P.playing() || P.want && P.want.on || P.shut === false) || Date.now() - typed < 4000) };
  }
  window.IFCanvas = { mount, v: VER, needs: 4 };   // needs: raise it, with CVFIT in me/app.js, when mount asks the page for something new
})();
