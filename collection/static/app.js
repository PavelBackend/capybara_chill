import {worlds} from './themes.js';
const $=id=>document.getElementById(id);let current=null,frame=null,sound=true,lastMeme=-1;
function best(id){try{return Number(localStorage.getItem('capyverse-best-'+id))||0;}catch{return 0;}}
function cards(){const area=$('cards');area.replaceChildren();for(const w of worlds){const c=document.createElement('button');c.className='card';c.style.setProperty('--color',w.color);c.setAttribute('aria-label','Открыть '+w.name);c.innerHTML=`<div class="art"><img src="assets/${w.image||w.id}.svg" alt=""><span class="theme-icon">${w.icon}</span></div><div class="card-copy"><h2>${w.name}</h2><p>${w.desc}</p><div class="record"><span>Личный рекорд</span><b>${best(w.id)}</b></div></div>`;c.addEventListener('click',()=>open(w));area.append(c);}}
function send(data){frame?.contentWindow?.postMessage(data,location.origin);}
function meme(){if(!current)return;let index=Math.floor(Math.random()*current.memes.length);if(index===lastMeme)index=(index+1)%current.memes.length;lastMeme=index;$('meme').textContent=current.memes[index];send({type:'capy-meme',text:current.memes[index]});}
function open(w){current=w;lastMeme=-1;document.body.classList.add('playing');$('gallery').hidden=true;$('player').hidden=false;$('world-name').textContent=w.icon+' '+w.name;$('world-best').textContent='Рекорд: '+best(w.id);frame=document.createElement('iframe');frame.title=w.name;frame.allow='autoplay';frame.src=w.image?`modes/${w.id}.html`:`theme.html?world=${w.id}`;$('frame-holder').replaceChildren(frame);frame.addEventListener('load',()=>{send({type:'capy-sound',enabled:sound});meme();});history.pushState(null,'','#'+w.id);}
window.capyMenu=()=>{if(!current)return false;frame?.remove();frame=null;current=null;$('player').hidden=true;$('gallery').hidden=false;document.body.classList.remove('playing');history.replaceState(null,'',location.pathname);cards();return true;};
$('home').addEventListener('click',e=>{e.preventDefault();window.capyMenu();});$('menu').addEventListener('click',window.capyMenu);$('meme').addEventListener('click',meme); document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>send({type:'capy-action',action:b.dataset.action})));
$('sound').addEventListener('click',()=>{sound=!sound;$('sound').setAttribute('aria-pressed',String(sound));$('sound').textContent=sound?'♫ Звук вкл.':'♫ Звук выкл.';send({type:'capy-sound',enabled:sound});});
window.addEventListener('message',e=>{if(!frame||e.source!==frame.contentWindow||e.origin!==location.origin)return;if(e.data?.type==='capy-actions'){const b=document.querySelectorAll('[data-action]');b[1].textContent=e.data.labels[0];b[2].textContent=e.data.labels[1];}if(e.data?.type==='capy-score')$('world-best').textContent='Рекорд: '+best(current.id);if(e.data?.type==='capy-quote')$('meme').textContent=String(e.data.text).slice(0,250);});
document.addEventListener('keydown',e=>{if(e.code==='Escape')window.capyMenu();});cards();const initial=worlds.find(w=>w.id===location.hash.slice(1));if(initial)open(initial);

// Browser controls also work while focus remains on the surrounding page.
document.addEventListener('keydown',e=>{if(current&&e.code==='Space'&&!e.repeat&&!e.target.closest('button,a,input,textarea')){e.preventDefault();send({type:'capy-key'});}});
window.addEventListener('popstate',()=>{if(current)window.capyMenu();});
window.addEventListener('message',e=>{if(frame&&e.source===frame.contentWindow&&e.origin===location.origin&&e.data?.type==='capy-menu')window.capyMenu();});
$('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{$('meme').textContent='Полный экран доступен через меню браузера.';}});
if(window.CapyShare)$('fullscreen').hidden=true;
if('serviceWorker' in navigator&&!window.CapyShare&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
