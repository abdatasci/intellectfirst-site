/* Questions for the checkpoints. Sources: our word pictures with their clues (content.json), the saved recordings, and the IF question bank
   (/live/bank). IFBank.pick chooses: first what this child or class has never had, never the same word twice in a race.
   A question: { id, kind, p: words to read, pic: picture beside them, say: recording, o: [{ t, pic }], a: right lane, x: what to learn from it }
     hear   listen to a word, choose the picture        see    look at the picture, choose the word
     read   read an easy sentence, choose the picture   clue   read a clue, choose the picture
     heard  listen to a sentence, choose the words      text   read a sentence, choose the word (question bank) */
export const MIX = { starters: { hear: 34, see: 22, read: 22, text: 22 }, movers: { hear: 8, heard: 17, clue: 30, see: 7, text: 38 }, flyers: { heard: 8, clue: 32, text: 60 } };
export const FIT = { starters: [54, 14], movers: [76, 15], flyers: [92, 16] };
const NAME = { starters: 'Starters', movers: 'Movers', flyers: 'Flyers' }, EMO = /\p{Extended_Pictographic}/u;
/* canSay(text): is there a saved recording? Without one, no listening question is ever asked. */
export function pool(level, content, bank, canSay) {
  const out = [], [P, O] = FIT[level], M = MIX[level], add = (s, id, w, d, more) => out.push({ id, l: NAME[level], s, u: '', t: w ? w.g : '', d, p: '', o: [w ? w.w : 'x', '-'], x: '', c: w ? 'w-' + w.w : more && more.c, ...more });
  content.words.forEach(w => {
    if (M.hear && canSay(w.w)) add('hear', `sk-${level[0]}-h-${w.w}`, w, 1);
    if (M.see) add('see', `sk-${level[0]}-s-${w.w}`, w, 1);
    if (M.read) add('read', `sk-s-r-${w.w}`, w, 2, { p: w.s });
    if (M.clue) add('clue', `sk-${level[0]}-c-${w.w}`, w, level === 'movers' ? 2 : 1, { p: level === 'movers' ? w.m : w.f });
  });
  if (M.heard) content.heard.forEach((q, i) => { if (canSay(q[0]) && q[1].every(t => t.length <= 30)) out.push({ id: `sk-m-l-${i}`, l: NAME[level], s: 'heard', d: 2, p: '', say: q[0], o: q[1], x: '' }); });
  bank.forEach(q => { if (q.s === "l" || q.g || /^Code/.test(q.p) || EMO.test(q.p) || q.p.length > P || q.o.length < 3 || q.o.some(t => t.length > O)) return; out.push({ ...q, s: 'text' }); });
  return out;
}
export function choose(B, o) {   // o: { level, content, pool, n, seed, history: [..], now }
  const got = B.pick({ pool: o.pool, n: o.n, seed: String(o.seed), now: o.now, history: o.history || [], mix: MIX[o.level] }), by = {}; o.pool.forEach(q => { by[q.id] = q; });
  const words = o.content.words, W = {}; words.forEach(w => { W[w.w] = w; });
  /* wrong pictures: one from the same group and one from another, the same for everybody with this seed */
  const others = (w, id) => { const h = (x, k) => B.hash(o.seed + '|' + id + '|' + k + '|' + x.w), sort = (L, k) => L.slice().sort((p, q) => h(p, k) - h(q, k)), near = sort(words.filter(x => x.g === w.g && x.w !== w.w), 'n'), far = sort(words.filter(x => x.g !== w.g && !(w.not || []).includes(x.w)), 'f'); return [near[0] || far[1], far[0]].map(x => x.w); };
  let last = -1, run = 0; return got.ids.map(id => {
    const q = by[id], pic = /^(hear|see|read|clue)$/.test(q.s), right = q.o[0], wrong = pic ? others(W[right], id) : q.o.slice(1).sort((a, b) => B.hash(o.seed + id + a) - B.hash(o.seed + id + b)).slice(0, 2);
    let a = B.hash(o.seed + '|lane|' + id) % 3; if (a === last && ++run > 1) { a = (a + 1) % 3; run = 0; } if (a !== last) run = 0; last = a;
    const show = q.s !== 'see' && pic, opt = t => ({ t, pic: show ? 1 : 0 }), list = [opt(wrong[0]), opt(wrong[1])]; list.splice(a, 0, opt(right));
    const p = q.s === 'text' ? q.p : q.s === 'hear' ? 'Listen. Which picture?' : q.s === 'heard' ? 'Listen. Choose the best answer.' : q.s === 'see' ? 'What is it?' : q.p;
    return { id, kind: q.s, p, pic: q.s === 'see' ? right : '', say: q.s === 'hear' ? right : q.s === 'heard' ? q.say : '', o: list, a, x: pic ? right : q.x || '' };
  });
}

