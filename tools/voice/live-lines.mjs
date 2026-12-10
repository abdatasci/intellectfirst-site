// Lists the fixed sentences the IF Live narrators say (Mafia, Mystery, the game host), split into sentences exactly as
// LIVE.sentences in live/live.js does, and writes them to netlify/lib/voice-seed.json. voice-backfill.mjs records them
// with the IF voice when there is ElevenLabs credit, so they play for ever even when there is none.
// Run: node tools/voice/live-lines.mjs
import fs from 'node:fs'; import vm from 'node:vm';
const R = new URL('../../', import.meta.url).pathname;
const split = t => String(t || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=[A-Z0-9‘'"“(])/).filter(Boolean);
const out = new Set(), add = t => split(t).forEach(s => out.add(s));
// literal strings given straight to say(…), S.push(…), say: '…', L.narrate('…') (no + joins)
const lit = /(?:say\(|S\.push\(|say: |narrate\()'((?:[^'\\]|\\.)*)'(?=\s*[),])/g;
for (const f of ['live/mafia/mafia.js', 'live/mystery/mystery.js', 'live/host.js']) {
  const src = fs.readFileSync(R + f, 'utf8'); let m;
  while ((m = lit.exec(src))) if (!/^I vote for/.test(m[1])) add(m[1].replace(/\\'/g, "'").replace(/\\u2019/g, '’'));
  // the parts of joined strings that are whole sentences on their own
  for (const q of src.matchAll(/'([A-Z][^'\\]{12,}[.!?])'/g)) if (/(say|S\.push|narrate)\(/.test(src.slice(Math.max(0, q.index - 400), q.index))) add(q[1]);
}
// sentences with a number the host chooses
for (let n = 1; n <= 8; n++) add(`Night ${n}.`);
for (const m of [2, 3, 4, 5]) add(`You have ${m} minutes to talk.`);
for (const m of [10, 15, 20, 30]) add(`You have ${m} minutes.`);
// Mystery: every case's introduction, clues and solution
const box = { window: {} }; vm.runInNewContext(fs.readFileSync(R + 'live/mystery/cases.js', 'utf8'), box);
for (const c of box.window.IF_CASES) { add(c.intro); (c.clues || []).forEach(x => add('A new clue. ' + x)); add(c.solution); }
['Who did it?', 'Who took the cake?', 'Who is the thief?', 'Choose on your phone.', 'Time is up.'].forEach(add);
const list = [...out].filter(s => s.length > 1 && !/[{}<>]/.test(s)).sort();
fs.writeFileSync(R + 'netlify/lib/voice-seed.json', JSON.stringify({ about: 'Fixed IF Live narrator sentences, recorded ahead by voice-backfill.mjs (voice am = the default male voice on the host screen).', lines: list.map(t => ({ v: 'am', t })) }, null, 1));
console.log(list.length, 'sentences,', list.reduce((a, s) => a + s.length, 0), 'characters');
