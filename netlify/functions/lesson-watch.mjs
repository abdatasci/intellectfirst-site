// Every 5 minutes: lesson clock-in reminders (20 and 5 minutes before), late alerts and register reminders (see lib/lessonwatch.mjs),
// and the lesson room link for students joining online, 15 minutes before (lib/onlinelink.mjs).
import { doc, getLinks, hidePrivate } from '../lib/bot-core.mjs';
import { lessonWatch } from '../lib/lessonwatch.mjs';
import { applyPending } from '../lib/pending.mjs';

export default async () => {
  try { await applyPending(); } catch (e) { console.error('pending', e.message); }   // planned group/class/student changes due today
  try { const { dailyMonthRows } = await import('../lib/monthrows.mjs'); await dailyMonthRows(); } catch (e) { console.error('month rows', e.message); }   // a payment row for every student, once a day
  try {
    const [cl, lk] = await Promise.all([doc('classes'), getLinks()]); const n = await lessonWatch(hidePrivate(cl, null), lk);
    // students joining online: the lesson room link 15 minutes before (lib/onlinelink.mjs)
    try { const { sendOnlineLinks } = await import('../lib/onlinelink.mjs'); await sendOnlineLinks(cl, lk); } catch (e) { console.error('online links', e.message); }
    // the director's own individual lessons: online ones recorded from the call, offline ones asked about (lib/indlesson.mjs)
    try { const { indWatch } = await import('../lib/indlesson.mjs'); await indWatch(); } catch (e) { console.error('ind lessons', e.message); }
    return new Response('sent ' + n);
  }
  catch (e) { console.error('lesson watch', e.message); return new Response('error', { status: 500 }); }
};

export const config = { schedule: '*/5 * * * *' };
