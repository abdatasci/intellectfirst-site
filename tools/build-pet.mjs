// Builds the PET (B1 Preliminary) course of the IF App, in the same shape as the English Files courses.
//   node tools/build-pet.mjs
// Words: the IF PET vocabulary arena (a/if-english/courses/PET, our own definitions and Russian), unit by unit.
// Grammar: tools/pet/grammar.mjs. Readings: units 1–8 from tools/pet/exam-booster.json, units 9–20 from tools/pet/read.mjs.
// Listenings and PET Speaking Parts 1, 2 and 4: tools/pet/exam-booster.json. All original IF Academy text (same as the IF PET decks).
// Writes: app/courses/pet.js             the public outline (no lesson content)
//         netlify/lib/ef/pet.json        the lesson content, sent by /api/ef only for units the person may open
import fs from 'node:fs';
import G from './pet/grammar.mjs';
import R from './pet/read.mjs';
const ID = 'pet', CHUNK = 16;
const page = fs.readFileSync('a/if-english/courses/PET/index.html', 'utf8');
const file = [...page.matchAll(/shared\/([0-9a-f]{12}\.js)/g)].map(m => m[1]).find(f => /^\s*const DATA = /.test(fs.readFileSync('a/if-english/shared/' + f, 'utf8')));
const DATA = JSON.parse(fs.readFileSync('a/if-english/shared/' + file, 'utf8').match(/const DATA = (\{[\s\S]*?\});?\s*\n/)[1]);
const EB = JSON.parse(fs.readFileSync('tools/pet/exam-booster.json', 'utf8'));
const FEMALE = /^(Aigerim|Dana|Madina|Sofia|Zarina|Assistant|Aruzhan|Saule|Mum)$/;
// a gap task from the Exam Booster ("bank", "items" with ____, "answers" with [[word]]) → choice questions with two wrong words from the bank
function gapTask(t, seed) {
  return t.items.map((q, i) => {
    const right = t.answers[i].match(/\[\[(.+?)\]\]/)[1], wrong = t.bank.filter(b => b !== right), k = (seed + i) % wrong.length;
    const o = [right, wrong[k], wrong[(k + 1) % wrong.length]], a = (seed + i) % 3;
    [o[0], o[a]] = [o[a], o[0]];
    return { t: 'mc', q: q.replace('____', '___'), o, a };
  });
}
const units = {}, out = [];
Object.keys(DATA).forEach((key, n) => {
  const uid = String(n + 1), d = DATA[key], e = EB[key], g = G[key], title = d.title;
  const words = d.words.map(w => [w[0], w[1] || '', w[2] || '', w[3] || '']);
  const k = Math.ceil(words.length / CHUNK), size = Math.ceil(words.length / k), lessons = [];
  for (let i = 0; i < k; i++) lessons.push({ id: 'v' + (i + 1), type: 'vocab', title: 'Vocabulary in context' + (k > 1 ? ' ' + (i + 1) : ''), from: i * size, to: Math.min(words.length, (i + 1) * size) });
  lessons.push({ id: 'g', type: 'grammar', title: g.g });
  let r = null;
  if (e.read) r = { title: e.read.title, text: e.read.text.map(p => p.replace(/\*\*/g, '')).join('\n\n') + (e.read.glossary?.length ? '\n\nGlossary: ' + e.read.glossary.map(([w, m]) => w + ' = ' + m).join(' · ') : ''), ex: gapTask(e.read.task, n) };
  else if (R[key]) r = R[key];
  if (r) lessons.push({ id: 'r', type: 'reading', title: 'Reading: ' + r.title });
  const L = e.listen, l = { title: L.title, intro: L.situation, script: L.script.map(([s, t]) => ({ s, g: FEMALE.test(s) ? 'f' : 'm', t })), ex: gapTask(L.task, n + 1) };
  lessons.push({ id: 'l', type: 'listen', title: 'Listening: ' + l.title });
  const p2 = e.part2, talk = [...e.part1.slice(0, 2), `Part 2 · ${p2.head} Say ${p2.say.join(', ')}, ${p2.explain}`, ...e.part4.cols.map(c => c.b[0])];
  lessons.push({ id: 's', type: 'speaking', title: 'Speaking: PET Parts 1, 2 and 4' }, { id: 'c', type: 'check', title: 'Unit check' });
  units[uid] = { title, words, g: { title: g.g, rule: g.rule, ru: g.ru, ex: g.ex }, talk, ...(r ? { r: { text: r.text, ex: r.ex } } : {}), l: { intro: l.intro, script: l.script, ex: l.ex }, lessons };
  out.push({ id: uid, topic: uid, title, n: words.length, g: g.g, obj: [`Use ${words.length} PET words and phrases on the topic “${title}”`, `Use this grammar correctly: ${g.g.charAt(0).toLowerCase() + g.g.slice(1)}`, 'Practise a PET-style reading and listening task', 'Answer PET Speaking questions (Parts 1, 2 and 4)'], lessons: lessons.map(x => ({ id: x.id, type: x.type, title: x.title })) });
});
fs.writeFileSync(`netlify/lib/ef/${ID}.json`, JSON.stringify({ id: ID, level: 'B1', units }));
const course = { id: ID, track: 'exam', ef: true, self: true, series: 'PET (B1 Preliminary)', level: 'B1', icon: '🎯', title: 'PET · B1 Preliminary', sub: `${out.length} units · exam course`,
  blurb: 'The Cambridge B1 Preliminary course, unit by unit as in class: the PET words with meanings and Russian, a grammar lesson, a PET-style reading and listening, PET Speaking questions (Parts 1, 2 and 4) and a unit check.', units: out };
fs.writeFileSync('app/courses/pet.js', '/* PET (B1 Preliminary): public outline only. Built by tools/build-pet.mjs — do not edit by hand. */\nIFX.course(' + JSON.stringify(course) + ');\n');
console.log(ID, out.length, 'units', out.reduce((a, u) => a + u.n, 0), 'words', out.filter(u => u.lessons.some(l => l.type === 'reading')).length, 'with reading');
