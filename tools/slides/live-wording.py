#!/usr/bin/env python3
"""The editable decks of Teens B2–C1 are older than the online lessons on a few slides. This puts the online wording into them, and
   repairs places where a space or a gap was lost ("putting offa task", "their windows as a .").
     python3 -I live-wording.py <folder with teens-b2-*.pptx> <donor deck 5-1> <out folder>        run it once on the decks before larger-text.py"""
import sys, os, re, copy, glob, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pptx import Presentation
from pptx.util import Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR
from pptx.oxml.ns import qn
from pptx.shapes.autoshape import Shape
T = importlib.import_module('larger-text'); F = importlib.import_module('flashcards-large'); IN = 914400

LOST = [(r'\boff(a|an|to|is|by|until|till|teenagers)\b', r'off \1'), (r'\bstuff(in|about)\b', r'stuff \1'), (r'\bgoingto\b', 'going to'), (r'\boff(the|when)\b', r'off \1'), (r'\b(off|well-off)\((?=(?:phr|adj))', r'\1 (')]
SAY = {      # deck: [(old, new)] in any text of the deck
 '2-3': [('across their windows as a .', 'across their windows as a ______ .'), ('part of the general of his students', 'part of the general ______ of his students')],
 '3-2': [('writes all her books .', 'writes all her books ______ .')], '6-3': [('had to declare .', 'had to declare ______ .')],
 '4-5': [('Have you ever believed a fake photo?', 'Do you trust a photo more than a written story?'), ('Do you edit photos before posting them?', 'How many photos do you take on a normal day?'), ('Can you tell when a picture is AI-generated?', 'Which app do you open first in the morning?'),
  ('Speak up: Debate — AI images should be labelled by law', 'Speak up: Debate — Schools should teach fact-checking'), ('Team A supports the law, Team B is against. Each team gives 3 arguments and 1 rebuttal.', 'Team A is for the idea, Team B is against. Each team gives 3 arguments and 1 rebuttal.'),
  ('Fake news and elections', 'Time in the timetable'), ("Artists' jobs", 'Who should teach it?'), ('Freedom of expression', 'Skills for life'), ('Who checks the labels?', 'Parents’ role'),
  ("What do you check to decide the 'veracity' of a story?", 'Which is worse: a ‘hoax’ that makes people laugh or one that scares them?'), ("Have you ever heard about a famous 'hoax'?", 'When did you last feel ‘overwhelmed’ by news or notifications? What did you do?'), ("Is a filtered selfie still 'authentic'?", 'Which famous object would you love to see in its ‘authentic’ form, not on a screen?'), ("Are AI images made with 'ill-intent' or just for fun?", 'Can you think of something that happened ‘ironically’ to you or a friend?'),
  ('Which fact in the article surprised you most?', 'Which example from the article would fool your parents or grandparents most easily? Why?'), ('Should AI images have watermarks by law?', 'Should a photo prize be taken back if the winner secretly used AI? Why (not)?'), ('How will fake images change the news?', 'Which is more dangerous: a fake photo of a famous person or of a news event?'), ('Which checking method will you use?', 'What would you do first if a realistic fake photo of you went round your school?'),
  ('“AI-generated images should be labelled by law”', '“Newspapers should never use AI-made pictures”'), ('It stops hoaxes spreading so quickly', 'Readers could be misled'), ('People deserve to know the veracity', 'It damages trust in real photos'), ('It protects people from deepfakes', 'Photographers lose work'), ('Artists could still create freely', 'Real photos show real events'), ('It’s very hard to enforce worldwide', 'A clear label is enough'), ('Labels and watermarks can be removed', 'AI pictures can explain big ideas'), ('It could limit creativity', 'It’s cheaper for small newspapers'), ('Users should learn to fact-check instead', 'Drawings were never ‘real’ either'),
  ('thinks it’s easy to tell real from fake', 'has a photo they would never post')]}
