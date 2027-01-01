// New speaking packages are 20 minutes, with a director-verified native or foreign teacher.
// Legacy minutes remain spendable as originally sold. Do not mix the two balances.
export const SPEAK_POLICY = 2;
export const SPEAK_MINUTES = 20;
export const speakingBalances = plan => {
  const total = Math.max(0, Number(plan?.credits) || 0);
  const premium = Math.min(total, Math.max(0, Number(plan?.premiumCredits) || 0));
  return { total, premium, legacy: total - premium };
};
export const speakingOptions = (plan, eligible) => {
  const { premium, legacy } = speakingBalances(plan);
  return [...(eligible && premium >= 20 ? [20] : []), ...(legacy >= 30 ? [30] : []), ...(legacy >= 15 ? [15] : [])];
};
export function grantSpeaking(plan, application) {
  const b = speakingBalances(plan);
  const count = application.kind === 'speak' ? Math.max(0, +application.sessions || 0) : 0;
  const modern = application.speakingPolicy === SPEAK_POLICY;
  return { credits: b.total + count * (modern ? 20 : 30), premiumCredits: b.premium + (modern ? count * 20 : 0) };
}
export function debitSpeaking(plan, minutes, eligible) {
  if (!speakingOptions(plan, eligible).includes(minutes)) return null;
  const b = speakingBalances(plan);
  return { credits: b.total - minutes, premiumCredits: b.premium - (minutes === 20 ? 20 : 0) };
}
export function refundSpeaking(plan, session) {
  const b = speakingBalances(plan), mins = +session.mins || 0;
  return { credits: b.total + mins, premiumCredits: b.premium + (session.speakingPolicy === SPEAK_POLICY && mins === 20 ? mins : 0) };
}
