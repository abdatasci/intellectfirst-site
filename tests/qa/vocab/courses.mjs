// Loads every course file of the app in Node, with the English File, KET, PET and CVI units from netlify/lib/ef filled in.
import fs from 'node:fs'; import vm from 'node:vm';
const C = [], BY = {};
const split = (text, f) => String(text).trim().split('\n').map(l => l.split('|').map(x => x.trim())).map(f).filter(w => w.w && w.d);
const IFX = { course(c) { C.push(c); BY[c.id] = c; }, get: i => BY[i], all: () => C, ruNotes() {}, order() {},
  units(id, list) { if (BY[id]) for (const u of list) if (!BY[id].units.some(x => x.id === u.id)) BY[id].units.push(u); },
  moreWords(id, map) { for (const u of BY[id]?.units || []) if (map[u.id]) u.xw = (u.xw || []).concat(split(map[u.id], p => ({ w: p[0], p: p[1], d: p[2], e: p[3], ru: p[4] || '', c: p[5], ce: p[6] }))); },
  listening(id, uid, l) { const u = BY[id]?.units.find(x => x.id === uid); if (u) { l.type = 'listen'; u.lessons.push(l); } } };
const w = { IFX, console, document: { getElementById: () => 1, head: {}, createElement: () => ({}) } }; w.window = w; vm.createContext(w);
const run = f => vm.runInContext(fs.readFileSync(f, 'utf8'), w, { filename: f });
run('app/pics.js'); run('app/vocab-engine.js'); run('app/vocab-bank.js');
const pages = ['app/index.html', 'app/lingo/index.html', 'app/kids/index.html'], seen = new Set();
for (const p of pages) for (const m of fs.readFileSync(p, 'utf8').matchAll(/src="\/(app\/courses\/[^"?]+)/g)) if (!seen.has(m[1])) { seen.add(m[1]); run(m[1]); }
for (const c of C) if (c.ef) {
  const U = JSON.parse(fs.readFileSync(`netlify/lib/ef/${c.id}.json`, 'utf8')).units;
  for (const u of c.units) { const s = U[u.id]; if (!s) continue; u.words = s.words.map(x => ({ w: x[0], p: '', d: x[1], e: x[4] || '', c: x[5] || '', ce: x[6] || '', ru: x[2], rd: x[3] })); u.pool = (s.pool || []).map(x => ({ w: x }));
    for (const l of u.lessons) { const q = s.lessons.find(y => y.id === l.id) || {}; if (l.type === 'vocab') l.words = u.words.slice(q.from || 0, q.to || u.words.length); else if (l.type === 'reading' && s.r) l.text = s.r.text; else if (l.type === 'listen' && s.l) l.script = s.l.script; } }
}
export const V = w.IFVocab, BANK = w.IFVocabBank, PIC = w.IFX_PIC, courses = C;
export const wordsOf = u => { if (u.words) return u.words; const a = [], s = {}; for (const l of u.lessons) if (l.type === 'vocab') for (const x of l.words || []) if (x.w && x.d && !s[x.w]) { s[x.w] = 1; a.push(x); } for (const x of u.xw || []) if (!s[x.w]) { s[x.w] = 1; a.push(x); } return a; };
export const others = (c, u) => { if (u.pool?.length) return u.pool; const a = [], s = {}; for (const v of c.units) if (v !== u) for (const x of [...(v.words || []), ...v.lessons.flatMap(l => l.type === 'vocab' ? l.words || [] : [])]) if (x?.w && !x.pic && !s[x.w]) { s[x.w] = 1; a.push(x); } return a; };
export const ctxOf = (c, u, l, rnd) => { const all = (l?.words || wordsOf(u)).slice(); for (const x of wordsOf(u)) if (!all.includes(x)) all.push(x); const b = BANK[c.id + '/' + u.id] || {}; return { words: all, pool: others(c, u), unit: u, level: c.level, lang: c.lang || '', bank: x => b[x.w], rnd }; };
