"""Films and podcasts of the earlier adult lessons (ifge-a1 to ifge-c1). Director, 2 Jan 2027: varied, high-quality official material, British English
first (BBC Learning English, BBC Ideas, BBC World Service, TED, TED-Ed, NASA and other agencies), no mass use of VOA; only the publisher's own player or page.
build.py and booklet.py call apply(UNITS, PREFIX) after loading a course. lessons.json holds, for each lesson with a new item,
the film or podcast and the new tasks; T holds new titles and topics; E holds the sentences elsewhere in a lesson that
spoke about the old BBC / TED-Ed item. Every replacement must be found, otherwise the build stops. Lesson ids never change.
An item with "ok": 0 (pictures not confirmed as the publisher's own) opens on the publisher's page instead of playing inside.
Lessons that are not in lessons.json keep their old item, which only opens on the publisher's own page."""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'lessons.json')))
SERIES = 'VOA Learning English'
# lessons that keep their TED-Ed film and its tasks (director, 1 Jan 2027: quality first, not mostly VOA). TED's policy puts TED-Ed films on YouTube
# under YouTube's standard terms, so they play in YouTube's own player, unchanged, with the publisher's link beside them.
KEEP = set('''a1-7-3 a2-10-3 b2-1-3 b2-11-3 a1-1-3 a1-2-3 a1-4-3 a1-6-3 a1-8-3 a1-9-3 a1-10-3 a2-1-3 a2-3-3 a2-4-3 a2-5-3 a2-6-3 a2-7-3 a2-8-3 b1-2-3 b1-3-3 b1-4-3 b1-6-3 b1-7-3 b1-8-3 b1-9-3 b1-10-3 b2-2-3 b2-3-3 b2-4-3 b2-5-3 b2-6-3 b2-7-3 b2-9-3 b2-12-3 b1p-2-3 b1p-3-3 b1p-4-3 b1p-6-3 b1p-8-3 b1p-9-3 b1p-12-3 c1-4-3 c1-6-3 c1-7-3 c1-8-3 c1-9-3 c1-10-3'''.split())
# TED talks (TED's policy asks a commercial course for a licence): only as an optional link that opens on YouTube (director, 2 Jan 2027)
MORE = {
 'a1-7-3': {'t': "How I beat stage fright", 'by': "TED, Joe Kowan", 'url': 'https://www.youtube.com/watch?v=lq_BVyou38s'},
 'a2-10-3': {'t': "One second every day", 'by': "TED, Cesar Kuriyama", 'url': 'https://www.youtube.com/watch?v=7uN4I1wEOXE'},
 'b2-1-3': {'t': "A simple way to break a bad habit", 'by': "TED, Judson Brewer", 'url': 'https://www.youtube.com/watch?v=-moW9jvvMr4'},
 'b2-11-3': {'t': "How to disagree productively and find common ground", 'by': "TED, Julia Dhar", 'url': 'https://www.youtube.com/watch?v=phgjouv0BUA'},
}
# the BBC podcast lessons: the same episode on BBC Learning English's own YouTube channel, so it plays inside the lesson in YouTube's player.
# A BBC podcast that is not in this list opens on the BBC's own page.
BBC = json.load(open(os.path.join(HERE, 'bbc-youtube.json')))

# id: (new title or None, new topic in the tags or None)
T = {
 'a1-3-3': ('Food in space', 'food and the kitchen'),
 'a2-2-3': ('Hidden sugar', None),
 'b1-5-3': ('Every drop counts', 'water'),
 'b1p-1-3': (None, 'how friends help us'),
 'b1p-10-3': ('The woman behind the Moon landing', 'a great mathematician'),
 'b1p-11-3': ('Your brain under construction', 'the teenage brain'),
 'b1p-5-3': ('What makes it stick?', None),
 'b1p-7-3': ('Sleep on it', 'sleep, memory and learning'),
 'b2-10-3': ('The woman who led the computers', 'Dorothy Vaughan and the human computers'),
 'b2-8-3': ('Journey to the South Pole', 'an expedition today'),
 'c1-1-3': (None, 'languages and thinking'),
 'c1-2-3': ('Pictures of numbers', 'charts, maps and data'),
 'c1-3-3': (None, 'income scams'),
 'c1-5-3': ('Mum, please don’t say that', 'slang and the internet'),
}

