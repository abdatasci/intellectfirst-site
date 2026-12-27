// The real server code with storage in memory, a made-up signed-in person and a made-up AI. No network.
import { load as loadJson } from '../staff-dashboards/hooks.mjs';
const here = new URL('./', import.meta.url).href, qa = new URL('../', import.meta.url).href;
const map = { '@netlify/blobs': here + 'blobs.mjs', '@netlify/identity': qa + 'staff-dashboards/stub-ident.mjs' };
export async function resolve(spec, ctx, next) {
  if (map[spec]) return { url: map[spec], shortCircuit: true };
  if (spec.endsWith('/lib/refresh.mjs')) return { url: qa + 'online-apply-intl/stub-refresh.mjs', shortCircuit: true };
  for (const n of ['tgauth', 'classlive']) if (spec.endsWith('/lib/' + n + '.mjs')) return { url: qa + `staff-dashboards/stub-${n}.mjs`, shortCircuit: true };
  return next(spec, ctx);
}
export const load = loadJson;
