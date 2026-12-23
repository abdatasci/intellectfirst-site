"""Pilot lesson checks. Sample data only: every /api call is answered here, nothing reaches the server.
   python3 -m http.server 8830   (in the repo folder)   then   python3 tests/qa/ielts-change-pilot/run.py [base url]"""
import json, re, sys
from playwright.sync_api import sync_playwright
B = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8830').rstrip('/'); U = B + '/app/pilot/ielts-change/'; L = '#/lesson/ielts/u1/v'; M = '#/course/ielts'
HAVE = {'increase', 'decline', 'fluctuate', 'peak', 'remain stable', 'sharply', 'gradually', 'overall'}   # recordings kept on 23 Dec 2026 (voice "am"); one example sentence has none
NONE = 'Unemployment remained stable at 5%.'
WAV = b'RIFF$\x00\x00\x00WAVEfmt \x10\x00\x00\x00\x01\x00\x01\x00@\x1f\x00\x00\x80>\x00\x00\x02\x00\x10\x00data\x00\x00\x00\x00'
bad = 0
def ok(c, m):
    global bad; print(('ok   ' if c else 'FAIL ') + m); bad += not c
def newpage(b, w=390, h=844, q='', mic=None, **k):
    c = b.new_context(viewport={'width': w, 'height': h}, permissions=['microphone'] if mic else [], **k); pg = c.new_page(); pg.log = []; pg.err = []; pg.on('pageerror', lambda e: pg.err.append(str(e)))
    pg.add_init_script("window.__sp=0;try{const o=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=u=>{window.__sp++;o(u)}}catch(e){};window.__au=0;const pl=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.__au++;return pl.call(this)}")
    def api(r):
        u = r.request.url; pg.log.append((r.request.method, u))
        from urllib.parse import urlparse, parse_qs
        t = parse_qs(urlparse(u).query).get('t', [''])[0]
        if '/api/voice' in u and t != NONE: return r.fulfill(body=WAV, content_type='audio/wav')
        r.fulfill(status=404, body='{"error":"not-saved"}', content_type='application/json')
    pg.route('**/api/**', api); pg.goto(U + q); pg.wait_for_selector('.map'); return pg
