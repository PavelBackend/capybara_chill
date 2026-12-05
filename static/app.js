const $ = id => document.getElementById(id);
let count = 0, paused = false, disco = false, audio = null, timer = null, toastTimer;
const phrases = ['я просто вращаюсь.', 'дедлайн? я грызун.', 'всё будет капибара.', 'мандарин — это шляпа.', 'осуждать? я лучше полежу.', 'у меня лапки. и ритм.', 'это мой рабочий созвон.'];
function toast(text) { $('toast').textContent = text; $('toast').classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2400); }
function talk() { $('bubble').textContent = phrases[Math.floor(Math.random() * phrases.length)]; }
function addCapys(n) {
  const amount = Math.min(n, 150 - count);
  for (let i = 0; i < amount; i++) {
    const c = document.createElement('div'); c.className = 'mini';
    const x = 3 + Math.random() * 88;
    const y = 35 + Math.random() * 48;
    c.style.cssText = `--x:${x}%;--y:${y}%;--size:${45 + Math.random() * 50}px;--delay:-${Math.random() * 25}s;`;
    c.innerHTML = '<img src="/static/capy.svg" alt="" draggable="false">';
    c.addEventListener('click', () => { talk(); score(); const r = c.getBoundingClientRect(); burst(r.x+r.width/2,r.y+r.height/2,8); c.animate([{translate:'0 0',rotate:'0deg'},{translate:`${Math.random()*160-80}px -100px`,rotate:'180deg'},{translate:'0 0',rotate:'360deg'}],{duration:850,easing:'ease-out'}); });
    $('herd').appendChild(c); count++;
  }
  $('count').textContent = count;
  window.dispatchEvent(new CustomEvent('capy-count', {detail:count}));
  $('count').nextElementSibling.textContent = count % 10 === 1 && count % 100 !== 11 ? 'капибара' : count % 10 >= 2 && count % 10 <= 4 && !(count % 100 >= 12 && count % 100 <= 14) ? 'капибары' : 'капибар';
  if (count >= 150) { $('add').disabled = true; $('add').textContent = 'Все в сборе ♥'; toast('150 капибар. Это уже государство.'); }
}
$('add').addEventListener('click', () => { addCapys(12); if(count < 150) toast('+12 капибар. Суеты по-прежнему ноль.'); });
$('hero').addEventListener('click', () => { talk(); score(); const r = $('hero').getBoundingClientRect(); burst(r.x+r.width/2,r.y+r.height/2,16); boing(); });
$('hero').addEventListener('keydown', e => { if(e.key==='Enter'||e.key===' ') {e.preventDefault(); $('hero').click();} });
$('speed').addEventListener('input', e => {
  const speed = Number(e.target.value); document.documentElement.style.setProperty('--spin', `${9 / speed}s`); document.documentElement.style.setProperty('--drift', `${24 / speed}s`);
  $('speed-label').textContent = speed < .65 ? 'дзен' : speed < 1.4 ? 'на чилле' : speed < 2.3 ? 'есть движ' : 'КАПИ-ТУРБО';
});
$('pause').addEventListener('click', () => {
  paused = !paused; document.body.classList.toggle('paused', paused); $('pause').textContent = paused ? '▶' : 'Ⅱ'; $('pause').setAttribute('aria-pressed', String(paused)); $('pause').setAttribute('aria-label', paused ? 'Продолжить вращение' : 'Приостановить вращение');
  $('bubble').textContent = paused ? 'перерыв на ничего.' : 'ну всё, закрутилось.';
  for (const layer of [$('effects'), $('rain-layer')]) for (const animation of layer.getAnimations({subtree:true})) paused ? animation.pause() : animation.play();
});
$('disco').addEventListener('click', () => { disco = !disco; document.body.classList.toggle('disco', disco); $('disco').setAttribute('aria-pressed', String(disco)); toast(disco ? 'Дискотека объявляется капибарной!' : 'Возвращаемся на чилл.'); });
async function toggleSound() {
  if (audio) { clearInterval(timer); await audio.close(); audio = null; $('sound').textContent = '♫ Звук выключен'; $('sound').setAttribute('aria-pressed', 'false'); return; }
  try {
    audio = new (window.AudioContext || window.webkitAudioContext)(); await audio.resume(); let beat = 0;
    const notes = [130.81,164.81,196,164.81,110,130.81,164.81,196];
    timer = setInterval(() => {
      if (paused || !audio) return;
      const t = audio.currentTime, osc = audio.createOscillator(), gain = audio.createGain(); osc.type = 'sine'; osc.frequency.value = notes[beat++ % notes.length]; gain.gain.setValueAtTime(0,t); gain.gain.linearRampToValueAtTime(.13,t+.015); gain.gain.exponentialRampToValueAtTime(.001,t+.3); osc.connect(gain); gain.connect(audio.destination); osc.start(t); osc.stop(t+.32);
      if(beat % 2 === 0) { const kick = audio.createOscillator(), kg = audio.createGain(); kick.frequency.setValueAtTime(120,t); kick.frequency.exponentialRampToValueAtTime(45,t+.15); kg.gain.setValueAtTime(.12,t); kg.gain.exponentialRampToValueAtTime(.001,t+.2); kick.connect(kg); kg.connect(audio.destination); kick.start(t); kick.stop(t+.22); }
    }, 260);
    $('sound').textContent = '♫ Звук включён'; $('sound').setAttribute('aria-pressed', 'true');
  } catch { if(audio) { await audio.close().catch(()=>{}); audio = null; } toast('Браузер не смог включить звук. Капибары танцуют дальше.'); }
}
$('sound').addEventListener('click', toggleSound);
addCapys(24);

