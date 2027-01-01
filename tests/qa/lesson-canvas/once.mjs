// Every opening movement runs once and then stands still (director's film, 30 Dec 2026: answer boxes that kept flashing).
//   PLAYWRIGHT=<folder> node tests/qa/lesson-canvas/once.mjs <page made by demo.mjs> [...more pages]
// Cards: one card, a second card, all cards, reset, open again. Arrows: two of them. A movement that starts again without a tap fails.
const { chromium } = (await import((process.env.PLAYWRIGHT || 'playwright') + '/index.js')).default; let ok = 0, bad = 0; const is = (t, c, x) => { c ? ok++ : (bad++, console.log('FAIL', t, x ?? '')); };
const b = await chromium.launch();
for (const f of process.argv.slice(2)) {
  const p = await b.newPage({ viewport: { width: 1366, height: 800 } }), E = [], n = f.split('/').pop(); p.on('pageerror', e => E.push(String(e))); await p.goto('file://' + f); await p.waitForSelector('#t button[data-b=next]');
  await p.evaluate(() => { window.R = []; addEventListener('animationstart', e => R.push(e.animationName + '@' + (e.target.closest('#t') ? 't' : 's')), true); });
  const took = async ms => { await p.waitForTimeout(ms); return p.evaluate(() => R.splice(0)); }, still = async t => { const r = await took(1500); is(n + ' ' + t + ': nothing moves again', !r.length, r.length + ' starts, ' + r[0]); };
  let cards = 0, lines = 0;
  for (let i = 0; i < 60; i++) {
    const card = p.locator('#t [data-card]'), show = p.locator('#t [data-b=show]');
    if (await card.count() && !cards++) {
      const all = await card.count(); await took(300);
      await card.first().click(); let r = await took(700); is(n + ' first card turns once on each screen', r.filter(x => x === 'cvb@t').length === 1 && r.filter(x => x === 'cvb@s').length === 1, r.join()); await still('one card');
      await card.first().click(); r = await took(700); is(n + ' only the second card turns', r.filter(x => x[2] === 'b').length === 2, r.join()); await still('two cards');
      await show.click(); r = await took(700); is(n + ' only the other cards turn', r.filter(x => x === 'cvb@t').length === all - 2 && r.filter(x => x === 'cvb@s').length === all - 2, r.join()); await still('all cards');
      is(n + ' the text on an open card stands upright and full', await p.evaluate(() => [...document.querySelectorAll('.cv-card.open .cv-bk')].every(e => { const c = getComputedStyle(e); return c.opacity === '1' && /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/.test(c.transform); })));
    } else if (/Next arrow/.test(await show.count() ? await show.textContent() : '') && !lines++) { for (let k = 0; k < 2; k++) { await show.click(); const r = await took(900); is(n + ' arrow ' + (k + 1) + ' is drawn once on each screen', r.filter(x => x === 'cv-draw@t').length === 1 && r.filter(x => x === 'cv-draw@s').length === 1, r.join()); await still('arrow ' + (k + 1)); } }
    const nx = p.locator('#t button[data-b=next]'); if (await nx.isDisabled()) break; await nx.click(); await p.waitForTimeout(120);
  }
  is(n + ' no page errors', !E.length, E[0]); console.log(n, 'cards', cards, 'arrows', lines); await p.close();
}
await b.close(); console.log(ok + ' passed, ' + bad + ' failed'); process.exit(bad ? 1 : 0);
