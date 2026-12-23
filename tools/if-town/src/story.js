/* Kids Quest · Sunny Harbour: the people, the five missions and the festival. English is how the player gets things done:
   they listen for a colour, a number or a place, choose what to say, spend coins and give Bolt his instructions.
   Lines marked [voice, words] have a saved recording; the rest are shown as words only. */
import { PLACES, TREES, SOLIDS, FIELD } from './map.js';
import { COL } from './scene.js';
const PI = Math.PI, pick = (a, n) => { a = a.slice(); const o = []; while (o.length < n && a.length) o.push(a.splice(Math.random() * a.length | 0, 1)[0]); return o; }, one = a => a[Math.random() * a.length | 0];
const K = (child, o) => ({ toon: 1, ...(child ? { child: 1, scale: .78 } : {}), ...o });
export const HEROES = {
  maya: K(1, { name: 'Maya', scale: .8, top: '#ffc31f', legs: '#2d5f9e', shorts: 1, skin: '#b87a4e', hair: '#2a1710', hairStyle: 'pony', shoes: '#e2432f', pack: '#e2432f' }),
  leo: K(1, { name: 'Leo', scale: .8, top: '#29a0d8', legs: '#3b4660', shorts: 1, skin: '#e2a97e', hair: '#7a4a22', hairStyle: 'curly', shoes: '#ff8a2a', pack: '#ff8a2a' })
};
export const PEOPLE = {
  milo: K(0, { name: 'Milo', top: '#2f9a68', legs: '#33415c', hat: 'cap', hatColor: '#e2432f', skin: '#e0a880', hair: '#8a5a2a', at: [9.6, 21, 2.7] }),
  sofia: K(1, { name: 'Sofia', top: '#ff7fb0', dress: '#ff7fb0', legs: '#f3ede2', skin: '#e6b28c', hair: '#6b3a1c', hairStyle: 'long', at: [27, 14.5, -2.4] }),
  olivia: K(0, { name: 'Olivia', top: '#f4f0e6', apron: '#e0566b', legs: '#3b3f57', skin: '#dca37c', hair: '#c1742d', hairStyle: 'bun', at: [4.6, -14.5, -.3] }),
  aisha: K(1, { name: 'Aisha', top: '#ff8a2a', legs: '#5b3f8c', skin: '#8a5636', hair: '#1d100b', hairStyle: 'curly', at: [-17, 11, -.9] }),
  bolt: { name: 'Bolt', bot: 1, at: [18.6, -1.2, -.5] },
  daniel: K(0, { name: 'Daniel', top: '#ffffff', apron: '#8c3b4a', legs: '#26262e', skin: '#cf9468', hair: '#1c1310', at: [-10.6, -17.2, .2] }),
  noah: K(0, { name: 'Noah', top: '#5fae3a', apron: '#a8744a', legs: '#4a4a3a', skin: '#7a4a2e', hair: '#17100c', at: [-30.6, 5.4, 1.4] }),
  alex: K(0, { name: 'Alex', top: '#2d5f9e', legs: '#22304a', hat: 'cap', hatColor: '#22304a', skin: '#e3b08c', hair: '#40281a', at: [39.6, -4.8, -1.9] }),
  emma: K(0, { name: 'Emma', top: '#8a5fd0', legs: '#38304f', skin: '#eab896', hair: '#e0b45a', hairStyle: 'long', at: [-4.4, 4.6, .5] }),
  lily: K(0, { name: 'Lily', top: '#2d6fb0', legs: '#4a3b2f', skin: '#d79f78', hair: '#8f8f95', hairStyle: 'bun', at: [-27, -18, .1] })
};
export const REWARD = { boxes: ['cap', 'Blue cap'], wind: ['scarf', 'Yellow scarf'], post: ['pack', 'Courier backpack'], picnic: ['shirt', 'Picnic T-shirt'], bolt: ['robot', 'Robot T-shirt'], party: ['gold', 'Golden cap'] };
export const wear = (look, w) => { const L = { ...look }; if (w.cap) { L.hat = 'cap'; L.hatColor = '#1f6fe0'; } if (w.gold) { L.hat = 'cap'; L.hatColor = '#ffb21a'; } if (w.scarf) L.scarf = '#ffd23f'; if (w.pack) L.pack = '#22a354'; if (w.shirt) L.top = '#ff5d6c'; if (w.robot) L.top = '#29b6d8'; return L; };

const milo = t => ['milo', t], nar = t => ['narrator', t];
const spots = [[-23, 11.5], [-9, 13], [12, 11], [21, 19.4], [32, 3], [30, -7], [13, -6], [-14, -9.5], [-25, -11], [-38, 12], [-15, 24.5], [2, 25], [38, 24.6], [13, 31], [-6, -12.5], [42, 1], [-36, 19.8], [13, 37]];

