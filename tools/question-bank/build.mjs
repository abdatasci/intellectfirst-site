// Builds live/bank/<level>.json from tools/question-bank/src/<level>-<skill>*.txt, after checking every item.
//   node tools/question-bank/build.mjs           check and build
//   node tools/question-bank/build.mjs --stamp   first give an id to every new line (ids are never changed or reused), then build
// Source format (one item a line):
//   @unit | Title | Topic          starts a syllabus point
//   X|rule                         explanation for the items below that have none of their own (until the next @)
//   O|a|b|c|…                      shared answers: the items below may name only the right one. With more than 4, three others are drawn.
//                                  !x,y after the right answer keeps x and y out, because they could also be right
//   T|text                         a shared reading text for the items below, until a new T, O or @    (T| alone ends it)
//   S|who|script                   a listening script that still needs a recording     A|library id|script   one that is already recorded
//   P|file|seconds|script         a published recording, listen/audio/<file>.mp3: IF Live plays it on the teacher's screen
//   M|tag                          mission tag (until the next @)
//   (a wrong answer may carry its reason: wrong~why it is wrong; then all of them must)
//   [id|]difficulty|prompt|right answer|wrong|wrong[|wrong][|=explanation]
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import '../../live/bank/select.js';
const { hash } = globalThis.IFBank;
const SRC = new URL('./src/', import.meta.url), OUT = new URL('../../live/bank/', import.meta.url);
const NAMES = { a0: 'A0', a1: 'A1', a2: 'A2', b1: 'B1', b2: 'B2', c1: 'C1', c2: 'C2', starters: 'Starters', movers: 'Movers', flyers: 'Flyers', ielts: 'IELTS' };
export const TOPICS = ['Daily life', 'Food & drink', 'Travel', 'Family & friends', 'School & study', 'Work & jobs', 'Technology', 'Health & sport', 'Shopping & money', 'Nature & environment', 'Cities & places', 'Films, music & art', 'Feelings', 'Holidays & celebrations', 'Mixed'];
const errors = [], items = [], texts = {}, stamp = process.argv.includes('--stamp');
const ID = /^(a0|a1|a2|b1|b2|c1|c2|starters|movers|flyers|ielts)-[gvrlc]-\d{4}$/;
const files = fs.readdirSync(SRC).filter(f => /^[a-z0-9]+-[gvrlc].*\.txt$/.test(f)).sort();
const last = JSON.parse(fs.existsSync(new URL('last-ids.json', SRC)) ? fs.readFileSync(new URL('last-ids.json', SRC), 'utf8') : '{}');
const tidy = s => s.trim().replace(/'/g, '’').replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”');
export const norm = s => String(s).toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}_ ]/gu, ' ').replace(/\s+/g, ' ').trim();

