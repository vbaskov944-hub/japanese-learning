// Presentation only. Study state and audio still belong to the existing modules.
const uiIcons={
 talk:'M3 4h14v11H9l-5 4v-4H3zM7 8h6m-6 3h4m9-3h1v11h-2v3l-4-3h-4',
 pen:'M4 20h16M6 17l1-5L17 2l4 4L11 16zM14 5l4 4',
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 practice:'m14 5 5 5m-16 11 5-1L21 7l-4-4L4 16zM12 21h9',
 words:'M5 3h15v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-2 15h17M8 3v15m4-10h4m-4 4h3',
 grammar:'M3 5h18M3 12h10M3 19h8m4-2 2 2 5-6',
 sound:'M3 16v-4a9 9 0 0 1 18 0v4M3 13h5v8H5a2 2 0 0 1-2-2zm18 0h-5v8h3a2 2 0 0 0 2-2z',
 repeat:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l3 2',
 exam:'M8 5H5v16h14V5h-3M8 3h8v4H8zm0 9h8m-8 4h5',
 progress:'M4 20v-6m5 6V9m6 11V4m5 16v-9',
 settings:'M3 7h3m5 0h10M3 17h10m5 0h3M6 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0m7 10a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
 more:'M3 5h18M3 12h18M3 19h18',close:'M5 5l14 14M5 19 19 5',arrow:'M3 12h17m-7-7 7 7-7 7',
 calendar:'M3 5h18v16H3zm0 5h18M8 3v4m8-4v4',sun:'M12 7a5 5 0 1 0 .1 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z',target:'M21 12a9 9 0 1 1-9-9m4 10a4 4 0 1 1-5-5m1 4 9-9m-4 4V3m0 4h4'
};
function icon(k){
 return uiIcons[k]?'<svg aria-hidden="true" class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+uiIcons[k]+'"/></svg>':'<b class="ui-icon" aria-hidden="true">'+k+'</b>'
}
const uiLinks=[
 ['home','Сегодня','home'],['N5','Курс N5','book'],['n5-practice','Практика','practice'],['n5-queue','Повторение','repeat'],
 ['tables','Азбука','あ'],['n5-guide','Грамматика','grammar'],['n5-lexicon','Словарь','words'],['kanji','Кандзи','字'],
 ['n5-lab','Аудирование','sound'],['n5-final','Экзамены','exam'],['n5-backup','Прогресс','progress'],['n5-settings','Настройки','settings']
];
const uiLink=([route,label,key])=>'<a href="#'+route+'">'+icon(key)+'<span>'+label+'</span></a>';
const displayPrefs={theme:'auto',japan:100,...localValue(appearanceKey,{})};
const uiDark=matchMedia('(prefers-color-scheme: dark)');
function applyDisplay(){
 const dark=displayPrefs.theme==='dark'||(displayPrefs.theme==='auto'&&uiDark.matches);
 const root=document.documentElement;
 root.classList.toggle('night',dark);
 root.classList.toggle('no-translation',displayPrefs.translation===false);
 root.classList.toggle('no-furigana',displayPrefs.furigana===false);
 root.style.setProperty('--jp',Number(displayPrefs.japan)/100||1);
 $('theme-switch').innerHTML=icon(dark?'sun':'moon');
 $('theme-switch').setAttribute('aria-label',dark?'Включить светлую тему':'Включить тёмную тему');
 document.querySelector('meta[name=theme-color]').content=dark?'#17232b':'#f6f1e7';
}
function displaySettings(host){
 const select=(title,field,items)=>{
  const label=el(host,'label',title);
  choose(label,items,v=>{displayPrefs[field]=v;persist(appearanceKey,displayPrefs);applyDisplay()},displayPrefs[field])
 };
 el(host,'h2','Внешний вид');
 select('Тема','theme',[['auto','Системная'],['light','Светлая'],['dark','Тёмная']]);
 select('Японский текст','japan',[[100,'100%'],[120,'120%'],[140,'140%'],[160,'160%']]);
 for(const [field,title] of [['furigana','Фуригана'],['translation','Переводы']]){
  const label=el(host,'label',title),control=el(label,'input');
  control.type='checkbox';control.checked=displayPrefs[field]!==false;
  control.onchange=()=>{displayPrefs[field]=control.checked;persist(appearanceKey,displayPrefs);applyDisplay()}
 }
 el(host,'p','Подсказки в экзамене и текст заданий определяются правилами упражнения.','note');
 const label=el(host,'label','Чтение после самопроверки слова','review-preference');
 choose(label,[['auto','Уменьшать помощь'],['full','Всегда подробно'],['manual','По запросу']],v=>setPref('readingHelp',v),prefs.readingHelp||'auto');
 el(host,'p','После первого самостоятельного ответа скрывается транскрипция, после второго — чтение. Ошибка возвращает помощь. Отключённые виды подсказок остаются скрытыми.','note');
 el(host,'h2','Чтение и звук');
 host.append($('catalog').querySelector('[data-audio-speed]'));
 el(host,'h2','Образец');
 const preview=el(host,'div','','lab-example');
 preview.innerHTML='<p class="jp-example" lang="ja"><ruby>学校<rt>がっこう</rt></ruby></p>'+hepburnLine('がっこう')+transcriptionLine('がっこう')+'<p class="meaning">школа</p>';
 jump(host,'n5-backup','Перенос и резервная копия прогресса')
}
function createFrame(){
 const brand='<a class="brand" href="#home"><svg aria-hidden="true" viewBox="0 0 44 44"><rect width="44" height="44" rx="14" fill="#ce503a"/><circle fill="#ffcc94" cx="30" cy="13" r="7"/><path fill="#fffdf7" d="M3 32 19 12l18 20-14-7-5 3-4-3z"/></svg>Японский с нуля</a>';
 const header=document.querySelector('main>header');
 header.insertAdjacentHTML('beforeend',brand+'<span class="date"></span><button id="theme-switch"></button><a aria-label="Настройки" href="#n5-settings">'+icon('settings')+'</a>');
 const nav=$('daily-nav');
 nav.dataset.n5Own='';
 nav.innerHTML=brand+uiLinks.map((item,i)=>(i===4?'<small>Материалы</small>':i===8?'<small>Тренировка</small>':i===10?'<hr>':'')+uiLink(item)).join('')+
  '<button id="ui-more" aria-haspopup="dialog">'+icon('more')+'Ещё</button>';
 nav.insertAdjacentHTML('afterend','<dialog id="ui-sheet" data-n5-own aria-label="Все разделы"><div class="row"><h2>Разделы N5</h2><button aria-label="Закрыть">'+icon('close')+'</button></div>'+uiLinks.slice(4).map(uiLink).join('')+uiLink(['levels','Все уровни','book'])+'</dialog>');
 const sheet=$('ui-sheet');
 $('ui-more').onclick=()=>sheet.showModal();
 sheet.onclick=e=>{if(e.target.closest('button,a')||e.target===sheet)sheet.close()};
 $('theme-switch').onclick=()=>{
  displayPrefs.theme=document.documentElement.classList.contains('night')?'light':'dark';
  persist(appearanceKey,displayPrefs);applyDisplay();
  if(lastPage==='n5-settings')$('daily-content').querySelector('select').value=displayPrefs.theme
 };
 uiDark.addEventListener('change',applyDisplay);applyDisplay();
}
function frame(page,unit,inExam){
 document.body.classList.remove('study-focus');
 const focus=document.querySelector('.focus-mode input');
 if(focus)focus.checked=false;
 const on=page==='home'||page==='N5'||isN5Route(page)||['lesson1','tables','hiragana','katakana','kanji','words','levels'].includes(page);
 if(on)markPage(page);
 document.body.classList.toggle('app',on);
 document.body.dataset.view=page;
 document.body.classList.toggle('testing',!!inExam);
 const nav=$('daily-nav');nav.hidden=!on||!!inExam;
 const active=unit||page==='lesson1'?'N5':['hiragana','katakana'].includes(page)?'tables':page==='n5-history'?'n5-final':page==='words'?'n5-lexicon':page==='n5-errors'?'n5-queue':uiLinks.some(l=>l[0]===page)?page:'n5-practice';
 document.querySelector('header .date').innerHTML=icon('calendar')+new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});
 for(const a of document.querySelectorAll('#daily-nav a:not(.brand),#ui-sheet a'))a.setAttribute('aria-current',a.hash==='#'+active?'page':'false');
 $('ui-more').setAttribute('aria-current',uiLinks.slice(4).some(l=>l[0]===active)?'page':'false');
 if($('ui-sheet').open)$('ui-sheet').close();
}
// Only count evidence from the exercise itself. A covered topic is not a score.
function skillMap(){
 const groups={lesson:'Задания урока',write:'Письмо',word:'Слова',grammar:'Грамматика',dictation:'Диктант',ear:'Слова на слух',tiles:'Сборка реплик',input:'Ввод реплик'};
 const results=Object.fromEntries(Object.keys(groups).map(k=>[k,[]]));
 for(const [id,a] of Object.entries(daily)){
   const kind=id.split(':')[0];
   if(!Object.hasOwn(results,kind))continue;
   for(const [time,ok,help] of a.h)results[kind].push({time,ok:ok&&!help,n:a.n})
 }
 for(let n=1;n<=24;n++){
   for(const [time,i,ok,typed] of prefs.fieldRounds?.[n]?.history||[]){
     results[n<5?'ear':typed?'input':'tiles'].push({time,ok,n})
   }
 }
 const rows=[];
 for(const [kind,events] of Object.entries(results)){
   const recent=events.sort((a,b)=>b.time-a.time).slice(0,10);
   if(!recent.length)continue;
   const good=recent.filter(e=>e.ok).length;
   const focus=recent.find((e,i)=>!e.ok&&!recent.slice(0,i).some(r=>r.n===e.n))||recent[0];
   const field=['ear','tiles','input'].includes(kind);
   const area=field?'scene':kind==='write'?'unit-writing':kind==='word'?'n5-words':kind==='grammar'?'n5-grammar':kind==='lesson'?'practice':'';
   const page=kind==='dictation'?'n5-lab':area&&focus.n>0&&focus.n<=24?unitId(focus.n):'n5-queue';
   const label=page==='n5-lab'?'Диалоги':page==='n5-queue'?'Повторение':'Урок '+focus.n;
   rows.push({risk:focus.ok?0:1+(recent.length-good)/recent.length,html:
     '<a href="#'+page+'" data-skill="'+area+'" data-method="'+kind+'"><span>'+groups[kind]+'<small>'+label+' →</small></span><b>'+good+' из '+recent.length+'</b></a>'})
 }
 if(!rows.length)return '';
 rows.sort((a,b)=>b.risk-a.risk);
 return '<details class="skill-map"><summary>Карта навыков</summary><p class="note">Сколько раз вы справились без помощи за последние 10 попыток. Нажмите на навык, чтобы потренироваться.</p>'+rows.map(r=>r.html).join('')+'</details>'
}
let skillJump;
document.addEventListener('click',event=>{
 const link=event.target.closest('a[data-skill]');
 if(link&&link.hash.startsWith('#n5-topic-')&&!event.ctrlKey&&!event.metaKey)
   skillJump={page:link.hash.slice(1),area:link.dataset.skill,method:link.dataset.method}
},true);
function openSkill(n){
 const goal=skillJump;skillJump=null;
 if(!goal||goal.page!==unitId(n))return;
 const scene=goal.area==='scene';
 const host=scene?document.querySelector('.field-practice'):$(goal.area);
 if(!host)return;
 n5Interactive.compactLesson(false);
 n5Interactive.lessonPane(['unit-writing','practice'].includes(goal.area)?goal.area:'unit-study');
 n5Interactive.referenceMode(!scene);
 if(scene){host.dataset.method=goal.method;host.open=true}
 requestAnimationFrame(()=>{
   if(!host.isConnected)return;
   const target=scene?host.firstElementChild:host;
   if(!scene)target.tabIndex=-1;
   target.focus({preventScroll:true});host.scrollIntoView({block:'start'})
 })
}
function homeScreen({target,point,action,finished,current,lastUnit,mins,plan,ready,weak,mistakes,due,recall={}}){
 const midnight=new Date().setHours(0,0,0,0);
 const reviewed=Object.values(daily).filter(card=>card.h?.some(([time])=>time>=midnight)).length;
 const done=courseState.done.length,lesson=/^n5-topic-(\d+)$/.exec(target);
 const effort=due.filter(([,a])=>a.fail).length;
 if(effort)plan=plan.replace('Начни с повторения.','Сначала карточки с ошибками ('+effort+'), затем остальные по сроку.');
 const heading=lesson?topicsById(+lesson[1]):target==='n5-final'?'Незавершённый экзамен':point;
 const step=lesson?'Урок '+lesson[1]+' из 24'+(point.match(/ · (?:задание \d+|результат)$/)?.[0]||''):'Продолжить';
 const links=weak.map(n=>'<a href="#'+unitId(n)+'"><b>'+n+'</b>'+n5Text(topicsById(n))+icon('arrow')+'</a>');
 const track=n5Topics.map((_,i)=>'<i class="'+(courseState.done.includes(i+1)?'complete':target===unitId(i+1)?'current':'')+'"></i>').join('');
 return `<section class="dashboard" data-n5-own>
 <div class="hero">/*__ART__*/<div class="hero-copy"><div class="eyebrow"><b>JLPT N5</b> ${n5Text(step)}</div>
 <h2>${n5Text(heading)}</h2><a class="daily-start" data-continue href="#${target}">${action}${icon('arrow')}</a>
 ${finished?'<a class="result-link" data-continue href="#'+current+'">Результат темы '+lastUnit+'</a>':''}</div></div>
 <nav class="toolbelt" aria-label="Быстрый доступ">
 ${[uiLinks[6],['n5-writing','Письмо','pen'],['n5-lab','Диалоги','sound'],uiLinks[5]].map(uiLink).join('')}
 </nav>
 <article class="agenda"><h2>План на сегодня</h2>
 <div class="durations" role="group" aria-label="Время занятия">${sessions.map(m=>'<button data-minute="'+m+'" aria-pressed="'+(m===mins)+'">'+m+' мин</button>').join('')}</div>
 ${plan.replace(/ · (\d+ мин)<\/a>/g,"<small>$1</small></a>")}
 ${recall.dueLeft?'<p class="note">Вне плана останется карточек · '+recall.dueLeft+'</p>':''}</article>
 <article class="summary"><h2><a href="#N5">Прогресс N5 ${icon('arrow')}</a></h2>
 <div class="course-track" aria-hidden="true">${track}</div>
 <div class="course-totals"><span>Пройдено <b>${done} из 24</b></span><span>Освоено <b>${ready}</b></span></div>
 <a href="#n5-queue">${icon('repeat')}Повторить <b>${due.length}</b></a>
 <a href="#n5-errors">${icon('target')}Ошибки <b>${mistakes}</b></a>
 ${skillMap()}
 ${reviewed?'<p class="note">Карточек проверено сегодня · '+reviewed+'</p>':''}
 ${recall.attempts?'<p class="note">Верно без подсказок в истории повторений · <b>'+recall.correct+' из '+recall.attempts+'</b></p>':''}
 ${recall.hard?'<p class="note">Карточек с ошибками или подсказками минимум дважды за 5 попыток · <b>'+recall.hard+'</b></p>':''}
 ${links.length?`<div class="weak"><strong>Трудные темы</strong>
 ${links.slice(0,2).join('')}${links.length>2?'<details><summary>Остальные темы · '+(links.length-2)+'</summary>'+links.slice(2).join('')+'</details>':''}</div>`:''}
 </article>
 <div class="links"><a href="#levels">Все уровни</a><a href="#n5-backup">Перенос и резервная копия</a></div>
 </section>`
}
createFrame();

