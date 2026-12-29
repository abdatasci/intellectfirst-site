"""student-copy.py <teacher.pptx> <student.pptx>: the same lesson without teacher's notes, answers and hidden slides.
   Tasks whose answers come with a click show their first state; everything else (questions, cards, models) is shown in full. No animations."""
import sys, re, os, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pptx import Presentation
from pptx.oxml.ns import qn
T = importlib.import_module('larger-text'); Y = T.Y; Y.L = T
FIRST = re.compile(r'^(Put the words in order|Grammar check: |What[’\']s the word|Word upgrade|Real or fake\? You decide|Guess the word: )'); GAME = re.compile(r'^(Memory|Quick fire)\b')      # run from the teacher's screen
def tx(s): return s.text_frame.text if s.has_text_frame else ' '.join(tx(q) for q in s.shapes) if s.shape_type == 6 else ''
SAY = [(' Then click to check, one answer at a time.', ''), (' Then look at the answer.', ''), (' Click to check, then say the sentence aloud.', ' Say the sentence aloud.'), (' Click: the next card flips.', ''), ('Click to reveal each part. ', ''), (' Click to check.', ''), (' Click for the rules.', '')]
def make(src, dst):
    P = Presentation(src); I = P.slides._sldIdLst; out = []; left = 0
    for i, sl in enumerate(list(P.slides)):
        t = Y.title(sl); t = t.text_frame.text.strip() if t is not None else ''
        if sl._element.get('show') == '0' or ': answers' in t or GAME.match(t): out.append(i); left += sl._element.get('show') != '0'; continue
        c = T.clicks(sl) or []; hide = set()
        if FIRST.match(t): hide = {x for a, b in c for x in a}
        elif t.startswith('Notice the'):
            G = [s for s in sl.shapes if s.shape_type == 6]; k = next((j for j, s in enumerate(G) if 'THE RULE?' in tx(s)), None)
            if k is not None: hide = {str(s.shape_id) for s in G[k + 1:] if 'SAY IT LIKE THIS' not in tx(s) and 'LIKE THIS' not in tx(s)}
        for s in list(sl.shapes):
            if str(s.shape_id) in hide: s._element.getparent().remove(s._element)
        for s in list(sl.shapes):      # the label of an answer slide, with the pill under it if that is a shape of its own
            if tx(s).strip().endswith('Answers') and len(tx(s).strip()) < 12:
                for q in [q for q in sl.shapes if not tx(q).strip() and q.width < 2 * T.IN and abs(q.left - s.left) < 9999 and abs(q.top - s.top) < 9999]: q._element.getparent().remove(q._element)
                s._element.getparent().remove(s._element)
        for r in sl._element.iter(qn('a:t')):
            for a, b in SAY: r.text = (r.text or '').replace(a, b)
        for g in ('p:timing', 'p:transition'):
            for e in sl._element.findall(qn(g)): sl._element.remove(e)
        for r, v in list(sl.part.rels.items()):
            if v.reltype.endswith('/notesSlide'): sl.part.rels.pop(r)
        T.Y.L.prune(sl)
        for s in sl._element.iter(qn('a:hlinkClick')):
            if 'hlinksldjump' in (s.get('action') or ''): s.getparent().remove(s)
        for r, v in list(sl.part.rels.items()):
            if not v.is_external and v.reltype.endswith('/slide'): sl.part.rels.pop(r)
    for i in reversed(out): P.part.drop_rel(I[i].rId); I.remove(I[i])
    P.core_properties.title = (P.core_properties.title or '') + ' (student copy)'; P.save(dst)
    Q = Presentation(dst); assert not any(s.has_notes_slide for s in Q.slides) and not any(': answers' in tx(x) or '✓  Answers' in tx(x) for s in Q.slides for x in s.shapes)
    return len(I), left
if __name__ == '__main__': print(os.path.basename(sys.argv[2]), *make(sys.argv[1], sys.argv[2]))
