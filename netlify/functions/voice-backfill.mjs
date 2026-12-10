// Records the voice lines that are still missing, once there is ElevenLabs credit again (director, 10 Dec 2026):
// every line /api/voice could not record (written down in 'wanted' by voice.mjs) and the fixed IF Live narrator
// sentences (netlify/lib/voice-seed.json, made by tools/voice/live-lines.mjs). A recorded line is kept for ever, so it
// plays even when the credit runs out. Runs every hour; lines asked for most often go first.
// Limits: VOICE_BACKFILL_DAILY characters a day (default 15,000), and it stops while fewer than VOICE_RESERVE
// characters (default 10,000) are left this month, so lessons and tests keep credit for new lines.
import { getStore } from '@netlify/blobs';
import SEED from '../lib/voice-seed.json';

const V = () => getStore({ name: 'voice', consistency: 'strong' });
const DAILY = +process.env.VOICE_BACKFILL_DAILY || 15000, RESERVE = +process.env.VOICE_RESERVE || 10000;

async function creditLeft() {   // null when the key may not read the account; then lines are simply tried
  try {
    const r = await fetch('https://api.elevenlabs.io/v1/user/subscription', { headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY } });
    if (!r.ok) return null;
    const d = await r.json(); return (d.character_limit || 0) - (d.character_count || 0);
  } catch (e) { return null; }
}

export default async () => {
  if (!process.env.ELEVENLABS_API_KEY) return;
  const store = V(), start = Date.now();
  const wanted = (await store.get('wanted', { type: 'json' }).catch(() => null)) || {};
  const done = new Set((await store.get('seed-done', { type: 'json' }).catch(() => null)) || []);
  const jobs = SEED.lines.filter(x => !done.has(x.v + '|' + x.t)).map(x => ({ seed: true, v: x.v, l: '', t: x.t }))
    .concat(Object.entries(wanted).sort((a, b) => b[1].n - a[1].n).map(([k, x]) => ({ k, v: x.v, l: x.l || '', a: x.a || '', t: x.t })));
  if (!jobs.length) return;
  const left = await creditLeft();
  if (left !== null && left < RESERVE) { console.log('voice-backfill: waiting for credit,', left, 'characters left'); return; }
  const day = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
  let used = +(await store.get('backfill/' + day).catch(() => 0) || 0), budget = Math.min(DAILY - used, left === null ? Infinity : left - RESERVE);
  const site = (process.env.URL || 'https://intellectfirst.com').replace(/\/$/, '');
  const gone = [], seeded = [];
  for (const j of jobs) {
    if (Date.now() - start > 22000 || budget < j.t.length) break;
    const r = await fetch(`${site}/api/voice?v=${j.v}${j.l ? '&l=' + j.l : ''}${j.a ? '&a=' + j.a : ''}&t=${encodeURIComponent(j.t)}`, { headers: { Referer: site + '/' } }).catch(() => null);
    if (r && r.ok) {
      const fresh = r.headers.get('X-Voice-Cache') !== 'hit';
      await r.arrayBuffer().catch(() => {});
      if (fresh) { used += j.t.length; budget -= j.t.length; }
      if (j.seed) seeded.push(j.v + '|' + j.t); else gone.push(j.k);
      continue;
    }
    const why = r ? (await r.json().catch(() => ({}))).error || r.status : 'network';
    console.log('voice-backfill: stopped at', JSON.stringify(j.t.slice(0, 60)), why);
    if (r && r.status === 400) { if (!j.seed) gone.push(j.k); continue; }   // a line that can never be recorded
    break;   // no credit, the daily limit or an outage: try again next hour
  }
  if (gone.length) { const w = (await store.get('wanted', { type: 'json' }).catch(() => null)) || {}; gone.forEach(k => delete w[k]); await store.setJSON('wanted', w); }
  if (seeded.length) await store.setJSON('seed-done', [...done, ...seeded]);
  await store.set('backfill/' + day, String(used));
  console.log('voice-backfill:', seeded.length + gone.length, 'lines kept,', used, 'characters today');
};

export const config = { schedule: '17 * * * *' };
