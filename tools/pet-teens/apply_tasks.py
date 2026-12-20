#!/usr/bin/env python3
"""Put the speaking cards and presentations of a course's tasks.py into its unit files (director, 20 Dec 2026: B2 and C1 have no
picture tasks, and presentations instead of most essays).

    python3 tools/pet-teens/apply_tasks.py tools/ifge-c1

Every 'p2' (photo talk) block becomes a 'roles' block (ROLES[lesson]); the 'write2' block of each lesson in PRESENT becomes a
'present' block. The lesson's goals, tags, skills and homework are changed to match. Safe to run again: lessons already done are skipped.
"""
import os, re, sys, importlib.util, pprint

D = os.path.abspath(sys.argv[1])
def load(p):
    sp = importlib.util.spec_from_file_location(os.path.basename(p)[:-3], p); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
T = load(os.path.join(D, 'tasks.py'))

ROLE_INSTR = {
    'Role-play': 'Pairs. Read your own card only. Stay in role for about four minutes. Then swap partners and try again.',
    'Hot seat': 'Pairs. Read your own card. Student B interviews Student A for about three minutes. Stay in role, then swap cards.',
    'Interview': 'Pairs. Read your own card. Student B interviews Student A for about three minutes. Then swap cards.',
    'Case study': 'Pairs. Read the case and your own card. Argue your side for about four minutes, then agree on what should happen.',
    'Negotiation': 'Pairs. Read your own card only. Negotiate for about four minutes and try to reach a deal you can both accept.',
    'Advice line': 'Pairs. Read your own card. Student A calls; Student B gives advice. Talk for about four minutes, then swap cards.',
}
PRES_INSTR = {
    '3-minute talk': 'On your own. Plan for 10 minutes, then give a 3-minute talk to your group or the class. Use notes, not a script.',
    'Pecha Kucha 6×20': 'On your own. Plan six “slides” on paper (one idea each). Talk for 20 seconds per slide: two minutes in total.',
    'Pitch': 'Pairs. Prepare a 2-minute pitch in 10 minutes. The class is the panel: after each pitch they ask one question, then vote.',
    'Panel': 'Groups of three. Prepare for 12 minutes. Each speaker presents one part, then the class asks questions.',
    'Debate opening': 'Two teams. Prepare for 10 minutes. Each team gives a 2-minute opening statement, then a 1-minute reply to the other team.',
    'Explainer': 'Pairs. Prepare a 3-minute mini-lesson in 10 minutes. Teach the class, then check that they understood.',
    'Lightning talk': 'On your own. Prepare for 5 minutes, then talk for 90 seconds. One idea, one story, one challenge.',
}
PRES_TAG = {'3-minute talk': 'a 3-minute talk', 'Pecha Kucha 6×20': 'a Pecha Kucha talk', 'Pitch': 'a pitch', 'Panel': 'a group presentation',
            'Debate opening': 'a debate', 'Explainer': 'a mini-lesson', 'Lightning talk': 'a lightning talk'}
PRES_NOUN = {'3-minute talk': 'talk', 'Pecha Kucha 6×20': 'Pecha Kucha talk', 'Pitch': 'pitch', 'Panel': 'part of the group presentation',
             'Debate opening': 'opening statement', 'Explainer': 'mini-lesson', 'Lightning talk': 'lightning talk'}

def block_span(src, start):
    """start = index of the '{' that opens a block; returns the index after its matching '}' (strings aware)."""
    i, depth, q = start, 0, None
    while i < len(src):
        c = src[i]
        if q:
            if c == '\\': i += 2; continue
            if c == q: q = None
        elif c in '\'"': q = c
        elif c in '{[(': depth += 1
        elif c in '}])':
            depth -= 1
            if depth == 0: return i + 1
        i += 1
    raise ValueError('unbalanced')

def lit(d, indent):
    s = pprint.pformat(d, width=170, sort_dicts=False)
    return s.replace('\n', '\n' + ' ' * indent)

for f in sorted(f for f in os.listdir(D) if re.match(r'unit\d+\.py$', f)):
    p = os.path.join(D, f); src = open(p).read(); M = load(p); changed = 0
    for les in M.LESSONS:
        n = les['n']; start = src.index(f"'id': '{les['id']}'")
        nxt = src.find("'id': '", start + 10); end = nxt if nxt > 0 else len(src)
        seg = src[start:end]; old_seg = seg
        R = T.ROLES.get(n); P = T.PRESENT.get(n)
        # speaking cards instead of the photo talk
        i = seg.find("{'t': 'p2'")
        if R and i >= 0:
            j = block_span(seg, i); old = les['blocks'][[b['t'] for b in les['blocks']].index('p2')]
            nb = {'t': 'roles', 'part': old['part'], 'title': R['title'], 'ex': 'Speaking · ' + R['kind'].lower(), 'kind': R['kind'],
                  'instr': R['instr'] or ROLE_INSTR[R['kind']], 'setting': R['setting'], 'cards': R['cards'], 'lang': R['lang'], 'follow': R['follow']}
            seg = seg[:i] + lit(nb, 4) + seg[j:]
            g = next(x for x in les['goals'] if 'photo' in x)
            seg = seg.replace(repr(g)[1:-1], R['goal'], 1)
            seg = seg.replace(' · photo talk · ', f" · {R['kind'].lower()} · ", 1)
        # a presentation instead of the writing task
        i = seg.find("{'t': 'write2'")
        if P and i >= 0:
            j = block_span(seg, i)
            nb = {'t': 'present', 'part': 'Present', 'title': P['title'], 'ex': 'Speaking · presentation', 'fmt': P['fmt'],
                  'instr': P['instr'] or PRES_INSTR[P['fmt']], 'source': 'Your task', 'brief': P['brief'], 'plan': P['plan'], 'lang': P['lang'], 'model': P['model']}
            seg = seg[:i] + lit(nb, 4) + seg[j:]
            g = next(x for x in les['goals'] if re.match(r'write (a|an) .*\d', x))
            seg = seg.replace(repr(g)[1:-1], P['goal'], 1)
            tg = les['tags'].split(' · ')[-1]
            seg = seg.replace(les['tags'], les['tags'][:-len(tg)] + PRES_TAG[P['fmt']], 1)
            seg = seg.replace(les['skills'], les['skills'].replace('writing', 'presenting'), 1)
            hw = next((x for x in les['homework'] if x.startswith('Finish your')), None)
            new_hw = f'Record your {PRES_NOUN[P["fmt"]]} on your phone, listen back and note two things to improve before the next lesson.'
            if hw: seg = seg.replace(repr(hw)[1:-1], new_hw, 1)
            else: print('  no homework line to replace in', n)
        if seg != old_seg: src = src[:start] + seg + src[end:]; changed += 1
    open(p, 'w').write(src)
    load(p)   # still valid Python
    print(f, changed, 'lessons changed')
