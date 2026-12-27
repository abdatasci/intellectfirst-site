/* Star Karts: the page around the race. Menu, steering, question cards over the lanes, results. The rules are in sim.js, the pictures in view3d.js and view2d.js,
   the class race in live.js. Saves only on this device (starkarts.v1); it never writes a score or a lesson to the site. */
import { Race, LEVELS, PLACES, robot, laneOf } from './sim.js'; import { LANES, HALF, clamp } from './track.js'; import { DRIVERS, LANE } from './data.js'; import { pool, deck, dress, lean } from './questions.js'; import { klass } from './live.js';
const $ = s => document.querySelector(s), esc = IFG.esc, Q = new URLSearchParams(location.search), KEY = 'starkarts.v1', cue = k => IFG.sound.cue(k);
const PLACE = { park: 'City park', wood: 'Woodland', sea: 'Seaside', snow: 'Snowy village' };
const S = Object.assign({ driver: 'maya', place: 'park', level: 'starters', calmTime: 0, stars: 0, races: 0, best: {}, had: {} }, IFG.store.get(KEY, {})); const keep = () => IFG.store.set(KEY, S);
if (LEVELS[Q.get('level')]) S.level = Q.get('level'); if (PLACES.includes(Q.get('place'))) S.place = Q.get('place');
const calm = () => IFG.calm(), flat = IFG.flat() || !IFG.webgl2(), G = { S, DRIVERS, PLACE, LEVELS, PLACES, $, esc, keep, lean, word: w => window.IFG_WORD(w) }; let view = null, R = null, cast = null, run = null, last = 0, still = false, content, banks, bank = {}, ears = {}, motor = null, wake = null, asked = null, verdictT = 0;

/* ---------- what is needed for a race ---------- */
const json = async u => { const r = await fetch(u); if (!r.ok) throw Error(u + ' ' + r.status); return r.json(); };
async function voices(lv) {   // which words of this level have a saved recording; the game never asks for a new one
  if (ears[lv] || !(IFG.settings.get('voice') > 0)) return ears[lv] || (() => false); const ok = {}, late = new Promise(f => setTimeout(f, 2600)), L = content.words.map(w => w.w).sort(() => Math.random() - .5).slice(0, 16).concat(lv === 'starters' ? [] : content.heard.map(q => q[0]).sort(() => Math.random() - .5).slice(0, 8)); let more = () => false;
  await Promise.race([Promise.all([IFPic.heard(banks, LEVELS[lv].name, 20).then(f => { more = f; }), ...L.map(t => IFPic.canSay(t).then(y => { if (y) ok[t] = 1; }))]), late]).catch(() => {}); return ears[lv] = t => !!ok[t] || more(t);
}
G.questions = async (lv, n, seed) => {
  if (!bank[lv]) bank[lv] = await json(`/live/bank/${lv}.json`).catch(() => ({ items: [] })); const canSay = await voices(lv), items = bank[lv].items || bank[lv];
  return deck(lv, n, { banks, content, pool: pool(lv, content, Array.isArray(items) ? items : [], canSay), B: IFBank, IFPic, seed, now: Date.now(), history: [S.had], canSay });
};
const art = src => new Promise(ok => { if (!src) return ok(); const i = new Image(); i.onload = i.onerror = ok; i.src = src; });
G.open = async qs => { const L = qs.map(q => dress(q, G.word)); await Promise.race([Promise.all(L.flatMap(q => [q.big, ...q.o.map(o => o.pic)]).map(art)), new Promise(f => setTimeout(f, 5000))]); return L; };
let making = null; const viewer = () => making = making || (flat ? import('./view2d.js').then(async m => { await m.ready; return m.View; }) : import('./view3d.js').then(m => m.View)).catch(e => { making = null; throw e; });

