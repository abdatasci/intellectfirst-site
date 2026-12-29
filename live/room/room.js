/* IF Live rooms with private phones (IF Detective, The Secret Guest).
   One screen hosts the game and keeps everything. Every phone gets two things:
     live:<PIN>:h        what everybody may see
     live:<PIN>:x:<id>   what only this player may see. The server signs a token that lets a phone listen to its own private channel only.
   A phone's id is never shown to the other phones: they know each other by seat number and name.
   The same game also runs on one device that is passed round (no PIN, no sign-in, works without internet once open), and alone.
   def: { mode, extra(): more settings when a game starts, saw(g): after every change on the host's screen, tag(H, i) and move(H, i): teams in the lobby,
          the engine's tick(g): true when time has changed something, path, name, line, engine: () => import(rules), phone(v), stage(p), setup(set, seats), min, max, solo, need(n) } */
const L = window.LIVE, $ = (s, r) => (r || document).querySelector(s), view = () => $('#view');
export const esc = L.esc;
export const btn = (label, kind, value, cls = '', more = '') => `<button type="button" class="btn ${cls}" data-do="${kind}"${value !== undefined ? ` data-v="${esc(typeof value === 'object' ? JSON.stringify(value) : value)}"` : ''} ${more}>${label}</button>`;
export const list = (names, seats) => { const n = seats.map(i => esc(names[i])); return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; };
const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
const uid = () => Math.random().toString(36).slice(2, 10);
const say = t => { const e = $('#say'); if (e && e.textContent !== t) e.textContent = t; };

/* draws only when something changed, and keeps the place, the open box and the words somebody is typing */
function draw(root, html) {
  if (root.__h === html) return; root.__h = html; const a = document.activeElement, key = a && root.contains(a) ? a.dataset.key || a.id : '', sel = key && a.selectionStart != null ? [a.selectionStart, a.selectionEnd] : null, y = scrollY;
  const open = [...root.querySelectorAll('details[data-key]')].filter(d => d.open).map(d => d.dataset.key), vals = {}; root.querySelectorAll('input[data-key],textarea[data-key]').forEach(e => { vals[e.dataset.key] = e.value; });
  root.innerHTML = html; root.querySelectorAll('details[data-key]').forEach(d => { if (open.includes(d.dataset.key)) d.open = true; }); root.querySelectorAll('input[data-key],textarea[data-key]').forEach(e => { if (vals[e.dataset.key] != null) e.value = vals[e.dataset.key]; });
  if (key) { const e = [...root.querySelectorAll('[data-key],[id]')].find(x => x.dataset.key === key || x.id === key); if (e) { e.focus({ preventScroll: true }); if (sel && e.setSelectionRange) try { e.setSelectionRange(...sel); } catch {} } } scrollTo(0, y); tick();
}
let T = null, skew = 0, rang = 0;                 // the time of the step, and how far this device's clock is from the host's
const tick = () => { document.querySelectorAll('[data-time]').forEach(e => { if (!T) return; const left = T.off ? T.left : T.end - (Date.now() + skew); e.textContent = clock(left); e.classList.toggle('low', left < 15000); if (left <= 0 && !T.off && rang !== T.end && e.dataset.time === 'host') { rang = T.end; L.sfx('hack'); say('The time for this step is up. Go on when you are ready.'); } }); };
setInterval(tick, 500);
const newStep = (old, p) => { if (!old || old.sn !== p.sn) { scrollTo(0, 0); if (old) L.sfx('coin'); } };

