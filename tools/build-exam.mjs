// Builds the Cambridge exam courses of the IF App (PET and KET), in the same shape as the English Files courses.
//   node tools/build-exam.mjs pet     ·     node tools/build-exam.mjs ket
// Words: the IF vocabulary arena of the exam (a/if-english/courses/PET or KET, our own definitions and Russian), unit by unit.
// Grammar: tools/<id>/grammar.mjs. Readings, listenings and Speaking Parts 1, 2 and 4: tools/<id>/exam-booster.json
// (the same original IF text as the IF exam decks); readings missing there come from tools/<id>/read.mjs.
// Writes: app/courses/<id>.js            the public outline (no lesson content)
//         netlify/lib/ef/<id>.json       the lesson content, sent by /api/ef only for units the person may open
import fs from 'node:fs';
const ID = process.argv[2], CHUNK = 16;
const CONF = {
  pet: { arena: 'PET', series: 'PET (B1 Preliminary)', level: 'B1', icon: '🎯', title: 'PET · B1 Preliminary', exam: 'PET', parts: 'Parts 1, 2 and 4',
    blurb: 'The Cambridge B1 Preliminary course, unit by unit as in class: the PET words with meanings and Russian, a grammar lesson, a PET-style reading and listening, PET Speaking questions (Parts 1, 2 and 4) and a unit check.' },
  ket: { arena: 'KET', series: 'KET (A2 Key)', level: 'A2', icon: '🔑', title: 'KET · A2 Key', exam: 'KET', parts: 'Parts 1 and 2',
    blurb: 'The Cambridge A2 Key course, unit by unit as in class: the KET words with meanings and Russian, a grammar lesson, a KET-style reading and listening, KET Speaking questions (Parts 1 and 2) and a unit check.' },
}[ID];
if (!CONF) { console.error('usage: node tools/build-exam.mjs pet|ket'); process.exit(1); }
const G = (await import(`./${ID}/grammar.mjs`)).default;
const R = fs.existsSync(`tools/${ID}/read.mjs`) ? (await import(`./${ID}/read.mjs`)).default : {};
const page = fs.readFileSync(`a/if-english/courses/${CONF.arena}/index.html`, 'utf8');
const file = [...page.matchAll(/shared\/([0-9a-f]{12}\.js)/g)].map(m => m[1]).find(f => /^\s*const DATA = /.test(fs.readFileSync('a/if-english/shared/' + f, 'utf8')));
const DATA = JSON.parse(fs.readFileSync('a/if-english/shared/' + file, 'utf8').match(/const DATA = (\{[\s\S]*?\});?\s*\n/)[1]);
const EB = JSON.parse(fs.readFileSync(`tools/${ID}/exam-booster.json`, 'utf8'));
const FEMALE = /^(Aigerim|Dana|Madina|Sofia|Zarina|Assistant|Aruzhan|Saule|Mum|Mrs .*|Ms .*|Receptionist)$/;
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
Object.keys(DATA).forEach((dk, n) => {
  const uid = String(n + 1), key = 'U' + uid, d = DATA[dk], e = EB[key], g = G[key], title = d.title;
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
  lessons.push({ id: 's', type: 'speaking', title: `Speaking: ${CONF.exam} ${CONF.parts}` }, { id: 'c', type: 'check', title: 'Unit check' });
  units[uid] = { title, words, g: { title: g.g, rule: g.rule, ru: g.ru, ex: g.ex }, talk, ...(r ? { r: { text: r.text, ex: r.ex } } : {}), l: { intro: l.intro, script: l.script, ex: l.ex }, lessons };
  out.push({ id: uid, topic: uid, title, n: words.length, g: g.g, obj: [`Use ${words.length} ${CONF.exam} words and phrases on the topic “${title}”`, `Use this grammar correctly: ${g.g.charAt(0).toLowerCase() + g.g.slice(1)}`, `Practise a ${CONF.exam}-style reading and listening task`, `Answer ${CONF.exam} Speaking questions (${CONF.parts})`], lessons: lessons.map(x => ({ id: x.id, type: x.type, title: x.title })) });
});
fs.writeFileSync(`netlify/lib/ef/${ID}.json`, JSON.stringify({ id: ID, level: CONF.level, units }));
const course = { id: ID, track: 'exam', ef: true, self: true, series: CONF.series, level: CONF.level, icon: CONF.icon, title: CONF.title, sub: `${out.length} units · exam course`, blurb: CONF.blurb, units: out };
fs.writeFileSync(`app/courses/${ID}.js`, `/* ${CONF.series}: public outline only. Built by tools/build-exam.mjs ${ID} — do not edit by hand. */\nIFX.course(` + JSON.stringify(course) + ');\n');
console.log(ID, out.length, 'units', out.reduce((a, u) => a + u.n, 0), 'words', out.filter(u => u.lessons.some(l => l.type === 'reading')).length, 'with reading');
