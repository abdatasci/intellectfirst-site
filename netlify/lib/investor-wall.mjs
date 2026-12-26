// The wall around investor accounts (profile.role === 'investor').
// An investor account opens one thing: the read-only summary at GET /api/school/investor. Every other signed-in route answers
// 403, whatever the page shows. school-api.mjs keeps the short list of what is open; every other function wraps its handler in
// wall() and passes the profile it has just read through keepOut(), so no second sign-in lookup is needed (a refresh token
// works only once per request, see refresh.mjs).
export const DIRECTOR_TID = 't-abdoulie';
export const isInvestor = p => p?.role === 'investor';
/** The founder & director's own account. The manager is an 'admin' too, but never the director. */
export const isDirector = p => p?.role === 'admin' && p.teacherId === DIRECTOR_TID;

class InvestorBlocked extends Error {}
/** Returns the profile, or stops the request when it belongs to an investor (wall() turns that into a 403). */
export function keepOut(profile) { if (isInvestor(profile)) throw new InvestorBlocked('investor'); return profile; }
export const wall = handler => async (...args) => {
  try { return await handler(...args); } catch (e) {
    if (e instanceof InvestorBlocked) return Response.json({ error: 'investor' }, { status: 403, headers: { 'Cache-Control': 'no-store' } });
    throw e;
  }
};
