// Writes what the page shows into <body data-r="..."> so a headless browser can report it
const R={};const put=()=>document.body.dataset.r=JSON.stringify(R);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await wait(600);R.gate=document.querySelector('.gate p')?.textContent||'';R.who=document.getElementById('who')?.textContent||'';
R.shelf=document.querySelector('#main h2')?.textContent||'';R.books=[...document.querySelectorAll('.book')].map(b=>b.dataset.b+(b.getAttribute('aria-disabled')?':locked':''));
R.preview=!!document.getElementById('pv');R.now=document.querySelector('.sp.now b')?.textContent||'';put();
const first=[...document.querySelectorAll('.book')].find(b=>!b.getAttribute('aria-disabled'));if(!first)return;
first.click();await wait(200);R.sents=document.querySelectorAll('.s').length;R.voices=[...document.querySelectorAll('#src option')].map(o=>o.value);
const s=document.querySelector('.s[data-i="1"]');s.classList.add('on');R.glossary=document.querySelectorAll('.g').length;
const f=document.getElementById('qf');f.querySelectorAll('fieldset').forEach((fs,i)=>{const q=fs.querySelectorAll('input');q[0].checked=true});
f.requestSubmit();await wait(900);R.msg=document.getElementById('qmsg').textContent;
R.puts=await fetch('/test/puts').then(r=>r.json());document.getElementById('back').click();await wait(100);R.after=document.querySelector('.shelf')?document.querySelector('#main h2').textContent:'';put()})();
