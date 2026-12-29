// Each contrast keeps the viewpoint fixed. Mark particles in the speech script.
const nxFilmSet=[
['Движение',[
['行きます','いきます','Идёт','Человек удаляется от говорящего. Так говорят о движении к другому месту.'],
['来ます','きます','Приходит','Цель движения там, где говорящий или выбранная им точка отсчёта.'],
['帰ります','かえります','Возвращается домой','Важен возврат в своё место. Это может быть дом или своя страна.']]],
['Порог',[
['入ります','はいります','Входит','Движение через границу внутрь. Для места назначения используйте に.'],
['出ます','でます','Выходит','Для места, которое покидают, подходит を.']]],
['Лестница',[
['上がります','あがります','Поднимается','Человек движется с нижней ступени на верхнюю.'],
['下がります','さがります','Опускается','Высота уменьшается. Здесь опускается кабина лифта. Для спуска по лестнице обычно говорят 降ります.']]],
['Дверь',[
['開けます','あけます','Открываю','Человек действует на предмет. Перед глаголом у двери будет частица を.'],
['閉めます','しめます','Закрываю','Обратное действие над тем же предметом.'],
['ドアが開いています。','どあがあいています。','Дверь открыта.','Здесь ています показывает состояние после изменения. Форма 開いて образована от 開く.']]],
['Стул',[
['座ります','すわります','Садится','Стул как точку назначения отмечаем に.'],
['立ちます','たちます','Встаёт','Переход из положения сидя в положение стоя.']]],
['Транспорт',[
['乗ります','のります','Садится в транспорт','Транспорт, в который садятся, отмечают に.'],
['降ります','おります','Выходит из транспорта','Транспорт, из которого выходят, отмечают を.']]],
['Наличие',[
['本があります。','ほんがあります。','Есть книга.','あります используется здесь для предмета. То, что есть, отмечаем が.'],
['猫がいます。','ねこがいます。','Есть кошка.','Для человека или животного в такой конструкции используем います.']]],
['Подарок',[
['友達に本をあげます。','ともだちにほん[を]あげます。','Я дарю другу книгу.','Я даю. Получатель отмечен に, предмет — を.'],
['友達に本をもらいます。','ともだちにほん[を]もらいます。','Я получаю книгу от друга.','Я получаю. Источник можно обозначить に или から.'],
['友達が本をくれます。','ともだちがほん[を]くれます。','Друг дарит мне книгу.','Даёт друг, он отмечен が. Получаю я или кто-то из моих близких.']]],
['Предметы',[
['これ','これ','Это рядом со мной','Указываю на вещь рядом с собой.'],
['それ','それ','Это рядом с вами','Вещь находится у собеседника.'],
['あれ','あれ','Вон то','Вещь далеко от нас обоих.']]],
['Места',[
['ここ','ここ','Здесь','Место у говорящего.'],
['そこ','そこ','Там, рядом с вами','Место ближе к собеседнику.'],
['あそこ','あそこ','Вон там','Место далеко от обоих.']]],
['Расположение',[
['上','うえ','Наверху','Кошка выше коробки.'],
['下','した','Внизу','Кошка ниже коробки.'],
['中','なか','Внутри','Кошка внутри коробки.'],
['外','そと','Снаружи','Кошка выбралась за пределы коробки.']]],
['Сторона',[
['右','みぎ','Справа','Смотрим на коробку с нашей стороны.'],
['左','ひだり','Слева','Определяем сторону с позиции наблюдателя перед экраном.']]],
['Глубина',[
['前','まえ','Спереди','Кошка ближе к нам и загораживает часть коробки.'],
['後ろ','うしろ','Сзади','Теперь коробка закрывает часть кошки.']]],
['Соседство',[
['隣','となり','Рядом','У соседних домов нет другого дома между ними.'],
['間','あいだ','Между','Смотрим на место между двумя домами.']]],
['Маршрут',[
['駅から','えきから','От станции','Выделено начало пути.'],
['学校まで','がっこうまで','До школы','Выделен конечный пункт пути.']]],
['Частицы',[
['駅に着きます。','えきにつきます。','Прибываю на станцию.','に отмечает точку прибытия.'],
['駅へ行きます。','えき[へ]いきます。','Иду к станции.','へ отмечает направление. С 行きます также возможно に.'],
['駅で本を読みます。','えきでほん[を]よみます。','Читаю книгу на станции.','で обозначает место действия.'],
['駅を出ます。','えき[を]でます。','Выхожу со станции.','を обозначает место, которое покидают.']]],
['Обед',[
['食べています','たべています','Сейчас ем','Здесь форма ています показывает процесс.'],
['食べました','たべました','Поел','Вежливое прошедшее. Действие произошло.'],
['食べません','たべません','Не буду есть','Отрицание в непрошедшем времени. В другом контексте оно может обозначать привычку.'],
['食べませんでした','たべませんでした','Не ел','Действие не произошло в прошлом.']]],
['Просьба и правила',[
['座ってください。','すわってください。','Сядьте, пожалуйста.','Просьба к адресату. В разговоре с руководителем может потребоваться более мягкое выражение.'],
['座ってもいいです。','すわってもいいです。','Можно сесть.','Разрешение оставляет выбор за собеседником.'],
['座ってはいけません。','すわって[は]いけません。','Садиться нельзя.','После формы て здесь стоит частица は. Так выражают запрет.']]],
['Порядок действий',[
['座って、本を読みます。','すわって、ほん[を]よみます。','Сажусь и читаю книгу.','Сначала занять место, затем читать. Время задаёт последний глагол.'],
['本を読んで、立ちます。','ほん[を]よんで、たちます。','Читаю книгу и встаю.','У 読む соединительная форма оканчивается на んで. Форма на ます стоит в конце.']]]
];


