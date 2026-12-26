/* IF Live challenges · the screens around a game: choose a classmate, invitation, lobby, result. The games are in play-<mode>.js.
   Test version: made-up students (?as=maya&w=<test room>). On the live site the server answers "off" and this page says so. */
import { $, $$, esc, nth, mmss, api, signIn, q, ls, beep, sound, COLORS, CAR_NAMES } from './kit.js?v=1';
const view = $('#view'), PLAY = { race: './play-race.js?v=1', classic: './play-classic.js?v=1' };
const ICON = { race: '🏎️', classic: '🎯' }, SAY = { race: 'Steer, dodge, collect. Right answers charge your turbo.', classic: 'Eight questions, everyone at their own speed.' };
const WORD = { line: 'No connection. Check your internet and try again.', limit: 'You have sent many invitations. Take a break and try again in an hour.', 'limit-pair': 'You have already invited this classmate five times today.', later: 'This classmate cannot take a new invitation just now. Try again in a while.', resting: 'This classmate is not taking challenges now.', open: 'You already have three open challenges. Close one first.', 'not-allowed': 'This classmate is not available.', expired: 'This invitation has ended.', late: 'This challenge has already started or ended.', other: 'This invitation is for another student.', link: 'This link does not work any more.', missing: 'This challenge is not there any more.', nobody: 'Nobody from this game can play again now.', young: 'For younger students a parent has to agree first. Ask your teacher.', 'not-connected': 'Your IF Bot is not connected yet.', 'not-ready': 'Not everybody is ready yet.' };
let who = q.get('as') || '', room = q.get('w') || '', H = null, S = { name: '' }, timer = 0, game = null, turn = 0, heard = new Set();
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3800); }, oops = e => toast(WORD[e.code] || 'Something went wrong. Please try again.');
const every = (ms, f) => { clearTimeout(timer); const my = ++turn, run = async () => { if (my !== turn) return; if (!document.hidden) try { await f(); } catch (e) { if (my === turn && e.code !== 'line') console.warn(e); } if (my === turn) timer = setTimeout(run, ms); }; timer = setTimeout(run, ms); };
const go = (name, html) => { if (game) { game.stop(); game = null; } turn++; clearTimeout(timer); S = { name }; document.body.dataset.screen = name; $('#alert').innerHTML = ''; view.innerHTML = html; scrollTo(0, 0); };
const face = (x, big) => `<span class="face${big ? ' big' : ''}" style="background:${COLORS[(x.car || 0) % 8]}">${esc([...x.n][0])}</span>`;
const link = id => { const u = new URL(location.href); u.searchParams.delete('i'); u.hash = id ? 'm=' + id : ''; history.replaceState(null, '', u); };
const busy = async (b, f) => { if (b.disabled) return; b.disabled = true; try { await f(); } catch (e) { oops(e); } finally { b.disabled = false; } };

/* ---------- start ---------- */
async function start() {
  if (!who || !/^[a-z0-9]{6,12}$/.test(room)) return pickStudent();
  try { signIn((await api('demo/enter', { world: room, who })).token); } catch (e) { return closed(e); }
  try {
    const t = q.get('i'); if (t) { try { const { id } = await api('open', { token: t }); return openMatch(id); } catch (e) { link(''); await home(); return message(e.code === 'other' ? 'This invitation is for another student' : 'This invitation has ended', e.code === 'other' ? 'Sign in with the account that got the message, then open the link again.' : 'Ask your classmate for a new one, or send a challenge yourself.'); } }
    const id = (location.hash.match(/m=([a-f0-9]{24})/) || [])[1]; if (id) try { return await openMatch(id); } catch { link(''); } await home();
  } catch (e) { closed(e); }
}
function closed(e) { go('closed', e.code === 'off' || e.status === 404 ? '<div class="card mid"><h1>Not open yet</h1><p>Student challenges are being tested. Your class games are where they always are.</p><a class="btn" href="/live/">Go to IF Live</a></div>' : '<div class="card mid"><h1>No connection</h1><p>Check your internet, then try again.</p><button class="btn" id="re">Try again</button></div>'); const b = $('#re'); if (b) b.onclick = start; }
function message(h, t) { const d = document.createElement('div'); d.className = 'notice'; d.innerHTML = `<b>${esc(h)}</b><span>${esc(t)}</span><button class="x" aria-label="Close">✕</button>`; view.prepend(d); $('.x', d).onclick = () => d.remove(); }
function pickStudent() {
  const w = room || Math.random().toString(36).slice(2, 10).padEnd(8, 'x'), N = { maya: 'Maya', leo: 'Leo', aisha: 'Aisha', daniel: 'Daniel', sofia: 'Sofia (another class)', noah: 'Noah (young learner)' };
  go('pick', `<div class="card mid"><small class="tagline">Test version · made-up students</small><h1>Who are you today?</h1><p>Open this page on two phones with the same test room and two different students.</p><div class="people">${Object.entries(N).map(([k, n]) => `<a class="btn ghost" href="?as=${k}&w=${w}">${n}</a>`).join('')}</div><p class="small">Test room: <b>${esc(w)}</b> · <a href="/live/challenge/test/?w=${w}">Two phones side by side</a></p></div>`);
}

