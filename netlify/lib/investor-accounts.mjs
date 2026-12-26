// Investor accounts: made and managed by the director only (school-api.mjs checks isDirector before calling this file).
//   GET  admin/investors                 → {investors, shares}
//   POST admin/investors                 {name, email, share?} → a new account and its password, shown this once
//   POST admin/investors/<id>/password   → a new password, shown this once
//   POST admin/investors/<id>/qr         → a personal sign-in link (a new one switches the old one off)
//   POST admin/investors/<id>/disable | enable
// Passwords and links are never stored or logged here. Investor accounts are kept out of the general account directory, so the
// manager's account list, the bot and the student tools never see them. An existing account is never turned into an investor.
import { getStore } from '@netlify/blobs';
import { randomInt } from 'node:crypto';
import { admin as idAdmin } from '@netlify/identity';
import { makeQr, dropQr } from './tgauth.mjs';
import { isInvestor } from './investor-wall.mjs';
import { investorData } from './investor.mjs';

const U = () => getStore({ name: 'ielts', consistency: 'strong' });
const S = () => getStore({ name: 'school', consistency: 'strong' });
const key = uid => `u/${uid}/profile`;
const load = async uid => { const p = await U().get(key(uid), { type: 'json' }); return isInvestor(p) ? p : null; };
const bad = (status, error) => ({ status, body: { error } });
const good = body => ({ status: 200, body: { ok: true, ...body } });

const ABC = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // no 0/O, 1/l/I
const shares = async () => (await investorData()).split.map(x => x.who);   // the partners in the agreed split
const newPassword = () => Array.from({ length: 4 }, () => Array.from({ length: 5 }, () => ABC[randomInt(ABC.length)]).join('')).join('-');

const view = (uid, p) => ({ id: uid, name: p.name || '', email: p.email || '', share: p.share || '', via: p.via === 'qr' ? 'qr' : 'password', disabled: !!p.disabled, at: p.createdAt || null });

async function list() {
  const ids = new Set((await S().get('investors', { type: 'json' })) || []);
  for (const b of (await U().list({ prefix: 'u/inv-' })).blobs) { const m = b.key.match(/^u\/([^/]+)\/profile$/); if (m) ids.add(m[1]); }   // QR accounts made with the sync key
  const rows = await Promise.all([...ids].map(async id => { const p = await load(id); return p && view(id, p); }));
  return rows.filter(Boolean);
}

async function create(b, by) {
  const name = String(b.name || '').replace(/[<>\r\n]/g, '').trim().slice(0, 80), email = String(b.email || '').trim().toLowerCase().slice(0, 160), share = String(b.share || '');
  if (name.length < 2) return bad(400, 'name');
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(email) || /@students\.intellectfirst\.com$/.test(email)) return bad(400, 'email');
  if (share && !(await shares()).includes(share)) return bad(400, 'share');
  const dir = (await U().get('directory', { type: 'json' })) || {};
  if (Object.values(dir).some(d => String(d.email || '').toLowerCase() === email)) return bad(409, 'email-in-use');
  const password = newPassword();
  let u;
  try { u = await idAdmin.createUser({ email, password, data: { user_metadata: { full_name: name } } }); }
  catch (e) { console.error('investor account', e?.status || ''); return /regist|exist|already/i.test(e?.message || '') || e?.status === 422 ? bad(409, 'email-in-use') : bad(502, 'identity'); }
  try {
    if (await U().get(key(u.id), { type: 'json' })) throw new Error('profile exists');
    await U().setJSON(key(u.id), { role: 'investor', name, email, ...(share ? { share } : {}), via: 'password', createdAt: new Date().toISOString(), createdBy: by });
    const ids = (await S().get('investors', { type: 'json' })) || []; await S().setJSON('investors', [...new Set([...ids, u.id])]);
  } catch (e) {   // never leave a sign-in without its investor profile: it could register as an ordinary account
    console.error('investor account: not saved'); await U().delete(key(u.id)).catch(() => {}); await idAdmin.deleteUser(u.id).catch(() => {}); return bad(500, 'save');
  }
  return good({ investor: view(u.id, await load(u.id)), password });
}

/** The investor's QR sign-in link. Also used by the sync-key route in ifadmin-api.mjs. Null when the account is switched off. */
export async function investorQr(uid) {
  const p = await load(uid); if (!p || p.disabled) return null;
  return 'https://intellectfirst.com/api/school/qr/' + await makeQr(uid, '', p.name || '', '/investor/');
}

/** method + the path after "admin/investors" → {status, body} */
export async function investorAdmin(method, rest, b, by) {
  if (!rest) {
    if (method === 'GET') return good({ investors: await list(), shares: await shares() });
    return method === 'POST' ? create(b, by) : bad(405, 'method');
  }
  const m = rest.match(/^\/([A-Za-z0-9-]{1,80})\/(password|qr|disable|enable)$/); if (!m) return bad(404, 'route');
  if (method !== 'POST') return bad(405, 'method');
  const [, uid, action] = m, p = await load(uid); if (!p) return bad(404, 'investor');   // only investor accounts can be reached here
  if (action === 'disable') { p.disabled = true; await U().setJSON(key(uid), p); await dropQr(uid); return good({ investor: view(uid, p) }); }
  if (action === 'enable') { delete p.disabled; await U().setJSON(key(uid), p); return good({ investor: view(uid, p) }); }
  if (p.disabled) return bad(409, 'disabled');
  if (action === 'qr') return good({ investor: view(uid, p), link: await investorQr(uid) });
  if (p.via === 'qr') return bad(400, 'qr-only');   // this account has no email and password
  const password = newPassword();
  try { await idAdmin.updateUser(uid, { password }); } catch (e) { console.error('investor password', e?.status || ''); return bad(502, 'identity'); }
  return good({ investor: view(uid, p), password });
}
