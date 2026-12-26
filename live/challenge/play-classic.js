/* Classic · one player's own screen: eight questions at your own speed, everyone's progress on top. The second mode on the shared invitations. */
import { $, $$, esc, nth, mmss, COLORS, LETTERS, beep, Link } from './kit.js?v=1';
export function mount(root, m, { done, leave }) {
  const seat = p => m.party.find(x => x.p === p); let own = null, others = {}, num = 0, pend = [], shown = -1, told = -1, busy = false, sure = 0, cd = null;
  root.innerHTML = '<div class="classic"><div class="ctop"><span class="clock" id="clock">2:00</span><button class="ic" id="out" aria-label="Leave the game">✕</button></div><ol class="lanes" id="lanes"></ol><div class="cq" id="cq" aria-live="polite"></div></div>';
  $('#out', root).onclick = e => { if (Date.now() - sure < 4000) return leave(); sure = Date.now(); e.currentTarget.textContent = 'Leave?'; };
  const link = new Link(m.id, 900, (r, err) => { if (err) { if (!link.bad) done(null); return; } m.start = r.start || m.start; m.party = r.party; if (r.own) { own = r.own; num = Math.max(num, own.seq); pend = pend.filter(n => n.q > own.seq); } for (const o of r.others || []) others[o.p] = o; paint(); if (r.result) { link.stop(); setTimeout(() => done(r), 900); } });
  link.body = () => ({ in: pend });
  const pick = v => { if (busy || !own || !own.card || v >= own.card.o.length) return; busy = true; pend.push({ q: ++num, i: own.i, v }); $$('.opt', root).forEach((b, i) => { b.disabled = true; b.classList.add(i === v ? 'mine' : 'dim'); }); link.soon(); };
  const key = e => { const n = '1234'.indexOf(e.key) >= 0 ? +e.key - 1 : 'abcd'.indexOf(e.key.toLowerCase()); if (n >= 0 && e.key.length === 1) pick(n); }; addEventListener('keydown', key);
  function paint() {
    if (!own) return; const rows = [{ p: m.you, ...own, state: 'on' }, ...Object.values(others)].sort((a, b) => b.s - a.s);
    $('#lanes', root).innerHTML = rows.map(r => `<li class="${r.p === m.you ? 'me' : ''} ${r.state}"><i style="width:${Math.max(6, r.i / own.n * 100)}%;background:${COLORS[seat(r.p).car % 8]}"></i><span>${esc(r.p === m.you ? 'You' : seat(r.p).n)}${r.state === 'away' ? ' · offline' : r.state === 'left' ? ' · left' : ''}</span><b>${r.s}</b></li>`).join('');
    if (own.fb && own.fb.n > told) { const first = told < 0 && own.fb.n < own.i - 1; told = own.fb.n; if (!first && busy) { beep(own.fb.ok ? 'ok' : 'no'); const L = $$('.opt', root); L.forEach((b, i) => b.classList.toggle('right', i === own.fb.r)); if (!own.fb.ok && L[own.fb.v]) L[own.fb.v].classList.add('wrong'); setTimeout(() => { busy = false; next(); }, own.fb.ok ? 650 : 1900); return; } } if (!busy) next();
  }
  function next() { const ms = link.now() - m.start, b = $('#cq', root); if (ms < 0 || !b) return; if (!own.card) { b.innerHTML = '<p class="prompt">All done! Waiting for the others…</p>'; return; } if (shown === own.card.n) return; shown = own.card.n; b.innerHTML = `<small>Question ${shown + 1} of ${own.n}</small><p class="prompt">${esc(own.card.p)}</p><div class="opts">${own.card.o.map((o, i) => `<button class="opt" data-i="${i}"><kbd>${LETTERS[i]}</kbd>${esc(o)}</button>`).join('')}</div>`; $$('.opt', b).forEach(x => { x.onclick = () => pick(+x.dataset.i); }); }
  const t = setInterval(() => { const ms = link.now() - m.start; $('#clock', root).textContent = mmss(120000 - Math.max(0, ms)); const n = ms < 0 ? Math.ceil(-ms / 1000) : 0; if (link.off != null && n !== cd) { cd = n; if (n) { $('#cq', root).innerHTML = `<p class="cd">${n}</p>`; beep('tick'); } else { beep('go'); $('#cq', root).innerHTML = ''; if (own) next(); } } }, 150);
  return { stop() { link.stop(); clearInterval(t); removeEventListener('keydown', key); }, state: () => ({ own, others }) };
}
