function mouth(row){
 const letters=[...row],notes={
 あ:'Свободно откройте рот. Не смягчайте начало.',い:'Слегка растяните губы. Передняя часть языка высоко.',う:'Слегка сблизьте губы, не вытягивайте их трубочкой.',え:'Рот открыт немного больше, чем для い. Начните без «й».',お:'Слегка округлите губы. Сохраняйте один ровный звук.',
 し:'Мягкая струя воздуха, затем い. Сравните с русским «щи».',ち:'Сначала короткая смычка, затем мягкий шум и い.',つ:'Короткая смычка переходит в свист. Гласная похожа на う.',ふ:'Выдох между губами. Верхние зубы не касаются нижней губы.',ん:'Носовой звук длится одну мору. Положение языка зависит от следующего звука.'};
 function show(i){
 const c=letters[i],h=({あ:16,い:4,え:10,お:13})[c]||6,w=({う:15,お:14,ふ:14,い:31})[c]||24;
 const lip=`<ellipse class="ls-pulse" cx="118" cy="93" rx="${w}" ry="${h}" fill="#863f43"/>`;
 board(svg(rect(0,0,400,142,'#f3dbb6')+disk(118,70,62,indigo)+disk(118,73,53,'#ffcb94')+path('M68 57Q83 -16 161 32L173 61Q135 57 112 32Q97 55 68 57',ink)+disk(97,67,4,ink)+disk(137,67,4,ink)+lip+textAt(284,100,c,86),142)+
 '<div class="between">'+playBtn(c,'звук')+'<span>'+labels('',romanizeN5(c))+'<span class="cy">'+transcribeKana(c)+'</span></span></div>',notes[c]||'Коротко коснитесь кончиком языка области за верхними зубами. Один лёгкий удар, без раскатистого «р».','Рисунок условный. Слушайте запись и повторяйте.');
 actRow(letters,j=>{show(j);say(letters[j])});
 act($('ls-more'),'Узнать на слух',()=>soundPick(row),'choice')
 }
 show(0)
}
function soundPick(row){
 const items=shuffleIX([...row]),goal=Math.floor(Math.random()*items.length);
 board(playBtn(items[goal],'скрытый знак'),'Какой знак прозвучал?');
 chooseOne(items,goal,'Сравните со звуком выбранного знака.',()=>act($('ls-more'),'Ещё звук',()=>soundPick(row)));
 all('#ls-options button').forEach((b,j)=>b.addEventListener('click',()=>say(items[j])))
}
function chart(rows,i=0){
 const row=rows.split(' ')[i],j=Math.floor(Math.random()*row.length),correct=row[j];
 board('<div class="ls-row ls-kana" id="ls-kana"></div>','Восстановите пропуск по порядку звуков.','Нажимайте на знаки, чтобы слышать весь ряд по одному звуку.');
 actRow([...row].map((c,k)=>k===j?'？':c),k=>say(row[k]),'ls-kana');
 const items=shuffleIX([...row]);
 chooseOne(items,items.indexOf(correct),'Порядок гласных — a, i, u, e, o. В неполных рядах некоторые места пропущены.',()=>{
 $('ls-kana').children[j].textContent=correct;say(correct);act($('ls-more'),'Другой пропуск',()=>chart(rows,(i+1)%rows.split(' ').length))
 })
}
function joinKana(){
 const [a,b,x,y]=['びょ','びよ','病院','美容院'];
 const pair=['びょういん','びよういん'];
 board('<div class="ls-row" id="ls-pair"></div><div id="ls-beats"></div>','Соедините первый знак с маленьким или обычным よ. Как получить «парикмахерская»?');
 actRow([a[0]+' ＋ ょ',b[0]+' ＋ よ'],j=>{
 const word=pair[j],pieces=[j?b[0]:a,...word.slice(j?1:2)];
 $('ls-beats').innerHTML=pieces.map(w=>'<span class="ls-chip">'+w+'</span>').join('');
 say([x,y][j]);msg(!!j,word+' · Число мор — '+pieces.length+'. Маленькая ょ входит в один такт с предыдущим знаком.')
 },'ls-pair')
}
function lWrite(chars){
 board('<div id="ls-path" class="center"></div>','Повторите движение пальцем. Выберите знак.');
 $('msg').remove();el($('ls-more'),'div').id='ix-ink';
 function draw(c){$('ls-path').innerHTML=glyph(c,true);ixWrite(c)}
 actRow([...chars],j=>{draw(chars[j]);say(chars[j])});draw(chars[0])
}
function lType(host,check,reason,pass,ready){
 const input=imeAnswer(host,value=>{
 const ok=check(value);msg(ok,ok?'Точно. '+reason:reason);
 if(!ok){input.readOnly=false;host.querySelector('button').disabled=false;input.focus()}else pass?.()
 },ready);return input
}
function lWord(n,i=0,type=false){
 const bank=n5Topics[n-1].words,[w,k,t]=bank[i],script=n===6?w:k,parts=[...script],tiles=shuffleIX(parts),given=[];
 let heard=false;
 board('<div class="between"><span>Слово '+(i+1)+' / '+bank.length+'</span>'+playBtn(k,'слово')+'</div><div id="ls-built" lang="ja"></div>',type?(n===6?'Напечатайте слово катаканой.':'Послушайте и напечатайте слово.'):'Соберите слово из знаков по записи.','Можно прослушать несколько раз.');
 $('nx-body').querySelector('.sound').addEventListener('click',()=>heard=true);
 function win(){
 $('ls-built').textContent=w;const [raw,tr,note,clip]=n5Content.wordExamples[n][w],ja=n5KanaText(raw),key=clip||studyEntry(ja)?.[1];
 $('ls-more').innerHTML='<p lang="ja">'+ja+'</p><span class="tr">'+tr+'</span>'+(key?playBtn(key,'пример'):'');
 if(parts.every(c=>paths[c]))act($('ls-more'),'Написать от руки',()=>{$('msg')?.remove();$('ls-options').replaceChildren();$('ls-more').id='ix-ink';ixWrite(script)})
 }
 if(type)lType($('ls-options'),v=>n===6?v===w:[w,k].includes(v),'Проверьте знаки и длину звуков.',win,()=>heard);
 else actRow(tiles,(j,b)=>{
 if(parts[given.length]!==tiles[j])return msg(false,'Прослушайте слово ещё раз. Нужен знак на позиции '+(given.length+1)+'.');
 given.push(tiles[j]);b.disabled=true;$('ls-built').textContent=given.join('');
 if(given.length===parts.length){msg(true,'Слово собрано.');win()}else $('msg').textContent=''
 });
 const nav=el($('nx-body'),'div','','ls-row');
 act(nav,type?'Собрать':'Диктант',()=>lWord(n,i,!type));act(nav,'Другое слово',()=>lWord(n,(i+1)%bank.length,type));
 $('ls-built').insertAdjacentHTML('beforebegin','<span class="tr">'+t+'</span>')
}
function words(n,type=false){return stop(type?'Печатный диктант':'Слово по звукам','Сборка, диктант и письмо',()=>lWord(n,0,type))}
function lRead(n,i=0,mode=0){
 const list=lessonTexts(n),[ja,k,t,key,parts]=list[i],chunks=parts.map(p=>p[1]),goal=chunks.join('');
 const answer=`<div class="ls-sentence" lang="ja" id="ls-line">${ja}</div><span class="reading">${n5KanaText(k)}</span>${labels(t,romanizeN5(k))}<span class="cy">${transcribeKana(k)}</span>`;
 board('<div class="between"><span>Фраза '+(i+1)+' / '+list.length+'</span>'+playBtn(key,'фраза')+'</div>'+sw(['Разбор','Собрать','Ввести'],mode,'lSelect')+'<div id="ls-text"></div>', ['Коснитесь слова, чтобы разобрать его.','Соберите точную фразу по записи.','Запишите услышанное каной или с кандзи.'][mode]);
 st.select=m=>lRead(n,i,m);let heard=false;
 $('nx-body').querySelector('.sound').addEventListener('click',()=>heard=true);
 function show(){
 $('ls-text').innerHTML=answer;annotateLine($('ls-line'),null,t,n);

 }
 if(!mode){show();$('ls-line').addEventListener('click',e=>{if(e.target!==$('ls-line'))credit()})}
 if(mode===1){
 const order=shuffleIX(chunks);let made='',position=0;
 function add(j,b){
 if(order[j]!==chunks[position])return msg(false,'Пока не совпадает с образцом. Проверьте порядок и частицу после слова.');
 b.disabled=true;position++;made+=order[j];$('ls-text').textContent=made;$('msg').textContent='';
 if(made===goal){msg(true,'Порядок совпал с записью.');show()}
 }
 actRow(order,add);
 const dest=$('ls-text');dest.ondragover=e=>e.preventDefault();
 all('#ls-options button').forEach((b,j)=>{b.draggable=true;b.ondragstart=e=>{st.drag=j;e.dataTransfer.setData('text/plain',j)}});
 dest.ondrop=e=>{e.preventDefault();const j=st.drag,b=$('ls-options').children[j];if(b&&!b.disabled)add(j,b);delete st.drag}
 }
 if(mode===2)lType($('ls-options'),v=>answerMatches({kind:'dictate',answers:[ja,n5KanaText(k)]},v),'Сверьте слова, частицы и окончание с записью.',show,()=>heard);
 const nav=el($('nx-body'),'div','','ls-row');
 act(nav,'Назад',()=>lRead(n,(i+list.length-1)%list.length,mode));act(nav,'Другая фраза',()=>lRead(n,(i+1)%list.length,mode))
}
function lSelect(m){st.select(m)}
const textBank={};
function lessonTexts(n){
 if(!textBank[n]){
 const bank=[],words=n5Topics[n-1].words.map(a=>a[0]);
 lab.context.forEach(([ja,k,t,tags],i)=>{
 const parts=richContexts.get(parseKey(ja))?.parts;
 if(parts&&parts.length>1&&parts.map(v=>v[1]).join('')===ja.replace(/[。、？！\s]/g,''))bank.push([ja,k,t,'context-'+i,parts,words.some(w=>tags.split(' ').includes(w)||w.length>1&&ja.includes(w))?0:1])
 });
 const first=lines.flatMap(([ja,,r,t,k,unit],i)=>unit===n?[[ja,syntaxKana(n5Practice.sentences[i].parts),t,resolveAudio(ja),n5Practice.sentences[i].parts,-1]]:[]);
 textBank[n]=first.concat(bank.sort((a,b)=>a[5]-b[5]))
 }
 return textBank[n]
}
function phrases(n,m=0){return stop(['Фраза под лупой','Соберите по записи','Диктант фраз'][m],'Разбор, сборка и ввод с клавиатуры',()=>lRead(n,0,m))}
