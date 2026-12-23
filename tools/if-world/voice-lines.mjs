/* IF World · the recording list. Prints every line the game can speak, once, with a stable ID, the character, the levels
   and versions that use it, its length, and a hash of the words: when the script changes, the hash changes and only that
   line needs a new recording. It records nothing and calls no service.
   Run: node voice-lines.mjs [folder]  → voice-lines.json and voice-lines.csv */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { cap, Run, spoken } from './src/mission.js';

const pack = JSON.parse(readFileSync(new URL('./content/missions.json', import.meta.url), 'utf8')), lines = new Map();
function add(mission, part, who, text, level, variant, order) {
  text = cap(text); if (/\{\w+\}/.test(text)) throw new Error('Unfilled word in: ' + text);
  const hash = createHash('sha256').update(who + '|' + text).digest('hex').slice(0, 10), id = `game.if-world.${mission.id}.${part}.${who}.${hash}`;
  const l = lines.get(who + '|' + text) || { id, game: 'if-world', mission: mission.id, track: mission.track, part, who, lang: 'en-GB', text, chars: text.length, hash, levels: [], variants: [], first: false };
  if (!l.levels.includes(level)) l.levels.push(level);
  if (!l.variants.includes(variant)) l.variants.push(variant);
  if (order === 0) l.first = true;   // enough to play one full version of the mission
  lines.set(who + '|' + text, l);
}
for (const mission of pack.missions) mission.variants.forEach((va, n) => {
  for (const level of mission.levels) {
    spoken(new Run(mission, level, va.id), (part, who, text) => add(mission, part, who, text, level, va.id, n));
  }
});
const all = [...lines.values()], sum = a => a.reduce((n, l) => n + l.chars, 0), dir = process.argv[2] || '.';
mkdirSync(dir, { recursive: true });
writeFileSync(dir + '/voice-lines.json', JSON.stringify({ version: pack.version, characters: Object.fromEntries(Object.entries(pack.characters).map(([k, c]) => [k, { name: c.name, role: c.role, from: c.from, female: c.voice.female }])), lines: all }, null, 1));
const q = s => '"' + String(s).replace(/"/g, '""') + '"';
writeFileSync(dir + '/voice-lines.csv', '\ufeff' + [['ID', 'Mission', 'Part', 'Character', 'Levels', 'Versions', 'Needed first', 'Characters', 'Words to record'], ...all.map(l => [l.id, l.mission, l.part, l.who, l.levels.join(' '), l.variants.join(' '), l.first ? 'yes' : '', l.chars, l.text])].map(r => r.map(q).join(',')).join('\r\n'));
for (const m of pack.missions) { const a = all.filter(l => l.mission === m.id), f = a.filter(l => l.first); console.log(m.id.padEnd(22), a.length + ' lines', sum(a) + ' characters', '| first version:', f.length + ' lines', sum(f)); }
const who = {}; all.forEach(l => { who[l.who] = (who[l.who] || 0) + l.chars; }); console.log('total', all.length + ' lines', sum(all), 'first', sum(all.filter(l => l.first)), who);
