// How many lessons a group's package has: one rule for the payment dates, alerts, group moves and the assistant.
// 8 lessons; Starters 12. IELTS (director, 27 Dec 2026): 8 lessons of 90 minutes, no longer 12. The change is for new
// packages only: an IELTS package that started before IELTS_FROM keeps the size it was counted with (12, or the size
// saved on the group), so past counts and amounts do not move. Saving pkg: 8 on the group switches a running package too.
export const IELTS_FROM = '2027-01-01';

/** Size of the package that starts on `start` (YYYY-MM-DD): g = group id, gr = the IF Admin group. */
export function pkgSize(g, gr, start) {
  const own = +(gr || {}).pkg || 0;
  if (g === 'ielts') return start && start < IELTS_FROM ? own || 12 : own && own !== 12 ? own : 8;   // a saved 12 is the old rule
  return own || (g === 'st' ? 12 : 8);
}
/** Size of the group's packages from now on (after the one that is running). */
export const nextPkgSize = (g, gr) => pkgSize(g, gr, IELTS_FROM);
