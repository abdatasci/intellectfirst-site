const here = new URL('./', import.meta.url).href;
export async function resolve(spec, ctx, next) { return spec === '@anthropic-ai/sdk' ? { url: here + 'stub-ai.mjs', shortCircuit: true } : next(spec, ctx); }