/* ---------- choose a classmate ---------- */
let pickd = new Set(), mode = 'race', level = '', key = '';
const newKey = () => { key = Math.random().toString(36).slice(2) + Date.now().toString(36); };
async function home() {
  H = await api('home'); level = level || H.me.level; if (!H.levels.includes(level)) level = H.levels[0]; pickd.clear(); newKey(); link('');
  go('home', `<section class="hero"><h1>Challenge a classmate</h1><p>A private game for two to four. Only the people you invite can join.</p></section><div id="res"></div>
  <section class="card"><h2>Game</h2><div class="modes" role="radiogroup" aria-label="Game">${H.modes.map(m => `<button class="mode" role="radio" data-m="${m.id}"><b>${ICON[m.id]} ${esc(m.title)}</b><span>${esc(SAY[m.id])}</span></button>`).join('')}</div>
  <h2>Classmates <em id="cnt"></em></h2><div class="mates" id="mates"></div><h2>Level of the questions</h2><div class="lv" role="radiogroup" aria-label="Level">${H.levels.map(l => `<button role="radio" data-l="${l}">${l}</button>`).join('')}</div>
  <button class="btn big" id="send">Send the invitation</button></section>
  <details class="card set" id="set"><summary>Invitation settings</summary><label class="sw"><input type="checkbox" id="dnd"><span>Do not disturb<small>Nobody can invite you while this is on.</small></span></label><label class="sw"><input type="checkbox" id="bot"><span>Tell me in the IF Bot<small id="bots"></small></span></label><div id="blk"></div></details>`);
  $('#who').textContent = H.me.name; $$('.mode').forEach(b => { b.onclick = () => { mode = b.dataset.m; marks(); }; }); $$('.lv button').forEach(b => { b.onclick = () => { level = b.dataset.l; marks(); }; });
  $('#send').onclick = e => busy(e.currentTarget, async () => { if (!pickd.size) return toast('Choose one to three classmates first.'); const { id } = await api('create', { mode, level, to: [...pickd], key }); await openMatch(id); });
  const set = (k, el) => { el.onchange = async () => { try { await api('prefs', { [k]: el.checked }); H.prefs[k] = el.checked; } catch (e) { el.checked = !el.checked; oops(e); } }; }; set('dnd', $('#dnd')); set('bot', $('#bot')); $('#dnd').checked = H.prefs.dnd; $('#bot').checked = H.prefs.bot; $('#bot').disabled = H.me.young || !H.me.bot; $('#bots').textContent = H.me.young ? WORD.young : !H.me.bot ? 'Connect your IF Bot in My account first.' : 'Off until you switch it on. Never at night, five a day at most.';
  marks(); draw(); alerts(H.invites); every(4000, async () => { H = await api('home'); draw(); alerts(H.invites); });
}
function marks() { $$('.mode').forEach(b => { b.classList.toggle('on', b.dataset.m === mode); b.setAttribute('aria-checked', b.dataset.m === mode); }); $$('.lv button').forEach(b => { b.classList.toggle('on', b.dataset.l === level); b.setAttribute('aria-checked', b.dataset.l === level); }); }
function draw() {
  if (S.name !== 'home') return; const sig = JSON.stringify([H.mates, H.blocked, H.active, [...pickd]]); if (S.sig === sig) return; S.sig = sig; for (const r of [...pickd]) if (!H.mates.some(m => m.ref === r && !m.rest)) pickd.delete(r);
  $('#mates').innerHTML = H.mates.length ? H.mates.map((m, i) => `<div class="mate${m.rest ? ' rest' : ''}"><button class="pickm" data-r="${m.ref}" aria-pressed="${pickd.has(m.ref)}" ${m.rest ? 'disabled' : ''}>${face({ n: m.name, car: i + 1 })}<span><b>${esc(m.name)}</b><small>${m.rest ? 'Not taking challenges now' : m.muted ? 'Muted: no alerts from them' : 'Same class'}</small></span><i class="tick">✓</i></button><button class="more" data-r="${m.ref}" data-n="${esc(m.name)}" data-u="${m.muted ? 1 : ''}" aria-label="Mute or block ${esc(m.name)}">⋯</button></div>`).join('') : '<p class="empty">There is nobody from your class here yet.</p>'; $('#cnt').textContent = pickd.size ? pickd.size + ' of 3' : '';
  $$('.pickm').forEach(b => { b.onclick = () => { const r = b.dataset.r; if (pickd.has(r)) pickd.delete(r); else if (pickd.size < 3) pickd.add(r); else return toast('Three classmates at most.'); newKey(); draw(); const n = $(`.pickm[data-r="${r}"]`); if (n) n.focus(); }; });
  $$('.more').forEach(b => { b.onclick = () => sheet(b.dataset.n, [[b.dataset.u ? 'Unmute' : 'Mute', b.dataset.u ? 'Show alerts from them again.' : 'Their invitations wait here quietly.', () => mate(b.dataset.r, b.dataset.u ? 'unmute' : 'mute')], ['Block', 'You will not see each other here. They are not told.', () => mate(b.dataset.r, 'block')]]); });
  $('#blk').innerHTML = H.blocked.length ? '<h3>Blocked</h3>' + H.blocked.map(m => `<p class="blk">${esc(m.name)} <button class="btn ghost sm" data-r="${m.ref}">Unblock</button></p>`).join('') : ''; $$('#blk button').forEach(b => { b.onclick = () => mate(b.dataset.r, 'unblock'); });
  $('#res').innerHTML = H.active ? `<button class="card resume" id="back"><b>${H.active.phase === 'lobby' ? 'Your lobby is open' : 'Your game is running!'}</b><span>${ICON[H.active.mode]} with ${H.active.with.map(esc).join(', ')}</span><em>Return →</em></button>` : ''; if (H.active) $('#back').onclick = e => busy(e.currentTarget, () => openMatch(H.active.id));
}
async function mate(ref, act) { try { await api('mate', { ref, act }); H = await api('home'); draw(); toast({ block: 'Blocked.', unblock: 'Unblocked.', mute: 'Muted.', unmute: 'Alerts are back on.' }[act]); } catch (e) { oops(e); } }
function sheet(title, items) { const d = document.createElement('dialog'); d.className = 'sheet'; d.innerHTML = `<h2>${esc(title)}</h2>${items.map((x, i) => `<button data-i="${i}"><b>${esc(x[0])}</b><small>${esc(x[1] || '')}</small></button>`).join('')}<button class="shut">Cancel</button>`; document.body.append(d); d.onclose = () => d.remove(); d.onclick = e => { const b = e.target.closest('button'); if (e.target === d || b) d.close(); if (b && b.dataset.i) items[+b.dataset.i][2](); }; d.showModal(); }

