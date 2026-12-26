/* IF City Tycoon · Market Street. Six weeks, six new businesses. People talk about their lives; the player works out what to open, where and when,
   then negotiates with a builder and watches the street change. Its own save (market-street.v1): the board game and its save ('tycoon') are never touched. No voice service: the words are shown. */
import { VIEWS, viewOn, pickView, quality } from '../../if-world/src/soft.js';
import { Sound } from '../../if-world/src/audio.js';
import { LEVELS, SHOPS, ZONES, HOURS, PLOTS, WANTS, TALK } from './data.js';
import { town, MISSIONS, missionStatus, deal, move, sign, week, next, lines, money, stars, WEEKS, LOAN } from './rules.js';
import { View, at } from './view.js';
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), Up = s => s[0].toUpperCase() + s.slice(1);
const I = { star: '<path d="m12 2.500 2.900 6.200 6.800.8-5 4.600 1.300 6.700L12 17.500l-6 3.300 1.300-6.700-5-4.600 6.800-.8z"/>', cog: '<path d="M4 7h9m5 0h2M4 17h2m5 0h9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="15.500" cy="7" r="2.600"/><circle cx="8.500" cy="17" r="2.600"/>', map: '<path d="M12 3 2.500 11H5v9h5v-6h4v6h5v-9h2.500z"/>', x: '<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>', go: '<path d="M7 4v16l13-8z"/>', note: '<path d="M5 3h11l4 4v14H5zM8 9h8M8 13h8M8 17h5" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/>', heart: '<path d="M12 20.500S3 15 3 8.800A4.800 4.800 0 0 1 12 6.500a4.800 4.800 0 0 1 9 2.300C21 15 12 20.500 12 20.500z"/>', back: '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' }, ic = k => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${I[k]}</svg>`;
const KEY = 'market-street.v1', S = { lvl: 1, sfx: .7, quality: 'auto', towns: {}, best: {}, challenge:'classic', challengeBest:{} };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
{ const l = new URLSearchParams(location.search).get('lv'); if (!Object.keys(S.towns).length && l) S.lvl = /^(PA1|A1|A2)$/.test(l) ? 0 : l === 'B1' ? 1 : 2; }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const touch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window, auto = () => { const m = navigator.deviceMemory || 4, c = navigator.hardwareConcurrency || 4; return touch ? (m <= 3 || c <= 4 ? 'low' : 'medium') : c >= 8 ? 'high' : 'medium'; };
const snd = new Sound(); snd.vol = S.sfx; let V, G = null, time = 0, later = [], tt = 0, pics = {}, icons = {}, pins = [];
const after = (s, f) => { const g = G; later.push({ t: time + s, f: () => { if (g === G) f(); } }); }, low = s => s[0].toLowerCase() + s.slice(1);

/* ---------- a town ---------- */
function start(l, fresh) {
  S.lvl = l; if (fresh || !S.towns[l] || S.towns[l].over) S.towns[l] = town(1 + Math.random() * 99999 | 0, S.challenge||'classic'); store(); later = []; panel(); G = S.towns[l]; V.title = 0; V.rise = null; document.body.className = 'play'; $('#home').className = 'scr';
  V.clear(); V.setShops(G.shops.map(dress)); V.back(); if (G.step === 'deal' && !G.deal) G.step = 'plan'; stat(); show();
}
const dress = s => ({ id: s.id, plot: s.plot, title: SHOPS[s.id].n, by: s.name && Up(s.name) }), keep = () => store();
function show() { V.halo.visible = false; ({ listen, plan, deal: talks, done: report })[G.step](); }
function stat(add, hp = G.happy) { const k = add === undefined ? G.cash : add; $('#stat').innerHTML = `<span class="wk">Week ${Math.min(G.week, WEEKS)}<small> of ${WEEKS}</small></span><span class="${k < 0 ? 'red' : ''}"><b>${money(k)}</b></span><span class="hp" aria-label="Happy people: ${hp}%">${ic('heart')}${hp}%</span>`; }

/* ---------- 1. people talk ---------- */
const SPOTN = [[-18, 6.4], [-4, 6.4], [18.5, 6.4], [-22, 47], [2, 47.5], [24, 47]];
function listen() {
  const j = G.job; V.clear(); j.who.forEach((w, i) => { V.spot(w, j.spots[i]); V.cast[w].o.wave = !G.heard.includes(i); }); V.back(); pin(j.who.map((w, i) => { const [x, z] = SPOTN[j.spots[i]]; return { at: [x, 3.1, z], html: `<img src="${pics[w]}" alt="">`, c: G.heard.includes(i) ? 'ok' : 'new', label: `${Up(w)}${G.heard.includes(i) ? ', heard' : ' wants to talk'}`, f: () => hear(i) }; }));
  const n = G.heard.length; dock(n < 3 ? `<h2>${n ? `${3 - n} more ${3 - n > 1 ? 'people want' : 'person wants'} to talk` : G.week === 1 ? 'Three people want to talk to you' : 'New week, new wishes'}</h2><p>${n ? `${touch ? 'Tap' : 'Click'} the next person on the street.` : `The street needs a new business. ${touch ? 'Tap' : 'Click'} the people to find out <b>what</b>, <b>where</b> and <b>when</b>.`}</p>` : `<h2>You have heard everybody</h2><p>Now decide what to open.</p><div class="opts"><button class="btn go" data-a="plan">Make a plan</button><button class="btn" data-a="note">What did they say?</button></div>`);
  on('plan', () => { G.step = 'plan'; G.plan = { id: null, plot: null, hours: null }; keep(); show(); }); on('note', notes);
}
function hear(i) {
  const j = G.job, w = j.who[i], [x, z] = SPOTN[j.spots[i]], c = V.cast[w]; c.o = { talk: 1 }; V.fly({ x, z, y: 1.8, ...(z < 12 ? { d: 11 / V.k, pitch: .16 } : { d: 17, pitch: .24 }) }); pin([]); snd.tone(420 + i * 60, 0, .08, 'triangle', .1); snd.tone(520 + i * 60, .09, .1, 'triangle', .1);
  dock(`<img src="${pics[w]}" alt=""><div><small>${Up(w)}</small><p class="say">${esc(lines(j, S.lvl)[i])}</p><div class="opts"><button class="btn go" data-a="ok">I see. Thank you!</button></div></div>`, 'talk'); on('ok', () => { if (!G.heard.includes(i)) G.heard.push(i); snd.cue('take'); keep(); listen(); });
}
const said = () => `<div class="said">${G.job.who.map((w, i) => G.heard.includes(i) ? `<div><img src="${pics[w]}" alt=""><p><b>${Up(w)}</b>${esc(lines(G.job, S.lvl)[i])}</p></div>` : '').join('') || '<p>Nobody has told you anything yet. Talk to the people on the street.</p>'}</div>`;
function notes() { if (!G || G.step === 'done') return; panel(`<h2>What people said</h2>${said()}<div class="row"><button class="btn go" data-x>OK</button></div>`); }

/* ---------- 2. the plan ---------- */
function plan() {
  const p = G.plan = G.plan || {}, j = G.job, s = p.id == null ? 0 : p.plot == null ? 1 : p.hours == null ? 2 : 3; V.clear(); V.halo.visible = false; const steps = `<ol class="steps">${['What', 'Where', 'When'].map((t, i) => `<li class="${i < s ? 'ok' : i === s ? 'on' : ''}"><button data-g="${i}" ${i < s ? '' : 'disabled'}>${t}${i < s ? `<b>${esc([p.id && SHOPS[p.id].n, p.plot != null && Up(ZONES[PLOTS[p.plot][0]].n), p.hours && HOURS[p.hours].n][i])}</b>` : ''}</button></li>`).join('')}</ol><button class="lnk" data-a="note">What did they say?</button>`; pin([]);
  if (s === 0) { V.back(); dock(`${steps}<h2>What does the street need?</h2><div class="grid">${j.list.map(k => `<button data-k="${k}"><img src="${icons[k]}" alt=""><b>${SHOPS[k].n}</b></button>`).join('')}</div>`, 'wide'); each('[data-k]', d => { p.id = d.k; snd.cue('take'); keep(); plan(); }); }
  if (s === 1) { V.back(); dock(`${steps}<h2>Where should the ${low(SHOPS[p.id].n)} be?</h2><p>${touch ? 'Tap' : 'Click'} a free place on the street.</p>`); pin(PLOTS.map((q, i) => ({ at: [at(i).x, 1.5, at(i).z], html: `<b>${ZONES[q[0]].n.replace('by the ', '')}</b>`, c: 'lot', label: 'Free place ' + ZONES[q[0]].n, i, f: () => { p.plot = i; snd.cue('take'); keep(); plan(); } })).filter(q => !G.shops.some(s => s.plot === q.i))); }
  if (s >= 2) { const a = at(p.plot); V.halo.visible = true; V.halo.position.set(a.x, .12, a.z); V.fly({ x: a.x, z: a.z + 4, d: 62, pitch: .62 }); }
  if (s === 2) { dock(`${steps}<h2>When should it be open?</h2><div class="hrs">${Object.keys(HOURS).map(k => `<button data-k="${k}"><b>${HOURS[k].n}</b>${HOURS[k].t}</button>`).join('')}</div>`, 'wide'); each('[data-k]', d => { p.hours = d.k; snd.cue('take'); keep(); plan(); }); }
  if (s === 3) { dock(`${steps}<h2>${SHOPS[p.id].n} ${ZONES[PLOTS[p.plot][0]].n}, ${HOURS[p.hours].t}</h2><p>A fair price for this building is about ${money(SHOPS[p.id].cost)}. ${Up(j.builder)} will ask for more, so talk!</p><div class="opts"><button class="btn go" data-a="go">Meet ${Up(j.builder)}, the builder</button></div>`, 'wide'); on('go', () => { G.step = 'deal'; G.deal = deal(j, p.id); G.deal.log = null; keep(); show(); }); }
  each('[data-g]', d => { const k = ['id', 'plot', 'hours'].slice(+d.g); k.forEach(q => { p[q] = null; }); keep(); plan(); }); on('note', notes);
}

/* ---------- 3. the deal ---------- */
function talks() {
  const d = G.deal, p = G.plan, a = at(p.plot), L = S.lvl, n = low(SHOPS[d.id].n); V.clear(); pin([]); V.halo.visible = true; V.halo.position.set(a.x, .12, a.z); V.stand(d.who, a.x + .9, a.z + 3.4, -.25); V.fly({ x: a.x, z: a.z + 3.4, y: 2, d: 17, pitch: .2 }); if (!d.log) d.log = [[TALK.hello[L](n), TALK.price[L](money(d.ask))].join(' ')]; tell();
}
/* what the builder just said and what the player can say next */
function tell(menu) {
  const d = G.deal, L = S.lvl, c = V.cast[d.who], O = []; c.o = { talk: 1 }; const until = time + 2.6; after(2.7, () => { if (time >= until && c.o.talk) c.o.talk = 0; });
  if (d.done) return shake();
  if (menu === 'offer') Object.keys(WANTS).forEach(k => { if (!d.tried.includes(k)) O.push([WANTS[k].offer[L], () => say('offer', k, WANTS[k].offer[L]), WANTS[k].cost]); });
  else if (menu === 'price') { G.bid = Math.min(d.ask - 50, G.bid || Math.round((d.ask * .9) / 50) * 50); return bid(); }
  else {
    if (!d.last) { if (!d.asked) O.push([TALK.ask[L], () => say('ask', 0, TALK.ask[L])]); if (!d.given && d.tried.length < 3) O.push(['Offer something for a better price', () => tell('offer'), 0, 'more']); O.push(['Name your price', () => tell('price'), 0, 'more']); }
    O.push([`Agree to ${money(d.ask)}`, () => say('agree'), 0, 'go']); if (d.last) O.push(['Say goodbye and find another builder', other]);
  }
  if (menu) O.push(['Back', () => tell(), 0, 'bk']);
  dock(head() + `<div class="opts col${menu === 'offer' ? ' long' : ''}">${O.map((o, i) => `<button class="btn ${o[3] || ''}" data-i="${i}">${o[3] === 'bk' ? ic('back') : ''}<span>${esc(o[0])}${o[2] ? `<small>${esc(o[2])}</small>` : ''}</span></button>`).join('')}</div></div>`, 'talk nego'); each('[data-i]', q => O[q.i][1]());
}
const FEEL = ['', 'is losing patience', 'is a little tired of this', 'is friendly', 'is very friendly'];
const head = () => { const d = G.deal; return `<img src="${pics[d.who]}" alt=""><div><div class="mood" aria-label="Patience ${d.mood} of 4"><small>${Up(d.who)} ${d.last ? 'wants to leave' : FEEL[d.mood]}</small><i class="m${d.last ? 0 : d.mood}">${'<b></b>'.repeat(4)}</i><em>${money(d.ask)}</em></div>${d.me ? `<p class="me">${esc(d.me)}</p>` : ''}<p class="say">${esc(d.log[d.log.length - 1])}</p>`; };
function bid() {
  const d = G.deal, L = S.lvl, T = ['kind', 'firm', 'hard']; dock(head() + `<div class="bid"><button class="rnd" data-s="-50" aria-label="Less">−</button><b>${money(G.bid)}</b><button class="rnd" data-s="50" aria-label="More">+</button></div><div class="opts col long">${T.map(t => `<button class="btn" data-t="${t}"><span>${esc(TALK[t][L](money(G.bid)))}</span></button>`).join('')}<button class="btn bk" data-a="bk">${ic('back')}<span>Back</span></button></div></div>`, 'talk nego');
  each('[data-s]', q => { G.bid = Math.max(500, Math.min(d.ask - 50, G.bid + +q.s)); snd.tone(500, 0, .04, 'sine', .05); bid(); }); each('[data-t]', q => { const b = G.bid; G.bid = 0; say('price', [q.t, b], TALK[q.t][L](money(b))); }); on('bk', () => tell());
}
function say(kind, v, words) {
  const d = G.deal, L = S.lvl, was = d.ask, r = move(d, kind, v), T = r[0] === 'want' ? WANTS[d.want].say[L] : [].concat(TALK[r[0]])[L], a = typeof T === 'function' ? T(money(d.ask)) : T; d.me = words || (kind === 'agree' ? { 0: `OK, ${money(d.price)}.`, 1: `All right, ${money(d.price)} is fine.`, 2: `${money(d.price)} it is, then.` }[L] : ''); d.log.push(r[2] ? TALK.last[L](money(d.ask)) : a);
  if (d.done) { snd.cue('done'); } else if (r[0] === 'match') { snd.cue('good'); const c = V.cast[d.who].g.position; V.burst(c.x, 3, c.z, ['#ffd23f', '#6fae45', '#ffffff'], 22, 4, 1); } else if (/rude|low/.test(r[0])) snd.cue('wrong'); else snd.tone(was > d.ask ? 620 : 380, 0, .1, 'triangle', .1); keep(); tell();
}
function other() { const d = G.deal, L = S.lvl, B = ['daniel', 'sofia', 'leo', 'aisha'].filter(k => k !== d.who), seen = (G.seen || 0) + 1; toast(TALK.bye[L]); G.seen = seen; const j = G.job; j.builder = B[seen % B.length]; j.want = Object.keys(WANTS)[(G.seed + G.week + seen) % 4]; G.deal = deal(j, G.plan.id); keep(); talks(); }
function shake() { const d = G.deal; V.cast[d.who].glad = 1; V.cast[d.who].cheer = V.t + 3; const extra = d.given ? WANTS[d.given].cost : 'You pay half now and half next week.'; dock(head() + `<p class="note">${d.price < d.start ? `You saved ${money(d.start - d.price)}. ` : ''}${esc(extra)}</p><div class="opts"><button class="btn go" data-a="go">Shake hands and build</button></div></div>`, 'talk nego'); on('go', build); }

/* ---------- 4. it is built, and the week goes by ---------- */
function build() {
  const d = G.deal, before = G.cash, glad = G.happy, s = sign(G, G.plan, d), a = at(s.plot); G.report = { before, ...week(G) }; G.step = 'done'; keep(); V.halo.visible = false; dock(''); pin([]); V.clear(); stat(before, glad); V.fly({ x: a.x, z: a.z + 3, y: 4, d: 58, pitch: .42 }); snd.tone(110, 0, 1.4, 'sawtooth', .05); for (let i = 0; i < 9; i++) after(.3 + i * .4, () => snd.hit(1 + i % 3 * .5));
  V.raise(dress(s), () => { snd.cue('done'); V.visit(G.job.who, s.plot); after(2.7, report); });
}
function report() {
  const s = G.shops[G.shops.length - 1], r = G.report, j = G.job, a = at(s.plot), S0 = SHOPS[s.id]; if (!V.cast[j.who[0]].g.visible) { V.clear(); V.visit(j.who, s.plot); V.fly({ x: a.x, z: a.z + 3, y: 4, d: 58, pitch: .42 }); } pin([]);
  const say = [s.fit[0] ? SHOPS[j.id].yes : SHOPS[j.id].no, s.fit[1] ? ZONES[j.zone].yes : ZONES[j.zone].no, s.fit[2] ? HOURS[j.hours].yes : HOURS[j.hours].no]; j.who.forEach((w, i) => { V.cast[w].glad = s.fit[i]; }); stat();
  const T = [['A difficult week', 'An empty shop on Market Street'], ['A slow week'], ['A good week'], ['A perfect week!']][r.n][0], line = (n, v) => `<li><span>${n}</span><b class="${v < 0 ? 'red' : ''}">${v > 0 ? '+' : ''}${money(v)}</b></li>`;
  dock(`<h2>${T}</h2><div class="said">${j.who.map((w, i) => `<div class="${s.fit[i] ? 'yes' : 'no'}"><img src="${pics[w]}" alt=""><p><b>${Up(w)}</b>${esc(say[i])}</p></div>`).join('')}</div>${s.open > G.week ? `<p class="note">The ${low(S0.n)} opens next week, as you agreed.</p>` : ''}<ul class="sum">${line('Money from your businesses', r.sum)}${line('Paid to the builder now', -(s.price - G.dueNow))}${r.due ? line('Second half for last week’s builder', -r.due) : ''}${r.rep ? line('Repairs', -r.rep) : ''}${r.fee ? line('The bank: you are below zero', -r.fee) : ''}</ul>${s.fit.every(Boolean) ? '' : `<details><summary>What did they need?</summary>${said()}<p class="note"><b>${SHOPS[j.id].n}</b> ${ZONES[j.zone].n}, ${HOURS[j.hours].t}.</p></details>`}${missionStatus(G)?`<p class="note"><b>${missionStatus(G).name}:</b> ${missionStatus(G).progress}</p>`:''}<div class="opts"><button class="btn go" data-a="next">${G.week < WEEKS ? 'Next week' : 'See your street'}</button></div>`, 'side'); if (r.n > 1) snd.cue('good');
  on('next', () => { G.seen = 0; next(G); G.report = null; keep(); if (G.over) return finish(); stat(); show(); });
}
function finish() {
  const goal=missionStatus(G); if(goal&&goal.done&&!G.missionRecorded){S.challengeBest[G.mission]=(S.challengeBest[G.mission]||0)+1;G.missionRecorded=true;} const f = G.final, b = S.best[S.lvl] || {}; S.best[S.lvl] = { stars: Math.max(f.stars, b.stars || 0), cash: Math.max(f.cash, b.cash || -1e9) }; store(); pin([]); dock(''); V.clear(); stat(); V.fly({ z: 17, d: V.home.d * .8, pitch: .62 }); ['maya', 'ben', 'emma', 'noah', 'zara', 'alex'].forEach((w, i) => { V.stand(w, -10 + i * 4, 34.6, 0); V.cast[w].glad = f.happy >= 50; V.cast[w].cheer = V.t + 12; }); let k = 0; const pop = () => { if (k++ < 9) { V.burst(-30 + Math.random() * 60, 16 + Math.random() * 8, 20, ['#ffd23f', '#e2543a', '#3d8fe0', '#6fae45', '#ffffff'], 26, 7, 5); after(.45, pop); } }; if (f.stars > 1) pop(); snd.cue('done');
  after(3.6, () => panel(`<div class="stars">${[1, 2, 3].map(i => `<i class="${i <= f.stars ? 'on' : ''}">${ic('star')}</i>`).join('')}</div><h2>${f.stars === 3 ? 'The best street in town!' : f.stars === 2 ? 'A good street' : 'Your street is open'}</h2><ul class="ticks"><li class="on">Six new businesses</li><li class="${f.cash >= LOAN ? 'on' : ''}">You have ${money(f.cash)}. The bank wants its ${money(LOAN)} back.</li><li class="${f.happy >= 80 ? 'on' : ''}">${f.happy}% of people are happy. The goal is 80%.</li></ul>${goal?`<p class="lead"><b>${goal.name}: ${goal.done?'Achieved!':'Keep practising'}</b><br>${goal.progress}</p>`:''}<div class="row"><button class="btn go" data-n>New street, new people</button><button class="btn" data-h>Main menu</button></div>`, 'noclose')); after(3.7, () => { const n = $('#panel [data-n]'); if (n) { n.onclick = () => start(S.lvl, 1); $('#panel [data-h]').onclick = home; } });
}

/* ---------- pins, cards and screens ---------- */
function pin(L) { const e = $('#pins'); e.innerHTML = ''; pins = L; L.forEach(p => { const b = document.createElement('button'); b.className = 'pin ' + (p.c || ''); b.innerHTML = p.html; b.setAttribute('aria-label', p.label); b.onclick = () => { snd.start(); p.f(); }; e.append(b); p.e = b; }); place(); }
function place() { for (const p of pins) { const [x, y, ok] = V.px(...p.at); p.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; p.e.style.visibility = ok ? '' : 'hidden'; } }
function dock(h, c = '') { const e = $('#dock'); e.className = h ? 'on ' + c : ''; e.innerHTML = h; e.scrollTop = 0; document.body.classList.toggle('hasdock', !!h); }
const on = (a, f) => { const b = $(`#dock [data-a="${a}"]`); if (b) b.onclick = () => { snd.start(); f(); }; }, each = (q, f) => document.querySelectorAll('#dock ' + q).forEach(b => { b.onclick = () => { snd.start(); f(b.dataset); }; });
/* the picture moves over so that the card never covers what it talks about */
const shift = () => { const e = $('#dock'); if (!G || !e.classList.contains('on')) return [0, 0]; const r = e.getBoundingClientRect(), w = innerWidth, h = innerHeight; return r.left > w * .3 ? [(w - r.left) / 2, 0] : [0, Math.min(h * .3, (h - r.top) / 2) - 24]; };
function toast(m, s = 3) { const e = $('#toast'); e.textContent = m; e.className = 'on'; tt = time + s; }
function panel(h, c = '') { const p = $('#panel'); p.className = 'scr' + (h ? ' on ' + c : ''); p.innerHTML = h ? `<div class="card">${h}<button class="rnd close" data-x aria-label="Close">${ic('x')}</button></div>` : ''; p.querySelectorAll('[data-x]').forEach(b => { b.onclick = () => panel(); }); const f = p.querySelector('button'); if (f) f.focus({ preventScroll: true }); }
function home() {
  G = null; later = []; panel(); dock(''); pin([]); document.body.className = ''; V.title = 1; V.rise = null; V.halo.visible = false; V.clear(); V.setShops([['bakery', 0], ['books', 1], ['cinema', 5], ['pharmacy', 3], ['bikes', 7], ['food', 4]].map(([id, plot]) => ({ id, plot, title: SHOPS[id].n }))); V.fly({ d: 96, z: 12, pitch: .56 });
  const h = $('#home'), t = S.towns[S.lvl], b = S.best[S.lvl]; h.className = 'scr on'; h.innerHTML = `<div class="hb"><small>IF City Tycoon</small><h1>Market Street</h1><p>Listen to the people on the street. Decide what to open, where and when. Then get a good price from the builder.</p><div class="lv" role="group" aria-label="Your English">${LEVELS.map((l, i) => `<button data-l="${i}" class="${S.lvl === i ? 'on' : ''}" aria-pressed="${S.lvl === i}"><b>${l[0]}</b><span>${l[1]}</span>${S.best[i] ? `<em class="stars">${[1, 2, 3].map(k => `<i class="${k <= S.best[i].stars ? 'on' : ''}">${ic('star')}</i>`).join('')}</em>` : ''}</button>`).join('')}</div><button class="btn go big" data-p>${t && !t.over && (t.week > 1 || t.heard.length) ? `Continue week ${t.week}` : 'Open the street'} ${ic('go')}</button></div>`;
  h.querySelectorAll('[data-l]').forEach(q => { q.onclick = () => { snd.start(); S.lvl = +q.dataset.l; store(); home(); }; }); h.querySelector('[data-p]').insertAdjacentHTML('beforebegin', `<div class="seg" role="group" aria-label="Challenge for next street">${Object.entries(MISSIONS).map(([k,label])=>`<button data-mission="${k}" class="${(S.challenge||'classic')===k?'on':''}">${label}</button>`).join('')}</div><p class="note">Challenge applies to a new street; any saved street is preserved.</p>`); h.querySelectorAll('[data-mission]').forEach(b=>{b.onclick=()=>{S.challenge=b.dataset.mission;store();home();};}); h.querySelector('[data-p]').onclick = () => { snd.start(); start(S.lvl); };
}
function settings() {
  panel(`<h2>Settings</h2><label>Sounds <input type="range" min="0" max="1" step=".1" value="${S.sfx}" data-s></label><div class="seg">${VIEWS.map(([k, t]) => `<button class="${viewOn(k, S.quality) ? 'on' : ''}" data-q="${k}">${t}</button>`).join('')}</div><p class="note">Picture quality changes when you open the game again. Classic needs no 3D: the page opens again with the same game.${ft ? ` Now: ${Math.round(1000 / ft)} pictures a second.` : ''}</p><h3>How to play</h3><ul class="how"><li>Every week, three people tell you what they need, where, and when.</li><li>Choose a business, a place and opening hours.</li><li>Ask the builder what is important, offer it, and name a price. Be polite: builders have limited patience.</li><li>After six weeks, the bank wants its ${money(LOAN)} back, and you want a happy street.</li><li>Drag the picture to look around. ${touch ? 'Use two fingers' : 'Use the wheel'} to come closer.</li></ul>${G ? '<div class="row"><button class="btn" data-r>Start this street again</button></div>' : ''}`);
  const p = $('#panel'); p.querySelector('[data-s]').oninput = e => { S.sfx = +e.target.value; snd.volume(S.sfx); store(); }; p.querySelectorAll('[data-q]').forEach(b => { b.onclick = () => { if (b.dataset.q !== 'classic') { S.quality = b.dataset.q; store(); } if (pickView(b.dataset.q)) return; settings(); }; });
  const r = p.querySelector('[data-r]'); if (r) r.onclick = () => { panel('<h2>Start again?</h2><p class="lead">Your businesses and your money on this street will go.</p><div class="row"><button class="btn go" data-y>Yes, start again</button><button class="btn" data-x>No, keep it</button></div>'); $('#panel [data-y]').onclick = () => start(S.lvl, 1); };
}

