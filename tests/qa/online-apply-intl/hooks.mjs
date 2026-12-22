// Module stubs so netlify/functions/online-api.mjs runs locally with in-memory Blobs and no Netlify sign-in.
const here = new URL('./', import.meta.url).href;
const map = { '@netlify/blobs': 'blobs', '@netlify/identity': 'ident' };
export async function resolve(spec, ctx, next) {
  if (map[spec]) return { url: here + 'stub-' + map[spec] + '.mjs', shortCircuit: true };
  for (const n of ['refresh', 'tgauth', 'bot-core', 'classlive', 'codes']) if (spec.endsWith('/lib/' + n + '.mjs')) return { url: here + 'stub-' + n + '.mjs', shortCircuit: true };
  return next(spec, ctx);
}
