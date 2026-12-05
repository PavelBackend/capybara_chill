import {createWorld,launch,step,TOTAL} from './physics.js';
import {createScene} from './scene.js';

const $=id=>document.getElementById(id),view=createScene($('capy-scene')),canvas=view.canvas;
let world=createWorld(),state='ready',drag=null,charge=0,keyStart=0,score=0,best=0,last=performance.now(),audio=null,sound=false;
try{best=Number(localStorage.getItem('capy-domino-best'))||0;}catch{}
$('best').textContent=best;
function setState(next){state=next;document.body.classList.remove('ready','aiming','flying','done');document.body.classList.add(next);$('throw').disabled=next==='flying'||next==='aiming';}
function pop(text){$('callout').textContent=text;$('callout').getAnimations().forEach(a=>a.cancel());$('callout').animate([{opacity:0,transform:'translate(-50%,-30%) scale(.8)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.15},{opacity:1,offset:.7},{opacity:0,transform:'translate(-50%,-70%)'}],{duration:1200});}
function tone(f=180){if(!sound)return;try{if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.5,t+.1);g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.15);}catch{}}
function reset(){world=createWorld();score=0;charge=0;drag=null;keyStart=0;$('score').textContent='0';$('throw').textContent='Бросить';$('instruction').innerHTML='Потяни капибару к себе. <b>Отпусти.</b>';$('round-label').textContent='ОДИН БРОСОК — ОДНА ЦЕПОЧКА';$('round-message').textContent='Попробуй уложить всю стаю.';$('comment').textContent='Невозмутимость передаётся по цепочке.';view.setAim(0,-1,0);setState('ready');}
function fire(dx=0,dz=-1,power=.7){if(state!=='ready'&&state!=='aiming')return;view.setAim(0,-1,0);launch(world,dx,dz,power);setState('flying');tone(120);$('round-label').textContent='ЦЕПНАЯ РЕАКЦИЯ';$('round-message').textContent='Смотри, как передаётся чилл.';$('comment').textContent='Кто-то прилёг. Остальные поддержали.';}
function finish(){setState('done');$('throw').textContent='Ещё бросок';const record=world.score>best;if(record){best=world.score;try{localStorage.setItem('capy-domino-best',String(best));}catch{}$('best').textContent=best;}
  const text=world.score===TOTAL?'Вся стая на чилле.':world.score>=35?'Цепочка что надо.':world.score>=15?'Уже лежим коллективно.':'Разминка лапок.';
  $('instruction').innerHTML='Ещё раз? <b>Попробуй другой угол.</b>';$('round-label').textContent=record?'НОВЫЙ ЛИЧНЫЙ РЕКОРД':'БРОСОК ЗАВЕРШЁН';$('round-message').textContent=`${text} ${world.score} из ${TOTAL}.`;pop(world.score===TOTAL?'ВСЕ ПОЛЕГЛИ':record?'ЛИЧНЫЙ РЕКОРД':'ХОРОШО ЛЕЖИМ');
}
function aiming(dx,dy){const length=Math.hypot(dx,dy);charge=Math.min(length/160,1);$('power-fill').style.width=`${charge*100}%`;view.setAim(-dx,-Math.max(25,dy),charge);}
canvas.addEventListener('pointerdown',e=>{if(state!=='ready'||e.button>0)return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId);setState('aiming');aiming(0,0);});
canvas.addEventListener('pointermove',e=>{if(drag&&drag.id===e.pointerId)aiming(e.clientX-drag.x,e.clientY-drag.y);});
canvas.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;if(Math.hypot(dx,dy)<12){charge=0;view.setAim(0,-1,0);setState('ready');return;}fire(-dx,-Math.max(25,dy),charge);});
function cancelAim(){drag=null;keyStart=0;charge=0;if(state==='aiming'){view.setAim(0,-1,0);setState('ready');}}
canvas.addEventListener('pointercancel',cancelAim);
$('throw').addEventListener('click',()=>{if(state==='done')reset();else fire();});
$('sound').addEventListener('click',()=>{sound=!sound;$('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',sound?'Выключить звук':'Включить звук');$('sound').innerHTML=`♫ <span>Звук ${sound?'вкл.':'выкл.'}</span>`;if(sound)tone(280);});
document.addEventListener('keydown',e=>{if(e.code!=='Space'||e.target.closest('button,a,input,textarea')||e.repeat)return;e.preventDefault();if(state==='done'){reset();return;}if(state==='ready'){keyStart=performance.now();setState('aiming');}});
document.addEventListener('keyup',e=>{if(e.code==='Space'&&keyStart){e.preventDefault();keyStart=0;fire(0,-1,charge);}});
window.addEventListener('blur',cancelAim);document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAim();audio?.suspend().catch(()=>{});}else last=performance.now();});
function frame(now){const dt=Math.min((now-last)/1000,.035);last=now;
  if(!document.hidden){
    if(keyStart){charge=Math.min((now-keyStart)/1000,1);$('power-fill').style.width=`${charge*100}%`;view.setAim(0,-1,charge);}
    if(state==='flying'){
      step(world,dt);
      if(world.score!==score){const old=score;score=world.score;$('score').textContent=score;tone(180+score*7);if(Math.floor(score/10)>Math.floor(old/10))pop(score>=40?'МАССОВЫЙ ЧИЛЛ':score>=20?'ПОШЛА ЦЕПОЧКА':'ПЕРВЫЕ ПРИЛЕГЛИ');}
      if(world.finished)finish();
    }
    view.render(world,state,charge);
  }
  requestAnimationFrame(frame);
}
setState('ready');requestAnimationFrame(frame);