B45 = ['authentic', 'hoax', 'ill-intent', 'ironically', 'overwhelmed', 'rendering', 'supposedly', 'veracity', 'watermark']
R45 = ['Although the analyst was |supposedly| an expert in Leonardo da Vinci, he was unable to detect that the painting was fake.', 'The apparent discovery of a new Leonardo da Vinci painting turned out to be a |hoax|.', 'The |veracity| of his whole story was in question when they realised he got some key details wrong.', '|Ironically|, the politician who tried to ban drugs in his town was caught taking drugs himself.', 'The photo had a |watermark| on it identifying the source as Burkman Images.', 'The team was so |overwhelmed| by work that they all had to work over the weekend to get it done.', 'Computer security is important for companies which can become the targets of hackers with |ill-intent|.', 'The jeweller checked the piece and confirmed it really was an |authentic| diamond.', 'The artist’s |rendering| of the cat’s fur was incredible – you could almost imagine it was a real cat.']
I45 = 'Part B: Complete the gaps with the words in the box. In some cases, the form of the word will need to change.'
ROWS = {      # (deck, slide online): instruction, word bank, rows, answers come with clicks, columns
 ('4-5', 16): (I45, B45, R45, False, 1), ('4-5', 17): (I45, B45, R45, True, 1),
 ('2-3', 15): ('', ['colonies', 'debilitating', 'edification', 'flee', 'inflicted', 'masochist', 'precaution', 'venomous'], ['The |venomous| snake was caught by the snake-catcher before it could do any harm.', 'The effects of the illness were |debilitating| on the elderly man, so he needed home visits from a nurse.', 'In my opinion, only a |masochist| would sign up for a marathon. It’s too brutal on the body.', 'They put boards across their windows as a |precaution| against the storm.', 'He was forced to |flee| the country after receiving threats against his life.', 'Insects that live in |colonies| are also known as social insects.', 'The karate instructor wanted to be part of the general |edification| of his students.', 'The high inflation |inflicted| economic pain on low-income earners.', 'Pictures: |1 creepy-crawlies · 2 predators · 3 veins · 4 swelling · 5 vomit · 6 nausea · 7 lizard · 8 squeamish|'], True, 1),
 ('3-5', 20): ('', ['blanked on', 'cheat-sheet', 'cram', 'favoured', 'go with my gut', 'likelihood', 'misread', 'recap', 'skim'], ['The hotel was |favoured| by visiting celebrities.', 'I’ve written up a |cheat-sheet| for the exam to make sure I’ve got the important stuff in one place.', 'I can’t go out tonight. I have to |cram| for an exam tomorrow.', 'Both job offers are good. But I’m going to |go with my gut| and choose Acme.', 'The |likelihood| of snow tomorrow is high.', 'The movie stars that guy – what’s his name? I’ve completely |blanked on| his name right now.', 'Don’t read the whole article. Just |skim| it and tell me if our company is mentioned.', 'The CEO couldn’t attend the meeting, so he asked his assistant to give him a |recap|.', 'I |misread| the date and went to the appointment a day early.'], True, 1),
 ('6-1', 16): ('', ['ad nauseam', 'aesthetically', 'brute-force', 'compelling', 'earworms', 'humming', 'irresistibly', 'susceptibility', 'unconsciously'], ['|unconsciously|', '|aesthetically|', '|compelling|', '|susceptibility|', '|brute-force|', '|irresistibly|', '|ad nauseam|', '|earworms|', '|humming|'], True, 2)}
CARDS = [('A1', 'A shark swimming down a flooded motorway after a hurricane', 'FAKE', 'The shark was cut from an old photo and pasted in. The same picture comes back after almost every big storm.'), ('B1', 'A giant container ship stuck sideways across the Suez Canal', 'REAL', 'The Ever Given, March 2021. It blocked one of the world’s busiest canals for six days.'),
 ('A2', 'Black smoke rising next to the Pentagon, shared by ‘news’ accounts', 'FAKE', 'An AI-generated image (May 2023). It still made US share prices dip for a few minutes.'), ('B2', 'A blood-red waterfall pouring out of a glacier in Antarctica', 'REAL', 'Blood Falls: very salty water full of iron turns red when it meets the air.'),
 ('A3', 'A huge storm cloud swirling over the Statue of Liberty during Hurricane Sandy', 'FAKE', 'Two photos put together: a storm over the American Midwest plus the New York skyline.'), ('B3', 'A bright bubblegum-pink lake right next to the ocean in Australia', 'REAL', 'Lake Hillier: tiny algae and bacteria turn the salty water pink.')]

def every(sl): return [s for s, _, _ in T.leaves(sl.shapes)]
def swap(s, new, k=0):
    P = s.text_frame.paragraphs; r = T.runs(P[k]); r[0].text = new; [setattr(x, 'text', '') for x in r[1:]]
def fix(sl, pairs):
    """Changes the words inside the runs, so that colour and size stay; returns how many places changed."""
    n = 0
    for s in every(sl):
        for i, p in enumerate(s.text_frame.paragraphs):
            t = ''.join(r.text for r in p.runs)
            for a, b in pairs:
                if a in t:
                    x = [r for r in p.runs if a in r.text]; n += 1
                    if x: x[0].text = x[0].text.replace(a, b)
                    else: assert t.strip() == a, (t, a); swap(s, b, i)
                    t = ''.join(r.text for r in p.runs)
            for r in p.runs:
                y = r.text
                for a, b in LOST: y = re.sub(a, b, y)
                if y != r.text: r.text = y; n += 1
    return n

