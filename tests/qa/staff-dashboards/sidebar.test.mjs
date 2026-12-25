import { wire } from './fixtures.mjs';
const {chromium}=await import(process.env.PLAYWRIGHT || '/opt/codex/cua_node/lib/node_modules/playwright/index.mjs');
const BASE=process.env.BASE || 'http://127.0.0.1:8765';
const browser=await chromium.launch({executablePath:process.env.CHROME||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
let passed=0,failed=0;
const ok=(v,msg)=>{if(v)passed++;else{failed++;console.log('FAIL',msg)}};
for(const role of ['teacher','manager','director']) for(const width of [1440,1024,390]){
 const ctx=await browser.newContext({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500});
 const {st}=await wire(ctx,BASE,role);
 if(role==='director') await ctx.route(BASE+'/api/school/teach/calendar?*',r=>r.fulfill({json:{from:'2026-12-21',days:7,early:5,grace:2,me:'t-abdoulie',teachers:[],classes:[],lessons:[{key:'fx-future',classId:'c-fx-b1',label:'FX Future lesson',date:'2026-12-25',start:'16:00',end:'17:00',at:'2026-12-25T16:00:00+05:00',teacherId:'t-abdoulie',teacher:'FX Director',state:'upcoming',entry:null}]}}));
 const p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(BASE+'/me/#/');await p.waitForSelector('#sx-workspace');
 await p.evaluate(()=>window.testSide=document.querySelector('.sx-side'));
 const paths=['#/calendar','#/classes','#/classroom','#/materials','#/activity','#/results','#/teachers','#/assistant'];
 if(role!=='teacher')paths.push('#/admin/students','#/admin/attendance','#/admin/payments');
 for(const href of paths){
   if(width<901) await p.locator('.sx-menu-btn').click();
   await p.locator('.sx-side a[href="'+href+'"]').click();
   await p.waitForTimeout(180);
   ok(await p.evaluate(()=>document.querySelector('.sx-side')===window.testSide),role+' '+width+' '+href+' persistent DOM');
   ok(await p.locator('.sx-side [aria-current="page"]').getAttribute('href')===href,role+' '+width+' '+href+' active');
   ok(await p.locator('.sx-side').isVisible(),role+' '+width+' '+href+' visible');
   ok(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),role+' '+width+' '+href+' no horizontal overflow');
   if(role==='director' && href==='#/admin/students'){
     ok(await p.locator('#ifaHost').evaluate(e=>e.parentElement.classList.contains('sx-content') && e.getBoundingClientRect().left===document.querySelector('#view').getBoundingClientRect().left),'school records stay in main content column');
   }
   if(href==='#/calendar'){
     await p.waitForSelector('.cl');
     await p.screenshot({path:'/tmp/sidebar-'+role+'-'+width+'.png'});
     // Future dates exercise the shared date formatter.
     if(role==='director'){await p.locator('.cl').last().click();await p.waitForSelector('#cpanel .calform');ok((await p.locator('#cpanel').innerText()).includes('on 25.12'),role+' future calendar detail opens');}
   }
 }
 await p.goto(BASE+'/me/#/calendar');await p.waitForSelector('.calgrid');
 ok(await p.locator('.sx-side [aria-current="page"]').getAttribute('href')==='#/calendar',role+' '+width+' direct link');
 await p.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await p.waitForTimeout(100);
 ok(await p.locator('.sx-side').evaluate(e=>e.getBoundingClientRect().top>=0),role+' '+width+' scroll keeps menu visible');
 ok(!errors.length,role+' '+width+' errors: '+errors.join(';'));
 ok(!st.posts.length,role+' '+width+' no writes');
 await ctx.close();
}
await browser.close();console.log(JSON.stringify({passed,failed}));if(failed)process.exitCode=1;
