/* The word cards of the Game Room (Alias, Taboo), read from its page, so that the class adventures always use the same words.  words() → { decks, topics } */
import { readFileSync } from 'node:fs';
const page = () => readFileSync(new URL('../../a/if-english/gameroom/index.html', import.meta.url), 'utf8');
/* the text of the object that starts at i */
function object(s, i) { let n = 0, q = ''; for (let k = i; k < s.length; k++) { const c = s[k]; if (q) { if (c === '\\') k++; else if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '{') n++; else if (c === '}' && !--n) return s.slice(i, k + 1); } throw new Error('no end'); }
export function words() {
  const s = page(), at = k => { const i = s.indexOf(`const ${k}={`); if (i < 0) throw new Error('no ' + k); return object(s, i + 7 + k.length); }, decks = JSON.parse(at('DECKS')), topics = {}; for (const m of at('TOPIC').matchAll(/(\w+):'([^']+)'/g)) topics[m[1]] = m[2];
  return { decks: Object.fromEntries(Object.entries(decks).map(([k, L]) => [k, L.map(x => [x.w, x.lv, x.t])])), topics };
}
