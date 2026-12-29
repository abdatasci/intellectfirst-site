# Course settings for IF General English A2 · Video lessons (read by tools/pet-teens/build.py through the build.py link here).
PREFIX = 'ifge-a2'
BOOK = 'b-ifge-a2'
LEVEL_LINE = 'A2 · General English · teens and adults'
WS_TAG = 'IF GENERAL ENGLISH A2'
P2_CHIP = 'Photo talk'
P3_CHIP = 'Discuss and decide'
P3_LANG = 'Useful language: discussing and deciding'
P3_END = ['I agree. / I don’t agree, because…', 'OK, so we choose…']
SPEAK_TITLE = 'Speaking: photos, discussion and opinions'
P2_APP = 'Photo talk'
P3_APP = 'Discuss and decide'
APP_FILE = 'ifge-a2.js'
WRITE_LINES = 12
APP = {'id': 'ifge-a2', 'track': 'general', 'level': 'A2', 'icon': '🎬', 'video': True, 'title': 'IF General English A2 · Video',
       'sub': 'Easy real-world texts, BBC podcasts and short videos',
       'blurb': 'The course you study in class: in each unit an IF text about real research, a BBC Learning English podcast and a TED-Ed video, with the key words, the grammar, speaking and writing around them.'}
APP_HEAD = ('/* IF General English A2 · Video (20 Dec 2026): the app side of the class course in IF Online Classroom (decks ifge-a2-<unit>-<lesson>).\n'
            '   Built by tools/pet-teens/build.py with tools/ifge-a2/course.py — do not edit by hand. Videos and podcasts play from YouTube or the BBC;\n'
            '   the readings are IF Academy\'s own texts written from the facts of the credited originals. All questions are IF Academy\'s own. */\n')

# Student booklet (tools/ifge-a2/booklet.py, a link to tools/pet-teens/booklet.py) -> private-materials/ifge-a2-booklet.pdf
BOOKLET_TITLE = 'IF General English A2'
BOOKLET_BLURB = 'Worksheets for all 10 units and 30 lessons: easy IF texts about real research, BBC podcasts and TED-Ed videos, with key words, grammar, speaking and writing.'
BOOKLET_LEVEL = 'A2 Elementary · teens and adults'

MEDIA_NOTES = {'article': 'Scan the code on page 1 to see the original article at home. It is in harder English: try to find two facts from the IF text.'}

# Director, 29 Dec 2026: no "Word race", Alias, Charades or Memory slides. The clues stay in the printed worksheet only.
# After build.py run the step in tools/slides/play-review.md, which puts "Play & review" on that page. Without it the old slide would come back.
import os as _os
if not _os.environ.get('IF_PLAY_REVIEW'): raise SystemExit('First read tools/slides/play-review.md, then build with IF_PLAY_REVIEW=1 and run the step described there.')
