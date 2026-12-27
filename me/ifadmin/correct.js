// The director's page for a silent correction of a paid amount (server: netlify/lib/paycorrect.mjs).
(() => {
  const $ = id => document.getElementById(id), API = '/api/ifadmin/receipt/silent-correct', kzt = n => Number(n).toLocaleString('en-US').replace(/,/g, ' ') + ' ₸';
  let now = null, id = '', sent = '';
  const say = (t, c = '') => { $('say').textContent = t; $('say').className = c; $('say').hidden = !t; };
  const WHY = { signin: 'Please sign in to the website first.', admin: 'Only the director can use this page.', director: 'Only the director can use this page.' };
  const ask = async (url, o) => { try { const r = await fetch(url, { credentials: 'same-origin', cache: 'no-store', ...o }); const j = await r.json(); return r.ok ? j : { error: j.error, message: WHY[j.error] || j.message || 'It did not work. Nothing is known to have changed. Check the payment first.' }; } catch { return { error: 'net', message: 'No answer. Press Save again: the same correction is never done twice.' }; } };
  const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
  $('look').onsubmit = async e => {
    e.preventDefault(); $('fix').hidden = true; now = null; say('Checking…');
    const q = { sid: $('sid').value.trim(), month: $('month').value }, r = await ask(API + '?' + new URLSearchParams(q));
    if (!r.ok) return say(r.message, 'bad');
    now = { ...q, receipt: r.receipt, seen: r.seen, paid: r.paid }; id = newId(); sent = ''; $('rows').textContent = '';
    for (const [k, v] of [['Student', r.name], ['Paid now shows', kzt(r.seen.paid)], ['Correct amount', kzt(r.paid)], ['Payment date', r.seen.d || '—'], ['Method', r.seen.m || '—'], ['Receipt to replace', r.receipt]]) { const tr = document.createElement('tr'); for (const t of [k, v]) { const td = document.createElement('td'); td.textContent = t; tr.append(td); } $('rows').append(tr); }
    $('sureText').textContent = `Only ${kzt(r.paid)} was received. Change the record without a message.`; $('sure').checked = false; $('why').value = ''; $('fix').hidden = false; say(''); $('why').focus();
  };
  $('fix').onsubmit = async e => {
    e.preventDefault(); if (!now || $('save').disabled) return; $('save').disabled = true; say('Saving…');
    const reason = $('why').value.trim(); if (sent && sent !== reason) id = newId(); sent = reason;   // another reason is another request
    const r = await ask(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...now, reason }) });
    $('save').disabled = false; if (!r.ok) return say(r.message, 'bad');
    $('fix').hidden = true; now = null; say(`Saved. ${kzt(r.was.paid)} is now ${kzt(r.now.paid)}. Receipt ${r.receipt.old} is replaced by ${r.receipt.new}. No message was sent.`, 'good');
  };
})();
