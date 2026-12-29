// Right and wrong answers for any step, worked out from key.json, as a student's page would send them.
const list = v => Array.isArray(v) ? v : [v], norm = s => String(s).replace(/[’‘]/g, "'").toLowerCase().replace(/[^\p{L}\p{N}' ]/gu, '').replace(/\s+/g, ' ').trim();
/** Tile numbers that build one of the accepted sentences. */
export function build(tiles, sentence) { const want = norm(sentence), used = [], go = rest => { if (!rest) return true; for (let i = 0; i < tiles.length; i++) { if (used.includes(i)) continue; const t = norm(tiles[i]); if (rest === t || rest.startsWith(t + ' ')) { used.push(i); if (go(rest.slice(t.length).trim())) return true; used.pop(); } } return false; }; return go(want) ? used : null; }
/** seen = the step as the student got it, st = the same step in lesson.json, k = its key. */
export function solve(seen, st, k) {
  const a = {};
  if (st.type === 'match') for (const l of st.left) a[l.id] = seen.right.find(r => r.t === st.right.find(x => x.id === list(k.pairs[l.id])[0]).t).id;
  if (st.type === 'gap') for (const g in k.gaps) a[g] = list(k.gaps[g])[0];
  if (st.type === 'sort') for (const i in k.cols) a[i] = list(k.cols[i])[0];
  if (st.type === 'sort' && st.open) st.items.forEach((it, n) => { a[it.id] = st.cols[n % st.cols.length].id; });   // no right answer: any column will do
  if (st.type === 'choice') for (const i in k.right) a[i] = list(k.right[i])[0];
  if (st.type === 'order') for (const it of seen.items) a[it.id] = build(it.tiles, list(k.orders[it.id])[0]);
  return a;
}
