// One active studio per route. Other stops keep their own place in the reading flow.
const lessons={},missions={};
let studio=null;
function lessonTop(){if(studio){
 const nav=document.querySelector('.n5-unit-nav');
 const h=nav&&getComputedStyle(nav).position==='sticky'?nav.offsetHeight+(parseFloat(getComputedStyle(nav).top)||0):0;
 studio.host.style.scrollMarginTop=(h+12)+'px';
 studio.host.scrollIntoView({block:'start'})
 }else window.scrollTo(0,0)}
function lessonMark(ok){
 if(!studio)return;
 const {key,host,n,j}=studio;
 if(ok)ix.done[key]=1;
 if(ok)delete ix.done['retry-'+key];else ix.done['retry-'+key]=1;
 host.querySelector('.ls-num').textContent=ok?'✓':'↻';
 lessonMenu(n);
 $('nx-end').hidden=!ok;
 save()
}
function lessonCount(n){return lessons[n].cards.filter((_,i)=>ix.done['step-'+n+'-'+i]).length+' / '+lessons[n].cards.length}
function lessonClose(){
 if(!studio)return;
 cleanup();active=false;
 const {host}=studio;studio=null;
 host.querySelector('.ls-body').replaceChildren();host.querySelector('button').setAttribute('aria-expanded','false')
}
function lessonOpen(n,j,auto=false){
 const host=$('stop-'+j),same=studio?.host===host;
 lessonClose();if(same&&!auto)return;
 const [name,run,kind=11]=lessons[n].cards[j],key='step-'+n+'-'+j;
 studio={host,key,n,j};active=true;page=kind;sourceUnit=n;st={};
 host.querySelector('button').setAttribute('aria-expanded','true');
 host.lastChild.innerHTML='<div id="nx"><div id="nx-body"></div><details id="nx-help"><summary>Настройки задания</summary><div id="nx-settings"></div></details><div id="nx-end" hidden></div></div>';
 if(!auto){ix.done['place-'+n]=j;lessonMenu(n);save()}
 settings();run();
 if(j+1<lessons[n].cards.length){
 const next=act($('nx-end'),'Дальше · '+lessons[n].cards[j+1][0],()=>lessonOpen(n,j+1),'choice');
 next.dataset.lessonNext=''
 }else act($('nx-end'),'К письму',()=>document.querySelector('[data-jump="unit-writing"]').click(),'choice');
 if(!auto){if(document.activeElement!==host.firstChild&&document.activeElement?.matches(':focus-visible'))host.firstChild.focus({preventScroll:true});lessonTop()}
}
function lessonMenu(n){
 const plan=lessons[n],done=ix.done,key=j=>'step-'+n+'-'+j;
 const pending=plan.cards.findIndex((_,j)=>!done[key(j)]);
 const retry=plan.cards.findIndex((_,j)=>done['retry-'+key(j)]);
 const last=done['place-'+n];
 const target=retry>=0?retry:plan.cards[last]&&!done[key(last)]?last:Math.max(pending,0);
 const menu=$('ls-list'),start=$('ls-start');
 const launch=j=>{
   menu.hidden=true;$('ls-toggle').setAttribute('aria-expanded','false');
   if(studio?.n===n&&studio.j===j)lessonTop();else lessonOpen(n,j);
   $('stop-'+j).firstChild.focus({preventScroll:true})
 };
 $('ls-count').textContent=lessonCount(n);
 start.textContent=retry>=0?'К ошибке':pending<0?'Повторить':last!=null||pending>0?'Продолжить':'Начать';
 start.onclick=()=>launch(target);
 menu.replaceChildren();
 plan.cards.forEach(([title],j)=>{
   const mark=done['retry-'+key(j)]?'↻':done[key(j)]?'✓':j+1;
   act(menu,mark+' · '+title,()=>launch(j))
 });
}
function attachLessons(n){
 const plan=lessons[n],root=$('unit-study');if(!plan||!root)return;
 if(root.querySelector('.ls-stop')){return}
 const grammar=$('n5-grammar'),words=$('n5-words');
 const links=root.querySelector('.ix-unit');
 const extra=links;links.querySelector('strong').textContent='Отдельные тренажёры';
 const anchors=[root.querySelector('.quick-rule'),grammar,grammar?.nextElementSibling,words,words.nextElementSibling,extra];
 const bar=document.createElement('div');bar.className='ls-bar';bar.dataset.n5Own='';
 bar.innerHTML='<button id="ls-toggle" aria-controls="ls-list" aria-expanded="false">Интерактивы <span id="ls-count"></span></button><button id="ls-start"></button><div id="ls-list" hidden></div>';
 root.prepend(bar);
 $('ls-toggle').onclick=()=>{
   const list=$('ls-list');list.hidden=!list.hidden;
   $('ls-toggle').setAttribute('aria-expanded',String(!list.hidden))
 };
 lessonMenu(n);
 anchors[0]=root.querySelector('.kana-strip')?.nextElementSibling||grammar;
 plan.cards.forEach(([title,run,type,sub],j)=>{
 const host=document.createElement('div'),id='step-'+n+'-'+j;
 host.id='stop-'+j;host.className='ls-stop';host.dataset.n5Own='';
 const b=act(host,'',()=>lessonOpen(n,j),'ls-launch');
 b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','ls-body-'+j);
 b.innerHTML='<span class="ls-num">'+(ix.done['retry-'+id]?'↻':ix.done[id]?'✓':j+1)+'</span><span>'+title+'<small>'+(sub||plan.intro)+'</small></span>'+next;
 const area=el(host,'div','','ls-body');area.id='ls-body-'+j;
 (anchors[j]||anchors[5]).before(host)
 });

}
function lesson(n,intro,...cards){lessons[n]={intro,cards}}
function stop(title,sub,run,kind){return [title,run,kind,sub]}
function onBoard(title,run){return stop(title,'',run)}
function actRow(list,choose,id='ls-options'){
 const area=$(id);area.replaceChildren();
 list.forEach((v,i)=>{const b=act(area,'',()=>choose(i,b));b.innerHTML=v})
}
function board(body,prompt,tip=''){
 render(body+'<p class="ls-ask">'+prompt+'</p><div class="ls-row" id="ls-options"></div>'+feedback+(tip?'<small class="tip">'+tip+'</small>':'')+'<div id="ls-more"></div>')
}
function chooseOne(list,right,why,win){
 let misses=0;
 actRow(list,(i,b)=>{
 const ok=i===right;b.classList.toggle('ls-miss',!ok);
 if(ok){all('#ls-options button').forEach(a=>a.disabled=true);b.classList.add('ls-yes')}
 const reason=typeof why==='string'?why:why[i];
 if(!ok)misses++;
 const guided=ix.mode!==2&&ix.tips;
 if(!ok&&guided&&misses>=3){
 msg(false,'Разбор без зачёта. Ответ — '+list[right]+'. '+reason);
 all('#ls-options button').forEach(a=>a.disabled=true);
 act($('ls-more'),'Повторить задание',()=>lessonOpen(studio.n,studio.j,true));
 return
 }
 msg(ok,ok?'Верно. '+reason:!guided?'Попробуйте ещё раз.':misses===1&&typeof why==='string'?'Сверьте ключевое слово с вариантами ещё раз.':reason);
 if(ok&&win)win(i)
 })
}
function activity(title,kind,...args){
 return stop(title,nxNames[kind]+' · 1–3 мин',()=>[null,layers,motion,shadow,kana,room,memory,kanji,rhythm,verbForms][kind](...args),kind)
}
function conversation(id){
 const a=ixLife.find(v=>v.id===id);
 return stop(a.title,a.group+' · '+a.steps.length+' шага',()=>startLife(id,ix.done['case-'+id]||0),10)
}
function requireSound(){
 const buttons=all('#ls-options button'),sound=$('nx-body').querySelector('.sound');
 buttons.forEach(b=>b.disabled=true);
 const note=el($('ls-options'),'small','Сначала включите запись.');
 sound.addEventListener('clipstarted',()=>{note.remove();buttons.forEach(b=>b.disabled=false)},{once:true})
}
function listening(n){
 return stop('В новой ситуации','На слух · без текста',()=>{
 const [ja,k,q,a,b,c,why]=lab.transfer[n-1],items=shuffleIX([a,b,c]);
 const prompts={1:'Какой звук идёт вторым?',2:'Выберите запись услышанного слова.',3:'Сколько мор в слове?',4:'Сколько мор в слове?',7:'Как произнесено время?',18:'Чем заканчивается запрет после で?',20:'Как звучит глагол в конце?',21:'Что связывает причину и действие?',22:'Какая частица отмечает основу сравнения?',23:'У какого выхода договорились встретиться?'};
 board(playBtn('transfer-'+(n-1),'задание'),prompts[n]||q);
 chooseOne(items,items.indexOf(a),why,()=>{$('ls-more').textContent=ja});requireSound()
 })
}