/* ---------- menu ---------- */
const star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffc92e" stroke="#a86a00" stroke-width="1.2" d="m12 2.500 2.900 6.300 6.900.8-5.100 4.700 1.400 6.800L12 17.700l-6.100 3.400 1.400-6.800L2.200 9.600l6.900-.8z"/></svg>'; G.star = star;
const group = (id, L, on, html, pick) => { const n = $(id); n.innerHTML = L.map(k => `<button type="button" class="ifg-pick" role="radio" aria-checked="${k === on()}" tabindex="${k === on() ? 0 : -1}" data-k="${k}">${html(k)}</button>`).join(''); const B = [...n.children]; B.forEach(b => b.onclick = () => { pick(b.dataset.k); keep(); cue('tick'); IFG.haptic('tap'); B.forEach(c => { c.setAttribute('aria-checked', c === b); c.tabIndex = c === b ? 0 : -1; }); paint(); }); n.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const t = B[(B.indexOf(document.activeElement) + d + B.length) % B.length]; t.focus(); t.click(); }; };
const paint = () => { const d = DRIVERS.find(k => k.id === S.driver); $('#hero').src = `art/front-${S.driver}.webp`; $('#hname').innerHTML = `<b>${d.name}</b> <span>${d.from}</span>`; document.body.style.setProperty('--place', `url(art/place-${S.place}.webp)`); $('#total').innerHTML = star + `<span>${S.stars}</span>`; $('#total').setAttribute('aria-label', S.stars + ' stars'); $('#ease').setAttribute('aria-checked', !!S.calmTime); };
function menu() {
  stop(); document.body.className = 'ifg menu'; $('#menu').hidden = false; $('#game').hidden = true; $('#res').hidden = true;
  group('#levels', Object.keys(LEVELS), () => S.level, k => `<b>${LEVELS[k].name}</b>`, k => { S.level = k; }); group('#drivers', DRIVERS.map(d => d.id), () => S.driver, k => `<img src="art/face-${k}.webp" alt="" width="96" height="96"><b>${DRIVERS.find(d => d.id === k).name}</b>`, k => { S.driver = k; }); group('#places', PLACES, () => S.place, k => `<img src="art/place-${k}.webp" alt="" width="320" height="200"><b>${PLACE[k]}</b>`, k => { S.place = k; }); paint(); $('#go').disabled = false;
}
G.menu = menu; $('#ease').onclick = () => { S.calmTime = S.calmTime ? 0 : 1; keep(); cue('tick'); paint(); }; $('#set').onclick = () => IFG.settings.open(['view']); $('#class').onclick = () => K.sheet();

