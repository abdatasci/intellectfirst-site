// In-memory Netlify Blobs with the parts the lesson canvas needs: etags, "only if nobody changed it", and lists.
const all = globalThis.__B = globalThis.__B || {}; let n = 0; const wait = () => new Promise(r => setTimeout(r, globalThis.__SLOW ? Math.random() * globalThis.__SLOW : 0));
export function getStore(o) {
  const name = typeof o === 'string' ? o : o.name, m = all[name] = all[name] || new Map(), read = (v, t) => t === 'json' ? JSON.parse(v) : t === 'arrayBuffer' ? (Buffer.isBuffer(v) ? v : Buffer.from(v)) : v;
  const put = (k, v, c = {}) => { const h = m.get(k); if (c.onlyIfNew && h || c.onlyIfMatch && (!h || h.e !== c.onlyIfMatch)) return { modified: false }; const e = '"' + (++n) + '"'; m.set(k, { v, e }); return { modified: true, etag: e }; };
  return {
    async get(k, o) { await wait(); const h = m.get(k); return h ? read(h.v, o && o.type) : null; },
    async getWithMetadata(k, o) { await wait(); const h = m.get(k); return h ? { data: read(h.v, o && o.type), etag: h.e, metadata: {} } : null; },
    async getMetadata(k) { await wait(); const h = m.get(k); return h ? { etag: h.e, metadata: {} } : null; },
    async setJSON(k, v, c) { await wait(); return put(k, JSON.stringify(v), c); }, async set(k, v, c) { await wait(); return put(k, v, c); },
    async list(o = {}) { await wait(); return { blobs: [...m].filter(([k]) => k.startsWith(o.prefix || '')).map(([key, h]) => ({ key, etag: h.e })), directories: [] }; }, async delete(k) { m.delete(k); }
  };
}
