// Every night: copy the school's totals and counts to the analytics mirror (lib/bi.mjs). Does nothing until the two
// Netlify settings exist. Only copies out; it never changes a record on the website.
import { syncMirror } from '../lib/bi.mjs';

export default async () => {
  const r = await syncMirror();
  console.log('bi sync', r.ok, r.rows, r.note);
};

export const config = { schedule: '30 20 * * *' };   // 20:30 UTC = 01:30 in Kostanay
