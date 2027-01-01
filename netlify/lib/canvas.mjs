// Interactive lessons ("lesson canvas") in IF Online Classroom: the rules, on the server. The screens are me/canvas.js.
// A lesson is two private files, lesson.json and key.json (format if-lesson/1). They are never in this public repository: the
// server reads them from the private Blobs store "canvas-lessons". Students receive one step at a time, without the key. The
// answers of a step go out only after the teacher has revealed it.
// Kept in the store "canvas":
//   now/<class>            which lesson is open in this class
//   s/<class>/<lesson>     the teacher's side: step, revealed, timer, resets, groups (one writer at a time, see change())
//   a/<sid>/<uid>          one student's answers; each student writes only their own
//   hw/<class>             steps that the teacher set as homework, by lesson; they stay open after the lesson
// A step may be an extension (ext: true): the 60-minute lesson goes past it. A reading or listening step may be homework (home: "reading").
import { createHash, randomBytes } from 'node:crypto';

export const TRIES = 3;
/** The version of me/canvas.js and me/canvas.css. Raise it here, in me/canvas.js and in me/app.js (CVER) with every change of the player. */
export const PLAYER = '11';
/** Every answer names the player that belongs to this server; the page loads it when it has another one (pv = the page's own version).
    Pages from before 29 Dec 2026 send no pv and cannot do that, so there the teacher reads above the task what to do. */