// Keep anchors, exercises and writing surfaces mounted while moving between steps.
function lessonSteps(){
 const title=$('catalog').querySelector('h1');
 const number=title.textContent.match(/^\d+\. /);
 if(number){
  const stamp=document.createElement('span');stamp.className='lesson-number';
  stamp.textContent=number[0];title.firstChild.deleteData(0,number[0].length);title.prepend(stamp)
 }
 const bar=document.querySelector('.n5-unit-nav');
 const blocks=[$('unit-study'),$('unit-writing'),$('practice')];
 const buttons=[...bar.querySelectorAll('button')];
 buttons.forEach((b,i)=>{
  b.setAttribute('aria-controls',blocks[i].id);
  b.setAttribute('aria-label',b.textContent);
  b.setAttribute('aria-description','Этап '+(i+1)+' из 3');
  if(i)act(blocks[i-1],'Далее · '+b.textContent,()=>b.click(),'next-step')
 });
 const focus=el(bar,'label','','focus-mode');
 focus.title='Режим концентрации';
 focus.innerHTML='<input type="checkbox" aria-label="Режим концентрации">'+
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/><circle cx="12" cy="12" r="3"/></svg>';
 focus.onchange=()=>{
  const top=bar.getBoundingClientRect().top;
  document.body.classList.toggle('study-focus',focus.firstChild.checked);
  if(top>2)scrollBy(0,bar.getBoundingClientRect().top-top)
 };
 const quick=el($('unit-study'),'div','','quick-rule');
 const grammar=bar.querySelector('a');
 const section=$('n5-grammar');
 if(grammar&&section){
  grammar.textContent=section.querySelector('h2').textContent==='Грамматика'?'Правила':'Звуки';
  act(quick,'Проверить себя',()=>{
   const quiz=section.querySelector('details[open] [data-grammar-quiz]')||section.querySelector('[data-grammar-quiz]');
   if(!quiz)return;
   quiz.closest('details').open=true;
   quiz.tabIndex=-1;quiz.focus({preventScroll:true});quiz.scrollIntoView({block:'start'})
  },'quiz-jump');
 }
 quick.prepend(...bar.querySelectorAll('a'));
 $('unit-study').prepend(quick);
 updateStep()
}
function updateStep(){
 const bar=document.querySelector('.n5-unit-nav');if(!bar)return;
 if($('unit-study')?.dataset.pane)return;
 const edge=bar.offsetHeight+125;
 const i=$('practice').getBoundingClientRect().top<=edge||scrollY+innerHeight>=document.documentElement.scrollHeight-2?2:
         $('unit-writing').getBoundingClientRect().top<=edge?1:0;
 [...bar.querySelectorAll('button')].forEach((b,k)=>b.setAttribute('aria-current',i===k?'step':'false'))
}
const backPlaces=new Map();
let scrollFrame=0,returning=false;
addEventListener('scroll',()=>{
 if(scrollFrame)return;
 scrollFrame=requestAnimationFrame(()=>{
  scrollFrame=0;
  if(location.hash==='#'+lastPage)backPlaces.set(lastPage,scrollY);
  if($('unit-study'))updateStep()
 })
},{passive:true});
if('scrollRestoration' in history)history.scrollRestoration='manual';
addEventListener('popstate',ev=>{returning=!!ev.state?.uiPage});
function markPage(page){
 try{
  if(history.state?.uiPage!==page)history.replaceState({...history.state,uiPage:page},'')
 }catch{/* Some embedded browsers restrict history updates. Keep the lesson usable. */}
}
// Count the existing due dates by local calendar day. Missed cards are available now.
function reviewWeek(){
 const now=new Date();
 const dates=Array.from({length:8},(_,i)=>{const d=new Date(now);d.setHours(0,0,0,0);d.setDate(d.getDate()+i);return d});
 const counts=Array(7).fill(0);
 for(const card of Object.values(daily)){
  const day=dates.findIndex((date,i)=>i>0&&card.due<date);
  if(day>0)counts[day-1]++
 }
 const peak=Math.max(...counts);
 if(!peak)return '';
 return '<section class="week"><h2>Повторения на неделю</h2><ol>'+counts.map((n,i)=>{
  const d=dates[i];
  return '<li><time title="'+d.toLocaleDateString('ru-RU')+'">'+d.toLocaleDateString('ru-RU',{weekday:'short'})+'</time>'+
   '<i aria-hidden="true" style="height:'+Math.round(n/peak*40)+'px"></i><b>'+n+'</b></li>'
 }).join('')+'</ol><p class="note">Сегодня учтены и пропущенные карточки. После занятия расписание изменится.</p></section>'
}
function alphabetTools(root,page){
 if(page==='tables'){
  const previews=['あ','ア','字'];
  for(const [i,a] of [...root.querySelectorAll('.menu a')].entries()){
   const sample=document.createElement('span');
   sample.lang='ja';sample.setAttribute('aria-hidden','true');
   sample.textContent=previews[i];a.prepend(sample)
  }
  return
 }
 const other=page==='katakana'?'hiragana':'katakana';
 const row=document.createElement('div');row.className='script-switch';row.dataset.n5Own='';
 row.innerHTML='<label><input type="checkbox"> Скрыть чтения</label><a href="#'+other+'">'+(other==='katakana'?'Катакана':'Хирагана')+' →</a>';
 const table=root.querySelector('table');
 table.before(row);
 row.onchange=()=>table.classList.toggle('recall-table',row.querySelector('input').checked)
}
function tidyPage(page,unit,restore){
 if(page==='kanji'||unit)document.querySelectorAll('#catalog .first-kanji,#catalog .kanji-reading').forEach(readingTools);
 if(!document.body.classList.contains('app')){returning=false;return}
 const root=page==='lesson1'?$('lesson'):$('catalog');
 if(['tables','hiragana','katakana'].includes(page))alphabetTools(root,page);
 const speed=root.querySelector('[data-audio-speed]');
 if(speed&&['N5','n5-practice','n5-interactive','n5-life','n5-backup','n5-history'].includes(page))speed.hidden=true;
 if(speed&&page!=='n5-settings'&&!speed.querySelector('.reading-toggle')){
  const toggle=act(speed,'Текст',()=>{
   const open=speed.classList.toggle('expanded');
   toggle.setAttribute('aria-expanded',String(open))
  },'reading-toggle');
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-label','Настройки текста');
  toggle.innerHTML=icon('settings')+'Текст';
  speed.firstElementChild.after(toggle);
  if(unit||['n5-lexicon','words','kanji','n5-writing'].includes(page)){
   const label=el(speed,'label','','note'),check=el(label,'input');
   label.append(' Чтение кандзи и фуригана');
   check.type='checkbox';check.dataset.furiganaToggle='';check.checked=displayPrefs.furigana!==false;
   check.onchange=()=>{displayPrefs.furigana=check.checked;persist(appearanceKey,displayPrefs);applyDisplay()}
  }
 }
 if(page==='n5-final'&&!courseState.exam){
  const host=$('n5-exam'),label=host.querySelector(':scope>label');
  if(label){
   const options=el(host,'details','','exam-notes');
   el(options,'summary','Баллы и режимы аудирования');
   const note=label.nextElementSibling;
   options.append(label.previousElementSibling,note);
   label.after(options);
   label.querySelector('input').addEventListener('change',e=>{if(e.target.checked)options.open=true});
   const history=host.querySelector('a[href="#n5-history"]');
   const choices=host.querySelectorAll(':scope>button');
   if(history&&choices.length)choices[choices.length-1].after(history)
  }
 }
 if(page==='n5-guide'){
  const search=root.querySelector('input[type=search]');
  if(search){
   const wrap=document.createElement('span');wrap.className='search-box';
   search.before(wrap);wrap.append(search);
   const clear=act(wrap,'Сбросить поиск',()=>{
    search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));search.focus()
   },'clear-query');
   clear.setAttribute('aria-label','Сбросить поиск');clear.innerHTML=icon('close');
   const refresh=()=>clear.hidden=!search.value;
   search.addEventListener('input',refresh);refresh()
  }
 }
 if(unit){
  lessonSteps();
  annotateLesson(unit);
  const words=$('n5-words');
  if(words){
   const heading=words.querySelector('h2');
   el(heading,'small',String(words.querySelectorAll('.n5-word').length),'word-count');
   recallSwitch(words,heading);
   words.querySelectorAll('.word-fold').forEach(d=>{
    const w=d.querySelector('.word-title b').textContent;
    memoryLink(d,w);
    n5Interactive.timeLens(d,w)
   })
  }
 }
 if(page==='N5'){
  const resume=$('course-resume').querySelector('a');
  const intro=resume.closest('article');
  const help=el(intro,'details');el(help,'summary','Как заниматься на курсе');
  help.append(intro.querySelector('p'));
  intro.querySelector('h2').remove();
  intro.classList.add('course-intro');
  const current=$('catalog').querySelector('h2+.menu a[href="'+resume.hash+'"]');
  current?.setAttribute('aria-current','location');
  for(const a of document.querySelectorAll('#catalog>h2+.menu a[href^="#n5-topic-"]')){
   const number=Number(a.hash.split('-').pop());
   const state=lessonStatus(number);
   const label=el(a,'small',dailyStates[state]);
   a.dataset.status=state;
   label.className='lesson-status';
   const node=document.createElement('span');node.className='station';
   const title=a.firstChild,match=title.textContent.match(/^(?:✓ )?\d+\. /);
   if(match){node.textContent=match[0];title.textContent=title.textContent.slice(match[0].length);a.prepend(node)}
  }
  chapterMap(intro)
 }
 if(page==='n5-backup'){
  const dest=$('daily-content');
  dest.insertAdjacentHTML('afterbegin','<h2>Завершено тем · '+courseState.done.length+' из 24</h2><progress aria-label="Пройдено" max="24" value="'+courseState.done.length+'"></progress>'+reviewWeek()+skillProgress()+progressOverview())
 }
 if(page==='n5-lexicon'){
  $('lex-reset').title='Очистить запрос и сбросить тему';
  const lex=$('n5-lex');
  const list=lex.querySelector('tbody');
  recallSwitch(lex,$('lex-reset').parentElement);
  lex.querySelector('details summary').textContent='По кандзи';
  lex.querySelector('details summary').setAttribute('aria-label','Посмотреть слова с кандзи');
  list.addEventListener('toggle',e=>{
   const d=e.target;
   if(d.open&&d.parentElement.matches('.word-fold'))for(const other of d.parentElement.querySelectorAll(':scope>details'))if(other!==d)other.open=false
  },true)
 }
 if(returning&&!restore&&!openCard&&backPlaces.has(page)&&!['home','n5-final'].includes(page))scrollTo(0,backPlaces.get(page));
 returning=false
}
document.addEventListener('keydown',event=>{
 if(!/^([1-9])$/.test(event.key)||event.ctrlKey||event.metaKey||event.altKey||event.repeat||event.isComposing||
   event.target.closest('input,textarea,select,dialog,[contenteditable=true]')||!isN5Route(lastPage))return;
 const group=document.querySelector('#practice .menu'),option=group?.children[+event.key-1];
 if(!option||option.disabled||!option.offsetWidth||$('ui-sheet').open)return;
 const rect=group.getBoundingClientRect();
 if(rect.top<0||rect.bottom>innerHeight-72)return;
 event.preventDefault();option.click()
});

