function lessonCue(k){
 const row=Array.isArray(k)?n5Content.grammar[k[0]].flatMap(v=>v.examples)[k[1]]:null;
 if(!row)return '<div class="between">'+nxJP(k)+playBtn(k)+'</div>';
 const [ja,y,t,,key]=row;
 return '<div class="between"><div><span lang="ja">'+ja+'</span><span class="reading">'+n5KanaText(y)+'</span>'+labels(t,romanizeN5(y))+'<span class="cy">'+transcribeKana(y)+'</span></div>'+playBtn(key)+'</div>'
}
function lScene(loc,prop,side=0){
 const base=nxBackdrop(loc),item=prop?g(193+side*88,160,.8,nxProp(prop)):'';
 return svg(base+figure(76,197,coral)+figure(322,197,indigo,-1)+'<g class="ls-enter">'+item+'</g>',214)
}
function scene(title,loc,object,cue,prompt,choices,why){
 return onBoard(title,()=>{
 const opts=shuffleIX(choices.split('|'));
 board('<div id="ls-picture">'+lScene(loc,object)+'</div>'+lessonCue(cue),prompt);
 chooseOne(opts,opts.indexOf(choices.split('|')[0]),why,()=>{$('ls-picture').innerHTML=lScene(loc,object,1)})
 })
}
function clockBoard(i=0){
 const sets=[[[7,0],15,30,'Настройте часы к встрече.'],[[7,1],9,5,'Проверьте время начала.'],['七時に起きます。',7,0,'Поставьте будильник.'],['会議は午後三時からです。',15,0,'Успейте к началу совещания.']];
 const [cue,h,m,title]=sets[i];let hour=i===2?6:9,min=0;
 board('<div id="ls-time"></div>'+lessonCue(cue),title,'Короткая стрелка показывает часы. 午後 — после полудня.');
 function draw(){
 const hand=(v,r,w,c)=>path('M0 0L'+Math.sin(v*Math.PI*2)*r+' '+(-Math.cos(v*Math.PI*2)*r),c,w);
 const dial=disk(0,0,85,indigo)+disk(0,0,78,cream)+seq(12,j=>textAt(Math.sin(j*Math.PI/6)*63,6-Math.cos(j*Math.PI/6)*63,j||12,17))+hand(hour/12+min/720,38,7,ink)+hand(min/60,56,4,coral)+disk(0,0,5,ink);
 const num=x=>String(x).padStart(2,'0');
 $('ls-time').innerHTML=svg(rect(0,0,400,188,'#f2d6ae')+g(110,94,1,dial)+textAt(296,106,num(hour)+':'+num(min),43),188);
 $('msg').textContent=''
 }
 draw();actRow(['−1 ч','+1 ч','−5 мин','+5 мин'],j=>{if(j<2)hour=(hour+(j?1:23))%24;else min=(min+(j===2?55:5))%60;draw()});
 act($('ls-more'),'Проверить время',()=>{
 const ok=hour===h&&min===m;
 msg(ok,ok?'Время совпадает.':hour!==h?'Проверьте часы и часть суток.':'Проверьте минуты. 半 — половина часа.');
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
 const coin=(j)=>disk(0,0,24,['#c08056','#b7c9c7','#d6d6d0','#dab264'][j])+textAt(0,6,coins[j],18);
 $('ls-tray').innerHTML=svg(rect(0,0,400,155,'#e8d1ad')+rect(14,12,370,66,indigo,10)+textAt(95,55,'¥ '+total,32,cream)+
 (change?textAt(287,54,'¥1000',24,sun):seq(count,j=>g(224+j*52,49,.55,nxProp('bread'))))+seq(4,j=>g(62+j*91,115,1,coin(j))),155)
 }
 draw();actRow(coins.map(x=>'¥'+x),j=>{total+=coins[j];draw()});
 if(!change)act($('ls-more'),'+ Булочка',()=>{count=Math.min(3,count+1);draw()});
 act($('ls-more'),'Сбросить',()=>cart(change));
 act($('ls-more'),change?'Выдать сдачу':'Оплатить',()=>{
 const ok=total===target&&(change||count===2);
 msg(ok,ok?'Сумма верна.':change?'Вычтите услышанную цену из тысячи.':count!==2?'Нужно две булочки.':'今日は указывает цену сегодня. Умножьте её на два.')
 },'choice')
}
function roomStop(title,loc,m){return stop(title,nxPlaces[loc][0]+' · предметы',()=>{st.location=loc;room(m)},5)}
