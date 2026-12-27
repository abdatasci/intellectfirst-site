/* Netlify Blobs in memory for the payment tests: versions (etag), compare-and-swap and a small random delay, so that simultaneous saves really overlap.
   globalThis.__CRASH(store, key) → 'down': nothing is written · 'lost': it is written, but the answer never comes · 'late': error now, written at late.flush() */
const all = globalThis.__B = globalThis.__B || {}, ver = new Map(); let n = 0; export const net = { ms: 0, clash: 0, plain: [] }, late = { list: [], flush: () => late.list.splice(0).map(f => f().modified) };
const nap = () => net.ms ? new Promise(r => setTimeout(r, Math.random() * net.ms)) : null;
export function getStore(o) {
  const name = typeof o === 'string' ? o : o.name, m = all[name] = all[name] || new Map(), id = k => name + '|' + k;
  const tag = k => { const v = m.get(k), x = ver.get(id(k)); if (x && x.v === v) return x.e; const e = '"e' + ++n + '"'; ver.set(id(k), { v, e }); return e; }, read = (v, t) => (t && t.type === 'json' ? JSON.parse(v) : v);
  const put = async (k, v, c = {}) => { await nap(); const how = globalThis.__CRASH?.(name, k); if (how === 'down') throw new Error('storage down');
    const go = () => { const has = m.has(k); if ((c.onlyIfNew && has) || (c.onlyIfMatch && (!has || tag(k) !== c.onlyIfMatch))) { net.clash++; return { modified: false }; } if (!c.onlyIfNew && !c.onlyIfMatch) net.plain.push(id(k)); m.set(k, v); ver.set(id(k), { v, e: '"e' + ++n + '"' }); return { modified: true, etag: tag(k) }; };
    if (how === 'late') { late.list.push(go); throw new Error('timeout'); } const r = go(); if (how === 'lost') throw new Error('timeout'); return r; };
  return { async get(k, t) { await nap(); const v = m.get(k); return v === undefined ? null : read(v, t); }, async getWithMetadata(k, t) { await nap(); const v = m.get(k); return v === undefined ? null : { data: read(v, t), etag: tag(k), metadata: {} }; },
    setJSON: (k, v, c) => put(k, JSON.stringify(v), c), set: (k, v, c) => put(k, v, c), async delete(k) { await nap(); m.delete(k); }, async list({ prefix = '' } = {}) { return { blobs: [...m.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }; } };
}
export const getDeployStore = getStore;