for (const f of files) {
  const [lv, sk] = f.replace('.txt', '').split('-'), skill = sk[0], key = lv + '-' + skill, lines = fs.readFileSync(new URL(f, SRC), 'utf8').split('\n');
  let u = '', topic = 'Mixed', rule = '', opts = null, g = '', m = '', rec = null, tn = 0;
  lines.forEach((raw, i) => {
    const ln = raw.trim(), at = f + ':' + (i + 1); if (!ln || ln[0] === '#') return;
    if (ln[0] === '@') { const p = ln.slice(1).split('|').map(s => s.trim()); u = p[0]; topic = p[2] || 'Mixed'; rule = ''; opts = null; g = ''; m = ''; rec = null; if (!TOPICS.includes(topic)) errors.push(at + ' unknown topic ' + topic); return; }
    let p = ln.split('|').map(s => s.trim());
    if (p[0] === 'X') { rule = tidy(p[1]); return; }
    if (p[0] === 'O') { opts = p.slice(1).filter(Boolean).map(tidy); g = ''; rec = null; return; }
    if (p[0] === 'M') { m = p[1]; return; }
    if (p[0] === 'T') { opts = null; rec = null; g = ''; if (p[1]) { g = 't' + hash(tidy(p.slice(1).join('|'))).toString(36); texts[g] = tidy(p.slice(1).join('|')); } return; }
    if (p[0] === 'S' || p[0] === 'A') { opts = null; const say = tidy(p.slice(2).join('|')); g = 's' + hash(say).toString(36); rec = p[0] === 'A' ? { id: p[1], say } : { who: p[1], say }; return; }
    if (p[0] === 'P') { opts = null; g = 's' + hash(p[1]).toString(36); rec = { f: p[1], n: +p[2] }; if (!fs.existsSync(new URL('../../listen/audio/' + p[1] + '.mp3', import.meta.url)) || !(rec.n > 0 && rec.n <= 30)) errors.push(at + ' recording missing, or longer than 30 seconds: ' + p[1]); return; }
    let id = ID.test(p[0]) ? p.shift() : '';
    if (!id) { if (!stamp) { errors.push(at + ' has no id (run with --stamp)'); } else { last[key] = (last[key] || 0) + 1; id = key + '-' + String(last[key]).padStart(4, '0'); lines[i] = id + '|' + ln; } }
    else { const n = +id.slice(-4); if (id.replace(/-\d+$/, '') !== key) errors.push(at + ' id does not fit the file'); if (n > (last[key] || 0)) last[key] = n; }
    let no = []; p = p.filter(z => { if (z[0] !== '!') return true; no = z.slice(1).split(',').map(tidy); return false; });
    let x = rule; if (p[p.length - 1][0] === '=' && p.length > 3) x = tidy(p.pop().slice(1));
    const d = +p.shift(), q = tidy(p.shift() || ''), right = tidy(p.shift() || ''); let drawn = false; const why = {}; let wrong = p.filter(Boolean).map(z => { const [a, b] = z.split('~').map(tidy); if (b) why[a] = b; return a; });
    if (!wrong.length && opts) { if (!opts.includes(right)) errors.push(at + ' answer is not in the shared answers: ' + right); no.forEach(z => { if (!opts.includes(z)) errors.push(at + ' “!” names an unknown answer: ' + z); }); drawn = opts.length > 4; wrong = opts.filter(z => z !== right && !no.includes(z)); if (wrong.length > 3) wrong = wrong.map(z => [hash(id + z), z]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(z => z[1]); }
    const it = { id, l: NAMES[lv], s: skill, u, t: topic, d, p: q, o: [right, ...wrong], x, at }; if (g) it.g = g; if (m) it.m = m; if (rec) it.r = rec; if (drawn) it.drawn = 1; if (Object.keys(why).length) { it.w = why; if (Object.keys(why).length !== wrong.length) errors.push(at + ' every wrong answer needs its reason'); } items.push(it);
    if (!u) errors.push(at + ' has no syllabus point');
    if (![1, 2, 3].includes(d)) errors.push(at + ' difficulty must be 1-3');
    if (!q || !right) errors.push(at + ' prompt or answer missing');
    if (wrong.length < 2 || wrong.length > 3) errors.push(at + ' needs 2 or 3 wrong answers, has ' + wrong.length);
    if (new Set(it.o.map(z => z.toLowerCase())).size !== it.o.length) errors.push(at + ' the same option twice: ' + it.o.join(' / '));
    if ((q.match(/___/g) || []).length > 1) errors.push(at + ' more than one gap');
    if (skill === 'g' && !/___/.test(q) && !/\?$/.test(q)) errors.push(at + ' grammar item without a gap or a question');
    if (skill === 'r' && !g) errors.push(at + ' reading item without a text');
    if (skill === 'l' && !rec) errors.push(at + ' listening item without a script');
    if (!TOPICS.includes(topic)) errors.push(at + ' topic');
    if (/_{4,}|(^|[^_])__([^_]|$)|\s{2}|\.\.(?!\.)|,,/.test(q + right)) errors.push(at + ' untidy text: ' + q);
    if (skill === 'v' && /___/.test(q) && right.length > 3 && new RegExp('(^| )' + norm(right).replace(/ /g, ' +') + '( |$)').test(norm(q))) errors.push(at + ' the prompt contains the answer: ' + right);
    // a / an before the gap must not give the answer away
    if (/\b(a|an) ___/i.test(q)) { const an = /\ban ___/i.test(q), v = z => /^(?!uni|use|usu|euro|one\b)[aeiou]|^(hour|honest|heir|honou?r)/i.test(z); if (v(right) !== an) errors.push(at + ' wrong a/an before “' + right + '”'); }
    if (/[А-Яа-яЁё]/.test(q + it.o.join('') + x)) errors.push(at + ' Cyrillic letters');
  });
  if (stamp) fs.writeFileSync(new URL(f, SRC), lines.join('\n'));
}
if (stamp) fs.writeFileSync(new URL('last-ids.json', SRC), JSON.stringify(last, null, 1) + '\n');

/* ---- exact and near duplicates ---- */
const seen = new Map(), ids = new Set();
for (const q of items) {
  if (ids.has(q.id)) errors.push(q.at + ' id used twice ' + q.id); ids.add(q.id);
  const k = (q.g || '') + norm(q.p) + (/___/.test(q.p) ? '' : '|' + norm(q.o[0])); if (seen.has(k)) errors.push(`${q.at} same question as ${seen.get(k)}: ${q.p}`); else seen.set(k, q.at);
}
const STOP = new Set('a an the i you he she it we they my your his her its our their me him them us is are am was were be been do does did have has had to of in on at for and but or so that this with not no dont im its what who which when where why how there here will would can could'.split(' '));
const stem = w => w.length > 4 ? w.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s)$/, '') : w.replace(/s$/, '');
const bag = q => new Set(norm((q.g && texts[q.g] || "") + " " + q.p.replace("___", q.o[0])).split(' ').filter(w => w && !STOP.has(w)).map(stem));
const bags = items.map(bag), index = new Map(), parent = items.map((_, i) => i), root = i => parent[i] === i ? i : (parent[i] = root(parent[i])), near = [];
bags.forEach((b, i) => { const cand = new Map(); b.forEach(w => { (index.get(w) || []).forEach(j => cand.set(j, (cand.get(j) || 0) + 1)); (index.get(w) || index.set(w, []).get(w)).push(i); });
  cand.forEach((n, j) => { const A = items[i], C = items[j]; if (A.g && A.g === C.g) return; const s = n / (b.size + bags[j].size - n), same = norm(A.o[0]) === norm(C.o[0]);
    if (n >= 3 && (s >= .75 || (s >= .6 && same))) near.push([s, A, C]); if ((n >= 3 && s >= .45) || (n >= 2 && s >= .5 && same)) parent[root(i)] = root(j); }); });
