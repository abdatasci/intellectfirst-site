"""IF General English A1–C2 in the IF App: each unit's real video or podcast (the same one as lesson C of the class deck)
as an extra lesson after the IF listening. Reads tools/slides/ge-media.json, writes app/courses/ge-media.js. Nothing is
copied: films play in the publisher's own YouTube player; a podcast opens the BBC's page, or plays from the BBC's own
YouTube channel where the same episode is there (director, 2 Jan 2027; rights: the media register); the questions are IF Academy's own."""
import json, os
R = os.path.join(os.path.dirname(__file__), '../..')
G = json.load(open(os.path.join(R, 'tools/slides/ge-media.json'), encoding='utf-8')); G.pop('_note', None)
out = []
for k, m in G.items():
    _, lv, n = k.split('-'); n = n[:-1]
    l = {'id': 'md', 'type': m['type'], 'title': m['title'], 'intro': m['intro'] + (' Watch' if m['type'] == 'video' else ' Listen') + ' once for the main idea, then again for the questions.',
         'src': m['src'], 'ex': m['gist'] + m['ex']}
    if m['type'] == 'video': l['yt'] = m['yt']
    else: l.update({'page': m['url'], **({'mp3': m['mp3']} if m.get('mp3') else {}), 'series': m.get('series', '')})
    if m.get('app'): l.update({'type': 'video', 'yt': m['app'], 'ok': 1}); [l.pop(x, None) for x in ('page', 'mp3', 'series')]   # the same episode on the BBC's own channel
    l.update({f: m[f] for f in ('ok', 'cl', 'more') if m.get(f)})   # ok = may play inside the app; cl = its cleared parts
    if m.get('extra'): l['opt'] = 1   # added to a unit that keeps its IF listening: a finished unit stays finished
    out.append([f'ge-{lv}', f'u{n}', l])
js = ('/* IF General English A1–C2 (2 Jan 2027): each unit\'s real video or podcast, the same one as lesson C of the class deck,\n'
      '   as a lesson after the IF listening. Built by tools/slides/build-ge-media-app.py from tools/slides/ge-media.json. */\n'
      '(function () {\n  var M = ' + json.dumps(out, ensure_ascii=False) + ';\n'
      '  M.forEach(function (x) { var c = IFX.get(x[0]), u = c && c.units.filter(function (y) { return y.id === x[1]; })[0]; if (!u || u.lessons.some(function (l) { return l.id === x[2].id; })) return;\n'
      '    var i = u.lessons.map(function (l) { return l.type; }).indexOf(\'listen\'); if (i < 0) i = u.lessons.map(function (l) { return l.type; }).indexOf(\'check\') - 1;\n'
      '    u.lessons.splice(i < -1 ? u.lessons.length : i + 1, 0, x[2]); });\n})();\n')
open(os.path.join(R, 'app/courses/ge-media.js'), 'w', encoding='utf-8').write(js)
print(len(out), 'lessons')
