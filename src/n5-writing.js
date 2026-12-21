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

// Ink stays in the same 109-unit space as the course models across resizes.
function writingSheet(root,target,trace,free){
 const cells=[],history=[];
 let selected=0,active=null;
 const grid=root.querySelector('.ink-grid'),info=root.querySelector('.ink-info');
 const undo=root.querySelector('.ink-undo'),erase=root.querySelector('.ink-erase'),clear=root.querySelector('.ink-clear');
 const numbered=root.querySelector('.ink-numbers');
 function update(){
   undo.disabled=clear.disabled=!!active||!history.length;
   erase.disabled=!!active||!cells[selected].lines.length;
   info.textContent='Ячейка '+(selected+1)+' из '+cells.length;
   cells.forEach(({pad},i)=>pad.classList.toggle('chosen',selected===i));
 }
 function guide(){
   cells.forEach(({model,ch})=>{
     model.replaceChildren();
     if(!trace)return;
     const refs=writeModels[ch];
     if(!refs){
       const glyph=svg('text',{x:5,y:88,'font-size':98,fill:'currentColor',lang:'ja'});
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
 if(free)root.querySelector('.ink-add').onclick=()=>{for(let i=0;i<4;i++)add('');update()};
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
       if(free)return;
       const refs=writeModels[ch];
       const result=!lines.length?{text:'Нет записи.'}:refs?evaluateStrokes(refs,lines,'っゃゅょッャュョ'.includes(ch)):null;
       if(result){pad.classList.add('inspect');notes.push((i+1)+' · '+ch+' — '+result.text)}
       else if(!refs)notes.push((i+1)+' · '+ch+' — сверьте по образцу.');
     });
     return notes;
   }
 }
}

