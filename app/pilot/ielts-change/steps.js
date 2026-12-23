/* The lesson, one task per screen. The words, meanings and examples come from the live course file (W('increase') …);
   only the practice around them is new. s: 1 = counts for the score (first try only, as in the app). w = the word it tests.
   Every figure here is taken from charts.js; tests/qa/ielts-change-pilot checks them. */
window.PILOT_STEPS = [
  { id: 'd-increase', k: 'word', part: 'Discover', word: 'increase', chart: 'increase' },
  { id: 'd-stress', k: 'stress', part: 'Discover', title: 'One spelling, two sounds', lead: 'The strong part moves. The noun is strong at the start. The verb is strong at the end.' },
  { id: 'q-stress', k: 'mc', s: 1, w: 'increase', part: 'Discover', title: 'Which part is strong here?', quote: 'There was an <b>increase</b> in sales.',
    o: ['<b class="up">IN</b>crease <i>/ˈɪŋ.kriːs/</i>', 'in<b class="up">CREASE</b> <i>/ɪnˈkriːs/</i>'], ol: ['IN-crease, strong at the start', 'in-CREASE, strong at the end'], a: 0, why: '“An increase” is a noun, so the first part is strong.' },
  { id: 'say', k: 'say', part: 'Discover', title: 'Say it, if you like', lead: 'Say both. Make the raised part longer and louder.' },
  { id: 'd-decline', k: 'word', part: 'Discover', word: 'decline', chart: 'decline', note: 'You can also say <b>decrease</b>. Its noun and verb change in the same way as “increase”.' },
  { id: 'd-fluctuate', k: 'word', part: 'Discover', word: 'fluctuate', chart: 'fluctuate' },
  { id: 'd-stable', k: 'word', part: 'Discover', word: 'remain stable', chart: 'stable' },
  { id: 'd-peak', k: 'word', part: 'Discover', word: 'peak', chart: 'peak' },

  { id: 'q-fluctuate', k: 'mc', s: 1, w: 'fluctuate', part: 'Read the chart', title: 'Listen. Which chart matches?', say: 'fluctuate', charts: ['increase', 'fluctuate', 'stable', 'decline'], a: 1, why: 'The line goes up and down many times.' },
  { id: 'q-stable', k: 'mc', s: 1, w: 'remain stable', part: 'Read the chart', title: 'What happened to unemployment?', chart: 'stable', o: ['It peaked.', 'It remained stable.', 'It increased.'], a: 1, why: 'It stayed at 5% for the whole period.' },
  { id: 'd-speed', k: 'compare', part: 'Read the chart', title: 'How fast was the change?', items: [['sharply', 'sharply'], ['gradually', 'gradually']] },
  { id: 'q-speed', k: 'mc', s: 1, w: 'gradually', part: 'Read the chart', title: 'Complete the sentence.', chart: 'gradually', quote: 'The population grew <span class="gap">?</span>.', o: ['sharply', 'gradually'], a: 1, why: 'A small change every year: slow, over a long time.' },

  { id: 'd-prep', k: 'prep', part: 'Be exact', title: 'From, to and by', tabs: [
    ['from', 'the start', 'Sales increased <b>from</b> 20 million to 35 million.'], ['to', 'the end', 'Sales increased <b>to</b> 35 million.'], ['by', 'the difference: 35 − 20 = 15', 'Sales increased <b>by</b> 15 million.']] },
  { id: 'q-fromto', k: 'slots', s: 1, w: 'increase', part: 'Be exact', title: 'Complete the sentence.', chart: 'increase', parts: ['Sales increased ', 0, ' 20 million ', 1, ' 35 million.'], bank: ['by', 'to', 'from'], a: ['from', 'to'], why: 'From the start (20) to the end (35).' },
  { id: 'q-by', k: 'slots', s: 1, w: 'increase', part: 'Be exact', title: 'Now the difference.', chart: 'diff', parts: ['Sales increased ', 0, ' 15 million.'], bank: ['to', 'by', 'from'], a: ['by'], why: 'By gives the difference: 35 − 20 = 15.' },
  { id: 'q-order', k: 'order', s: 1, w: 'sharply', part: 'Be exact', title: 'Put the words in order.', bank: ['sales', 'was', 'sharp', 'There', 'in', 'a', 'increase'], a: 'There was a sharp increase in sales.', why: 'Adjective + noun: a sharp increase. Verb + adverb: increased sharply.' },
  { id: 'q-repair', k: 'repair', s: 1, w: 'increase', part: 'Be exact', title: 'Tap the wrong word.', chart: 'increase', words: ['Sales', 'increased', 'by', '35', 'million', 'in', '2024.'], bad: 2, fix: ['to', 'from', 'at'], a: 'to', why: '35 million is the end point, so we need “to”. The difference is only 15 million.' },

  { id: 'd-overall', k: 'word', part: 'Write', word: 'overall', chart: 'overall', note: 'There are small falls, but the whole picture is a rise. Your overview starts here.' },
  { id: 'write', k: 'write', part: 'Write', title: 'Describe this chart.', lead: 'Write one or two sentences.', chart: 'decline',
    checks: [['An overview (Overall, …)', /\boverall\b|\bin general\b/i], ['A word for the change', /\b(declin|decreas|fell|fall|drop|reduc|went down)\w*/i], ['The start: 34 million', /\b34\b/], ['The end: 12 million, or the difference: 22', /\b(12|22)\b/]],
    model: 'Overall, car use declined over the period. The number of trips fell gradually from 34 million in 2019 to 12 million in 2024.' },

  { id: 'r-peak', k: 'type', s: 1, w: 'peak', part: 'Remember', title: 'Type the word.', clue: 'to reach the highest point', a: ['peak'] },
  { id: 'r-decline', k: 'type', s: 1, w: 'decline', part: 'Remember', title: 'Type the word.', clue: 'to go down; a fall', hint: 'It begins with d.', a: ['decline', 'decrease', 'drop'] },
  { id: 'r-overall', k: 'type', s: 1, w: 'overall', part: 'Remember', title: 'Type the word.', clue: 'in general; looking at the whole picture', a: ['overall'] }
];
