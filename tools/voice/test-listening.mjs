// Test centres' listening, recorded in advance (director, 7 Dec 2026): every sentence a test can play is requested
// from /api/voice once, so it is kept on IF (Blobs store "voice") and tests no longer depend on ElevenLabs credit.
//   node tools/voice/test-listening.mjs            → check only: counts saved / missing (costs nothing)
//   node tools/voice/test-listening.mjs --record   → records the missing ones, stops at the daily or monthly limit
// The URLs match what voice.js asks for: same sentence split, same voice per speaker, default voice where a page sets none.
import fs from 'node:fs';
const SITE = process.env.SITE || 'https://intellectfirst.com';
const RECORD = process.argv.includes('--record');
const root = new URL('../../', import.meta.url).pathname;

// the arrays after `key:` in a page, parsed as JSON (the test data is written with double quotes)
function arrays(s, key) {
  const out = [], re = new RegExp('"?' + key + '"?\\s*:\\s*\\[', 'g'); let m;
  while ((m = re.exec(s))) {
    let i = m.index + m[0].length - 1, d = 0, j = i;
    for (; j < s.length; j++) {
      const c = s[j];
      if (c === '"') { j++; while (s[j] !== '"') { if (s[j] === '\\') j++; j++; } continue; }
      if (c === '[') d++; else if (c === ']' && --d === 0) break;
    }
    try { out.push(JSON.parse(s.slice(i, j + 1))); } catch { /* not plain data */ }
  }
  return out;
}
const SPLIT_EF = /[^.!?…]+[.!?…]*[”"’']?\s*/g, SPLIT_PET = /[^.!?…]+[.!?…]*["’”]?\s*/g;
const norm = t => String(t).replace(/\s+/g, ' ').trim();
const url = (text, v) => `${SITE}/api/voice?v=${v}&t=${encodeURIComponent(norm(text))}`;
const lines = new Map();   // url → characters
const add = (text, v) => { const t = norm(text); if (t && t.length <= 3000 && !/[Ѐ-ӿ]/.test(t)) lines.set(url(t, v), t.length); };

// English File A1–B2 and Young Learners: one voice per speaker (male, female, male 2, female 2, … up to 4 of each)
for (const [dir, kid] of [['ef-a1', 0], ['ef-a2', 0], ['ef-b1', 0], ['ef-b2', 0], ['yl', 1]]) {
  const s = fs.readFileSync(`${root}a/${dir}-tests/index.html`, 'utf8');
  for (const sc of arrays(s, 'script')) {
    if (!Array.isArray(sc) || !sc.every(l => Array.isArray(l) && typeof l[1] === 'string')) continue;
    const spk = [...new Set(sc.map(l => l[0]))];
    for (const l of sc) { const si = spk.indexOf(l[0]) % 8, g = (si % 2 ? 'f' : 'm') + (si >= 2 ? 1 + (si >> 1) : ''); for (const x of (l[1].match(SPLIT_EF) || [l[1]])) add(x, (kid ? 'k' : 'a') + g); }
  }
}
// English File C1 and Teens B1: the page sets no voice, so the listener's voice (male unless they switched)
for (const dir of ['ef-c1', 'teens-b1']) {
  const s = fs.readFileSync(`${root}a/${dir}-tests/index.html`, 'utf8');
  for (const sc of arrays(s, 'script')) {
    if (!Array.isArray(sc) || !sc.every(l => Array.isArray(l) && typeof l[1] === 'string')) continue;
    for (const l of sc) for (const x of (l[1].match(SPLIT_EF) || [l[1]])) add(x, 'am');
  }
}
// PET: dialogues in `lines`, the listener's voice too
{
  const s = fs.readFileSync(`${root}a/pet-tests/index.html`, 'utf8');
  add('Now listen again.', 'am');
  for (const ls of arrays(s, 'lines')) {
    if (!Array.isArray(ls) || !ls.every(l => Array.isArray(l) && typeof l[1] === 'string')) continue;
    for (const l of ls) for (const x of (l[1].match(SPLIT_PET) || [l[1]])) add(x, 'am');
  }
}
// Teens B2 already plays its own audio files; Starters, Movers and Flyers tests have no spoken listening.

const all = [...lines.entries()];
let saved = 0, savedCh = 0, missing = [], made = 0, madeCh = 0, stop = '';
async function head(u) {   // GET with a 1-byte range: a saved line answers 206 without being generated again
  const r = await fetch(RECORD ? u : u + '&peek=1', { headers: { Range: 'bytes=0-0' } });
  const hit = r.headers.get('x-voice-cache'); const body = r.ok ? null : await r.json().catch(() => ({}));
  try { await r.body?.cancel(); } catch {}
  return { ok: r.ok, hit, status: r.status, err: body && body.error };
}
// 8 at a time; when recording, everything stops at the first daily or monthly limit
let next = 0;
async function worker() {
  while (next < all.length) {
    const i = next++, [u, n] = all[i];
    if (stop) { missing.push(n); continue; }
    let x; try { x = await head(u); } catch (e) { x = { ok: false, err: 'network' }; }
    if (x.ok && x.hit === 'hit') { saved++; savedCh += n; }
    else if (x.ok) { made++; madeCh += n; }                  // was missing and has just been recorded
    else { missing.push(n); if (RECORD && /daily-limit|quota|tts:40[12]|tts:429/.test(String(x.err))) stop = x.err; }
    if ((i + 1) % 250 === 0) console.error(`… ${i + 1}/${all.length}`);
  }
}
await Promise.all(Array.from({ length: RECORD ? 3 : 8 }, worker));
const miss = missing.reduce((a, b) => a + b, 0), tot = all.reduce((a, [, n]) => a + n, 0);
console.log(JSON.stringify({ sentences: all.length, chars: tot, saved, savedChars: savedCh, recordedNow: made, recordedChars: madeCh, missing: missing.length, missingChars: miss, stoppedBy: stop || null }, null, 1));
