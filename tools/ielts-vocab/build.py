"""IELTS Vocabulary 1000+ (IF Academy, original content, 18 Dec 2026).
Source: tools/ielts-vocab/<topic>.txt, one word per line: word|part of speech|meaning|example|Russian.
Writes a/ielts/data/vocab.json for the IELTS Centre (#/vocab and #/topics). Run: python3 tools/ielts-vocab/build.py"""
import json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(D, '../..'))
# id, name, icon, speaking topic ids (a/ielts/data/speaking.json), Writing Task 2 ids (writing.json), blurb
TOPICS = [
 ('education', 'Education', '🎓', ['education'], ['T2-01', 'T2-25'], 'Schools, universities and how people learn'),
 ('technology', 'Technology', '💻', ['technology'], ['T2-02'], 'The internet, AI, devices and their effects'),
 ('environment', 'Environment', '🌍', ['environment'], ['T2-03', 'T2-27'], 'Climate change, pollution and energy'),
 ('health', 'Health & Fitness', '🩺', ['health-fitness'], ['T2-04'], 'Diet, exercise, illness and healthcare'),
 ('work', 'Work & Careers', '💼', ['work-study'], ['T2-05', 'T2-24'], 'Jobs, workplaces and personal development'),
 ('cities', 'Cities, Housing & Transport', '🏙️', ['hometown'], ['T2-06', 'T2-18'], 'Urban life, homes and getting around'),
 ('media', 'Media & Advertising', '📰', ['media-news'], ['T2-07', 'T2-17', 'T2-28'], 'News, social media, celebrities and adverts'),
 ('culture', 'Arts & Culture', '🎭', ['arts-culture'], ['T2-08'], 'Traditions, the arts and heritage'),
 ('travel', 'Travel & Tourism', '✈️', ['travel'], ['T2-09', 'T2-21'], 'Holidays, tourism and its impact'),
 ('crime', 'Crime & Law', '⚖️', [], ['T2-10'], 'Crime, punishment and the legal system'),
 ('family', 'Family & Society', '👪', ['people-friendship'], ['T2-11', 'T2-20'], 'Families, friendships and an ageing society'),
 ('economy', 'Money & Consumerism', '💰', ['shopping-money'], ['T2-12', 'T2-26'], 'The economy, spending and shopping'),
 ('science', 'Science & Space', '🔬', [], ['T2-13', 'T2-19', 'T2-30'], 'Research, discoveries and space exploration'),
 ('global', 'Globalisation & Language', '🌐', [], ['T2-14', 'T2-15'], 'A connected world, migration and languages'),
 ('sport', 'Sport & Leisure', '⚽', [], ['T2-16'], 'Sport, competition and free time'),
 ('food', 'Food & Diet', '🍲', ['food'], ['T2-23'], 'Eating habits, food production and nutrition'),
 ('government', 'Government & Society', '🏛️', [], ['T2-22', 'T2-29'], 'Public spending, laws and citizens'),
 ('nature', 'Animals & Nature', '🐾', ['environment'], ['T2-30'], 'Wildlife, conservation and the natural world'),
 ('data', 'Task 1: Describing data', '📈', [], [], 'Trends, changes and comparisons for charts and graphs'),
 ('linking', 'Task 2: Arguing & linking', '🧩', [], [], 'Linking words and phrases for essays and Speaking Part 3'),
]
IRR = {'rise': 'ros', 'grow': 'grew', 'fall': 'fell', 'stand': 'stood', 'go': 'went', 'bring': 'brought', 'take': 'took', 'win': 'won', 'get': 'got', 'set': 'set', 'skip': 'skipp', 'commit': 'commit'}
def gap(word, ex):
    w = re.sub(r'\s*\(.*?\)', '', word); toks = re.split(r'[\s-]+', w)
    def tokpat(t, first):
        alts = [re.escape(t)]
        if len(t) > 3: alts.append(re.escape(t[:-1]))   # live -> living, decrease -> decreasing
        if first and t.lower() in IRR: alts.append(re.escape(IRR[t.lower()]))
        return '(?:' + '|'.join(alts) + r')\w*'
    # a, an, the and a short word may sit between (bring up -> brought up; get on with -> get on well with)
    pat = (r'(?:\s+\w+)?[\s-]+').join(tokpat(t, i == 0) for i, t in enumerate(toks)) if len(toks) > 1 else tokpat(toks[0], True)
    m = re.search(r'(?<![A-Za-z])' + pat + r'(?![A-Za-z])', ex, re.I)
    if m: return ex[:m.start()] + '_____' + ex[m.end():], m.group(0)
    return '', ''
out, miss, seen = [], [], {}
for tid, name, icon, sp, wt, blurb in TOPICS:
    words = []
    for n, line in enumerate(open(os.path.join(D, tid + '.txt'), encoding='utf-8'), 1):
        line = line.strip()
        if not line: continue
        f = line.split('|')
        if len(f) != 5: sys.exit(f'{tid}:{n} needs 5 fields: {line}')
        w, pos, mean, ex, ru = [x.strip() for x in f]
        g, form = gap(w, ex)
        if not g: miss.append(f'{tid}: {w} | {ex}')
        seen.setdefault(w.lower(), []).append(tid)
        words.append({'w': w, 'p': pos, 'm': mean, 'e': ex, 'g': g, 'f': form, 'ru': ru})
    out.append({'id': tid, 'name': name, 'icon': icon, 'sp': sp, 'wt': wt, 'blurb': blurb, 'words': words})
total = sum(len(t['words']) for t in out)
json.dump({'v': 1, 'total': total, 'topics': out}, open(os.path.join(ROOT, 'a/ielts/data/vocab.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(total, 'words,', len(out), 'topics;', len(miss), 'without a gap')
for m in miss: print('  no gap:', m)
dup = {k: v for k, v in seen.items() if len(v) > 1}
print(len(dup), 'repeated across topics:', ', '.join(f'{k} ({"/".join(v)})' for k, v in list(dup.items())[:40]))
