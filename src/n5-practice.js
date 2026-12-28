const syntaxKinds={
 roles:'Части предложения',particle:'Выбор частицы',function:'Функция частицы',
 words:'Порядок слов',blocks:'Составление из блоков',particles:'Расстановка частиц',
 gap:'Заполнение пропусков',fix:'Исправление ошибок',translation:'Перевод на японский · с повторением',
 question:'Утверждение → вопрос',negative:'Утверждение → отрицание',
 time:'Время сказуемого',form:'Форма глагола или прилагательного',
};
const syntaxRoles={t:'Тема',s:'Подлежащее',o:'Прямое дополнение',d:'Определение',a:'Обстоятельство',
 n:'Именная часть сказуемого',c:'Связка',v:'Глагольное сказуемое',j:'Сказуемое-прилагательное',p:'Частица',h:'Тематическая частица'};
const practiceParticles=['は','が','を','に','で','へ','と','も','の','から','まで','か','ね','よ','より'];
const caseReasons={
 は:'は выделяет тему или противопоставляет её другой. Тема не обязательно является подлежащим.',
 が:'が называет участника, о котором сообщается, либо отмечает предмет умения или предпочтения.',
 を:'を здесь отмечает прямой объект действия.',
 に:'に связывает глагол с местом пребывания, временем, целью движения или его направлением. Значение уточняет контекст.',
 で:'で указывает на место действия либо на способ, которым его выполняют.',
 へ:'へ указывает направление движения.',
 と:'と после человека выражает совместность. Между названиями оно соединяет элементы списка.',
 も:'も добавляет участника с тем же свойством.',
 の:'の связывает определение и следующее за ним существительное.',
 から:'から обозначает исходную точку или причину.',
 まで:'まで обозначает конечную точку или время окончания.',
 か:'か в конце вежливой фразы выражает вопрос.',
 ね:'ね приглашает собеседника согласиться или откликнуться.',
 よ:'よ подчёркивает сообщаемую информацию.',
 より:'より вводит ориентир сравнения.',
};
function syntaxNormalize(text){
 // A final mark is optional. Interior sentence breaks and broken words stay significant.
 return normalizeKana(text).replace(/\s/gu,'').replace(/[。.!?]$/u,'')
   .replace(/(は|を|へ|ですか|ですが|から|昨日|きのう|今日|きょう|明日|あした|今|いま|って|電車と|でんしゃと|駅で|駅に|時に|場所で|母と|ははと)[、,](?=[ぁ-ゖ一-龯])/gu,'$1');
}
function syntaxKana(parts){
 return parts.map(([role,,kana])=>role==='p'&&['は','へ','を'].includes(kana)?'['+kana+']':kana).join(' ');
}
function syntaxText(parts){return parts.map(part=>part[1]).join('')}
function syntaxGroups(parts){
 const groups=[];
 let compound=[];
 for(const part of parts){
   if(part[0]==='p'&&groups.length){groups.at(-1).push(part);continue}
   if(part[0]==='d'||part[0]==='n'){compound.push(part);continue}
   groups.push([...compound,part]);compound=[];
 }
 return groups;
}
function syntaxDisplayRole(parts,index){
 const [role,written]=parts[index];
 if(role==='p'&&written==='は')return 'h';
 if(role==='v'&&written==='です'&&parts[index-1]?.[0]==='n')return 'c';
 if(role==='v'&&written.endsWith('いです'))return 'j';
 return role;
}
const roleSequence=['t','h','n','c','s','a','o','a','p','a','a','s','o','a','d','n','j','v','a','v','a','p','o','v','v','s','a','a','d','s'];
function n5SyntaxTask(kind,i){
 const id=kind+'-'+(i+1),level=Math.floor(i/10)+1;
 const base=n5Practice.sentences[i],{parts,unit,translation}=base;
 const plain=base.plain, text=syntaxText(parts),kana=syntaxKana(parts);
 const correct=(prompt,choices,answer,reason,extra={})=>({
   id,level,unit,prompt,choices,answer,reason,text:text+'。',kana:kana+'。',translation,parts,...extra
 });
 if(kind==='particle'||kind==='function'){
   const [lesson,written,reading,particle,role,reason]=n5Practice.particles[i];
   const offset=written.lastIndexOf(particle);
   const replaced=written.slice(0,offset)+'（　）'+written.slice(offset+particle.length);
   const roleChoices=[role,...[...new Set(n5Practice.particles.map(row=>row[4]))].filter(item=>item!==role).slice(i%7,i%7+2)];
   const mode=kind==='particle';
   const alternatives=practiceParticles.filter(part=>part!==particle&&!(particle==='へ'&&part==='に')&&!(particle==='に'&&part==='へ'));
   const choices=mode?[particle,alternatives[(i+2)%alternatives.length],alternatives[(i+6)%alternatives.length]]:roleChoices;
   const prompt=mode?'Вставь частицу. Её функция — '+role.toLowerCase()+'. '+replaced:
     'Что выражает '+particle+' в предложении? '+written;
   return {id,level,unit:lesson,prompt,choices,answer:choices[0],reason,text:written,kana:reading,particle};
 }
 if(kind==='roles'){
   if(i===6||i===23)return correct('Указано ли подлежащее отдельно? '+text+'。',
     ['Подлежащее опущено','Дополнение является подлежащим','Глагол является подлежащим'],
     'Подлежащее опущено','Исполнитель понятен из ситуации. Указанная тема или дополнение сами по себе не называют отдельное подлежащее.');
   let index=parts.findIndex((_,p)=>syntaxDisplayRole(parts,p)===roleSequence[i]);
   if(index<0)index=parts.length-1;
   const role=syntaxDisplayRole(parts,index),target=parts[index][1];
   const choices=[syntaxRoles[role],...Object.values(syntaxRoles).filter(value=>value!==syntaxRoles[role]).slice(i%6,i%6+2)];
   const specific=caseReasons[target]||({
     t:'Этот фрагмент называет тему высказывания.',s:'Фрагмент перед が называет подлежащее.',o:'Фрагмент перед を обозначает объект действия.',
     d:'Этот фрагмент определяет следующее слово.',a:'Этот фрагмент указывает время, место, цель, способ или участника действия.',
     n:'Существительное или な-прилагательное сообщает характеристику темы.',c:'です делает именное сказуемое вежливым.',
     v:'Это глагол в функции сказуемого.',j:'Прилагательное в конце высказывания сообщает признак.',
   })[role];
   if(i%2===1){
     const chips=[...new Set(parts.map(part=>part[1]))];
     return correct('Выдели фрагмент с ролью «'+syntaxRoles[role].toLowerCase()+'» в этом предложении. '+text+'。',
       chips,target,specific,{highlight:index,equivalents:parts.filter((_,p)=>syntaxDisplayRole(parts,p)===role).map(part=>part[1])});
   }
   return correct('Определи роль «'+target+'». '+text+'。',choices,choices[0],specific,{highlight:index});
 }
 if(kind==='words'||kind==='blocks'||kind==='translation'){
   const groups=syntaxGroups(parts);
   const alternate=[];
   // Two independent adverbial/object phrases can exchange position, keeping their particles.
   if(groups.length===3&&groups.slice(0,2).every(group=>['a','o'].includes(group[0][0]))&&
       groups.slice(0,2).every(group=>!group.some(piece=>['の','から','まで','より'].includes(piece[1])))){
     alternate.push([...groups[1],...groups[0],...groups[2]]);
   }
   if(kind==='translation'){
     if(text.startsWith('私は'))alternate.push(parts.slice(2));
     for(const variant of [parts,...alternate]){
       if(!text.includes('行き'))continue;
       const pos=variant.findIndex(([,v],j)=>['に','へ'].includes(v)&&['駅','日本'].includes(variant[j-1]?.[1]));
       if(pos>=0){
         const particle=variant[pos][1]==='に'?'へ':'に';
         alternate.push(variant.map((p,j)=>j===pos?['p',particle,particle]:p));
       }
     }
   }
   const equivalents=[parts,...alternate].flatMap(item=>item.reduce((prefixes,[,w,k])=>
     prefixes.flatMap(p=>[...new Set([w,k])].map(v=>p+v)),['']));
   const wordOrder=kind==='words',blockOrder=kind==='blocks';
   const choices=wordOrder?parts.map(part=>part[1]):blockOrder?groups.map(syntaxText):null;
   const prompt=kind==='translation'?'Переведи на японский. Используй лексику темы. '+translation:
     'Собери предложение '+(wordOrder?'из слов. ':'из блоков. ')+translation;
   return correct(prompt,choices,text,'Сохраняй частицы вместе с теми словами, к которым они относятся. Сказуемое завершает предложение.',{equivalents,mode:choices?'tiles':'text'});
 }
 if(kind==='particles'||kind==='fix'){
   const targets=kind==='particles'?parts.flatMap(([role],index)=>role==='p'?[index]:[]):[base.particle];
   const options=parts.map((part,index)=>{
     if(!targets.includes(index))return part[1];
     if(kind==='particles')return '（　）';
     return ({は:'を',を:'へ',に:'を',で:'も',へ:'を',と:'へ',も:'を',が:'で',の:'を'})[part[1]];
   });
   const show=targets.map(index=>parts[index][1]);
   const alternatives=show.flatMap((particle,j)=>{
     if(!['へ','に'].includes(particle)||!['駅','日本'].includes(parts[targets[j]-1]?.[1])||!text.includes('行き'))return [];
     return [show.map((value,k)=>j===k?(particle==='に'?'へ':'に'):value).join(' ')];
   });
   return correct((kind==='particles'?'Расставь частицы. ':'Исправь выделенную частицу. ')+translation,
     practiceParticles,show.join(' '),
     [...new Set(show)].map(p=>caseReasons[p]).join(' '),
     {mode:'slots',slots:options,targets,wrong:kind==='fix',equivalents:[show.join(' '),...alternatives]});
 }
 const prefix=parts.at(-2)?.[0]==='n'?parts.slice(0,-2):parts.slice(0,-1);
 const tail=parts.slice(prefix.length),pred=syntaxText(tail);
 if(kind==='gap')return correct('Дополни сказуемое. '+translation+' '+syntaxText(prefix)+'（　）。',
   [pred,base.negative[0],base.time[0]],pred,'Форма сказуемого должна совпадать по времени и утверждению с переводом.');
 if(kind==='question'){
   const question=plain?text+'？':text+'か。';
   const options=[question,text+'ね。',text+'よ。'];
   return correct('Преврати утверждение в '+(plain?'обычный вопрос интонацией. ':'нейтральный вежливый вопрос. ')+text+'。',
     options,question,plain?'В обычной речи вопрос можно выразить восходящей интонацией.':'К концу вежливой фразы добавляют か.',
     {text:question,kana:kana+(plain?'？':' か。'),translation:null,parts:plain?parts:[...parts,['p','か','か']]});
 }
 const field=kind;
 const [answer,reading]=base[field];
 const unitFor={negative:unit,time:Math.max(unit,13),form:Math.max(unit,16,tail.length===2?20:0)};
 const other=[pred,...['negative','time','form'].filter(name=>name!==field).map(name=>base[name][0])];
 const choices=[answer,...new Set(other.filter(value=>value!==answer))].slice(0,3);
 const ordinary=tail.length===2&&field==='form'&&reading.endsWith('だ');
 const timeDirection=/ました|でした|った$/.test(pred)?'из прошедшего в непрошедшее':'в прошедшее';
 const action=kind==='negative'?'Поставь сказуемое в отрицание. ':kind==='time'?'Поставь сказуемое '+timeDirection+'. ':
   ordinary?'Выбери обычную форму именной связки. ':'Выбери соединительную форму: глагольную て／で или форму прилагательного くて／で. ';
 const reason=kind==='negative'?'Отрицание изменяет сказуемое, сохраняя исходное время.':
   kind==='time'?'Форма сказуемого меняется по времени, согласуй её с указателем времени.':
     ordinary?'В обычном утверждении после существительного используется だ.':
       'Соединительная форма зависит от группы глагола или типа прилагательного.';
 const timed=field==='time'&&base.time_first;
 const stem=timed?[[prefix[0][0],...base.time_first],...prefix.slice(1)]:prefix;
 const finalParts=field==='form'?[['v',answer,reading]]:[...stem,['v',answer,reading]];
 return correct(action+text+'。',choices,answer,reason+(timed?' Меняем '+prefix[0][1]+' на '+base.time_first[0]+'.':''),{unit:unitFor[field],
   text:syntaxText(finalParts)+(field==='form'?'':'。'),kana:syntaxKana(finalParts)+(field==='form'?'':'。'),
   translation:null,parts:finalParts});
}
const n5SyntaxTasks=Object.keys(syntaxKinds).flatMap(kind=>n5Practice.sentences.map((_,i)=>n5SyntaxTask(kind,i)));
function readSyntaxAttempt(id){
 const key='syntax:'+id;
 try{return sessionProgress.get(key)||JSON.parse(localStorage.getItem(progressPrefix+key))}
 catch{return sessionProgress.get(key)||null}
}
function syntaxProgressText(){
 return 'Решено в грамматическом практикуме: '+n5SyntaxTasks.filter(task=>readSyntaxAttempt(task.id)?.correct).length+' из '+n5SyntaxTasks.length;
}
function openSyntaxPractice(unit){
 const panel=$('n5-syntax-practice');
 const selector=document.createElement('select'),levels=document.createElement('select');
 for(const [kind,name] of Object.entries(syntaxKinds)){
   if(!unit||n5SyntaxTasks.some(task=>task.unit===unit&&task.id.startsWith(kind+'-')))selector.add(new Option(({translation:'Перевод с повторением',form:'Форма слова'})[kind]||name,kind));
 }
 ['Все задания','Начальный N5','Основной N5','Продвинутый N5'].forEach((label,i)=>levels.add(new Option(label,i)));
 const extra=composeBank();
 for(const [kind,label] of Object.entries(composeKinds)){
   if(extra.some(t=>t.kind===kind&&(!unit||unit===t.unit)))selector.add(new Option(kind==='produce'?'Перевод со сверкой':label,kind));
 }
 const errors=document.createElement('input');errors.type='checkbox';
 function labeled(text,control){
   const label=document.createElement('label');label.append(text+' ',control);
   control.setAttribute('aria-label',text);
   return label;
 }
 const filters=document.createElement('div');filters.className='row n5-syntax-filters';
 filters.append(labeled('Формат',selector),labeled('Сложность',levels),labeled('Только ошибки',errors));
 const status=document.createElement('p');status.setAttribute('role','status');
 const card=document.createElement('section');
 panel.append(filters,status,card);
 let index=0;
 function choose(){
   const pool=n5SyntaxTasks.filter(task=>task.id.startsWith(selector.value+'-')&&
      (!Number(levels.value)||task.level===Number(levels.value))&&(!unit||unit===task.unit));
   const available=errors.checked?pool.filter(task=>readSyntaxAttempt(task.id)?.correct===false):pool;
   return {pool,available};
 }
 function render(){
   stopSound();card.replaceChildren();
   if(Object.hasOwn(composeKinds,selector.value)){
     renderCompose(card,status,extra,unit,selector.value,errors.checked,+levels.value);return;
   }
   const {pool,available}=choose(),done=pool.filter(task=>readSyntaxAttempt(task.id)?.correct).length;
   status.textContent='Решено: '+done+' из '+pool.length;
   if(!available.length){
     card.textContent=errors.checked?'В этой выборке ошибок нет.':'Для этой темы нет заданий с выбранными параметрами.';
     return;
   }
   index=Math.min(index,available.length-1);
   const task=available[index];setPref('syntax',{unit,kind:selector.value,index,level:levels.value,errors:errors.checked});
   const title=document.createElement('h2');title.textContent='Задание '+(index+1)+' из '+available.length;
   const prompt=document.createElement('p');formatJapanese(prompt,task.prompt);
   const fields=document.createElement('div');fields.className='row';
   const feedback=document.createElement('section');feedback.setAttribute('aria-live','polite');
   card.append(title,prompt,fields,feedback);
   function verify(value){
     const valid=answerMatches(task,value);
     recordCourseValue('syntax:'+task.id,{correct:valid});schedule('syntax:'+task.id,task.unit,valid);
     status.textContent='Решено: '+pool.filter(item=>readSyntaxAttempt(item.id)?.correct).length+' из '+pool.length;
     feedback.replaceChildren();
     const header=document.createElement('p');header.dataset.n5Reveal='';header.dataset.n5Own='';header.className=valid?'answer-ok':'answer-review';
     header.textContent=(valid?'Верно. ':task.mode==='text'?'Ответ не совпал с вариантами проверки. ':'Пока неверно. ')+task.reason;
     if(task.mode==='text'&&!valid)header.textContent+=' '+difference(value,task.answer)+' Другие переводы возможны. Здесь проверяются изученные конструкции.';
     feedback.append(header);
     const line=document.createElement('p');line.className='n5-analysis-line';line.lang='ja';line.dataset.n5Own='';
     if(task.parts)task.parts.forEach(([role,word],i)=>{
       const span=document.createElement('span');
       span.className='n5-role-'+syntaxDisplayRole(task.parts,i);span.textContent=word;
       span.title=syntaxRoles[syntaxDisplayRole(task.parts,i)];line.append(span,' ');
       const part=readerPart(task.parts,i,task.unit);part.name=syntaxDisplayRole(task.parts,i);makeInteractive(span,part,task.translation)
     });
     else {
       const offset=task.text.lastIndexOf(task.particle);
       const mark=document.createElement('span');mark.className='n5-role-p';mark.textContent=task.particle;
       line.append(task.text.slice(0,offset),mark,task.text.slice(offset+task.particle.length));
     }
     if(task.parts&&/[。？]$/.test(task.text))line.lastChild.replaceWith(task.text.at(-1));
     feedback.append(line);
     if(task.parts){
       const legend=document.createElement('ul');legend.className='n5-role-legend';legend.dataset.n5Own='';
       for(const [i,[,word]] of task.parts.entries()){
         const role=syntaxDisplayRole(task.parts,i),item=document.createElement('li');
         const chip=document.createElement('b');chip.className='n5-role-'+role;chip.lang='ja';chip.textContent=word;
         item.append(chip,' — '+syntaxRoles[role]);legend.append(item);
       }
       feedback.append(legend);
     }
     feedback.insertAdjacentHTML('beforeend','<div class="n5-cues">'+hepburnLine(task.kana)+transcriptionLine(task.kana,true)+studyPlay(studyEntry(task.text)?.[1],task.text)+'</div>');
     if(task.translation){const meaning=document.createElement('p');meaning.className='meaning';meaning.textContent=task.translation;feedback.append(meaning)}
     for(const control of fields.querySelectorAll('button,select,input'))control.disabled=true;
     const next=button('Дальше',()=>{
       if(!errors.checked||!valid)index=(index+1)%available.length;
       render();
       card.scrollIntoView({block:'nearest'});
     },'primary');
     if(!valid)feedback.append(button('Ещё раз',render));
     feedback.append(next);next.focus({preventScroll:true});
     feedback.scrollIntoView({block:'nearest'});
   }
   if(task.mode==='text'){
     imeAnswer(fields,verify);
   }else if(task.mode==='slots'){
     const controls=[];
     task.slots.forEach((value,i)=>{
       if(task.targets.includes(i)){
         const input=document.createElement('select');input.lang='ja';
         input.setAttribute('aria-label','Частица '+(controls.length+1));
         input.add(new Option(task.wrong?'Ошибка: '+value:'Выбрать',''));
         task.choices.forEach(choice=>input.add(new Option(choice,choice)));
         fields.append(input);controls.push(input);
       }else{
         const piece=document.createElement('span');piece.lang='ja';piece.textContent=value;fields.append(piece);
       }
     });
     fields.append(button('Проверить',()=>{if(controls.every(control=>control.value))verify(controls.map(control=>control.value).join(' '))}));
   }else if(task.mode==='tiles'){
     const result=document.createElement('p');result.className='n5-assembled';result.lang='ja';result.setAttribute('aria-live','polite');
     const selected=[];
     const undo=button('Убрать последнее',()=>{selected.pop();update()});
     const check=button('Проверить',()=>verify(selected.map(i=>task.choices[i]).join('')));
     const tiles=optionOrder(task.choices).map(i=>{
       const chip=button(task.choices[i],()=>{selected.push(i);update()});chip.lang='ja';
       fields.append(chip);return [i,chip];
     });
     function update(){
       for(const [i,chip] of tiles)chip.disabled=selected.includes(i);
       result.textContent=selected.map(i=>task.choices[i]).join(' ');
       undo.disabled=!selected.length;check.disabled=selected.length!==task.choices.length;
     }
     fields.append(result,undo,check);update();
   }else{
     for(const index of optionOrder(task.choices)){
       const choice=button(task.choices[index],()=>verify(task.choices[index]));
       if(/[ぁ-ゖァ-ヺ一-龯]/u.test(choice.textContent))choice.lang='ja';
       fields.append(choice);
     }
   }
 }
 if((resumeNow||returning)&&prefs.syntax?.unit===unit&&[...selector.options].some(o=>o.value===prefs.syntax.kind)){
  const pos=prefs.syntax;selector.value=pos.kind;levels.value=pos.level;errors.checked=pos.errors;index=pos.index
 }
 for(const control of [selector,levels,errors])control.onchange=()=>{index=0;render()};
 render();
}