def donors():
    P = Presentation(sys.argv[2]); D = {}
    for sl in P.slides:
        if any(s.name == 'ANS_00' and s.has_text_frame for s in sl.shapes) and any(s.name == 'OUT_05a' for s in sl.shapes) and any(s.has_text_frame and s.text_frame.text == 'Focus on vocabulary: answers' for s in sl.shapes):
            S = list(sl.shapes); i = next(i for i, s in enumerate(S) if s.name == 'ANS_00'); D.update(card=S[i - 3], num=S[i - 2], ask=next(S[k - 1] for k, s in enumerate(S) if s.name == 'ANS_01'), say=next(s for s in S if s.name == 'ANS_01'), bank=next(s for s in S if s.has_text_frame and s.text_frame.text.startswith('WORD')), chip=next(s for s in S if s.name == 'OUT_05a'))
        t = next((s for s in sl.shapes if s.has_text_frame and s.text_frame.text.startswith('In pairs, discuss') or s.has_text_frame and s.text_frame.text.startswith('Join the two') or s.has_text_frame and s.text_frame.text.startswith('Part B: ')), None)
        if t is not None and 'lead' not in D: D['lead'] = t
    return D
class Page:
    def __init__(self, sl, D):
        self.sl, self.D, self.n, self.ids = sl, D, 100, []
        for s in list(sl.shapes):
            if s.top is not None and s.top > 1.2 * IN and not (s.has_text_frame and s.text_frame.text.startswith('ONLINE')) and not (s.shape_type == 6 and s.top > 5.9 * IN) and s.top < 6.9 * IN and s.width < 13 * IN and not s.name.startswith('Oval') and s.height > .06 * IN and not (s.has_text_frame and s.top < 1.25 * IN): s._element.getparent().remove(s._element)
        self.tm = sl._element.find(qn('p:timing'))
        if self.tm is not None: sl._element.remove(self.tm)
    def put(self, k, x, y, w, h, t=None, name=None):
        e = copy.deepcopy(self.D[k]._element); self.n += 1; e.xpath('.//p:cNvPr')[0].set('id', str(self.n)); self.sl.shapes._spTree.append(e); s = Shape(e, self.sl.shapes); s.left, s.top, s.width, s.height = [int(v * IN) for v in (x, y, w, h)]; s.name = name or f'Text {self.n}'
        if t is not None: swap(s, t)
        return s