// Five stops link to the existing chapter headings. No lesson is gated.
function chapterMap(intro){
 const headings=[...$('catalog').querySelectorAll(':scope>h2:has(+.menu a[data-status])')];
 if(headings.length!==5)return;
 const map=el(intro,'div','','journey');map.dataset.n5Own='';
 map.innerHTML=`<svg viewBox="0 0 360 82" aria-hidden="true">
 <circle cx="267" cy="27" r="20" fill="#db724f"/>
 <path fill="#dec99b" d="M0 50L54 22 96 48 136 32 181 49 216 27 231 30 277 53 323 27 360 38V82H0Z"/>
 <path fill="#879783" d="M0 31L33 41 59 34 139 63 195 37 237 56 322 34 360 30V82H0Z"/>
 <path fill="#385a60" d="M0 43Q38 41 71 52T148 60L226 48 260 55 360 38V82H0Z"/>
 <path fill="#203b50" d="M0 60L39 49 75 55 99 68 180 53 221 52 288 66 360 45V82H0Z"/>
 <g stroke="#993b2b" stroke-width="4" fill="none"><path d="M32 58l3-36m30 36-4-36M25 29h46M48 18v12"/>
 <path stroke-width="6" d="M22 17Q48 21 74 17"/><path stroke="#283e56" stroke-width="3" d="M18 13Q48 17 78 13"/></g>
 <path fill="#253b43" d="M283 47l25-13 25 13h-7v9h-34v-9Zm7-11 18-12 18 12H290Zm3-10 15-10 15 10h-30Zm14-11 1-13 2 13Z"/>
 <path fill="none" stroke="#f4d293" stroke-width="1.5" stroke-dasharray="4 3" d="M3 73C64 28 79 81 129 62S202 79 242 64 319 51 358 67"/>
 <g fill="#f3d9ac"><circle cx="36" cy="58" r="3"/><circle cx="108" cy="66" r="3"/><circle cx="180" cy="64" r="3"/><circle cx="252" cy="61" r="3"/><circle cx="324" cy="58" r="3"/></g>
 </svg>`;
 const stops=el(map,'div');
 headings.forEach((h,i)=>{
  const entries=h.nextElementSibling.querySelectorAll('a[data-status]');
  const b=act(stops,['1–4','5–6','7–12','13–20','21–24'][i],()=>{
   h.tabIndex=-1;h.focus({preventScroll:true});h.scrollIntoView({block:'start'})
  });
  const title=h.textContent;
  b.title=title;b.setAttribute('aria-label',b.textContent+' · '+title);
  if([...entries].some(a=>a.hasAttribute('aria-current')))b.setAttribute('aria-current','location');
  el(h,'small',[...entries].filter(a=>courseState.done.includes(Number(a.hash.split('-').pop()))).length+' / '+entries.length)
 });
 $('course-resume').after(map)
}
function strokeReplay(control,getPaths){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return;
 const b=button('Показать штрихи',()=>{
  let t=0;
  for(const path of getPaths()){
   path.getAnimations().forEach(a=>a.cancel());
   const length=path.getTotalLength(),duration=Math.max(150,Math.min(450,length*5));
   path.animate([{strokeDasharray:length+'px',strokeDashoffset:length+'px',stroke:'var(--red)'},{strokeDasharray:length+'px',strokeDashoffset:'0px',stroke:'var(--red)'}],{duration,delay:t,fill:'backwards',easing:'ease-out'});
   t+=duration+62
  }
 },'stroke-replay');
 control.after(b);
 return b
}

// A blur triggered by pressing a result must not place the bottom navigation
// under the finger before the click is dispatched (notably mobile WebKit).
let pendingNavTap=null;
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||!matchMedia('(max-width:900px)').matches||
    !document.activeElement?.matches('#catalog input:is([type=search],[type=text],:not([type])),.ime-box textarea')||
    !e.target.closest('#catalog'))return;
 pendingNavTap=e.pointerId;
 document.body.classList.add('finishing-input')
},true);
function releaseNav(e){
 if(pendingNavTap===null||e.pointerId!=null&&pendingNavTap!==e.pointerId)return;
 pendingNavTap=null;
 requestAnimationFrame(()=>{if(pendingNavTap===null)document.body.classList.remove('finishing-input')})
}
for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,releaseNav,type!=='blur');
