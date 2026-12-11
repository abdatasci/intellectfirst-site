#!/usr/bin/env python3
"""English File decks: put corrected slide images into the encrypted decks (director, 11 Dec 2026: repeated speaking questions).

The corrections come as a folder (not in this public repo):  <fixes>/manifest.json  and  <fixes>/<deck>/<file>.webp
manifest.json lists, per image, {"deck", "file", "before": sha256 of the original image, "after": sha256 of the new one}
("file" is the name the image had on 4 Dec 2026; slide numbers have moved since, so images are matched by content).

For each deck: decrypt every lessons/<deck>/*.bin, find the one whose plain bytes have the "before" hash, encrypt the new
image in its place (new IV), then give the deck a new version ("v") in lessons/index.json so browsers fetch the new slides.
Key: BOOKS_KEY (environment) or ~/.if-books-key, as in ef-book-pages.py. Nothing is printed about the key.

    python3 tools/slides/ef-apply-fixes.py <fixes folder> [--dry-run]
"""
import json, os, sys, hashlib, base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    fx, dry = sys.argv[1], '--dry-run' in sys.argv
    A = AESGCM(base64.b64decode(os.environ.get('BOOKS_KEY') or open(os.path.expanduser('~/.if-books-key')).read().strip()))
    man = [m for m in json.load(open(os.path.join(fx, 'manifest.json'))) if 'before' in m]
    by = {}
    for m in man: by.setdefault(m['deck'], []).append(m)
    idxp = os.path.join(ROOT, 'lessons/index.json'); IDX = json.load(open(idxp)); decks = {d['id']: d for d in IDX['decks']}
    done = missing = 0; changed = set()
    for deck, items in sorted(by.items()):
        dd = os.path.join(ROOT, 'lessons', deck)
        if not os.path.isdir(dd): print(deck, 'not in lessons/'); missing += len(items); continue
        want = {m['before']: m for m in items}
        for f in sorted(os.listdir(dd)):
            if not f.endswith('.bin') or not want: continue
            b = open(os.path.join(dd, f), 'rb').read()
            try: plain = A.decrypt(b[:12], b[12:], None)
            except Exception: continue
            m = want.pop(hashlib.sha256(plain).hexdigest(), None)
            if not m: continue
            new = open(os.path.join(fx, deck, m['file']), 'rb').read()
            if hashlib.sha256(new).hexdigest() != m['after']: print(deck, m['file'], 'new image does not match the manifest'); continue
            if not dry:
                iv = os.urandom(12); open(os.path.join(dd, f), 'wb').write(iv + A.encrypt(iv, new, None))
            done += 1; changed.add(deck)
        for m in want.values(): print(deck, m['file'], 'not found (slide removed or changed since 4 Dec)'); missing += 1
    if not dry:
        for deck in changed:
            if deck in decks: decks[deck]['v'] = os.urandom(4).hex()
        json.dump(IDX, open(idxp, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'{done} images replaced in {len(changed)} decks; {missing} not found' + (' (dry run: nothing written)' if dry else ''))


if __name__ == '__main__':
    main()
