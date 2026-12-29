import { CENTRES, centreByUrl, SITE, matchTest } from './testcentres.mjs';
// Homework and test dates, set by teachers per class (website → My classes → a class).
// Store "school" → "homework": [{ id, classId, classLabel, kind: 'hw'|'test', text, due: 'YYYY-MM-DD', time: 'HH:MM'|'', by, at }]
// Students see them on their profile and in the Telegram bot; reminders: homework the evening before and 3 hours before the lesson (see dueReminders),
// tests the evening before and on the morning of the test. Posting one notifies the class straight away.
import { getStore } from '@netlify/blobs';

const S = () => getStore({ name: 'school', consistency: 'strong' });
const str = (v, n) => (v == null ? '' : String(v)).replace(/\s+/g, ' ').trim().slice(0, n);
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);   // Kostanay

export async function loadHomework() { return (await S().get('homework', { type: 'json' })) || []; }
/** Change the list safely: several students can hand in at the same moment, so a save made on an old copy is done again.
    fn(list) edits the list in place, or returns { list, out }; the result of fn is returned. */
export async function changeHomework(fn) {
  for (let i = 0; i < 12; i++) {
    const cur = await S().getWithMetadata('homework', { type: 'json' }), list = (cur && cur.data) || [], ids = list.map(h => h.id);
    const r = await fn(list), next = r && r.list ? r.list : list;
    const cut = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10);   // keep two months
    const keep = next.filter(h => h.due >= cut).slice(-800);
    const w = await S().setJSON('homework', keep, i === 11 ? {} : cur && cur.etag ? { onlyIfMatch: cur.etag } : cur ? {} : { onlyIfNew: true });   // the last try always saves
    if (w && w.modified === false) { await new Promise(ok => setTimeout(ok, 40 + Math.random() * 120 * (i + 1))); continue; }
    const left = new Set(keep.map(h => h.id)); await dropFiles(ids.filter(id => !left.has(id)));
    return r && r.list ? r.out : r;
  }
}
/** Files the students handed in go when their homework goes. */
async function dropFiles(ids) {
  const F = ids.length && getStore({ name: 'hwfiles', consistency: 'strong' });
  for (const id of ids) try { const { blobs } = await F.list({ prefix: id + '/' }); await Promise.all(blobs.map(b => F.delete(b.key))); } catch (e) { console.error('homework files', e.message); }
}
export function clean(b, cls, by) {
  // an online test: one of the IF test centres, opened by the students from the bot (signed in) or the website
  const centre = b.kind === 'online' || b.url ? centreByUrl(b.url) : null;
  if (b.kind === 'online' && !centre) return null;
  const kind = centre || b.kind === 'test' ? 'test' : 'hw';
  const text = centre ? str(b.text, 300) || centre[1] : str(b.text, 600); if (!text) return null;
  const due = /^\d{4}-\d{2}-\d{2}$/.test(b.due || '') ? b.due : null; if (!due) return null;
  const time = /^\d{1,2}:\d{2}$/.test(b.time || '') ? b.time.padStart(5, '0') : '';
  const tst = centre ? matchTest(centre[2], b.test || (text !== centre[1] ? text : '')) : null;   // which test inside the centre: the link opens it directly
  return { id: 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), classId: cls.id, classLabel: cls.label, kind, text: tst && (!text || text === centre[1]) ? tst[1] : text, due, time, ...(centre ? { url: centre[2], centre: centre[1], ...(tst ? { test: tst[0], testTitle: tst[1] } : {}) } : {}), by: str(by, 80), at: new Date().toISOString() };
}
export async function addHomework(item) {
  await changeHomework(l => { l.push(item); });
  const { activity } = await import('./activity.mjs'); await activity(`📝 ${item.by || 'A teacher'} set ${item.kind === 'test' ? 'a test' : 'homework'} for ${item.classLabel || item.classId} (due ${item.due.slice(8)}.${item.due.slice(5, 7)}${item.time ? ' ' + item.time : ''}): ${String(item.text || '').slice(0, 120)}`);
  return item;
}
export async function removeHomework(id, canRemove) {
  const h = (await loadHomework()).find(x => x.id === id);
  if (!h || !canRemove(h)) return false;
  return changeHomework(l => ({ list: l.filter(x => x.id !== id), out: true }));
}
/** Homework check: the student can say "I've done it" (claimed); the teacher marks it done, part or not.
    Handing in the work (lib/hwfiles.mjs) marks it done by itself (auto: true); the teacher can change that mark.
    item.checks = { [studentId]: { s: 'claimed'|'done'|'part'|'not', at, by, auto } } */
