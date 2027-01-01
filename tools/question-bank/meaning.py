#!/usr/bin/env python3
# Finds questions that mean the same thing in different words. The build itself compares words only.
#   node tools/question-bank/build.mjs && python3 tools/question-bank/meaning.py MODEL_DIR && node tools/question-bank/build.mjs
# Writes src/likeness.json: pairs in one level at LIKE or more (the build keeps them out of the same match), and every pair
# at the reject lines below (the build then stops). MODEL_DIR holds model.onnx and tokenizer.json of all-MiniLM-L6-v2 (see README).
import glob, hashlib, json, os, sys
import numpy as np, onnxruntime as ort
from tokenizers import Tokenizer

LIKE, SAME_LEVEL, ACROSS = .80, .90, .92
here = os.path.dirname(os.path.abspath(__file__))
model = sys.argv[1]
tok = Tokenizer.from_file(os.path.join(model, 'tokenizer.json')); tok.enable_truncation(128); tok.enable_padding()
net = ort.InferenceSession(os.path.join(model, 'model.onnx'), providers=['CPUExecutionProvider'])


def vectors(lines):
    out = []
    for i in range(0, len(lines), 128):
        e = tok.encode_batch(lines[i:i + 128])
        ids, mask = np.array([x.ids for x in e]), np.array([x.attention_mask for x in e])
        h = net.run(None, {'input_ids': ids, 'attention_mask': mask, 'token_type_ids': np.zeros_like(ids)})[0]
        v = (h * mask[..., None]).sum(1) / mask.sum(1)[:, None]
        out.append(v / np.linalg.norm(v, axis=1, keepdims=True))
    return np.vstack(out)


def fingerprint(lines):                            # build.mjs makes the same one, to see that the check is up to date
    return hashlib.sha256('\n'.join(sorted(lines)).encode()).hexdigest()[:16]


items = []
for f in sorted(glob.glob(os.path.join(here, '../../live/bank/*.json'))):
    d = json.load(open(f, encoding='utf8'))
    for q in d['items']:
        full = q['p'].replace('___', q['o'][0]) if '___' in q['p'] else q['p'] + ' ' + q['o'][0]
        items.append((q['id'], d['l'], q.get('g'), full))
V, pairs = vectors([i[3] for i in items]), []
for i in range(1, len(items)):
    s = V[:i] @ V[i]
    for j in np.where(s >= LIKE)[0]:
        a, b, score = items[j], items[i], float(s[j])
        if a[2] and a[2] == b[2]: continue          # two questions about one text
        if a[1] == b[1] or score >= ACROSS: pairs.append([a[0], b[0], round(score, 2)])
pairs.sort(key=lambda p: (-p[2], p[0], p[1]))
out = {'same': SAME_LEVEL, 'across': ACROSS, 'checked': fingerprint([i[0] + i[3] for i in items]), 'pairs': pairs}
with open(os.path.join(here, 'src/likeness.json'), 'w', encoding='utf8') as f:
    f.write(json.dumps(out).replace('], [', '],\n[') + '\n')
bad = [p for p in pairs if p[2] >= (SAME_LEVEL if p[0].split('-')[0] == p[1].split('-')[0] else ACROSS)]
text = {i[0]: i[3] for i in items}
for p in bad: print(p[2], p[0], text[p[0]], '|', p[1], text[p[1]])
print(len(items), 'questions,', len(pairs), 'pairs kept apart,', len(bad), 'too close')
