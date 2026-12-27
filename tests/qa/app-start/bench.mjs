// How long a first visit to the IF App takes on a slow phone (simulated in Chromium: empty cache, processor 4 times slower).
// The files are sent as the real site sends them: HTTP/2 with brotli compression. Made-up accounts; every /api/* answer is fake.
// slow4G: 1.6 Mbit/s, 150 ms delay. 3G: 0.4 Mbit/s, 400 ms delay. Prints the middle value of the runs.
// loading screen = something is on screen; useful = the app's own page with its menu; tap done = the first tap has been answered.
// Run: node tests/qa/app-start/bench.mjs <built folder> <label> [runs] [only this account and page, e.g. "student /app/general"]
// To compare: build with APP_SPLIT=off (everything at the start) and without it.
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
import os from 'node:os';
import http2 from 'node:http2'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import {execSync} from 'node:child_process';
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'bench-')), KEY = TMP + '/k.pem', CERT = TMP + '/c.pem';
if(!fs.existsSync(KEY)) execSync(`openssl req -x509 -newkey rsa:2048 -nodes -keyout ${KEY} -out ${CERT} -days 9 -subj /CN=localhost 2>/dev/null`);
const [,,root,label,runs='5',only='']=process.argv, T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png'}, C=new Map();
const get=f=>{if(!C.has(f)){let b=fs.readFileSync(f),t=path.extname(f),z=/html|js|css/.test(t);C.set(f,{b:z?zlib.brotliCompressSync(b,{params:{[zlib.constants.BROTLI_PARAM_QUALITY]:5}}):b,t:T[t]||'application/octet-stream',z});}return C.get(f)};
const srv=http2.createSecureServer({key:fs.readFileSync(KEY),cert:fs.readFileSync(CERT),allowHTTP1:true},(q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');const o=get(f);r.writeHead(200,{'content-type':o.t,'cache-control':'public,max-age=0,must-revalidate',...(o.z?{'content-encoding':'br'}:{})});r.end(o.b);}catch{r.writeHead(404);r.end('x');}});
await new Promise(o=>srv.listen(0,o)); const B=`https://localhost:${srv.address().port}`; const b=await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const NET={'slow4G':[150,200000,93750],'3G':[400,50000,40000]}, med=a=>a.sort((x,y)=>x-y)[a.length>>1];
const ST={profile:{role:'student',name:'QA Learner',study:['ge:B1'],level:'B1',track:'outside'},classes:[],teachers:[],books:[],access:'member'};
const J=[['visitor','/app/','practice'],['visitor','/app/lingo/','direct'],['visitor','/app/general/','practice'],['student','/app/general/','practice'],['student','/app/general/','lesson'],['visitor','/app/ielts/','practice'],['visitor','/app/kids/','practice'],['student','/app/general/#/lesson/ge-b1/u1/v','direct']].filter(j=>!only||j.join(' ').includes(only));
for(const net of Object.keys(NET)) for(const [who,url,act] of J){ if(net==='3G'&&!(who==='student'&&url==='/app/general/'&&act==='practice'))continue; const R={boot:[],useful:[],tap:[],kb:[]};
 for(let i=0;i<+runs;i++){const c=await b.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:2,ignoreHTTPSErrors:true,serviceWorkers:'block'});const p=await c.newPage();const s=await c.newCDPSession(p);await s.send('Network.enable');let kb=0;s.on('Network.loadingFinished',e=>kb+=e.encodedDataLength);
  await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort()); await p.route(u=>/^\/(api|\.netlify)\//.test(u.pathname),async r=>{const u=new URL(r.request().url()).pathname;await new Promise(o=>setTimeout(o,NET[net][0]+150));const j=(b,st=200)=>r.fulfill({status:st,contentType:'application/json',body:JSON.stringify(b)}).catch(()=>{});if(who==='visitor')return j({error:'signin'},401);return u==='/api/school/me'?j({user:{id:'qa'},...ST}):j({},404);});
  await p.addInitScript(()=>{window.__m={};const L=()=>{const v=document.querySelector('#view'),h=v&&v.querySelector('h1,.player,.learn-card');if(!__m.boot&&(document.querySelector('#ifboot')))__m.boot=performance.now();if(h&&h.offsetHeight&&!__m.useful&&!v.querySelector('.if-wait'))__m.useful=performance.now();if(__m.useful&&__m.go&&!__m.tap){const ok=__m.act==='practice'?/Practise and play/.test((v.querySelector('h1')||{}).textContent):v.querySelector('.player,.learn-card');if(ok)__m.tap=performance.now();}requestAnimationFrame(L)};requestAnimationFrame(L);});
  const [lat,d,u]=NET[net];await s.send('Network.emulateNetworkConditions',{offline:false,latency:lat,downloadThroughput:d,uploadThroughput:u});await s.send('Emulation.setCPUThrottlingRate',{rate:4});
  await p.goto(B+url,{waitUntil:'commit',timeout:120000});await p.waitForFunction(()=>__m.useful,null,{timeout:120000});
  if(act!=='direct'){await p.evaluate(a=>{__m.act=a;__m.go=1;document.querySelector(a==='practice'?'.nav [data-k="practice"]':'.focus-main').click();},act);await p.waitForFunction(()=>__m.tap,null,{timeout:120000});}
  const m=await p.evaluate(()=>__m);R.boot.push(m.boot||0);R.useful.push(m.useful);R.tap.push(m.tap||m.useful);R.kb.push(kb/1024);await c.close();}
 const f=x=>(med(x)/1000).toFixed(1)+'s';console.log(`${label} | ${net} | ${who} ${url} → ${act} | loading screen ${f(R.boot)} | useful ${f(R.useful)} [${(Math.min(...R.useful)/1000).toFixed(1)}-${(Math.max(...R.useful)/1000).toFixed(1)}] | tap done ${f(R.tap)} | ${Math.round(med(R.kb))} KB`);}
await b.close();srv.close();
