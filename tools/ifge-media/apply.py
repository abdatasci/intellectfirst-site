"""Cleared films and podcasts for the earlier adult lessons (ifge-a1 to ifge-c1), 1 Jan 2027.
build.py and booklet.py call apply(UNITS, PREFIX) after loading a course. lessons.json holds, for each of the 87 lessons,
the film or podcast and the new tasks; T holds new titles and topics; E holds the sentences elsewhere in a lesson that
spoke about the old BBC / TED-Ed item. Every replacement must be found, otherwise the build stops. Lesson ids never change.
An item with "ok": 0 (pictures not confirmed as the publisher's own) opens on the publisher's page instead of playing inside.
Lessons that are not in lessons.json keep their old item, which only opens on the publisher's own page."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'lessons.json')))
SERIES = 'VOA Learning English'

# id: (new title or None, new topic in the tags or None)
T = {
 'a1-2-3': ('Where does your family come from?', 'family history'), 'a1-3-3': ('Food in space', 'food and the kitchen'), 'a1-4-3': (None, 'standing, staying and moving'),
 'a1-6-3': ('Music for every child', None), 'a1-7-2': ('What’s your job?', None), 'a1-8-3': ('Two wheels', 'bicycles'), 'a1-9-3': ('Cats and water', 'cats and dogs'),
 'a2-2-3': ('Hidden sugar', None), 'a2-3-3': ('Cities of the future', 'cities then, now and tomorrow'), 'a2-4-3': ('A small chocolate factory', 'making chocolate'),
 'a2-5-2': ('Buying things', 'shopping'), 'a2-5-3': ('Old clothes, new life', None), 'a2-7-3': ('Welcome to the airport', None),
 'b1-5-3': ('Every drop counts', 'water'), 'b1-7-3': ('Built to move', None), 'b1-9-2': (None, 'people of the distant past'), 'b1-9-3': (None, 'building a metro line'),
 'b1p-1-3': ('New country, new friends', None), 'b1p-2-3': ('Secrets of a mummy', None), 'b1p-5-3': ('What makes it stick?', None), 'b1p-6-2': ('Keep talking', 'conversation at the table and after it'),
 'b1p-7-3': ('The sleeping brain', None), 'b1p-10-2': ('Black, white and in danger', 'penguins and the sea'), 'b1p-10-3': ('The woman behind the Moon landing', 'a great mathematician'),
 'b1p-11-3': ('Your brain under construction', 'the teenage brain'),
 'b2-1-3': (None, 'habits and health'), 'b2-2-3': ('Which story is true?', 'real and fake news'), 'b2-3-3': (None, 'specialists and generalists'), 'b2-4-3': (None, 'technology and ethics'),
 'b2-5-3': ('Homesick: building a lost home', 'art, home and memory'), 'b2-6-2': (None, None), 'b2-7-2': ('Lucky food', None), 'b2-7-3': ('Mind over matter', 'the mind, the body and belief'),
 'b2-8-3': ('Journey to the South Pole', 'an expedition today'), 'b2-9-2': (None, None), 'b2-9-3': (None, None), 'b2-10-3': ('The woman who led the computers', 'Dorothy Vaughan and the human computers'),
 'b2-11-3': (None, None), 'b2-12-3': ('Taller than the truth', 'an American tall tale'),
 'c1-2-3': ('Pictures of numbers', 'charts, maps and data'), 'c1-3-3': (None, 'income scams'), 'c1-9-2': ('A quieter city', None),
}

# numbers in the film or podcast (b2)
N = {
 'b2-1-3': [['70%', 'how much higher the risk of diabetes is in the first six years after giving up smoking'], ['10', 'years until the risk is back to normal'],
            ['18%', 'how much the risk of death from heart disease rises with each daily hour of television'], ['3', 'the first years, when the risk of diabetes is highest']],
 'b2-4-3': [['June 28', 'the day the handbook came out'], ['about 10 years', 'how long ago the discussions became more serious'],
            ['2019', 'the year the programme was officially created'], ['about 270', 'people who joined the meeting in Rome']],
 'b2-6-2': [['1910', 'the year the museum opened'], ['$73 million', 'the cost of the changes'], ['more than 250', 'Congolese people who were shown to visitors there'], ['80%', 'the part of African art that is in Europe, according to the director']],
 'b2-7-3': [['4', 'emotions named at the start: fear, anger, hate and sadness'], ['2', 'studies, each with a different kind of brain imaging'],
            ['first person', '“I”: how we usually talk to ourselves'], ['third person', 'your own name, “he” or “she”: how the psychologist talks to himself']],
 'b2-8-3': [['88° South', 'the line that the scientists will follow'], ['750', 'kilometres: the whole drive there and back'], ['10,000', 'feet: the height of the South Pole above the sea'], ['about 1,000', 'beds at McMurdo Station']],
 'b2-10-3': [['1943', 'the year she began her career as a “human computer”'], ['1949', 'when she was promoted to lead her unit'], ['1958', 'when the organisation became NASA'], ['one small step', 'Neil Armstrong’s words on the Moon, which we hear in the film']],
}

# id: [(old text, new text), …] in the blocks and homework that are not media tasks
E = {
 'a1-4-3': [('The change in Seattle started ___ 2016.', 'My English course started ___ 2026.')],
 'a1-5-2': [('Neil ___ like rocket.', 'Nick ___ like rocket.')],
 'a2-4-3': [('I learned that the first chocolate was a bitter drink with chili peppers. I also learned that a man called Daniel Peter made the first milk chocolate.', 'It was about Ben, who makes chocolate in his basement. I learned that he only uses cocoa beans and sugar. He didn’t go to a chocolate school: he used the internet and old books.'),
            ('The most surprising fact was that the Aztecs used cacao beans as money. I didn’t know that!', 'The most surprising fact was that he made his first chocolate in his kitchen and won a prize. I didn’t know that was possible!')],
 'b1-1-3': [('When did Siffre go into the cave?', 'When did the alarm go off?'), ('Who went into the cave? (not Who did go)', 'Who went to bed late? (not Who did go)'),
            ('When ___ Michel Siffre go into the cave?', 'When ___ you go to bed last night?'), ('Who ___ the experiment in 1962? (do)', 'Who ___ this experiment last year? (do)'),
            ('What ___ our body clock? Light and food. (control)', 'What ___ our body clock? A tiny part of the brain. (control)'), ('How ___ did he stay underground?', 'How ___ did you sleep on Sunday? Nine hours.'),
            ('Would you like to take part in an experiment like Siffre’s?', 'Would you like to spend a week without clocks, phones or daylight? Why or why not?')],
 'b1-3-3': [('Which tip from the video would help you most?', 'What can we learn from the two sportswomen in the film?'),
            ('The video shows that practising under pressure and taking deep breaths can help a lot.', 'The athletes in the film had terrible injuries, but they worked hard and came back stronger. Students can learn to think in the same way.')],
 'b1-4-3': [('Which tip from the video will you try first?', 'Why do people forget their New Year’s promises after a few months?')],
 'b1-5-2': [('What do you think about the story of the “Jim Twins”?', 'What makes us who we are: our genes or the place where we grow up?')],
 'b1-5-3': [('and our bodies lose two to three litres every day.', 'and we all need a lot of it: an astronaut uses nearly four litres every day, and the space station cleans and uses almost all of it again.')],
 'b1-9-3': [('Also, cost. Although a metro is very expensive to build, it lasts for more than a hundred years.', 'Also, cost. A metro is very expensive to build, and the film shows that small shops can lose half of their business during the work. However, it lasts for more than a hundred years.'), ('However, my own idea is that small towns', 'My own idea is that small towns')],
 'b1-7-3': [('the video explains that some modern towers use a heavy damper that moves against the building’s movement, so they are safer than we might think.', 'the film explains that one modern tower has large steel parts that take in the energy of an earthquake, so it may be safer than we think.')],
 'b1-9-2': [('Do you think the Silurian hypothesis is possible?', 'What could scientists learn about you from your bones and your rubbish?')],
 'b1-10-3': [('The video explains that young children can use both sides of the brain for language, so they often learn more naturally.', 'The film is about people who learnt two languages as children. When they are older, they can change from one task to another faster than other people.'),
             ('The video says that a bilingual brain stays healthier for longer.', 'The film says that two languages may help to protect the brain.')],
 'b1p-6-3': [('Finally, try to stay in the shade in the middle of the day, and wear a hat and sunglasses.', 'Finally, try to stay in the shade in the middle of the day, and check the label: some sun creams can damage coral, so scientists are studying seaweed as a safer idea.')],
 'b1p-10-2': [('Becca, whose favourite animal is the panda, asked the question.', 'Bella, whose favourite animal is the panda, asked the question.'), ('Which fact from the podcast was most interesting?', 'Which fact from the film worried you most?')],
 'b1p-10-3': [('What do you know about Marie Curie?', 'What do you know about the people who sent the first astronauts to the Moon?'), ('What do you think made Marie Curie so successful?', 'What do you think made Katherine Johnson so successful?')],
 'b1p-11-3': [('Scientists say the teenage brain finds time with friends especially rewarding, so shared hobbies are a great way to build friendships.', 'Scientists say the brain keeps developing until our mid-twenties and that everyday experiences can change it, so new hobbies are good for you and for your friendships.')],
 'b2-1-3': [('The video says intentions alone often fail. Why do you think that is?', 'Many people who give up smoking start to eat more. Why is it so common to swap one habit for another?')],
 'b2-4-3': [('Would you pull the switch? Would you push the man? Why is it different?', 'Should technology companies build something just because they can? Who should say no?'),
            ('Are thought experiments like this useful, or just games?', 'Should religious leaders and philosophers advise technology companies? Why or why not?'),
            ('I wouldn’t push him unless there was no other way.', 'I wouldn’t use it unless there was no other way.'), ('Suppose you were on the bridge. What would you do?', 'Suppose a machine could read your mind. What would you do?')],
 'b2-7-3': [('Have you heard of the placebo effect? What do you know about it?', 'A placebo is a fake treatment, yet some people feel better after one. How is that possible?'),
            ('How much can the mind influence the body?', 'How much can the way we talk to ourselves change how we feel?')],
 'b2-8-3': [('What made Amundsen’s team successful?', 'What makes an expedition successful?'), ('Was Amundsen’s decision to keep his plan secret fair?', 'Should governments pay for expeditions to places where nobody lives?'),
            ('Why do you think Amundsen’s team succeeded?', 'The scientists say “better safe than sorry”. When is it right to be that careful, and when is it too much?'),
            ('Retell the race to the South Pole in eight sentences, using a different reporting verb in each.', 'Report a real expedition or a difficult journey in eight sentences, using a different reporting verb in each.')],
 'b2-10-3': [('What do you know about DNA?', 'Before machines, people did all the calculations for planes and rockets. Who do you think they were?'),
             ('You took an important photo in your lab but your name was left out of the story for years.', 'You did the calculations for a famous flight but your name was left out of the story for years.'),
             ('Was it right for Wilkins to show Photo 51 without asking her?', 'Dorothy Vaughan spoke up for the women in her team. Is that part of every leader’s job?'),
             ('Why is it important for young women to hear stories like Franklin’s?', 'Why is it important for young people to hear stories like Dorothy Vaughan’s?'),
             ('Without being asked, he showed the photo.', 'Without being asked, she helped the others.')],
 'b2-12-3': [('A theatre group is putting on the myth of Orpheus for teenagers and wants to change one thing.', 'A theatre group is putting on the story of Pecos Bill for teenagers and wants to change one thing.'),
             ('tell it from Eurydice’s point of view', 'tell it from Sue’s point of view'),
             ('Why do you think Orpheus looked back? Would you have done the same?', 'Why do people enjoy stories that they know can’t be true?'), ('Is the myth mostly about love, trust or temptation?', 'What does the story tell us about the people who first told it?'),
             ('Why do you think artists keep retelling this myth?', 'When does a small exaggeration become a lie?'), ('I think he looked back because…', 'I think people enjoy them because…'), ('If I had been him, I would…', 'If I had been Bill, I would…'),
             ('He was about to reach the daylight when he turned.', 'She was about to get on the horse when he warned her.'), ('He promised that he would not look back.', 'He promised that he would help them.')],
 'c1-5-2': [('The radio presenter in today’s podcast says that the real skill of conversation is not talking but listening.', 'The advice in today’s podcast is to “become a student”: let the other person teach you something.')],
 'c1-8-2': [('Why do you think the white paint has been so successful?', 'Whose job is it to check on older people during a heatwave: families, neighbours or the council?'),
            ('A housing trust in India has used this method in poor neighbourhoods, where it can lower room temperatures by up to four degrees. Because the trust pays most of the cost, even the poorest families can afford it, and a similar scheme could work here.', 'Light surfaces send back much of the sun’s heat, so the rooms below stay cooler. The work is quick and cheap, and volunteers could help to do it.'),
            ('so that older and low-income residents have somewhere cool to spend the hottest hours.', 'so that older and low-income residents have somewhere cool to spend the hottest hours. This could save lives: according to a recent podcast, more than 70,000 people died in the European heatwave of 2003, and people over 65 are most at risk.')],
 'c1-9-2': [('Would added sounds really help in a noisy park, or would they annoy people?', 'Should every city have a quiet garden where noise is not allowed? Who would follow the rule?')],
 'c1-9-3': [('Are artificial “trees” like Singapore’s a good idea or just a tourist attraction?', 'Is a title such as “Tree City” a good way to make towns plant more trees, or just good publicity?'),
            ('Trees soak up stormwater, filter toxins and trap pollution, and their shade keeps buildings cool. In 1870s Manhattan, where few trees grew outside the parks, buildings absorbed up to nine times more solar radiation during deadly heatwaves. Trees also help our minds: hospital patients with a view of trees recover faster than those facing a brick wall.', 'Their leaves take dust out of the air, they turn carbon dioxide into oxygen, and their shade keeps streets cool. A walk under old trees can also be the calmest part of a busy day.'),
            ('The ancient city of Uruk cut down its trees to grow more crops, and its soil became too salty to farm. Anuradhapura protected its trees and grew to more than twice Uruk’s size. Modern Singapore has planted over 1.2 million trees while remaining one of the most crowded places on Earth.', 'More than 3,000 towns in the United States hold the title “Tree City”. To earn it, a town must spend at least two dollars a year on trees for every resident, and in Vienna, Virginia, the workers try to replace each tree they have to cut down. Business gains, too: people stay longer and spend more in shopping streets with trees.'),
            ('However, history suggests that this is a false choice.', 'However, experience suggests that this is a false choice.')],
}
NAMES = [(r'\bNeil\b', 'Nick'), (r'\bBeth\b', 'Bella'), (r'\bGeorgie\b', 'Gina'), (r'\bBecca\b', 'Bella'), (r'\bPhil\b(?! (?:Hearing|Desforges))', 'Paul')]

def _names(o):
    if isinstance(o, str):
        for a, b in NAMES: o = re.sub(a, b, o)
        return o
    if isinstance(o, (list, tuple)): return [_names(x) for x in o]
    return {k: _names(v) for k, v in o.items()} if isinstance(o, dict) else o

MT = ('media', 'mc', 'tf', 'pairs', 'numbers')
def _film(o):
    if isinstance(o, str): return re.sub(r'\b([Tt])he video\b(?! (?:call|game))', r'\1he film', o)
    if isinstance(o, (list, tuple)): return [_film(x) for x in o]
    return {k: _film(v) for k, v in o.items()} if isinstance(o, dict) else o

def _edit(les, lid):
    """the sentences of E, in every block that is not a media task, and in the homework"""
    left = {a for a, _ in E.get(lid, [])}
    def go(o):
        if isinstance(o, str):
            for a, b in E.get(lid, []):
                if a in o: left.discard(a); o = o.replace(a, b)
            return o
        if isinstance(o, (list, tuple)): return [go(x) for x in o]
        return {k: go(v) for k, v in o.items()} if isinstance(o, dict) else o
    les['blocks'] = [go(b) for b in les['blocks']]; les['homework'] = go(les['homework'])
    if left: raise SystemExit(f'ifge-media: {lid}: text not found: {left}')

def lesson(les, lid, lv):
    d = json.loads(json.dumps(D[lid])); d['tf'] = [[s, a, (lambda x: x[:1].upper() + x[1:])(re.sub(r'^(True|False):? ?', '', w))] for s, a, w in d['tf']]; pod = d['type'] == 'podcast'; low = lv in ('a1', 'a2'); title, topic = T.get(lid, (None, None))
    was = les['media']['type']
    _edit(les, lid)
    B = []
    for b in les['blocks']:
        t, ex = b['t'], b['part'].split()[0]
        if t == 'media':
            B.append(dict(b, part='Listen' if pod else 'Watch', ex='Listening' if pod else 'Watching', title='Listen: the podcast' if pod else 'Watch: the film', instr=d['ins'], note=note(d))); continue
        if t == 'numbers':
            w = 'Listen' if pod else 'Watch'
            B.append(dict(b, part=w, ex=w + 'ing', title='Numbers in the podcast' if pod else 'Numbers in the film', instr=f'What do these numbers refer to? {w} again and complete the notes.', items=N[lid])); continue
        if t in ('tf', 'mc', 'pairs'):
            g = 'g' in d; w = 'Listen' if pod else 'Watch'
            if (t == 'mc' and len(b['items']) == 1) or (t == 'tf' and ex == 'Before'):       # the guess before the film or podcast
                p = 'Before you ' + w.lower()
                if g: B.append(dict(t='mc', part=p, ex='Prediction', title='Guess first', instr=f'Guess the answer. Then {w.lower()} and check.', items=[d['g']]))
                elif low: B.append(dict(t='tf', part=p, ex='Prediction', title='Guess first', instr='Before you watch, write T (true) or F (false). After the film, check.', items=d['tf']))
                else: B.append(dict(t='tf', part=p, ex='Prediction', title='Guess first: true or false?', instr='Before you watch, write T (true) or F (false). After the film, check.', items=d['tf']))
            elif t == 'mc':
                B.append(dict(t='mc', part=w, ex=w + 'ing', title=f'{w} for detail', instr=f'{w} again. Choose the correct answer: A, B or C.', items=d['mc']))
            elif g: B.append(dict(t='tf', part=w, ex=w + 'ing', title='True or false?', instr=f'{w} to the end. Write T (true) or F (false). Correct the false sentences.', items=d['tf']))
            else: B.append(dict(t='pairs', part=w, ex=w + 'ing', title='Explain the pairs', instr=f'{w} again. Explain each pair to your partner. Then check.', items=d['pairs']))
            continue
        if ex == 'Before': b = dict(b, part='Before you ' + ('listen' if pod else 'watch'))
        if t == 'words': b = dict(b, title='Key words', instr=re.sub(r' You will hear .*$', '', b['instr']))
        B.append(b)
    if not pod: B = [b if b['t'] in MT else _film(b) for b in B]
    les['blocks'] = _names(B); les['lang'] = _names(les['lang'])
    if title: les['title'] = title
    les['lead'] = d['lead']; les['kind'] = 'Podcast lesson' if pod else 'Film lesson'
    if les.get('art') in ('podcast', 'video') or was != d['type']: les['art'] = d['type']
    tg = les['tags'].split(' · '); tg[0] = 'a real podcast' if pod else 'a real film'
    if topic: tg[1] = topic
    les['tags'] = ' · '.join(tg)
    g = list(les['goals'])
    g[0] = {(1, 1): 'follow a real podcast in clear, slow English', (1, 0): 'understand the main ideas of a short real film'}.get((low, pod)) or ('follow a real podcast and note the main ideas' if pod else 'understand the main ideas and details of a real film')
    g[1] = re.sub(r'(words(?: and phrases)?) from the (?:podcast|video|story)', r'\1 about the topic', g[1])
    les['goals'] = _names(g)
    h = [x.replace('Do the Video lesson', 'Do the Podcast lesson' if pod else 'Do the Film lesson') for x in les['homework']]
    if not pod: h = [x.replace('Do the Podcast and Grammar', 'Do the Film and Grammar') for x in h]
    les['homework'] = _names(h)
    # the topic words of the lesson's old lang / skills line stay; the medium may change
    if was != d['type']: les['skills'] = les['skills'].replace('listening', '\0').replace('Listening', '\1').replace('\0', 'listening').replace('\1', 'Listening')
    url = d['page'] if pod else 'https://www.youtube.com/watch?v=' + d['yt']
    les['media'] = {'type': d['type'], 'title': d['title'], 'src': d['src'] + ('' if pod else ' · YouTube'), 'url': url, 'aid': 'l' if was == 'podcast' else 'w', 'short': url.replace('https://www.', '').replace('https://', ''), 'ok': d.get('ok', 1),
                    **({'page': d['page'], 'mp3': d['mp3'], 'series': SERIES} if pod else {'yt': d['yt']}), **({'cl': d['cl']} if d.get('cl') else {})}

def clock(s): return f'{s // 60}:{s % 60:02d}'
def note(d):
    pod = d['type'] == 'podcast'; w = 'Listen' if pod else 'Watch'
    s = f'Scan the code on page 1. The {"podcast" if pod else "film"} is about {words_(d["min"])} long. '
    if d.get('cl'): s += f'{w} to these parts: ' .replace('Watch to', 'Watch') + ' and '.join(f'{clock(a)}–{clock(b)}' for a, b in d['cl']) + '.'
    else: s += f'{w} once for the main idea.' if pod else 'Watch once without writing.'
    return s
def words_(m):
    n = int(m.split()[0]); return 'one minute' if n == 1 else f'{n} minutes'

def apply(units, prefix):
    lv = prefix.replace('ifge-', '')
    if not prefix.startswith('ifge-'): return
    for M in units:
        if getattr(M, '_cleared', 0): continue
        M._cleared = 1
        for les in M.LESSONS:
            if f'{lv}-{les["id"]}' in D: lesson(les, f'{lv}-{les["id"]}', lv)
