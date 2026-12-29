// One General English course per level (draft, 29 Dec 2026). The earlier video lessons (books b-ifge-*, decks ifge-*) are the
// Activity Lab of the course of their level (books b-ge-*). They keep their own ids for ever, so nothing saved is renamed or moved.
// One switch for everything: "on" in lessons/ge-one.json. false = the library, the IF App and this server work as before the change.
import ONE from '../../lessons/ge-one.json';
export const LAB = { 'b-ifge-a1': 'b-ge-a1', 'b-ifge-a2': 'b-ge-a2', 'b-ifge-b1': 'b-ge-b1', 'b-ifge-b1p': 'b-ge-b1p', 'b-ifge-b2': 'b-ge-b2', 'b-ifge-c1': 'b-ge-c1' };
export const labBook = deck => { const m = /^ifge-(a1|a2|b1p|b1|b2|c1)-\d+-\d+$/.exec(String(deck || '')); return m ? 'b-ifge-' + m[1] : ''; };
/** true: the class studies the course and this lesson is only an extra from its Lab. The lesson then gets its own ✓, but it is not the
    class's last lesson, so "next lesson" stays in the course. false: the class still has the earlier book itself (or neither),
    or the switch is off. */
export function isLab(own, deck) { const b = labBook(deck); return ONE.on === true && !!b && !own.includes(b) && own.includes(LAB[b]); }
