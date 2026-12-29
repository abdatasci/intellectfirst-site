import { register } from 'node:module'; register(new URL('./hooks.mjs', import.meta.url));
if (process.env.REWARDS_RULES !== 'default') await import('./placeholder.mjs');   // rules.test.mjs runs with the real defaults
