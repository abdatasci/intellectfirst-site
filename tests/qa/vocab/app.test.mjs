// Vocabulary practice in the real app, at phone size. Build first: node scripts/build.mjs
// Run: PLAYWRIGHT=/path/to/playwright/index.mjs node --test tests/qa/vocab/app.test.mjs      (SHOTS=/folder saves pictures)
import { describe, test, after } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { open, close, BASE, kind, ready, answer, next, layout } from './harness.mjs';
const SHOTS = process.env.SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const shot = (p, n) => SHOTS && p.screenshot({ path: `${SHOTS}/${n}.png` });
const PILOT = '/app/general/#/lesson/ge-a2/u1/v', flat = s => ' ' + String(s || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}']+/gu, ' ').trim() + ' ';
const go = async (p, path) => { await p.goto(BASE + path); await ready(p); };
const word = p => p.innerText('.learn-card .w');
const leakFree = a => { const w = flat(a.w.w), seen = flat(a.before.q + ' ' + a.before.labels); assert.ok(!seen.includes(w), `${a.form} shows «${a.w.w}»: ${seen}`); if (a.w.ru && a.w.ru.length > 3) assert.ok(!flat(a.before.all).includes(flat(a.w.ru)), a.form + ' shows the Russian of ' + a.w.w); if (a.w.d) assert.ok(a.form === 'mean' || a.form === 'hear' || !(flat(a.before.q).includes(flat(a.w.d)) && a.o.length && a.form === 'pic')); if (a.form.startsWith('hear')) assert.ok(!flat(a.before.all).includes(w), 'transcript'); };

