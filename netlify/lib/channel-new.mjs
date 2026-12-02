// A new short article for the Telegram channel every day (director, 2 Dec 2026: the 10 fixed articles were repeating).
// Each day's article is written fresh by the AI on that day's theme (7 themes, one per weekday, so each week is varied),
// checked against every title already posted so nothing is repeated, and kept in "channel/day/<date>" so a second run
// the same day posts the same one. If the AI is unavailable that day, nothing is posted rather than a repeat.
import Anthropic from '@anthropic-ai/sdk';
import { S, MODEL } from './bot-core.mjs';
import { SHORTS } from './channel-articles.mjs';

// Monday … Sunday
export const THEMES = [
  'science or the human body',
  'the story of an English word or phrase, or a useful idiom',
  'animals or nature',
  'a smart idea for studying, memory or daily habits',
  'history: a surprising true event or invention',
  'countries, cultures and travel (sometimes Kazakhstan or Central Asia)',
  'technology, space or the future',
];
const LOG = 'channel/titles';   // every title posted, oldest first

const norm = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
function valid(a) {
  return a && typeof a.t === 'string' && a.t.length >= 4 && a.t.length <= 80 && typeof a.x === 'string' && a.x.length >= 250 && a.x.length <= 1100
    && Array.isArray(a.w) && a.w.length === 2 && a.w.every(w => typeof w === 'string' && w.includes(' — ')) && typeof a.q === 'string' && a.q.length >= 8;
}

export async function articleFor(date, { ai = true } = {}) {
  const store = S(), key = 'channel/day/' + date;
  const have = await store.get(key, { type: 'json' }).catch(() => null);
  if (have && valid(have)) return { item: have, fresh: false };
  const used = (await store.get(LOG, { type: 'json' }).catch(() => null)) || [];
  const seen = new Set(used.concat(SHORTS.map(x => x.t)).map(norm));   // the 10 fixed articles were posted many times already
  const wd = (new Date(date + 'T00:00:00Z').getUTCDay() + 6) % 7, theme = THEMES[wd];
  let item = null;
  for (let attempt = 0; ai && !item && attempt < 2; attempt++) {   // a second try if the first came back unusable or repeated
    try {
      const prompt = `Write one short article for the Telegram channel of IF Academy, an English school in Kostanay, Kazakhstan.
Readers: teenagers and adults who learn English, level B1 to C2. Write in simple, natural English (B1): short sentences, common words.
Theme for today: ${theme}.
Rules: a true, interesting, checkable fact or idea (no made-up facts, no exact numbers you are unsure of); 90 to 140 words; friendly and clear; no emojis; no politics, religion or brands; original text, not copied.
It must be about a different subject from every one of these earlier titles:
${SHORTS.map(x => x.t).concat(used.slice(-150)).map(t => '- ' + t).join('\n')}
Reply with JSON only, in this shape:
{"t": "title, max 8 words", "x": "the article text", "w": ["word or phrase from the text — simple meaning", "another word — simple meaning"], "q": "one short question for the readers"}`;
      const r = await Promise.race([
        new Anthropic().messages.create({ model: process.env.CHANNEL_MODEL || MODEL, max_tokens: 900, messages: [{ role: 'user', content: prompt }] }),
        new Promise((_, rej) => setTimeout(() => rej(new Error('ai timeout')), 13000)),
      ]);
      const txt = (r.content || []).map(c => c.text || '').join('');
      const a = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1));
      if (valid(a) && !seen.has(norm(a.t))) item = { t: a.t.trim(), x: a.x.trim(), w: a.w.map(s => s.trim()), q: a.q.trim(), by: 'ai', theme };
    } catch (e) { console.error('channel article AI:', e.message); }
  }
  if (!item) return { item: null };   // no repeat: if the AI is down, that day is skipped
  await store.setJSON(key, item);
  return { item, fresh: true };
}

/** After a successful post: remember the title so it is never written again. */
export async function markPosted(item) {
  const store = S(), used = (await store.get(LOG, { type: 'json' }).catch(() => null)) || [];
  if (!used.map(norm).includes(norm(item.t))) used.push(item.t);
  await store.setJSON(LOG, used.slice(-1000));
}
