export function crosses67(from,to){for(let factor=1;factor<=Math.max(1,to);factor*=10){const block=100*factor;let start=Math.floor((from+1)/block)*block+67*factor;if(start+factor-1<from+1)start+=block;if(Math.max(start,from+1)<=Math.min(start+factor-1,to))return true;}return false;}
export const rules={
planets:{marks:[108,365,1967,3000],boss:'Ретроградный Капитурн',actions:['Сдвинуть орбиту','Большой капи-взрыв']},
ballet:{marks:[32,132,1032,3032],boss:'Критик из первого ряда',actions:['Пуанты в дрифт','Лебединый торнадо']},
office:{marks:[59,179,1759,3059],boss:'Созвон в 17:59',actions:['Эспрессо в кресло','Уволить дедлайн']},
shawarma:{marks:[24,124,1024,3024],boss:'Очередь в 24:00',actions:['Двойной чесночный','Лавашный ураган']},
overdrive:{marks:[90,360,1440,3000],boss:'Инспектор тормозов',actions:['Отменить тормоза','Капибарный гиперзвук']},
plot:{marks:[13,113,1313,3013],boss:'Сценарист без сценария',actions:['Сменить жанр','Сломать четвёртую стену']},
metro:{marks:[11,101,999,3000],boss:'Час пик на кольцевой',actions:['Уехать на кольцевую','Поезд в измерение чилла']},
deploy:{marks:[42,404,2000,3000],boss:'Ошибка 404 в пятницу',actions:['Поправить одну строчку','Деплой прямо в космос']},
bath:{marks:[40,100,1000,3040],boss:'Банщик при 100°',actions:['Поддать чилла','Веник просветления']},
pirate:{marks:[77,777,1777,3077],boss:'Кракен с ипотекой',actions:['Залп компотом','Мандариновый абордаж']}
};

export function createBoss(index,now){const seconds=Math.min(10,7+Math.floor(index/2));return {goal:Math.min(120,20+index*8+index*index*2),taps:0,end:now+seconds*1000,lastHit:now,level:index+1};}
export function hitBoss(boss,now=performance.now()){boss.lastHit=now;boss.taps++;return boss.taps>=boss.goal;}
export function bossMark(rule,index){return rule.marks[index]??rule.marks.at(-1)+Math.round(1500*Math.pow(1.45,index-rule.marks.length));}

const emojis={planets:["🪐","☄️"],ballet:["🩰","🦢"],office:["☕","🔥"],shawarma:["🧄","🌶️"],overdrive:["⚡","🚀"],plot:["🎭","🌀"],metro:["🚇","🛤️"],deploy:["💻","💥"],bath:["♨️","🍃"],pirate:["🏴‍☠️","🍊"]};for(const [id,r] of Object.entries(rules))r.actions=r.actions.map((a,i)=>emojis[id][i]+" "+a);
