/* Netlify Blobs in memory with the same compare-and-swap (etag) and a small random delay, so that simultaneous requests really overlap.
   globalThis.__RCRASH(key) → true: this write fails. 'lost': it is written, but the answer never comes back. 'late': it fails now and arrives later (late.flush()). 'mute': the answer says neither yes nor no. */
const all = globalThis.__RB = globalThis.__RB || {}; let n = 0; export const delay = { ms: 2 }, stats = { clash: 0, stores: new Set() }, late = { list: [], flush: () => late.list.splice(0).map(f => f().modified) };
const wait = () => delay.ms ? new Promise(r => setTimeout(r, Math.random() * delay.ms)) : null;
const store = kind => o => { const name = kind + ':' + (typeof o === 'string' ? o : o.name); stats.stores.add(name); const m = all[name] = all[name] || new Map(); return {
  async get(k, t) { await wait(); const v = m.get(k); return v ? (t && t.type === 'json' ? JSON.parse(v.v) : v.v) : null; },
  async getWithMetadata(k, t) { await wait(); const v = m.get(k); return v ? { data: t && t.type === 'json' ? JSON.parse(v.v) : v.v, etag: v.e, metadata: {} } : null; },
  async setJSON(k, v, c = {}) { const s = JSON.stringify(v); await wait(); const how = globalThis.__RCRASH?.(k); if (how === true) throw new Error('crash'); const put = () => { const was = m.get(k); if ((c.onlyIfNew && was) || (c.onlyIfMatch && (!was || was.e !== c.onlyIfMatch))) { stats.clash++; return { modified: false }; } const e = 'e' + ++n; m.set(k, { v: s, e }); return { modified: true, etag: e }; };
    if (how === 'late') { late.list.push(put); throw new Error('timeout'); } const r = put(); if (how === 'lost') throw new Error('timeout'); return how === 'mute' ? {} : r; },
  async delete(k) { m.delete(k); }, async list({ prefix = '' } = {}) { return { blobs: [...m.keys()].filter(k => k.startsWith(prefix)).map(key => ({ key })) }; } }; };
export const getStore = store('site'), getDeployStore = store('deploy');
