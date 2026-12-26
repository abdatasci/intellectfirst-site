// Audit of the question banks that already exist (read only). Run: node tools/question-bank/audit.mjs [--json out.json]
import fs from 'node:fs';
const { banks } = JSON.parse(fs.readFileSync('live/banks.json', 'utf8'));
const norm = s => String(s).toLowerCase().replace(/[^\p{L}\p{N}_ ]/gu, ' ').replace(/\s+/g, ' ').trim();
const LV = id => ({ 'v-Movers': 'Movers', 'v-Flyers': 'Flyers', 'v-KET': 'A2', 'v-PET': 'B1', 'v-TeensB1': 'B1', 'v-TeensB2': 'B2', 'v-IELTS': 'IELTS', 'g-IELTS': 'IELTS', 'y-starters': 'Starters', 'y-movers': 'Movers', 'y-flyers': 'Flyers', 'v-B1p': 'B1', 'v-A0': 'A0' }[id] || (id.match(/(A0|A1|A2|B1|B2|C1|C2)/i) || ['?'])[0].toUpperCase());
const out = {}, problems = [], words = new Map(), prompts = new Map(), defs = new Map();
for (const b of banks) {
  const L = LV(b.id), r = out[L] ||= { banks: 0, grammar: 0, words: 0, kidsQuiz: 0, uniqueWords: new Set(), uniqueQs: new Set(), noExplain: 0, noRussian: 0 };
  r.banks++;
  for (const u of b.units) {
    for (const w of u.w || []) {
      r.words++; r.uniqueWords.add(norm(w[0])); if (!w[2]) r.noRussian++;
      const k = norm(w[0]); (words.get(k) || words.set(k, []).get(k)).push(b.id + '/' + u.id);
      const d = b.id + '|' + norm(w[1]); (defs.get(d) || defs.set(d, new Set()).get(d)).add(k);
      if (k && new RegExp('(^| )' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '( |$)').test(norm(w[1]))) problems.push(['meaning contains the word', b.id + '/' + u.id, w[0], w[1]]);
      if (!w[1]) problems.push(['no meaning', b.id + '/' + u.id, w[0], '']);
    }
    for (const q of u.q || []) {
      r[b.kind === 'y' ? 'kidsQuiz' : 'grammar']++; if (!q[3]) r.noExplain++;
      const k = norm(q[0]) + '|' + norm(q[1][q[2]]); r.uniqueQs.add(k);
      (prompts.get(k) || prompts.set(k, []).get(k)).push(b.id + '/' + u.id);
      if (new Set(q[1].map(s => String(s).trim().toLowerCase())).size !== q[1].length) problems.push(['same option twice', b.id + '/' + u.id, q[0], q[1].join(' / ')]);
      if (!(q[2] >= 0 && q[2] < q[1].length)) problems.push(['answer missing', b.id + '/' + u.id, q[0], '']);
    }
  }
}
const table = Object.entries(out).map(([level, r]) => ({ level, banks: r.banks, words: r.words, uniqueWords: r.uniqueWords.size, grammar: r.grammar, kidsQuiz: r.kidsQuiz, uniqueWritten: r.uniqueQs.size, noExplain: r.noExplain }));
const dupW = [...words].filter(([, v]) => v.length > 1), dupQ = [...prompts].filter(([, v]) => v.length > 1), dupD = [...defs].filter(([, v]) => v.size > 1);
console.table(table);
const sum = k => table.reduce((s, r) => s + r[k], 0);
const res = { entries: sum('words') + sum('grammar') + sum('kidsQuiz'), wordEntries: sum('words'), uniqueWords: words.size, wordsRepeated: dupW.length, extraWordCopies: sum('words') - words.size, writtenQuestions: sum('grammar') + sum('kidsQuiz'), uniqueWritten: prompts.size, writtenRepeated: dupQ.length, sameMeaningTwoWords: dupD.length, problems: problems.length };
console.log(res); const by = {}; problems.forEach(p => by[p[0]] = (by[p[0]] || 0) + 1); console.log(by);
if (process.argv.includes('-v')) { problems.slice(0, 25).forEach(p => console.log(p.join(' · '))); dupQ.slice(0, 15).forEach(p => console.log(p[0], p[1].join(', '))); dupD.slice(0, 15).forEach(p => console.log(p[0], [...p[1]].join(', '))); }
const i = process.argv.indexOf('--json'); if (i > 0) fs.writeFileSync(process.argv[i + 1], JSON.stringify({ table, res, problems, dupQ, dupD: dupD.map(([k, v]) => [k, [...v]]) }, null, 1));
