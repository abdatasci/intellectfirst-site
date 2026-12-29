// A slide lesson that is left while its files are still loading must not raise an error. DECKS=folder[,folder]
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const { CLASS, server } = await import('./serve.mjs'), P = server.address().port, DECK = process.env.DECK || 'teens-b1-1-5', b = await chromium.launch(), errs = []; let n = 0;
for (const who of ['emma', 'daniel']) for (const wait of [0, 150, 400]) { const c = await b.newContext({ permissions: ['camera', 'microphone'] }), p = await c.newPage(); p.on('pageerror', e => errs.push(who + ' ' + wait + ': ' + e.message));
  await p.route('**/steps.json*', async r => { await new Promise(f => setTimeout(f, 900)); await r.continue(); }); await p.goto(`http://${who}.localhost:${P}/me/#/room/${CLASS}/${DECK}`); await p.waitForSelector('#pst', { state: 'attached' }); await p.waitForTimeout(wait);
  await p.evaluate(() => { document.querySelector('#rslides').innerHTML = '<div class="cv" id="cv"></div>'; }); await p.waitForTimeout(1600); n++; await c.close(); }
console.log(`leave: ${n - new Set(errs.map(e => e.split(':')[0])).size} passed, ${new Set(errs.map(e => e.split(':')[0])).size} failed`); errs.forEach(e => console.log('FAIL', e)); process.exit(errs.length ? 1 : 0);
