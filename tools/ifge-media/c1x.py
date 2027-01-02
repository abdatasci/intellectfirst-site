"""Puts cleared films and podcasts, with new questions, into app/courses/ifge-c1x.js (lesson ids stay the same).
Data: c1x.json next to this file. Run: python3 tools/ifge-media/c1x.py"""
import json,os,random
H=os.path.dirname(os.path.abspath(__file__));F=os.path.join(H,'../../app/courses/ifge-c1x.js')
HEAD='''/* IF General English C1 · More videos: the first C1 video course (13 Dec 2026), kept as extra practice when the class course was rebuilt in the B1+/B2 format (19 Dec 2026).
   Podcasts come from BBC Learning English, films from TED, TED-Ed and US public agencies, all in YouTube's own player (tools/ifge-media/c1x.json, 2 Jan 2027); articles open on the Guardian.
   Nothing is copied; the questions and examples are IF Academy's own. */
'''
s=open(F,encoding='utf8').read();c=json.loads(s[s.index('IFX.course(')+11:s.rindex(');')])
D=json.load(open(os.path.join(H,'c1x.json'),encoding='utf8'));n=0
def mc(k,i,q):
    o=list(q[1:]);a=o[0];random.Random(f'{k}/{i}').shuffle(o);return {'t':'mc','q':q[0],'o':o,'a':o.index(a)}
for u in c['units']:
    for l in u['lessons']:
        d=D.get(l['id'])
        if not d:continue
        if 'live' in d:   # a BBC podcast: the episode on BBC Learning English's own YouTube channel, with the questions it always had
            l.clear();l.update(json.loads(json.dumps(d['live'])));n+=1;continue
        k=l['id'];v=k[-1]=='w';ex=[mc(k,i,q) for i,q in enumerate(d['mc'])]
        if v:
            tf=[{'t':'tf','q':q,'a':a,'why':w[0].upper()+w[1:]} for q,a,w in d['tf']];ex=ex[:1]+tf+ex[1:]
        assert len(ex)==len(l['ex']),k
        for x in ('yt','page','mp3','cl','ok','src','series','intro'):l.pop(x,None)
        e=l.pop('ex');l['title']=f"{k[:-1]} {'Film' if v else 'Podcast'}: {d['title']}"
        if v:l['yt']=d['yt'];src=d['src']+' · YouTube'
        else:l['page']=d['page'];l['mp3']=d['mp3'];l['series']=src=d['src']
        if d.get('ok',1):l['ok']=1   # 0: opens on the publisher's own page
        if d.get('cl'):l['cl']=d['cl']
        l['src']=src;l['intro']=src+('. Watch once for the main idea, then again for detail. Turn the subtitles on the second time if you need them.' if v else (f': “{d["ep"]}”' if d.get('ep') else '')+'. You hear a short part of the programme. Listen once for the main idea, then again for the questions.' if d.get('cl') else '. Listen once for the main idea, then again for the questions.')
        l['ex']=ex;n+=1
c['sub']='Films, Guardian articles, podcasts'
c['blurb']='Extra C1 practice: for each lesson the key words, a short authentic film, the grammar, a Guardian article and a podcast with real speakers, with questions after each.'
open(F,'w',encoding='utf8').write(HEAD+'IFX.course('+json.dumps(c,ensure_ascii=False,indent=0)+');\n');print(n)
