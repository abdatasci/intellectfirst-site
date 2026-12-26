// Storage of the reward wallet. TEST VERSIONS ONLY: getDeployStore() belongs to one deploy, so nothing here can reach the live site's data.
// There is deliberately no way to switch this file to the live store; that is a separate change the director has to approve.
import { getDeployStore } from '@netlify/blobs';
import { randomBytes } from 'node:crypto';

export const err = (code, status = 400) => Object.assign(new Error(code), { code, status });
export const nap = i => new Promise(r => setTimeout(r, 10 + Math.random() * 30 * (i + 1)));
/** One test store with the four operations the wallet needs. */
export function open(name) {
  const B = () => getDeployStore({ name, consistency: 'strong' });
  const get = async k => (await B().get(k, { type: 'json' })) ?? null;
  /** Writes only when the key is free. True when this call wrote it. */
  const putNew = async (k, v) => (await B().setJSON(k, v, { onlyIfNew: true })).modified;
  /** Compare-and-swap. fn(value or null) → new value, or undefined to leave it as it is. fn can run more than once and may throw. */
  async function change(k, fn) {
    for (let i = 0; i < 20; i++) {
      const old = await B().getWithMetadata(k, { type: 'json' }), was = old ? old.data : null, next = await fn(was);
      if (next === undefined) return was;
      if ((await B().setJSON(k, next, old ? { onlyIfMatch: old.etag } : { onlyIfNew: true })).modified) return next;
      await nap(i);
    }
    throw err('busy', 503);
  }
  const keys = async prefix => (await B().list({ prefix })).blobs.map(b => b.key);
  return { get, putNew, change, keys };
}
export const { get, putNew, change, keys } = open('rewards');
/** A random key made on first use; it never leaves the server. */
const kept = {};
export async function secret(name) { if (kept[name]) return kept[name]; const k = 'key/' + name; await putNew(k, { k: randomBytes(32).toString('base64url') }); return kept[name] = (await get(k)).k; }
/* the clock, so that tests can move it */
export const clock = { now: () => Date.now() };
export const dayOf = (t = clock.now()) => new Date(t + 5 * 3600e3).toISOString().slice(0, 10);   // a day in Kostanay
