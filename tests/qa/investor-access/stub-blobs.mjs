// In-memory Blobs with a working list(). globalThis.__FAIL(store, key) = true makes one write fail.
const all = globalThis.__B = globalThis.__B || {};
export const getDeployStore = o => getStore({ name: 'deploy:' + (typeof o === 'string' ? o : o.name) });   // test versions' own store (rewards-api.mjs)
export function getStore(o) {
  const name = typeof o === 'string' ? o : o.name, m = all[name] = all[name] || new Map();
  const write = (k, v) => { if (globalThis.__FAIL?.(name, k)) throw new Error('write failed'); m.set(k, v); };
  const read = (k, opt) => { const v = m.get(k); return v === undefined ? null : opt?.type === 'json' ? JSON.parse(v) : v; };
  return { async get(k, opt) { return read(k, opt); }, async setJSON(k, v) { write(k, JSON.stringify(v)); }, async set(k, v) { write(k, v); }, async delete(k) { m.delete(k); },
    async getWithMetadata(k, opt) { const d = read(k, opt); return d === null ? null : { data: d, metadata: {} }; },
    async list({ prefix = '' } = {}) { return { blobs: [...m.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }; } };
}