def rows(sl, D, lead, bank, R, ans, cols):
    g = Page(sl, D); y = 1.3
    if lead: g.put('lead', .55, y, 12.0, .3, lead); y += .42
    b = g.put('bank', .55, y, 1.05, .42); x = 1.75
    for i, w in enumerate(bank):
        k = .5 + .105 * len(w)
        if x + k > 12.78: x = 1.75; y += .5
        g.put('chip', x, y, k, .42, w, f'BANK_{i:02d}'); x += k + .1
    y += .58; cw = 12.23 if cols == 1 else 6.03; h = min(.48, (6.85 - y) / math_rows(R, cols) - .06)
    for i, r in enumerate(R):
        a, w, z = r.split('|'); cx = .55 + (i % cols) * 6.2; cy = y + (i // cols) * (h + .06); g.put('card', cx, cy, cw, h, name=f'Shape {i}'); g.put('num', cx + .1, cy + (h - .3) / 2, .3, .3, str(i + 1)); s = g.put('ask', cx + .52, cy + .02, cw - .62, h - .04); q = T.runs(s.text_frame.paragraphs[0]); assert len(q) == 3; q[0].text, q[1].text, q[2].text = a, '______', (' ' if z[:1] in ('.', ',') else '') + z
        if ans:
            s = g.put('say', cx + .52, cy + .02, cw - .62, h - .04, name=f'ANS_{i:02d}'); q = T.runs(s.text_frame.paragraphs[0]); assert len(q) == 3, [x.text for x in q]; q[0].text, q[1].text, q[2].text = a, w, z; g.ids.append(s.shape_id)
    if ans: sl._element.append(F.timing(g.ids))
def math_rows(R, cols): return -(-len(R) // cols)
def boxes(sl):
    """Warm up of 4.5: three questions, each with its pictures."""
    X = [s for s in sl.shapes if s.has_text_frame and s.top > 1.6 * IN and s.text_frame.text.strip() and not s.text_frame.text.startswith('ONLINE')]; big = [s for s in X if s.height > .5 * IN]; long = next(s for s in X if s not in big); long._element.getparent().remove(long._element)
    for i, (s, (a, b)) in enumerate(zip(big, (('Pictures A, B, C', 'Which one of these people was AI-generated?'), ('Picture D', 'In what season of the year was this photo of the Pope probably taken?'), ('Picture E', 'This photo is connected to a news story about radiation-affected flowers. In which decade did this happen?')))):
        bar = next(q for q in sl.shapes if q.width < .1 * IN and abs(q.top - s.top) < 9000); bar.top = s.top = int((1.8 + i * .9) * IN); bar.height = s.height = int(.75 * IN); swap(s, a + ':  '); r = T.runs(s.text_frame.paragraphs[0])[0]; e = copy.deepcopy(r._r); r._r.addnext(e); r.font.bold = True; r.font.color.rgb = RGBColor(0x2B, 0x5B, 0xA8); s.text_frame.paragraphs[0].runs[1].text = b
def verdict(prs, sl, at):
    """Fact-check challenge of 4.5: six stories on two slides, the verdict comes with a click."""
    fix(sl, [('SPEAKING · INFORMATION GAP', 'SPEAKING · FACT-CHECK CHALLENGE'), ('Real or fake? The viral flood photo', 'Real or fake? You decide'), ('Ask questions to complete your card. Use ‘Is there…?’ / ‘Is it…?’', 'A reads a story. B asks two questions, then votes: real or fake? Then swap. One point for each right verdict.')])
    for s in list(sl.shapes):
        if s.shape_type == 6 and 1.8 * IN < s.top < 5 * IN: s._element.getparent().remove(s._element)
    tm = sl._element.find(qn('p:timing')); sl._element.remove(tm) if tm is not None else None; two = T.Y.clone(prs, sl, at)
    def box(s2, x, y, w, h, fill, form=MSO_SHAPE.RECTANGLE):
        s = s2.shapes.add_shape(form, *[int(v * IN) for v in (x, y, w, h)]); s.shadow.inherit = False; s.line.fill.background(); s.fill.solid(); s.fill.fore_color.rgb = RGBColor.from_string(fill); f = s.text_frame; f.word_wrap = True; f.vertical_anchor = MSO_ANCHOR.MIDDLE; return s
    def say(s, L, left=True):
        p = s.text_frame.paragraphs[0]; p.alignment = 1 if left else 2
        for t, z, b, c, it in L: r = p.add_run(); r.text = t; r.font.size = Pt(z); r.font.bold = b; r.font.italic = it; r.font.name = 'Calibri'; r.font.color.rgb = RGBColor.from_string(c)
    for s2, C, k in ((sl, CARDS[:4], 1), (two, CARDS[4:], 2)):
        ids = []; T.Y.part(s2, k)
        for i, (n, t, v, why) in enumerate(C):
            x, y, h = .55 + (i % 2) * 6.23, 1.9 + (i // 2) * 2.02, 1.92; box(s2, x, y, 6.03, h, 'FFFFFF').name = f'Card {n}'; a = box(s2, x, y, .8, h, '1F4FB0' if n[0] == 'A' else 'C6951F'); a.name = f'No {n}'; say(a, [(n, 24, True, 'FFFFFF', False)], False)
            a = box(s2, x + .85, y + .04, 5.13, .8, 'FFFFFF'); a.name = f'Story {n}'; say(a, [(t, 20, True, '16213F', False)]); a = box(s2, x + .85, y + .86, 5.13, 1.02, 'FFFFFF'); a.name = f'Vote {n}'; say(a, [('Real or fake? Ask, then vote.', 18, False, '6B7280', True)])
            a = box(s2, x + .85, y + .86, 5.13, 1.02, 'FFFFFF'); a.name = f'Verdict {n}'; say(a, [(v + '  ', 18, True, 'C0392B' if v == 'FAKE' else '1E8449', False), (why, 18, False, '33415C', False)]); ids.append(a.shape_id)
        g = next(s for s in s2.shapes if s.shape_type == 6); s2._element.append(F.timing(ids))

if __name__ == '__main__':
    D = donors(); assert len(D) == 7, sorted(D); src, out = sys.argv[1], sys.argv[3]; os.makedirs(out, exist_ok=True)
    for f in sorted(glob.glob(src + '/teens-b2-?-?.pptx')):
        d = f[-8:-5]; prs = Presentation(f); L = [j for j in T.live(prs) if not (T.Y.title(prs.slides[j]) is not None and T.Y.title(prs.slides[j]).text_frame.text.startswith('Guess the word: 5'))]; S = {k: prs.slides[j] for k, j in enumerate(L, 1)}; n = 0
        for (dd, k), a in ROWS.items():
            if dd == d: rows(S[k], D, *a); n += 1
        if d == '4-5': boxes(S[12]); verdict(prs, S[10], L[9]); n += 2
        done = {a: 0 for a, _ in SAY.get(d, [])}
        for sl in S.values():
            for a, b in SAY.get(d, []): c = fix(sl, [(a, b)]); done[a] += c; n += c
            n += fix(sl, [])
        assert all(done.values()), [a for a in done if not done[a]]; prs.save(f'{out}/{os.path.basename(f)}'); print(d, n, 'places')
