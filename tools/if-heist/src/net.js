/* IF Heist · messages. 'h' goes from the host to everybody, 'p' from a phone to the host (only the host's device can listen to 'p').
   Whatever only one player may know is locked with a key that this player's phone made and sent on 'p', so other phones cannot read it. */
const te = new TextEncoder(), td = new TextDecoder(), b64 = u => btoa(String.fromCharCode(...u)), un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), C = () => crypto.subtle, keys = new Map();
const imp = k => { if (!keys.has(k)) keys.set(k, C().importKey('raw', un(k), 'AES-GCM', false, ['encrypt', 'decrypt'])); return keys.get(k); };
export const newKey = () => b64(crypto.getRandomValues(new Uint8Array(16)));
export const tag = async pid => b64(new Uint8Array(await C().digest('SHA-256', te.encode('heist' + pid)))).slice(0, 12);
export async function lock(k, o) { const iv = crypto.getRandomValues(new Uint8Array(12)), d = new Uint8Array(await C().encrypt({ name: 'AES-GCM', iv }, await imp(k), te.encode(JSON.stringify(o)))), u = new Uint8Array(12 + d.length); u.set(iv); u.set(d, 12); return b64(u); }
export async function unlock(k, s) { const u = un(s); return JSON.parse(td.decode(await C().decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, await imp(k), u.slice(12)))); }
/* both ends on one page, for playing alone */
export function pair() { const f = { h: [], p: [] }, end = () => ({ pub: (c, n, d) => { const s = JSON.stringify(d); setTimeout(() => f[c].forEach(g => g(n, JSON.parse(s))), 0); }, sub: (c, g) => f[c].push(g), close() {}, onState() {} }); return [end(), end()]; }