export const HW_FINAL = ['done', 'part', 'not'];
export async function setCheck(id, sid, val, who, can) {
  if (!sid || !['claimed', '', ...HW_FINAL].includes(val)) return null;
  return changeHomework(l => {
    const h = l.find(x => x.id === id);
    if (!h || !can(h)) return null;
    h.checks = h.checks || {};
    const cur = h.checks[sid];
    if (val === 'claimed') { if (cur && HW_FINAL.includes(cur.s)) return h; h.checks[sid] = { s: 'claimed', at: new Date().toISOString() }; }
    else if (HW_FINAL.includes(val)) h.checks[sid] = { s: val, at: new Date().toISOString(), by: str(who, 80), ...(cur && cur.s === 'claimed' ? { claimed: cur.at } : cur && cur.claimed ? { claimed: cur.claimed } : {}) };
    else delete h.checks[sid];
    return h;
  });
}
/** What one student may see of an item: their own check and their own files only. */
export const forStudent = (h, sid) => { const { checks, files, ...rest } = h; return { ...rest, my: (checks || {})[sid] || null, myFiles: (files || {})[sid] || [] }; };
/** Upcoming (due today or later) and recent (last 7 days) items for these class ids. */
export function forClasses(list, classIds, { past = 7 } = {}) {
  const from = new Date(Date.now() + 5 * 3600e3 - past * 864e5).toISOString().slice(0, 10);
  return list.filter(h => classIds.includes(h.classId) && h.due >= from).sort((a, b) => (a.due + a.time).localeCompare(b.due + b.time));
}
export const isUpcoming = h => h.due >= today();

