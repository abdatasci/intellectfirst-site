/* Netlify Blobs in memory with the same compare-and-swap (etag) and a small random delay, so that simultaneous requests really overlap.
   globalThis.__RCRASH(key) = true makes one write fail, as if the server stopped there. */
const all = globalThis.__RB = globalThis.__RB || {}; let n = 0; export const delay = { ms: 2 }, stats = { clash: 0, stores: new Set() };
const wait = () => delay.ms ? new Promise(r => setTimeout(r, Math.random() * delay.ms)) : null;
const store = kind => o => { const name = kind + ':' + (typeof o === 'string' ? o : o.name); stats.stores.add(name); const m = all[name] = all[name] || new Map(); return {
  async get(k, t) { await wait(); const v = m.get(k); return v ? (t && t.type === 'json' ? JSON.parse(v.v) : v.v) : null; },
  async getWithMetadata(k, t) { await wait(); const v = m.get(k); return v ? { data: t && t.type === 'json' ? JSON.parse(v.v) : v.v, etag: v.e, metadata: {} } : null; },
  async setJSON(k, v, c = {}) { const s = JSON.stringify(v); await wait(); if (globalThis.__RCRASH?.(k)) throw new Error('crash'); const was = m.get(k); if ((c.onlyIfNew && was) || (c.onlyIfMatch && (!was || was.e !== c.onlyIfMatch))) { stats.clash++; return { modified: false }; } const e = 'e' + ++n; m.set(k, { v: s, e }); return { modified: true, etag: e }; },
  async delete(k) { m.delete(k); }, async list({ prefix = '' } = {}) { return { blobs: [...m.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }; } }; };
export const getStore = store('site'), getDeployStore = store('deploy');