let combo = 0, comboTimer, caught = 0, rainTimer, rainEnd, chaosEnd, chaosActive = false;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function score() {
  combo++; clearTimeout(comboTimer); $('combo').textContent = `×${combo}`;
  $('rank').textContent = combo < 5 ? 'разминаем лапки' : combo < 10 ? 'уважаемый капибрат' : combo < 20 ? 'МАГИСТР ТЫГЫДЫКА' : 'ВЕРХОВНЫЙ КАПИБОГ';
  $('combo').animate([{transform:'scale(1.5) rotate(-8deg)'},{transform:'scale(1) rotate(0)'}],{duration:250});
  if(combo % 5 === 0) announce(`${combo}× КАПИ-КОМБО!`);
  comboTimer = setTimeout(() => { combo = 0; $('combo').textContent='×0'; $('rank').textContent='ещё разок? лапки помнят.'; }, 2500);
}
function boing() {
  if(!audio || paused) return;
  const t=audio.currentTime, o=audio.createOscillator(), g=audio.createGain(); o.type='triangle'; o.frequency.setValueAtTime(180,t); o.frequency.exponentialRampToValueAtTime(650,t+.09); o.frequency.exponentialRampToValueAtTime(100,t+.25); g.gain.setValueAtTime(.07,t); g.gain.exponentialRampToValueAtTime(.001,t+.28); o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.3);
}
function announce(text) {
  $('announcement').textContent=text;
  $('announcement').getAnimations().forEach(a=>a.cancel());
  $('announcement').animate([{opacity:0,transform:'translate(-50%,-30%) scale(.6) rotate(-7deg)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.2},{opacity:1,offset:.7},{opacity:0,transform:'translate(-50%,-80%) scale(1.1)'}],{duration:1400});
}
function burst(x,y,n=30) {
  if(paused) return;
  const layer=$('effects');
  for(let i=0;i<n && layer.childElementCount<180;i++) {
    const p=document.createElement('span'); p.className='particle'; p.textContent=['🍊','✦','♥','🥬'][Math.floor(Math.random()*4)]; p.style.left=`${x}px`;p.style.top=`${y}px`;layer.append(p);
    const angle=Math.random()*Math.PI*2, dist=60+Math.random()*210;
    const animation=p.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:1},{transform:`translate(${Math.cos(angle)*dist}px,${Math.sin(angle)*dist+100}px) rotate(${Math.random()*600}deg) scale(1.2)`,opacity:0}],{duration:reducedMotion.matches?200:900+Math.random()*500,easing:'cubic-bezier(.12,.65,.4,1)'});
    animation.finished.then(()=>p.remove()).catch(()=>p.remove());
  }
}
function rainDrop() {
  if(window.capy3d) { if(!paused) window.capy3d.rainDrop(); return; }
  if(paused || $('rain-layer').childElementCount>=35) return;
  const drop=document.createElement('button');drop.className='rain-capy';drop.setAttribute('aria-label','Поймать капибару');drop.innerHTML='<img src="/static/capy.svg" alt="">';
  drop.style.left=`${Math.random()*Math.max(0,innerWidth-90)}px`; $('rain-layer').append(drop);
  const animation=drop.animate([{transform:'translateY(-120px) rotate(-30deg)'},{transform:`translateY(${innerHeight+130}px) rotate(${360+Math.random()*360}deg)`}],{duration:reducedMotion.matches?9000:3500+Math.random()*2500,easing:'linear'});
  animation.finished.then(()=>drop.remove()).catch(()=>drop.remove());
  drop.addEventListener('click',()=>{const r=drop.getBoundingClientRect();caught++;$('caught').textContent=`Поймано: ${caught}`;score();boing();burst(r.x+40,r.y+30,10);animation.cancel();drop.remove();});
}
function startRain() {
  if(paused) {toast('Сначала сними паузу — капибары на перекуре.');return;}
  clearInterval(rainTimer);clearTimeout(rainEnd);rainDrop();rainTimer=setInterval(rainDrop,chaosActive?140:280);
  rainEnd=setTimeout(()=>clearInterval(rainTimer),6500);announce('ОСАДКИ: 100% КАПИБАРЫ');
}
function mandarinBlast() {
  if(paused) {toast('Мандарины тоже на паузе.');return;}
  burst(innerWidth/2,innerHeight*.45,65);boing();score();$('bubble').textContent='витамин C. C — capybara.';
}
function endChaos() {
  chaosActive=false;document.body.classList.remove('chaos');$('chaos').textContent='МНЕ НУЖЕН ХАОС ';const k=document.createElement('kbd');k.textContent='C';$('chaos').append(k);$('chaos').setAttribute('aria-pressed','false');toast('Хаос окончен. Капибары требуют добавки.');
}
function chaosMode() {
  if(paused) {toast('Сначала сними паузу. Хаосу нужны лапки.');return;}
  if(chaosActive){clearTimeout(chaosEnd);endChaos();return;}
  chaosActive=true;document.body.classList.add('chaos');$('chaos').textContent='ЛАДНО, ХВАТИТ ХАОСА';$('chaos').setAttribute('aria-pressed','true');
  addCapys(24);startRain();mandarinBlast();$('bubble').textContent='МАТЬ КАПИБАРЬЯ, МЫ ВЗЛЕТАЕМ';announce('КАПИБАРОКАЛИПСИС');chaosEnd=setTimeout(endChaos,9000);
}
$('rain').addEventListener('click',startRain);$('mandarin').addEventListener('click',mandarinBlast);$('chaos').addEventListener('click',chaosMode);
document.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName)||e.target.isContentEditable)return;const actions={KeyR:startRain,KeyM:mandarinBlast,KeyC:chaosMode};if(actions[e.code]){e.preventDefault();actions[e.code]();}});
window.capyGame = {
  tap(x,y) { talk();score();boing();burst(x,y,12); },
  catch(x,y) { caught++;$('caught').textContent=`Поймано: ${caught}`;score();boing();burst(x,y,16); }
};
