/* IF World · progress on this device only (localStorage). Nothing is sent anywhere and no name is asked for. */
const KEY = 'ifworld.v1', DAY = 864e5, GAP = [0, 1, 3, 7, 16, 35];   // days until a phrase is due again
export const PAINTS = [
  { id: 'azure', name: 'Azure', color: '#0b5fd0', at: 0 }, { id: 'navy', name: 'Academy navy', color: '#0f2342', at: 0 }, { id: 'sunset', name: 'Sunset coral', color: '#e2502b', at: 150 },
  { id: 'steppe', name: 'Steppe green', color: '#2c6b45', at: 350 }, { id: 'pearl', name: 'Pearl white', color: '#e9eae6', at: 600 }, { id: 'gold', name: 'IF gold', color: '#c8973f', at: 900 }
];
export const DEFAULTS = { quality: 'auto', reduced: false, voice: 1, sfx: 0.7, captions: 'after', speed: 1, view: '3d' };
const blank = () => ({ v: 1, xp: 0, paint: 'azure', done: {}, recall: {}, last: {}, settings: { ...DEFAULTS } });
export function load(store) {
  try { const s = JSON.parse(store.getItem(KEY)); if (s && s.v === 1) { const b = blank(); return { ...b, ...s, settings: { ...b.settings, ...s.settings } }; } } catch (e) {}
  return blank();
}
export function save(store, s) { try { store.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
export const unlocked = s => PAINTS.filter(p => s.xp >= p.at).map(p => p.id);
export function record(s, r, now) {
  const before = unlocked(s); s.xp += r.xp;
  const d = s.done[r.mission] = s.done[r.mission] || { plays: 0, best: 0 }; d.plays++; d.best = Math.max(d.best, Math.round(100 * r.first / r.steps)); d.level = r.level;
  s.last[r.mission] = r.variant;
  for (const l of r.log) { const k = r.mission + '|' + l.focus, c = s.recall[k] || { box: 0 }; c.box = l.first ? Math.min(5, c.box + 1) : 0; c.due = now + GAP[c.box] * DAY; s.recall[k] = c; }
  return PAINTS.filter(p => !before.includes(p.id) && s.xp >= p.at);
}
/* Which version of a mission next? The one with most phrases that are new, weak or due; never the same one twice running if there is a choice. */
export function pickVariant(s, mission, focusOf, now) {
  let best = null;
  mission.variants.forEach((v, i) => {
    let score = v.id === s.last[mission.id] ? -4 : 0;
    for (const f of focusOf(v.id)) { const c = s.recall[mission.id + '|' + f]; if (!c) score += 0.5; else if (c.box === 0) score += 2; else if (c.due <= now) score += 1.5; }
    score -= i * 0.01; if (!best || score > best.score) best = { id: v.id, score };
  });
  return best.id;
}
export const dueCount = (s, id, now) => Object.keys(s.recall).filter(k => k.startsWith(id + '|') && s.recall[k].due <= now).length;
