"""Matching answers with arrows (director, 29 Dec 2026): "show the idiom and meaning at the same time by arrow, both columns remain, the
   arrow answer one after the other". The task slide and the answer slide get the same two columns in the same places, in the order of the
   task; on the answer slide each click draws one arrow and the earlier arrows stay. The pairs are read from the deck's own answer slide.
   Used by larger-text.py after the layout. Slide numbers are those of the lesson with larger text, before this step."""
import copy, re
from lxml import etree
from pptx.util import Pt
from pptx.oxml.ns import qn
from pptx.shapes.autoshape import Shape
import slide_layout as Y
IN = 914400; X0, X1, GAP, BOT = .55, 12.78, 1.2, 7.22; COL = ['3A6EA5', '2F8F6B', 'D9644A', '7A4E8C', 'B8902E', '0F7C8F', 'A63D57', '5B6B2F']
JOBS = {      # (kind, [task slides], [answer slides])
    'teens-b2-1-4': [('groups', [36, 37], [38])], 'teens-b2-2-3': [('pairs', [], [25]), ('pairs', [], [29])], 'teens-b2-2-4': [('last', [22], [23])],
    'teens-b2-2-5': [('pairs', [], [25]), ('pairs', [], [27])], 'teens-b2-3-2': [('list', [31], [32])], 'teens-b2-3-4': [('words', [20], [21])],
    'teens-b2-3-5': [('groups', [36], [37])], 'teens-b2-5-1': [('list', [28], [29, 30])], 'teens-b2-5-3': [('groups', [27, 28], [29])], 'teens-b2-6-3': [('list', [13], [14])]}
txt = lambda s: s.text_frame.text.strip() if s.has_text_frame else ''
def say(s, x):
    P = s.text_frame.paragraphs; q = Y.L.runs(P[0])
    for z in P[1:]: z._p.getparent().remove(z._p)
    for z in q[1:]: z._r.getparent().remove(z._r)
    q[0].text = x
def columns(sl):
    """([left items], [right items]) from top to bottom; an item is (label, [card, badge, text])."""
    S = [s for s in sl.shapes if (s.top or 0) > 1.25 * IN and s.shape_type != 13]; B = [s for s in S if s.width < .4 * IN and re.fullmatch(r'\d{1,2}|[a-j]', txt(s))]; o = []
    for b in B:
        mid = b.top + b.height / 2; T = [s for s in S if txt(s) and s is not b and s.width > IN and s.left > b.left and s.top <= mid <= s.top + s.height]; t = min(T, key=lambda s: s.left)
        c = [s for s in S if not txt(s) and s.left <= b.left and s.left + s.width >= t.left + t.width - .02 * IN and s.top <= mid <= s.top + s.height]; assert c, txt(b); o.append((txt(b), [max(c, key=lambda s: s.left), b, t]))
    m = min(b[1][0].left for b in o); return [sorted((x for x in o if (x[1][0].left < m + IN) == w), key=lambda x: x[1][1].top) for w in (True, False)]
def wipe(sl, only=None):
    for s in list(sl.shapes):
        if (s.name.startswith(('ANS_', 'IN_')) if only is None else s in only): Y.drop(s)
def plan(L, R, y0):
    """The largest type and the widths with which all rows fit; the same height for both cards of a row."""
    T = [i[1][2] for i in L + R]; best = None; n = max(len(L), len(R)); g = .08
    def need(s, w):
        h = Y.L.height(s, 1, (w - .62) * 72); return None if h is None else h / 72 + .09
    for z in [x / 2 for x in range(44, 25, -1)]:
        for s in T:
            for p in s.text_frame.paragraphs:
                for r in Y.L.runs(p): r.font.size = Pt(z)
        for w10 in range(24, 66):
            lw = w10 / 10; rw = X1 - X0 - GAP - lw; hs = []
            for i in range(n):
                q = [need(L[i][1][2], lw)] if i < len(L) else []; q = q + ([need(R[i][1][2], rw)] if i < len(R) else [])
                if None in q: break
                hs.append(max(.43, *q))
            if len(hs) == n and sum(hs) + g * (n - 1) <= BOT - y0 and (best is None or sum(hs) < best[0]): best = (sum(hs), z, lw, hs)
        if best: break
    assert best, 'the columns do not fit'; tot, z, lw, hs = best; add = min(.28, (BOT - y0 - tot - g * (n - 1)) / n); g2 = g + min(.12, (BOT - y0 - tot - (g + add) * (n - 1) - add) / n)
    return z, lw, [h + add for h in hs], g2
