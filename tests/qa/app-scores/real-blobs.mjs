// Like staff-dashboards/register.mjs, but with the real @netlify/blobs package. together.mjs gives it a storage in memory over fetch.
import { register } from 'node:module';
process.env.NODE_ENV = 'test';   // the package then waits 1 ms, not 5 s, before it asks again
register('data:text/javascript,' + encodeURIComponent(`import * as H from '${new URL('../staff-dashboards/hooks.mjs', import.meta.url).href}';
export const resolve = (s, c, n) => s === '@netlify/blobs' ? n(s, c) : H.resolve(s, c, n); export const load = H.load;`));