/* ---------- frames ---------- */
let last = 0, ft = 0, slow = 0; const stats = {}, open = () => $('#panel').classList.contains('on');
function step(dt) { time += dt; const q = later; later = []; q.forEach(e => { if (time >= e.t) e.f(); else later.push(e); }); if (tt && time > tt) { tt = 0; $('#toast').className = ''; } V.frame(dt); place(); }
function loop(now) { requestAnimationFrame(loop); if (MS.manual) { last = now; return; } const raw = now - last; last = now; step(Math.min(.05, raw / 1000)); V.render(); if (raw < 400) { ft += (raw - ft) * .05; slow = ft > 30 ? slow + 1 : 0; if (slow > 70 && V.scale > .55) { V.scale -= .15; V.resize(); V.render(); slow = 0; } } }
async function boot() {
  const t0 = performance.now(), pct = p => { $('#loadb').style.width = p + '%'; return new Promise(r => setTimeout(r, 0)); }; await pct(15);
  try { V = new View($('#view'), quality(S.quality, auto)); V.shift = shift; V.build(); } catch (e) { console.error(e); $('#load').innerHTML = '<h1>Market Street</h1><p>This device cannot show the 3D street. The City Tycoon board game still works.</p>'; return; }
  await pct(70); V.resize(); pics = V.portraits(); icons = V.icons(); addEventListener('pointerdown', () => snd.start(), true); $('#bset').onclick = settings; $('#bmap').onclick = home; $('#bnote').onclick = notes; addEventListener('resize', () => { V.resize(); V.frame(0); V.render(); place(); });
  const c = $('#view'), P = new Map(); let pinch = 0; c.addEventListener('pointerdown', e => { if (!G) return; c.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; }); c.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) V.zoom(pinch / d); pinch = d; } else if (G.step !== 'deal') V.drag(dx, dy); }); for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, e => P.delete(e.pointerId)); c.addEventListener('wheel', e => { e.preventDefault(); if (G) V.zoom(e.deltaY > 0 ? 1.1 : .91); }, { passive: false });
  addEventListener('keydown', e => { const k = e.key; if (k === 'Escape') { if (open()) { if (!$('#panel').classList.contains('noclose')) panel(); } else if (G) settings(); return; } if (!G || open()) return; if (/^Arrow/.test(k)) { V.drag({ ArrowLeft: 60, ArrowRight: -60 }[k] || 0, { ArrowUp: 60, ArrowDown: -60 }[k] || 0); } if (/^[1-9]$/.test(k)) { const o = document.querySelectorAll('#dock .opts button,#dock .grid button,#dock .hrs button')[k - 1]; if (o) o.click(); } });
  home(); V.snap = 1; step(.01); V.render(); await pct(100); $('#load').className = 'scr'; stats.load = performance.now() - t0; requestAnimationFrame(loop);
}
const MS = window.MS = { S, stats, step, start, home, manual: false, get V() { return V; }, get G() { return G; } }; boot();