describe('vocabulary practice', { concurrency: 4 }, () => {

  test('Daily Routines: card, skip, undo, mixed recall, feedback, quick check, summary', async () => {
    const { p, log, S, close } = await open({ progress: { done: { 'ge-a2/u2/v': { s: 90, at: 5 } }, xp: 120, streak: 2, last: '2026-12-25', v: 1 } }); await go(p, PILOT);
    const s0 = await S(); assert.equal(s0.xp, 120, 'progress from the account'); assert.ok(s0.done['ge-a2/u2/v']);
    const first = await word(p); assert.equal(await p.innerText('#vknow'), 'I know it / Next →'); assert.equal(await p.innerText('#nx'), 'Practise this word'); await shot(p, '01-card');
    await p.click('#vknow'); await ready(p); assert.equal(await kind(p), 'new'); assert.notEqual(await word(p), first); let s = await S(); assert.ok(s.vself[first] && s.vk[first]); assert.equal(s.xp, 120); assert.equal(s.streak, 2); assert.deepEqual(s.today, s0.today); await shot(p, '02-marked-as-known');
    await p.click('#vundo'); assert.equal(await word(p), first); s = await S(); assert.ok(!s.vself[first] && !s.vk[first], 'undo');
    await p.click('#nx'); await ready(p); assert.equal(await kind(p), 'new', 'no question straight after the card'); const seen = [first], forms = new Set(), asked = {}; let skipped = '', missed = '', n = 0, quick = false, retry = false;
    while (await kind(p) !== 'done' && n++ < 60) {
      if (await kind(p) === 'new') { const w = await word(p); seen.push(w); if (seen.length === 3) { skipped = w; await p.click('#vknow'); } else await p.click('#nx'); await ready(p); continue; }
      const tag = await p.locator('.v-tag').count() ? await p.innerText('.v-tag') : ''; if (/One more/.test(tag)) retry = true;
      const bad = !missed, a = await (async () => { if (SHOTS) { const f = await p.evaluate(() => __T.form); if (!forms.has(f)) await shot(p, '03-' + f); } return answer(p, !bad); })(); leakFree(a);
      assert.notEqual(seen[seen.length - 1], a.w.w, 'not straight after the same word'); seen.push(a.w.w); if (bad) missed = a.w.w;
      assert.ok(flat(a.after).includes(flat(a.w.w)) && a.after.includes(a.w.d), 'feedback explains the word'); if (bad && a.kind === 'mc') assert.match(a.after, /You chose/);
      if (!forms.has(a.form) && SHOTS) { await p.waitForTimeout(80); await shot(p, '04-feedback-' + a.form + (bad ? '-wrong' : '')); }
      if (/marked this word/.test(tag)) { assert.equal(a.w.w, skipped); quick = true; } forms.add(a.form); (asked[a.w.w] = asked[a.w.w] || []).push(a.form); await next(p);
    }
    assert.equal(await kind(p), 'done'); assert.ok(quick, 'quick check of the skipped word'); assert.ok(forms.size >= 4, [...forms].join()); assert.equal(Object.keys(asked).length, 8);
    for (const w in asked) if (w !== skipped) assert.ok(asked[w].length >= 2 && new Set(asked[w].slice(0, 2)).size === 2, w + ': ' + asked[w]);
    s = await S(); assert.ok(s.done['ge-a2/u1/v'], 'same lesson key'); assert.ok(s.xp > 120); assert.ok(s.done['ge-a2/u2/v'], 'old lesson kept'); assert.match(await p.innerText('.v-sum'), /Practise again/); await p.locator('.v-sum').scrollIntoViewIfNeeded(); await shot(p, '05-summary');
    await p.waitForTimeout(1800); const put = log.puts.at(-1); assert.ok(put.done['ge-a2/u1/v'] && !('vp' in put) && !('vself' in put), 'the account gets what it always got'); assert.deepEqual(log.errors, []); await close();
  });

  test('Daily Routines: closing Telegram and coming back', async () => {
    const { p, S, close } = await open(); await go(p, PILOT); for (let i = 0; i < 4; i++) { await p.click(i === 1 ? '#vknow' : '#nx'); await ready(p); }
    while (await kind(p) === 'new') { await p.click('#nx'); await ready(p); } const a = await answer(p, true), bar = await p.getAttribute('.p-top .bar', 'aria-valuenow'); assert.ok(+bar > 10);
    await p.reload(); await ready(p); assert.match(await p.innerText('.v-note'), /back where you stopped/); assert.equal(await kind(p), 'ask'); const b = await p.evaluate(() => __T.w.w); assert.notEqual(b, a.w.w, 'an answered question is not asked again'); assert.equal((await S()).xp, 0); await shot(p, '06-resume');
    await p.click('#vfresh'); await ready(p); assert.equal(await kind(p), 'new'); assert.equal(await p.locator('.v-note').count(), 0); await close();
  });

  test('all words skipped: nothing is earned until the quick checks are answered', async () => {
    const { p, S, close } = await open(); await go(p, PILOT); for (let i = 0; i < 8; i++) { assert.equal(await kind(p), 'new'); await p.click('#vknow'); await ready(p); }
    let s = await S(); assert.equal(s.xp, 0); assert.equal(s.streak, 0); assert.ok(!s.done['ge-a2/u1/v']); assert.equal(Object.keys(s.vself).length, 8);
    let n = 0; while (await kind(p) !== 'done' && n < 30) { assert.match(await p.innerText('.v-tag'), /marked|One more/); await answer(p, n !== 2); n++; await next(p); } assert.ok(n >= 8 && n <= 11, String(n));
    s = await S(); assert.ok(s.done['ge-a2/u1/v']); assert.equal(Object.values(s.vp).filter(x => x.r >= 2).length, 0, 'one check is not mastery'); assert.equal(Object.keys(s.vself).length, 7, 'the missed word is back in practice'); await close();
  });

  test('older progress on this device stays: known words, scores, finished lessons', async () => {
    const old = { goal: '', level: '', xp: 300, streak: 4, last: '2026-12-25', today: { d: '', xp: 0 }, done: { 'ge-a2/u1/v': { s: 100, at: 9 } }, words: {}, vk: { commute: 1, busy: 1 }, vs: { 'ge-a2/u1': { test: 80, match: 21 } }, v: 1 };
    const { p, S, close } = await open({ store: { 'ifx.v1': JSON.stringify(old) } }); await p.goto(BASE + '/app/general/#/words/ge-a2/u1'); await p.waitForSelector('.vlist'); let t = await p.innerText('body'); assert.match(t, /2 known/); assert.match(t, /best test 80%/); assert.match(t, /2 words marked as known/); assert.equal((await layout(p)).over, 0); await shot(p, '07-word-list');
    await go(p, PILOT); while (await word(p) !== 'commute') { await p.click('#nx'); await ready(p); if (await kind(p) !== 'new') { await answer(p); await next(p); while (await kind(p) === 'ask') { await answer(p); await next(p); } } }
    await p.click('#vknow'); await p.click('#vundo'); const s = await S(); assert.ok(s.vk.commute, 'undo keeps an older mark'); assert.ok(s.done['ge-a2/u1/v'].s === 100); assert.equal(s.vs['ge-a2/u1'].test, 80); await close();
  });

  test('two students, two different orders and kinds of task', async () => {
    const run = async () => { const { p, close } = await open(), out = []; await go(p, PILOT); while (out.length < 6) { if (await kind(p) === 'new') { await p.click('#nx'); await ready(p); } else { const a = await answer(p); out.push(a.w.w + ':' + a.form + ':' + a.o.join('/')); await next(p); } } await close(); return out.join(' '); };
    const all = await Promise.all([run(), run(), run()]); assert.ok(new Set(all).size >= 2, all[0]);
  });

  const mode = m => async () => {
    const { p, log, S, close } = await open({ store: { 'ifx.v1': JSON.stringify({ xp: 10, streak: 0, last: '', today: { d: '', xp: 0 }, done: {}, words: {}, vk: { busy: 1, rarely: 1 }, v: 1 }) } }); await p.goto(BASE + '/app/general/#/words/ge-a2/u1/' + m); await p.waitForSelector('.player');
    const over = async () => { const l = await layout(p); assert.ok(l.over <= 0 && !l.out.length, m + JSON.stringify(l)); }; let n = 0; await over(); await shot(p, 'mode-' + m);
    if (m === 'cards') { while (await p.locator('#vyes').count() && n++ < 30) { const t = await p.innerText('.learn-card'); assert.ok(!/Meaning:/.test(t)); await p.click('#vyes'); } const s = await S(); assert.equal(s.xp, 10, 'no XP for skipping all cards'); assert.equal(s.streak, 0); assert.ok(Object.keys(s.vk).length > 7); }
    else if (m === 'match') { await p.waitForSelector('.v-match'); const pairs = await p.evaluate(async () => { const c = [...document.querySelectorAll('.v-match .opts')]; return c.map(x => [...x.querySelectorAll('.opt')].map(o => o.innerText)); }); assert.equal(pairs[0].length, 6);
      const src = fs.readFileSync('app/courses/ge-a2.js', 'utf8'); for (let i = 0; i < 6; i++) { let done = false; for (let j = 0; j < 6 && !done; j++) { const L = p.locator('.v-match .opts').nth(0).locator('.opt').nth(i), R = p.locator('.v-match .opts').nth(1).locator('.opt').nth(j); if (await R.evaluate(x => x.classList.contains('gone'))) continue; await L.click(); await R.click(); await p.waitForTimeout(30); if (!await p.locator('.v-match').count()) { done = true; break; } done = await L.evaluate(x => x.classList.contains('gone')).catch(() => true); if (!done) await p.waitForTimeout(650); } } await p.waitForTimeout(900); assert.ok((await S()).vs['ge-a2/u1'].match > 0); }
    else { while (await p.locator('.v-question, .qh').count() && await p.locator('.opts, #gi, .v-build').count() && n++ < 60) { await over(); if (await p.locator('.v-question').count()) { const a = await answer(p, n % 5 !== 2); leakFree(a); if (m === 'write') assert.equal(a.form, 'type'); } else { await p.locator('.opts .opt').first().click(); await p.waitForSelector('#v-response, #vnext'); } await p.click('#vnext'); await p.waitForTimeout(20); }
      const s = await S(); assert.ok(n >= (m === 'known' ? 2 : m === 'test' ? 10 : 8), m + n); assert.ok(s.xp > 10, 'XP for real answers'); if (m === 'test') assert.ok(s.vs['ge-a2/u1'].test > 0); }
    await over(); assert.deepEqual(log.errors, []); await close();
  };
  for (const m of ['cards', 'learn', 'write', 'match', 'test', 'known']) test('mode: ' + m, mode(m));

  const COURSES = [['IF English B2', '/app/general/#/lesson/ge-b2/u1/v', ['ge:B2'], 'B2'], ['IF General English', '/app/general/#/lesson/ifge-b1/u1/1.1v', ['ge:B1'], 'B1'], ['English File A1', '/app/general/#/lesson/ef-a1/1A/v1', ['ge:A1', 'book:ef-a1'], 'A1'], ['English File C1', '/app/general/#/lesson/ef-c1/1A/v1', ['ge:C1', 'book:ef-c1'], 'C1'], ['Kids Movers', '/app/kids/#/lesson/yl-movers/u1/v', ['yl:movers'], 'A1'], ['Kids Starters', '/app/kids/#/lesson/yl-starters/u1/v', ['yl:starters'], 'A1'], ['Exams PET', '/app/ielts/#/lesson/pet/1/v1', ['pet'], 'B1'], ['Exams KET', '/app/ielts/#/lesson/ket/1/v1', ['ket'], 'A2'], ['IELTS unit 2', '/app/ielts/#/lesson/ielts/u2/v', ['ielts'], 'B2'], ['Complete IELTS', '/app/ielts/#/lesson/cvi-ielts/1/v1', ['ielts'], 'B2'], ['Business', '/app/business/#/lesson/be-b1/u1/v', ['be:B1'], 'B1'], ['Lingo Russian', '/app/lingo/#/lesson/ru-a1/u1/v', [], 'A1'], ['Lingo Chinese', '/app/lingo/#/lesson/zh-a1/u1/v', [], 'A1']];
  const SIZES = [{ width: 320, height: 568 }, { width: 360, height: 740 }, { width: 390, height: 844 }, { width: 430, height: 932 }];
  COURSES.forEach(([name, path, study, level], i) => test('course: ' + name, async () => {
    const { p, log, S, close } = await open({ study, level, size: SIZES[i % 4], dark: i % 3 === 2 }); await go(p, path); let n = 0, cards = 0; const forms = new Set(), voices = [], spoken = new Set(), id = name.toLowerCase().replace(/\W+/g, '-');
    while (await kind(p) !== 'done' && n++ < 90) {
      const l = await layout(p); assert.ok(l.over <= 0 && !l.out.length, `${name} ${JSON.stringify(l)} ${await kind(p)} ${await p.evaluate(() => window.__T && __T.form)}`); assert.deepEqual(l.small, [], 'buttons are big enough');
      if (await kind(p) === 'new') { { const w = await word(p), e = p.locator('.learn-card .if-vocab-context p'); spoken.add(w); spoken.add(w.split('/')[0].replace(/\(.*?\)/g, ' ').replace(/\b(sb|sth|someone|something)\b/gi, ' ').replace(/^\s*to\s+/i, '')); if (await e.count()) spoken.add(await e.innerText()); } if (!cards++) await shot(p, 'course-' + id + '-card'); if (/C1|IELTS/.test(name)) assert.ok(!/Russian|[а-яё]{3}/i.test(await p.innerText('.player')), 'English only'); assert.ok(await p.evaluate(() => document.querySelector('#vknow').getBoundingClientRect().bottom <= innerHeight), 'both buttons can be seen without scrolling'); await p.click(cards % 4 === 2 ? '#vknow' : '#nx'); await ready(p); continue; }
      const f = await p.evaluate(() => __T.form); if (!forms.has(f)) await shot(p, 'course-' + id + '-' + f); const a = await answer(p, n % 6 !== 0); if (!/Lingo/.test(name)) leakFree(a); if (/C1|IELTS/.test(name)) assert.ok(!/[а-яё]{3}/i.test(a.before.all + a.after), 'English only'); forms.add(f); const l2 = await layout(p); assert.ok(l2.over <= 0 && !l2.out.length, name + JSON.stringify(l2)); await next(p);
    }
    voices.push(...log.voice, ...await p.evaluate(() => window.__said)); const known = new Set([...spoken].map(x => flat(x))); for (const v of new Set(voices.filter(x => x && x.trim()))) assert.ok(known.has(flat(v)), 'a line without a recording: ' + v); assert.ok(voices.some(x => x), 'something was spoken');
    assert.equal(await kind(p), 'done'); assert.ok(forms.size >= (/Lingo/.test(name) ? 2 : 3), [...forms].join()); const s = await S(), key = path.split('/lesson/')[1]; assert.ok(s.done[key], key); assert.ok(s.xp > 0); assert.deepEqual(log.errors, []); await close();
  }));

  test('teacher view on the projector still shows the whole set', async () => {
    const { p, log, close } = await open({ access: 'staff', size: { width: 1280, height: 800 } }); await go(p, PILOT); await p.click('#tm'); await p.waitForSelector('#pv'); assert.ok(await p.evaluate(() => document.body.classList.contains('teach'))); const a = await word(p); await p.click('#nx'); assert.notEqual(await word(p), a); await p.click('#tm'); await ready(p); assert.equal(await kind(p), 'new'); assert.deepEqual(log.errors, []); await close();
  });

  test('without an account the free unit works, and keyboard and screen reader names are there', async () => {
    const { p, log, close } = await open({ guest: true }); await go(p, PILOT); assert.equal(await p.getAttribute('.p-top .bar', 'role'), 'progressbar'); while (await kind(p) === 'new') { await p.focus('#nx'); await p.keyboard.press('Enter'); await ready(p); }
    const a = await answer(p, true); assert.equal(await p.evaluate(() => document.activeElement.id), 'vnext', 'focus moves to Continue'); assert.equal(await p.locator('#v-response [aria-live]').count(), 1); assert.ok(a.w.w); await p.keyboard.press('Enter'); await ready(p); assert.deepEqual(log.errors, []); await close();
  });
});

