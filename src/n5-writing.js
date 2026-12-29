// Lesson indices refer to existing entries. Never assemble audio from fragments.
function notebookItems(unit){
 const topic=n5Topics[unit-1],items=[];
 const words=['012','036','267','012','012','035','023','350','034','034','016','023','046','035','024','023','014','012','012','012','012','123','024','012'][unit-1];
 function add(kind,text,reading,meaning,key){
   const kana=n5KanaText(reading).replace(/\s/g,'');
   items.push({kind,text:text||kana,kana,reading,meaning,key});
 }
 for(const i of words){
   const [word,r,m]=topic.words[i];
   add('Слово',word,r,m,r);
 }
 function example(i,kind,text){
   const [e,m,,audio]=n5Content.wordExamples[unit][topic.words[i][0]];
   add(kind,text,e,m,audio||studyEntry(n5KanaText(e))?.[1]);
 }
 for(const i of ({2:'36',3:'57',4:'2',5:'6',8:'5'}[unit]||''))example(i,'Сочетание');
 if(unit===5)example(5,'Фраза');
 if(unit===10)example(3,'Фраза','パンを食べます。');
 if(unit>=5){
   const examples=n5Content.grammar[unit].flatMap(c=>c.examples);
   for(const i of ['03','23','01','23','02','02','01','02','02','01','02','02','02','01','02','02','02','02','01','01'][unit-5]){
     const [text,r,m,,audio]=examples[i];
     add('Фраза',text,r,m,audio);
   }
 }
 return items;
}
function inkItems(unit){
 const topic=n5Topics[unit-1];
 const items=notebookItems(unit).filter(a=>a.kind==='Слово');
 const add=([text,reading,meaning],kind='Слово')=>{
   if(items.some(a=>a.text===text))return;
   const key=audioPayload(reading)?reading:studyEntry(text)?.[1];
   items.push({text,reading,kana:reading,meaning,kind,key});
 };
 for(const entry of topic.words)add(entry);
 for(const entry of topic.readings||[])add(entry,'Кандзи');
 if(unit===3)add(['ねこ','ねこ','кошка']);
 if(unit===4)add(['ありがとう','ありがとう','спасибо']);
 if(unit===11)add(['学校','がっこう','школа']);
 if(unit===13)add(['読みます','よみます','читаю · вежливо']);
 if(unit===17)add(['日本語','にほんご','японский язык']);
 if(unit>1)for(const entry of n5Topics[unit-2].words.slice(0,2))add(entry,'Повторение');
 return items;
}
// Ink stays in the same 109-unit space as the course models across resizes.
function writingSheet(root,target,trace,models=writeModels){
 const cells=[],history=[];
 let selected=0,active=null;
 const grid=root.querySelector('.ink-grid'),info=root.querySelector('.ink-info');
 const undo=root.querySelector('.ink-undo'),erase=root.querySelector('.ink-erase'),clear=root.querySelector('.ink-clear');
 const numbered=root.querySelector('.ink-numbers');
 const replay=strokeReplay(numbered.parentElement,()=>cells.flatMap(c=>[...c.model.querySelectorAll('path')]));
 const missing=[...target].filter(ch=>!models[ch]);
 const note=root.querySelector('.ink-model-note');
 function update(){
   undo.disabled=clear.disabled=!!active||!history.length;
   erase.disabled=!!active||!cells[selected].lines.length;
   info.textContent='Ячейка '+(selected+1)+' из '+cells.length;
   cells.forEach(({pad},i)=>pad.classList.toggle('chosen',selected===i));
 }
 function guide(){
   numbered.parentElement.hidden=!trace||missing.length===cells.length;
   if(replay)replay.hidden=numbered.parentElement.hidden;
   note.hidden=!trace||!missing.length;
   note.textContent=note.hidden?'':'Для '+[...new Set(missing)].join('、')+' показана печатная форма без порядка черт.';
   cells.forEach(({model,ch})=>{
     model.replaceChildren();
     if(!trace)return;
     const refs=models[ch];
     if(!refs){
       const glyph=svg('text',{x:54.5,y:89,'text-anchor':'middle',fill:'currentColor',lang:'ja'});
       glyph.textContent=ch;model.append(glyph);return;
     }
     refs.forEach((d,i)=>{
       const path=svg('path',{d,stroke:'currentColor','stroke-width':3});
       model.append(path);
       if(numbered.checked){
         const {x,y}=path.getPointAtLength(0);
         const num=svg('text',{x:Math.min(96,Math.max(1,x-5)),y:Math.max(12,y),'font-size':12,fill:'currentColor'});
         num.textContent=i+1;model.append(num);
       }
     })
   })
 }
 function add(ch){
   const i=cells.length,pad=svg('svg',{viewBox:'0 0 109 109',role:'group','aria-label':'Ячейка '+(i+1),tabindex:0});
   const model=svg('g',{class:'ink-model'}),ink=svg('g',{class:'ink-lines',stroke:'currentColor','stroke-width':3});
   pad.append(model,ink);grid.append(pad);
   const lines=[];
   cells.push({pad,lines,model,ch,ink});
   function point(e){
     const r=pad.getBoundingClientRect();
     const fit=v=>Math.max(0,Math.min(109,v));
     return [fit(109*(e.clientX-r.left)/r.width),fit(109*(e.clientY-r.top)/r.height)];
   }
   pad.onfocus=()=>{if(!active){selected=i;update()}};
   pad.onpointerdown=e=>{
     if(active||e.button!==0||!e.isPrimary)return;
     e.preventDefault();pad.setPointerCapture(e.pointerId);selected=i;
     const path=svg('path',{});ink.append(path);
     active={id:e.pointerId,points:[point(e)],path};update();
   };
   pad.onpointermove=e=>{
     if(active?.id!==e.pointerId)return;
     active.points.push(point(e));active.path.setAttribute('d',line(active.points));
   };
   pad.onpointerup=e=>{
     if(active?.id!==e.pointerId)return;
     active.points.push(point(e));active.path.setAttribute('d',line(active.points));
     lines.push(active.points);history.push(i);active=null;update();
   };
   pad.onpointercancel=pad.onlostpointercapture=e=>{
     if(active?.id===e.pointerId){active.path.remove();active=null;update()}
   };
 }
 for(const ch of target)add(ch);
 root.querySelector('.ink-guides').onchange=e=>grid.classList.toggle('plain',!e.target.checked);
 numbered.onchange=guide;
 undo.onclick=()=>{
   selected=history.pop();const cell=cells[selected];cell.lines.pop();cell.ink.lastChild.remove();update();
 };
 function reset(i){
   cells[i].lines.length=0;cells[i].ink.replaceChildren();
   for(let j=history.length-1;j>=0;j--)if(history[j]===i)history.splice(j,1);
 }
 erase.onclick=()=>{reset(selected);update()};
 clear.onclick=()=>{cells.forEach((_,i)=>reset(i));selected=0;update()};
 guide();update();
 return {
   hasInk:()=>history.length>0,
   reveal(value){trace=value;guide()},
   compare(){
     const notes=[];
     cells.forEach(({lines,pad,ch},i)=>{
       const refs=models[ch];
       const result=!lines.length?{text:'Нет записи.'}:refs?evaluateStrokes(refs,lines,'っゃゅょッャュョ'.includes(ch)):null;
       if(result){pad.classList.add('inspect');notes.push((i+1)+' · '+ch+' — '+result.text)}
       else if(!refs)notes.push((i+1)+' · '+ch+' — сверьте по образцу.');
     });
     return notes;
   }
 }
}
let notebookLesson;
function openNotebook(root){
 const key=notebookKey;
 const stats=localValue(key,{});
 const learned=courseState.done;
 let unit=notebookLesson||Math.max(1,...learned),index=0,mode='trace',kana=false;
 notebookLesson=null;
 const modes={trace:'Обвести',copy:'По образцу',memory:'По памяти'};
 root.classList.add('notebook');
 const find=s=>root.querySelector(s);
 function options(values,selected){
   return Object.entries(values).map(([v,label])=>'<option value="'+v+'"'+(String(selected)===v?' selected':'')+'>'+n5Text(label)+'</option>').join('');
 }
 function draw(){
   if(playing?.control&&root.contains(playing.control))stopSound();
   const list=inkItems(unit),item=list[index],visible=mode!=='memory';
   const target=kana&&/\p{Script=Han}/u.test(item.text)?item.kana:item.text;
   const hasKana=/\p{Script=Han}/u.test(item.text);
   const ref=()=>'<div class="ink-ref"><b lang="ja">'+item.text+'</b>'+
     (hasKana?'<span lang="ja">'+item.kana+'</span>':'')+hepburnLine(item.reading)+transcriptionLine(item.reading,item.kind!=='Слово')+'</div>';
   const sound=()=>item.key&&audioPayload(item.key)&&!isMoraAudio(item.key)?listenButton(item.key,'Послушать').replace('audio-key','audio-key ink-sound'):'';
   const fields='<div class="ink-actions"><button class="ink-undo">Отменить</button><button class="ink-erase">Стереть знак</button><button class="ink-clear">Очистить всё</button></div>'+
     '<div class="ink-options"><label><input type="checkbox" class="ink-guides" checked> Сетка</label>'+
     '<label '+(mode!=='trace'?'hidden':'')+'><input type="checkbox" class="ink-numbers" checked> Порядок черт</label>'+
     '</div>';
   root.innerHTML='<div class="ink-head"><select aria-label="Урок письма" class="ink-unit">'+
     options(Object.fromEntries(n5Topics.map((t,i)=>[i+1,(learned.includes(i+1)?'✓ ':'')+(i+1)+' · '+t.title])),unit)+'</select>'+
     '<select aria-label="Режим письма" class="ink-mode">'+options(modes,mode)+'</select>'+
     ('<select class="ink-task" aria-label="Задание">'+options(list.map((a,i)=>(i+1)+' / '+list.length+' · '+a.kind+(visible?' · '+a.meaning:'')),index)+'</select>')+
     '<div class="ink-prompt">'+(visible?ref():'')+
     (visible?'':'<p>'+n5Text(item.meaning)+'</p>')+
     sound()+
     (hasKana?'<label><input type="checkbox" class="ink-kana" '+(kana?'checked':'')+'> Писать каной</label>':'')+'</div>'+
      '<small class="ink-model-note" hidden></small><div class="ink-grid"></div><small class="ink-info"></small>'+fields+
     '<div class="ink-actions"><button class="primary ink-check">Проверить</button>'+
     (visible?'<button class="ink-hide">Скрыть образец</button>':'')+
     '<button class="ink-tip">Подсказка</button></div><div role="status" class="ink-result"></div>'+
     '<small class="ink-score"></small><a class="ink-link" href="#'+unitId(unit)+'">К уроку '+unit+' · отдельные знаки</a>';
   const sheet=writingSheet(root,target,mode==='trace');
   const result=find('.ink-result');
   function score(){find('.ink-score').textContent='Самооценка за урок · получилось '+(Number(stats[unit]?.yes)||0)+' · повторить '+(Number(stats[unit]?.again)||0)}
   score();
   find('.ink-unit').onchange=e=>{unit=+e.target.value;index=0;draw()};
   find('.ink-mode').onchange=e=>{mode=e.target.value;draw()};
   find('.ink-task').onchange=e=>{index=+e.target.value;draw()};
   if(find('.ink-kana'))find('.ink-kana').onchange=e=>{kana=e.target.checked;draw()};
   if(visible)find('.ink-hide').onclick=()=>{
     const ref=find('.ink-ref');
     ref.hidden=!ref.hidden;
     sheet?.reveal(!ref.hidden&&mode==='trace');
     find('.ink-hide').textContent=ref.hidden?'Показать образец':'Скрыть образец';
   };
   find('.ink-tip').onclick=()=>{
     result.textContent='Сверь размер маленьких знаков и долготу гласных. Чтобы стереть один знак, коснись нужной ячейки.';
   };
   function check(){
     if(!sheet.hasInk()){result.textContent='Сначала напишите ответ.';return}
     const notes=sheet?.compare()||[];
     if(visible)find('.ink-ref').hidden=false;
     find('.ink-grid').inert=true;
     if(find('.ink-kana'))find('.ink-kana').disabled=true;
     for(const el of root.querySelectorAll('.ink-check,.ink-tip,.ink-hide,.ink-undo,.ink-clear,.ink-erase,.ink-options,.ink-prompt .ink-sound'))el.hidden=true;
     result.innerHTML=(visible?'':ref())+sound()+'<p>'+
       'Сверьте форму, размер и порядок черт. Подсветка приблизительная, это не распознавание текста.'+'</p>'+
       notes.map(t=>'<small>'+n5Text(t)+'</small>').join('')+
       '<div class="ink-actions"><button data-grade="again">Повторить</button><button data-grade="yes" class="primary">Получилось</button></div>';
     for(const b of result.querySelectorAll('button[data-grade]'))b.onclick=()=>{
       const grade=b.dataset.grade;
       const row=stats[unit]??={};
       row[grade]=(Number(row[grade])||0)+1;persist(key,stats);
       if(grade==='yes')index=(index+1)%list.length;
       draw();root.scrollIntoView({block:'start'});
     };
     result.scrollIntoView({block:'nearest'});
   }
   find('.ink-check').onclick=check;
 }
 draw();
}
