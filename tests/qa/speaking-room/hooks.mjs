// As tests/qa/staff-dashboards/hooks.mjs, but with the REAL lib/classlive.mjs, so the test reads the real room pass.
import * as base from '../staff-dashboards/hooks.mjs';
export const resolve = (spec, ctx, next) => spec.endsWith('/lib/classlive.mjs') ? next(spec, ctx) : base.resolve(spec, ctx, next);
export const load = base.load;