def draw(sl, L, R, y0, P):
    """Puts copies of the items on the slide; returns {label: (box of the card)} for both sides."""
    z, lw, hs, g = P; tree = sl.shapes._spTree; pos = ({}, {}); side = [(X0, lw), (X0 + lw + GAP, X1 - X0 - GAP - lw)]
    for q, I in enumerate((L, R)):
        x, w = side[q]; y = y0
        for i, (lab, it) in enumerate(I):
            for j, s in enumerate(it):
                e = copy.deepcopy(s._element); tree.append(e); n = Shape(e, sl.shapes); n.name = f'IN_{i:02d}{"abcdef"[j + 3 * q]}'
                if j == 0: n.left, n.top, n.width, n.height = [int(v * IN) for v in (x, y, w, hs[i])]
                elif j == 1: n.left, n.top = int((x + .12) * IN), int((y + hs[i] / 2) * IN - n.height / 2)
                else:
                    n.left, n.top, n.width, n.height = [int(v * IN) for v in (x + .55, y, w - .62, hs[i])]; b = n.text_frame._txBody.find(qn('a:bodyPr')); b.set('anchor', 'ctr'); [b.set(k, '0') for k in ('lIns', 'rIns', 'tIns', 'bIns')]
                    for p in n.text_frame.paragraphs:
                        for r in Y.L.runs(p): r.font.size = Pt(z)
            pos[q][lab] = (x, y, w, hs[i]); y += hs[i] + g
    return pos
def line(sl, k, a, b, c):
    x, y = a[0] + a[2] + .04, a[1] + a[3] / 2; X, Z = b[0] - .06, b[1] + b[3] / 2; A = 'http://schemas.openxmlformats.org/drawingml/2006/main'
    e = etree.fromstring(f'<p:sp xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="{A}"><p:nvSpPr><p:cNvPr id="0" name="ANS_{k}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm{" flipV=" + chr(34) + "1" + chr(34) if Z < y - .001 else ""}><a:off x="{int(x * IN)}" y="{int(min(y, Z) * IN)}"/><a:ext cx="{int((X - x) * IN)}" cy="{int(abs(Z - y) * IN)}"/></a:xfrm><a:prstGeom prst="line"><a:avLst/></a:prstGeom><a:noFill/><a:ln w="34925"><a:solidFill><a:srgbClr val="{c}"/></a:solidFill><a:prstDash val="solid"/><a:headEnd type="oval"/><a:tailEnd type="triangle"/></a:ln></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p/></p:txBody></p:sp>')
    from pptx.oxml import parse_xml
    e = parse_xml(etree.tostring(e)); sl.shapes._spTree.append(e); return e
def timing(sl, C):
    """One click for each list of shapes in C."""
    old = sl._element.find(qn('p:timing'))
    if old is not None: sl._element.remove(old)
    n = [2]
    def i(): n[0] += 1; return n[0]
    now = '<p:stCondLst><p:cond delay="0"/></p:stCondLst>'; out = ''; ids = []
    for c in C:
        a, b = i(), i(); q = ''
        for j, e in enumerate(c):
            d = e.xpath('.//p:cNvPr')[0].get('id'); ids.append(d); t = f'<p:tgtEl><p:spTgt spid="{d}"/></p:tgtEl>'
            q += f'<p:par><p:cTn id="{i()}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="{"withEffect" if j else "clickEffect"}">{now}<p:childTnLst><p:set><p:cBhvr><p:cTn id="{i()}" dur="1" fill="hold">{now}</p:cTn>{t}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="{i()}" dur="500"/>{t}</p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par>'
        out += f'<p:par><p:cTn id="{a}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="{b}" fill="hold">{now}<p:childTnLst>{q}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>'
    from pptx.oxml import parse_xml
    e = parse_xml(f'<p:timing xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>{out}</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst><p:bldLst>' + ''.join(f'<p:bldP spid="{d}" grpId="0" animBg="1"/>' for d in ids) + '</p:bldLst></p:timing>')
    x = sl._element.find(qn('p:extLst')); x.addprevious(e) if x is not None else sl._element.append(e)
