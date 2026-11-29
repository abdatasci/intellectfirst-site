#!/usr/bin/env python3
"""Render one IF Classroom deck (.pptx) into the site's slide format, at 2x (2880 x 1620).

    python3 render_deck.py deck.pptx out_dir

Writes out_dir/N.webp (each visible slide as it first appears), out_dir/N-k.webp (the part of the slide that
changes on click k, as a patch) and out_dir/steps.json ({"N": [[x, y], ...]} patch positions), plus meta.json.
Click states come from the slide's animation timeline (entrance and exit effects, grouped by click). Each state is
rendered by LibreOffice with the shapes that are not on screen at that moment removed; a patch is the bounding box
of what changed between two states.
"""
import sys, os, re, json, zipfile, shutil, subprocess, tempfile, hashlib, copy
from lxml import etree
from PIL import Image, ImageChops

W, H = 2880, 1620
NS = {'p': 'http://schemas.openxmlformats.org/presentationml/2006/main',
      'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
      'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
P = '{%s}' % NS['p']
FIXES = [('Putting offa task', 'Putting off a task')]   # typos found in the source decks


def clicks_of(slide):
    """[(click_index, presetClass, spid)] from the main sequence; click_index 0 = before any click."""
    out = []
    seq = slide.find('.//p:timing//p:cTn[@nodeType="mainSeq"]', NS)
    if seq is None:
        return out
    ctl = seq.find('p:childTnLst', NS)
    if ctl is None:
        return out
    k = 0
    for par in ctl.findall('p:par', NS):
        ctn = par.find('p:cTn', NS)
        cond = ctn.find('p:stCondLst/p:cond', NS) if ctn is not None else None
        if cond is not None and cond.get('delay') == 'indefinite':
            k += 1
        for eff in par.iter(P + 'cTn'):
            cls = eff.get('presetClass')
            if cls not in ('entr', 'exit'):
                continue
            for tgt in eff.iter(P + 'spTgt'):
                out.append((k, cls, tgt.get('spid')))
                break
    return out


def visible_ids(events, k):
    """shape ids hidden at state k."""
    first = {}
    for c, cls, sid in events:
        first.setdefault(sid, []).append((c, cls))
    hidden = set()
    for sid, evs in first.items():
        evs.sort()
        vis = not any(cls == 'entr' for _, cls in evs[:1])  # first effect an entrance -> hidden at start
        for c, cls in evs:
            if c <= k:
                vis = cls == 'entr'
        if not vis:
            hidden.add(sid)
    return hidden


def strip(slide, hidden):
    s = copy.deepcopy(slide)
    tree = s.find('.//p:cSld/p:spTree', NS)
    for el in list(tree.iter()):
        cnv = None
        for child in el:
            if child.tag.endswith('}nvSpPr') or child.tag.endswith('}nvPicPr') or child.tag.endswith('}nvGrpSpPr') or child.tag.endswith('}nvGraphicFramePr') or child.tag.endswith('}nvCxnSpPr'):
                cnv = child.find('p:cNvPr', NS)
        if cnv is not None and cnv.get('id') in hidden and el.getparent() is not None:
            el.getparent().remove(el)
    t = s.find('p:timing', NS)
    if t is not None:
        s.remove(t)
    return s


def main(src, out):
    work = tempfile.mkdtemp()
    with zipfile.ZipFile(src) as z:
        z.extractall(work)
    pres = etree.parse(os.path.join(work, 'ppt/presentation.xml'))
    rels_path = os.path.join(work, 'ppt/_rels/presentation.xml.rels')
    rels = etree.parse(rels_path)
    RNS = 'http://schemas.openxmlformats.org/package/2006/relationships'
    rmap = {r.get('Id'): r.get('Target') for r in rels.getroot()}
    lst = pres.getroot().find('p:sldIdLst', NS)
    order = [rmap[s.get('{%s}id' % NS['r'])] for s in lst]
    ct_path = os.path.join(work, '[Content_Types].xml')
    ct = etree.parse(ct_path)
    plan = []  # (slide number, states)
    gen = []   # generated part names in order
    n = 0
    for target in order:
        path = os.path.join(work, 'ppt', target)
        xml = open(path, encoding='utf8').read()
        for a, b in FIXES:
            xml = xml.replace(a, b)
        slide = etree.fromstring(xml.encode('utf8'))
        if slide.get('show') == '0':
            continue
        n += 1
        events = clicks_of(slide)
        nclicks = max([c for c, _, _ in events] + [0])
        for k in range(nclicks + 1):
            st = strip(slide, visible_ids(events, k))
            name = 'slides/gen%03d_%02d.xml' % (n, k)
            open(os.path.join(work, 'ppt', name), 'wb').write(etree.tostring(st, xml_declaration=True, encoding='UTF-8', standalone=True))
            srel = os.path.join(work, 'ppt/slides/_rels', os.path.basename(target) + '.rels')
            drel = os.path.join(work, 'ppt/slides/_rels', os.path.basename(name) + '.rels')
            rx = open(srel, encoding='utf8').read() if os.path.exists(srel) else '<Relationships xmlns="%s"/>' % RNS
            rx = re.sub(r'<Relationship [^>]*notesSlide[^>]*/>', '', rx)
            open(drel, 'w', encoding='utf8').write(rx)
            gen.append(name)
        plan.append((n, nclicks))
    # new slide list
    for s in list(lst):
        lst.remove(s)
    root = rels.getroot()
    for i, name in enumerate(gen):
        rid = 'rIdG%d' % i
        etree.SubElement(root, '{%s}Relationship' % RNS, Id=rid, Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide', Target=name)
        e = etree.SubElement(lst, P + 'sldId'); e.set('id', str(5000 + i)); e.set('{%s}id' % NS['r'], rid)
        o = etree.SubElement(ct.getroot(), '{http://schemas.openxmlformats.org/package/2006/content-types}Override')
        o.set('PartName', '/ppt/' + name); o.set('ContentType', 'application/vnd.openxmlformats-officedocument.presentationml.slide+xml')
    pres.write(os.path.join(work, 'ppt/presentation.xml'), xml_declaration=True, encoding='UTF-8', standalone=True)
    rels.write(rels_path, xml_declaration=True, encoding='UTF-8', standalone=True)
    ct.write(ct_path, xml_declaration=True, encoding='UTF-8', standalone=True)
    states_pptx = os.path.join(work, 'states.pptx')
    with zipfile.ZipFile(states_pptx, 'w', zipfile.ZIP_DEFLATED) as z:
        for d, _, fs in os.walk(work):
            for f in fs:
                full = os.path.join(d, f)
                if full == states_pptx:
                    continue
                z.write(full, os.path.relpath(full, work))
    subprocess.run(['soffice', '-env:UserInstallation=file://' + work + '/lo', '--headless', '--convert-to', 'pdf', '--outdir', work, states_pptx], check=True, capture_output=True, timeout=900)
    pdf = os.path.join(work, 'states.pdf')
    subprocess.run(['pdftoppm', '-png', '-scale-to-x', str(W), '-scale-to-y', str(H), pdf, os.path.join(work, 'pg')], check=True, capture_output=True, timeout=1800)
    pages = sorted([f for f in os.listdir(work) if f.startswith('pg') and f.endswith('.png')], key=lambda f: int(re.findall(r'\d+', f)[0]))
    assert len(pages) == len(gen), (len(pages), len(gen))
    os.makedirs(out, exist_ok=True)
    steps, pi, total = {}, 0, 0
    for num, nclicks in plan:
        prev = Image.open(os.path.join(work, pages[pi])).convert('RGB'); pi += 1
        prev.save(os.path.join(out, '%d.webp' % num), 'WEBP', quality=82, method=6)
        pos = []
        for k in range(1, nclicks + 1):
            cur = Image.open(os.path.join(work, pages[pi])).convert('RGB'); pi += 1
            box = ImageChops.difference(prev, cur).convert('L').point(lambda v: 255 if v > 6 else 0).getbbox()
            if not box:
                box = (0, 0, 2, 2)
            x0, y0, x1, y1 = max(0, box[0] - 4), max(0, box[1] - 4), min(W, box[2] + 4), min(H, box[3] + 4)
            cur.crop((x0, y0, x1, y1)).save(os.path.join(out, '%d-%d.webp' % (num, k)), 'WEBP', quality=82, method=6)
            pos.append([x0, y0]); prev = cur; total += 1
        if pos:
            steps[str(num)] = pos
    json.dump(steps, open(os.path.join(out, 'steps.json'), 'w'), separators=(',', ':'))
    h = hashlib.sha256()
    for f in sorted(os.listdir(out)):
        h.update(open(os.path.join(out, f), 'rb').read())
    json.dump({'slides': len(plan), 'steps': total, 'w': W, 'h': H, 'v': h.hexdigest()[:8]}, open(os.path.join(out, 'meta.json'), 'w'))
    shutil.rmtree(work)
    print(os.path.basename(src), len(plan), 'slides', total, 'steps')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