describe('IELTS pages with their own player', { concurrency: 2 }, () => {
  test('IELTS Centre flashcards: "I know it" never makes a word learned', async () => {
    const old = { mitigate: [4, 1] }, { p, log, close } = await open({ guest: true, size: { width: 360, height: 740 }, store: { 'ielts.vocab.v1': JSON.stringify(old) } }); await p.goto(BASE + '/a/ielts/#/vocab/education/cards'); await p.waitForSelector('#vknow').catch(async () => { await p.goto(BASE + '/a/ielts/#/vocab'); await p.waitForSelector('a.vt'); await p.goto(BASE + '/a/ielts/' + await p.getAttribute('a.vt', 'href') + '/cards'); await p.waitForSelector('#vknow'); });
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await shot(p, 'ielts-centre-card');
    for (let round = 0; round < 4; round++) { let n = 0; while (await p.locator('#vknow').count() && n++ < 20) { if (n % 3 === 0) { await p.click('#vturn'); await p.click('#vyes'); } else await p.click('#vknow'); } assert.match(await p.innerText('.vbox'), /You said you know/); await p.click('#vagain'); await p.waitForSelector('#vknow'); }
    const P = await p.evaluate(() => JSON.parse(localStorage.getItem('ielts.vocab.v1'))); assert.deepEqual(P.mitigate, [4, 1], 'saved words untouched'); assert.ok(Object.entries(P).every(([k, x]) => k === 'mitigate' || x[0] <= 2)); assert.ok(Object.keys(P).length > 10); assert.deepEqual(log.errors, []); await close();
  });
  test('new-design IELTS lesson: "I know it / Next" on each word, undone with Practise', async () => {
    const { p, log, S, close } = await open({ study: ['ielts'], level: 'B2', size: { width: 320, height: 568 } }); await p.goto(BASE + '/app/ielts/#/lesson/ielts/u1/v'); await p.waitForSelector('#nx');
    for (let i = 0; i < 6 && !await p.locator('#kn').count(); i++) await p.click('#nx'); await shot(p, 'ielts-change-card'); const w = await p.innerText('#ixc-host h1'); assert.ok(await p.evaluate(() => document.querySelector('#ixc-host').scrollWidth <= innerWidth));
    for (const q of ['#bk', '#kn', '#nx']) if (await p.isVisible(q)) { const b = await p.locator(q).boundingBox(); assert.ok(b.x >= 0 && b.x + b.width <= 320 && b.height >= 44, q + JSON.stringify(b)); }
    await p.click('#kn'); let s = await S(); assert.ok(s.vself[w]); assert.equal(s.xp, 0); await p.click('#bk'); assert.equal(await p.innerText('#ixc-host h1'), w); await p.click('#nx'); s = await S(); assert.ok(!s.vself[w]); assert.deepEqual(log.errors, []); await close();
  });
});
after(close);
