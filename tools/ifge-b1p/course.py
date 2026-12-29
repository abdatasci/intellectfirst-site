# Course settings for IF General English B1+ · Video lessons (read by tools/pet-teens/build.py through the build.py link here).
PREFIX = 'ifge-b1p'
BOOK = 'b-ifge-b1p'
LEVEL_LINE = 'B1+ · General English · teens and adults'
WS_TAG = 'IF GENERAL ENGLISH B1+'
P2_CHIP = 'Photo talk'
P3_CHIP = 'Discuss and decide'
P3_LANG = 'Useful language: discussing and deciding'
P3_END = ['That’s a fair point, but have you thought about…?', 'So are we agreed on…?']
SPEAK_TITLE = 'Speaking: photos, discussion and opinions'
P2_APP = 'Photo talk'
P3_APP = 'Discuss and decide'
APP_FILE = 'ifge-b1p.js'
WRITE_LINES = 20
APP = {'id': 'ifge-b1p', 'track': 'general', 'level': 'B1', 'icon': '🎬', 'video': True, 'title': 'IF General English B1+ · Video',
       'sub': 'Real articles, BBC podcasts and TED-Ed videos',
       'blurb': 'The course you study in class: in each unit an IF version of a real article, a BBC Learning English podcast and a TED-Ed video, with the key words, the grammar, speaking and writing around them.'}
APP_HEAD = ('/* IF General English B1+ · Video (19 Dec 2026): the app side of the class course in IF Online Classroom (decks ifge-b1p-<unit>-<lesson>).\n'
            '   Built by tools/pet-teens/build.py with tools/ifge-b1p/course.py — do not edit by hand. Videos and podcasts play from YouTube or the BBC;\n'
            '   the readings are IF Academy\'s own texts written from the facts of the credited originals. All questions are IF Academy\'s own. */\n')

# Student booklet (tools/ifge-b1p/booklet.py, a link to tools/pet-teens/booklet.py) -> private-materials/ifge-b1p-booklet.pdf
BOOKLET_TITLE = 'IF General English B1+'
BOOKLET_BLURB = 'Worksheets for all 12 units and 36 lessons: IF texts about real research, BBC podcasts and TED-Ed videos, with key words, grammar, speaking and writing.'
BOOKLET_LEVEL = 'B1+ Intermediate Plus · teens and adults'

# Worksheet note under 'The real article' (the PET default says 'written for young people').
MEDIA_NOTES = {'article': 'Scan the code on page 1 to read the original article at home. Compare it with the IF text: what extra details does it give?'}

# Director, 29 Dec 2026: no "Word race", Alias, Charades or Memory slides. The clues stay in the printed worksheet only.
# After build.py run the step in tools/slides/play-review.md, which puts "Play & review" on that page. Without it the old slide would come back.
import os as _os
if not _os.environ.get('IF_PLAY_REVIEW'): raise SystemExit('First read tools/slides/play-review.md, then build with IF_PLAY_REVIEW=1 and run the step described there.')
