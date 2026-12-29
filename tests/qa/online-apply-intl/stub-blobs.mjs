// In-memory Netlify Blobs. Every write gives a new version (etag), and onlyIfMatch / onlyIfNew are obeyed as in the real store.
const all = globalThis.__B = globalThis.__B || {}, seen = new WeakMap(); let n = 0;
const tag = (m, k) => { const v = m.get(k); if (v === undefined) return undefined; const t = seen.get(m) || seen.set(m, new Map()).get(m), was = t.get(k); if (!was || was.v !== v) t.set(k, { v, tag: '"' + ++n + '"' }); return t.get(k).tag; };
const write = (m, k, v, o = {}) => { const cur = tag(m, k); if (o.onlyIfNew && cur !== undefined || o.onlyIfMatch && cur !== o.onlyIfMatch) return { modified: false }; m.set(k, v); (seen.get(m) || seen.set(m, new Map()).get(m)).set(k, { v, tag: '"' + ++n + '"' }); return { modified: true, etag: tag(m, k) }; };
export function getStore({ name }) { const m = all[name] = all[name] || new Map(); return {
  async get(k, o) { const v = m.get(k); return v === undefined ? null : (o && o.type === 'json' ? JSON.parse(v) : v); },
  async setJSON(k, v, o) { return write(m, k, JSON.stringify(v), o); }, async set(k, v, o) { return write(m, k, v, o); },
  async getWithMetadata(k, o) { const v = m.get(k); return v === undefined ? null : { data: o && o.type === 'json' ? JSON.parse(v) : v, etag: tag(m, k), metadata: {} }; }, async list() { return { blobs: [] }; }, async delete(k) { m.delete(k); } }; }
