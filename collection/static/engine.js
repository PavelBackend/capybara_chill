import {worlds} from './themes.js';
const id=window.frameElement?.dataset.world||new URLSearchParams(location.search).get('world')||location.hash.slice(1)||'planets',world=worlds.find(w=>w.id===id)||worlds[0];
const $=id=>document.getElementById(id),canvas=$('stage'),ctx=canvas.getContext('2d'),image=new Image();image.src=`assets/${world.id}.svg`;
document.title=world.name;document.documentElement.style.setProperty('--accent',world.color);$('mode-name').textContent=world.icon+' '+world.name;$('unit').textContent=world.unit;$('boost').textContent=world.icon+' '+world.action;$('quote').textContent=world.memes[0];
let width=1,height=1,angle=0,velocity=0,score=0,last=performance.now(),time=0,boost=0,audio=null;
window.capyTap=()=>spin();
window.capySpin=(superMode=false)=>{boost=superMode?4:1.6;spin(superMode?65:35);};
const variants=[0,1,2].map(n=>{const img=new Image();img.src=`assets/${world.id}-${n}.svg`;return img;});
const particles=[],stars=Array.from({length:95},()=>({x:Math.random(),y:Math.random(),size:.5+Math.random()*1.5}));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function resize(){width=canvas.clientWidth;height=canvas.clientHeight;const ratio=Math.min(devicePixelRatio,1.5);canvas.width=width*ratio;canvas.height=height*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);}
new ResizeObserver(resize).observe(canvas);
function roundRect(x,y,w,h,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function line(x1,y1,x2,y2,color,w=2){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function text(t,x,y,size=14,color='#fff5dd'){ctx.fillStyle=color;ctx.font=`700 ${size}px Arial`;ctx.textAlign='center';ctx.fillText(t,x,y);}
function spark(){for(let i=0;i<5&&particles.length<40;i++)particles.push({x:width/2,y:height*.57,vx:(Math.random()-.5)*210,vy:-80-Math.random()*120,life:1,emoji:[world.icon,'🍊','✦'][Math.floor(Math.random()*3)]});}
function beep(){try{if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.type=id==='deploy'?'square':'sine';o.frequency.setValueAtTime(160+Math.random()*200,t);o.frequency.exponentialRampToValueAtTime(100,t+.13);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.15);}catch{}}
function spin(power=24){velocity=Math.min(velocity+power,70);spark();beep();}
canvas.addEventListener('pointerdown',e=>{if(e.button>0)return;spin();});
window.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&e.target.tagName!=='BUTTON'){e.preventDefault();spin();}});
$('boost').addEventListener('click',()=>{boost=2.5;spin(40);$('quote').textContent=world.memes[Math.floor(Math.random()*world.memes.length)];});
function backdrop(){
  const colors={planets:['#070919','#292048'],plot:['#241137','#47255b'],metro:['#0d2436','#30534c'],deploy:['#081b22','#123a34'],bath:['#3c2430','#8d5b3c'],pirate:['#18384a','#248b9a']}[id]||['#101620','#253c3f'];
  const gradient=ctx.createLinearGradient(0,0,0,height);gradient.addColorStop(0,colors[0]);gradient.addColorStop(1,colors[1]);ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
  if(id==='planets'){for(const star of stars){ctx.fillStyle=`rgba(238,230,255,${.35+star.size*.25})`;ctx.beginPath();ctx.arc(star.x*width,(star.y*height+time*5)%height,star.size,0,Math.PI*2);ctx.fill();}return;}
  if(id==='plot'){roundRect(0,height*.25,width*.1,height*.65,8,'#6e244f');roundRect(width*.9,height*.25,width*.1,height*.65,8,'#6e244f');text('СЦЕНАРИЙ НЕ НАЙДЕН',width/2,height*.32,12,'#d5b5ff77');text('?',width*.18,height*.63,42,'#e8c9fa55');text('!',width*.82,height*.59,45,'#e8c9fa55');}
  if(id==='metro'){for(const x of [width*.04,width*.69]){roundRect(x,height*.29,width*.27,height*.24,20,'#7c9f9b');roundRect(x+5,height*.3,width*.27-10,height*.21,16,'#0e1d28');for(let j=0;j<4;j++){const xx=x+((time*(30+velocity*4)+j*35)%(width*.27));line(xx,height*.32,xx,height*.48,'#cecb8a60',3);}}line(0,height*.27,width,height*.27,'#cad5ca',5);for(let x=width*.2;x<width;x+=width*.3){line(x,height*.27,x,height*.35,'#bbc6b8',3);ctx.strokeStyle='#b7c9b4';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,height*.37,10,0,Math.PI*2);ctx.stroke();}roundRect(0,height*.78,width,height*.1,8,'#52747d');text('КОЛЬЦЕВАЯ ЛИНИЯ ЧИЛЛА',width/2,height*.88,10,'#c4e3d1');}
  if(id==='deploy'){const size=Math.min(width*.75,410);roundRect((width-size)/2,height*.33,size,height*.4,14,'#071d1e');ctx.textAlign='left';ctx.fillStyle='#81dbb04a';ctx.font='12px monospace';['$ npm run chill','> капибара запущена','✓ лапки собраны','✓ мандарин подключён',boost>0?'⚠ ПРОД КРУТИТСЯ':'0 ошибок. 100% дзена.'].forEach((s,i)=>ctx.fillText(s,(width-size)/2+18,height*.38+i*25));for(let i=0;i<5;i++)text(['{ }','git','404','ok',';'][i],width*(i+1)/6,height*.79+Math.sin(time+i)*15,15,'#74e6bd44');}
  if(id==='bath'){for(let x=0;x<width;x+=55)line(x,0,x,height,'#e8c78d18',2);roundRect(width*.09,height*.32,width*.22,height*.2,12,'#25384c');text('❄',width*.2,height*.45,30,'#badce4');for(let i=0;i<7;i++){const x=width*(i+1)/8+Math.sin(time*.6+i)*18,y=height*.75-((time*12+i*37)%(height*.48));ctx.fillStyle='#fff3df0c';ctx.beginPath();ctx.ellipse(x,y,20+i*2,12,Math.sin(i),0,Math.PI*2);ctx.fill();}}
  if(id==='pirate'){text('☁',width*.16,height*.31,55,'#d9e9e533');text('☁',width*.83,height*.25,70,'#d9e9e522');for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(0,height*.68+i*24);for(let x=0;x<=width;x+=8)ctx.lineTo(x,height*.68+i*24+Math.sin(x*.018+time*1.5+i)*8);ctx.strokeStyle='#bbf5e62a';ctx.lineWidth=3;ctx.stroke();}line(width*.2,height*.38,width*.2,height*.7,'#a6855e',5);ctx.fillStyle='#eadfba';ctx.beginPath();ctx.moveTo(width*.2,height*.38);ctx.lineTo(width*.2+50,height*.55);ctx.lineTo(width*.2,height*.56);ctx.fill();}
}
function drawPlanets(){const variant=variants[window.capyLook||0];if(variant?.complete&&variant.naturalWidth&&image.src!==variant.src)image.src=variant.src;
  const cx=width/2,cy=height*.55,scale=Math.min(width/680,height/570),orbit=Math.max(70,Math.min(width*.39,height*.3));
  for(let i=0;i<4;i++){ctx.strokeStyle='#d0bcff24';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(cx,cy,orbit*(.62+i*.2),orbit*(.31+i*.1),-.2,0,Math.PI*2);ctx.stroke();}
  const center=Math.min(Math.min(95,Math.max(55,80*scale))*(window.capyGrowth||1),width*.58,Math.max(70,(height-130)*.65));ctx.save();ctx.translate(cx,cy);ctx.rotate(reduced.matches?0:(angle+time*.25)*.25);ctx.shadowColor='#ffbc5977';ctx.shadowBlur=35;if(image.complete&&image.naturalWidth)ctx.drawImage(image,-center*.65,-center*.65,center*1.3,center*1.3);ctx.restore();
  const palette=['#95d7d8','#c8b4ff','#eda98f','#b8dc7b','#f1d18e','#a8b6ed'];
  for(let i=0;i<6;i++){const a=(reduced.matches?0:(angle+time*.25)*(.12+i*.025))+i*Math.PI/3,r=orbit*(.7+(i%3)*.2),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.51;const size=Math.max(26,Math.min(51,38*scale));ctx.save();ctx.translate(x,y);ctx.rotate(reduced.matches?0:(angle+time*.25)*(.45+i*.07));ctx.fillStyle=palette[i];ctx.beginPath();ctx.arc(0,0,size*.5,0,Math.PI*2);ctx.fill();if(image.complete&&image.naturalWidth)ctx.drawImage(image,-size*.58,-size*.58,size*1.16,size*1.16);ctx.restore();if(i===4){ctx.strokeStyle='#fae2a9aa';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,size*.8,size*.2,-.4,0,Math.PI*2);ctx.stroke();}}
  text('КАПИТУРН · МАНДАРИОН · ЛАПТУН',cx,height*.81,9,'#c6b8e8aa');
}
function drawCapy(){const variant=variants[window.capyLook||0];if(variant?.complete&&variant.naturalWidth&&image.src!==variant.src)image.src=variant.src;const size=Math.min(Math.min(width*.46,height*.35,230)*(window.capyGrowth||1),width*.93,Math.max(80,(height-130)*.88)),x=width/2,y=height*.58;ctx.save();ctx.translate(x,y);if(!reduced.matches){if(id==='bath'||id==='metro')ctx.scale(Math.cos(angle)*.8+Math.sign(Math.cos(angle)||1)*.2,1);else ctx.rotate(angle);}ctx.shadowColor='#0006';ctx.shadowBlur=20;if(image.complete&&image.naturalWidth)ctx.drawImage(image,-size/2,-size/2,size,size*.84);ctx.restore();if(id==='bath'){roundRect(width*.24,height*.68,width*.52,height*.12,15,'#875c36');line(width*.25,height*.7,width*.75,height*.7,'#d2a970',6);text('♨',width/2,height*.76,20,'#f0d7a5');}}
function frame(now){const dt=Math.min((now-last)/1000,.04);last=now;time+=dt;
  if(boost>0){boost-=dt;velocity=Math.max(velocity,35);}angle+=velocity*dt;velocity*=Math.exp(-2.6*dt);if(velocity<.02)velocity=0;
  const next=Math.floor(angle/(Math.PI*2));if(next!==score){score=next;$('score').textContent=score;$('rank').textContent=score<10?'НОВИЧОК КРУГОВОРОТА':score<40?'УВАЖАЕМЫЙ КАПИБРАТ':score<100?'КАНДИДАТ КАПИБАРНЫХ НАУК':'ВЕРХОВНЫЙ ПОВЕЛИТЕЛЬ ОБОРОТОВ';}
  backdrop();id==='planets'?drawPlanets():drawCapy();
  for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=160*dt;ctx.globalAlpha=Math.max(0,p.life);text(p.emoji,p.x,p.y,24);if(p.life<=0)particles.splice(i,1);}ctx.globalAlpha=1;requestAnimationFrame(frame);
}
resize();requestAnimationFrame(frame);
