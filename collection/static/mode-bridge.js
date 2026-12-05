import {worlds} from './themes.js';
const id=new URLSearchParams(location.search).get('world')||location.pathname.split('/').pop().replace('.html','');
const world=worlds.find(w=>w.id===id);let taps=0,last=0;
if(world){
  if(typeof jokes!=='undefined'&&Array.isArray(jokes))jokes.push(...world.memes);
  if(typeof funnyPhrases!=='undefined'&&Array.isArray(funnyPhrases))funnyPhrases.push(...world.memes);
  if(typeof epicPhrases!=='undefined'&&Array.isArray(epicPhrases))epicPhrases.push(...world.memes);
  function quote(text){const target=document.querySelector('#speech-bubble,#bubble,#quote');if(target)target.textContent=text;parent.postMessage({type:'capy-quote',text},location.origin);}
  document.addEventListener('pointerdown',()=>{if(++taps%3===0&&performance.now()-last>650){last=performance.now();setTimeout(()=>quote(world.memes[Math.floor(Math.random()*world.memes.length)]),35);}},{capture:true});
  window.addEventListener('message',e=>{if(e.source===parent&&e.origin===location.origin&&e.data?.type==='capy-meme')quote(String(e.data.text).slice(0,250));});
  const score=document.getElementById('score');if(score)new MutationObserver(()=>{const value=Number(score.textContent.replace(/\D/g,''))||0;try{const key='capyverse-best-'+id;if(value>(Number(localStorage.getItem(key))||0))localStorage.setItem(key,String(value));}catch{}parent.postMessage({type:'capy-score',value},location.origin);}).observe(score,{childList:true,characterData:true,subtree:true});
}
