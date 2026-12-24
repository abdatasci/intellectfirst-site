const all = globalThis.__B = globalThis.__B || {};
export function getStore({ name }) { const m = all[name] = all[name] || new Map(); return {
  async get(k, o) { const v = m.get(k); return v === undefined ? null : (o && o.type === 'json' ? JSON.parse(v) : v); },
  async setJSON(k, v) { m.set(k, JSON.stringify(v)); }, async set(k, v) { m.set(k, v); }, async getMetadata(k) { return m.has(k) ? { metadata: {} } : null; }, async getWithMetadata(k) { return null; }, async list() { return { blobs: [] }; }, async delete(k) { m.delete(k); } }; }