export function room(def) {
  const key = 'if.' + def.mode, Q = new URLSearchParams(location.search), top = (pin, name) => { const e = $('#pinpill'); e.hidden = !pin; e.textContent = pin ? 'PIN ' + pin + (name ? ' · ' + name : '') : ''; };
  const local = L.local ? '&bus=local' : '';

  /* ---------- one phone: the private screen of one seat, in any of the three ways to play ---------- */
  function phoneUI(root, me, send) {
    const ui = { card: false, tab: 'now', sel: {}, notes: L.ls.get(key + '.notes.' + me.game) || '' }; let P = null, V = null, wait = null;
    const paint = () => { if (!P || !V) return; draw(root, V.out ? '<div class="r-c"><h1 class="r-h">You have left this game</h1><p class="r-sub">Ask the host if you want to come back in the next one.</p></div>' : def.phone({ p: P, v: V, i: me.i, ui, busy: !!wait }) + `<details class="r-box" data-key="notes"><summary>My private notes</summary><textarea data-key="nt" rows="5" maxlength="2000" aria-label="My private notes" placeholder="Only you see these notes. They stay on this device.">${esc(ui.notes)}</textarea></details>`); };
    const act = (k, v) => { if (wait) return; wait = { k, v, a: uid() }; send(wait); L.sfx('ok'); paint(); };
    root.onclick = e => { const b = e.target.closest('[data-do],[data-ui]'); if (!b || b.disabled) return; if (b.dataset.ui) { const [a, x] = b.dataset.ui.split('='); if (a === 'card') { ui.card = !ui.card; clearTimeout(ui.hide); if (ui.card && !P.solo) ui.hide = setTimeout(() => { ui.card = false; paint(); }, 90000); } else if (a === 'tab') ui.tab = x; else if (a === 'off') { ui.off = ui.off || {}; ui.off[x] = !ui.off[x]; } else if (a === 'many') { const s = ui.sel[a] = ui.sel[a] || []; const n = s.indexOf(x); if (n >= 0) s.splice(n, 1); else { s.push(x); if (s.length > +(b.dataset.max || 2)) s.shift(); } } else ui.sel[a] = x; return paint(); } let v = b.dataset.v; try { if (v && v[0] === '{') v = JSON.parse(v); } catch {} act(b.dataset.do, v); };
    root.oninput = e => { if (e.target.dataset.key === 'nt') { ui.notes = e.target.value; L.ls.set(key + '.notes.' + me.game, ui.notes); } };
    document.addEventListener('visibilitychange', () => { if (document.hidden && ui.card && !(P && P.solo)) { ui.card = false; paint(); } });       // a phone that is put down shows nothing
    return { set(p, v, ack) { if (p) { if (P && P.sn !== p.sn) { ui.sel = {}; ui.tab = 'now'; ui.card = false; } newStep(P, p); P = p; } if (v) V = v; if (wait && ack === wait.a) wait = null; paint(); if (P && V && def.tell) say(def.tell({ p: P, v: V, i: me.i })); }, pending: () => wait, paint };
  }

  /* ---------- join with a PIN ---------- */
  function joinForm(pin = '', name = '', err = '') {
    top(); view().innerHTML = `<div class="r-c r-slim"><p class="r-eye">${esc(def.name)}</p><h1 class="r-h">Join with your phone</h1><p class="r-sub">Type the PIN from the teacher’s screen, and your first name.</p>
      <form id="jf"><label class="r-lab" for="pin">Game PIN</label><input class="r-inp" id="pin" inputmode="numeric" autocomplete="off" maxlength="6" value="${esc(pin)}"><label class="r-lab" for="nm">Your first name</label><input class="r-inp" id="nm" maxlength="16" autocomplete="given-name" value="${esc(name)}"><p class="r-err" role="alert">${esc(err)}</p><button class="btn big" id="go">Join the game</button></form><p><a class="r-link" href="${def.path}">Other ways to play</a></p></div>`;
    $('#jf').onsubmit = e => { e.preventDefault(); const p = $('#pin').value.replace(/\D/g, ''), n = $('#nm').value.replace(/\s+/g, ' ').trim().slice(0, 16); if (p.length !== 6 || !n) return joinForm(p, n, 'Write the 6-digit PIN and your first name.'); const old = L.ls.get(key + '.me') || {}, me = old.pin === p ? old : { pin: p }; me.name = n; L.ls.set(key + '.me', me); history.replaceState(null, '', '?pin=' + p + local); play(p, me); };
  }
  async function play(pin, me) {
    let r, first; try { r = L.local ? { pid: me.pid || 'p-' + uid() + uid() } : await L.api('join', { pin, pid: me.pid }); } catch (e) { return joinForm(pin, me.name, e.code === 'room' ? 'There is no game with this PIN now. Check the number.' : 'The game did not answer. Check your internet and try again.'); }
    if (r.mode && r.mode !== def.mode) return location.replace('/live/' + r.mode + '/?pin=' + pin);
    me.pid = r.pid; first = r.token; L.ls.set(key + '.me', me); top(pin, me.name); view().innerHTML = '<div id="phone" class="r-phone"></div>'; const root = $('#phone'); draw(root, '<div class="r-c"><p class="r-sub">Connecting…</p></div>');
    const bus = await L.connect({ pin, clientId: me.pid, token: async () => { if (first) { const t = first; first = null; return t; } return (await L.api('join', { pin, pid: me.pid })).token; } });
    const id = { i: -1, game: pin }, hi = () => bus.pub('p', 'hi', { pid: me.pid, name: me.name }), send = m => bus.pub('p', 'do', { pid: me.pid, ...m }); let ui = null, H = null, X = null, game = '';
    const show = () => {
      if (!H) return; const mine = X && X.game === H.game && X.i >= 0;
      if (H.ph === 'lobby' || !H.p || !mine) { ui = null; game = ''; return draw(root, `<div class="r-c"><p class="r-eye">${esc(def.name)}</p><h1 class="r-h">${H.ph === 'lobby' ? 'You are in' : 'One moment'}</h1><p class="r-sub">${H.ph === 'lobby' ? `Wait for the host to start. ${H.names.length} player${H.names.length === 1 ? '' : 's'} so far.` : 'Getting your cards…'}</p><div class="r-chips">${H.names.map(n => `<span class="r-chip">${esc(n)}</span>`).join('')}</div></div>`); }
      if (!ui || game !== H.game + X.i) { game = H.game + X.i; id.i = X.i; id.game = H.game; root.__h = ''; ui = phoneUI(root, id, send); }
      if (X.sn === H.p.sn && X.r === (H.r || [])[X.i]) ui.set(H.p, X.v, X.ack);                                   // the open and the private part must belong to the same moment: they come on two channels
    };
    bus.sub('h', (n, d) => { if (n === 'pub') { H = d; T = d.p && d.p.t; if (d.p) skew = d.p.now - Date.now(); show(); if (d.p && (!X || X.game !== d.game)) hi(); } else if (n === 'who') hi(); });
    bus.sub('x:' + me.pid, (n, d) => { if (n === 'me') { X = d; if (d.name) { me.name = d.name; top(pin, me.name); } show(); } });
    bus.onState(s => { $('#net').hidden = s === 'connected'; if (s === 'connected') hi(); }); hi(); setTimeout(hi, 1200);
    setInterval(() => { const w = ui && ui.pending(); if (w) send(w); if (!H || (H.p && (!X || X.game !== H.game || X.sn !== H.p.sn || X.r !== (H.r || [])[X.i]))) hi(); }, 2500);       // anything that was lost on the way is asked for again
    setInterval(() => bus.pub('p', 'on', { pid: me.pid }), 25000); document.addEventListener('visibilitychange', () => { if (!document.hidden) hi(); });
  }

  /* ---------- the host ---------- */
  async function hostPage() {
    const old = L.ls.get(key + '.host'), again = old && old.pin && Date.now() - old.at < 3 * 3600e3;
    top(); view().innerHTML = `<div class="r-c r-slim"><p class="r-eye">${esc(def.name)}</p><h1 class="r-h">Open a room</h1><p class="r-sub">Put this screen where everybody can see it, or share it in your online lesson. Players join with a QR code or a PIN, and each phone shows only that player’s cards. Nothing secret is ever shown here.</p><button class="btn big" id="new">Open a new room</button>${again ? `<p><button class="btn ghost" id="res">Go on with room ${old.pin} (${old.seats.length} players)</button></p>` : ''}<p class="r-err" id="herr" role="alert"></p><p><a class="r-link" href="${def.path}">Other ways to play</a></p></div>`;
    const open = async H => {
      try {
        const E = await def.engine(); let tok = null, pin; if (L.local) pin = H ? H.pin : String(100000 + Math.random() * 900000 | 0); else if (H) { pin = H.pin; tok = (await L.api('token', { pin, as: 'host' })).token; } else { const r = await L.api('host', { mode: def.mode, title: def.name }); pin = r.room.pin; tok = r.token; }
        H = H || { pin, ph: 'lobby', seats: [], set: { ...E.DEFAULTS, ...(L.ls.get(key + '.set') || {}) }, g: null, game: '' }; hostRun(E, H, tok);
      } catch (e) { console.error(e); $('#herr').innerHTML = e.code === 'login' || e.status === 401 ? `Sign in to open a room. <a class="r-link" href="/login/?next=${encodeURIComponent(def.path + '?host=1')}">Sign in</a>` : e.code === 'quota' ? 'You have opened many rooms today. Try again tomorrow, or play on one device.' : e.code === 'not-configured' ? 'Rooms with a PIN are not switched on here. You can play on one device.' : 'The room did not open. Check your internet and try again, or play on one device.'; }
    };
    $('#new').onclick = () => open(null); if (again) $('#res').onclick = () => open(old);
  }
  async function hostRun(E, H, first) {
    const { pin } = H, seen = {}, sent = {}; top(pin); history.replaceState(null, '', '?host=1' + local); view().innerHTML = '<div id="stage" class="r-stage"></div>'; const root = $('#stage');
    const bus = await L.connect({ pin, clientId: 'host', token: async () => { if (first) { const t = first; first = null; return t; } return (await L.api('token', { pin, as: 'host' })).token; } });
    const away = i => Date.now() - (seen[H.seats[i].id] || 0) > 65000, seatOf = id => H.seats.findIndex(s => s.id === id);
    const tellOne = (i, force) => { const s = H.seats[i]; if (!s || s.gone && !H.g) return; const v = H.g ? E.priv(H.g, i) : null, m = { game: H.game, i, name: s.n, sn: H.g ? H.g.sn : 0, v, ack: s.ack || '' }, t = JSON.stringify(m); if (t !== sent[s.id]) { sent[s.id] = t; s.r = (s.r || 0) + 1; force = 1; } if (force) bus.pub('x:' + s.id, 'me', { ...m, r: s.r }); };
    const sync = () => { H.at = Date.now(); if (H.g) H.seats.forEach((_, i) => tellOne(i)); L.ls.set(key + '.host', H); if (H.g && def.saw) def.saw(H.g); const p = H.g ? E.pub(H.g) : null; T = p && p.t; skew = 0; bus.pub('h', 'pub', { ph: H.ph, game: H.game, names: H.seats.filter(s => !s.gone).map(s => s.n), r: H.seats.map(s => s.r || 0), p }); paint(p); };
    let last = null, ask = null, lastAway = '';
    const paint = p => {
      if (H.ph === 'lobby') { const N = H.seats.length, url = location.origin + def.path + '?pin=' + pin + local, need = def.need(N, H.set); return draw(root, `<div class="r-c"><div class="r-join"><div><p class="r-eye">Join at intellectfirst.com${def.path}</p><p class="r-pin" aria-label="Game PIN ${pin.split('').join(' ')}">${pin}</p></div><div class="r-qr" role="img" aria-label="QR code to join this game">${L.qr(url)}</div></div><h2 class="r-h2">${N ? N + ' player' + (N === 1 ? '' : 's') + ' in the room' : 'Waiting for the first player…'}</h2><div class="r-chips">${H.seats.map((s, i) => `<button type="button" class="r-chip" data-seat="${i}">${esc(s.n)}${H.set.helper === s.id ? ' · plays the people you question' : ''}${def.tag ? def.tag(H, i) : ''}</button>`).join('')}</div>${N ? '<p class="r-small">Tap a name for more.</p>' : ''}${def.setup(H.set, N)}<div class="r-row"><button type="button" class="btn big" data-start ${need ? 'disabled' : ''}>${need || 'Start the game'}</button></div></div>`); }
      const away_ = H.seats.map((_, i) => i).filter(i => !H.seats[i].gone && away(i)); lastAway = away_.join(); newStep(last, p); last = p;
      draw(root, def.stage(p) + `<div class="r-bar">${p.t && !p.over ? `<span class="r-time"><b data-time="host"></b><button type="button" class="btn sm ghost" data-do="pause">${p.t.off ? 'Go on' : 'Pause'}</button>${def.fair ? '' : '<button type="button" class="btn sm ghost" data-do="more">+1 min</button>'}</span>` : ''}${def.controls(p)}<button type="button" class="btn sm ghost" data-people>Players${away_.length ? ` · ${away_.length} not connected` : ''}</button></div>`); if (def.tellAll) say(def.tellAll(p));
    };
    const people = () => box(`<h2 class="r-h2">Players</h2>${H.seats.map((s, i) => s.gone ? '' : `<div class="r-line"><span>${esc(s.n)}<small>${away(i) ? 'not connected' : 'connected'}</small></span><button type="button" class="btn sm ghost" data-out="${i}">Take out</button></div>`).join('')}<p class="r-small">If a phone has gone for good, take the player out: their cards go to the others. A phone that only lost the internet comes back by itself.</p>${H.g ? '<div class="r-row"><button type="button" class="btn ghost" data-end>End this game</button></div>' : ''}`, e => { const o = e.target.closest('[data-out]'); if (o) { drop(+o.dataset.out); return true; } if (e.target.closest('[data-end]')) { lobby(); return true; } });
    const drop = i => { if (H.g) { if (E.leave(H.g, i)) H.seats[i].gone = 1; } else H.seats.splice(i, 1); sync(); }, lobby = () => { H.ph = 'lobby'; H.g = null; H.game = ''; last = null; H.seats = H.seats.filter(s => !s.gone); sync(); };
    root.onclick = e => {
      const c = e.target.closest('[data-seat]'); if (c) { const i = +c.dataset.seat, s = H.seats[i]; return box(`<h2 class="r-h2">${esc(s.n)}</h2><div class="r-row">${def.helper ? `<button type="button" class="btn" data-help>${H.set.helper === s.id ? 'Play as everybody else' : def.helper}</button>` : ''}${def.move ? '<button type="button" class="btn" data-move>Move to the next team</button>' : ''}<button type="button" class="btn ghost" data-out>Take out of the room</button></div>`, x => { if (x.target.closest('[data-move]')) { def.move(H, i); sync(); return true; } if (x.target.closest('[data-help]')) { H.set.helper = H.set.helper === s.id ? '' : s.id; sync(); return true; } if (x.target.closest('[data-out]')) { drop(i); return true; } }); }
      const o = e.target.closest('[data-set]'); if (o) { const [k, v] = o.dataset.set.split('='); H.set[k] = isNaN(v) || v === '' ? v : +v; L.ls.set(key + '.set', { ...H.set, helper: '' }); return sync(); }
      if (e.target.closest('[data-start]')) return start(); if (e.target.closest('[data-people]')) return people(); if (e.target.closest('[data-again]')) return lobby();
      const b = e.target.closest('[data-do]'); if (b && H.g && E.host(H.g, b.dataset.do, b.dataset.v)) sync();
    };
    const start = () => { if (def.need(H.seats.length, H.set)) return; H.seats.forEach(s => { s.ack = ''; }); H.game = uid(); H.g = E.make({ ...H.set, ...(def.extra ? def.extra(H) : {}), seen: L.ls.get(key + '.seen') || [] }, H.seats.map(s => s.n), H.seats.findIndex(s => s.id === H.set.helper)); H.ph = 'play'; if (H.g.keep) L.ls.set(key + '.seen', H.g.keep); last = null; sync(); };
    bus.sub('p', (n, d, from) => {
      if (!d) return; const id = L.local || !from || /^host-/.test(from) ? d.pid : from; if (!/^p-[a-z0-9]{6,20}$/.test(id || '')) return; seen[id] = Date.now(); let i = seatOf(id);
      if (n === 'on') { if (H.g && lastAway && lastAway.split(',').includes(String(i))) paint(E.pub(H.g)); return; }
      if (n === 'hi') {
        if (i < 0) { if (H.seats.filter(s => !s.gone).length >= def.max || (H.g && !E.join)) return; const base = String(d.name || 'Player').replace(/\s+/g, ' ').trim().slice(0, 16) || 'Player'; let nm = base, k = 2; while (H.seats.some(s => s.n.toLowerCase() === nm.toLowerCase())) nm = base + ' ' + k++; H.seats.push({ id, n: nm }); if (H.g) E.join(H.g, nm); L.sfx('coin'); sync(); i = seatOf(id); }
        tellOne(i, 1); const p = H.g ? E.pub(H.g) : null; bus.pub('h', 'pub', { ph: H.ph, game: H.game, names: H.seats.filter(s => !s.gone).map(s => s.n), r: H.seats.map(s => s.r || 0), p }); return;
      }
      if (n === 'do' && H.g && i >= 0 && typeof d.a === 'string') { if (H.seats[i].ack === d.a) return tellOne(i, 1); H.seats[i].ack = d.a.slice(0, 12); E.act(H.g, i, d.k, d.v); sync(); }
    });
    bus.onState(s => { $('#net').hidden = s === 'connected'; if (s === 'connected') { bus.pub('h', 'who', {}); sync(); } });
    H.seats.forEach(s => { seen[s.id] = Date.now(); }); bus.pub('h', 'who', {}); sync(); setInterval(() => { if (H.g) { const now = H.seats.map((_, i) => i).filter(i => !H.seats[i].gone && away(i)).join(); if (now !== lastAway) paint(E.pub(H.g)); } }, 10000);
    if (E.tick) setInterval(() => { if (H.g && E.tick(H.g)) sync(); }, 200);
    if (window.__iftest || location.hash === '#test') window.__host = { H, E, sync };
  }
  function box(html, on) { const d = document.createElement('dialog'); d.className = 'r-dlg'; d.innerHTML = html + '<div class="r-row"><button type="button" class="btn ghost" data-x>Close</button></div>'; document.body.append(d); d.onclick = e => { if (e.target === d || e.target.closest('[data-x]') || (on && on(e))) d.close(); }; d.onclose = () => d.remove(); d.showModal(); return d; }

  /* ---------- one device: passed round, or alone ---------- */
  async function onePage(alone) {
    const E = await def.engine(), store = key + (alone ? '.solo' : '.pass'), set = { ...E.DEFAULTS, ...(L.ls.get(key + '.set') || {}), helper: '' }; let names = L.ls.get(key + '.names') || ['', '', '', '']; const old = L.ls.get(store); top();
    const menu = () => {
      view().innerHTML = '<div id="menu"></div>'; const root = $('#menu'), N = alone ? 1 : names.length;
      const paint = () => draw(root, `<div class="r-c"><p class="r-eye">${esc(def.name)}</p><h1 class="r-h">${alone ? 'Play alone' : 'One device for everybody'}</h1><p class="r-sub">${alone ? def.solo : 'Put the device in the middle of the table. When a name lights up, pass it to that person: only they look at their private screen. No PIN, no sign-in, and no internet after this page has opened.'}</p>${old && old.g && !old.g.over ? '<p><button type="button" class="btn ghost" data-old>Go on with the last game</button></p>' : ''}${alone ? '' : `<div class="r-box"><h2 class="r-h3">Players</h2>${names.map((n, i) => `<label class="r-name"><span>Player ${i + 1}</span><input class="r-inp" data-key="n${i}" maxlength="16" value="${esc(n)}"></label>`).join('')}<div class="r-row"><button type="button" class="btn sm ghost" data-less ${names.length <= def.min ? 'disabled' : ''}>One less</button><button type="button" class="btn sm ghost" data-plus ${names.length >= def.max ? 'disabled' : ''}>One more</button></div></div>`}${def.setup(set, N)}<div class="r-row"><button type="button" class="btn big" data-start>Start</button></div><p><a class="r-link" href="${def.path}">Other ways to play</a></p></div>`);
      const read = () => { root.querySelectorAll('[data-key^="n"]').forEach((e, i) => { names[i] = e.value.trim().slice(0, 16); }); };
      root.onclick = e => { const o = e.target.closest('[data-set]'); read(); if (o) { const [k, v] = o.dataset.set.split('='); set[k] = isNaN(v) || v === '' ? v : +v; L.ls.set(key + '.set', set); return paint(); } if (e.target.closest('[data-plus]')) { names.push(''); return menu(); } if (e.target.closest('[data-less]')) { names.pop(); return menu(); } if (e.target.closest('[data-old]')) return run(old.g); if (e.target.closest('[data-start]')) { L.ls.set(key + '.names', names); const g = E.make({ ...set, seen: L.ls.get(key + '.seen') || [] }, alone ? ['You'] : names.map((n, i) => n || 'Player ' + (i + 1)), -1); if (!alone) g.one = 1; if (g.keep) L.ls.set(key + '.seen', g.keep); run(g); } }; paint();
    };
    const run = g => {
      let who = alone ? 0 : -1, last = null, game = uid(), ui = null; skew = 0; const save = () => L.ls.set(store, { g, at: Date.now() });
      view().innerHTML = '<div id="stage" class="r-stage"></div><div id="phone" class="r-phone"></div>'; const S = $('#stage'), F = $('#phone');
      const bar = p => `<div class="r-bar">${p.t && !p.over ? `<span class="r-time"><b data-time="host"></b><button type="button" class="btn sm ghost" data-do="pause">${p.t.off ? 'Go on' : 'Pause'}</button>${def.fair ? '' : '<button type="button" class="btn sm ghost" data-do="more">+1 min</button>'}</span>` : ''}${def.controls(p)}<button type="button" class="btn sm ghost" data-quit>End this game</button></div>`;
      const send = m => { E.act(g, who, m.k, m.v); save(); setTimeout(() => paint(m.a), 0); };
      const paint = ack => {
        const p = E.pub(g); T = p.t; save(); newStep(last, p); last = p; const D = E.due(g);
        if (alone) { S.hidden = false; draw(S, bar(p)); F.hidden = false; if (!ui) ui = phoneUI(F, { i: 0, game }, send); return ui.set(p, E.priv(g, 0), ack); }
        S.hidden = who >= 0; F.hidden = who < 0; if (who < 0) return draw(S, def.stage(p) + `<div class="r-box r-pass"><h2 class="r-h3">${D.length ? 'Pass the device to a name with a dot' : 'Private screens'}</h2><div class="r-chips">${p.names.map((n, i) => p.gone.includes(i) ? '' : `<button type="button" class="r-chip${D.includes(i) ? ' due' : ''}" data-who="${i}">${D.includes(i) ? '<span aria-hidden="true">● </span>' : ''}${esc(n)}${D.includes(i) ? '<span class="r-sr"> has something to do</span>' : ''}</button>`).join('')}</div></div>` + bar(p));
        if (ui) ui.set(p, E.priv(g, who), ack);
      };
      const gate = i => { who = i; S.hidden = true; F.hidden = false; ui = null; F.__h = ''; F.onclick = null; F.innerHTML = `<div class="r-c r-gate"><p class="r-eye">Private screen</p><h1 class="r-h">Pass the device to ${esc(g.names[i])}</h1><p class="r-sub">Everybody else, please look away.</p><div class="r-row"><button type="button" class="btn big" id="iam">I am ${esc(g.names[i])}</button><button type="button" class="btn ghost" id="noo">Go back</button></div></div>`; $('#iam').focus(); $('#noo').onclick = shut; $('#iam').onclick = () => { F.innerHTML = '<div class="r-hide"><button type="button" class="btn big" id="shut">Hide my screen and give the device back</button></div><div id="mine"></div>'; ui = phoneUI($('#mine'), { i, game: game + i }, send); ui.set(E.pub(g), E.priv(g, i)); $('#shut').onclick = shut; }; };
      const shut = () => { who = -1; ui = null; F.innerHTML = ''; S.__h = ''; paint(); scrollTo(0, 0); };
      S.onclick = e => { const w = e.target.closest('[data-who]'); if (w) return gate(+w.dataset.who); if (e.target.closest('[data-quit]')) return box('<h2 class="r-h2">End this game?</h2><p class="r-sub">The game is not saved.</p><div class="r-row"><button type="button" class="btn" data-yes>End the game</button></div>', x => { if (x.target.closest('[data-yes]')) { L.ls.set(store, null); location.reload(); return true; } }); if (e.target.closest('[data-again]')) { L.ls.set(store, null); return location.reload(); } const b = e.target.closest('[data-do]'); if (b && E.host(g, b.dataset.do, b.dataset.v)) paint(); };
      if (alone) F.addEventListener('click', e => { if (e.target.closest('[data-again]')) { L.ls.set(store, null); location.reload(); } }); paint();
    };
    menu();
  }

  /* ---------- start ---------- */
  const pin = (Q.get('pin') || '').replace(/\D/g, '');
  if (Q.has('host')) hostPage(); else if (pin || Q.has('join')) { const me = L.ls.get(key + '.me'); if (me && pin && me.pin === pin && me.name) play(pin, me); else joinForm(pin, ''); } else if (Q.has('pass')) onePage(false); else if (Q.has('solo') && def.solo) onePage(true); else if (Q.has('print') && def.print) def.print(view(), Q); else def.home(view());
}
