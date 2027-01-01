// A member with one A2 story left passes it with all answers right: the page should save it and show the move to B1
const R={};const put=()=>document.body.dataset.r=JSON.stringify(R);const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await wait(600);const st=await fetch('stories.json').then(r=>r.json());const b=st.levels[1].books.find(x=>x.id==='a2-phone');
document.querySelector('.book[data-b="a2-phone"]').click();await wait(200);R.voices=[...document.querySelectorAll('#src option')].map(o=>o.value);
const f=document.getElementById('qf');b.q.forEach((q,i)=>f.querySelector(`input[name=q${i}][value="${q[2]}"]`).checked=true);f.requestSubmit();await wait(900);
R.msg=document.getElementById('qmsg').textContent;R.right=document.querySelectorAll('label.right').length;
document.getElementById('back').click();await wait(100);R.banner=document.querySelector('.banner p')?.textContent||'';R.shelf=document.querySelector('#main h2').textContent;R.now=document.querySelector('.sp.now b').textContent;put()})();