const T = {
  en: { hwDay: h => `📝 Daily reminder (${h.classLabel}): do your homework for the next lesson (${h.due}):\n${h.text}`, hwNew: h => `📝 New homework for ${h.classLabel} (due ${h.due}):\n${h.text}`, testNew: h => `🧪 Test for ${h.classLabel} on ${h.due}${h.time ? ' at ' + h.time : ''}:\n${h.text}`,
    hwEve: h => h.lessonAt ? `📝 Homework reminder: your ${h.classLabel} lesson is tomorrow at ${h.lessonAt}. Homework for this lesson:\n${h.text}` : `📝 Homework reminder: due tomorrow for ${h.classLabel}:\n${h.text}`, hw5h: h => `📝 Homework reminder: your ${h.classLabel} lesson is today at ${h.at}. Homework for this lesson:\n${h.text}`, hw3h: h => `📝 Homework reminder: your ${h.classLabel} lesson is today at ${h.lessonAt}. Homework for this lesson:\n${h.text}`, testEve: h => `🧪 Reminder: test tomorrow${h.time ? ' at ' + h.time : ''} in ${h.classLabel}:\n${h.text}\nGood luck!`, testDay: h => `🧪 Test today${h.time ? ' at ' + h.time : ''} in ${h.classLabel}: ${h.text}. You've got this!` },
  ru: { hwDay: h => `📝 Ежедневное напоминание (${h.classLabel}): сделайте домашнее задание к следующему уроку (${h.due}):\n${h.text}`, hwNew: h => `📝 Новое домашнее задание для ${h.classLabel} (срок ${h.due}):\n${h.text}`, testNew: h => `🧪 Тест в группе ${h.classLabel} ${h.due}${h.time ? ' в ' + h.time : ''}:\n${h.text}`,
    hwEve: h => h.lessonAt ? `📝 Напоминание: завтра в ${h.lessonAt} урок (${h.classLabel}). Домашнее задание к этому уроку:\n${h.text}` : `📝 Напоминание: завтра сдаём домашнее задание (${h.classLabel}):\n${h.text}`, hw5h: h => `📝 Напоминание: сегодня в ${h.at} урок (${h.classLabel}). Домашнее задание к этому уроку:\n${h.text}`, hw3h: h => `📝 Напоминание: сегодня в ${h.lessonAt} урок (${h.classLabel}). Домашнее задание к этому уроку:\n${h.text}`, testEve: h => `🧪 Напоминание: завтра${h.time ? ' в ' + h.time : ''} тест (${h.classLabel}):\n${h.text}\nУдачи!`, testDay: h => `🧪 Сегодня${h.time ? ' в ' + h.time : ''} тест (${h.classLabel}): ${h.text}. У вас всё получится!` },
  kk: { hwDay: h => `📝 Күнделікті еске салу (${h.classLabel}): келесі сабаққа (${h.due}) үй тапсырмасын орындаңыз:\n${h.text}`, hwNew: h => `📝 ${h.classLabel} үшін жаңа үй тапсырмасы (мерзімі ${h.due}):\n${h.text}`, testNew: h => `🧪 ${h.classLabel} тобында ${h.due}${h.time ? ' ' + h.time : ''} тест:\n${h.text}`,
    hwEve: h => h.lessonAt ? `📝 Еске салу: ертең сағат ${h.lessonAt}-де сабақ (${h.classLabel}). Осы сабаққа үй тапсырмасы:\n${h.text}` : `📝 Еске салу: ертең үй тапсырмасын тапсыру керек (${h.classLabel}):\n${h.text}`, hw5h: h => `📝 Еске салу: бүгін сағат ${h.at}-де сабақ (${h.classLabel}). Осы сабаққа үй тапсырмасы:\n${h.text}`, hw3h: h => `📝 Еске салу: бүгін сағат ${h.lessonAt}-де сабақ (${h.classLabel}). Осы сабаққа үй тапсырмасы:\n${h.text}`, testEve: h => `🧪 Еске салу: ертең${h.time ? ' ' + h.time : ''} тест (${h.classLabel}):\n${h.text}\nСәттілік!`, testDay: h => `🧪 Бүгін${h.time ? ' ' + h.time : ''} тест (${h.classLabel}): ${h.text}. Сіз бәрін жасай аласыз!` }
};
const ONLINE = {
  en: h => `🖥 Online test for ${h.classLabel}: ${h.text}${h.centre && h.text !== h.centre ? ' (' + h.centre + ')' : ''}\nOpen it with the button below — you are signed in automatically. Speaking is with NOVA or ATLAS, and everything is marked straight away.`,
  ru: h => `🖥 Онлайн-тест для группы ${h.classLabel}: ${h.text}${h.centre && h.text !== h.centre ? ' (' + h.centre + ')' : ''}\nОткройте его кнопкой ниже — вход автоматический. Speaking — с NOVA или ATLAS, оценка сразу.`,
  kk: h => `🖥 ${h.classLabel} тобына онлайн-тест: ${h.text}${h.centre && h.text !== h.centre ? ' (' + h.centre + ')' : ''}\nТөмендегі батырмамен ашыңыз — кіру автоматты. Speaking — NOVA не ATLAS-пен, баға бірден.`
};
export const hwText = (kind, h, lang, withLink) => h.url && kind === 'testNew'
  ? (ONLINE[lang] || ONLINE.en)(h) + (withLink ? `\n${SITE}${h.url}${h.test ? '?t=' + h.test + (h.classLabel ? '&cls=' + encodeURIComponent(h.classLabel) : '') : ''}` : '')
  : (T[lang] || T.en)[kind](h);