/* ---------- a race ---------- */
async function solo() { const b = $('#go'); b.disabled = true; const L = LEVELS[S.level], seed = Math.random() * 1e9 | 0; try { const raw = await G.questions(S.level, L.gates, seed), qs = await G.open(raw); if (qs.length < L.gates) throw Error('questions'); const rest = DRIVERS.filter(d => d.id !== S.driver).sort(() => Math.random() - .5).slice(0, 3); await G.race({ level: S.level, place: S.place, seed, qs, raw, ease: S.calmTime ? 1.45 : 1, rivals: rest.map(d => ({ driver: d.id, name: d.name })) }); } catch (e) { console.error(e); b.disabled = false; IFG.note(navigator.onLine === false ? 'You are offline. Open the game once with internet first.' : 'The race did not start. Please try again.'); } }
$('#go').onclick = solo;
/* o: level, place, seed, qs, raw, ease, rivals: [{driver, name}] or field: [{pid, name, driver, slot}] with slot and live: hooks of a class race */
G.race = async o => {
  const View = await viewer(); stop(); run = o; R = new Race(o); if (o.back) R.resume(o.back); cast = { me: { driver: o.driver || S.driver, name: '' }, rivals: o.field || o.rivals };
  document.body.className = 'ifg race'; $('#menu').hidden = true; $('#res').hidden = true; $('#game').hidden = false; hide(); if (!view) { const c = $('#c'); view = new View(c, { quality: IFG.quality(), calm: calm(), still }); if (!flat) IFG.guard(c); } view.o.calm = calm(); view.size(); view.load(R, cast); if (R.gate) view.gate(R.gate);
  $('#trk').innerHTML = R.gates.map(g => `<i style="left:${g / R.length * 100}%"></i>`).join('') + cast.rivals.slice(0, 11).map((c, i) => `<img src="art/face-${c.driver}.webp" alt="" data-i="${i}">`).join('') + `<img class="me" src="art/face-${cast.me.driver}.webp" alt="">`; $('#stars').innerHTML = star + '<b>' + R.me.stars + '</b>'; $('#big').textContent = ''; IFG.input.clear(); aim = null; drag = null; motor = IFG.sound.engine(); try { wake = navigator.wakeLock && await navigator.wakeLock.request('screen'); } catch (e) {}
  hint(); $('#c').focus({ preventScroll: true }); last = performance.now(); if (!still) requestAnimationFrame(loop);
};
function stop() { R = null; if (motor) { motor.stop(); motor = null; } if (wake) { try { wake.release(); } catch (e) {} wake = null; } }
let paused = false, aim = null, drag = null, hudT = 0;
function loop(t) { if (!R || still) return; const dt = Math.min(.05, (t - last) / 1000); last = t; IFG.input.poll(true); if (!paused) tick(dt); if (R) requestAnimationFrame(loop); }
function tick(dt, inp) {
  const sp = run.live ? 1 : IFG.settings.get('speed') / 100, d = dt * sp; let i = inp || {}; if (!inp) { let x = IFG.input.x(); if (drag && drag.moved) x = clamp((drag.u - R.me.u) * .9, -1, 1); i.x = x; if (x) aim = null; if (aim != null) { i.lane = aim; aim = null; } }
  const E = R.step(d, i); for (const e of E) on(e); if (!R) return; if (run.live) run.live.tick(R); view.frame(R, d); if (motor) motor.set(clamp(R.me.v / 34), R.me.turbo > 0 ? 1 : .3);
  if (asked) { const l = laneOf(R.me.u); if (asked.lane !== l) { asked.lane = l; [...$('#lanes').children].forEach((b, k) => b.classList.toggle('on', k === l)); } $('#left').style.setProperty('--v', clamp((asked.g.s - R.me.s) / asked.len)); }
  if ((hudT -= dt) < 0) { hudT = .15; const L = R.length; $('#trk .me').style.left = clamp(R.me.s / L) * 100 + '%'; document.querySelectorAll('#trk [data-i]').forEach(n => { n.style.left = clamp(R.rivals[n.dataset.i].s / L) * 100 + '%'; }); const p = R.rank(); if ($('#rank').dataset.p !== '' + p) { $('#rank').dataset.p = p; $('#rank').innerHTML = `<b>${p}</b><sup>${['st', 'nd', 'rd'][p - 1] || 'th'}</sup>`; $('#rank').setAttribute('aria-label', 'Place ' + p); } }
}
const flash = (t, ms = 900) => { const b = $('#big'); b.textContent = t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); clearTimeout(flash.t); flash.t = setTimeout(() => { b.textContent = ''; }, ms); };
function on([n, a, b]) {
  if (n === 'count') { flash(a); cue('count'); } else if (n === 'go') { flash('Go!'); cue('go'); }
  else if (n === 'star') { cue(b ? 'gem' : 'tick'); $('#stars b').textContent = R.me.stars; view.fx('star'); if (b) flash('+3', 600); }
  else if (n === 'bump') { cue('bump'); IFG.haptic('hit'); } else if (n === 'skip') cue('boost');
  else if (n === 'ask') ask(a); else if (n === 'right' || n === 'wrong') verdict(n, a, b);
  else if (n === 'finish') { cue('win'); IFG.sound.cheer(1); IFG.haptic('win'); view.fx('finish'); flash('Finish!', 1600); const r = R, me = run; hide(); setTimeout(() => { if (R === r) results(r, a, me); }, still ? 0 : 2300); if (run.live) run.live.finished(R); }
}

