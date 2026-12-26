const stores = globalThis.__stores ||= {};
export function getStore(o) {
  const name = typeof o === 'string' ? o : o.name, m = stores[name] ||= new Map();
  return {
    async get(k, opt = {}) { if (!m.has(k)) return null; const v = m.get(k); return opt.type === 'json' ? JSON.parse(v) : opt.type === 'arrayBuffer' ? v : v; },
    async set(k, v, opt = {}) { if (opt.onlyIfNew && m.has(k)) return { modified: false }; m.set(k, typeof v === 'string' ? v : v); return { modified: true }; },
    async setJSON(k, v) { m.set(k, JSON.stringify(v)); return { modified: true }; },
    async delete(k) { m.delete(k); }
  };
}