function nxFilmFrame(i,j,f){
 const sky=rect(0,0,400,220,'#f8deb4')+rect(0,180,400,40,'#b67e50');
 const arrow=(x,y,n)=>g(x,y,1,path('M0 0h'+n+'l'+(n>0?-9:9)+'-8m'+(n>0?9:-9)+' 8l'+(n>0?-9:9)+' 8',coral,4));
 const sign=(x,y,t)=>rect(x-43,y-20,86,28,indigo,8)+textAt(x,y,t,14,'white');
 const book=(x,y)=>g(x,y,1,rect(-22,-17,44,31,coral,4)+rect(-19,-11,39,20,cream,2)+rect(-2,-11,3,20,brown));
 const house=(x,label,c=cream)=>g(x,184,1,rect(-45,-90,90,90,c)+path('M-54-90L0-127 54-90Z',indigo)+rect(-16,-51,32,51,brown)+sign(0,-65,label));
 const cat=(x,y)=>g(x,y,1,path('M0 2q-44 13-38-8','#a85a37',7)+disk(-8,0,21,coral)+path('M-13-15L-15-41 0-33 17-41 19-16',coral)+disk(2,-18,18,'#d77942')+disk(-6,-21,2.4,ink)+disk(9,-21,2.4,ink)+path('M-1-13q3 3 6 0',ink,2));
 const a=j?1-f:f,x=110+190*a,stage=sky+tree(365,181,.74),me=figure(49,184,pine)+sign(48,58,'Говорю я');
 switch(i){
 case 0:return j<2?theater(i+j,f).replace('>私<','>Я<'):stage+house(244,'Дом')+me+figure(109+130*f,185,coral)+arrow(109,203,130);
 case 1:return theater(2+j,f)+sign(310,50,'Внутри');
 case 2:return sky+(j===0?seq(6,n=>rect(77+n*44,166-n*16,44,19+n*16,brown))+figure(96+220*f,166-16*Math.floor(f*5),coral):rect(120,4,162,210,brown)+g(200,121+85*f,1,rect(-70,-114,140,121,'#8abab7')+figure(0,0,coral))+path('M315 55v78l-8-10m8 10 8-10',coral,4));
 case 3:{const amt=j===2?1:a;return sky+rect(151,21,220,163,brown)+rect(159,29,204,154,'#a5cfcd')+tree(198,166,.6)+rect(260,29,103,154,pine)+rect(159+100*amt,29,103,154,indigo)+rect(168+100*amt,87,7,30,cream,4)+(j===2?disk(210,73,9+4*Math.sin(f*12),sun):figure(126+100*amt,186,coral))}
 case 4:case 17:case 18:{
   const sit=i===4?a:i===17?j===0?f:0:j===0?Math.min(1,f*2):Math.min(1,2-f*2);
   return sky+rect(145,82,12,105,pine)+rect(156,139,62,11,pine)+rect(202,145,11,42,pine)+
   (g(188+28*(1-sit),185,1,path('M0 -46L'+sit*29+'-30v26h9',ink,9)+g(0,-17+17*sit,1,rect(-17,-82,34,40,coral,8)+disk(0,-96,19,'#ffcb94')+path('M-18-91Q-24-126 12-110L21-100 -8-100Z',ink)+disk(9,-95,2,ink)+path('M-4-72l9 15h18','#ffcb94',6))))+
   (i===17?figure(322,185,indigo,-1)+sign(323,60,['Прошу','Можно','Нельзя'][j])+textAt(70,114,['→','○','×'][j],52,j===2?coral:pine):'')+
   (i===18&&((j===0&&f>.5)||(j===1&&f<.5))?book(226,122):'')
 }
 case 5:return sky+rect(157,50,229,116,indigo,13)+rect(157,117,229,27,coral)+rect(178,60,67,103,'#9cc7c3')+seq(3,n=>rect(261+40*n,63,33,45,cream,3))+disk(198,166,19,ink)+disk(337,166,19,ink)+figure(76+135*a,185-31*a,coral,j?-1:1);
 case 6:return stage+rect(79,142,230,18,brown,6)+rect(95,160,14,26,brown)+rect(275,160,14,26,brown)+(j?cat(195,120-6*Math.sin(f*8)):book(193,128-5*Math.sin(f*4)));
 case 7:return sky+disk(j===2?350:49,116,48,'#ffc471')+me+figure(350,183,indigo,-1)+sign(350,58,'Друг')+arrow(j?295:105,159,j?-190:190)+book(j?296-f*194:102+f*194,119-32*Math.sin(Math.PI*f))+disk(j===2?350:49,204,7,coral)+textAt(200,20,'Выделена главная роль',14);
 case 8:case 9:{
   const spots=[[100,170],[305,170],[205,71]],p=spots[j];
   return sky+me+figure(355,184,indigo,-1)+sign(350,58,'Вы')+tree(226,86,.52)+spots.map(([xx,yy])=>i===8?book(xx,yy-5):disk(xx,yy,17,'#638983')).join('')+`<circle cx="${p[0]}" cy="${p[1]-5}" r="${29+4*Math.sin(f*9)}" fill="none" stroke="#ad341e" stroke-width="4"/>`}
 case 10:case 11:case 12:{
   const [cx,cy]=i===10?[[200,57],[200,192],[200,127],[316,163]][j]:i===11?[j?87:313,141]:[200,j?91:157];
   const box=rect(142,79,116,70,brown)+rect(150,87,100,54,'#bf985c')+rect(142,130,116,18,'#9a623b');
   const pet=cat(cx,cy-7*Math.abs(Math.sin(f*7)));
   return sky+(i===12&&j?pet+box:box+pet)+(i===10&&j===2?rect(142,130,116,18,'#9a623b'):'')
 }
 case 13:return sky+house(75,'Дом')+house(j?322:190,'Дом')+(j?cat(200,171-5*Math.sin(f*8)):arrow(87,39,90+9*Math.sin(8*f)));
 case 14:case 15:{
   const street=sky+house(63,'Школа')+house(338,'Станция');
   if(i===14)return street+figure(287-178*f,185,coral,-1)+arrow(290,202,-178)+disk(j?63:338,33,11+Math.sin(10*f)*4,coral);
   return street+(j===2?figure(278,184,pine)+book(297,138-5*Math.sin(f*5)):figure(j===3?298-124*f:117+(j===0?190:119)*f,184,coral,j===3?-1:1)+arrow(j===3?298:117,203,j===3?-124:j===0?190:119))+(j===0?disk(311,202,9,pine):'')
 }
 case 16:return theater(j===0?4:5,j<2?(j?.98*f:.32+.24*Math.sin(f*13)):0)+(j>1?sign(332,44,j===2?'Потом':'Вчера')+textAt(76,82,'×',55,coral):'')
 }
}
function nxFilmSelect(i){return `<label>Сцена<select aria-label="Сцена" style="max-width:76%;min-height:44px;font:inherit" onchange="motion(+this.value)">${nxFilmSet.map(([name],n)=>`<option value="${n}" ${i===n?'selected':''}>${n+1}. ${name}</option>`).join('')}</select></label>`}
function motion(i=0,j=0,m=0){
 stopSound();cancelAnimationFrame(tick);
 const opts=nxFilmSet[i][1],q=m?Math.floor(Math.random()*opts.length):j,w=opts[q];
 let order=opts.map((_,k)=>k);for(let n=order.length-1;n>0;n--){let a=Math.floor(Math.random()*(n+1));[order[n],order[a]]=[order[a],order[n]]}
 Object.assign(st,{fi:i,fj:q,modeFilm:m,ft:0,fplay:false,fOrder:order});
 const line=`<div class="mid"><span lang="ja" style="font-size:21px">${w[0]}</span>${playBtn(w[0])}</div>`;
 render(nxFilmSelect(i)+
 `<div class="switch">${['Изучить','К фразе','К сцене'].map((name,k)=>`<button class="${k===m?'active':''}" onclick="motion(${i},0,${k})">${name}</button>`).join('')}</div>`+
 (m?promptLine(m===1?'Выберите сцену, подходящую к реплике.':'Выберите реплику для показанного действия.'):'')+
 (m===1?line+`<div class="tiles">${order.map((k,n)=>`<button style="padding:4px" onclick="nxFilmAnswer(${k})"><div id="nxFilm${n}"></div>${n+1}</button>`).join('')}</div>`:'<div id="nxFilm0"></div>')+
 `<div class="between"><button onclick="nxFilmStep(-1)" aria-label="Шаг назад">−</button><button onclick="nxFilmPlay()" id="nxFilmPlay">Пуск</button><button onclick="nxFilmStep(1)" aria-label="Шаг вперёд">+</button></div><input aria-label="Кадр" type="range" min="0" max="100" style="width:99%;height:34px" id="nxFilmRange" oninput="nxFilmPause();nxFilmDraw(+this.value/100)">`+
 (m? (m===2?`<div class="mid">${order.map(k=>`<button lang="ja" onclick="nxFilmAnswer(${k})">${opts[k][0]}</button>`).join('')}</div>`:'')+feedback+primary('Другой пример','motion((st.fi+1)%nxFilmSet.length,0,st.modeFilm)') :
 `<div class="mid">${opts.map(([word],k)=>`<button class="${q===k?'active':''}" lang="ja" onclick="motion(${i},${k});credit()">${word}</button>`).join('')}</div><div class="pad"><div class="mid">${playBtn(w[0],'Слушать')}<span class="reading">${w[1].replace(/[\[\]]/g,'')}</span></div>${labels(w[2],romanizeN5(w[1]))}<span class="cy">${transcribeKana(w[1])}</span><p>${w[3]}</p></div>`+hint(false)+primary('Дальше','motion((st.fi+1)%nxFilmSet.length)')));
 nxFilmDraw(0);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)nxFilmPlay()
}
function nxFilmDraw(f){
 st.ft=f;$('nxFilmRange').value=Math.round(f*100);
 (st.modeFilm===1?st.fOrder:[st.fj]).forEach((q,n)=>{$('nxFilm'+n).innerHTML=svg(nxFilmFrame(st.fi,q,f))})
}
function nxFilmPause(){cancelAnimationFrame(tick);st.fplay=false;$('nxFilmPlay').textContent=st.ft>=1?'Повторить':'Пуск'}
function nxFilmPlay(){
 if(st.fplay){nxFilmPause();return}
 st.fplay=true;$('nxFilmPlay').textContent='Пауза';
 const start=st.ft>=1?0:st.ft;
 animate(4100*(1-start),f=>nxFilmDraw(start+(1-start)*f),nxFilmPause)
}
function nxFilmStep(d){nxFilmPause();nxFilmDraw(Math.min(1,Math.max(0,st.ft+.1*d)))}
function nxFilmAnswer(k){
 let ok=k===st.fj;
 msg(ok,ok?'Верно! '+nxFilmSet[st.fi][1][k][3]:'Посмотрите ещё раз. Обратите внимание на место, направление и результат.')
}