/* ---------- the question: three big cards over three lanes in the same colours ---------- */
function ask(g) {
  clearTimeout(verdictT); const q = g.q, pics = q.o.some(o => o.pic), box = $('#ask'); asked = { g, lane: -1, len: g.s - R.me.s }; view.fx('ask', g); box.className = (pics ? 'pics' : 'words') + (q.big ? ' big' : ''); $('#kick').textContent = g.retry ? 'One more try' : q.label; $('#q').innerHTML = esc(q.p).replace(/___([,.?!]*)/g, '<span class="nb"><i class="gap"><span>blank</span></i>$1</span>'); $('#focal').hidden = !q.big; if (q.big) $('#focal').src = q.big; else $('#focal').removeAttribute('src');
  const n = $('#lanes'); n.innerHTML = q.o.map((o, i) => `<button type="button" class="ln" style="--l:${LANE[i]}" data-i="${i}" ${i === g.shut ? 'disabled' : ''} aria-label="${o.pic ? (q.names ? esc(o.t) : 'Picture ' + (i + 1)) : esc(o.t)}">${o.pic ? `<img src="${esc(o.pic)}" alt="" draggable="false">` : ''}<span>${o.pic && !q.names && i !== g.shut ? '' : esc(o.t)}</span></button>`).join(''); [...n.children].forEach(b => { b.onclick = () => { aim = +b.dataset.i; cue('press'); IFG.haptic('tap'); }; const im = b.querySelector('img'); if (im) im.onerror = () => { im.remove(); b.querySelector('span').textContent = q.o[b.dataset.i].t; }; });
  const s = $('#say'); s.hidden = true; $('#fb').textContent = ''; box.hidden = false; document.body.classList.add('asking'); if (q.play) IFPic.canSay(q.play).then(y => { if (!asked || asked.g !== g) return; if (y) { s.hidden = false; s.onclick = () => IFPic.say(q.play); if (IFG.settings.get('voice') > 0) IFPic.say(q.play); } else if (/^hear/.test(q.kind)) { $('#q').textContent = q.kind === 'hear' ? IFPic.which(q.say) : q.say; $('#kick').textContent = 'Find the picture'; } });
}
function hide() { asked = null; $('#ask').hidden = true; document.body.classList.remove('asking'); }
function verdict(n, g, more) {
  const q = g.q, c = q.o[g.pick], B = [...$('#lanes').children], right = q.o[q.a], name = i => { if (B[i]) B[i].querySelector('span').textContent = q.o[i].t; }; view.fx('answer'); asked = null; if (R.gate) view.gate(R.gate); const thing = o => o.pic || q.big ? 'That’s ' + IFPic.said(o.t) + '.' : ''; let t;
  if (n === 'right') { name(q.a); B.forEach((b, i) => b.classList.add(i === q.a ? 'ok' : 'off')); t = (g.retry ? 'Good try! ' : ['Yes! ', 'Great! ', 'Super! '][g.i % 3]) + (thing(right) || right.t + '.'); cue('ok'); setTimeout(() => cue('boost'), 160); IFG.haptic('win'); view.fx('right'); if (q.say && q.kind !== 'heard' && IFG.settings.get('voice') > 0) IFPic.say(q.say); $('#stars b').textContent = R.me.stars; if (R.me.streak >= 3 && !g.retry) IFG.sound.cheer(.5); }
  else { name(g.pick); B[g.pick] && B[g.pick].classList.add('no'); cue('no'); IFG.haptic('no'); if (more) t = (thing(c) || 'Not this one.') + ' Try again!'; else { name(q.a); B[q.a].classList.add('ok'); t = 'It’s ' + (right.pic || q.big ? IFPic.said(right.t) : '“' + right.t + '”') + '. You’ll get it next time!'; } }
  $('#fb').textContent = t; $('#ask').className += ' done ' + n; if (run.raw && run.raw[g.i]) { const r = run.raw[g.i]; if (r.card && !g.retry) IFPic.mark(LEVELS[run.level].name, r.card); S.had = IFBank.mark(S.had, [r.id], Date.now()); }
  if (run.live) run.live.answer(g); clearTimeout(verdictT); verdictT = setTimeout(() => { if (!asked) hide(); }, n === 'right' ? 1500 : 2100);
}