/* ---------- the alert for an invited student who is in the app ---------- */
function alerts(L) {
  const box = $('#alert'), x = L.find(i => i.id !== S.id); if (!x) { box.innerHTML = ''; return; } if (box.dataset.id === x.id && box.innerHTML) { const t = $('time', box); if (t) t.textContent = mmss(x.left); return; } box.dataset.id = x.id;
  box.innerHTML = `<div class="inv${x.quiet ? ' quiet' : ''}"><span class="em">${ICON[x.mode]}</span><p><b>${esc(x.from)} ${x.again ? 'wants a rematch' : 'challenges you'}</b><small>${esc(x.mode === 'race' ? 'Race' : 'Classic')} · ${esc(x.level)} · <time>${mmss(x.left)}</time></small></p><button class="btn sm" data-a="open">Open</button></div>`; $('[data-a]', box).onclick = e => busy(e.currentTarget, () => openMatch(x.id));
  if (!x.quiet && !heard.has(x.id)) { heard.add(x.id); beep('invite'); }
}

/* ---------- one match ---------- */
async function openMatch(id) { const m = await api('match?id=' + id); link(id); route(m); }
function route(m) {
  if (m.phase === 'done' || m.mine === 'left' && m.start) return m.result ? result(m) : gone('You left this game.', m);
  if (m.phase === 'off' || ['declined', 'expired', 'missed', 'left'].includes(m.mine)) return gone({ declined: 'You said no this time.', expired: 'This invitation has ended.', missed: 'The game started without you.' }[m.mine] || (m.party.some(x => x.st === 'declined') ? 'Your classmate cannot play now.' : m.party.some(x => x.st === 'expired') ? 'Nobody answered in time.' : 'This challenge was closed.'), m);
  if (m.mine === 'invited') return invited(m); if (m.phase === 'count' || m.phase === 'play') return play(m); lobby(m);
}
function gone(t) { link(''); go('gone', `<div class="card mid"><h1>${esc(t)}</h1><button class="btn" id="hm">Back to challenges</button></div>`); $('#hm').onclick = () => home().catch(closed); }
function invited(m) {
  const h = m.party[0]; go('invited', `<div class="card mid invite">${face(h, 1)}<small class="tagline">${m.again ? 'Rematch' : 'Private challenge'}</small><h1>${esc(h.n)} challenges you</h1><p>${ICON[m.mode]} <b>${m.mode === 'race' ? 'Race' : 'Classic'}</b> · ${esc(m.level)} questions${m.party.length > 2 ? ' · with ' + m.party.slice(1).filter(x => x.p !== m.you).map(x => esc(x.n)).join(', ') : ''}</p><p class="small">Open for <time id="left">${mmss(m.left)}</time></p><div class="two"><button class="btn big" id="yes">Accept</button><button class="btn big ghost" id="no">Not now</button></div></div>`); S.id = m.id;
  const act = a => async () => route(await api('act', { id: m.id, act: a })); $('#yes').onclick = e => { beep('tick'); busy(e.currentTarget, act('accept')); }; $('#no').onclick = e => busy(e.currentTarget, async () => { await api('act', { id: m.id, act: 'decline' }); await home(); }); $('#yes').focus();
  every(2000, async () => { const n = await api('match?id=' + m.id); if (n.mine !== 'invited' || n.phase !== 'lobby') return route(n); $('#left').textContent = mmss(n.left); });
}
function lobby(m) {
  go('lobby', `<div class="card lob"><small class="tagline">${ICON[m.mode]} ${m.mode === 'race' ? 'Race' : 'Classic'} · ${esc(m.level)}</small><h1>Lobby</h1><div class="seats" id="seats"></div><div id="cars"${m.mode === 'race' ? '' : ' hidden'}><h2>Your car</h2><div class="cars" role="radiogroup" aria-label="Your car">${COLORS.map((c, i) => `<button role="radio" data-c="${i}" style="--c:${c}" aria-label="${CAR_NAMES[i]}"></button>`).join('')}</div></div><button class="btn big" id="rdy">I'm ready</button><p class="small" id="hint" aria-live="polite"></p><div class="two"><button class="btn ghost sm" id="solo" hidden>Start without the others</button><button class="btn ghost sm" id="lv">Leave</button></div></div>`); S.id = m.id;
  const act = async (a, x) => paint(await api('act', { id: m.id, act: a, ...x })), me = () => m.party.find(x => x.p === m.you);
  $$('.cars button').forEach(b => { b.onclick = () => act('ready', { on: me().ready, car: +b.dataset.c }).catch(oops); }); $('#rdy').onclick = e => busy(e.currentTarget, () => act('ready', { on: !me().ready })); $('#solo').onclick = e => busy(e.currentTarget, () => act('go')); $('#lv').onclick = e => busy(e.currentTarget, async () => { await api('act', { id: m.id, act: 'leave' }); await home(); });
  function paint(n) {
    m = n; if (S.name !== 'lobby') return; if (n.phase !== 'lobby' || n.mine !== 'accepted') return route(n); const T = { invited: 'Invited · ' + mmss(n.left), declined: 'Cannot play now', expired: 'No answer', left: 'Left', missed: 'Missed' };
    $('#seats').innerHTML = n.party.map(x => `<div class="seat ${x.st}${x.ready ? ' ready' : ''}">${face(x, 1)}<b>${esc(x.p === n.you ? 'You' : x.n)}</b><small>${x.st === 'accepted' ? (x.ready ? '✓ Ready' : 'Getting ready…') : T[x.st]}</small></div>`).join('');
    $$('.cars button').forEach(b => { const on = +b.dataset.c === me().car; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); $('#rdy').textContent = me().ready ? 'Wait, not ready' : "I'm ready"; $('#rdy').classList.toggle('ghost', me().ready);
    const wait = n.party.filter(x => x.st === 'invited'), slow = n.party.filter(x => x.st === 'accepted' && !x.ready); $('#hint').textContent = wait.length ? 'Waiting for ' + wait.map(x => x.n).join(', ') + ' to answer.' : slow.some(x => x.p !== n.you) && me().ready ? 'Waiting for ' + slow.map(x => x.n).join(', ') + '.' : 'The game starts when everybody is ready.'; $('#solo').hidden = !(n.host === n.you && wait.length && !slow.length && n.party.filter(x => x.st === 'accepted').length > 1);
  }
  paint(m); every(1200, async () => paint(await api('match?id=' + m.id)));
}
async function play(m) {
  go('play', '<div class="load">Getting the road ready…</div>'); S.id = m.id; const mod = await import(PLAY[m.mode]); if (S.id !== m.id || S.name !== 'play') return;
  game = window.__game = mod.mount(view, m, { done: r => { if (r) result(r); else home().catch(closed); }, leave: async () => { try { await api('act', { id: m.id, act: 'leave' }); } catch { } home().catch(closed); } });
}

/* ---------- result ---------- */
function result(m) {
  const n = p => m.party.find(x => x.p === p), rows = m.result.rows, me = rows.find(r => r.p === m.you), race = m.mode === 'race', tie = me && rows.filter(r => r.place === me.place).length > 1, top = me && me.place === 1 && (!race || me.fin);
  go('result', `<div class="card mid res"><small class="tagline">${ICON[m.mode]} Result</small><h1>${!me ? 'Result' : tie && top ? 'Dead heat! Shared first place' : top ? 'You win!' : race && !me.fin ? 'Out of time' : 'You are ' + nth(me.place)}</h1>
  <ol class="table">${rows.map(r => `<li class="${r.p === m.you ? 'me' : ''}"><b class="pl">${r.place}</b>${face(n(r.p))}<span><b>${esc(r.p === m.you ? 'You' : n(r.p).n)}</b><small>${race ? (r.fin ? (r.fin * .05).toFixed(2) + ' s' : r.gone ? 'left the race' : Math.round(r.d) + ' m') : r.s + ' points'}</small></span>${race ? `<em title="Driving points">⭐ ${r.s}</em>` : ''}<em title="Right answers">🔤 ${r.ok}/${r.n}</em></li>`).join('')}</ol>
  <p class="small">${race ? 'The first over the line wins. ⭐ stars come from driving, 🔤 from right answers.' : 'Points for right and quick answers.'} Points are only for this game.</p><div class="ask2" id="again"></div><div class="two"><button class="btn big" id="re">Rematch</button><button class="btn big ghost" id="hm">Back</button></div><button class="lnk" id="rep">Report a problem with a player</button></div>`); S.id = m.id; link(m.id); if (top) beep('win');
  $('#hm').onclick = e => busy(e.currentTarget, home); $('#re').onclick = e => busy(e.currentTarget, async () => { const x = await api('act', { id: m.id, act: 'rematch' }); link(x.id); route(x); });
  const others = rows.filter(r => r.p !== m.you), why = p => sheet('What happened with ' + n(p).n + '?', [['name', 'The name is not OK'], ['unkind', 'Unkind behaviour'], ['too-many', 'Too many invitations'], ['cheating', 'Unfair play'], ['other', 'Something else']].map(([k, t]) => [t, '', () => api('report', { id: m.id, who: p, why: k }).then(() => toast('Thank you. The school will look at it.'), oops)])); $('#rep').onclick = () => others.length === 1 ? why(others[0].p) : sheet('Who is it about?', others.map(r => [n(r.p).n, '', () => why(r.p)]));
  every(2000, async () => { const x = await api('match?id=' + m.id); if (!x.next) return; const y = await api('match?id=' + x.next).catch(() => null), b = $('#again'); if (!y || y.mine !== 'invited' || y.phase !== 'lobby') { b.innerHTML = ''; return; } if (!b.innerHTML) beep('invite'); b.innerHTML = `<b>${esc(y.party[0].n)} wants a rematch</b><span>Press Rematch to join. ${mmss(y.left)}</span>`; $('#re').textContent = 'Join the rematch'; });
}
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
start();
