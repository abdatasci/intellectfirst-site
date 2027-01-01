/* src/clues.txt + src/heard.json → a/star-karts/content.json. Stops on a missing picture, a repeated clue or a clue that says its own answer. */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '../..'), bad = [], seen = {};
const words = readFileSync(join(here, 'src/clues.txt'), 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => { const [w, g, s, m, f] = l.split('|').map(x => x.trim()); return { w, g, s, m, f }; });
for (const w of words) { if (!existsSync(join(root, 'a/_shared/ifg/words', w.w.replace(/ /g, '-') + '.webp'))) bad.push('no picture: ' + w.w); for (const k of ['s', 'm', 'f']) { const c = w[k]; if (!c || seen[c]) bad.push('empty or repeated clue: ' + w.w + ' ' + k); seen[c] = 1; if (new RegExp('\\b' + w.w + 's?\\b', 'i').test(c)) bad.push('the clue says the answer: ' + w.w + ' ' + k + ': ' + c); } if (w.s.length > 60 || w.m.length > 92 || w.f.length > 92) bad.push('too long: ' + w.w + ' ' + [w.s.length, w.m.length, w.f.length]); }
/* words that would also fit as a wrong picture beside this one */
const NOT = { girl: ['doll'], boy: ['doll'], baby: ['doll'], doll: ['girl', 'baby', 'dress'], dress: ['girl', 'doll'], foot: ['shoe', 'sock'], shoe: ['foot'], sock: ['foot'], man: ['jacket'], woman: ['jacket'] }; words.forEach(w => { if (NOT[w.w]) w.not = NOT[w.w]; });
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
/* the three young learners lists travel with the game (200 KB), so that it does not wait for all the lists of the school (700 KB) */
const all = JSON.parse(readFileSync(join(root, 'live/banks.json'), 'utf8')), banks = (all.banks || all).filter(b => /^y-/.test(b.id));
if (banks.length !== 3) { console.error('young learners lists: ' + banks.length); process.exit(1); }
writeFileSync(join(root, 'a/star-karts/content.json'), JSON.stringify({ banks, words, heard: JSON.parse(readFileSync(join(here, 'src/heard.json'), 'utf8')) })); console.log(words.length + ' words, ' + words.length * 3 + ' clues');
