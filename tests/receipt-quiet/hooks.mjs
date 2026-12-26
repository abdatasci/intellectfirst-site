// Test-only module hooks: @netlify/blobs and lib/bot-core.mjs are replaced by in-memory fakes, so nothing real is read, written or sent.
const here = new URL('./', import.meta.url).href;
export async function resolve(spec, ctx, next) {
  if (spec === '@netlify/blobs') return { url: here + 'fake-blobs.mjs', shortCircuit: true };
  const r = await next(spec, ctx);
  if (r.url.endsWith('/netlify/lib/bot-core.mjs')) return { url: here + 'fake-bot-core.mjs', shortCircuit: true };
  return r;
}
