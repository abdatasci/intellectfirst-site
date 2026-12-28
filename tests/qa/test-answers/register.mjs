// The made-up storage and sign-in of ../investor-access, plus a made-up AI marker.
import { register } from 'node:module';
register(new URL('../investor-access/hooks.mjs', import.meta.url));
register(new URL('./hooks.mjs', import.meta.url));
