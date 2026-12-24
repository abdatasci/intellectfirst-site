// Module stubs so netlify/functions/school-api.mjs runs locally: in-memory Blobs, a made-up signed-in user, no Telegram or
// network. Only fictional records are used (see roles.test.mjs).
const here = new URL('./', import.meta.url).href, intl = new URL('../online-apply-intl/', import.meta.url).href;
const map = { '@netlify/blobs': intl + 'stub-blobs.mjs', '@netlify/identity': here + 'stub-ident.mjs' };
export async function resolve(spec, ctx, next) {
  if (map[spec]) return { url: map[spec], shortCircuit: true };
  if (spec.endsWith('/lib/refresh.mjs')) return { url: intl + 'stub-refresh.mjs', shortCircuit: true };
  for (const n of ['tgauth', 'classlive']) if (spec.endsWith('/lib/' + n + '.mjs')) return { url: here + 'stub-' + n + '.mjs', shortCircuit: true };
  return next(spec, ctx);
}
export async function load(url, ctx, next) {
  if (url.endsWith('.json') && url.startsWith('file:')) {   // Netlify's bundler allows plain JSON imports; Node needs this
    const { readFile } = await import('node:fs/promises');
    return { format: 'module', source: 'export default ' + await readFile(new URL(url), 'utf8') + ';', shortCircuit: true };
  }
  return next(url, ctx);
}