st = lambda pg, k='state': pg.evaluate("k=>JSON.parse(localStorage.getItem('ifx.pilot.change.'+k))", k)
step = lambda pg: pg.get_attribute('.stage', 'data-step')
def play(pg, wrong=()):
    """Go through every screen; steps in `wrong` get a wrong first answer. Returns the steps seen."""
    seen = []
    while pg.locator('.lesson:not(.end)').count():
        i = step(pg); rep = pg.locator('.eyebrow', has_text='One more try').count(); w = i in wrong and not rep; seen.append(i + ('~r' if rep else ''))
        s = pg.evaluate("i=>{const s=PILOT_STEPS.find(x=>x.id===i);return {k:s.k,a:s.a,bank:s.bank||[],bad:s.bad,fix:s.fix||[]}}", i)
        if s['k'] == 'mc': pg.click(f".opt[data-k='{s['a'] if not w else (s['a'] + 1) % pg.locator('.opt').count()}']")
        elif s['k'] == 'slots':
            for x in (s['a'] if not w else [y for y in s['bank'] if y not in s['a']] + s['a'][::-1])[:len(s['a'])]: pg.click(f".chip[data-b='{x}']")
            pg.click('#nx')
        elif s['k'] == 'order':
            ws = s['a'].rstrip('.').split(' ')
            for x in (ws[::-1] if w else ws): pg.click(f"#bank .chip[data-b='{s['bank'].index(x)}']")
            pg.click('#nx')
        elif s['k'] == 'repair': pg.click(f".tok[data-w='{s['bad']}']"); pg.click(f"[data-f='{[f for f in s['fix'] if f != s['a']][0] if w else s['a']}']"); pg.click('#nx')
        elif s['k'] == 'type': pg.fill('#ti', 'zzz' if w else s['a'][0]); pg.keyboard.press('Enter')
        if s['k'] in ('mc', 'slots', 'order', 'repair', 'type'): assert pg.locator('#foot.good' if not w else '#foot.bad').count(), i
        pg.click('#nx')
    return seen

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'])
    print('-- ids, content and charts')
    pg = newpage(b); info = pg.evaluate("()=>{const c=PILOT_COURSES.ielts,u=c.units[0],l=u.lessons[0];return {ids:[c.id,u.id,l.id,l.type,l.title],words:l.words.map(w=>w.w),steps:PILOT_STEPS.map(s=>[s.id,s.k,s.word||'',s.w||'',s.s||0,s.a==null?'':s.a,s.items||0]),ch:PILOT_CHARTS}}")
    ok(info['ids'] == ['ielts', 'u1', 'v', 'vocab', 'The language of change'], 'course, unit and lesson ids are the live ones')
    taught = {x[2] for x in info['steps']} | {i[0] for x in info['steps'] if x[6] for i in x[6]}; ok(set(info['words']) <= taught, 'all eight words are taught'); ok(all(x[3] in info['words'] for x in info['steps'] if x[4]), 'every scored task tests a lesson word')
    C = info['ch']; I, D = C['increase'], C['decline']; ok(I['v'][0] == 20 and I['v'][-1] == 35 and I['x'][-1] == '2024', 'increase chart: 20 to 35 million, so by 15'); ok(D['v'][0] == 34 and D['v'][-1] == 12 and D['x'][0] == '2019', 'model answer: 34 to 12 million, 2019 to 2024')
    ok(C['peak']['x'][C['peak']['v'].index(max(C['peak']['v']))] == 'Jul' and max(C['peak']['v']) == 2, 'peak chart: July, 2 million'); ok(set(C['stable']['v']) == {5}, 'stable chart: 5% throughout'); ok(min(C['fluctuate']['v']) == 5 and max(C['fluctuate']['v']) == 7, 'fluctuate chart: between $5 and $7')
    ok(C['sharply']['v'][3] - C['sharply']['v'][2] > 20 and C['sharply']['x'][3] == '2010', 'sharp rise is in 2010'); ok(all(c['y'][0] == '0' and [float(y) for y in c['y']] == [c['max'] * k / 4 for k in range(5)] for c in C.values()), 'every axis starts at zero with equal steps')

    print('-- full run, score, XP, streak')
    real = json.dumps({'xp': 777, 'streak': 9, 'done': {'ielts/u1/v': {'score': 90, 'at': 1}}, 'words': {}, 'today': {'d': '', 'xp': 0}, 'last': '', 'v': 1}); pg.evaluate("r=>localStorage.setItem('ifx.v1',r)", real)
    pg.click('#go'); ok(pg.evaluate('location.hash') == L, 'same lesson address'); ok(pg.locator('#bk').is_disabled(), 'no Back on the first screen')
    ok(pg.evaluate('__au') == 0, 'no sound before a tap'); seen = play(pg, wrong=('q-by', 'r-peak')); ok(len(seen) == len(info['steps']) + 2 and seen[-2:] == ['q-by~r', 'r-peak~r'], 'missed tasks come back once at the end')
    n = sum(x[4] for x in info['steps']); sc = round((n - 2) / n * 100); S = st(pg); ok(S['done']['ielts/u1/v']['score'] == sc and S['xp'] == 10 + round(sc / 20) and S['streak'] == 1 and len(S['words']) == 8, f'first time: score {sc}, XP {S["xp"]}, streak 1, 8 words')
    ok(pg.evaluate('__au') == 0, 'no autoplay in the whole lesson'); pg.reload(); pg.wait_for_selector('.end'); ok(st(pg)['xp'] == S['xp'], 'reloading the end screen gives no second XP')
    pg.click('#again'); r = play(pg); ok(r == ['q-by~r', 'r-peak~r'] and st(pg)['xp'] == S['xp'], 'review repeats only the missed tasks, without XP'); pg.click('#done'); pg.wait_for_selector('.map'); ok('Practise again' in pg.inner_text('#go'), 'course map shows the finished lesson')
    ok(pg.evaluate("localStorage.getItem('ifx.v1')") == real, 'the real progress key is untouched'); ok(not [x for x in pg.log if x[0] != 'GET'], 'nothing was sent to the server'); ok(not pg.err, 'no page errors ' + str(pg.err[:1]))

    print('-- the score rule is the same as in app/ifx.js')
    src = open('app/ifx.js', encoding='utf8').read(); f = src[src.index('  function finish() {'):]; ax = re.search(r'  function addXP\(n\) \{.*?\n  \}', src, re.S).group(0)
    core = f[f.index('    var score ='):f.index('    actEvent(')]; xpl = "var day=function(d){d=d||new Date();return new Date(d.getTime()+5*3600e3).toISOString().slice(0,10)},key3=(c,u,l)=>c+'/'+u+'/'+l,save=()=>{};" + ax
    same = pg.evaluate("""([ax,core])=>{const run=new Function('S','L',ax+core+'addXP(xp);return {score:score,xp:xp,S:S}');const c=PILOT_COURSES.ielts,u=c.units[0],l=u.lessons[0];const y=new Date(Date.now()+5*36e5-864e5).toISOString().slice(0,10);
      const F=[()=>({xp:0,streak:0,last:'',today:{d:'',xp:0},done:{},words:{}}),()=>({xp:240,streak:6,last:y,today:{d:y,xp:30},done:{'ielts/u1/v':{score:67,at:1}},words:{peak:1}}),()=>({xp:9,streak:4,last:'2026-01-01',today:{d:'2026-01-01',xp:9},done:{},words:{}})];
      const strip=S=>{S=JSON.parse(JSON.stringify(S));delete S.at;Object.values(S.done).forEach(d=>delete d.at);const o=x=>x&&typeof x==='object'?Object.keys(x).sort().reduce((a,k)=>(a[k]=o(x[k]),a),{}):x;return JSON.stringify(o(S))};let n=0,bad=0;
      F.forEach(f=>{for(let r=0;r<=11;r++){const a=run(f(),{c,u,l,right:r,total:11}),S=f(),b=PilotStore.complete(S,'ielts/u1/v',l.words,r,11);n++;if(a.score!==b.score||a.xp!==b.xp||strip(a.S)!==strip(S))bad++}});return [n,bad]}""", [xpl, core]); ok(same == [36, 0], f'36 cases give the same score, XP, streak and words as the live code: {same}')

    print('-- back, leave, resume')
    pg = newpage(b); pg.click('.tools summary'); pg.click("[data-fx='returning']"); ok(pg.inner_text('#stS') == '6' and pg.inner_text('#stX') == '240' and 'Best score: 67%' in pg.inner_text('.hero'), 'returning learner: streak, XP and best score shown'); pg.click('#go')
    pg.click('#nx'); pg.click('#nx'); pg.click(".opt[data-k='1']"); pg.click('#nx'); ok(step(pg) == 'say', 'Next moves one screen'); pg.click('#bk'); ok(step(pg) == 'q-stress' and pg.locator('.opt:disabled').count() == 2 and pg.locator('#foot.bad').count() == 1, 'Back shows the answer given; it cannot be changed')
    pg.click('#nx'); pg.click('#nx'); pg.reload(); pg.wait_for_selector('.lesson'); ok(step(pg) == 'd-decline', 'reload: the same screen'); pg.click('.top .rnd'); pg.wait_for_selector('.map'); ok(pg.inner_text('#go') == 'Continue' and 'screen 5 of' in pg.inner_text('.hero'), 'leaving saves the place'); ok(st(pg)['xp'] == 240 and st(pg)['done']['ielts/u1/v']['score'] == 67, 'an unfinished run changes no result')
    pg.click('#go'); ok(step(pg) == 'd-decline', 'Continue opens the saved screen'); pg.go_back(); pg.wait_for_selector('.map'); ok(True, 'the browser Back button leaves to the course map'); pg.click('#go'); play(pg); S = st(pg); ok(S['done']['ielts/u1/v']['score'] == 91 and S['xp'] == 240 + 4 + 5 and S['streak'] == 7, 'repeat: better score kept, +9 XP, streak 7')
    pg.click('#done'); pg.wait_for_selector('.map'); pg.click('#go'); ok(step(pg) == 'd-increase', 'a finished run starts again from the beginning'); pg.evaluate("localStorage.setItem('ifx.pilot.change.resume','{\"v\":1,\"i\":99}')"); pg.reload(); pg.wait_for_selector('.lesson'); ok(step(pg) == 'd-increase' and not pg.err, 'a damaged saved place starts a clean run')
    def draft():
        pg.evaluate("()=>{const q=PILOT_STEPS.map(s=>s.id);localStorage.setItem('ifx.pilot.change.resume',JSON.stringify({v:1,key:'ielts/u1/v',i:q.indexOf('write'),queue:q,ans:{},t0:1}))}"); pg.reload(); pg.wait_for_selector('#ta')
    draft(); pg.fill('#ta', 'Overall, car use fell from 34'); ok(pg.locator('.checks .on').count() == 3, 'writing: three of four points found'); pg.reload(); pg.wait_for_selector('#ta'); ok(pg.input_value('#ta') == 'Overall, car use fell from 34', 'the draft text is kept'); pg.click('#sm'); ok('34 million in 2019' in pg.inner_text('.model') and 'not marked' in pg.inner_text('.model'), 'model answer, clearly not marked')

    print('-- sound')
    pg = newpage(b); pg.click('#go'); pg.click('.snd.big'); pg.wait_for_timeout(300); ok(pg.evaluate('__au') == 1 and pg.locator('.tx').count() == 0, 'a kept recording plays on tap'); pg.click('.snd.big'); pg.click('.snd.big'); pg.wait_for_timeout(200); ok(len([x for x in pg.log if 'voice' in x[1]]) == 1, 'each recording is fetched once')
    pg.evaluate("()=>{const q=PILOT_STEPS.map(s=>s.id);localStorage.setItem('ifx.pilot.change.resume',JSON.stringify({v:1,key:'ielts/u1/v',i:q.indexOf('d-stable'),queue:q,ans:{},t0:1}))}"); pg.reload(); pg.wait_for_selector('.lesson'); pg.click('.ex .snd'); pg.wait_for_selector('.tx'); ok(NONE in pg.inner_text('.tx'), 'missing recording: the words are shown'); ok(all('peek=1' in x[1] and 'v=am' in x[1] for x in pg.log if 'voice' in x[1]), 'every request only asks for a kept recording (peek=1)'); ok(pg.evaluate('__sp') == 0, "the browser's own voice is never used")
    code = open('app/pilot/ielts-change/lesson.js', encoding='utf8').read(); ok('speechSynthesis' not in code and '/api/stt' not in code and 'autoplay' not in code.replace('no autoplay', ''), 'no browser voice, no speech service, no autoplay in the code')
    pg = newpage(b, q='?audio=off'); pg.click('#go'); pg.click('.snd.big'); pg.wait_for_selector('.tx'); play(pg); ok(pg.locator('.end').count() == 1, 'the lesson can be finished with no sound at all')

    print('-- microphone')
    pg = newpage(b, q='?mic=denied'); pg.click('#go'); [pg.click(x) for x in ('#nx', '#nx', ".opt[data-k='0']", '#nx', '#rec')]; ok('The microphone is off' in pg.inner_text('#rm') and pg.locator('#rec').is_hidden() and pg.is_enabled('#nx'), 'blocked microphone: clear message, the lesson goes on')
    pg = newpage(b, mic=True); pg.click('#go'); [pg.click(x) for x in ('#nx', '#nx', ".opt[data-k='0']", '#nx')]; ok(pg.inner_text('#nx') == 'Skip', 'speaking can be skipped'); pg.click('#rec'); pg.wait_for_timeout(700); pg.click('#rec'); pg.wait_for_selector('#mine:visible'); ok(not [x for x in pg.log if 'stt' in x[1]] and 'Now listen' in pg.inner_text('#rm'), 'recording stays on the phone')

    print('-- accessibility and layout')
    AX = """()=>{const v=e=>e.checkVisibility({contentVisibilityAuto:true,visibilityProperty:true}),out=[];document.querySelectorAll('button,a,input,textarea,summary').forEach(e=>{if(!v(e)||getComputedStyle(e).visibility==='hidden')return;const r=e.getBoundingClientRect();const n=(e.getAttribute('aria-label')||e.innerText||(e.labels&&e.labels[0]&&e.labels[0].innerText)||'').trim();if(!n)out.push('no name '+e.outerHTML.slice(0,80));if((r.height<44||r.width<44)&&e.type!=='checkbox')out.push('small '+Math.round(r.width)+'x'+Math.round(r.height)+' '+n)});
      if(document.querySelectorAll('h1').length!==1)out.push('h1 count');if(document.documentElement.scrollWidth>innerWidth)out.push('sideways scroll');document.querySelectorAll('[role=img]').forEach(e=>{if(!e.getAttribute('aria-label'))out.push('picture without words')});
      const L=c=>{const m=c.match(/[\\d.]+/g).map(Number);if(m[3]===0)return null;const f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])};
      document.querySelectorAll('p,span,b,h1,h2,button,small,em,li,summary,label').forEach(e=>{if(!v(e)||e.closest(':disabled,.vh')||![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()))return;const s=getComputedStyle(e),r=e.getBoundingClientRect();if(!r.width)return;if(parseFloat(s.fontSize)<13)out.push('tiny text '+e.innerText.slice(0,20));let b=e,bg=null;while(b&&bg==null){const g=getComputedStyle(b);if(g.backgroundImage.includes('gradient')){const m=g.backgroundImage.match(/rgb[^)]*\\)/g);bg=Math.min(...m.map(L).filter(x=>x!=null));break}bg=L(g.backgroundColor);b=b.parentElement}const f=L(s.color);if(bg==null||f==null)return;const c=(Math.max(bg,f)+.05)/(Math.min(bg,f)+.05),big=parseFloat(s.fontSize)>=24||(parseFloat(s.fontSize)>=18.6&&+s.fontWeight>=700);if(c<(big?3:4.5))out.push('contrast '+c.toFixed(1)+' '+e.innerText.slice(0,24))});return out}"""
    for w, h in ((390, 844), (360, 640), (1280, 800)):
        pg = newpage(b, w, h); iss = pg.evaluate(AX); N = len(info['steps'])
        for i in range(N):
            pg.evaluate("([i])=>{location.hash='#/course/ielts';const q=PILOT_STEPS.map(s=>s.id);localStorage.setItem('ifx.pilot.change.resume',JSON.stringify({v:1,key:'ielts/u1/v',i,queue:q,ans:{},t0:1}))}", [i]); pg.wait_for_selector('.map'); pg.evaluate(f"location.hash='{L}'"); pg.wait_for_selector('.lesson'); pg.wait_for_timeout(350); iss += [step(pg) + ': ' + x for x in pg.evaluate(AX)]
        for a in (0, 1):   # a right and a wrong answer on screen
            pg.evaluate("location.hash='#/course/ielts'"); pg.wait_for_selector('.map'); pg.evaluate("([a])=>{const q=PILOT_STEPS.map(s=>s.id);localStorage.setItem('ifx.pilot.change.resume',JSON.stringify({v:1,key:'ielts/u1/v',i:q.indexOf('q-stable'),queue:q,ans:{'q-stable':{ok:!a,v:a?0:1}},t0:1}))}", [a]); pg.evaluate(f"location.hash='{L}'"); pg.wait_for_selector('#foot.' + ('bad' if a else 'good')); pg.wait_for_timeout(400); iss += ['answered: ' + x for x in pg.evaluate(AX)]
        pg.evaluate("()=>{const q=PILOT_STEPS.map(s=>s.id),ans={};PILOT_STEPS.filter(s=>s.s).forEach((s,n)=>{ans[s.id]={ok:n%3>0,v:0}});localStorage.setItem('ifx.pilot.change.resume',JSON.stringify({v:1,key:'ielts/u1/v',i:q.length,queue:q,ans,t0:1}))}"); pg.reload(); pg.wait_for_selector('.end'); pg.wait_for_timeout(700); iss += ['end: ' + x for x in pg.evaluate(AX)]
        ok(not iss, f'{w}px: names, 44px targets, contrast, one heading, no sideways scroll on {N + 4} screens {sorted(set(iss))[:6]}')
    pg = newpage(b); pg.focus('#go'); pg.keyboard.press('Enter'); pg.wait_for_selector('.lesson'); ok(pg.evaluate("document.activeElement.tagName") == 'H1', 'focus goes to the new heading'); [pg.focus('#nx') or pg.keyboard.press('Enter') for _ in range(2)]; pg.focus('.opt'); pg.keyboard.press('Enter'); ok(pg.evaluate("document.activeElement.id") == 'nx' and pg.get_attribute('#fb', 'role') == 'status', 'keyboard only: answer, then focus on Continue; the result is announced')
    pg = newpage(b, reduced_motion='reduce'); pg.click('#go'); ok(pg.locator('.chart.draw').count() == 0 and pg.evaluate("getComputedStyle(document.querySelector('.stage')).animationName") == 'none', 'reduced motion: the finished chart, no animation')
    ok(pg.evaluate("![...document.scripts].some(s=>/three|babylon|gltf|model-viewer/i.test(s.src))&&!document.querySelector('canvas')"), 'no 3D library and no canvas')
    b.close()
print('\nFAILED: %d' % bad if bad else '\nAll passed'); sys.exit(bool(bad))
