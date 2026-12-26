/* Friendly full matches do not unlock or overwrite the lesson ladder. */
export const makeClock = minutes => minutes > 0 ? {w: minutes * 60, b: minutes * 60} : null;
export function tickClock(clock, side, seconds) {
  if (!clock || !['w','b'].includes(side) || !(seconds > 0)) return false;
  clock[side] = Math.max(0, clock[side] - seconds);
  return clock[side] === 0;
}
export function recordMatch(records, opponent, minutes, result) {
  const key = opponent + ':' + minutes;
  const r = records[key] || {win: 0, lose: 0, draw: 0};
  if (!Object.prototype.hasOwnProperty.call(r, result)) return r;
  r[result] += 1; records[key] = r; return r;
}
export const clockText = seconds => { const n = Math.max(0, Math.ceil(seconds)); return Math.floor(n/60)+':'+String(n%60).padStart(2,'0'); };
