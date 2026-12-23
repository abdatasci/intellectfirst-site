// School-made logins and the Telegram bot (director, 23 Dec 2026).
// - A student who only connected the bot by phone works under 'sid:<studentId>'. When they get a website login, their
//   progress and their bot connection move to it, so the bot and the website are one account.
// - Passwords made by the school are permanent: they work until the student changes them in My account.
// - The password goes to the student's own chat with the bot, to save.
import { getStore } from '@netlify/blobs';
import { getLinks, saveLinks, tgSend, tgToken } from './bot-core.mjs';

const st = name => getStore({ name, consistency: 'strong' });

/** The account's own chat, or the chat the student connected by phone. */
export const chatOf = (links, uid, sid) => (uid && links[uid]?.chatId ? links[uid] : null) || (sid && links['sid:' + sid]?.chatId ? links['sid:' + sid] : null);

const copy = async (S, from, to) => { const v = await S.get(from, { type: 'json' }); if (v != null) { await S.setJSON(to, v); return 1; } return 0; };

/** Move a phone-only bot account to the website account. Never overwrites an account that already has its own work:
    then nothing is moved and 'kept' is returned. The old data stays where it was. */
export async function adoptBot(sid, uid) {
  const lite = 'sid:' + sid, U = st('ielts'), T = st('tests'), K = st('courses'), S = st('school');
  const links = await getLinks(), had = await U.get(`u/${lite}/profile`, { type: 'json' });
  if (!had && !links[lite]) return 'none';
  for (const k of ['ifx', 'index', 'act']) if (await U.get(`u/${uid}/${k}`, { type: 'json' })) return 'kept';
  if (await T.get('u/' + uid, { type: 'json' })) return 'kept';
  for (const b of (await U.list({ prefix: `u/${lite}/` })).blobs) if (!b.key.endsWith('/profile')) await copy(U, b.key, `u/${uid}/` + b.key.slice(`u/${lite}/`.length));
  for (const p of ['drafts/', 'vocab/']) await copy(U, p + lite, p + uid);
  await copy(T, 'u/' + lite, 'u/' + uid);
  for (const b of (await K.list()).blobs) if (b.key.split('/').includes(lite)) await copy(K, b.key, b.key.split('/').map(x => x === lite ? uid : x).join('/'));
  await copy(S, `bot/notes/${lite}`, `bot/notes/${uid}`);
  if (links[lite]) {
    if (!links[uid]) { links[uid] = links[lite]; await S.set(`bot/chat/${links[lite].chatId}`, uid); }
    if (links[uid].chatId === links[lite].chatId) { delete links[lite]; await saveLinks(links); }
  }
  const dir = await U.get('directory', { type: 'json' });
  if (dir && dir[lite]) { delete dir[lite]; await U.setJSON('directory', dir); }
  return 'moved';
}

/** Send the login and the password to the student's own chat with the bot. Returns 'sent', 'nobot' or 'failed'. */
export async function sendLogin({ sid, uid, login, pw }) {
  const l = chatOf(await getLinks(), uid, sid); if (!tgToken() || !l || !login || !pw) return 'nobot';
  const en = l.lang === 'en';
  const text = en
    ? `🔑 Your IF Academy login. Save this message.\n\nLogin: ${login}\nPassword: ${pw}\n\nThe password is permanent. Use it on the website: intellectfirst.com/me/\nInside this bot you are signed in automatically. You can change the password in “My account”. Don’t share it with anyone.`
    : `🔑 Ваш вход в IF Academy. Сохраните это сообщение.\n\nЛогин: ${login}\nПароль: ${pw}\n\nПароль постоянный. Он нужен для входа на сайте: intellectfirst.com/me/\nВ этом боте вход выполняется автоматически. Пароль можно изменить в разделе «Мой аккаунт». Никому его не сообщайте.`;
  return tgSend(l.chatId, text).then(() => 'sent', e => { console.error('login message', e.message); return 'failed'; });
}

const nm = s => String(s || '').toLowerCase().replace(/[^a-zа-яё]+/gi, ' ').trim().split(' ').sort().join(' ');
/** An account that clearly belongs to this student (same full name) but is not linked to the record yet. Two such accounts: none. */
export function unlinkedMatch(student, dir) {
  const n = nm(`${student.first} ${student.last}`); if (n.split(' ').length < 2) return null;
  const hits = Object.entries(dir).filter(([u, d]) => !/^(sid|tid):/.test(u) && !d.studentId && nm(d.name) === n);
  return hits.length === 1 ? { uid: hits[0][0], email: hits[0][1].email || '', staff: hits[0][1].role === 'teacher' || hits[0][1].role === 'admin' } : null;
}
