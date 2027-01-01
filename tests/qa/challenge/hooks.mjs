const blobs = new URL('./blobs.mjs', import.meta.url).href;
export async function resolve(s, c, next) { return s === '@netlify/blobs' ? { url: blobs, shortCircuit: true } : next(s, c); }
export async function load(url, c, next) { if (url.endsWith('.json') && url.startsWith('file:')) { const { readFile } = await import('node:fs/promises'); return { format: 'module', source: 'export default ' + await readFile(new URL(url), 'utf8') + ';', shortCircuit: true }; } return next(url, c); }