export function stamp(r, pv, staff) {
  const o = { ...r, player: PLAYER };
  if (staff && !pv && r.step) o.step = { ...r.step, say: 'This page is an older version. Reload it to do the task yourself: Cmd + Shift + R on a Mac, Ctrl + F5 on Windows. ' + (r.step.say || '') };
  return o;
}
const no = (code, status = 400) => Object.assign(new Error(code), { code, status });
const own = (o, k) => o && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;
const hash = s => createHash('sha256').update(s).digest('hex');
/** The same mixed order every time for one student and step, a different one for the next student. */
export function mix(list, seed) { return list.map((x, i) => [hash(seed + '|' + i), x]).sort((a, b) => a[0] < b[0] ? -1 : 1).map(x => x[1]); }
export const norm = s => String(s == null ? '' : s).normalize('NFKC').replace(/[’‘ʼ`´]/g, "'").replace(/[“”]/g, '"').toLowerCase().replace(/\s+/g, ' ').replace(/\s+([,.!?;:])/g, '$1').trim().replace(/[.!?]+$/, '').trim();
export const gapsOf = it => [...it.t.matchAll(/\{(\d+)\}/g)].map(m => it.id + '.' + m[1]);
const token = (seed, id) => hash(seed + '#' + id).slice(0, 8);
const list = v => Array.isArray(v) ? v : [v];

/* ---------- one step, as a student may see it ---------- */
const COMMON = ['id', 'type', 'stage', 'title', 'say', 'mins', 'with', 'page', 'img', 'text', 'phrases', 'secs', 'open'];
const MEDIA = ['kind', 'id', 'src', 'start', 'end', 'title', 'by', 'url', 'captions'];
const pick = (o, ks) => Object.fromEntries(ks.filter(k => o[k] !== undefined).map(k => [k, o[k]]));
/** "Play & review", the optional last step: links to IF Games, never to another address. */
const playOf = l => l.filter(x => /^https:\/\/intellectfirst\.com\/(a|live)\/[\w\-./?=#]*$/.test(x.url)).slice(0, 2).map(x => pick(x, ['name', 'url', 't', 'facts', 'qr']));
/** Only named fields go out: a field that is not in this list can never reach a student by accident. */
export function studentStep(st, seed) {
  const s = seed + '|' + st.id, o = pick(st, COMMON);
  if (st.listen) o.listen = pick(st.listen, ['audio', 'plays']);
  if (st.media) o.media = pick(st.media, MEDIA);
  if (st.type === 'cover') Object.assign(o, pick(st, ['lead', 'goals']));
  if (st.type === 'match') { o.left = st.left.map(x => pick(x, ['id', 't', 'img', 'alt', 'audio'])); o.right = (st.lines ? st.right : mix(st.right, s)).map(x => ({ id: token(s, x.id), t: x.t })); o.reuse = !!st.reuse; if (st.lines) o.lines = true; if (st.pics) o.pics = true; }   // lines: both columns stay as they are in the book
  if (st.type === 'gap') { o.items = st.items.map(x => pick(x, ['id', 't'])); if (st.bank) o.bank = mix(st.bank, s); if (st.box) o.box = mix(st.box, s); }
  if (st.type === 'order') o.items = st.items.map(x => ({ ...pick(x, ['id', 'hint']), tiles: mix(x.tiles, s + x.id) }));
  if (st.type === 'sort') { o.cols = st.cols.map(x => pick(x, ['id', 't'])); o.items = mix(st.items, s).map(x => pick(x, ['id', 't'])); }
  if (st.type === 'choice') o.items = st.items.map(x => pick(x, ['id', 't', 'o']));
  if (st.type === 'reveal') o.cards = st.cards.map(x => pick(x, ['id', 'front']));   // the backs follow one by one, when the teacher turns a card
  if (st.type === 'poll') Object.assign(o, pick(st, ['q', 'options', 'again']));
  if (st.type === 'rank') o.items = mix(st.items, s).map(x => pick(x, ['id', 't']));
  if (st.type === 'roles') Object.assign(o, pick(st, ['size', 'scene', 'task']));
  if (st.type === 'talk') { Object.assign(o, pick(st, ['prompts', 'rounds'])); if (st.play) o.play = playOf(st.play); }
  if (st.type === 'write') Object.assign(o, pick(st, ['q', 'words']));
  if (st.type === 'study') o.items = st.items.map(x => pick(x, ['ref', 'what', 'must', 'skip']));
  return o;
}
/** The same step for a lesson with one student: the teacher is the partner. A lesson may bring its own words for this in "one";
    otherwise pair, group and class tasks get plain ones. The id and the key stay the same, so answers and marks do too. */
const ONE = ['title', 'say', 'prompts', 'rounds', 'task', 'scene', 'q', 'words', 'secs', 'phrases'];
const ALONE = { talk: 'Talk about it with your teacher. Then ask your teacher the same questions.', poll: 'Choose one. Then tell your teacher why.', rank: 'Make your own order. Then tell your teacher why the first one is first.', roles: 'You and your teacher have different cards. Read yours, tap “I’m ready”, and then begin.', reveal: 'Say your answer to your teacher before the card turns.' };
export function forOne(st) {
  if (st.play) st = { ...st, play: st.play.filter(x => !x.group) };   // a game for a group isn't offered to one student
  if (!['pairs', 'groups', 'class'].includes(st.with) || st.type === 'cover') return st.one ? { ...st, ...pick(st.one, ONE) } : st;
  const o = { ...st, with: 'teacher' }; if (ALONE[st.type]) o.say = ALONE[st.type]; if (st.again) o.say = 'Choose again. Then tell your teacher what changed your mind, or what didn’t.';
  if (st.type === 'talk' && st.rounds && st.rounds.some(r => /partner|pair|group|person|class/i.test(r.t))) o.rounds = st.rounds.map((r, i) => ({ ...r, t: ['First time', 'Second time', 'Third time'][i] || 'Time ' + (i + 1) }));
  return { ...o, ...pick(st.one || {}, ONE) };
}
/** Role cards for two people: [the student's card, the teacher's card]; "Swap cards" takes the next pair. */
const swapOf = (S, st, cards) => { const l = (st.one || {}).cards || (cards.length > 1 ? [[0, 1], [1, 0]] : [[0, 0]]); return l[((S.swap || {})[st.id] || 0) % l.length]; };
const backsOf = (st, k) => Object.fromEntries(st.cards.map(c => [c.id, (k.backs || {})[c.id] || c.back || '']));
/** What a revealed step adds: the right answers, in the student's own tokens, and the short explanations. */
function answersFor(st, k, seed) {
  const s = seed + '|' + st.id, o = { why: k.why || {} };
  if (st.type === 'match') o.pairs = Object.fromEntries(Object.entries(k.pairs).map(([l, r]) => [l, list(r).map(x => token(s, x))]));
  if (st.type === 'gap') o.gaps = Object.fromEntries(Object.entries(k.gaps).map(([g, a]) => [g, list(a)[0]]));
  if (st.type === 'order') o.orders = Object.fromEntries(Object.entries(k.orders).map(([i, a]) => [i, list(a)]));
  if (st.type === 'sort') o.cols = Object.fromEntries(Object.entries(k.cols).map(([i, c]) => [i, list(c)]));
  if (st.type === 'choice') o.right = Object.fromEntries(Object.entries(k.right).map(([i, c]) => [i, list(c)]));
  if (k.model) o.model = k.model;
  return o;
}

/** Long tasks come in small sets of up to four, so a phone shows one set without scrolling. Each set of places comes with its own
    tiles, in mixed order; which tile belongs where is not said. Worked out here, because only the server knows the key. */
/** Words and meanings are matched with arrows (director, 29 Dec 2026): both columns stand still and the teacher shows one arrow at a
    time. This holds for every matching step of up to eight pairs without pictures; "lines": false in lesson.json keeps the older form. */
export function arrowsFor(lesson, key) {
  return { ...lesson, steps: lesson.steps.map(st => {
    if (st.type !== 'match' || st.lines !== undefined || st.pics || st.reuse || st.left.length > 8 || st.right.length > 9 || st.left.some(x => x.img || x.audio)) return st;
    const P = ((key.steps || {})[st.id] || {}).pairs || {}, same = st.left.filter((l, i) => st.right[i] && list(P[l.id])[0] === st.right[i].id).length;
    return { ...st, lines: true, right: same > st.left.length / 2 ? mix(st.right, lesson.id + st.id) : st.right };   // answers that stand in a row give themselves away
  }) };
}
export function setsOf(st, k, seed) {
  const s = seed + '|' + st.id, cut = (l, max) => { const n = Math.ceil(l.length / max), out = []; for (let i = 0, at = 0; i < n; i++) { const size = Math.ceil((l.length - at) / (n - i)); out.push(l.slice(at, at + size)); at += size; } return out; };
  if (st.type === 'match' && !st.reuse && !st.lines && !st.pics && k.pairs && st.left.length > 4) {
    const tile = {}, place = (l, seen) => { for (const r of list(k.pairs[l] || [])) { if (seen.has(r)) continue; seen.add(r); if (tile[r] === undefined || place(tile[r], seen)) { tile[r] = l; return true; } } return false; }; st.left.forEach(x => place(x.id, new Set()));
    const sets = cut(st.left.map(x => x.id), 4), spare = st.right.filter(r => tile[r.id] === undefined).map(r => r.id);
    return sets.map((left, i) => ({ left, tiles: mix(st.right, s).filter(r => left.includes(tile[r.id]) || spare.indexOf(r.id) % sets.length === i).map(r => token(s, r.id)) }));
  }
  if (st.type === 'gap' && st.bank && k.gaps && st.items.length > 4) {
    const four = st.items.length % 4 === 1 ? cut(st.items, 4) : Array.from({ length: Math.ceil(st.items.length / 4) }, (_, i) => st.items.slice(i * 4, i * 4 + 4));   // four sentences at a time; one is never left alone at the end
    const sets = four.map(l => ({ items: l.map(x => x.id), bank: [] })), rest = st.bank.slice();
    sets.forEach((q, i) => st.items.filter(x => q.items.includes(x.id)).flatMap(gapsOf).forEach(g => { const n = rest.findIndex(w => list(k.gaps[g]).some(x => norm(x) === norm(w))); if (n >= 0) q.bank.push(...rest.splice(n, 1)); }));
    rest.forEach((w, i) => sets[i % sets.length].bank.push(w)); return sets.map((q, i) => ({ items: q.items, bank: mix(q.bank, s + i) }));
  }
}

/* ---------- answers ---------- */
const MARKED = ['match', 'gap', 'order', 'sort', 'choice'];
export const isMarked = t => MARKED.includes(t);
/** open: true = a question of opinion (a sort without right answers): collected, never marked. */
const marked = st => isMarked(st.type) && !st.open;
/** The answers are open for everyone. With arrows that is only after the last one: until then students go on matching. */
const closed = (S, st) => marked(st) && (st.lines ? (S.shown[st.id] || 0) >= st.left.length : !!S.shown[st.id]);
/** Every answer slot of a step: used to clean, to mark and to count. */
export function slots(st) {
  if (st.type === 'match') return st.left.map(x => x.id);
  if (st.type === 'gap') return st.items.flatMap(gapsOf);
  if (['order', 'sort', 'choice'].includes(st.type)) return st.items.map(x => x.id);
  return [];
}
/** A browser can send anything: only known slots with possible values are kept. */
export function clean(st, a, seed) {
  const s = seed + '|' + st.id, out = {}; const obj = a && typeof a === 'object' && !Array.isArray(a) ? a : {};
  if (isMarked(st.type)) {
    const okv = {
      match: v => typeof v === 'string' && st.right.some(r => token(s, r.id) === v), gap: v => typeof v === 'string' && !!v.trim(),
      sort: v => st.cols.some(c => c.id === v), choice: (v, id) => Number.isInteger(v) && v >= 0 && v < st.items.find(x => x.id === id).o.length,
      order: (v, id) => Array.isArray(v) && v.length > 0 && v.length <= st.items.find(x => x.id === id).tiles.length && new Set(v).size === v.length && v.every(n => Number.isInteger(n) && n >= 0 && n < st.items.find(x => x.id === id).tiles.length)
    }[st.type];
    for (const id of slots(st)) { const v = own(obj, id); if (v !== undefined && okv(v, id)) out[id] = st.type === 'gap' ? v.slice(0, 80) : v; }
    if (st.type === 'match' && !st.reuse) { const seen = new Set(); for (const id in out) { if (seen.has(out[id])) delete out[id]; else seen.add(out[id]); } }
    return out;
  }
  if (st.type === 'poll') return Number.isInteger(a) && a >= 0 && a < st.options.length ? a : null;
  if (st.type === 'rank') return Array.isArray(a) && a.length === st.items.length && st.items.every(x => a.includes(x.id)) ? a : null;
  if (st.type === 'write') return typeof a === 'string' ? a.slice(0, 1500) : '';
  return null;
}
const sentence = (st, id, v, seed) => { const tiles = mix(st.items.find(x => x.id === id).tiles, seed + '|' + st.id + id); return v.map(n => tiles[n]).join(' '); };
/** { slot: true | false } for every slot that has an answer. */
export function mark(st, k, a, seed) {
  const s = seed + '|' + st.id, m = {};
  for (const id of slots(st)) {
    const v = own(a || {}, id); if (v === undefined) continue;
    if (st.type === 'match') m[id] = list(k.pairs[id]).some(r => token(s, r) === v);
    if (st.type === 'gap') m[id] = list(k.gaps[id]).some(x => norm(x) === norm(v));
    if (st.type === 'sort') m[id] = list(k.cols[id]).includes(v);
    if (st.type === 'choice') m[id] = list(k.right[id]).includes(v);
    if (st.type === 'order') { const t = norm(sentence(st, id, v, seed)); m[id] = list(k.orders[id]).some(x => norm(x) === t); }
  }
  return m;
}
/** One student's answers in words, for the teacher. */
function inWords(st, a, m, seed) {
  const s = seed + '|' + st.id;
  return slots(st).filter(id => own(a || {}, id) !== undefined).map(id => {
    const v = a[id], t = st.type === 'match' ? (st.right.find(r => token(s, r.id) === v) || {}).t : st.type === 'sort' ? (st.cols.find(c => c.id === v) || {}).t : st.type === 'choice' ? st.items.find(x => x.id === id).o[v] : st.type === 'order' ? sentence(st, id, v, seed) : v;
    return { id, t, ok: m[id] };
  });
}

/** The words on the teacher's own copy, for the students' screens: what stands where, never whether it is right. */
function boardOf(st, a, seed) {
  if (isMarked(st.type)) return { cells: inWords(st, a, {}, seed).map(({ id, t }) => ({ id, t })) };
  if (st.type === 'poll') return { cells: a == null ? [] : [{ id: String(a), t: st.options[a] }] };
  return { cells: (a || []).map(i => ({ id: i, t: (st.items.find(x => x.id === i) || {}).t })) };
}
const SHOWS = st => isMarked(st.type) || st.type === 'poll' || st.type === 'rank';

/* ---------- storage ---------- */
/** Read, change, write; again when somebody else wrote in between, so a change is never lost. */
async function change(store, key, f) {
  for (let i = 0; i < 12; i++) {
    const had = await store.get(key), v = had ? structuredClone(had.v) : null, next = f(v); if (next === undefined) return v;
    if (await store.put(key, next, had ? had.tag : null)) return next;
    await new Promise(r => setTimeout(r, 15 + Math.random() * 40 * (i + 1)));
  }
  throw no('busy', 503);
}
const K = { now: c => 'now/' + c, hw: c => 'hw/' + c, s: (c, l) => `s/${c}/${l}`, a: (sid, u) => `a/${sid}/${u}` };
const LID = /^[a-z0-9][a-z0-9-]{2,60}$/;
/** Changes with every reset and every new start, so an answer that was sent late never lands in a fresh task. */
const epoch = (S, step, uid) => hash(S.sid).slice(0, 5) + '.' + ((S.resets || {})[step] || 0) + '.' + ((S.one || {})[step + '|' + uid] || 0);

/** Who sits in which group with which card. Late students take a missing card first. */
function seat(S, st, cards, uid) {
  const G = (S.groups = S.groups || {}), g = G[st.id] = G[st.id] || { n: 1, who: {} }; if (g.who[uid]) return false;
  const all = Object.values(g.who), size = i => all.filter(w => w[0] === i).length;
  let best = 0; for (let i = 1; i < g.n; i++) if (size(i) < size(best)) best = i;
  let c = 0; const have = n => all.filter(w => w[0] === best && w[1] === n).length; for (let i = 1; i < cards; i++) if (have(i) < have(c)) c = i;
  g.who[uid] = [best, c]; return true;
}
function deal(S, st, cards, uids) { S.groups = S.groups || {}; S.groups[st.id] = { n: Math.max(1, Math.floor(uids.length / (st.size || cards))), who: {} }; uids.forEach(u => seat(S, st, cards, u)); }

/** The way through the lesson: without the extension (unless the teacher has 90 minutes) and without what is homework. */
const onWay = (S, s) => (!s.ext || !!S.long) && !(S.home || {})[s.id];
const HOME = { reading: 1, listening: 1 };

/* ---------- requests ---------- */
/** ctx = { store, lessons: { list(), get(id) → { lesson, key } }, me: { uid, name, staff }, cls, now }. body null = just looking. */
export async function canvas(ctx, body, want = {}) {
  const { store, lessons, me, cls } = ctx, now = ctx.now || Date.now();
  if (body && body.op === 'open' && me.staff) {
    if (!LID.test(body.lesson || '')) throw no('lesson'); const L = await lessons.get(body.lesson); if (!L) throw no('lesson', 404);
    await change(store, K.s(cls, body.lesson), S => S && !body.fresh ? undefined : { sid: randomBytes(9).toString('hex'), lesson: body.lesson, rev: now, began: now, since: now, at: 0, max: 0, shown: {}, resets: {}, one: {}, groups: {}, single: S ? !!S.single : !!ctx.one, was: S ? S.sid : undefined });
    const S = (await store.get(K.s(cls, body.lesson))).v; if (S.was) { for (const k of await store.list(`a/${S.was}/`)) await store.del(k); await change(store, K.s(cls, body.lesson), x => { delete x.was; return x; }); }
    await change(store, K.now(cls), () => ({ lesson: body.lesson }));
  }
  if (want.list) { if (!me.staff) throw no('staff', 403); return { lessons: await lessons.list() }; }
  if (want.home) {   // a student's homework in this class, from every lesson that is open to them
    const H = ((await store.get(K.hw(cls))) || { v: {} }).v, out = [];
    for (const l of Object.keys(H)) { const L = await lessons.get(l), S = (await store.get(K.s(cls, l)) || {}).v; if (!L || !S) continue; const R = ((await store.get(K.a(S.sid, me.uid))) || { v: {} }).v; out.push(...homework(S, L, R, me.uid)); }
    return { home: out };
  }
  const hw = me.staff ? '' : String((body ? body.hw : want.hw) || ''); if (hw && !LID.test(hw)) throw no('lesson');
  const open = hw ? { v: { lesson: hw } } : await store.get(K.now(cls)); if (!open || !open.v.lesson) return { open: false };
  const id = open.v.lesson, L = await lessons.get(id), sk = K.s(cls, id); if (!L) { if (hw) throw no('lesson', 404); return { open: false }; }
  const raw = L.lesson.steps, keyOf = st => L.key.steps[st.id] || {}, find = x => { const i = raw.findIndex(s => s.id === x); if (i < 0) throw no('step', 404); return i; };
  let S = (await store.get(sk) || {}).v; if (!S) throw no('lesson', 404); let steps = S.single ? raw.map(forOne) : raw;
  if (want.media) { const st = me.staff ? steps : steps.filter((s, i) => !hw && i <= S.max || (S.home || {})[s.id]); if (!st.some(s => s.img === want.media || (s.play || []).some(x => x.qr === want.media) || (s.listen && s.listen.audio === want.media) || (s.media && s.media.kind === 'podcast' && s.media.src === want.media) || (s.left || []).some(x => x.img === want.media || x.audio === want.media))) throw no('missing', 404); return { media: await lessons.media(id, want.media) }; }
  const people = async () => (await Promise.all((await store.list(`a/${S.sid}/`)).map(async k => { const r = await store.get(k); return r && { uid: k.split('/').pop(), ...r.v }; }))).filter(Boolean).sort((a, b) => (a.first - b.first) || (a.uid < b.uid ? -1 : 1));

  /* ----- the teacher ----- */
  if (me.staff) {
    let tried;
    if (body && body.op === 'try') { const st = steps[find(body.step)]; if (!marked(st)) throw no('try'); tried = mark(st, keyOf(st), clean(st, body.a, S.sid + '|teacher'), S.sid + '|teacher'); }   // the teacher's own copy: marked and forgotten
    else if (body && body.op !== 'open') {
      if (body.op === 'home' && !HOME[raw[find(body.step)].home]) throw no('home');
      const at = body.step ? find(body.step) : S.at, st = steps[at], here = body.op === 'go' && st.type === 'roles' || body.op === 'regroup' ? (await people()).filter(p => now - p.seen < 10 * 60e3).map(p => p.uid) : [];
      S = await change(store, sk, S => {
        if (!S.began || now - S.rev > 3 * 3600e3) { S.began = now; S.since = now; }   // the lesson's clock; a lesson that goes on another day starts it again
        S.rev = Math.max(S.rev + 1, now);
        if (body.op === 'go') { if (S.at !== at) { S.timer = null; S.play = null; S.board = null; S.since = now; } S.at = at; S.max = Math.max(S.max, at); S.wait = false; if (st.type === 'roles' && !(S.groups || {})[st.id]) deal(S, st, keyOf(st).cards.length, here); }
        else if (body.op === 'reveal') {
          if (st.type === 'reveal') { const c = S.shown[st.id] = S.shown[st.id] || {}; if (body.card) { if (!st.cards.some(x => x.id === body.card)) throw no('card'); c[body.card] = 1; } else st.cards.forEach(x => { c[x.id] = 1; }); }
          else if (st.type === 'match' && st.lines) { const all = st.left.length, n = Number.isInteger(body.n) ? body.n : all; S.shown[st.id] = Math.max(S.shown[st.id] || 0, Math.min(all, Math.max(1, n), (S.shown[st.id] || 0) + 1)); if (body.n === undefined) S.shown[st.id] = all; S.board = null; }   // arrows, one at a time; n = which one, so a double tap shows only one
          else if (st.type === 'gap') { const all = slots(st).length, G = S.gapShown = S.gapShown || {}, prev = S.shown[st.id] ? all : G[st.id] || 0; const n = Number.isInteger(body.n) ? body.n : all; G[st.id] = body.n === undefined ? all : Math.max(prev, Math.min(all, Math.max(1, n), prev + 1)); if (G[st.id] >= all) S.shown[st.id] = 1; S.board = null; }   // partial gap reveals, in reading order. An old player without n still opens all answers.
          else { S.shown[st.id] = 1; S.board = null; }
        }
        else if (body.op === 'show') { if (st.type !== 'write' || !/^[\w:.@-]{1,80}$/.test(body.uid || '')) throw no('show'); S.quote = S.quote || {}; if (S.quote[st.id] === body.uid) delete S.quote[st.id]; else S.quote[st.id] = body.uid; }
        else if (body.op === 'reset') {
          if (body.uid) { if (!/^[\w:.@-]{1,80}$/.test(body.uid)) throw no('uid'); const k = st.id + '|' + body.uid; S.one[k] = (S.one[k] || 0) + 1; if (S.quote && S.quote[st.id] === body.uid) delete S.quote[st.id]; }
          else { S.resets[st.id] = (S.resets[st.id] || 0) + 1; delete S.shown[st.id]; if (S.gapShown) delete S.gapShown[st.id]; S.board = null; if (S.quote) delete S.quote[st.id]; }
        }
        else if (body.op === 'timer') { const n = Math.round(+body.secs || 0); if (n < 0 || n > 3600) throw no('secs'); S.timer = n ? { step: st.id, secs: n, end: now + n * 1000, t: String(body.t || '').slice(0, 60) } : null; }
        else if (body.op === 'play') { if (!st.media) throw no('media'); const p = +body.pos; if (!(p >= 0 && p < 36000)) throw no('pos'); S.play = { step: st.id, on: !!body.on, pos: Math.round(p * 10) / 10, at: now, n: ((S.play || {}).n || 0) + 1 }; }   // the teacher starts, stops or moves the video or podcast for everyone
        else if (body.op === 'single') { S.single = !!body.on; S.timer = null; S.board = null; }   // one student with the teacher, or a class
        else if (body.op === 'board') { if (!SHOWS(st)) throw no('board'); if (S.at === at && !S.shown[st.id]) S.board = body.on ? { step: st.id, a: clean(st, body.a, S.sid + '|teacher') } : null; }   // the teacher's own copy as an example; a late one for another step is dropped
        else if (body.op === 'wait') S.wait = !!body.on;
        else if (body.op === 'plan') S.long = !!body.long;   // 60 or 90 minutes
        else if (body.op === 'home') { S.home = S.home || {}; if (body.on) S.home[st.id] = 1; else delete S.home[st.id]; }
        else if (body.op === 'regroup') { if (st.type !== 'roles') throw no('roles'); if (S.single) { S.swap = S.swap || {}; S.swap[st.id] = (S.swap[st.id] || 0) + 1; S.timer = null; } else deal(S, st, keyOf(st).cards.length, mix(here, S.sid + S.rev)); }
        else throw no('op');
        return S;
      });
      steps = S.single ? raw.map(forOne) : raw;
      if (body.op === 'home') await change(store, K.hw(cls), H => { H = H || {}; const l = Object.keys(S.home); if (l.length) H[id] = l; else delete H[id]; return H; });
    }
    const st = steps[S.at], k = marked(st) || !isMarked(st.type) ? keyOf(st) : { notes: keyOf(st).notes, model: keyOf(st).model, prompts: keyOf(st).prompts, easier: keyOf(st).easier, harder: keyOf(st).harder, solo: keyOf(st).solo }, P = await people(), seed = u => S.sid + '|' + u, g = ((S.groups || {})[st.id] || {}).who || {};
    const fin = (p, s) => { const r = (p.st || {})[s.id]; if (!r || r.ep !== epoch(S, s.id, p.uid)) return null; return r; };
    const doneOf = (p, s) => { const r = fin(p, s); if (!r) return 0; if (marked(s)) return r.tries > 0 ? 1 : 0; return r.done || (['poll', 'rank'].includes(s.type) && r.a != null) ? 1 : 0; };
    return { open: true, staff: true, rev: S.rev, now, ep: epoch(S, st.id, ''), board: !!(S.board && S.board.step === st.id), tried, lesson: { id, title: L.lesson.title, unit: L.lesson.unit, level: L.lesson.level }, at: S.at, max: S.max, wait: !!S.wait, single: !!S.single, timer: S.timer || null, play: S.play || null, card: S.single && st.type === 'roles' ? k.cards[swapOf(S, st, k.cards)[1]] : undefined, before: S.single && st.again ? P.map(p => (fin(p, steps.find(s => s.id === st.again)) || {}).a)[0] : undefined,
      long: !!S.long, began: S.began || 0, since: S.since || 0,
      steps: steps.map(s => ({ id: s.id, type: s.type, stage: s.stage, title: s.title, mins: s.mins, talk: s.talk || 0, ext: !!s.ext, home: HOME[s.home] ? s.home : '', hw: !!(S.home || {})[s.id], on: onWay(S, s), done: P.filter(p => doneOf(p, s)).length })),
      step: { ...studentStep(st, S.sid + '|teacher'), sets: marked(st) ? setsOf(st, keyOf(st), S.sid + '|teacher') : undefined, n: S.at }, shown: S.shown[st.id] || 0, gapShown: st.type === 'gap' ? (S.shown[st.id] ? slots(st).length : (S.gapShown || {})[st.id] || 0) : undefined, key: { ...answersFor2(st, k, S.sid + '|teacher'), script: k.script, notes: k.notes, model: k.model, prompts: k.prompts, easier: k.easier, harder: k.harder, solo: k.solo, cards: k.cards, backs: st.type === 'reveal' ? backsOf(st, k) : undefined },
      results: tally(st, steps, S, P, fin), quote: (S.quote || {})[st.id] || '',
      people: P.map(p => { const r = fin(p, st) || {}, m = marked(st) ? mark(st, k, r.a || {}, seed(p.uid)) : {}; return { uid: p.uid, n: p.n, on: now - p.seen < 45e3, done: doneOf(p, st), tries: r.tries || 0, total: slots(st).length, right: Object.values(m).filter(Boolean).length,
        cells: inWords(st, r.a || {}, m, seed(p.uid)), text: st.type === 'write' ? r.a || '' : st.type === 'poll' && r.a != null ? st.options[r.a] : st.type === 'rank' && r.a ? r.a.map(i => (st.items.find(x => x.id === i) || {}).t).join(' › ') : '', group: g[p.uid] || null, all: steps.filter(marked).map(s => { const q = fin(p, s); return { id: s.id, done: doneOf(p, s), right: q ? Object.values(mark(s, keyOf(s), q.a || {}, seed(p.uid))).filter(Boolean).length : 0, total: slots(s).length }; }) }; }) };
  }

  /* ----- a student ----- */
  const seed = S.sid + '|' + me.uid, ak = K.a(S.sid, me.uid); let rec = null, said = null;
  if (body) {
    const i = find(body.step), st = steps[i]; if (hw ? !(S.home || {})[st.id] : i > S.max) throw no('step', 404);
    if (body.op === 'look' && hw) ;   // opening a homework task
    else if (body.ep !== epoch(S, st.id, me.uid)) said = 'reset'; else if (closed(S, st)) said = 'closed';
    else rec = await change(store, ak, R => {
      R = R || { n: me.name, first: now, st: {} }; R.n = me.name; R.seen = now;
      let r = own(R.st, st.id); if (!r || r.ep !== body.ep) r = { ep: body.ep, seq: 0, tries: 0 };
      const seq = Number.isInteger(body.seq) ? body.seq : 0; if (seq <= r.seq) { said = 'old'; return undefined; }   // an older copy of the answer that arrived late
      if (body.op === 'ready') { r.done = body.on === false ? 0 : 1; r.seq = seq; }
      else if (body.op === 'save' || body.op === 'check') {
        if (marked(st) && r.tries >= TRIES) { said = 'tries'; return undefined; }
        const old = r.a || {}; r.a = clean(st, body.a, seed); r.seq = seq; if (r.m) r.m = Object.fromEntries(Object.entries(r.m).filter(([id]) => JSON.stringify(old[id]) === JSON.stringify(r.a[id])));   // a mark stays only with the answer that got it
        if (body.op === 'check' && marked(st)) { if (!Object.keys(r.a).length) throw no('empty'); r.tries++; r.m = mark(st, keyOf(st), r.a, seed); }
        if (body.op === 'check' && !marked(st)) r.done = st.type === 'write' ? (r.a.trim() ? 1 : 0) : r.a != null ? 1 : 0;
      } else throw no('op');
      R.st[st.id] = r; return R;
    });
  }
  if (!rec) { const had = await store.get(ak); if (!had || now - had.v.seen > 20e3) rec = await change(store, ak, R => { R = R || { first: now, st: {} }; R.n = me.name; R.seen = now; return R; }); else rec = had.v; }
  const at = hw ? find(body.step) : S.at, way = steps.filter((s, i) => i === S.at || onWay(S, s));
  const st = steps[at], k = keyOf(st), ep = epoch(S, st.id, me.uid), r0 = own(rec.st, st.id), r = r0 && r0.ep === ep ? r0 : null;
  if (st.type === 'roles' && !S.single && !((S.groups[st.id] || {}).who || {})[me.uid]) S = await change(store, sk, x => { seat(x, st, k.cards.length, me.uid); return x; });
  const out = { open: true, rev: S.rev, now, lesson: { id, title: L.lesson.title, unit: L.lesson.unit, level: L.lesson.level }, at: hw ? 0 : way.indexOf(steps[S.at]), of: hw ? 1 : way.length, hw: hw ? st.home : undefined, home: homework(S, L, rec, me.uid), wait: !hw && !!S.wait, single: !!S.single, timer: hw ? null : S.timer || null, play: hw ? null : S.play || null, ep, step: { ...studentStep(st, seed), sets: marked(st) ? setsOf(st, k, seed) : undefined }, said };
  out.mine = r ? { a: r.a, seq: r.seq, tries: r.tries, m: r.m || null, done: !!r.done } : { seq: 0, tries: 0, m: null, done: false };
  if (S.board && S.board.step === st.id && !S.shown[st.id]) out.board = boardOf(st, S.board.a, S.sid + '|teacher');
  if (S.shown[st.id] && st.lines && !closed(S, st)) out.arrows = Object.fromEntries(st.left.slice(0, S.shown[st.id]).map(l => [l.id, answersFor(st, k, seed).pairs[l.id]]));   // only the arrows that the teacher has shown
  if (st.type === 'gap' && !closed(S, st) && (S.gapShown || {})[st.id]) { const g = answersFor(st, k, seed).gaps; out.gapHints = Object.fromEntries(slots(st).slice(0, S.gapShown[st.id]).map(id => [id, g[id]])); }  // only the gaps already opened; no explanations or other answers
  if (closed(S, st)) { out.answers = answersFor(st, k, seed); out.mine.m = mark(st, k, (r || {}).a || {}, seed); }
  if (st.type === 'reveal') out.backs = Object.fromEntries(Object.keys(S.shown[st.id] || {}).map(c => [c, backsOf(st, k)[c] || '']));
  if (S.single && st.again) { const b = own(rec.st, st.again); if (b && b.ep === epoch(S, st.again, me.uid) && b.a != null) out.before = b.a; }
  if (st.type === 'roles' && S.single) { const [a, b] = swapOf(S, st, k.cards); out.role = { ...k.cards[a], group: 0, with: [{ n: 'your teacher', as: k.cards[b].name }] }; }
  else if (st.type === 'roles') { const w = S.groups[st.id].who, m = w[me.uid], P = await people(); out.role = { ...k.cards[m[1]], group: m[0] + 1, with: P.filter(p => p.uid !== me.uid && w[p.uid] && w[p.uid][0] === m[0]).map(p => ({ n: p.n, as: k.cards[w[p.uid][1]].name })) }; }
  if ((st.type === 'poll' || st.type === 'rank' || st.type === 'sort' && st.open) && S.shown[st.id]) out.results = tally(st, steps, S, await people(), (p, s) => { const q = (p.st || {})[s.id]; return q && q.ep === epoch(S, s.id, p.uid) ? q : null; });
  if (st.type === 'write' && S.quote && S.quote[st.id]) { const q = await store.get(K.a(S.sid, S.quote[st.id])), x = q && own(q.v.st, st.id); if (x && x.ep === epoch(S, st.id, S.quote[st.id])) out.quote = x.a; }
  if (st.type === 'write' && S.shown[st.id] && k.model) out.model = k.model;
  return out;
}
/** What a student has to do at home from one lesson: titles only, and whether it is done. */
function homework(S, L, R, uid) {
  return L.lesson.steps.filter(s => (S.home || {})[s.id]).map(s => { const r = own((R || {}).st, s.id); return { lesson: S.lesson, unit: L.lesson.unit, step: s.id, title: s.title, kind: s.home, mins: s.mins, done: !!(r && r.ep === epoch(S, s.id, uid) && (r.tries > 0 || r.done)) }; });
}
/** For the teacher the right answers are readable without tokens too. */
function answersFor2(st, k, seed) { return marked(st) ? answersFor(st, k, seed) : { why: k.why || {} }; }
/** Class totals without names. */
function tally(st, steps, S, P, fin) {
  if (st.type === 'poll') { const count = s => { const c = s.options.map(() => 0); P.forEach(p => { const r = fin(p, s); if (r && r.a != null) c[r.a]++; }); return c; }; const b = st.again && steps.find(s => s.id === st.again); return { now: count(st), before: b ? count(b) : null }; }
  if (st.type === 'sort' && st.open) { const L = P.map(p => fin(p, st)).filter(r => r && r.a && Object.keys(r.a).length); return { n: L.length, cards: st.items.map(x => ({ id: x.id, c: st.cols.map(c => L.filter(r => r.a[x.id] === c.id).length) })) }; }   // opinions: how many chose each column
  if (st.type === 'rank') { const L = P.map(p => fin(p, st)).filter(r => r && r.a); return { n: L.length, order: st.items.map(x => ({ id: x.id, t: x.t, avg: L.length ? L.reduce((q, r) => q + r.a.indexOf(x.id) + 1, 0) / L.length : 0 })).sort((a, b) => a.avg - b.avg) }; }
  return null;
}

/* ---------- on Netlify ---------- */
export function blobStores(getStore) {
  const B = getStore({ name: 'canvas', consistency: 'strong' }), C = getStore({ name: 'canvas-lessons', consistency: 'strong' });
  return {
    store: {
      async get(k) { const r = await B.getWithMetadata(k, { type: 'json' }); return r ? { v: r.data, tag: r.etag } : null; },
      async put(k, v, tag) { const r = await B.setJSON(k, v, tag ? { onlyIfMatch: tag } : { onlyIfNew: true }); return r.modified; },
      async list(prefix) { return (await B.list({ prefix })).blobs.map(b => b.key); }, async del(k) { await B.delete(k); }
    },
    lessons: {
      async list() { return (await C.get('index', { type: 'json' })) || []; },
      async get(id) { const [lesson, key] = await Promise.all([C.get(id + '/lesson.json', { type: 'json' }), C.get(id + '/key.json', { type: 'json' })]); return lesson && key ? { lesson: arrowsFor(lesson, key), key } : null; },
      async media(id, f) { return /^[\w.-]{1,80}$/.test(f) ? C.get(id + '/media/' + f, { type: 'arrayBuffer' }) : null; }
    }
  };
}
