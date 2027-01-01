/* IFPic: the picture questions of the young learners games (Starters, Movers, Flyers), with one big card for all of them.
   Needs words.js before it, and pics.css. How to use it and the rules behind it: tools/yl-pictures/README.md

   IFPic.pick(banks, level, n, { canSay })   n questions, unseen words first (this device remembers), the kinds take turns;
                                             text: more sentences [{ t: 'gap', q, o, a }]
   IFPic.ask(q, { onDone: fn(first, tries) }) the big card; a wrong answer is named and can be tried again
   IFPic.say(text) / IFPic.canSay(text)       only recordings that already exist: it never asks for a new one

   A question: { t, label, ask, img, say, a, cards: [{ w, img }] }
   t: 'find' which picture is a field? · 'listen' hear the word, find the picture · 'clue' read a meaning, find the picture ·
      'name' one big picture, choose its word · 'word' read a meaning, choose the word · 'gap' finish the sentence · 'talk' choose the best answer · 'yes' yes or no · 'order' put q.words in order */
(function () {
  'use strict';
  var BASE = (document.currentScript || {}).src || '';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var shuffle = function (a, r) { a = a.slice(); r = r || Math.random; for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var pic = function (w) { return window.IFG_WORD ? IFG_WORD(w) : ''; }, word = function (w) { return window.IFG_WORD ? IFG_WORD.word(w) : ''; };

  /* ---- words that belong together: near words make good wrong answers when the word itself is given, and bad ones when only its meaning is */
  var GROUPS = {
    animal: 'bat bear bee bird butterfly camel cat chicken cow crocodile dinosaur dog dolphin donkey duck eagle elephant fish frog giraffe goat hippo horse jellyfish kangaroo lion monkey mouse octopus owl panda parrot penguin polar bear rabbit shark sheep snail snake spider swan tiger tortoise whale zebra',
    nature: 'ice beach cave cloud desert field flower forest garden grass island lake leaf moon mountain planet rain rainbow river snow star stone storm sun tree volcano waterfall wind wood',
    place: 'museum airport hotel balcony bank bridge café car park castle cinema circus city factory hospital house library market school skyscraper station swimming pool village zoo',
    food: 'apple banana bread burger butter cake carrot cereal cheese chips chocolate coconut egg grapes honey ice cream jam juice lemon milk noodles onion orange pancake pear pineapple pizza potato rice salad salt sandwich sausage soup sweets tomato vegetables watermelon',
    clothes: 'watch belt boots cap coat crown dress glasses gloves hat helmet ice skates jacket jeans pyjamas ring roller skates scarf shirt shoe sock sunglasses sweater swimsuit T-shirt trousers umbrella',
    people: 'actor astronaut baby boy clown cook dentist doctor farmer firefighter girl man mechanic nurse painter photographer pilot pirate police officer singer teacher waiter woman',
    doing: 'ski ride a bike climb cry dance go fishing hop jump laugh shout sing skate skip sleep swim',
    feeling: 'surprised angry cough earache happy headache hungry sad stomach-ache temperature thirsty tired toothache',
    body: 'beard ear eye foot hand moustache mouth nose tooth',
    vehicle: 'ambulance bike boat bus car fire engine helicopter lorry motorbike plane rocket ship skateboard sledge spaceship taxi tractor train wheel',
    home: 'table sofa armchair bed bin blanket bottle bowl chair clock cup cupboard door fork glass key knife lamp lift oven shower spoon stairs toothbrush towel window',
    thing: 'ruler backpack bag ball balloon basketball book brush cage camera chess comb computer doll drum flag globe glue guitar kite laptop letter map medicine pen pencil phone piano present racket robot scissors stamp swing telephone tent ticket torch'
  }, GROUP = {}, NAMES = (window.IFG_WORD && IFG_WORD.names) || [];
  Object.keys(GROUPS).forEach(function (g) { NAMES.forEach(function (w) { if ((' ' + GROUPS[g] + ' ').indexOf(' ' + w + ' ') >= 0 && !(w === 'bear' && GROUP[w]) && !(w === 'bike' && g === 'doing') && !GROUP[w]) GROUP[w] = g; }); });
  /* pictures that could both be right: never side by side */
  var CLASH = 'bowl,soup|bowl,noodles|bowl,rice|bowl,cereal|bowl,salad|glass,milk|glass,juice|cage,bird|cage,parrot|bridge,river|lake,swimming pool|doctor,dentist|temperature,sad,cry|thirsty,cup|thirsty,glass|thirsty,bottle|thirsty,juice|thirsty,milk|museum,bank|sofa,armchair|watch,clock|airport,plane,helicopter|hotel,skyscraper,city|ride a bike,bike|ski,snow,sledge,mountain|ice,glass|surprised,shout,angry|forest,tree,wood,leaf,garden|sing,singer,shout|skate,ice skates,roller skates|field,grass,garden,sheep|lake,river,swan,duck,waterfall|beach,island,desert|boat,ship|phone,telephone|computer,laptop|bag,backpack|hat,cap,helmet,crown|happy,laugh,jump|sad,cry,tired|rain,storm,cloud,wind|zoo,giraffe,elephant|boots,shoe,ice skates,roller skates|coat,jacket,sweater|jeans,trousers|shirt,T-shirt,sweater|tooth,mouth,dentist,toothache,toothbrush|swim,swimming pool,swimsuit|sleep,bed,tired,blanket|climb,mountain|go fishing,fish|chair,armchair|city,skyscraper|village,house|cup,glass,bottle|train,station|car,taxi,car park|brush,comb|sun,star,planet,moon|rocket,spaceship,astronaut|plane,pilot|cook,oven|doctor,nurse,hospital,ambulance,medicine|glasses,sunglasses|temperature,cough,headache,toothache,earache,stomach-ache,tired|man,boy,beard,moustache,farmer|girl,woman,teacher,singer|actor,clown,singer|boy,girl,baby|ball,basketball|fire engine,firefighter|snow,sledge,skate|bird,parrot,owl,eagle,swan,duck,chicken|bear,polar bear,panda|police officer,car|vegetables,salad,carrot,tomato,onion,potato|sweets,chocolate|bread,sandwich,burger|letter,stamp|photographer,camera|painter,brush|butter,cheese,milk|stone,mountain,cave|flower,garden,grass|circus,clown,tent|hop,skip,jump,dance|market,vegetables|motorbike,bike|wheel,bike'.split('|').map(function (x) { return x.split(','); });
  var clash = function (a, b) { return a === b || (a === 'hungry' && GROUP[b] === 'food') || (b === 'hungry' && GROUP[a] === 'food') || CLASH.some(function (g) { return g.indexOf(a) >= 0 && g.indexOf(b) >= 0; }); };

  /* ---- a small voice: only what is already recorded */
  var site = function () { return !!(window.speechSynthesis && speechSynthesis.__ifVoice); }, known = {}, player = null, turn = 0;
  var tidy = function (t) { return String(t).replace(/___/g, 'blank').replace(/\s+/g, ' ').trim(); };
  var link = function (t, v) { return '/api/voice?v=' + (v || 'kf') + '&peek=1&t=' + encodeURIComponent(tidy(t)); };
  function canSay(t, v) {
    if (!t) return Promise.resolve(false);
    if (!site()) return window.IFSay ? IFSay.loaded.then(function () { return IFSay.has(t); }) : Promise.resolve(false);
    var k = (v || 'kf') + t; return known[k] || (known[k] = fetch(link(t, v)).then(function (r) { return r.ok && /audio/.test(r.headers.get('content-type') || ''); }).catch(function () { delete known[k]; return false; }));
  }
  /* a line without a recording stays silent and does not cut off the line that is being heard */
  function say(t, v) {
    return canSay(t, v).then(function (y) {
      if (!y) return false; var me = ++turn;
      if (!site()) return new Promise(function (ok) { IFSay(t, { onEnd: ok }); });
      player = player || new Audio(); player.pause(); player.src = link(t, v); return player.play().then(function () { return me === turn; }).catch(function () { return false; });
    });
  }

  /* ---- from the lists of live/banks.json to questions ---- */
  var MANY = 'boots gloves grapes chips jeans glasses sunglasses trousers stairs scissors noodles vegetables sweets pyjamas ice skates roller skates'.split(' ').concat(['ice skates', 'roller skates']);
  var NOART = 'ice bread butter cheese chocolate rice milk juice soup rain snow wind grass jam honey salt cereal medicine wood glue chess'.split(' ');
  function which(w) {
    var g = GROUP[w]; if (g === 'doing') return 'Who is ' + ({ swim: 'swimming', climb: 'climbing', skate: 'skating', sing: 'singing', dance: 'dancing', sleep: 'sleeping', cry: 'crying', laugh: 'laughing', jump: 'jumping', shout: 'shouting', skip: 'skipping', ski: 'skiing', 'ride a bike': 'riding a bike', hop: 'hopping', 'go fishing': 'fishing' })[w] + '?';
    if (/^(headache|toothache|earache|stomach-ache|cough|temperature)$/.test(w)) return 'Who has got ' + (w === 'earache' ? 'an ' : 'a ') + w + '?';
    if (g === 'feeling') return 'Who is ' + w + '?'; if (/^(sun|moon)$/.test(w)) return 'Which picture is the ' + w + '?';
    if (MANY.indexOf(w) >= 0 || NOART.indexOf(w) >= 0) return 'Which picture shows ' + w + '?';
    return 'Which picture is ' + (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w + '?';
  }
  var what = function (w) { var g = GROUP[w]; return g === 'doing' ? 'Which word is it?' : g === 'feeling' ? 'What is the matter?' : g === 'people' ? 'Who is it?' : MANY.indexOf(w) >= 0 ? 'What are they?' : 'What is it?'; };
  var line = function (s) { s = String(s).trim(); s = s.charAt(0).toUpperCase() + s.slice(1); return /[.?!…]$/.test(s) ? s : s + '.'; };
  /* a meaning that already has the answer in it is not a question */
  var tells = function (d, w) { var low = ' ' + d.toLowerCase().replace(/[^a-zé]+/g, ' ') + ' '; return [w, word(w)].some(function (x) { x = String(x || '').toLowerCase().replace(/[^a-zé]+/g, ' ').trim(); return x && [x, x + 's', x + 'es', x.replace(/s$/, '')].some(function (y) { return low.indexOf(' ' + y + ' ') >= 0; }); }) || /^make your bed$/i.test(w); };
  /* a meaning that is right for the word but not for our picture of it (a letter in an envelope is not A, B and C) */
  var OTHER = { letter: /^A, B/i, wood: /forest/i, glass: /material/i, temperature: /something is/i, telephone: /^call/i };
  /* the bank is the same for the whole visit: words with their meanings, and real sentences and dialogues */
  function read(banks, level) {
    var id = 'y-' + String(level).toLowerCase(), words = {}, text = [];
    var add = function (w, d, o) { var x = words[w.toLowerCase()] = words[w.toLowerCase()] || { w: w, d: [] }; if (d && !/[Ѐ-ӿ]/.test(d) && !tells(d, w) && !(OTHER[w.toLowerCase()] && OTHER[w.toLowerCase()].test(d)) && !x.d.some(function (y) { return y.d === d; })) x.d.push({ d: d, o: o }); };
    (banks || []).filter(function (b) { return b.id === id; }).forEach(function (b) { b.units.forEach(function (u) {
      (u.w || []).forEach(function (w) { add(w[0], w[1]); });
      (u.q || []).forEach(function (q) {
        var p = q[0], o = q[1], r = o[q[2]], m;
        if ((m = /^Find: (.+)$/.exec(p))) return add(m[1]);
        if (/(What is it|Which word)\?\s*$/.test(p)) return add(r, q[3], o);
        if (/^📖/.test(p)) return add(r, p.replace(/^📖\s*/, ''), o);
        if (o.length === 2 && /^yes$/i.test(o[0])) { var s = /^(\S+)\s+(.*)$/.exec(p), w = window.IFG_WORD && IFG_WORD.sign(s[1]); if (w) text.push({ t: 'yes', q: s[2], o: o, a: q[2], w: w }); return; }
        if (/^(This|These|People|You) /.test(p) && !/___/.test(p) && o.every(function (x) { return x.length < 20 && !/[.?!]/.test(x); })) return add(r, p, o);
        text.push({ t: /___/.test(p) ? 'gap' : 'talk', q: p.replace(/^[^\p{L}\p{N}"'“‘]+/u, ''), o: o, a: q[2] });
      });
    }); });
    return { words: Object.keys(words).map(function (k) { return words[k]; }), text: text };
  }
  /* what each level does, in turn */
  var MIX = { Starters: ['find', 'name', 'listen', 'find', 'name', 'listen', 'find', 'yes'], Movers: ['clue', 'find', 'name', 'listen', 'gap', 'clue', 'name', 'talk'], Flyers: ['clue', 'name', 'gap', 'word', 'listen', 'clue', 'talk', 'word'] };
  var LABEL = { find: 'Find the picture', listen: 'Listen and find', clue: 'Read and find', name: 'Look and say', word: 'Read and choose', gap: 'Finish the sentence', talk: 'Choose the best answer', yes: 'Yes or no?', order: 'Make a sentence' };
  var cards = function (l) { return l.map(function (w) { return { w: w, img: pic(w) }; }); };
  function make(t, x, all, r) {
    var w = word(x.w), q, right, near;
    if (t === 'find' || t === 'listen' || t === 'name' || t === 'clue') {
      if (!w) return null; var d = null;
      if (t === 'clue') { if (!x.d.length) return null; d = x.d[Math.floor(r() * x.d.length)]; var o = (d.o || []).map(word); if (o.length >= 3 && o.every(Boolean)) { o = [w].concat(shuffle(o.filter(function (y) { return y !== w; }), r)).slice(0, 3); if (o.length === 3 && !clash(w, o[1]) && !clash(w, o[2]) && o[1] !== o[2] && o.indexOf(w) >= 0) near = o.slice(1); } }
      if (!near) { var G = GROUP[w], L = shuffle(all.filter(function (y) { return !clash(w, y) && (t === 'clue' ? GROUP[y] !== G : true); }), r); if (t !== 'clue') L.sort(function (a, b) { return (GROUP[b] === G) - (GROUP[a] === G); }); near = []; L.forEach(function (y) { if (near.length < 2 && !near.some(function (z) { return clash(y, z); })) near.push(y); }); }
      if (near.length < 2) return null; right = shuffle([w].concat(near), r);
      q = { t: t, a: right.indexOf(w), say: w, w: w, cards: cards(right) };
      q.ask = t === 'find' ? which(w) : t === 'listen' ? 'Listen. Which picture is it?' : t === 'name' ? what(w) : line(d.d);
      if (t === 'name') { q.img = pic(w); q.cards.forEach(function (c) { c.img = ''; }); }
      q.id = t + ':' + w;
    } else if (t === 'word') {
      if (w || !x.d.length) return null; var e = x.d[0]; if (!e.o || e.o.length < 3) return null;
      var oo = shuffle(e.o, r).slice(0, 3); if (oo.indexOf(x.w) < 0) oo[0] = x.w; oo = shuffle(oo, r); q = { t: 'word', ask: line(e.d), a: oo.indexOf(x.w), say: x.w, w: x.w, cards: oo.map(function (y) { return { w: y, img: '' }; }), id: 'word:' + x.w };
    } else {
      if (x.t !== t) return null; var rr = x.o[x.a], op = t === 'yes' ? x.o : shuffle(x.o, r).slice(0, 3); if (op.indexOf(rr) < 0) op[0] = rr; if (t !== 'yes') op = shuffle(op, r);
      q = { t: t, ask: x.q, a: op.indexOf(rr), say: t === 'gap' ? x.q.replace('___', rr) : t === 'talk' ? rr : '', cards: op.map(function (y) { return { w: y, img: '' }; }), id: t + ':' + x.q.slice(0, 60) };
      if (t === 'yes') q.img = pic(x.w); else scene(q, x.q);
    }
    q.label = LABEL[t]; return q;
  }
  /* a picture beside a sentence, when the sentence names something we have drawn and it is not one of the answers */
  function scene(q, s) { var got = '', low = ' ' + s.toLowerCase().replace(/[^a-zé' -]+/g, ' ') + ' '; NAMES.slice().sort(function (a, b) { return b.length - a.length; }).some(function (n) { var m = n.toLowerCase(); if (/^(man|star|present|glass|orange|back|hand|letter)$/.test(m)) return false; if ((low.indexOf(' ' + m + ' ') >= 0 || low.indexOf(' ' + m + 's ') >= 0) && !q.cards.some(function (c) { return c.w.toLowerCase().indexOf(m) >= 0; })) { got = n; return true; } return false; }); if (got) q.img = pic(got); }

  var KEY = 'ifpic.v1', seen = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
  function mark(level, q) { var s = seen[level] = seen[level] || { n: 0, w: {} }; s.n++; s.w[q.id] = s.n; if (q.w) s.w['w:' + q.w] = s.n; try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) {} }
  var bankOf = {};
  function pick(banks, level, n, o) {
    o = o || {}; var r = o.random || Math.random, B0 = bankOf[level] || (bankOf[level] = read(banks, level)), B = { words: B0.words, text: B0.text.concat(o.text || []) }, s = (seen[level] || { w: {} }).w, used = {}, out = [], mix = (o.mix || MIX[level] || MIX.Movers).filter(function (t) { return t !== 'listen' || o.canSay; });
    var pics = []; B.words.forEach(function (x) { var w = word(x.w); if (w && GROUP[w] && pics.indexOf(w) < 0) pics.push(w); }); if (o.canSay) mix = mix.slice();
    var W = shuffle(B.words, r).sort(function (a, b) { return (s['w:' + (word(a.w) || a.w)] || 0) - (s['w:' + (word(b.w) || b.w)] || 0); }), T = shuffle(B.text, r), start = o.start == null ? Math.floor(r() * mix.length) : o.start;
    T.sort(function (a, b) { return (s[a.t + ':' + a.q.slice(0, 60)] || 0) - (s[b.t + ':' + b.q.slice(0, 60)] || 0); });
    for (var i = 0, miss = 0; out.length < n && miss < mix.length * 2; i++) {
      var t = mix[(start + i) % mix.length], list = /gap|talk|yes/.test(t) ? T : W, q = null;
      for (var j = 0; j < list.length && !q; j++) { var x = list[j], k = x.w ? (word(x.w) || x.w) : x.q; if (used[k]) continue; if (t === 'listen' && !(word(x.w) && o.canSay(word(x.w)))) continue; q = make(t, x, pics, r); if (q) used[k] = 1; }
      if (q) { out.push(q); miss = 0; } else miss++;
    }
    return out;
  }
  /* the words of a level that can be heard now: used to decide where "listen" questions are possible */
  function heard(banks, level, max) {
    var B = bankOf[level] || (bankOf[level] = read(banks, level)), L = []; B.words.forEach(function (x) { var w = word(x.w); if (w && L.indexOf(w) < 0) L.push(w); });
    var ok = {}, s = (seen[level] || { w: {} }).w; L = shuffle(L).sort(function (a, b) { return (s['w:' + a] || 0) - (s['w:' + b] || 0); }).slice(0, max || 40);
    return Promise.all(L.map(function (w) { return canSay(w).then(function (y) { if (y) ok[w] = 1; }); })).then(function () { return function (w) { return !!ok[w]; }; });
  }

  /* ---- the card ---- */
  var SPK = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12h5l7-6v20l-7-6H5z" fill="currentColor"/><path d="M21 11c2.7 2.6 2.7 7.4 0 10M25 7.5c4.7 4.6 4.7 12.4 0 17" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  var open = null;
  /* 'order': put the words in order. q.words is the right order; a wrong word wobbles and can be tried again, a second one gets a hint */
  function order(q, o) {
    o = o || {}; close(); var box = document.createElement('div'), tries = 0, slips = 0, at = 0, back = document.activeElement, id = 'ifp' + Date.now().toString(36), calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var full = q.words.join(' '), tiles = shuffle(q.words); if (tiles.join(' ') === full) tiles.push(tiles.shift());
    box.className = 'ifp t-order' + (q.img ? ' has-img' : '') + (calm ? ' calm' : ''); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', id);
    box.innerHTML = '<div class="ifp-in"><div class="ifp-top"><div class="ifp-q"><p class="ifp-k">' + esc(LABEL.order) + '</p><h2 id="' + id + '">Put the words in order.</h2></div><button type="button" class="ifp-say" aria-label="Listen" hidden>' + SPK + '</button></div>'
      + (q.img ? '<div class="ifp-big"><img src="' + esc(q.img) + '" alt=""></div>' : '') + '<p class="ifp-line" aria-live="polite">' + q.words.map(function () { return '<span></span>'; }).join('') + '</p>'
      + '<div class="ifp-tiles">' + tiles.map(function (w) { return '<button type="button" class="ifp-t">' + esc(w) + '</button>'; }).join('') + '</div><p class="ifp-f" role="status"></p></div>';
    (o.into || document.body).appendChild(box); open = box;
    var B = [].slice.call(box.querySelectorAll('.ifp-t')), L = box.querySelectorAll('.ifp-line span'), F = box.querySelector('.ifp-f'), S = box.querySelector('.ifp-say');
    canSay(full).then(function (y) { if (y && open === box) { S.hidden = false; S.onclick = function () { say(full); }; } });
    B.forEach(function (b, i) { b.onclick = function () {
      if (b.disabled || at >= q.words.length) return;
      if (tiles[i] === q.words[at]) {
        L[at].textContent = tiles[i]; L[at].className = 'in'; at++; slips = 0; b.disabled = true; B.forEach(function (x) { x.classList.remove('hint'); }); F.textContent = ''; if (o.onStep) o.onStep(at);
        if (at === q.words.length) { F.textContent = tries ? 'Good try. That’s the sentence!' : 'Great sentence!'; F.className = 'ifp-f good'; box.classList.add('won'); if (o.onRight) o.onRight(tries); say(full); setTimeout(function () { close(box); if (o.onDone) o.onDone(tries === 0, tries); }, o.wait || 1700); }
        else { var n = B.filter(function (x) { return !x.disabled; })[0]; if (document.activeElement === document.body && n) n.focus({ preventScroll: true }); }
      } else { tries++; slips++; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); if (o.onWrong) o.onWrong(tries); F.textContent = at ? 'Not yet. What comes next?' : 'Not yet. Which word is first?'; F.className = 'ifp-f soft'; if (slips > 1) B.some(function (x, k) { if (!x.disabled && tiles[k] === q.words[at]) { x.classList.add('hint'); return true; } }); }
    }; });
    box.addEventListener('keydown', function (e) {
      var f = [].slice.call(box.querySelectorAll('button:not([disabled]):not([hidden])')), z = f.indexOf(document.activeElement), d = e.key === 'Tab' ? (e.shiftKey ? -1 : 1) : { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], n = +e.key;
      e.stopPropagation(); if (n && B[n - 1]) B[n - 1].click(); else if (d && f.length) f[(z + d + f.length) % f.length].focus(); if (e.key !== 'Enter' && e.key !== ' ') e.preventDefault();
    });
    ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'wheel'].forEach(function (n) { box.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true }); });
    box.tabIndex = -1; box.focus({ preventScroll: true }); if (o.level && q.id) mark(o.level, q); return box;
  }
  function ask(q, o) {
    if (q.t === 'order') return order(q, o);
    o = o || {}; close(); var box = document.createElement('div'), tries = 0, done = false, back = document.activeElement, id = 'ifp' + Date.now().toString(36);
    var pics = q.cards.some(function (c) { return c.img; }), calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.className = 'ifp t-' + q.t + (pics ? ' is-pics' : ' is-words') + (q.img ? ' has-img' : '') + (calm ? ' calm' : '') + ' n' + q.cards.length;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', id);
    box.innerHTML = '<div class="ifp-in"><div class="ifp-top"><div class="ifp-q"><p class="ifp-k">' + esc(q.label) + '</p><h2 id="' + id + '">' + esc(q.ask).replace(/___/g, '<i class="ifp-gap"><span>blank</span></i>') + '</h2></div><button type="button" class="ifp-say" hidden aria-label="Listen">' + SPK + '</button></div>'
      + (q.img ? '<div class="ifp-big"><img src="' + esc(q.img) + '" alt=""></div>' : '')
      + '<div class="ifp-cards">' + q.cards.map(function (c, i) { return '<button type="button" class="ifp-c c' + i + '" data-i="' + i + '"' + (c.img ? ' aria-label="Picture ' + (i + 1) + '"' : '') + '><b class="ifp-n" aria-hidden="true">' + (i + 1) + '</b>' + (c.img ? '<img src="' + esc(c.img) + '" alt="" draggable="false">' : '') + '<span class="ifp-w">' + (c.img && q.t !== 'clue' ? '' : esc(c.w)) + '</span></button>'; }).join('') + '</div><p class="ifp-f" role="status"></p></div>';
    (o.into || document.body).appendChild(box); open = box;
    var B = [].slice.call(box.querySelectorAll('.ifp-c')), F = box.querySelector('.ifp-f'), S = box.querySelector('.ifp-say');
    [].forEach.call(box.querySelectorAll('.ifp-c img'), function (im) { im.onerror = function () { var b = im.parentNode, c = q.cards[+b.dataset.i]; b.classList.add('nopic'); im.remove(); b.querySelector('.ifp-w').textContent = c.w; }; });
    var talk = q.t === 'listen' || q.t === 'find' ? q.say : q.t === 'talk' || q.t === 'clue' || q.t === 'word' || q.t === 'yes' ? q.ask : '';
    if (talk) canSay(talk).then(function (y) { if (open !== box || done) return; if (y) { S.hidden = false; S.onclick = function () { say(talk); }; if (q.t === 'listen' || o.speak !== false && q.t === 'find') say(talk); } else if (q.t === 'listen') { box.querySelector('h2').textContent = which(q.w); box.querySelector('.ifp-k').textContent = LABEL.find; } });
    function name(b) { var c = q.cards[+b.dataset.i]; b.querySelector('.ifp-w').textContent = c.w; }
    function press(b) {
      if (done || b.disabled) return; var i = +b.dataset.i, c = q.cards[i]; name(b);
      if (i === q.a) {
        done = true; b.classList.add('ok'); B.forEach(function (x) { x.disabled = true; if (x !== b) x.classList.add('off'); });
        F.textContent = tries ? 'Good try. You found it!' : ['Yes! Well done!', 'Great!', 'That’s right!', 'Super!'][Math.floor(Math.random() * 4)]; F.className = 'ifp-f good';
        for (var k = 0; k < (calm ? 0 : 14); k++) { var st = document.createElement('i'); st.className = 'ifp-star'; st.style.setProperty('--a', (k / 14 * 360) + 'deg'); st.style.setProperty('--d', (90 + k % 3 * 35) + 'px'); b.appendChild(st); }
        if (o.onRight) o.onRight(tries); if (q.say) say(q.say); setTimeout(function () { close(box); if (back && back.focus && document.contains(back)) try { back.focus({ preventScroll: true }); } catch (e) {} if (o.onDone) o.onDone(tries === 0, tries); }, o.wait || 1500);
      } else {
        tries++; b.classList.add('no'); b.disabled = true; if (o.onWrong) o.onWrong(tries);
        F.textContent = c.img || q.t === 'name' ? 'That’s ' + said(c.w) + '. Try again!' : 'Not this one. Try again!'; F.className = 'ifp-f soft';
        var left = B.filter(function (x) { return !x.disabled; }); if (left.length === 1) left[0].classList.add('hint'); if (left[0]) left[0].focus({ preventScroll: true });
      }
    }
    B.forEach(function (b) { b.onclick = function () { press(b); }; });
    box.addEventListener('keydown', function (e) {
      var n = '1234'.indexOf(e.key), at = B.indexOf(document.activeElement), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (n >= 0 && B[n]) press(B[n]); else if (d) { var k = at, c = 0; do { k = (k + d + B.length) % B.length; } while (B[k].disabled && c++ < 5); B[k].focus(); }
      else if (e.key === 'Tab') { var f = [].slice.call(box.querySelectorAll('button:not([disabled]):not([hidden])')), z = f.indexOf(document.activeElement); if (f.length) f[(z + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } else if (e.key !== 'Enter' && e.key !== ' ') { e.stopPropagation(); return; }
      e.stopPropagation(); if (e.key !== 'Enter' && e.key !== ' ') e.preventDefault();
    });
    ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'wheel'].forEach(function (n) { box.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true }); });
    box.tabIndex = -1; box.focus({ preventScroll: true }); if (o.level) mark(o.level, q); return box;
  }
  function said(w) { var g = GROUP[word(w)]; return g === 'doing' || /ache$|^(cough|temperature)$/.test(w) || g === 'feeling' || g === undefined || NOART.indexOf(w) >= 0 || MANY.indexOf(w) >= 0 ? (/^(sun|moon)$/.test(w) ? 'the ' : '') + '“' + w + '”' : (/^(sun|moon)$/.test(w) ? 'the ' : /^[aeiou]/i.test(w) ? 'an ' : 'a ') + w; }
  function close(b) { b = b || open; if (b && b.parentNode) b.parentNode.removeChild(b); if (open === b) open = null; }

  window.IFPic = { pick: pick, ask: ask, close: close, say: say, canSay: canSay, heard: heard, mark: mark, read: read, pic: pic, word: word, which: which, group: function (w) { return GROUP[word(w)]; }, clash: clash, scene: scene, said: said, label: LABEL, isOpen: function () { return !!open; }, base: BASE };
})();