# numbers in the film or podcast (b2)
N = {
 'b2-10-3': [['1943', 'the year she began her career as a “human computer”'], ['1949', 'when she was promoted to lead her unit'], ['1958', 'when the organisation became NASA'], ['one small step', 'Neil Armstrong’s words on the Moon, which we hear in the film']],
 'b2-8-3': [['88° South', 'the line that the scientists will follow'], ['750', 'kilometres: the whole drive there and back'], ['10,000', 'feet: the height of the South Pole above the sea'], ['about 1,000', 'beds at McMurdo Station']],
}

# id: [(old text, new text), …] in the blocks and homework that are not media tasks
E = {
 'b1-1-3': [('When did Siffre go into the cave?', 'When did the alarm go off?'), ('Who went into the cave? (not Who did go)', 'Who went to bed late? (not Who did go)'), ('When ___ Michel Siffre go into the cave?', 'When ___ you go to bed last night?'), ('Who ___ the experiment in 1962? (do)', 'Who ___ this experiment last year? (do)'), ('What ___ our body clock? Light and food. (control)', 'What ___ our body clock? A tiny part of the brain. (control)'), ('How ___ did he stay underground?', 'How ___ did you sleep on Sunday? Nine hours.'), ('Would you like to take part in an experiment like Siffre’s?', 'Would you like to spend a week without clocks, phones or daylight? Why or why not?')],
 'b1-5-3': [('and our bodies lose two to three litres every day.', 'and we all need a lot of it: an astronaut uses nearly four litres every day, and the space station cleans and uses almost all of it again.')],
 'b1p-10-3': [('What do you know about Marie Curie?', 'What do you know about the people who sent the first astronauts to the Moon?'), ('What do you think made Marie Curie so successful?', 'What do you think made Katherine Johnson so successful?')],
 'b1p-11-3': [('Scientists say the teenage brain finds time with friends especially rewarding, so shared hobbies are a great way to build friendships.', 'Scientists say the brain keeps developing until our mid-twenties and that everyday experiences can change it, so new hobbies are good for you and for your friendships.')],
 'b1p-7-3': [('Did you know that in 1965 a seventeen-year-old student stayed awake for eleven days? By the second day, his eyes had stopped focusing properly.', 'Did you know that one of the most famous rock songs ever started during a night’s sleep? Keith Richards heard it on his tape recorder the next morning.'), ('Most of us will never try anything like that, but many teenagers still don’t get enough sleep. We need about ten hours a night, but how many of us really get that?', 'Most of us will never write a hit in bed, but we all learn better when we sleep well. So why do so many students stay awake all night before an exam?'), ('While we sleep, the brain cleans away waste that builds up during the day. If we don’t sleep enough, we feel moody and we can’t concentrate in class.', 'Before a lesson, your head should be like a dry sponge. If you don’t sleep enough, it can’t take in anything new, and you feel moody in class.')],
 'b2-10-3': [('What do you know about DNA?', 'Before machines, people did all the calculations for planes and rockets. Who do you think they were?'), ('You took an important photo in your lab but your name was left out of the story for years.', 'You did the calculations for a famous flight but your name was left out of the story for years.'), ('Was it right for Wilkins to show Photo 51 without asking her?', 'Dorothy Vaughan spoke up for the women in her team. Is that part of every leader’s job?'), ('Why is it important for young women to hear stories like Franklin’s?', 'Why is it important for young people to hear stories like Dorothy Vaughan’s?'), ('Without being asked, he showed the photo.', 'Without being asked, she helped the others.')],
 'b2-8-3': [('What made Amundsen’s team successful?', 'What makes an expedition successful?'), ('Was Amundsen’s decision to keep his plan secret fair?', 'Should governments pay for expeditions to places where nobody lives?'), ('Why do you think Amundsen’s team succeeded?', 'The scientists say “better safe than sorry”. When is it right to be that careful, and when is it too much?'), ('Retell the race to the South Pole in eight sentences, using a different reporting verb in each.', 'Report a real expedition or a difficult journey in eight sentences, using a different reporting verb in each.')],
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
            lid = f'{lv}-{les["id"]}'
            if lid in D: lesson(les, lid, lv)
            elif lid in BBC: y = BBC[lid]; les['media'].update(yt=y, bbc=1, url='https://www.youtube.com/watch?v=' + y, short='youtube.com/watch?v=' + y)
            elif lid in KEEP: les['media'].update(ok=1, aid='w', src=les['media']['src'] if 'YouTube' in les['media']['src'] else les['media']['src'] + ' · YouTube')
            if lid in MORE: les['media']['more'] = MORE[lid]
