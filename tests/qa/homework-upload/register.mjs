// Same stubs as the staff dashboards, but with the real @netlify/blobs client (it talks to a local blobs server in run.mjs).
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`
  import * as H from '${new URL('../staff-dashboards/hooks.mjs', import.meta.url).href}';
  export const load = H.load;
  export const resolve = (spec, ctx, next) => spec === '@netlify/blobs' ? next(spec, ctx) : H.resolve(spec, ctx, next);`));
