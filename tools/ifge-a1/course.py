# Course settings for IF General English A1 · Video lessons (read by tools/pet-teens/build.py through the build.py link here).
PREFIX = 'ifge-a1'
BOOK = 'b-ifge-a1'
LEVEL_LINE = 'A1 · General English · teens and adults'
WS_TAG = 'IF GENERAL ENGLISH A1'
P2_CHIP = 'Photo talk'
P3_CHIP = 'Discuss and decide'
P3_LANG = 'Useful language: discussing and deciding'
P3_END = ['I agree. / I don’t agree, because…', 'OK, so we choose…']
SPEAK_TITLE = 'Speaking: photos, discussion and opinions'
P2_APP = 'Photo talk'
P3_APP = 'Discuss and decide'
APP_FILE = 'ifge-a1.js'
WRITE_LINES = 10
APP = {'id': 'ifge-a1', 'track': 'general', 'level': 'A1', 'icon': '🎬', 'video': True, 'title': 'IF General English A1 · Video',
       'sub': 'Very easy real-world texts, BBC podcasts and short videos',
       'blurb': 'The course you study in class: in each unit an IF text about real research, a BBC Learning English podcast and a TED-Ed video, with the key words, the grammar, speaking and writing around them.'}
APP_HEAD = ('/* IF General English A1 · Video (20 Dec 2026): the app side of the class course in IF Online Classroom (decks ifge-a1-<unit>-<lesson>).\n'
            '   Built by tools/pet-teens/build.py with tools/ifge-a1/course.py — do not edit by hand. Videos and podcasts play from YouTube or the BBC;\n'
            '   the readings are IF Academy\'s own texts written from the facts of the credited originals. All questions are IF Academy\'s own. */\n')

# Student booklet (tools/ifge-a1/booklet.py, a link to tools/pet-teens/booklet.py) -> private-materials/ifge-a1-booklet.pdf
BOOKLET_TITLE = 'IF General English A1'
BOOKLET_BLURB = 'Worksheets for all 10 units and 30 lessons: very easy IF texts about real research, BBC podcasts and TED-Ed videos, with key words, grammar, speaking and writing.'
BOOKLET_LEVEL = 'A1 Beginner · teens and adults'

MEDIA_NOTES = {'article': 'Scan the code on page 1 to see the original article at home. It is in difficult English: try to find two numbers from the IF text.'}

# Director, 29 Dec 2026: no "Word race", Alias, Charades or Memory slides. The clues stay in the printed worksheet only.
# After build.py run the step in tools/slides/play-review.md, which puts "Play & review" on that page. Without it the old slide would come back.
import os as _os
if not _os.environ.get('IF_PLAY_REVIEW'): raise SystemExit('First read tools/slides/play-review.md, then build with IF_PLAY_REVIEW=1 and run the step described there.')
