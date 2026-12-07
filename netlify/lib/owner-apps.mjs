// Apps that only the owner (the Founder & Director) sees on the IF Apps hub.
// The list is added to /api/school/me for the owner's own account and for nobody else, so the links never reach
// another staff member's, a teacher's, a student's or a signed-out visitor's browser: they are not in app/ifx.js or
// any other static file. The tile only links out; it changes nothing in the other app (its own sign-in decides access there).
// Owner = the same check as the director-only routes in school-api.mjs (pay, rates, investor view):
// an administrator account whose teacher record is the director's.
const DIRECTOR_ID = 't-abdoulie';
export const isOwner = p => !!p && p.role === 'admin' && p.teacherId === DIRECTOR_ID;
// The address is not in this (public) repository: it is the Netlify environment variable IF_AUDIOBOOKS_URL.
// Without the variable there is no tile.
const env = k => { try { return (globalThis.Netlify?.env?.get?.(k) || process.env[k] || '').trim(); } catch { return ''; } };
const OWNER_APPS = () => [
  { id: 'audiobooks', name: 'IF Audiobooks', d: 'Your audiobook library', icon: '/brand/if-shield-256.webp', url: env('IF_AUDIOBOOKS_URL') },
].filter(a => /^https:\/\/[\w.-]+(\/[^\s"'<>]*)?$/.test(a.url));
/** The owner's private tiles, or null for everyone else. */
export const ownerApps = p => { if (!isOwner(p)) return null; const l = OWNER_APPS(); return l.length ? l : null; };
