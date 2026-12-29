// The course a file belongs to, from its name: no other imports, because scripts/materials-manifest.mjs uses it too.
/** 'ifge-b2-3-1-worksheet' → 'ifge-b2'; 'ge-b1-1b-key' → 'ge-b1'; 'ge-b1-u1-booklet' → 'ge-b1'. The course's lesson book is 'b-' + course. */
export const courseOf = id => String(id).replace(/-(booklet-key|booklet|worksheet|key)$/, '').replace(/-(\d+-\d+|\d+[a-z]|u\d+)$/, '');
