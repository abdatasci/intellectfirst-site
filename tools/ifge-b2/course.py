# Course settings for IF General English B2 · Video lessons (read by tools/pet-teens/build.py through the build.py link here).
PREFIX = 'ifge-b2'
BOOK = 'b-ifge-b2'
LEVEL_LINE = 'B2 · General English · teens and adults'
WS_TAG = 'IF GENERAL ENGLISH B2'
P2_CHIP = 'Photo talk'   # no photo talks since 20 Dec 2026: see tasks.py (role-plays and presentations)
P3_CHIP = 'Discuss and decide'
P3_LANG = 'Useful language: discussing and deciding'
P3_END = ['That’s a fair point, but have you thought about…?', 'So are we agreed on…?']
SPEAK_TITLE = 'Speaking: role-plays, discussions and presentations'
P2_APP = 'Photo talk'
P3_APP = 'Discuss and decide'
APP_FILE = 'ifge-b2.js'
WRITE_LINES = 20
APP = {'id': 'ifge-b2', 'track': 'general', 'level': 'B2', 'icon': '🎬', 'video': True, 'title': 'IF General English B2 · Video',
       'sub': 'Real articles, BBC podcasts and TED-Ed videos',
       'blurb': 'The course you study in class: in each unit an IF version of a real article, a BBC Learning English podcast and a TED-Ed video, with the key words, the grammar, speaking and writing around them.'}
APP_HEAD = ('/* IF General English B2 · Video (19 Dec 2026): the app side of the class course in IF Online Classroom (decks ifge-b2-<unit>-<lesson>).\n'
            '   Built by tools/pet-teens/build.py with tools/ifge-b2/course.py — do not edit by hand. Videos and podcasts play from YouTube or the BBC;\n'
            '   the readings are IF Academy\'s own texts written from the facts of the credited originals. All questions are IF Academy\'s own. */\n')

# Student booklet (tools/ifge-b2/booklet.py, a link to tools/pet-teens/booklet.py) -> private-materials/ifge-b2-booklet.pdf
BOOKLET_TITLE = 'IF General English B2'
BOOKLET_BLURB = 'Worksheets for all 12 units and 36 lessons: IF texts about real research, BBC podcasts and TED-Ed videos, with key words, grammar, role-plays, presentations and some writing.'
BOOKLET_LEVEL = 'B2 Upper-intermediate · teens and adults'

# Worksheet note under 'The real article' (the PET default says 'written for young people').
MEDIA_NOTES = {'article': 'Scan the code on page 1 to read the original article at home. Compare it with the IF text: what extra details does it give?'}

# Presentations (director, 20 Dec 2026): what the listeners do during each talk (slide 'Presentation language and feedback', worksheet).
PRES_FEEDBACK = ['Note the speaker’s main point in one sentence.', 'Two stars: write two things that worked well.',
                 'One wish: write one thing that would make it even better.', 'Ask the speaker one real question.']

# Director, 29 Dec 2026: no "Word race", Alias, Charades or Memory slides. The clues stay in the printed worksheet only.
# After build.py run the step in tools/slides/play-review.md, which puts "Play & review" on that page. Without it the old slide would come back.
import os as _os
if not _os.environ.get('IF_PLAY_REVIEW'): raise SystemExit('First read tools/slides/play-review.md, then build with IF_PLAY_REVIEW=1 and run the step described there.')