/* ---------- steering ---------- */
IFG.input.use({ left: ['ArrowLeft', 'a', 'ф'], right: ['ArrowRight', 'd', 'в'], pause: ['Escape', 'p', 'з'] }); IFG.pad($('#pl'), 'left'); IFG.pad($('#pr'), 'right'); addEventListener('keydown', e => { if (R && !paused && /^[123]$/.test(e.key) && !document.querySelector('dialog[open]')) { aim = +e.key - 1; } if (R && e.key.toLowerCase() === 'r' && asked && !$('#say').hidden) $('#say').click(); });
const cv = $('#c'); cv.addEventListener('pointerdown', e => { if (!R) return; drag = { id: e.pointerId, x: e.clientX, u: R.me.u, u0: R.me.u, moved: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} IFG.input.last = 'touch'; }); cv.addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId) return; const d = e.clientX - drag.x; if (Math.abs(d) > 8) { drag.moved = 1; aim = null; } drag.u = clamp(drag.u0 + d / Math.min(innerWidth, 620) * HALF * 3.4, -HALF + .8, HALF - .8); });
const lift = e => { if (!drag || drag.id !== e.pointerId) return; if (!drag.moved && R && e.type === 'pointerup') { const x = e.clientX / innerWidth; aim = clamp(laneOf(R.me.u) + (x < .4 ? -1 : x > .6 ? 1 : 0), 0, 2); } drag = null; }; cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift);
const hint = () => { const h = $('#hint'); h.hidden = S.races > 2; h.innerHTML = matchMedia('(pointer:coarse)').matches ? 'Slide your finger, or press the arrows' : `<span class="ifg-key">←</span> <span class="ifg-key">→</span> to steer, <span class="ifg-key">1</span> <span class="ifg-key">2</span> <span class="ifg-key">3</span> to choose a lane`; clearTimeout(hint.t); hint.t = setTimeout(() => { h.hidden = true; }, 9000); };
function pause() { if (!R || paused || document.querySelector('dialog[open]')) return; paused = !run.live; if (motor) motor.set(0, 0); const d = IFG.sheet(run.live ? 'Star Karts' : 'Paused', b => { const add = (t, f, c = '') => { const x = IFG.el('button', 'ifg-btn ' + c, t); x.type = 'button'; x.onclick = () => { d.close(); f && f(); }; b.appendChild(x); }; b.className = 'stack'; add('Continue', null, 'ifg-go'); if (!run.live) add('Start again', solo); add('Settings', () => { paused = !run.live; IFG.settings.open(['view', 'speed'], () => { paused = false; last = performance.now(); if (view) view.o.calm = calm(); }); }); add(run.live ? 'Leave the class race' : 'Menu', () => { if (run && run.live) run.live.leave(); menu(); }); }, () => { paused = false; last = performance.now(); }); }
G.pause = pause; $('#pause').onclick = pause; IFG.input.on('pause', pause); document.addEventListener('visibilitychange', () => { if (document.hidden && R && !run.live) pause(); }); addEventListener('resize', () => { if (view) { view.size(); if (R && paused) view.frame(R, 0); } });