let notebookLesson;
function notebookMatch(value,item,translation){
 const clean=s=>s.normalize('NFKC').replace(/\s/g,'').replace(/[.,、。]/g,'');
 const answer=clean(value);
 const choices=[item.text,item.kana].map(clean);
 if(translation){
   const alternatives={
     '駅へバスで行きます。':['バスで駅へ行きます','バスで駅に行きます','駅にバスで行きます'],
     '母と駅に行きます。':['駅に母と行きます','母と駅へ行きます'],
     '私は学生です。':['学生です','がくせいです'],
     '水を飲みます。':['私は水を飲みます','わたしはみずをのみます'],
     'パンを食べます。':['私はパンを食べます','わたしはパンをたべます'],
     '昨日は休みでした。':['昨日休みでした'],
     '一緒に散歩しませんか。':['一緒に散歩しませんか？']
   };
   choices.push(...(alternatives[item.text]||[]).map(clean));
 }
 return choices.includes(answer);
}
function openNotebook(root){
 const key='kana-n5-notebook-v1';
 const stats=localValue(key,{});
 const learned=courseState.done;
 let unit=notebookLesson||Math.max(1,...learned),index=0,mode='trace',typed=false,kana=false;
 notebookLesson=null;
 const modes={trace:'Обвести',copy:'По образцу',memory:'По памяти',dictate:'Диктант',translate:'Перевод',free:'Своя фраза'};
 const prompts=['Расскажите о себе.','Назовите предмет рядом с вами.','Скажите, который час.','Спросите цену в магазине.','Опишите, где находится кошка.','Расскажите об утре.','Как вы добираетесь до станции?','Напишите о планах на выходные.','Что вы делали вчера?','Опишите свою комнату.','Расскажите об увлечении.','Вежливо попросите о помощи.','Что вы делаете сейчас?','Спросите разрешения.','Пригласите друга на прогулку.','Расскажите другу о вчерашнем дне.','Объясните, почему вы дома.','Сравните два вида транспорта.','Предложите время и место встречи.','Сделайте заказ в кафе.'];
 root.classList.add('notebook');
 const find=s=>root.querySelector(s);
 function options(values,selected){
   return Object.entries(values).map(([v,label])=>'<option value="'+v+'"'+(String(selected)===v?' selected':'')+'>'+n5Text(label)+'</option>').join('');
 }
 function draw(){
   if(playing?.control&&root.contains(playing.control))stopSound();
   const list=notebookItems(unit),item=list[index],free=mode==='free',visible=['trace','copy'].includes(mode);
   const target=free?' '.repeat(8):kana&&/\p{Script=Han}/u.test(item.text)?item.kana:item.text;
   const hasKana=!free&&/\p{Script=Han}/u.test(item.text);
   const ref=()=>'<div class="ink-ref"><b lang="ja">'+item.text+'</b>'+
     (hasKana?'<span lang="ja">'+item.kana+'</span>':'')+hepburnLine(item.reading)+transcriptionLine(item.reading,item.kind!=='Слово')+'</div>';
   const sound=()=>listenButton(item.key,'Послушать').replace('audio-key','audio-key ink-sound');
   const fields='<div class="ink-actions"><button class="ink-undo">Отменить</button><button class="ink-erase">Стереть знак</button><button class="ink-clear">Очистить всё</button></div>'+
     '<div class="ink-options"><label><input type="checkbox" class="ink-guides" checked> Сетка</label>'+
     '<label '+(mode!=='trace'?'hidden':'')+'><input type="checkbox" class="ink-numbers" checked> Порядок черт</label>'+
     (free?'<button class="ink-add">+ 4 ячейки</button>':'')+'</div>';
   root.innerHTML='<div class="ink-head"><select aria-label="Урок письма" class="ink-unit">'+
     options(Object.fromEntries(n5Topics.map((t,i)=>[i+1,(learned.includes(i+1)?'✓ ':'')+(i+1)+' · '+t.title])),unit)+'</select>'+
     '<select aria-label="Режим письма" class="ink-mode">'+options(modes,mode)+'</select>'+
     '<select aria-label="Ввод" class="ink-input"><option>От руки</option><option '+(typed?'selected':'')+' '+(mode==='trace'?'disabled':'')+'>Клавиатура</option></select></div>'+
     (free?'':'<select class="ink-task" aria-label="Задание">'+options(list.map((a,i)=>(i+1)+' / '+list.length+' · '+a.kind+(visible?' · '+a.meaning:'')),index)+'</select>')+
     '<div class="ink-prompt">'+(visible?ref():'')+
     (visible?'':'<p>'+n5Text(free?prompts[unit-5]:mode==='dictate'?'Запишите услышанное.':item.meaning)+'</p>')+
     (!free&&mode!=='translate'?sound():'')+
     (hasKana&&!typed?'<label><input type="checkbox" class="ink-kana" '+(kana?'checked':'')+'> Писать каной</label>':'')+'</div>'+
     (typed?'<textarea rows="3" lang="ja" spellcheck="false" aria-label="Ответ по-японски" placeholder="日本語"></textarea>':
      '<div class="ink-grid"></div><small class="ink-info"></small>'+fields)+
     '<div class="ink-actions"><button class="primary ink-check">'+(free?'Самопроверка':'Проверить')+'</button>'+
     (visible?'<button class="ink-hide">Скрыть образец</button>':'')+
     '<button class="ink-tip">Подсказка</button></div><div role="status" class="ink-result"></div>'+
     '<small class="ink-score"></small><a class="ink-link" href="#'+unitId(unit)+'">К уроку '+unit+' · отдельные знаки</a>';
   const sheet=typed?null:writingSheet(root,target,mode==='trace',free);
   const result=find('.ink-result'),input=find('textarea');
   function score(){find('.ink-score').textContent='Самооценка за урок · получилось '+(Number(stats[unit]?.yes)||0)+' · повторить '+(Number(stats[unit]?.again)||0)}
   score();
   find('.ink-unit').onchange=e=>{unit=+e.target.value;index=0;if(unit<5&&free)mode='copy';draw()};
   find('.ink-mode option[value=free]').disabled=unit<5;
   if(unit<5)find('.ink-mode option[value=free]').textContent+=' · с урока 5';
   find('.ink-mode').onchange=e=>{mode=e.target.value;if(mode==='trace')typed=false;draw()};
   find('.ink-input').onchange=e=>{typed=!!e.target.selectedIndex;draw()};
   if(!free)find('.ink-task').onchange=e=>{index=+e.target.value;draw()};
   if(find('.ink-kana'))find('.ink-kana').onchange=e=>{kana=e.target.checked;draw()};
   if(visible)find('.ink-hide').onclick=()=>{
     const ref=find('.ink-ref');
     ref.hidden=!ref.hidden;
     sheet?.reveal(!ref.hidden&&mode==='trace');
     find('.ink-hide').textContent=ref.hidden?'Показать образец':'Скрыть образец';
   };
   find('.ink-tip').onclick=()=>{
     result.textContent=free?'Выберите действие и поставьте сказуемое в конце. Проверьте частицы и стиль.':
       (item.kind==='Слово'?'Вспомните долготу гласных и размер маленьких знаков.':'Проверьте частицы и знак в конце.')+
       (typed?' В образце знаков с пунктуацией — '+target.length+'.':' Нажмите на ячейку, чтобы стереть её.');
   };
   function check(){
     if(typed?!input.value.trim():!sheet.hasInk()){result.textContent='Сначала напишите ответ.';return}
     const notes=sheet?.compare()||[];
     const matched=typed&&!free&&notebookMatch(input.value,item,mode==='translate');
     if(input)input.readOnly=true;
     if(visible)find('.ink-ref').hidden=false;
     if(!typed)find('.ink-grid').inert=true;
     if(find('.ink-kana'))find('.ink-kana').disabled=true;
     for(const el of root.querySelectorAll('.ink-check,.ink-tip,.ink-hide,.ink-undo,.ink-clear,.ink-erase,.ink-add,.ink-options,.ink-prompt .ink-sound'))el.hidden=true;
     result.innerHTML=(free?'<p>Проверьте смысл, частицы, окончание и пунктуацию. Автоматической проверки грамматики нет.</p>':
       (visible?'':ref()+(mode==='dictate'?'<p>'+n5Text(item.meaning)+'</p>':''))+sound()+
       '<p>'+(typed?(matched?'Запись совпадает с одним из вариантов без учёта точек и запятых.':'Сравните с примером. Другая формулировка тоже может быть верной.'):
       'Сверьте форму, размер и порядок черт. Подсветка приблизительная, это не распознавание текста.')+'</p>'+
       notes.map(t=>'<small>'+n5Text(t)+'</small>').join(''))+
       '<div class="ink-actions"><button data-grade="again">Повторить</button><button data-grade="yes" class="primary">Получилось</button></div>';
     for(const b of result.querySelectorAll('button[data-grade]'))b.onclick=()=>{
       const grade=b.dataset.grade;
       const row=stats[unit]??={};
       row[grade]=(Number(row[grade])||0)+1;persist(key,stats);
       if(grade==='yes'&&!free)index=(index+1)%list.length;
       draw();root.scrollIntoView({block:'start'});
     };
     result.scrollIntoView({block:'nearest'});
   }
   find('.ink-check').onclick=check;
   if(input){
     input.addEventListener('compositionstart',()=>find('.ink-check').disabled=true);
     input.addEventListener('compositionend',()=>find('.ink-check').disabled=false);
   }
 }
 draw();
}
