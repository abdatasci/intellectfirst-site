// Storage of the student challenges. Every change is a compare-and-swap, so two phones (or one message sent twice) cannot overwrite each other.
import { getStore, getDeployStore } from '@netlify/blobs';
import { randomBytes } from 'node:crypto';

let demo = true; const kept = {};
/** Test versions keep everything in a store that belongs to that one deploy: it cannot reach the live site's data. */
export function useStore(isDemo) { demo = isDemo; }
const B = () => demo ? getDeployStore({ name: 'challenge', consistency: 'strong' }) : getStore({ name: 'challenge', consistency: 'strong' });
export const get = async k => (await B().get(k, { type: 'json' })) || null;
export const putNew = async (k, v) => (await B().setJSON(k, v, { onlyIfNew: true })).modified;
/** fn(value or null) → new value, or undefined to leave it as it is. fn can run more than once. */
export async function change(k, fn) {
  for (let i = 0; i < 12; i++) {
    const old = await B().getWithMetadata(k, { type: 'json' }), was = old ? old.data : null, next = await fn(was);
    if (next === undefined) return was;
    const r = await B().setJSON(k, next, old ? { onlyIfMatch: old.etag } : { onlyIfNew: true });
    if (r.modified) return next;
    await new Promise(r => setTimeout(r, 15 + Math.random() * 40 * (i + 1)));
  }
  throw Object.assign(new Error('busy'), { code: 'busy', status: 503 });
}
/** A random key made on first use; it never leaves the server. */
export async function secret(name) {
  const id = (demo ? 'd' : 's') + name; if (kept[id]) return kept[id];
  const k = 'key/' + name; await putNew(k, { k: randomBytes(32).toString('base64url') }); return kept[id] = (await get(k)).k;
}
export const forget = () => { for (const k in kept) delete kept[k]; };
/* the clock, so that tests can move it */
export const clock = { now: () => Date.now() };
