// The real school-api.mjs with made-up people: storage in memory, no sign-in service, no Telegram, no network.
import { resolve as base, load as baseLoad } from '../staff-dashboards/hooks.mjs';
const here = new URL('./', import.meta.url).href;
export async function resolve(spec, ctx, next) {
  if (spec === '@netlify/blobs') return { url: here + 'stub-blobs.mjs', shortCircuit: true };
  if (spec.endsWith('/lib/classlive.mjs')) return { url: here + 'stub-live.mjs', shortCircuit: true };
  if (spec.endsWith('/lib/tgauth.mjs') && process.env.TELEGRAM_BOT_TOKEN === '1:test-only') return next(spec, ctx);   // access.mjs: the real check of Telegram's sign-in
  return base(spec, ctx, next);
}
export const load = baseLoad;