/* What the race really asks: half from the shared picture cards (a/_shared/ifg/pics.js: 305 pictures, find, listen, name, meanings, gaps), half from the lists above.
   The pictures are sent as words (pic: 1), so that a whole class can be given the same questions in one short message; dress() turns them into addresses. */
const KIND = { find: 'find', listen: 'hear', clue: 'clue', name: 'see', gap: 'text', word: 'text', talk: 'text' }, LONG = { starters: 18, movers: 20, flyers: 22 }, VOICE = { find: 1, hear: 1, heard: 1 };
export function deck(level, n, o) {   // o: { banks, content, pool, B, seed, now, history, canSay }
  const [P] = FIT[level], out = [], used = {}, fits = q => q.o.length === 3 && (q.p || '').length <= P + 14 && q.o.every(x => x.pic || x.t.length <= LONG[level]), take = q => { const key = (q.o[q.a].t + '').toLowerCase(); if (used[key] || !fits(q) || out.length >= n) return false; used[key] = 1; out.push(q); return true; };
  const cards = o.IFPic.pick(o.banks, NAME[level], n * 5, { canSay: o.canSay }).filter(q => KIND[q.t] && q.cards.length === 3 && !(q.t === 'gap' && q.ask.length > P)).map(q => ({ id: 'p:' + q.id, card: q, kind: KIND[q.t], p: q.t === 'listen' ? 'Listen. Which picture?' : q.ask, pic: q.t === 'name' ? q.w : '', say: q.say || '', o: q.cards.map(c => ({ t: c.w, pic: c.img ? 1 : 0 })), a: q.a, x: '' }));
  const own = choose(o.B, { level, content: o.content, pool: o.pool, n: n + 6, seed: o.seed, now: o.now, history: o.history });
  let a = 0, b = 0, turn = 0; const A = [], Z = []; cards.forEach(q => { if (fits(q)) A.push(q); }); own.forEach(q => { if (fits(q)) Z.push(q); });
  let words = 0; const cap = level === 'starters' ? Math.floor(n / 4) : level === 'movers' ? Math.floor(n / 3) : Math.ceil(n / 2), ok = q => { if (q.kind === 'text' && words >= cap) return false; const y = take(q); if (y && q.kind === 'text') words++; return y; };
  while (out.length < n && (a < A.length || b < Z.length)) { if (turn++ % 2 && b < Z.length) { while (b < Z.length && !ok(Z[b++])); } else { while (a < A.length && !ok(A[a++])); if (a >= A.length && b >= Z.length) break; } }
  /* the easiest first, and never the same kind three times running */
  const easy = { hear: 0, find: 0, see: 1, read: 2, clue: 3, heard: 3, text: 4 }; out.sort((p, q) => (easy[p.kind] > 1) - (easy[q.kind] > 1)); for (let i = 2; i < out.length; i++) if (out[i].kind === out[i - 1].kind && out[i].kind === out[i - 2].kind) { const k = out.findIndex((q, j) => j > i && q.kind !== out[i].kind); if (k > 0) [out[i], out[k]] = [out[k], out[i]]; }
  return out;
}
export const LABEL = { find: 'Find the picture', hear: 'Listen and find', see: 'Look and choose', read: 'Read and find', clue: 'Read and find', heard: 'Listen and choose', text: 'Read and choose' };
export const lean = q => ({ id: q.id, kind: q.kind, p: q.p, pic: q.pic, say: q.say, o: q.o, a: q.a, x: q.x });
/* names under the pictures only when the question is a meaning; the word itself in the question would give the answer away. play: what the speaker button may say before the answer */
export const dress = (q, word) => ({ ...q, label: LABEL[q.kind] || LABEL.text, names: /^(clue|read)$/.test(q.kind), play: VOICE[q.kind] ? q.say : '', big: q.pic ? word(q.pic) : '', o: q.o.map(x => ({ t: x.t, pic: x.pic ? word(x.t) : '' })) });
