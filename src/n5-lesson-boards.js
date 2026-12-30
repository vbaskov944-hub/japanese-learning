function lessonCue(k){
 const row=Array.isArray(k)?n5Content.grammar[k[0]].flatMap(v=>v.examples)[k[1]]:null;
 if(!row)return '<div class="between">'+nxJP(k)+playBtn(k)+'</div>';
 const [ja,y,t,,key]=row;
 return '<div class="between"><div><span lang="ja">'+ja+'</span><span class="reading">'+n5KanaText(y)+'</span>'+labels(t,romanizeN5(y))+'<span class="cy">'+transcribeKana(y)+'</span></div>'+playBtn(key)+'</div>'
}
function lScene(loc,prop,side=0){
 const base=loc==='pool'?rect(0,0,400,214,'#8dc6c9')+seq(3,i=>path('M0 '+(32+i*51)+'H400',cream,4))+seq(10,i=>rect(40*i,81,18,5,indigo))+rect(0,179,400,35,'#ebdfce'):nxBackdrop(loc),item=prop?g(193+side*88,160,.8,nxProp(prop)):'';
 return svg(base+figure(76,197,coral)+figure(322,197,indigo,-1)+'<g class="ls-enter">'+item+'</g>',214)
}
function scene(title,loc,object,cue,prompt,choices,why){
 return onBoard(title,()=>{
 const opts=shuffleIX(choices.split('|'));
 board('<div id="ls-picture">'+lScene(loc,object)+'</div>'+lessonCue(cue),prompt);
 chooseOne(opts,opts.indexOf(choices.split('|')[0]),why,()=>{$('ls-picture').innerHTML=lScene(loc,object,1);transferButton(studio?.n)})
 })
}
function shopLabel(){
 const items=shuffleIX([['camera','Фотоаппарат'],['notebook','Тетрадь'],['pencil','Карандаш']]);
 const shelf=svg(rect(0,0,400,130,'#f1dab9')+seq(3,i=>'<g data-item="'+items[i][0]+'">'+g(70+130*i,60,1,nxProp(items[i][0]))+textAt(70+130*i,118,i+1,19)+'</g>'),130);
 board('<div id="ls-picture">'+shelf+'</div>'+lessonCue('これはカメラです。'),'Какой товар назван на табличке?');
 chooseOne(items.map(([,label],i)=>(i+1)+' · '+label),items.findIndex(([id])=>id==='camera'),'Прочитайте три знака по порядку. カ・メ・ラ — фотоаппарат.',()=>transferButton(6))
}
function clubNumber(){
 board(playBtn('n5-grammar-7-2-1','число'),'Послушайте и отметьте номер участника.');
 const nums=shuffleIX(['32','23','13']);
 chooseOne(nums,nums.indexOf('23'),'十 показывает десяток. 二十三 — два десятка и ещё три.');
 const opts=all('#ls-options button');
 opts.forEach(b=>b.disabled=true);
 $('nx-body').querySelector('.sound').addEventListener('clipstarted',()=>opts.forEach(b=>b.disabled=false),{once:true})
}
function clockBoard(i=0){
 const sets=[[[7,0],15,30,'Настройте часы к встрече.'],[[7,1],9,5,'Проверьте время начала.'],['七時に起きます。',7,0,'Поставьте будильник.'],['会議は午後三時からです。',15,0,'Успейте к началу совещания.']];
 const [cue,h,m,title]=sets[i];let minutes=(i===2?6:9)*60;
 board('<div id="ls-time"></div>'+lessonCue(cue),title,'Короткая стрелка показывает часы. 午後 — после полудня.');
 function draw(){
 const hour=Math.floor(minutes/60),min=minutes%60;
 const hand=(v,r,w,c)=>path('M0 0L'+Math.sin(v*Math.PI*2)*r+' '+(-Math.cos(v*Math.PI*2)*r),c,w);
 const dial=disk(0,0,85,indigo)+disk(0,0,78,cream)+seq(12,j=>textAt(Math.sin(j*Math.PI/6)*63,6-Math.cos(j*Math.PI/6)*63,j||12,17))+hand(hour/12+min/720,38,7,ink)+hand(min/60,56,4,coral)+disk(0,0,5,ink);
 const num=x=>String(x).padStart(2,'0');
 $('ls-time').innerHTML=svg(rect(0,0,400,188,'#f2d6ae')+g(110,94,1,dial)+textAt(296,106,num(hour)+':'+num(min),43),188);
 $('msg').textContent=''
 }
 draw();actRow(['−1 ч','+1 ч','−5 мин','+5 мин'],j=>{minutes=(minutes+[-60,60,-5,5][j]+1440)%1440;draw()});
 act($('ls-more'),'Проверить время',()=>{
 const ok=minutes===h*60+m;
 msg(ok,ok?'Время совпадает.':Math.floor(minutes/60)!==h?'Проверьте часы и часть суток.':'Проверьте минуты. 半 — половина часа.');
 if(ok&&i<2)$('ls-more').replaceChildren(button('Другой циферблат',()=>clockBoard(1-i)))
 },'choice')
}
function calendarDay(i){
 const [cue,goal,task]=[['土曜日に来ます。',6,'Визит на этой неделе. Отметьте день приезда.'],['図書館は日曜日が休みです。',7,'Отметьте день, когда книги не выдают.'],['では、日曜日の午後二時に会いましょう。',7,'Договоритесь с другом. В какой день встреча?']][i];
 board('<div class="ls-week">'+seq(7,j=>textAtDay(j))+'</div>'+lessonCue(cue),task,'Дни недели заканчиваются на 曜日.');
 function textAtDay(j){return '<span>'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][j]+'<b>'+(8+j)+'</b></span>'}
 chooseOne(['12-е','13-е','14-е'],goal-5,'土曜日 — суббота, 日曜日 — воскресенье.',()=>$('nx-body').querySelector('.ls-week').children[goal-1].className='ls-yes')
}
function cart(change=false){
 const target=change?320:300,coins=[10,50,100,500];let total=0,count=0;
 board('<div id="ls-tray"></div>'+lessonCue(change?'六百八十円です。':'いつもは二百円ですが、今日は百五十円です。'),change?'Покупатель дал ¥1000. Выдайте сдачу монетами.':'Возьмите две булочки по сегодняшней цене. Наберите сумму монетами.');
 function draw(){
 $('msg').textContent='';
 
 $('ls-tray').innerHTML=svg(rect(0,0,400,90,'#e8d1ad')+rect(14,12,370,66,indigo,10)+textAt(95,55,'¥ '+total,32,cream)+
 (change?textAt(287,54,'¥1000',24,sun):seq(count,j=>g(224+j*52,49,.55,nxProp('bread')))),90)
 }
 draw();actRow(coins.map(x=>'¥'+x),j=>{total+=coins[j];draw()});$('ls-options').classList.add('ls-coins');
 if(!change){
 const adjust=delta=>{count+=delta;plus.disabled=count>=3;minus.disabled=!count;counter.textContent=count+' / 3';draw()};
 const plus=act($('ls-more'),'+ Булочка',()=>adjust(1)),minus=act($('ls-more'),'− Булочка',()=>adjust(-1));
 const counter=el($('ls-more'),'span','0 / 3');counter.setAttribute('aria-live','polite');minus.disabled=true
 }
 act($('ls-more'),'Сбросить',()=>cart(change));
 act($('ls-more'),change?'Выдать сдачу':'Оплатить',()=>{
 const ok=total===target&&(change||count===2);
 msg(ok,ok?'Сумма верна.':change?'Вычтите услышанную цену из тысячи.':count!==2?'Нужно две булочки.':'今日は указывает цену сегодня. Умножьте её на два.')
 },'choice')
}
function roomStop(title,loc,m){return stop(title,nxPlaces[loc][0]+' · предметы',()=>{st.location=loc;room(m)},5)}
function moveBox(work=false){
 const bg=work?'office':'room';
 function draw(i){
 const xy=[[203,77],[202,181],[336,170],[61,160]][i];
 return svg(nxBackdrop(bg)+rect(111,108,178,15,brown,4)+rect(121,123,12,93,brown)+rect(267,123,12,93,brown)+g(...xy,1,rect(-31,-25,62,52,'#e1ae6f',4)+rect(-5,-25,10,26,cream)+path('M-29 -22H29V24H-29Z',brown,3)),226)
 }
 board('<div id="ls-box">'+draw(3)+'</div>'+lessonCue('この箱を机の下に置いてください。'),'Куда поставить коробку? Перетащите её на кнопку или коснитесь места.','Найдите слово сразу после 机の.');
 actRow(['На стол','Под стол','Справа'],j=>{
 $('ls-box').innerHTML=draw(j);msg(j===1,'下 — под предметом. の связывает ориентир с положением.')
 });
 $('ls-box').draggable=true;$('ls-box').ondragstart=e=>e.dataTransfer.setData('text/plain','box');
 all('#ls-options button').forEach(b=>{b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();if(e.dataTransfer.getData('text/plain')==='box')b.click()}})
}
function mapWalk(metro=false,step=0){
 const points=metro?[[46,99],[201,99],[343,99],[201,190]]:[[192,189],[192,85],[332,85],[57,85]];
 const [x,y]=points[step];
 const route=metro?path('M46 99H343',coral,10)+path('M201 28V190',pine,10):path('M0 85H400M192 60V250',cream,54);
 const names=metro?['A','B','C','D']:['Вы','Светофор','Аптека','Парк'];
 const map=svg(rect(0,0,400,242,'#cae0cb')+route+points.map(([x,y],j)=>disk(x,y,13,indigo)+disk(x,y,8,cream)+textAt(x,y+(metro||!j?39:-35),names[j],18)).join('')+
 (metro?textAt(120,74,'¥150',16)+textAt(275,74,'¥150',16):tree(42,183,.68)+rect(230,110,16,45,ink,6)+disk(238,143,5,'#77dda4'))+
 g(x,y,.76,figure(0,0,coral)),242);
 const cues=metro?['一枚三百円です。','四番線です。']:['信号までまっすぐ行ってください。','信号を右に曲がってください。'];
 board(map+lessonCue(cues[step]),metro?['Автомат. Купите билет из A в C по объявленной цене.','На какой путь ведёт объявление?'][step]:['Вы идёте вверх по карте. Дойдите до первого ориентира.','Вы у светофора. Куда теперь?'][step]);
 const items=(metro?[['¥150','¥300','¥450'],['2','3','4']]:[['Налево','Прямо','Назад'],['В парк','Назад','В аптеку']])[step];
 actRow(items,j=>{
 if(j!==1+step)return msg(false,(metro?['百 — сотня. Сколько сотен?','番線 указывает номер пути.']:['まっすぐ означает прямо.','右 — вправо по ходу движения.'])[step]);
 if(!step)return mapWalk(metro,1);
 const avatar=$('nx-body').querySelector('.art>g:last-child');all('#ls-options button').forEach(b=>b.disabled=true);
 avatar.style.transition='transform .5s';avatar.setAttribute('transform','translate('+points[2].join(' ')+') scale(.76)');
 msg(true,metro?'Ваша линия идёт через B прямо в C. Четвёртый путь.':'Вы у аптеки. 右に曲がる — повернуть направо.')
 })
}
function apartment(){
 const rooms=['room','kitchen','bath','living','hotel','street'],names=['Татами','Кухня','Ванная','Гостиная','Спальня','Прихожая'];
 const items=['book',null,'soap','watch','bag','key'];
 const chair=rect(-29,-54,8,90,brown)+rect(-24,-45,47,10,brown)+rect(-26,-6,57,10,brown)+rect(22,0,8,36,brown);
 board('<div id="ls-house"></div>'+lessonCue('台所に椅子があります。'),'В какой комнате стоит стул?');
 function visit(j){
 const wall=j===5?rect(0,0,400,194,'#f3d9ac')+rect(132,12,136,182,brown,5)+disk(246,102,6,sun)+rect(0,194,400,32,'#c1caca'):nxBackdrop(rooms[j]);
 $('ls-house').innerHTML=svg(wall+g(188,174,1,j===1?chair:nxProp(items[j])),226)
 }
 visit(0);actRow(names,(j,b)=>{visit(j);msg(j===1,j===1?'台所 — кухня. Частица に отмечает место, а が — предмет, который там находится.':'Найдите название места перед に. 椅子 — стул.');if(j===1)all('#ls-options button').forEach(x=>x.disabled=true)})
}
function fixText(n){
 const task=composeBank().find(t=>t.unit===n&&t.kind==='repair');
 board('',task.prompt,'Введите всю фразу с исправлением.');
 lType($('ls-options'),v=>answerMatches(task,v),task.reason,()=>{$('ls-more').textContent=task.answers[0]})
}
function diary(){
 const entries=[
 ['昨日映画を見ました。',['Читал книгу','Смотрел фильм','Не смотрел фильм'],1,'見ました — смотрел. Окончание ました указывает на прошлое.'],
 [[13,1],['Не смотрел фильм','Смотрел фильм','Не буду смотреть фильм'],0,'見ませんでした — действие в прошлом не состоялось. は выделяет фильм как тему.'],
 [[13,3],['Вчера был выходной','Сегодня выходной','Вчера не было выходного'],2,'После существительного отрицание в прошлом выражает じゃありませんでした.']
 ];
 function date(i){
 const [cue,choices,right,why]=entries[i];
 board('<div class="ls-days">'+entries.map((_,j)=>'<span class="'+(i===j?'ls-yes':'')+'">Запись '+(j+1)+'</span>').join('')+'</div>'+lessonCue(cue),'Что написал автор дневника?');
 chooseOne(choices,right,why,()=>act($('ls-more'),i<2?'Следующая запись':'Повторить записи',()=>date((i+1)%3)))
 }
 date(0)
}
function outfit(){
 const shirt=(c,s)=>g(0,0,s,path('M-16 -45L-58 -21L-44 6L-31 1V51H31V1L44 6L58 -21L16 -45Q0 -25 -16 -45',c)+path('M-16 -45Q0 -25 16 -45',cream,5));
 const picture=svg(rect(0,0,400,168,'#f1dab9')+seq(3,i=>g(70+130*i,71,1,shirt(i===1?indigo:coral,i?.97:.66)+textAt(0,82,['S','L','L'][i],20))),168);
 board(picture+lessonCue('これは小さいですね。'),'Покупатель примеряет красную M. Какой размер того же цвета предложить по его отзыву?');
 chooseOne(['S · красная','L · синяя','L · красная'],2,['小さい — маленький. S меньше, чем M.','Размер подходит, но проверьте цвет.','小さい — маленький. Красная L на размер больше.'])
}
function orderFood(i=0){
 const cues=['魚を食べたいです。','温かいお茶をください。','このサンドイッチには卵が入っています。'];
 board('<div id="ls-dish">'+svg(nxBackdrop('cafe')+figure(330,177,pine,-1),195)+'</div>'+lessonCue(cues[i]),['Что подать гостю?','Что приготовить к еде?','У гостя аллергия на яйцо. Что делать с сэндвичем?'][i]);
 const prop=[['cake','fish','rice'],['tea','water','coffee'],['bread','egg',null]][i];
 actRow([['Торт','Рыба','Рис'],['Чай','Вода','Кофе'],['Подать','Добавить яйцо','Уточнить замену']][i],j=>{
 const good=[1,0,2][i]===j;
 $('ls-dish').innerHTML=svg(nxBackdrop('cafe')+figure(330,177,pine,-1)+(prop[j]?g(173,164,1,nxProp(prop[j])):''),215);
 msg(good,['魚 — рыба. たい выражает желание.','温かいお茶 — горячий чай.','卵が入っています означает, что в составе есть яйцо.'][i]);
 $('ls-more').replaceChildren();if(good&&i<2)act($('ls-more'),'Следующий заказ',()=>orderFood(i+1),'choice')
 })
}
function formFix(n){return stop('Редактор фразы','Найдите и исправьте ошибку',()=>fixText(n))}
// Short transfer checks use whole recordings from the existing approved bank.
const extraTasks={
 6:['ケーキ','Сверьте заказ по звуку. Какая запись передаёт долгий гласный?',['ケーキ','ケキ','ケッキ'],'Черта ー добавляет такт к ケ. Маленькая ッ задержала бы согласный.'],
 20:['泳ぎませんでした','Что написали бы в дневнике без вежливого окончания?',['泳がなかった','泳がない','泳いだ'],'ませんでした отрицает действие в прошлом. В простой форме ない меняется на なかった.'],
 24:['前はどんな仕事をしていましたか。','Вы работали в магазине. Ответьте о прошлом опыте.',['店で働いていました。','はい、働けます。','はい、できます。'],'前は отсылает к прошлому. で обозначает место работы, 働いていました — чем вы тогда занимались.']
};
function transferButton(n){
 if(!extraTasks[n])return;
 act($('ls-more'),'Закрепить на слух',()=>transferTask(n))
}
function transferTask(n){
 const [key,prompt,choices,why]=extraTasks[n],opts=shuffleIX(choices);
 board(playBtn(key,'задание'),prompt);
 chooseOne(opts,opts.indexOf(choices[0]),why,()=>{
 $('ls-more').innerHTML=lessonCue(n===24?choices[0]:key)
 });
 requireSound()
}
