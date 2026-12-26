const blobs = new URL('./blobs.mjs', import.meta.url).href;
export async function resolve(s, c, next) { return s === '@netlify/blobs' ? { url: blobs, shortCircuit: true } : next(s, c); }
