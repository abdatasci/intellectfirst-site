/* Race · one player's own screen: the car answers the finger at once (race-core.js), the server has the last word about everything. */
import { $, $$, esc, nth, mmss, COLORS, LETTERS, beep, sound, Link, ls, q as ask } from './kit.js?v=1';
import * as R from './race-core.js?v=1';
import { make as light } from './view2d.js?v=1';
const FILE = './race-3d.js?v=1', FACTOR = R.TICK / 1000;

/* which picture can this device draw? Someone who chose the light one keeps it */
function tierOf() {
  const f = ask.get('view'); if (['high', 'mid', 'low', 'light'].includes(f)) return f === 'light' ? null : f; if (ls.get('view') === 'light') return null;
  try {
    const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); if (!g) return null; const e = g.getExtension('WEBGL_debug_renderer_info'), n = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)), l = g.getExtension('WEBGL_lose_context'), c = navigator.hardwareConcurrency || 4, m = navigator.deviceMemory || 4; if (l) l.loseContext();
    if (/swiftshader|llvmpipe|software|basic render/i.test(n) || m <= 1) return null; if (matchMedia('(pointer: coarse)').matches) return 'low'; return c >= 8 && /RTX|Radeon RX|Apple M/i.test(n) ? 'high' : c <= 4 || m <= 3 ? 'low' : 'mid';
  } catch { return null; }
}

