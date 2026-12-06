import {sessionText} from './session.js';
import {worlds} from './themes.js';
import {crosses67,rules,createBoss,hitBoss,bossMark} from './events.js';
const id=window.frameElement?.dataset.world||new URLSearchParams(location.search).get('world')||location.hash.slice(1)||location.pathname.split('/').pop().replace('.html','');
const world=worlds.find(w=>w.id===id),rule=rules[id];
if(world&&rule){
  const base=new URL('.',import.meta.url),sprite=document.querySelector('#dancer-container,#capy-spinner,#capy-wrap,#capybara');
  if(sprite)sprite.classList.add('capy-sprite');
  const stats={wins:0,supers:0,sevens:0,peak:0,turns:0,superName:rule.actions[1]};
  function sound(event){parent.postMessage({type:'capy-audio',event},new URL(document.baseURI).origin);}
  let previous=0,taps=[],lastQuote=0,boss=null,mark=0,wins=0,look=-1,stickerCount=0,lastPlot=0,plotIndex=0,pausedAt=0;
  const hud=document.createElement('div');hud.className='capy-hud';hud.innerHTML='<strong class="count">0</strong><small>оборотов</small><span class="chill">НА ЧИЛЛЕ</span><div class="boss" hidden><img class="boss-face" alt="Босс"><div class="boss-info"><small class="boss-level"></small><b></b><progress max="1" value="1"></progress><span></span></div></div>';document.body.append(hud);
  hud.querySelector('small').textContent=world.unit||({ballet:'фуэте',office:'оборотов кресла',shawarma:'оборотов вертела'}[id]||'оборотов');
  const bossUI=hud.querySelector('.boss'),meter=bossUI.querySelector('progress');
  function quote(text){const target=document.querySelector('#speech-bubble,#bubble,#quote,#speech');if(target)target.textContent=text;parent.postMessage({type:'capy-quote',text},new URL(document.baseURI).origin);}
  function randomMeme(){quote(world.memes[Math.floor(Math.random()*world.memes.length)]);}
  if(typeof jokes!=='undefined'&&Array.isArray(jokes))jokes.push(...world.memes);
  if(typeof funnyPhrases!=='undefined'&&Array.isArray(funnyPhrases))funnyPhrases.push(...world.memes);
  if(typeof epicPhrases!=='undefined'&&Array.isArray(epicPhrases))epicPhrases.push(...world.memes);
  function toast(text){quote(text);}
  function sticker(){if(stickerCount>=2)return;stickerCount++;stats.sevens++;const el=document.createElement('div');el.className='sticker67';el.style.right='8px';el.style.top='112px';el.innerHTML=`<img src="${new URL('assets/capy.svg',base)}" alt=""><b>67</b>`;document.body.append(el);setTimeout(()=>{el.remove();stickerCount--;},1800);}
  function dress(n){if(n===look)return;look=n;window.capyLook=n;if(sprite){sprite.classList.toggle('capy-regal',n===2);const svg=sprite.tagName.toLowerCase()==='svg'?sprite:sprite.querySelector('svg');if(svg){svg.querySelector('[data-costume]')?.remove();const ns='http://www.w3.org/2000/svg',g=document.createElementNS(ns,'g');g.dataset.costume='true';const box=svg.viewBox.baseVal,scale=box.width/300;g.setAttribute('transform',`scale(${scale})`);g.innerHTML=n===1?'<path d="M75 150Q150 130 225 150L212 230H88Z" fill="#abc9db" stroke="#465d75" stroke-width="3"/><path d="M143 150L160 228M100 180L200 180" stroke="#f6edca" stroke-width="6"/>':n===2?'<path d="M100 63L95 20L130 41L150 8L174 41L207 20L204 63Z" fill="#ffdc79" stroke="#8f6834" stroke-width="3"/><circle cx="150" cy="37" r="6" fill="#b77ad2"/>':'';svg.append(g);}}}
  function boost(superMode=false){if(superMode)stats.supers++;sound('gesture');
    if(window.capySpin)window.capySpin(superMode);
    else if(id==='ballet')document.getElementById(superMode?'btn-encore':'btn-rosin')?.click();
    else if(id==='office')document.getElementById(superMode?'btn-deadline':'btn-coffee')?.click();
    else if(id==='shawarma')document.getElementById(superMode?'btn-chili':'btn-garlic')?.click();
    else if(typeof triggerFlip==='function')for(let n=0;n<(superMode?7:3);n++)triggerFlip(innerWidth/2,innerHeight/2);
    randomMeme();sceneEvent(superMode);if(superMode){dress(2);document.querySelector('#stage,#arena')?.animate([{translate:'0 0'},{translate:'0 -18px'},{translate:'0 0'}],{duration:700});}
    if(id==='plot')plotTwist();
  }
  function sceneEvent(superMode){
    const emojis={planets:['🪐','🍊','☄'],ballet:['🌹','🦢','🩰'],office:['☕','📄','🪑'],shawarma:['🧄','🌯','🌶'],overdrive:['⚡','🚀','✦'],plot:['🎬','❓','🍊'],metro:['🚇','🎫','🚪'],deploy:['💻','🐛','☕'],bath:['♨','🍃','🫧'],pirate:['🏴‍☠️','🍊','⚓']}[id];
    for(let i=0;i<(superMode?10:4);i++){const el=document.createElement('span');el.textContent=emojis[i%emojis.length];el.style.cssText=`position:fixed;pointer-events:none;z-index:125;left:${10+Math.random()*70}%;top:${35+Math.random()*30}%;font-size:${superMode?45:28}px`;document.body.append(el);const a=el.animate([{translate:'0 30px',opacity:0},{translate:'0 0',opacity:1,offset:.2},{translate:`${(Math.random()-.5)*160}px -160px`,rotate:'120deg',opacity:0}],{duration:1800});a.finished.then(()=>el.remove()).catch(()=>el.remove());}
    if(superMode&&id!=='plot')toast(rule.actions[1]+'!');
  }
  function plotTwist(){
    const event=plotIndex++%7;
    if(event===0||event===4){const el=document.createElement('div');el.className='plot-scene';el.style.background=event===0?'#254394':'#181326';el.innerHTML=event===0?'<strong>:)</strong><p>Капибара перестала суетиться.</p><p>Сбор данных о чилле: 100%</p><small>Это сюжетный экран внутри игры</small><button>Вернуться в реальность</button>':'<strong>КОНЕЦ?</strong><p>Бюджет фильма съеден капибарой.</p><small>Сцена после титров уже ждёт</small><button>Я остаюсь после титров</button>';document.body.append(el);const done=()=>el.remove();el.addEventListener('pointerdown',done);setTimeout(done,4000);}
    else if(event===1){document.body.classList.add('plot-mirror');toast('Сюжет пошёл налево. Буквально.');setTimeout(()=>document.body.classList.remove('plot-mirror'),4000);}
    else if(event===2){toast('🎬 Режиссёр — капибара. Бюджет — один мандарин.');document.body.classList.add('plot-credits');setTimeout(()=>document.body.classList.remove('plot-credits'),5000);}
    else if(event===3){dress((look+1)%3);toast('Подмена актёра. Профсоюз лапок одобрил.');}
    else if(event===5){for(let i=0;i<5;i++)setTimeout(sticker,i*180);toast('Внезапный спонсор сюжета: 67.');}
    else{toast('Гравитация ушла на обед.');document.querySelector('#stage')?.animate([{translate:'0 0'},{translate:'0 -65px',rotate:'12deg'},{translate:'0 0'}],{duration:2500});}
  }
  function tap(){sound('gesture');const now=performance.now();taps.push(now);if(boss){if(hitBoss(boss)){wins++;stats.wins=wins;sound('win');boss=null;bossUI.hidden=true;document.body.classList.remove('boss-active');dress(wins%3);toast('Босс прилёг. Чилл победил.');}}
    if(now-lastQuote>2200&&taps.length%3===0){randomMeme();lastQuote=now;}
    if(id==='plot'&&now-lastPlot>9000){lastPlot=now;plotTwist();}
  }
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('button,.plot-scene'))tap();},{capture:true});
  window.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat)tap();});
  function share(){stats.turns=previous;parent.postMessage({type:'capy-copy',text:sessionText(world,stats)},new URL(document.baseURI).origin);}
  window.addEventListener('message',e=>{if(e.source!==parent||e.origin!==new URL(document.baseURI).origin)return;if(e.data?.type==='capy-meme')quote(String(e.data.text).slice(0,250));if(e.data?.type==='capy-action'){if(e.data.action==='share')share();else boost(e.data.action==='super');}});
  const score=document.getElementById('score');
  function scoreChanged(){const value=Number(score?.textContent.replace(/\D/g,''))||0;if(value<=previous)return;hud.querySelector('.count').textContent=value;if(crosses67(previous,value))sticker();previous=value;
    try{const key='capyverse-best-'+id;if(value>(Number(localStorage.getItem(key))||0))localStorage.setItem(key,String(value));}catch{}
    parent.postMessage({type:'capy-score',value},new URL(document.baseURI).origin);
    if(!boss&&value>=bossMark(rule,mark)){boss=createBoss(mark,performance.now());mark++;bossUI.hidden=false;document.body.classList.add('boss-active');bossUI.querySelector('b').textContent=rule.boss;bossUI.querySelector('.boss-face').src=new URL('assets/boss-'+id+'.svg',base);bossUI.querySelector('.boss-level').textContent='⚔ БОСС · УРОВЕНЬ '+boss.level;sound('boss');}
  }
  if(score)new MutationObserver(scoreChanged).observe(score,{childList:true,characterData:true,subtree:true});
  setInterval(()=>{if(document.hidden)return;const now=performance.now();taps=taps.filter(t=>now-t<1000);const cps=taps.length;stats.peak=Math.max(stats.peak,cps);window.capyGrowth=1+Math.min(cps/8,1)*2.3;if(sprite){const max=Math.min((innerWidth-24)/Math.max(1,sprite.clientWidth),(innerHeight-125)/Math.max(1,sprite.clientHeight));sprite.style.setProperty('--growth',Math.max(.25,Math.min(.65+(window.capyGrowth-1)*.65,max)));}hud.querySelector('.chill').textContent=cps>=7?'АБСОЛЮТНЫЙ ЧИЛЛ':cps>=4?'УПИТАННЫЙ ДЗЕН':cps>=2?'КАПИБРАТ В ПОТОКЕ':'НА ЧИЛЛЕ';dress(cps>=6?2:cps>=3?1:0);if(boss){if(boss.level>=3&&now-boss.lastHit>900&&boss.taps>0){boss.taps=Math.max(0,boss.taps-.1);}meter.value=1-boss.taps/boss.goal;bossUI.querySelector('span').textContent=`Тапай! ${Math.floor(boss.taps)}/${boss.goal} · ${Math.max(0,Math.ceil((boss.end-now)/1000))}с`;if(now>=boss.end){boss=null;bossUI.hidden=true;document.body.classList.remove('boss-active');sound('lose');toast('Босс ушёл на обед. Обороты на месте.');}}},100);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pausedAt=performance.now();else{if(boss&&pausedAt)boss.end+=performance.now()-pausedAt;pausedAt=0;taps=[];}});
  dress(0);parent.postMessage({type:'capy-actions',labels:rule.actions},new URL(document.baseURI).origin);
}

window.addEventListener('message',e=>{if(e.source!==parent||e.origin!==new URL(document.baseURI).origin||e.data?.type!=='capy-key')return;document.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',bubbles:true}));});
window.addEventListener('keydown',e=>{if(e.code==='Escape')parent.postMessage({type:'capy-menu'},new URL(document.baseURI).origin);});