export const MISSIONS = [
  { id: 'boxes', name: 'Boxes in the wind', from: 'milo', blurb: 'Listen for the colour and the number. Then find the right boxes and bags.', async run(g) {
    await g.talk('milo', "Hi! I'm Milo and I work at the airport. The wind took our boxes and bags all over town! Listen carefully, and please help me find them.", milo("Hi! I'm Milo and I work at the airport. The wind took our boxes and bags all over town! Listen carefully, and please help me find them."));
    const c = one(['red', 'blue', 'yellow']), wrong = { red: ['blue', 'yellow'], blue: ['red', 'yellow'], yellow: ['blue', 'red'] }[c];
    const L = [[13, 29.5], [-13, 25], [5, 13.2]], box = pick([c, ...wrong], 3).map((k, i) => g.item('box', k, ...L[i]));
    await g.show([5, 9, 38], [2, 0, 20], 1.6); const t = `Look! Three boxes. Get the ${c} box.`; g.goal('milo', t, milo(t), { need: 1, icon: ['box', c] });
    await g.collect(box, b => b.color === c, 1, { carry: 1, no: b => [`That box is ${b.color}. We need the ${c} box.`, milo(`That box is ${b.color}. We need the ${c} box.`)] });
    g.goal('milo', 'Take the box back to Milo.', null, { go: g.npc('milo') }); await g.reach(g.npc('milo'), 2.4); g.handOver('milo'); await g.talk('milo', `Yes! The ${c} box. Thank you!`, milo(`Yes! The ${c} box. Thank you!`), 'cheer');
    box.forEach(b => g.drop(b));
    const [n, k, d] = one([[2, 'yellow', 'green'], [3, 'green', 'red'], [3, 'red', 'blue']]), w = n === 2 ? 'two' : 'three', S = pick(spots, n + 3), bags = S.map((p, i) => g.item('bag', i < n ? k : i < n + 2 ? d : d, ...p, { hop: i < n ? 1 : 0 }));
    const t2 = `Find ${w} ${k} bags.`; await g.talk('milo', t2, milo(t2)); g.goal('milo', t2, milo(t2), { need: n, icon: ['bag', k] });
    await g.collect(bags, b => b.color === k, n, { no: () => [`Not that one. That bag is ${d}. Find the ${k} bags.`, milo(`Not that one. That bag is ${d}. Find the ${k} bags.`)] });
    const t3 = `Fantastic! ${w[0].toUpperCase() + w.slice(1)} ${k} bags!`; await g.radio('milo', t3, milo(t3)); const where = one(['bus', 'fountain']), P = PLACES[where]; g.move('milo', ...(where === 'bus' ? [39.4, -11.5, -1.2] : [1.6, 5.2, 0]));
    const t4 = `Bring everything to me, please. I'm waiting next to the ${where}. Stop there!`; g.goal('milo', t4, milo(t4), { icon: ['bag', k], hintAt: P }); g.voice(milo(t4)); await g.reach(g.npc('milo'), 2.6);
    await g.talk('milo', 'You did it! All the bags are here.', milo('You did it! All the bags are here.'), 'cheer'); if (where === 'bus') g.bus(); } },

  { id: 'wind', name: "Sofia's windy day", from: 'sofia', blurb: 'Ask, listen and look: next to, in the tree, in the box.', async run(g) {
    await g.choose('sofia', 'Sofia looks sad. What do you say?', [['What’s the matter? What’s wrong?', 1, nar("What's the matter? What's wrong?")], ['Great! Goodbye!', 0], ['How old is your cat?', 0]], { good: null, bad: 'Er… I’m not OK.' });
    await g.talk('sofia', 'The wind took my scarf!', nar('The wind took my scarf!'));
    const T = TREES.filter(t => t[0] > 10 && t[1] > -8 && t[1] < 21), tr = one([[14.5, 14.5], [40, 3], [41, 13], [19, 20]]), near = (x, z) => [x + 1.5, z + .9];
    const S = [g.item('scarf', 'blue', ...near(...tr), { ok: 1 }), g.item('scarf', 'blue', 22.5, -1.4), g.item('scarf', 'red', ...near(...(tr[0] === 40 ? [14.5, 14.5] : [40, 3]))), g.item('scarf', 'yellow', 34.2, 17.2), g.item('scarf', 'blue', 8, 22.6)];
    const t = 'The blue one next to the tree.'; await g.talk('sofia', t, nar(t)); g.goal('sofia', t, nar(t), { need: 1, icon: ['scarf', 'blue'] });
    await g.collect(S, b => b.ok, 1, { no: b => [b.color === 'blue' ? 'This one is blue, but it isn’t next to a tree.' : `This one is ${b.color}. Her scarf is blue.`, null] }); S.forEach(b => g.drop(b));
    const B = [], tt = [[14.5, 14.5], [40, 3], [41, 13], [38, 20], [19, 20]], good = one(tt); for (const i of [0, 1]) B.push(g.item('balloon', ['red', 'yellow'][i], good[0] + (i ? .75 : -.75), good[1] + .5, { y: 2.3 + i * .3, float: 1 }));
    const t2 = 'There are two balloons in the tree.'; await g.talk('sofia', t2, nar(t2)); g.goal('sofia', t2, nar(t2), { need: 2, icon: ['balloon', 'red'], tip: 'Find the tree. Shake it, then jump and catch!' });
    await g.shake(tt, good, B); g.goal('sofia', 'Catch the two balloons! Jump!', null, { need: 2, icon: ['balloon', 'red'] }); await g.collect(B, () => 1, 2, { high: 1 });
    const D = pick([[25.8, 17.6], [28, 17.6], [30.2, 17.6]], 3), bx = [g.item('box', 'orange', ...D[0], { ok: 1 }), g.item('bush', null, ...D[1]), g.item('bag', 'blue', ...D[2])];
    const t3 = 'The teddy is in the box.'; await g.talk('sofia', t3, nar(t3)); g.goal('sofia', t3, nar(t3), { need: 1, icon: ['box', 'orange'] }); await g.collect(bx, b => b.ok, 1, { act: 'Look here', no: b => [b.kind === 'bag' ? 'No teddy in the bag!' : 'No teddy in the bush!', null] }); bx.forEach(b => g.drop(b));
    g.goal('sofia', 'Give everything to Sofia.', null, { go: g.npc('sofia') }); await g.reach(g.npc('sofia'), 2.4); await g.talk('sofia', 'Thank you very much!', ['kf', 'Thank you very much!'], 'cheer'); } },

  { id: 'post', name: 'Mystery parcels', from: 'olivia', blurb: 'There is no address! Read the clue, think, and take each parcel to the right place.', async run(g) {
    await g.talk('olivia', 'Can you help me, please?', nar('Can you help me, please?'));
    await g.choose('olivia', 'What do you say?', [['Yes, what do you need?', 1, nar('Yes, what do you need?')], ['No, it’s Tuesday.', 0], ['Yes, I am a parcel.', 0]], { bad: 'Hmm? Sorry, I don’t understand.' });
    await g.talk('olivia', 'The wind blew the addresses off my parcels! But there is a clue on each one.', null);
    const P = pick([['cafe', 'You drink and eat cake here', 'daniel', 'red'], ['market', 'You buy fruit and vegetables outside here', 'noah', 'green'], ['bus', 'Where buses start and stop', 'alex', 'blue'], ['fountain', 'An open place in the middle of a town', 'emma', 'yellow']], 3);
    const all = { cafe: 'daniel', market: 'noah', bus: 'alex', fountain: 'emma', library: 'lily' };
    for (const [i, [where, clue, who, col]] of P.entries()) {
      g.carry('parcel', col); g.goal('olivia', clue + '.', nar(clue), { step: [i + 1, 3], icon: ['parcel', col], label: 'Clue', tip: 'Open the map if you need it.' }); g.voice(nar(clue));
      await g.deliver(all, who, async n => { await g.talk(n, 'This isn’t for me. Read the clue again.', null, 'no'); g.voice(nar(clue)); }, PLACES[where]); g.handOver(who);
      await g.talk(who, { daniel: 'A new cake plate for the café! Thank you!', noah: 'New bags for my fruit and vegetables! Thank you!', alex: 'My new bus map! Now I can drive. Thank you!', emma: 'My paints! I am painting the fountain. Thank you!' }[who], who === 'emma' ? null : ['km', 'Thank you!'], 'cheer'); if (who === 'alex') g.bus(); }
    g.goal('olivia', 'Go back to Olivia.', null, { go: g.npc('olivia') }); await g.reach(g.npc('olivia'), 2.6); await g.talk('olivia', 'Everybody has their parcel. You are a brilliant postman!', null, 'cheer'); } },

  { id: 'picnic', name: "Aisha's picnic", from: 'aisha', blurb: 'You have 10 coins. Solve the clues, compare the prices and buy the food.', async run(g) {
    await g.talk('aisha', 'I’m making a picnic for my friends, but I can’t remember the words! Here are 10 coins.', null); g.coins(10);
    const F = { pineapple: 'This yellow fruit is sweet. It has a green top.', pancakes: 'Flat round food you eat with honey', salad: 'Cold vegetables like lettuce and tomatoes', noodles: 'Long thin food from China', bottle: 'Water or juice comes in it', vegetables: 'Carrots, peas and potatoes' };
    const want = pick(Object.keys(F), 3), rest = [...Object.keys(F).filter(k => !want.includes(k)), 'cake', 'icecream'], cheap = Object.fromEntries(want.map((w, i) => [w, [3, 4, 3][i]])), Z = [-6.1, -3.1, .4, 3.5, 7, 10.1];
    // each wanted food is on two stalls, at two prices: paying the high price every time costs too much
    const stock = pick([...want.map(w => [w, cheap[w]]), ...want.map(w => [w, cheap[w] + 2]), ], 6), up = pick(rest, 3).map((k, i) => [k, 2 + i]);
    const goods = [...stock.map(([k, c], i) => g.food(k, c, -32.95, Z[i])), ...up.map(([k, c], i) => g.food(k, c, -32.95, Z[i * 2] + 1.45))];
    for (const [i, w] of want.entries()) { const t = F[w] + (/\.$/.test(F[w]) ? '' : '.'); g.goal('aisha', t, nar(F[w]), { step: [i + 1, 3], label: 'Shopping list', coins: 1, tip: 'Two stalls can have the same food. Look at the prices!' }); if (!i) await g.talk('aisha', t, nar(F[w])); else g.voice(nar(F[w])); await g.buy(goods, w, want.slice(i + 1).reduce((s, k) => s + cheap[k], 0)); }
    goods.forEach(b => g.drop(b)); const rug = g.item('rug', null, -17, 13.6, { deco: 1 }); g.goal('aisha', 'Take the food to Aisha.', null, { go: g.npc('aisha') }); await g.reach(g.npc('aisha'), 2.6); want.forEach((w, i) => g.food(w, 0, -18.3 + i * 1.1, 13.4, .1)); g.pop(-17, 1, 13.4);
    await g.choose('aisha', 'Aisha: “Are you hungry?”', [['Yes, please. I’m hungry.', 1, nar("Yes, please. I'm hungry.")], ['I am a pancake.', 0], ['No. Where’s the station?', 0]], { bad: 'Ha ha! Try again.' }); await g.talk('aisha', 'Then sit down with us. This is the best picnic!', null, 'cheer'); } },

  { id: 'bolt', name: 'Bolt needs a plan', from: 'bolt', blurb: 'Bolt can only follow instructions. Plan his way to the kite.', async run(g) {
    await g.talk('bolt', 'Beep beep! The wind took a kite, and I can get it. But I need instructions. You tell me, I go!', null);
    const LV = [{ bot: [0, 3, 0], goal: [3, 1], wall: [[1, 3], [2, 2]] }, { bot: [0, 3, 1], goal: [4, 1], wall: [[2, 3], [2, 2], [0, 1], [3, 0]] }, { bot: [4, 0, 2], goal: [0, 0], star: [2, 2], wall: [[4, 3], [2, 1], [1, 0], [1, 3], [3, 1]] }];
    for (const [i, l] of LV.entries()) { g.goal('bolt', ['Take me to the kite.', 'Go round the trees and get the kite.', 'Get the star first. Then get the kite.'][i], null, { step: [i + 1, 3] }); await g.program(l); }
    await g.talk('bolt', 'Beep! We have all the kites. You give very good instructions!', null, 'cheer'); } },

  { id: 'party', name: 'The harbour festival', from: 'emma', lock: 5, blurb: 'Finish the five missions. Then the whole town meets at the fountain.', async run(g) {
    await g.talk('emma', 'The wind has stopped, and everybody has their things again. Thank you! Tonight is our festival. Can you invite three friends?', null);
    const who = pick(['milo', 'olivia', 'daniel', 'noah', 'alex', 'lily'], 3); for (const [i, w] of who.entries()) { const D = { milo: 'He has a red cap and works with boxes and bags.', olivia: 'She has orange hair and sends parcels.', daniel: 'He brings you cake and tea.', noah: 'He sells fruit and vegetables.', alex: 'He drives the bus.', lily: 'She works in a place with lots of books.' };
      g.goal('emma', 'Invite this person: ' + D[w], null, { step: [i + 1, 3] }); await g.deliver({ milo: 'milo', olivia: 'olivia', daniel: 'daniel', noah: 'noah', alex: 'alex', lily: 'lily' }, w, async n => { await g.talk(n, 'Hello! Who are you looking for?', null, 'no'); }, null);
      await g.choose(w, 'Invite ' + PEOPLE[w].name + '.', pick([['Would you like to come to the festival?', 1], ['You like the festival yesterday?', 0], ['Go to the festival now!', 0]], 3), { bad: 'Sorry? Can you ask me again?' }); await g.talk(w, 'I’d love to! See you at the fountain.', null, 'cheer'); }
    await g.party(); } }
];
export { COL, PLACES, SOLIDS, FIELD, PI };