export function mount(root, m, { done, leave, name }) {
  const trk = R.track(m.seed), still = matchMedia('(prefers-reduced-motion: reduce)').matches, seat = p => m.party.find(x => x.p === p), color = p => COLORS[seat(p).car % 8];
  const S = { len: R.LEN, items: trk.map((o, i) => ({ ...o, i })), t: 0, still, shake: 0, calm: false, others: [], me: { d: 0, x: m.party.findIndex(x => x.p === m.you) % 3, v: 0, tb: 0, color: color(m.you), kind: seat(m.you).car % 2, lean: 0 }, tags: [] };
  let car = null, prev = null, pend = [], num = 0, others = {}, cards = {}, fb = null, asked = -1, ex = 0, ed = 0, over = false, raf = 0, last = performance.now(), hits = new Set(), place = 0, count = null, open = null, sent = null, pops = 0, view = null, slow = 0, fps = 0, wasFin = 0, held = 0, since = 0, known = 0;
  root.innerHTML = `<div class="race" aria-label="Race"><div class="pic"></div><div class="tags" aria-hidden="true"></div>
    <div class="hud"><div class="hl"><div class="place" id="place" aria-live="polite">–</div><ol class="board" id="board"></ol></div>
    <div class="hm"><div class="clock" id="clock" role="timer">2:30</div><div class="way" id="way" aria-hidden="true"><i class="flag">🏁</i></div><div class="dist" id="dist"></div></div>
    <div class="hr"><div class="pts" id="pts"><span title="Driving points">⭐ <b>0</b></span><span title="English points">🔤 <b>0</b></span></div><div class="tools"><button class="ic" id="snd" aria-label="Sound"></button><button class="ic" id="pic" aria-label="Picture"></button><button class="ic" id="out" aria-label="Leave the race">✕</button></div></div></div>
    <div class="note" id="note" role="status"></div><div class="big" id="big" aria-live="assertive"></div>
    <button class="steer l" id="sl" aria-label="Steer left">‹</button><button class="steer r" id="sr" aria-label="Steer right">›</button>
    <button class="turbo" id="tb" disabled><b>TURBO</b><span class="pips"><i></i><i></i><i></i></span></button><div class="ask" id="ask" hidden></div><div class="home" id="home" hidden></div></div>`;
  const E = Object.fromEntries(['place', 'board', 'clock', 'way', 'dist', 'pts', 'note', 'big', 'sl', 'sr', 'tb', 'ask', 'home', 'snd', 'pic', 'out'].map(k => [k, $('#' + k, root)])), pic = $('.pic', root), tags = $('.tags', root), box = $('.race', root);
  for (const x of m.party.filter(x => x.st === 'accepted' || x.st === 'left')) { const i = document.createElement('i'); i.className = 'dot' + (x.p === m.you ? ' me' : ''); i.dataset.p = x.p; i.style.background = color(x.p); E.way.append(i); }

  const show = v => { if (view) view.stop(); view = v; pic.replaceChildren(v.el); v.size(); box.dataset.view = v.kind; E.pic.textContent = v.kind === '3d' ? '3D' : '2D'; E.pic.setAttribute('aria-label', 'Picture: ' + (v.kind === '3d' ? '3D' : 'light') + '. Press to change.'); slow = fps = 0; };
  show(light()); let tier = tierOf(), dead = false;
  async function load() { if (!tier || dead) return; try { const { make } = await import(FILE), v = make({ tier, onFail: () => { if (!dead) show(light()); } }); await v.warm(); if (!dead && tier) show(v); else v.stop(); } catch (e) { console.warn('3D', e); } } load();
  E.pic.onclick = () => { if (view.kind === '3d') { ls.set('view', 'light'); show(light()); tier = null; } else { ls.set('view', null); tier = tierOf() || 'low'; load(); } };
  const sndT = () => { E.snd.textContent = sound.on ? '🔊' : '🔇'; E.snd.setAttribute('aria-label', sound.on ? 'Sound on' : 'Sound off'); }; sndT(); E.snd.onclick = () => { sound.on = !sound.on; ls.set('sound', sound.on); sndT(); };
  let sure = 0; E.out.onclick = () => { if (car && car.fin || Date.now() - sure < 4000) return leave(); sure = Date.now(); say('Press ✕ again to leave the race. Your friends can finish it.', 4000); };

  const tick = () => Math.floor((link.now() - m.start) / R.TICK), input = (k, x = {}) => { if (!car || car.fin || over) return; const n = { q: ++num, t: car.t + 1, k, ...x }; pend.push(n); if (pend.length > 200) pend.shift(); return n; };
  const steer = v => { if (!car || car.q) return; input('l', { v }); if (navigator.vibrate) try { navigator.vibrate(8); } catch { } };
  const turbo = () => { if (car && car.ch && !car.tb && !car.q && !car.fin) { input('t'); beep('turbo'); } };
  const answer = v => { if (!open || !car || !car.q || car.q.i !== open.n) return; const c = open; if (v >= c.o.length) return; sent = { n: c.n, v, o: c.o, p: c.p }; $$('.opt', E.ask).forEach((b, i) => { b.disabled = true; b.classList.add(i === v ? 'mine' : 'dim'); }); input('a', { i: c.n, v }); link.soon(); };
  E.sl.onclick = () => steer(-1); E.sr.onclick = () => steer(1); E.tb.onclick = turbo;
  pic.onpointerdown = e => { const b = pic.getBoundingClientRect(); steer(e.clientX - b.left < b.width / 2 ? -1 : 1); e.preventDefault(); };
  const key = e => { if (e.repeat && e.key !== ' ' || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), n = '1234'.indexOf(k) >= 0 ? +k - 1 : 'abcd'.indexOf(k); if (car && car.q && n >= 0) { answer(n); return e.preventDefault(); } if (k === 'arrowleft' || k === 'a') steer(-1); else if (k === 'arrowright' || k === 'd') steer(1); else if (k === ' ' || k === 'arrowup') { if (e.target.closest && e.target.closest('.ask,.tools')) return; turbo(); } else return; e.preventDefault(); };
  addEventListener('keydown', key);

  let noteT = 0; const say = (t, ms = 2200) => { E.note.textContent = t; E.note.classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => E.note.classList.remove('on'), ms); };
  const pop = (t, c = '') => { const i = document.createElement('i'); i.className = 'pop ' + c; i.textContent = t; i.style.left = 50 + (pops++ % 3 - 1) * 7 + '%'; box.append(i); setTimeout(() => i.remove(), 900); };

  const link = new Link(m.id, 420, (r, err) => {
    if (err) { if (err.code === 'other-device') { over = true; E.big.innerHTML = '<span class="msg">This race is open on another phone or tab.<button class="btn" id="here">Play here</button></span>'; $('#here', root).onclick = () => location.reload(); } else if (link.bad && Date.now() - link.bad > 1500) box.classList.add('offline'); else if (!link.bad) done(null); return; }
    box.classList.remove('offline'); m.party = r.party; if (r.start) m.start = r.start; if (r.own) take(r.own); for (const o of r.others || []) others[o.p] = { ...(others[o.p] || { rd: o.d, rx: o.x, side: 0, back: 0 }), ...o };
    if (r.result) { over = true; link.stop(); setTimeout(() => done(r), car && car.fin ? 900 : 300); }
  });
  link.body = () => car ? { to: car.t, in: pend.slice(0, 50) } : { to: 0, in: [] };

  /* the server's state, plus the inputs it has not seen yet = this phone's state now; what is left of a difference is smoothed away in the picture */
  function take(own) {
    const was = car, c = own.c; num = Math.max(num, c.seq); pend = pend.filter(n => n.q > c.seq); for (const k of own.cards || []) if (k) cards[k.n] = k;
    if (!was) { hits = new Set(); fb = own.fb; asked = fb ? fb.n : -1; }
    const to = Math.max(c.t, was ? was.t : Math.min(R.LIMIT, Math.max(0, tick()))); c.c = to; R.drive(c, trk, to, pend); car = c; prev = { d: car.d, x: car.x, t: car.t };
    if (was) { ed += was.d - car.d; ex += was.x - car.x; if (Math.abs(ed) > 40) ed = 0; }
    if (own.fb && own.fb.n > asked) { asked = own.fb.n; reveal(own.fb); }
  }
  function reveal(f) {
    beep(f.ok ? 'ok' : 'no'); const c = sent && sent.n === f.n ? sent : null, r = c ? c.o[f.r] : (cards[f.n] || { o: [] }).o[f.r]; sent = null; open = null;
    E.ask.hidden = false; E.ask.className = 'ask after ' + (f.ok ? 'ok' : 'no'); E.ask.innerHTML = f.ok ? '<b>Correct! ⚡ Turbo ready</b><span>Press TURBO when the road is clear.</span>' : `<b>The answer: ${esc(r)}</b><span>${esc(f.x || 'No turbo this time. Keep driving!')}</span>`; clearTimeout(reveal.t); reveal.t = setTimeout(() => { if (!open) E.ask.hidden = true; }, f.ok ? 1500 : 2800);
  }
  function card() {
    const c = car.q && cards[car.q.i];
    if (c && !sent && (!open || open.n !== c.n)) { open = c; clearTimeout(reveal.t); beep('ask'); E.ask.className = 'ask'; E.ask.hidden = false; const long = c.o.some(o => o.length > 15); E.ask.innerHTML = `<div class="bar"><i></i></div><p class="prompt">${esc(c.p)}</p><div class="opts${long ? ' long' : ''}">${c.o.map((o, i) => `<button class="opt" data-i="${i}"><kbd>${LETTERS[i]}</kbd>${esc(o)}</button>`).join('')}</div>`; $$('.opt', E.ask).forEach(b => { b.onclick = () => answer(+b.dataset.i); }); }
    if (open && car.q) { const k = 1 - (car.t - car.q.t) / R.OPEN, i = $('.bar i', E.ask); if (i) i.style.transform = `scaleX(${Math.max(0, k)})`; }
    if (!car.q && open && !sent) { const c = open; open = null; E.ask.className = 'ask after no'; E.ask.innerHTML = '<b>Time is up</b><span>The next question is coming. Keep driving!</span>'; clearTimeout(reveal.t); reveal.t = setTimeout(() => { if (!open) E.ask.hidden = true; }, 1700); }
    S.calm = !!car.q; box.classList.toggle('asking', !!car.q);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame); const real = (now - last) / 1000, dt = Math.min(.1, real); last = now; S.t += dt; const ms = link.off == null ? -1e4 : link.now() - m.start, f = ms / R.TICK;
    if (car && !over && ms > 0) { const to = Math.min(R.LIMIT, Math.floor(f)); if (to > car.t) { if (to - car.t > 1 || !prev || prev.t !== car.t) prev = { d: car.d, x: car.x, t: car.t }; const from = car.t; car.c = to; const s0 = car.s, cn = car.cn, pd = car.pd, h = car.hit.length ? car.hit[car.hit.length - 1] : -1; prev = { d: car.d, x: car.x, t: from }; R.drive(car, trk, to, pend); fx(s0, cn, pd, h); } }
    /* count-down */
    const n = ms < 0 && ms > -6000 ? Math.ceil(-ms / 1000) : ms >= 0 && ms < 900 ? 0 : null; if (n !== count) { count = n; if (!over) E.big.innerHTML = n == null ? '' : `<span class="cd${n > 3 ? ' word' : ''}">${n > 3 ? 'Ready?' : n || 'GO!'}</span>`; if (n != null && n <= 3) beep(n ? 'tick' : 'go'); }
    S.intro = ms < 0 ? Math.min(1, -ms / 5000) : 0; if (car) paint(dt, ms, f); if (view && !document.hidden) { view.draw(S, dt); plates(); }
    if (view && view.kind === '3d' && !document.hidden && real < 1 && !ask.get('view')) { slow += real; fps++; if (slow > 2.5) { const x = fps / slow; slow = fps = 0; if (x < 25 && !(x > 12 && view.fewer())) { tier = view.tier === 'low' ? null : 'low'; show(light()); if (tier) load(); } } }
  }
  function fx(s0, cn, pd, h) {
    for (const i of car.hit) if (!hits.has(i)) { hits.add(i); const o = trk[i]; if (o.k === 'star') { beep('star'); pop('+' + R.STAR); S.items = S.items.filter(x => x.i !== i); } else if (o.k === 'pad') { beep('pad'); pop('Speed!', 'pad'); } else { beep('cone'); S.shake = 1; pop('Cone!', 'bad'); if (navigator.vibrate) try { navigator.vibrate(60); } catch { } } }
    if (car.fin && !wasFin) { wasFin = car.fin; beep('win'); }
  }
  function paint(dt, ms, f) {
    const M = S.me, k = Math.min(1, Math.max(0, f - car.t)); ed *= Math.exp(-dt * 6); ex *= Math.exp(-dt * 9); const was = M.x; M.d = car.d + car.v * FACTOR * (ms > 0 && car.t < R.LIMIT ? k - 1 : 0) + ed; if (M.d < 0) M.d = 0; const px = prev ? prev.x : car.x; M.x = px + (car.x - px) * k + ex; M.v = car.v; M.tb = car.tb; M.lean = Math.max(-1, Math.min(1, (M.x - was) / Math.max(.008, dt) * .3)); S.shake = Math.max(0, S.shake - dt * 3);
    const T = ms / R.TICK;
    for (const p in others) { const o = others[p]; const age = Math.max(0, Math.min(70, T - o.t)), to = o.fin ? Math.max(R.LEN, o.d) : Math.min(R.LEN - .5, o.d + o.v * FACTOR * age); if (Math.abs(to - o.rd) > 60) o.rd = to; o.rd += (to - o.rd) * Math.min(1, dt * 5) + (o.fin ? 0 : o.v * dt * .8 * (T > 0 ? 1 : 0)); if (o.rd > to + 6) o.rd = to + 6; o.rx += (o.x - o.rx) * Math.min(1, dt * 6); }
    const ids = Object.keys(others); S.others = ids.filter(p => others[p].state !== 'left').map((p, i) => { const o = others[p], near = Math.abs(o.rd - M.d) < 7.5 && Math.abs(o.rx - M.x) < .75, twin = ids.some(z => z !== p && Math.abs(others[z].rd - o.rd) < 6 && Math.abs(others[z].rx - o.rx) < .5), late = Math.max(0, Math.min(1, (M.d - o.rd - 4) / 4)), away = Math.abs(o.rx - M.x) < .5 ? (i % 2 ? 1 : -1) : Math.sign(o.rx - M.x), want = late ? away * late * 1.1 : near || twin ? [-.47, .47, 0][i % 3] : 0; /* a car just behind moves aside, or it would fill the screen */ o.side += (want - o.side) * Math.min(1, dt * 7); o.back += ((near || twin) && i % 3 === 2 ? -6 - o.back : -o.back) * Math.min(1, dt * 3); return { p, d: o.rd, x: o.rx, v: o.v, tb: o.tb, side: o.side, back: o.back, color: color(p), kind: seat(p).car % 2, state: o.state }; });
    card();
    /* a few times a second is enough for the numbers */
    paint.n = (paint.n || 0) + dt; if (paint.n < .12 && paint.once) return; paint.n = 0; paint.once = 1;
    const rows = R.order([{ p: m.you, d: car.d, fin: car.fin, s: car.s, state: 'on', me: 1 }, ...ids.map(p => ({ p, d: others[p].rd, fin: others[p].fin, s: others[p].s + others[p].e, state: others[p].state, q: others[p].q }))]), me = rows.find(r => r.me);
    if (ms > 1500 && me.place !== place) { place = me.place; E.place.innerHTML = `${place}<sup>${nth(place).slice(-2)}</sup>`; }
    /* told only when the new place has held for a second: two cars side by side change places all the time */
    if (ms > 1500) { if (held !== place) { held = place; since = ms; } else if (ms - since > 1000 && known !== place) { if (known && place < known && !car.fin) say(place === 1 ? 'You take the lead!' : 'You are now ' + nth(place)); known = place; } }
    E.board.innerHTML = rows.map(r => { const g = Math.round(r.d - car.d); return `<li class="${r.me ? 'me' : ''} ${r.state}"><i style="background:${color(r.p)}"></i><b>${r.place}</b><span>${esc(r.me ? 'You' : seat(r.p).n)}</span><em>${r.fin ? '🏁' : r.state === 'left' ? 'left' : r.state === 'away' ? 'offline' : r.me ? '' : r.q ? '💬 ' + (g > 0 ? '+' : '') + g + ' m' : (g > 0 ? '+' : '') + g + ' m'}</em></li>`; }).join('');
    const end = R.LIMIT * R.TICK; E.clock.textContent = mmss(Math.min(end, end - ms)); E.clock.classList.toggle('low', ms > end - 20000); E.dist.textContent = car.fin ? 'Finished' : Math.max(0, Math.round(R.LEN - car.d)) + ' m to go';
    for (const i of $$('.dot', E.way)) { const p = i.dataset.p, d = p === m.you ? car.d : others[p] ? others[p].rd : 0; i.style.left = Math.min(100, d / R.LEN * 100) + '%'; }
    const [a, b] = $$('b', E.pts); a.textContent = car.s; b.textContent = car.e; E.tb.disabled = !car.ch || !!car.tb || !!car.q || !!car.fin; E.tb.classList.toggle('hot', !!car.ch && !car.tb); E.tb.classList.toggle('run', !!car.tb); $$('i', E.tb).forEach((x, i) => x.classList.toggle('on', i < car.ch)); E.tb.setAttribute('aria-label', 'Turbo, ' + car.ch + ' ready');
    if (car.fin && !over) { E.home.hidden = false; const rest = ids.filter(p => !others[p].fin && others[p].state !== 'left'); const t = `<b>${nth(me.place)} place</b><span>Your time ${(car.fin * FACTOR).toFixed(2)} s</span><small>${rest.length ? 'Waiting for ' + rest.map(p => esc(seat(p).n)).join(', ') + '…' : 'Counting the results…'}</small>`; if (E.home.dataset.t !== t) { E.home.dataset.t = t; E.home.innerHTML = t; } box.classList.add('fin'); }
  }
  const T = {}; function plates() { const on = {}; for (const t of S.tags) { let e = T[t.p]; if (!e) { e = T[t.p] = document.createElement('div'); e.className = 'tag'; e.textContent = seat(t.p).n; e.style.borderColor = color(t.p); tags.append(e); } on[t.p] = 1; e.style.opacity = 1; e.style.transform = `translate(${t.x.toFixed(1)}px,${t.y.toFixed(1)}px) translate(-50%,-100%) scale(${t.k.toFixed(2)})`; } for (const p in T) if (!on[p]) T[p].style.opacity = 0; }
  raf = requestAnimationFrame(frame);
  const api = { stop() { dead = true; link.stop(); cancelAnimationFrame(raf); removeEventListener('keydown', key); clearTimeout(reveal.t); if (view) view.stop(); }, input: { steer, turbo, answer }, state: () => ({ car, others, trk, open, sent, ms: link.now() - m.start, rtt: link.rtt, view: view.kind, tier, pend: pend.length, ed, place, info: view.info ? view.info() : null }), S };
  if (ask.get('auto')) robot(api, trk); return api;
}
/* ?auto=1 on a test version: this phone drives itself, so that one person can try a match. It uses the same controls and guesses the answers. */
function robot(api, trk) { let at = 0; const t = setInterval(() => { const { car: c, open } = api.state(); if (!c || !api.S) return; if (c.fin) return clearInterval(t); if (c.q) { at = at || c.t + 30 + Math.random() * 60; if (c.t > at && open) { api.input.answer(Math.floor(Math.random() * open.o.length)); at = 0; } return; } if (c.ch && Math.random() < .1) api.input.turbo(); const L = trk.filter(o => o.d > c.d + 4 && o.d < c.d + 38), bad = l => L.some(o => o.k === 'cone' && o.l === l), good = l => L.some(o => o.k !== 'cone' && o.l === l); if (bad(c.lane) || !good(c.lane) && Math.random() < .3) { const to = [c.lane - 1, c.lane + 1].filter(l => l >= 0 && l < 3 && !bad(l)).sort((a, b) => good(b) - good(a))[0]; if (to != null) api.input.steer(to < c.lane ? -1 : 1); } }, 180); }
