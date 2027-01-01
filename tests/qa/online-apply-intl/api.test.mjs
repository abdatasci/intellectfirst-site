// IF Online apply, other countries (22 Dec 2026): run with
//   node --import ./tests/qa/online-apply-intl/register.mjs tests/qa/online-apply-intl/api.test.mjs
// Fictional data only; nothing touches Netlify.
const { default: h } = await import(new URL('../../../netlify/functions/online-api.mjs', import.meta.url));
let pass = 0, failN = 0; const ok = (c, m) => { c ? pass++ : failN++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
const call = async (path, body) => { const r = await h(new Request('https://x/api/online/' + path, body ? { method: 'POST', body: JSON.stringify(body) } : {})); return { s: r.status, j: await r.json() }; };
const { getStore } = await import('@netlify/blobs');
await getStore({ name: 'online' }).setJSON('settings', { kaspi: 'KZ-PHONE', ru: 'RU-PHONE', kaspiLink: 'https://kaspi.example/pay' });
await getStore({ name: 'ielts' }).setJSON('directory', { adm1: { role: 'admin' } });
const base = { plan: 'speak4', level: 'B1', goal: 'speak', teacher: 'any', times: 'mon · day', name: 'Test Person', contact: '@test_fixture', lang: 'en' };
for (const [cc, pay, extra] of [['Kazakhstan', 'kaspi', {}], ['Russia', 'ru', {}], ['Other: Brazil', 'agree', { tz: 'UTC−3' }]]) {
  globalThis.__USER = { id: 'u-' + pay }; globalThis.__NOTES = [];
  const r = await call('apply', { ...base, country: cc, pay, speakingPolicy: 2, quotedAmount: pay === 'ru' ? 4290 : 20490, ...extra });
  const a = r.j.app || {};
  ok(r.s === 200, `${cc}: apply accepted`);
  if (pay === 'agree') {
    ok(a.pay === 'agree' && a.cur === 'kzt' && !a.payInfo && !a.payLink, `${cc}: no Kaspi link or phone details sent to the student (pay=${a.pay}, payLink='${a.payLink}', payInfo='${a.payInfo}')`);
    const rc = await call('receipt', { file: 'data:image/png;base64,iVBORw0KGgo=' });
    ok(rc.s === 409, `${cc}: receipt upload refused (status ${rc.s}), so no automatic access`);
    const note = JSON.stringify(globalThis.__NOTES);
    ok(/enquiry from abroad/.test(note) && /UTC−3/.test(note) && !/Waiting for the receipt/.test(note), `${cc}: admin note says enquiry + time zone, not "waiting for receipt"`);
  } else {
    ok(a.pay === pay && a.cur === (pay === 'ru' ? 'rub' : 'kzt') && a.payInfo === (pay === 'ru' ? 'RU-PHONE' : 'KZ-PHONE'), `${cc}: unchanged pay=${a.pay} cur=${a.cur} amount=${a.amount}`);
    ok(pay === 'ru' ? a.payLink === '' : a.payLink === 'https://kaspi.example/pay', `${cc}: pay link unchanged`);
  }
}
console.log(`${pass} passed, ${failN} failed`); process.exit(failN ? 1 : 0);
