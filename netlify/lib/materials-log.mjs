// The log of releases, undos and access given by the director: one entry per event, never changed or removed by the site.
import { getStore } from '@netlify/blobs';
import { storeName } from './materials.mjs';
const st = () => getStore({ name: storeName(), consistency: 'strong' });
/** Saves one entry and reads it back; throws when it is not there, so the step that needs it can stop. who: { uid, name } */
export async function audit(who, action, more = {}) {
  const at = new Date().toISOString(), key = `log~${at}~${crypto.randomUUID()}`, e = { at, uid: who.uid, name: who.name, action, ...more };
  const w = await st().setJSON(key, e, { onlyIfNew: true });
  if (!w.modified || JSON.stringify(await st().get(key, { type: 'json' })) !== JSON.stringify(e)) throw new Error('log');
}
/** For an entry about something that has already happened: true when saved */
export const note = (...a) => audit(...a).then(() => true, () => false);
/** newest first */
export async function readLog(limit = 100) {
  const keys = (await st().list({ prefix: 'log~' })).blobs.map(b => b.key).sort().reverse().slice(0, limit);
  return Promise.all(keys.map(k => st().get(k, { type: 'json' })));
}
