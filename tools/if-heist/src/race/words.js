/* IF Heist: Escape Race · the English. Original lines, six levels.
   gates:  [sentence with ___, right word, wrong, wrong, why the right one fits]
   forks:  [what Ada says on the radio, the right way, the other way, why]
   orders: a sentence cut into pieces; only one order is good English (capital letter first, full stop or question mark last) */
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const WORDS = {
  A1: {
    gates: [
      ['Ada ___ at the museum.', 'is', 'are', 'am', 'Ada = she. She is.'],
      ['They ___ fast runners.', 'are', 'is', 'am', 'They are.'],
      ['I can ___ the light.', 'see', 'sees', 'seeing', 'After “can” the verb never changes: can see.'],
      ['There ___ two bridges here.', 'are', 'is', 'am', 'Two bridges: there are.'],
      ['She ___ a red bag.', 'has', 'have', 'having', 'She has. I have.'],
      ['We start ___ seven o’clock.', 'at', 'on', 'in', 'Clock times take “at”.'],
      ['This is my friend. ___ name is Leo.', 'His', 'He', 'Him', 'His name = the name he has.'],
      ['Do you ___ tea?', 'like', 'likes', 'liking', 'After “do you” the verb never changes.'],
      ['Look! The drone ___ away.', 'is flying', 'fly', 'flying', 'Now, at this moment: is flying.'],
      ['___ is the museum? It’s next to the park.', 'Where', 'Who', 'When', '“Next to the park” is a place, so ask “Where?”.']
    ],
    forks: [
      ['Go to the park. Don’t go to the shop!', 'Park', 'Shop', '“Don’t go to the shop” means: not the shop.'],
      ['The bridge is open. The street is closed.', 'Bridge', 'Street', 'You can use something that is open.'],
      ['The drone is behind the café. It isn’t behind the school.', 'Café', 'School', '“Isn’t behind the school”: so not the school.'],
      ['I’m hungry… no, no! Not the kitchen. Run to the garden!', 'Garden', 'Kitchen', 'She says “not the kitchen”.'],
      ['Turn left at the bank. The right side is very slow.', 'Left', 'Right', '“Very slow” is bad in a race.']
    ],
    orders: [['Where', 'is', 'the blue', 'door?'], ['She', 'can', 'run', 'very fast.'], ['I', 'don’t', 'like', 'loud robots.'], ['Are', 'you', 'ready', 'to run?'], ['He', 'gets up', 'at', 'six o’clock.']]
  },
  A2: {
    gates: [
      ['We ___ the drone yesterday.', 'saw', 'see', 'seen', '“Yesterday” is finished: see → saw.'],
      ['The left road is ___ than the right one.', 'shorter', 'short', 'shortest', 'Two things and “than”: shorter.'],
      ['You ___ wear a helmet here. It’s the rule.', 'must', 'mustn’t', 'can’t', 'A rule says it is necessary: must.'],
      ['I’m going ___ the picture back.', 'to bring', 'bring', 'bringing', 'Plans: be going to + verb.'],
      ['He was running when he ___ the noise.', 'heard', 'hears', 'was hear', 'One short past action: heard.'],
      ['There isn’t ___ time. Hurry!', 'much', 'many', 'a few', 'You can’t count time: much.'],
      ['Have you ever ___ on a roof?', 'been', 'was', 'be', 'Have you ever + been.'],
      ['If it rains, we ___ inside.', 'will go', 'went', 'going', 'If + present, then will.'],
      ['She runs very ___.', 'well', 'good', 'nice', 'How does she run? Well.'],
      ['The man ___ works here is my uncle.', 'who', 'which', 'where', 'For people: who.']
    ],
    forks: [
      ['I went over the roof last week and it took ages. The stairs are quicker.', 'Stairs', 'Roof', '“It took ages” means it was very slow.'],
      ['The market is always busy on Saturdays, so use the back street.', 'Back street', 'Market', 'A busy market is hard to run through.'],
      ['Don’t follow the yellow signs. They’re old. The green ones are right.', 'Green', 'Yellow', 'Old signs can be wrong.'],
      ['The lift isn’t working, but there’s a bridge on the second floor.', 'Bridge', 'Lift', '“Isn’t working” means you can’t use it.'],
      ['You could go past the lake, but the tunnel is shorter.', 'Tunnel', 'Lake', 'The shorter way is better in a race.']
    ],
    orders: [['What time', 'did', 'the race', 'start?'], ['She', 'has never', 'been', 'to this museum.'], ['It’s', 'the biggest', 'clock', 'in the city.'], ['We', 'were waiting', 'for', 'the bus.'], ['He', 'doesn’t have to', 'work', 'tomorrow.']]
  },
  B1: {
    gates: [
      ['The picture ___ painted in 1920.', 'was', 'has', 'did', 'Somebody painted it: the picture was painted.'],
      ['I’ve lived here ___ ten years.', 'for', 'since', 'during', 'For + how long. Since + when it started.'],
      ['If I had wings, I ___ follow it.', 'would', 'will', 'am', 'Not real now: if I had, I would.'],
      ['She asked me where ___.', 'the drone was', 'was the drone', 'is the drone', 'In a reported question the word order is normal.'],
      ['He used ___ in this park every day.', 'to play', 'play', 'playing', 'Used to + verb: a past habit.'],
      ['I’m looking forward to ___ you.', 'seeing', 'see', 'saw', 'Look forward to + -ing.'],
      ['You ___ have shouted. I was right here!', 'shouldn’t', 'mustn’t', 'can’t', 'It was a bad idea in the past: shouldn’t have.'],
      ['We were late, ___ we took a shortcut.', 'so', 'because', 'although', 'Late → that is why we took it: so.'],
      ['By the time we arrived, the show ___.', 'had started', 'has started', 'starts', 'It started before another past action: had started.'],
      ['The robot can’t ___ with the heat.', 'cope', 'stand', 'handle', 'Only “cope” goes with “with”.']
    ],
    forks: [
      ['Everyone says the arcade is quicker. It used to be, before they started building there.', 'Garden', 'Arcade', '“Used to be” means that it isn’t quick any more.'],
      ['Unless you enjoy queues, stay away from the ticket hall. The side door is fine.', 'Side door', 'Ticket hall', '“Stay away from” means don’t go there.'],
      ['The canal path has just been reopened, whereas the bridge won’t be ready until Monday.', 'Canal path', 'Bridge', 'The bridge is not ready yet.'],
      ['I’d rather you didn’t use the escalator. The ramp has been checked.', 'Ramp', 'Escalator', '“I’d rather you didn’t” means please don’t.'],
      ['The upper street is longer, but it’s downhill all the way. Trust me!', 'Upper street', 'Lower street', 'Ada tells you to trust her and take the upper street.']
    ],
    orders: [['I wish', 'I had', 'taken', 'the other road.'], ['Do you know', 'where', 'the key', 'is?'], ['The door', 'has been', 'closed', 'since Friday.'], ['She', 'told me', 'not to', 'look down.'], ['It’s', 'too dark', 'to see', 'the sign.']]
  },
  B2: {
    gates: [
      ['It’s high time we ___ faster.', 'went', 'go', 'have gone', 'It’s (high) time + past form.'],
      ['The gallery is said ___ haunted.', 'to be', 'being', 'that is', 'Is said to be = people say that it is.'],
      ['Hardly had we started ___ it began to rain.', 'when', 'than', 'then', 'Hardly … when. (No sooner … than.)'],
      ['She ___ have taken the tunnel; it’s been shut for years.', 'can’t', 'mustn’t', 'shouldn’t', 'You are sure that it’s impossible: can’t have.'],
      ['I’m not used to ___ this early.', 'getting up', 'get up', 'got up', 'Be used to + -ing.'],
      ['___ the noise, nobody woke up.', 'Despite', 'Although', 'However', 'Despite + noun. Although + sentence.'],
      ['We had the frame ___ by an expert.', 'repaired', 'to repair', 'repairing', 'Have something done.'],
      ['The drone took ___ before we could reach it.', 'off', 'up', 'over', 'Take off = leave the ground.'],
      ['He denied ___ the button.', 'pressing', 'to press', 'press', 'Deny + -ing.'],
      ['Had I known, I ___ the stairs.', 'would have taken', 'would take', 'had taken', 'Had I known = if I had known → would have.']
    ],
    forks: [
      ['The north wing is supposed to be open, but I wouldn’t count on it. The south wing is a safe bet.', 'South wing', 'North wing', '“I wouldn’t count on it” means it may well be closed.'],
      ['Granted, the courtyard looks shorter. Looks can be deceiving, so stick to the corridor.', 'Corridor', 'Courtyard', '“Looks can be deceiving”: it only seems shorter.'],
      ['Whatever you do, don’t let the crowd at the west gate hold you up. East is wide open.', 'East gate', 'West gate', '“Hold you up” means make you late.'],
      ['The footbridge would have been my first choice, had it not been closed for repairs. Subway it is.', 'Subway', 'Footbridge', 'The bridge is closed: “had it not been closed”.'],
      ['There’s little point in taking the lift: by the time it comes, you could have climbed the stairs twice.', 'Stairs', 'Lift', '“Little point” means it doesn’t help.']
    ],
    orders: [['Not only', 'did she', 'win,', 'but she also set a record.'], ['The sooner', 'we leave,', 'the earlier', 'we’ll arrive.'], ['I’d rather', 'you', 'didn’t', 'touch that.'], ['He’s', 'the last person', 'I’d expect', 'to give up.'], ['It was', 'the gardener', 'who', 'noticed the drone.']]
  },
  C1: {
    gates: [
      ['Little ___ that the drone was behind them.', 'did they know', 'they knew', 'they did know', 'After “little” at the start, turn the order: did they know.'],
      ['The plan fell ___ at the last minute.', 'through', 'over', 'out', 'Fall through = fail, not happen.'],
      ['I’d sooner ___ than take the lift.', 'walk', 'to walk', 'walking', 'I’d sooner + verb without “to”.'],
      ['She has a remarkable ___ for detail.', 'eye', 'look', 'sight', 'An eye for detail.'],
      ['It is vital that everyone ___ on time.', 'be', 'is being', 'will be', 'After “vital that” formal English uses “be”.'],
      ['The curator was ___ to comment.', 'reluctant', 'hesitating', 'unwillingly', 'Be reluctant to do something.'],
      ['But for your help, we ___ lost.', 'would have been', 'will have been', 'had been', 'But for = without. Past result: would have been.'],
      ['The evidence points ___ a simple mistake.', 'to', 'at', 'on', 'Evidence points to a cause.'],
      ['He made no ___ of the fact that he was tired.', 'secret', 'hiding', 'mystery', 'Make no secret of something.'],
      ['We’ll have to play it by ___.', 'ear', 'eye', 'hand', 'Play it by ear = decide as you go.']
    ],
    forks: [
      ['On paper the promenade wins hands down. In practice you’d be fighting the crowds, so I’d give it a miss.', 'Back lanes', 'Promenade', '“Give it a miss” means don’t take it.'],
      ['The guards are nothing if not thorough at the main entrance. The loading bay will be a breeze.', 'Loading bay', 'Main entrance', '“A breeze” means very easy.'],
      ['Far be it from me to spoil the view, but the terrace is a dead end.', 'Hall', 'Terrace', 'A dead end has no way out.'],
      ['The attic is anything but quick. If you’re pressed for time, the cellar is your best bet.', 'Cellar', 'Attic', '“Anything but quick” means very slow.'],
      ['I had my doubts about the glass bridge, but they turned out to be unfounded.', 'Glass bridge', 'Stone bridge', 'Unfounded doubts: the glass bridge is fine.']
    ],
    orders: [['Under no', 'circumstances', 'should you', 'open that door.'], ['So fast', 'did it move', 'that', 'nobody could follow.'], ['What', 'struck me most', 'was', 'the silence.'], ['Were it', 'not for', 'the light,', 'we’d be lost.'], ['Rarely', 'have I', 'seen', 'such a display.']]
  },
  C2: {
    gates: [
      ['The proposal was met with ___ scepticism.', 'thinly veiled', 'thinly hidden', 'lightly covered', 'The fixed phrase is “thinly veiled”.'],
      ['Be that as it ___, we have to go on.', 'may', 'might', 'can', 'Be that as it may = even so.'],
      ['She is not so much tired ___ bored.', 'as', 'than', 'but', 'Not so much A as B.'],
      ['The rumour was ___ by the museum.', 'scotched', 'squashed', 'smashed', 'Scotch a rumour = put an end to it.'],
      ['His account doesn’t ___ water.', 'hold', 'keep', 'carry', 'Not hold water = not be convincing.'],
      ['Try as she ___, she couldn’t catch it.', 'might', 'would', 'should', 'Try as she might = however hard she tried.'],
      ['The two versions are poles ___.', 'apart', 'away', 'aside', 'Poles apart = completely different.'],
      ['They left no stone ___.', 'unturned', 'untouched', 'uncovered', 'Leave no stone unturned = search everywhere.'],
      ['Suffice it ___ say that we were late.', 'to', 'for', 'that', 'Suffice it to say.'],
      ['The deal hinges ___ one signature.', 'on', 'at', 'to', 'Hinge on = depend completely on.']
    ],
    forks: [
      ['The colonnade is all very well for sightseers. Those of us with a train to catch swear by the cloister.', 'Cloister', 'Colonnade', '“Swear by” means trust completely.'],
      ['I’d be lying if I said the spiral stairs were a pleasure, but they beat the alternative by a mile.', 'Spiral stairs', 'Ramp', '“Beat by a mile” means they are much better.'],
      ['The archive route has its champions, none of whom, I note, has ever arrived on time.', 'Library route', 'Archive route', 'Nobody who takes the archive route is ever on time.'],
      ['Tempting though the orchard is, you’d be well advised to steer clear.', 'Orangery', 'Orchard', '“Steer clear” means keep away.'],
      ['The viaduct’s reputation for delays is, these days, wholly undeserved.', 'Viaduct', 'Underpass', 'An undeserved bad name: the viaduct is quick now.']
    ],
    orders: [['Such was', 'the noise', 'that', 'we barely heard her.'], ['No sooner', 'had it landed', 'than', 'it took off again.'], ['Only when', 'the dust settled', 'did we', 'see the damage.'], ['Much as', 'I admire', 'his courage,', 'I question his judgement.'], ['Come', 'what may,', 'the show', 'must go on.']]
  }
};
