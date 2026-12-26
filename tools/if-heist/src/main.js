/* IF Heist: Operation Lost Gallery. /live/heist/  ?pin= join · ?host=1 teacher · ?solo=1 alone · &bus=local one device, no internet · &demo=8 made-up players · &view=classic|3d */
import { teacher } from './teacher.js';
import { Phone } from './phone.js';
import { Keeper } from './host.js';
import { pair, newKey } from './net.js';
import { LEVELS } from './content.js';
import { $, esc, S, get, put } from './ui.js';
const L = window.LIVE, Q = new URLSearchParams(location.search), root = $('#app'), ME = 'heist.me'; document.body.classList.toggle('large', S.big);
const pid = () => 'p-' + Array.from(crypto.getRandomValues(new Uint8Array(5)), b => b.toString(16).padStart(2, '0')).join('');
function joinPage(pin, name, err) {
  root.innerHTML = `<div class="page"><form class="card" id="f"><p class="eye">IF Live · pilot</p><h1>IF Heist</h1><p>Enter the PIN from the teacher’s screen and your first name.</p><input id="pin" inputmode="numeric" maxlength="6" autocomplete="off" aria-label="Game PIN" placeholder="Game PIN" value="${esc(pin)}"><input id="nm" maxlength="14" autocomplete="given-name" aria-label="Your first name" placeholder="Your first name" value="${esc(name)}"><p class="err" role="alert">${esc(err || '')}</p><button class="btn wide">Join the crew</button><div class="row"><a href="/live/heist/race/">New: Escape Race</a><a href="?solo=1">Practise alone</a><a href="?host=1">I am the teacher</a></div></form></div>`;
  $('#f').onsubmit = e => { e.preventDefault(); const p = $('#pin').value.replace(/\D/g, ''), n = $('#nm').value.trim(); if (p.length !== 6 || !n) return joinPage(p, n, 'Enter the 6-digit PIN and your name.'); const old = get(ME) || {}, me = old.pin === p ? { ...old, name: n } : { pin: p, name: n }; put(ME, me); history.replaceState(null, '', '?pin=' + p + (L.local ? '&bus=local' : '') + (Q.get('view') ? '&view=' + Q.get('view') : '')); play(p, me); };
}
async function play(pin, me) {
  let r; try { r = L.local ? { pid: me.pid || pid(), token: null } : await L.api('join', { pin, pid: me.pid }); } catch (e) { return joinPage(pin, me.name, e.code === 'room' ? 'No game with this PIN. Check the number.' : 'Could not join. Try again.'); }
  me.pid = r.pid; me.key = me.key || newKey(); if (r.account) me.uid = r.account.uid; put(ME, me); let first = r.token; const bus = await L.connect({ pin, clientId: me.pid, token: async () => { if (first) { const t = first; first = null; return t; } return (await L.api('join', { pin, pid: me.pid })).token; } }); window.HEIST = new Phone(root, bus, me);
}
/* alone: the phone keeps its own game, nothing is sent anywhere */
function solo() {
  root.innerHTML = `<div class="page"><div class="card"><p class="eye">IF Live · pilot</p><h1>IF Heist: Operation Lost Gallery</h1><p>You are the whole crew. Walk round the city, talk to people in English, follow the clues and bring the art home.</p><p class="lab">Level</p><div class="seg" id="lv">${LEVELS.map(l => `<button data-v="${l}">${l}</button>`).join('')}</div><div class="row"><a href="?">Join a class game</a><a href="/live/heist/race/?solo=1">New: Escape Race</a></div></div></div>`;
  $('#lv').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.v); };
}
function go(lv) { const [h, p] = pair(), K = new Keeper(h, { lv, min: 15, open: true, on: k => { if (k === 'join') setTimeout(() => K.begin(), 50); } }), me = { pid: pid(), key: newKey(), name: 'You' }; window.HEIST_HOST = K; window.HEIST = new Phone(root, p, me, { again: () => { K.stop(); window.HEIST.stop(); solo(); } }); }
if (Q.get('host')) teacher(root, L, Q); else if (Q.get('solo')) { if (LEVELS.includes(Q.get('lv'))) go(Q.get('lv')); else solo(); } else { const me = get(ME), pin = (Q.get('pin') || '').replace(/\D/g, ''); if (me && me.pin === pin && me.pid && me.name) play(pin, me); else joinPage(pin, me ? me.name : ''); }