def number(sl):
    for n, e in enumerate(sl._element.cSld.iter(qn('p:cNvPr')), 1): e.set('id', str(n))
def key(kind, A):
    """The answers as the deck gives them: [{'1': ['c'], …}] one for each group."""
    T = [txt(s) for a in A for s in a.shapes if s.name.startswith('ANS_') and txt(s)]; pick = lambda x: {n: l.split('/') for n, l in re.findall(r'(\d+)\s*–\s*([a-j](?:/[a-j])*)\b', x)}
    if kind in ('groups', 'last'): return [pick(x) for x in T if x.startswith('Group')]
    o = {}
    for a, b in zip(T, T[1:]):
        if re.fullmatch(r'\d+', a): o[a] = [re.search(r'➜\s+–\s+([a-j])\b', b).group(1)]
    return [o]
def arrows(prs, d, E, add):
    """E = the visible slides in order; add(element, after) registers a new slide, E is changed in place. Returns the pairs that were drawn."""
    log = []; at = lambda e: next(j for j, s in enumerate(prs.slides) if s._element is e); S = lambda e: prs.slides[at(e)]; job = [(k, [E[i - 1] for i in t], [E[i - 1] for i in a]) for k, t, a in JOBS.get(d, [])]
    for kind, Q, A in job:
        A = [S(e) for e in A]; assert all('answers' in Y.title(a).text_frame.text for a in A), (d, kind); a0 = A[0]
        if kind == 'pairs':
            L, R = columns(a0); K = [{x[0]: [y[0]] for x, y in zip(L, R)}]; [x[1][0]._element.replace(x[1][0]._element.spPr, copy.deepcopy(L[0][1][0]._element.spPr)) for x in R]; R.sort(key=lambda x: (len(x[0]), x[0])); G = [(None, L, R, 1.42)]
        else:
            K, G = key(kind, A), []
            for e in Q:
                q = S(e); L, R = columns(q); assert 'answers' not in Y.title(q).text_frame.text; c = [i for i, x in enumerate(L) if x[0] == '1'] + [len(L)]; r = [i for i, x in enumerate(R) if x[0] == 'a'] + [len(R)]; assert len(c) == len(r)
                ins = next((s for s in q.shapes if 1.25 * IN < s.top < 1.45 * IN and s.width > 5 * IN and txt(s)), None); y0 = (ins.top + ins.height) / IN + .1
                for g in range(len(c) - 1): G.append((q, L[c[g]:c[g + 1]], R[r[g]:r[g + 1]], y0))
        assert len(K) == len(G), (d, kind, K); made = []
        for g, (q, L, R, y0) in enumerate(G):      # everything is made before the old rows go away
            k = K[g]; assert set(k) == {x[0] for x in L}, (d, k); assert {v for x in k.values() for v in x} <= {x[0] for x in R}; P = plan(L, R, y0)
            if kind == 'last': n = Y.clone(prs, a0, at(a0._element)); wipe(n); ans = n
            elif g == 0 and kind != 'words': ans = None
            else: ans = Y.clone(prs, a0, at(a0._element))
            made.append([q, L, R, y0, P, k, ans])
        new = []
        for g, (q, L, R, y0, P, k, ans) in enumerate(made):
            task = q
            if q is not None and g and made[g - 1][0] is q:      # the second group of the same slide gets its own slide
                task = Y.clone(prs, q, at(q._element))
                for s in list(task.shapes):
                    if s.has_text_frame and re.fullmatch(r'\d+ min', txt(s)): Y.drop(s)
                    elif 'Group 1' in txt(s):
                        for r in (r for p in s.text_frame.paragraphs for r in p.runs): r.text = r.text.replace('Group 1', f'Group {g + 1}')
            new.append([task, ans if ans is not None else a0])
        for (q, L, R, y0, P, k, _), (task, ans) in zip(made, new):
            ti = Y.title(ans); wipe(ans)
            if task is not None:
                old = [s for s in task.shapes if (s.top or 0) > 1.25 * IN and not (1.25 * IN < s.top < 1.45 * IN and s.width > 5 * IN and txt(s))]; ins = [s for s in task.shapes if 1.25 * IN < s.top < 1.45 * IN and s.width > 5 * IN and txt(s)]
                L = [(l, [copy_of(s, task) for s in it]) for l, it in L]; R = [(l, [copy_of(s, task) for s in it]) for l, it in R]
                wipe(task, [s for s in old]); draw(task, L, R, y0, P); number(task); timing_off(task)
                for s in ins: ans.shapes._spTree.append(copy.deepcopy(s._element))
            else: L = [(l, [copy_of(s, ans) for s in it]) for l, it in L]; R = [(l, [copy_of(s, ans) for s in it]) for l, it in R]
            pl, pr = draw(ans, L, R, y0, P); C = []
            for i, (lab, it) in enumerate(L):
                c = [line(ans, f'{i:02d}{"" if j == 0 else "x"}', pl[lab], pr[v], COL[i % 8]) for j, v in enumerate(k[lab])]
                C.append(c)
            x = re.sub(r' \(\d\)$', '', txt(ti)); say(ti, x + (' (1)' if kind == 'words' else '')); number(ans); timing(ans, C); log.append((f'{txt(Y.title(ans))} | {P[0]} pt', [(l, txt(i[2]), [txt(next(r for r in R if r[0] == v)[1][2]) for v in k[l]]) for l, i in L]))
        for a in A[1:]: E.remove(a._element); I = prs.slides._sldIdLst; x = I[at(a._element)]; prs.part.drop_rel(x.rId); I.remove(x)
        if kind in ('words', 'last'):      # the old slide stays for what it teaches besides the pairs
            for s in list(a0.shapes):
                if kind == 'words' and '➜' in txt(s):
                    for r in (r for p in s.text_frame.paragraphs for r in p.runs): r.text = re.sub(r'–\s+[a-j]\s+', '', r.text)
                    assert not re.search(r'➜\s+–', txt(s))
                if kind == 'last' and txt(s).startswith('Group B:'):
                    n = s.name[:-1]; [Y.drop(z) for z in list(a0.shapes) if z.name[:-1] == n and z.name[-1].isalpha()]
            if kind == 'words': say(Y.title(a0), txt(Y.title(a0)) + ' (2)')
            Y.L.prune(a0)
        seq = [s._element for t, a in new for s in (t, a) if s is not None]
        if kind == 'words': seq.append(a0._element)
        if kind == 'last': seq.insert(1, a0._element)
        have = [e for e in seq if any(e is x for x in E)]; pos = min(next(i for i, x in enumerate(E) if x is e) for e in have)
        for e in have: E.pop(next(i for i, x in enumerate(E) if x is e))
        E[pos:pos] = seq; I = prs.slides._sldIdLst; ids = [I[at(e)] for e in seq]; mark = min(at(e) for e in seq)
        for x in ids: I.remove(x)
        for j, x in enumerate(ids): I.insert(mark + j, x)
        [add(e) for e in seq]
    return log
def copy_of(s, sl): return Shape(copy.deepcopy(s._element), sl.shapes)
def timing_off(sl):
    e = sl._element.find(qn('p:timing'))
    if e is not None: sl._element.remove(e)