near.forEach(([s, a, b]) => errors.push(`${a.at} too close (${s.toFixed(2)}) to ${b.at}: ${a.p} ~ ${b.p}`));
// close in meaning (tools/question-bank/meaning.py): kept out of the same match, or refused when nearly the same
const LIKE = new URL('likeness.json', SRC), like = fs.existsSync(LIKE) ? JSON.parse(fs.readFileSync(LIKE, 'utf8')) : { same: .9, across: .92, checked: '', pairs: [] };
const full = q => /___/.test(q.p) ? q.p.replace('___', q.o[0]) : q.p + ' ' + q.o[0], place = new Map(items.map((q, i) => [q.id, i]));
const checked = createHash('sha256').update(items.map(q => q.id + full(q)).sort().join('\n')).digest('hex').slice(0, 16) === like.checked;
if (checked) like.pairs.forEach(([x, y, s]) => { const i = place.get(x), j = place.get(y), a = items[i], b = items[j];
  if (s >= (a.l === b.l ? like.same : like.across)) errors.push(`${b.at} means the same (${s}) as ${a.at}: ${full(b)} ~ ${full(a)}`); else if (a.l === b.l) parent[root(i)] = root(j); });
// vocabulary: the same answer word is one likeness group, so a word is asked once in a match
const word = new Map(); items.forEach((q, i) => { if (q.s !== 'v') return; const k = q.l + norm(q.o[0]); if (word.has(k)) parent[root(i)] = root(word.get(k)); else word.set(k, i); });
const size = {}; items.forEach((_, i) => size[root(i)] = (size[root(i)] || 0) + 1);
items.forEach((q, i) => { if (size[root(i)] > 1) q.c = items[root(i)].id; });
// against the older banks
const old = JSON.parse(fs.readFileSync(new URL('../banks.json', OUT), 'utf8')).banks.flatMap(b => b.units.flatMap(u => (u.q || []).map(q => [norm(q[0]), b.id])));
const oldSet = new Map(old); items.forEach(q => { if (oldSet.has(norm(q.p)) && !q.g && norm(q.p).split(' ').length > 3) errors.push(`${q.at} already in ${oldSet.get(norm(q.p))}: ${q.p}`); });

/* ---- report ---- */
const table = {}; for (const q of items) { const r = table[q.l] ||= { total: 0, g: 0, v: 0, r: 0, c: 0, l_plays: 0, l_private: 0, l_waiting: 0, d1: 0, d2: 0, d3: 0, longestRight: 0, n: 0 }; r.total++; if (q.s === 'l') r[q.r.f ? 'l_plays' : q.r.id ? 'l_private' : 'l_waiting']++; else r[q.s]++; r['d' + q.d]++; r.n++; const m = Math.max(...q.o.slice(1).map(z => z.length)); if (q.o[0].length > m) r.longestRight++; }
Object.values(table).forEach(r => { r.playable = r.total - r.l_waiting - r.l_private; r.longestRight = Math.round(100 * r.longestRight / r.n) + '%'; delete r.n; }); console.table(table);
if (process.env.DRAWN) fs.writeFileSync(process.env.DRAWN, items.filter(q => q.drawn).map(q => q.id + ' ' + q.p + ' → ' + q.o[0] + ' ✗ ' + q.o.slice(1).join(' / ')).join('\n'));
console.log(items.length, 'items,', new Set(items.map(q => q.id)).size, 'ids,', Object.keys(texts).length, 'texts,', Object.values(size).filter(n => n > 1).length, 'likeness groups');
if (errors.length) { console.log(errors.length + ' problems'); console.log(errors.slice(0, +(process.env.MAX || 60)).join('\n')); process.exitCode = 1; }
else {
  for (const l of Object.values(NAMES)) { const list = items.filter(q => q.l === l); if (!list.length) continue; const tx = {}; list.forEach(q => { if (q.g && texts[q.g]) tx[q.g] = texts[q.g]; });
    fs.writeFileSync(new URL(l.toLowerCase() + '.json', OUT), '{"l":"' + l + '","texts":' + JSON.stringify(tx) + ',"items":[\n' + list.map(({ l, at, drawn, ...q }) => { if (!q.x) delete q.x; return JSON.stringify(q); }).join(',\n') + '\n]}\n'); }
  console.log('built live/bank/*.json');
  if (!checked) { console.log('MEANING CHECK OUT OF DATE: run tools/question-bank/meaning.py, then build again'); process.exitCode = 1; }
}
