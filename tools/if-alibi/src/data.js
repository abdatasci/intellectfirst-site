/* Everything the players read. Suspects are {a} and {b}. */
export const LEVELS = [['A2', 'Four places and 12 small facts to remember. Past simple questions.'], ['B1', 'Five places and 15 facts. Longer questions.'], ['B2', 'Five places and 20 facts. Indirect questions, and less time.']];
export const SET = [{ stops: 4, facts: 3, ask: 6, time: 150 }, { stops: 5, facts: 3, ask: 7, time: 150 }, { stops: 5, facts: 4, ask: 8, time: 150 }];
export { FACE, NAMES, COLORS } from '../../if-guest/src/data.js';
export const HOURS = ['6 p.m.', '7 p.m.', '8 p.m.', '9 p.m.', '10 p.m.'];
/* a fact: [question for A2, question for B1, question for B2, what the suspects read, four possible answers] */
const f = (a, b, c, s, ...o) => ({ q: [a, b, c], s, o });
export const PLACES = {
  restaurant: { n: 'Restaurant', at: 'in a restaurant', who: 'the waiter', facts: [
    f('What did you eat?', 'What did the two of you order?', 'Could you tell us what you ended up eating?', 'You both ate {o}.', 'mushroom soup', 'pizza with olives', 'fish and chips', 'pancakes'),
    f('Who paid?', 'How did you pay the bill?', 'We’d like to know who took care of the bill.', '{o}.', '{a} paid', '{b} paid', 'You paid half each', 'It was free'),
    f('What was funny about the waiter’s clothes?', 'What was strange about the waiter’s clothes?', 'Was there anything unusual about what the waiter had on?', 'The waiter was wearing {o}.', 'a red bow tie', 'a sailor’s hat', 'two different shoes', 'a paper flower'),
    f('What bad thing happened?', 'What went wrong during the meal?', 'What was it that interrupted your meal?', 'There was a problem: {o}.', 'the lights went out', 'a glass broke', 'a dog ran in', 'the music was too loud')] },
  cinema: { n: 'Cinema', at: 'at the cinema', who: 'the ticket seller', facts: [
    f('What was the film about?', 'What kind of story was the film?', 'How would you sum up the plot?', 'The film was about {o}.', 'a robot cook', 'two lost brothers', 'a haunted ship', 'a dancing bear'),
    f('Where did you sit?', 'Whereabouts were you sitting?', 'Can you remember where exactly you were sitting?', 'You sat {o}.', 'in the front row', 'in the back row', 'in the middle', 'next to the door'),
    f('What did you eat or drink there?', 'What did you buy before the film?', 'Had you bought anything before it started?', 'You bought {o}.', 'sweet popcorn', 'salty popcorn', 'one big lemonade', 'nothing'),
    f('Who fell asleep?', 'Did anybody fall asleep?', 'Is it true that somebody nodded off?', '{o}.', '{a} fell asleep', '{b} fell asleep', 'You both fell asleep', 'The man next to you fell asleep')] },
  pool: { n: 'Pool', at: 'at the swimming pool', who: 'the lifeguard', facts: [
    f('What colour were the towels?', 'What did your towels look like?', 'Would you mind describing your towels?', 'Your towels were {o}.', 'green', 'orange', 'blue and white', 'black'),
    f('Who swam faster?', 'You had a race. Who won?', 'We’ve heard about a race. How did it end?', '{o}.', '{a} won the race', '{b} won the race', 'You finished together', 'You didn’t finish the race'),
    f('What did you lose?', 'What did you lose in the water?', 'What was it that went missing in the water?', 'You lost {o} in the water.', 'a key', 'a sock', 'an earring', 'some goggles'),
    f('How was the water?', 'What was wrong with the water?', 'What did you complain about, if anything?', 'The water was {o}.', 'too cold', 'too warm', 'very salty', 'a little green')] },
  library: { n: 'Library', at: 'in the library', who: 'the librarian', facts: [
    f('What book did you look for?', 'What sort of book were you looking for?', 'What exactly had you gone there to find?', 'You were looking for a book about {o}.', 'volcanoes', 'bread', 'old trains', 'spiders'),
    f('Who talked too loudly?', 'Who did the librarian tell to be quiet?', 'Someone was told off for talking. Who was it?', '{o}.', 'It was {a}', 'It was {b}', 'It was both of you', 'It was an old lady'),
    f('What was in the book?', 'What did you find between the pages?', 'What had somebody left between the pages?', 'You found {o} in a book.', 'a train ticket', 'a love letter', 'a flat biscuit', 'a photo of a cat'),
    f('Where did you sit?', 'Where did you sit down to read?', 'Could you tell us where you settled down?', 'You sat {o}.', 'on the floor', 'by the window', 'under the stairs', 'in a red armchair')] },
  museum: { n: 'Museum', at: 'in the museum', who: 'the guide', facts: [
    f('What did you like best?', 'What did you spend most of the time looking at?', 'What impressed you the most?', 'Your favourite thing was {o}.', 'the dinosaur', 'the broken vase', 'the tiny painting', 'the king’s shoes'),
    f('What did you buy in the shop?', 'What did you buy as a present?', 'Did you come away with any souvenirs?', 'You bought {o} in the shop.', 'a pencil', 'a postcard', 'a mug', 'a small plastic dinosaur'),
    f('Who touched something?', 'The alarm rang. Whose fault was it?', 'Who was responsible for setting off the alarm?', 'The alarm rang. {o}.', 'It was {a}’s fault', 'It was {b}’s fault', 'It was a small boy’s fault', 'It was the guide’s fault'),
    f('What was the guide like?', 'How would you describe the guide?', 'What sort of impression did the guide make on you?', 'The guide was {o}.', 'very tall', 'very sleepy', 'singing', 'angry')] },
  theatre: { n: 'Theatre', at: 'at the theatre', who: 'the person at the door', facts: [
    f('What did you see?', 'What was the play about?', 'What was being performed that night?', 'The play was about {o}.', 'a jealous baker', 'three queens', 'a talking tree', 'a man with no name'),
    f('What went wrong on the stage?', 'What went wrong during the play?', 'Nothing went according to plan, did it?', 'During the play, {o}.', 'a wig fell off', 'a door fell down', 'an actor laughed', 'the phone rang'),
    f('What did you wear?', 'How were you dressed?', 'Were you dressed for the occasion?', 'You were both wearing {o}.', 'jeans', 'black', 'silly hats', 'raincoats'),
    f('Who cried?', 'Who cried at the end?', 'Who was moved to tears, if anybody?', '{o}.', '{a} cried', '{b} cried', 'You both cried', 'Nobody cried')] },
  zoo: { n: 'Zoo', at: 'at the zoo', who: 'the keeper', facts: [
    f('Which animal did you see first?', 'Which animal did you go to see first?', 'Which animal did you make straight for?', 'You went to see {o} first.', 'the elephant', 'the giraffe', 'the penguins', 'the snakes'),
    f('What did an animal take from you?', 'What did an animal steal from you?', 'We understand that you had something stolen. What was it?', 'A monkey took {o}.', '{a}’s hat', '{b}’s hat', 'your sandwich', 'your map'),
    f('How did you go there?', 'How did you get there?', 'By what means did you get there?', 'You went there {o}.', 'by bus', 'by bike', 'on foot', 'by taxi'),
    f('What was the weather like?', 'What was the weather doing?', 'What had the weather been like up to then?', 'It was {o}.', 'raining a little', 'very windy', 'foggy', 'warm and dry')] },
  beach: { n: 'Beach', at: 'at the beach', who: 'the ice-cream seller', facts: [
    f('What did you find?', 'What did you find in the sand?', 'What turned up in the sand?', 'You found {o} in the sand.', 'an old coin', 'one shoe', 'a bottle with a message', 'a crab'),
    f('What ice cream did you have?', 'What flavour of ice cream did you choose?', 'Which flavour did you both go for?', 'You both had {o} ice cream.', 'lemon', 'mint', 'coconut', 'chocolate'),
    f('What did you build?', 'What did you build together?', 'What were you building when you were seen?', 'You built {o} from sand.', 'a castle', 'a car', 'a crocodile', 'a face'),
    f('Who fell into the water?', 'Who fell in with their clothes on?', 'One of you got soaked. Which one, and was it an accident?', '{o}.', '{a} fell in', '{b} fell in', 'You both fell in', 'A dog fell in')] },
  school: { n: 'Dance class', at: 'at a dance class in the school', who: 'the dance teacher', facts: [
    f('What dance did you learn?', 'What kind of dance did you learn?', 'What were you being taught?', 'You learned {o}.', 'the tango', 'a folk dance', 'hip-hop', 'a slow waltz'),
    f('How many people were there?', 'How many other people were there?', 'Roughly how many others turned up?', 'There were {o} there.', 'two other people', 'nine other people', 'about 20 people', 'no other people'),
    f('Who was the better dancer?', 'Who was the better dancer, if we ask the teacher?', 'Who picked it up more quickly?', '{o}.', '{a} was better', '{b} was better', 'You were both terrible', 'You were both very good'),
    f('What did the teacher drink?', 'What was the teacher holding all the time?', 'What did the teacher refuse to put down?', 'The teacher was always holding {o}.', 'a cup of tea', 'a stick', 'a small dog', 'a phone')] },
  airport: { n: 'Airport', at: 'at the airport', who: 'the information desk', facts: [
    f('Who did you meet there?', 'Who were you waiting for?', 'Whose arrival were you waiting for?', 'You were waiting for {o}.', '{a}’s uncle', '{b}’s cousin', 'an old teacher', 'a friend from Brazil'),
    f('How late was the plane?', 'How long did you have to wait?', 'By how much was the flight delayed?', 'The plane was {o}.', 'ten minutes late', 'an hour late', 'early', 'on time'),
    f('What was on your sign?', 'What did you write on your sign?', 'What did it say on the sign you were holding?', 'Your sign said “{o}”.', 'Welcome', 'Over here', 'Hello, stranger', 'Taxi'),
    f('What was wrong with the suitcase?', 'What was unusual about the suitcase?', 'What was it about the suitcase that people noticed?', 'The suitcase was {o}.', 'bright pink', 'open', 'tiny', 'making a noise')] }
};
/* what happened, why they did it, and who it was if they are innocent */
export const CASES = [
  { p: 'museum', t: 'The cool dinosaur', x: 'Last night somebody put sunglasses and a scarf on the museum’s dinosaur.', g: 'You thought that the dinosaur looked cold.', i: 'It was the guide. More people buy tickets now.' },
  { p: 'zoo', t: 'Cake for an elephant', x: 'Last night somebody gave the zoo director’s birthday cake to the elephant.', g: 'It was the elephant’s birthday, too.', i: 'It was the keeper. The elephant had asked politely.' },
  { p: 'school', t: 'The disco bell', x: 'Last night somebody changed the school bell. Now it plays disco music.', g: 'You wanted people to dance to their lessons.', i: 'It was the head teacher, who loves disco.' },
  { p: 'theatre', t: 'The pyjama play', x: 'Last night somebody took all the costumes, and the actors had to play in pyjamas.', g: 'You only wanted to wash them.', i: 'It was the director. The tickets are sold out now.' },
  { p: 'library', t: 'The upside-down library', x: 'Last night somebody turned every book in the library upside down.', g: 'You wanted people to look at them again.', i: 'It was the librarian, who was tired of the same view.' },
  { p: 'farm', t: 'The pink tractor', x: 'Last night somebody painted the farmer’s tractor pink.', g: 'You had a lot of pink paint, and a long evening.', i: 'It was the farmer’s grandmother. It’s her tractor, after all.' },
  { p: 'restaurant', t: 'The wedding cake', x: 'Last night somebody ate the top of a wedding cake. The wedding is today.', g: 'The cake smelled of strawberries, and you were hungry.', i: 'It was the cook’s cat. There were small footprints in the cream.' },
  { p: 'airport', t: 'The balloon room', x: 'Last night somebody filled the pilots’ room with 400 balloons.', g: 'You wanted the pilots to have a light breakfast.', i: 'It was the pilots. It was a surprise party for the cleaner.' },
  { p: 'pool', t: 'Three hundred ducks', x: 'Last night somebody put 300 rubber ducks in the swimming pool.', g: 'The ducks looked sad in the shop.', i: 'It was the swimming teacher. Children learn faster with ducks.' },
  { p: 'cinema', t: 'The cat film', x: 'Last night somebody changed the big film, and 200 people watched a cat sleeping for two hours.', g: 'It is your cat, and it deserves to be famous.', i: 'It was the ticket seller. Most people asked to see it again.' }];
export const MAYBE = ['It was a busy evening. I really can’t remember them.', 'Two people? Maybe. I see hundreds of faces every day.', 'I’m sorry, I started work late yesterday.'];
