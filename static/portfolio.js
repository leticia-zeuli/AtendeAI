const nav=document.querySelector('.nav');
document.querySelector('.menu-toggle')?.addEventListener('click',()=>nav.classList.toggle('open'));
document.querySelectorAll('.nav nav a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
const tabs=[...document.querySelectorAll('.gallery-tabs button')];
const shots=[...document.querySelectorAll('.shot')];
tabs.forEach(tab=>tab.addEventListener('click',()=>{tabs.forEach(t=>t.classList.remove('active'));tab.classList.add('active');const f=tab.dataset.filter;shots.forEach(s=>s.classList.toggle('hidden',f!=='all'&&s.dataset.group!==f));}));
const box=document.querySelector('.lightbox');const big=box.querySelector('img');const heading=box.querySelector('h3');
shots.forEach(s=>s.addEventListener('click',()=>{big.src=s.dataset.image;heading.textContent=s.dataset.title;box.classList.add('open');box.setAttribute('aria-hidden','false');}));
function closeBox(){box.classList.remove('open');box.setAttribute('aria-hidden','true');big.src='';}
box.querySelector('.lightbox-close').addEventListener('click',closeBox);box.addEventListener('click',e=>{if(e.target===box)closeBox();});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeBox();});
