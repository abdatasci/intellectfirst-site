// The IF Bot message about an invitation. PILOT: the only sender in this file writes the message into the test version's own storage, where the
// test page shows it. Nothing here can reach Telegram: there is no bot token, no chat number and no network call. (tests/qa/challenge checks this.)
import { change } from './store.mjs';
import { isYoung } from './people.mjs';

const T = {
  en: { text: (n, g, min) => `🏁 ${n} invites you to a ${g} challenge in IF Live.\nThe invitation is open for ${min} minutes.`, open: 'Open the invitation' },
  ru: { text: (n, g, min) => `🏁 ${n} приглашает вас на игру ${g} в IF Live.\nПриглашение действует ${min} минут.`, open: 'Открыть приглашение' },
  kk: { text: (n, g, min) => `🏁 ${n} сізді IF Live ${g} ойынына шақырады.\nШақыру ${min} минут жарамды.`, open: 'Шақыруды ашу' }
};
export const DAY_MAX = 5;
/** Why the bot stays silent, or '' when it may write. Off until the student switches it on; never for young learners; never at night. */
export function silent({ to, prefs, from, now, night = true }) {
  if (!to.bot) return 'not-connected'; if (!prefs.bot) return 'not-opted-in'; if (isYoung(to)) return 'young'; if (prefs.dnd) return 'dnd';
  if ((prefs.mute || []).includes(from.uid)) return 'muted'; if (now - (prefs.seen || 0) < 40e3) return 'in-app';
  const h = new Date(now + 5 * 3600e3).getUTCHours(); if (night && (h >= 21 || h < 8)) return 'night';   // Kostanay time
  if ((prefs.told || []).filter(t => now - t < 864e5).length >= DAY_MAX) return 'enough'; return '';
}
export const message = ({ lang, name, game, minutes, url }) => { const L = T[lang] || T.en; return { text: L.text(name, game, minutes), reply_markup: { inline_keyboard: [[{ text: L.open, web_app: { url } }]] } }; };
export async function mockSend(uid, msg, now) { await change('out/' + uid, o => [...(o || []), { at: now, ...msg }].slice(-10)); return { mock: true }; }
