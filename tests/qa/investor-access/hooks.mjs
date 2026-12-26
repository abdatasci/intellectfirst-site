// As in ../staff-dashboards/hooks.mjs, but with the real QR sign-in code (lib/tgauth.mjs) and a small made-up identity service.
import { load as loadJson } from '../staff-dashboards/hooks.mjs';
const here = new URL('./', import.meta.url).href, qa = new URL('../', import.meta.url).href;
const map = { '@netlify/blobs': here + 'stub-blobs.mjs', '@netlify/identity': here + 'stub-ident.mjs' };
export async function resolve(spec, ctx, next) {
  if (map[spec]) return { url: map[spec], shortCircuit: true };
  if (spec.endsWith('/lib/refresh.mjs')) return { url: qa + 'online-apply-intl/stub-refresh.mjs', shortCircuit: true };
  if (spec.endsWith('/lib/classlive.mjs')) return { url: qa + 'staff-dashboards/stub-classlive.mjs', shortCircuit: true };
  return next(spec, ctx);
}
export const load = loadJson;
