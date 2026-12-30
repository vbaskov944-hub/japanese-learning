function mouth(row){
 const letters=[...row],notes={
 あ:'Свободно откройте рот. Не смягчайте начало.',い:'Слегка растяните губы. Передняя часть языка высоко.',う:'Слегка сблизьте губы, не вытягивайте их трубочкой.',え:'Рот открыт немного больше, чем для い. Начните без «й».',お:'Слегка округлите губы. Сохраняйте один ровный звук.',
 し:'Мягкая струя воздуха, затем い. Сравните с русским «щи».',ち:'Сначала короткая смычка, затем мягкий шум и い.',つ:'Короткая смычка переходит в свист. Гласная похожа на う.',ふ:'Выдох между губами. Верхние зубы не касаются нижней губы.',ん:'Носовой звук длится одну мору. Положение языка зависит от следующего звука.'};
 const target=shuffleIX(letters)[0];
 board(playBtn(target,'Послушать'),'Какой знак прозвучал?');
 let heard=false;
 $('nx-body').querySelector('.sound').addEventListener('clipstarted',()=>heard=true);
 actRow(letters,(j,b)=>{
 if(!heard){$('msg').textContent='Сначала включите запись.';return}
 const good=letters[j]===target;
 if(good){all('#ls-options button').forEach(el=>el.disabled=true);b.classList.add('ls-yes');act($('ls-more'),'Следующий звук',()=>mouth(row))}
 msg(good,(good?'Верно. ':'Ещё раз. ')+(notes[target]||'Коротко коснитесь языком области за верхними зубами, без раскатистого «р».'))
 })
}
function chart(rows,i=0){
 const row=rows.split(' ')[i],j=Math.floor(Math.random()*row.length),correct=row[j];
 board('<div class="ls-row ls-kana" id="ls-kana"></div>','Восстановите пропуск по порядку звуков.','Выберите знак на месте «？». Точки скрывают соседние знаки. Открытые знаки можно слушать.');
 actRow([...row].map((c,k)=>k===j?'？':c),k=>say(row[k]),'ls-kana');
 const cells=$('ls-kana').children;
 cells[j].disabled=true;
 const missing=[...row].filter(c=>c!==correct);
 for(const c of shuffleIX(missing).slice(0,Math.min(2,row.length-2))){
  const cell=cells[row.indexOf(c)];cell.textContent='·';cell.disabled=true
 }
 const items=shuffleIX([...row]);
 chooseOne(items,items.indexOf(correct),'Порядок гласных — a, i, u, e, o. В неполных рядах некоторые места пропущены.',()=>{
 [...cells].forEach((b,k)=>{b.textContent=row[k];b.disabled=false});say(correct);act($('ls-more'),'Другой пропуск',()=>chart(rows,(i+1)%rows.split(' ').length))
 })
}
function joinKana(){
 const [a,b,x,y]=['びょ','びよ','病院','美容院'];
 const pair=['びょういん','びよういん'];
 board('<div class="ls-row" id="ls-pair"></div><div id="ls-beats"></div>','Соедините первый знак с маленьким или обычным よ. Как получить «парикмахерская»?');
 actRow([a[0]+' ＋ ょ',b[0]+' ＋ よ'],j=>{
 const word=pair[j],pieces=[j?b[0]:a,...word.slice(j?1:2)];
 $('ls-beats').innerHTML=pieces.map(w=>'<span class="ls-chip">'+w+'</span>').join('');
 say([x,y][j]);msg(!!j,word+' · Число мор — '+pieces.length+'. Больница — びょ・う・い・ん (4), парикмахерская — び・よ・う・い・ん (5). Маленькая ょ объединяется с び.')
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
function mixedTiles(parts){
 const tiles=shuffleIX(parts);
 if(tiles.every((t,i)=>t===parts[i])){
 const j=tiles.findIndex(t=>t!==tiles[0]);
 if(j>0)[tiles[0],tiles[j]]=[tiles[j],tiles[0]]
 }
 return tiles
}
function lWord(n,i=0,type=false){
 const bank=n5Topics[n-1].words,[w,k,t]=bank[i],script=n===6?w:k,parts=[...script],tiles=mixedTiles(parts),given=[];
 if(!type&&(parts.length<=2||new Set(parts).size===1)){
 const extras=[...new Set(bank.flatMap(([w,k])=>[...(n===6?w:k)]))].filter(c=>!parts.includes(c)&&!/[ーっゃゅょャュョッ]/.test(c));
 tiles.splice(0,tiles.length,...shuffleIX(parts.concat(shuffleIX(extras).slice(0,2))))
 }
 let heard=false;
 board('<div class="between"><span>Слово '+(i+1)+' / '+bank.length+'</span>'+playBtn(k,'слово')+'</div><div id="ls-built" lang="ja"></div>',type?(n===6?'Напечатайте слово катаканой.':'Послушайте и напечатайте слово.'):'Соберите слово из знаков по записи.','Можно прослушать несколько раз.');
 $('nx-body').querySelector('.sound').addEventListener('clipstarted',()=>heard=true);
 function win(){
 $('ls-built').textContent=w;const [raw,tr,note,clip]=n5Content.wordExamples[n][w],ja=n5KanaText(raw),key=clip||studyEntry(ja)?.[1];
 $('ls-more').innerHTML='<p lang="ja">'+ja+'</p><span class="tr">'+tr+'</span>'+(key?playBtn(key,'пример'):'');
 if(parts.every(c=>paths[c]))act($('ls-more'),'Написать от руки',()=>{$('msg')?.remove();$('ls-options').replaceChildren();$('ls-more').id='ix-ink';ixWrite(script)})
 }
 if(type)lType($('ls-options'),v=>n===6?v===w:[w,k].includes(v),'Проверьте знаки и длину звуков.',win,()=>heard);
 else {actRow(tiles,(j,b)=>{
 if(parts[given.length]!==tiles[j])return msg(false,'Прослушайте слово ещё раз. Нужен знак на позиции '+(given.length+1)+'.');
 given.push(tiles[j]);b.disabled=true;$('ls-built').textContent=given.join('');
 if(given.length===parts.length){all('#ls-options button').forEach(b=>b.disabled=true);msg(true,'Слово собрано.');win()}else $('msg').textContent=''
 });requireSound()}
 const nav=el($('nx-body'),'div','','ls-row');
 act(nav,type?'Собрать':'Диктант',()=>lWord(n,i,!type));act(nav,'Другое слово',()=>lWord(n,(i+1)%bank.length,type));
 $('ls-built').insertAdjacentHTML('beforebegin','<span class="tr">'+t+'</span>')
}
function words(n,type=false){return stop(type?'Печатный диктант':'Слово по звукам','Сборка, диктант и письмо',()=>lWord(n,0,type))}
function lRead(n,i=0,mode=0,extra=false){
 const list=lessonTexts(n,extra),[ja,k,t,key,parts]=list[i],chunks=parts.map(p=>p[1]),goal=chunks.join('');
 const answer=`<div class="ls-sentence" lang="ja" id="ls-line">${ja}</div><span class="reading">${n5KanaText(k)}</span>${labels(t,romanizeN5(k))}<span class="cy">${transcribeKana(k)}</span>`;
 board('<div class="between"><span>'+(extra?'Весь N5 · ':'Фраза ')+(i+1)+' / '+list.length+'</span>'+playBtn(key,'фраза')+'</div>'+sw(['Разбор','Собрать','Ввести'],mode,'lSelect')+'<div id="ls-text"></div>', ['Коснитесь слова, чтобы разобрать его.','Соберите точную фразу по записи.','Запишите услышанное каной или с кандзи.'][mode]);
 st.select=m=>lRead(n,i,m,extra);let heard=false;
 $('nx-body').querySelector('.sound').addEventListener('clipstarted',()=>heard=true);
 function show(){
 $('ls-text').innerHTML=answer;annotateLine($('ls-line'),null,t,n);

 }
 if(!mode){show();$('ls-line').addEventListener('click',e=>{if(e.target!==$('ls-line'))explore()})}
 if(mode===1){
 const order=mixedTiles(chunks);let made='',position=0;
 function add(j,b){
 if(order[j]!==chunks[position])return msg(false,'Пока не совпадает с образцом. Проверьте порядок и частицу после слова.');
 b.disabled=true;position++;made+=order[j];$('ls-text').textContent=made;$('msg').textContent='';
 if(made===goal){msg(true,'Порядок совпал с записью.');show()}
 }
 actRow(order,add);requireSound();
 const dest=$('ls-text');dest.ondragover=e=>e.preventDefault();
 all('#ls-options button').forEach((b,j)=>{b.draggable=true;b.ondragstart=e=>{st.drag=j;e.dataTransfer.setData('text/plain',j)}});
 dest.ondrop=e=>{e.preventDefault();const j=st.drag,b=$('ls-options').children[j];if(b&&!b.disabled)add(j,b);delete st.drag}
 }
 if(mode===2)lType($('ls-options'),v=>answerMatches({kind:'dictate',answers:[ja,n5KanaText(k)]},v),'Сверьте слова, частицы и окончание с записью.',show,()=>heard);
 const nav=el($('nx-body'),'div','','ls-row');
 if(list.length>1){
 act(nav,'Назад',()=>lRead(n,(i+list.length-1)%list.length,mode,extra));
 act(nav,'Другая фраза',()=>lRead(n,(i+1)%list.length,mode,extra))
 }
 act(nav,extra?'К фразам урока':'Весь N5 · есть новые темы',()=>{
 st[extra?'moreIndex':'unitIndex']=i;
 lRead(n,st[extra?'unitIndex':'moreIndex']||0,mode,!extra)
 })
}
function lSelect(m){st.select(m)}
const textBank={};
// Reviewed prerequisites. Keys are stable offline context audio IDs.
const contextUnits={9:[5,9,10,13,51],10:[12,14,40],11:[6,34,47],12:[17,39,40],13:[11,26,31,42],14:[27,33,46],15:[49],16:[7,22,45],17:[18,24,41,43],18:[22,24,41],19:[17,34],20:[31,42],21:[19,37],22:[33,37,47],23:[39,40,47]};
function lessonTexts(n,extra=false){
 if(!textBank[n]){
 const bank=[],words=n5Topics[n-1].words.map(a=>a[0]);
 lab.context.forEach(([ja,k,t,tags],i)=>{
 const parts=richContexts.get(parseKey(ja))?.parts;
 if(parts&&parts.length>1&&parts.map(v=>v[1]).join('')===ja.replace(/[。、？！\s]/g,''))bank.push([ja,k,t,'context-'+i,parts,words.some(w=>tags.split(' ').includes(w)||w.length>1&&ja.includes(w))?0:1])
 });
 const first=lines.flatMap(([ja,,r,t,k,unit],i)=>unit===n?[[ja,syntaxKana(n5Practice.sentences[i].parts),t,resolveAudio(ja),n5Practice.sentences[i].parts,-1]]:[]);
 textBank[n]=first.concat(bank.sort((a,b)=>a[5]-b[5]))
 }
 const allRows=textBank[n];
 if(extra)return allRows;
 const units=contextUnits[n]||[];
 const list=allRows.filter(v=>v[5]===-1||units.includes(Number(v[3].slice(8))));
 return list.length?list:allRows.filter(v=>v[5]===0)
}
function phrases(n,m=0){return stop(['Фраза под лупой','Соберите по записи','Диктант фраз'][m],'Разбор, сборка и ввод с клавиатуры',()=>lRead(n,0,m))}
