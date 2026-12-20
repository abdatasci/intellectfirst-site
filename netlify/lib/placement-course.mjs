// A placement suggestion is a learning preference only. It never grants access,
// changes class enrollment, alters official results, or touches lesson progress.
export const canAssignPlacement = (profile, entry, uid) => {
  if (!profile || !entry || !uid || entry.uid !== uid || !['child','teen','adult'].includes(entry.age)) return false;
  if (!['student', 'guest'].includes(profile.role) || !['outside','if','parent','private'].includes(profile.track)) return false;
  if (profile.studentId || profile.via === 'qr' || entry.studentId || entry.known || profile.placementAssigned || profile.study?.length) return false;
  if (!profile.placementPending && profile.level !== 'Not sure') return false;
  if (profile.track === 'parent' && (entry.age !== 'child' || !profile.child)) return false;
  const valid = n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 6;
  return valid(entry.overall) && ['grammar','vocabulary','reading','listening'].every(k => valid(entry.skills?.[k]));
};
export function placementCourse(entry) {
  const i = Math.floor(entry.overall);
  const level = ['A0','A1','A2','B1','B2','C1','C2'][i];
  let key, label;
  if (entry.exam === 'ielts') { key = 'ielts'; label = 'IELTS'; }
  else if (entry.age === 'child') {
    [key, label] = [['yl:starters','Young Learners Starters'],['yl:movers','Young Learners Movers'],['yl:flyers','Young Learners Flyers'],['ket','KET (A2 Key)'],['pet','PET (B1 Preliminary)'],['pet','PET (B1 Preliminary)'],['pet','PET (B1 Preliminary)']][i];
  } else {
    const ge = level === 'A0' ? 'A1' : level;
    key = 'ge:' + ge; label = 'General English ' + ge;
  }
  return { level, study: [key], goals: label };
}