/* ---------- after the race ---------- */
function results(r, place, o) {
  const s = r.summary(), all = s.asked, good = s.right + s.second, medal = s.right >= all - 1 ? 'gold' : good >= all * .6 ? 'silver' : 'bronze', id = o.level + '.' + o.place; if (!o.live || !o.live.demo) { S.stars += s.stars; S.races++; S.best[id] = Math.max(S.best[id] || 0, s.stars); keep(); } document.body.className = 'ifg end'; const miss = [...new Set(s.log.filter(l => !l.ok).map(l => l.i))].map(i => o.qs[i]), show = miss.length ? miss : o.qs.slice(0, 4);
  $('#res').innerHTML = `<div class="card"><div class="top"><img class="who" src="art/front-${cast.me.driver}.webp" alt=""><div><p class="cup ${medal}">${({ gold: 'Gold', silver: 'Silver', bronze: 'Bronze' })[medal]} medal</p><h2 class="ifg-title" tabindex="-1">${o.live ? 'Finished!' : place === 1 ? 'You won!' : place === 2 ? 'Second place!' : 'Good race!'}</h2><p class="sum">${star}<b>${s.stars}</b> stars</p></div></div><p class="ifg-h2">${s.right} of ${all} right the first time${s.second ? `, ${s.second} on the second try` : ''}</p><p class="lbl">${miss.length ? 'Look at these again' : 'You know these words'}</p><ul class="again">${show.map(q => { const w = q.o[q.a], p = w.pic || q.big; return `<li>${p ? `<img src="${esc(p)}" alt="">` : ''}<div>${p ? '' : `<small>${esc(q.p).replace(/___/g, '…')}</small>`}<b>${esc(w.t)}</b></div><button type="button" class="hear" hidden aria-label="Listen: ${esc(w.t)}" data-w="${esc(w.t)}"></button></li>`; }).join('')}</ul><div id="board"></div><div class="row">${o.live ? '<button type="button" class="ifg-btn" id="mn">Menu</button>' : '<button type="button" class="ifg-btn ifg-go" id="ag">Race again</button><button type="button" class="ifg-btn ifg-go alt" id="nx">Next place</button><button type="button" class="ifg-btn" id="mn">Menu</button>'}</div></div>`;
  $('#game').hidden = true; $('#res').hidden = false; const hear = $('#res').querySelectorAll('.hear'); hear.forEach(b => { b.innerHTML = $('#say').innerHTML; IFPic.canSay(b.dataset.w).then(y => { if (y) { b.hidden = false; b.onclick = () => IFPic.say(b.dataset.w); } }); }); $('#res h2').focus({ preventScroll: true });
  if ($('#ag')) { $('#ag').onclick = solo; $('#nx').onclick = () => { S.place = PLACES[(PLACES.indexOf(S.place) + 1) % 4]; keep(); solo(); }; } $('#mn').onclick = () => { if (o.live) o.live.leave(); menu(); }; stop(); if (o.live) o.live.shown();
}
const K = klass(G);

/* ---------- start ---------- */
(async () => {
  if (window.SKSTART && SKSTART.stop) return; try { await window.SKWAIT; SKLOAD.to(.4); [content, banks] = await Promise.all([json('content.json'), json('/live/banks.json').then(b => b.banks || b)]); SKLOAD.to(.7); await viewer(); SKLOAD.to(.9); menu(); SKLOAD.done(); SKSTART.ready(); K.start(Q); } catch (e) { SKSTART.broke(e); }
  /* the next time without internet: keep the other places, the other levels and the pictures */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || new URLSearchParams(location.search).has('sw'))) { try { await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready; setTimeout(async () => { for (const u of [...Object.keys(LEVELS).map(l => `/live/bank/${l}.json`), 'art/atlas.json', ...IFG_WORD.names.map(w => IFG_WORD(w))]) await fetch(u).catch(() => {}); }, 6000); } catch (e) {} }
})();
/* for the tests: the clock is moved by hand */
window.STARKARTS = { still: () => { still = true; if (view) view.o.still = true; }, tick, robot, state: () => ({ R, asked, run, S, view }), questions: G.questions, dress: qs => qs.map(q => dress(q, G.word)), menu, K };
