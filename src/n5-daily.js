// Additive v2 keys. Legacy course, lesson and alphabet records remain readable.
const lab=/*__LAB__*/;
const prefsKey='kana-n5-settings-v2', dailyKey='kana-n5-daily-v2';
const localProblem=()=>{$('warn').textContent='Часть данных не удалось прочитать. Проверьте резервную копию. Остальные записи доступны.'};
const pendingWrites=new Map();
function localValue(k,fallback){
 if(pendingWrites.has(k))return JSON.parse(pendingWrites.get(k));
 try{return JSON.parse(localStorage.getItem(k))??fallback}catch{localProblem();return fallback}
}
function persist(k,v){
 const json=JSON.stringify(v);
 try{localStorage.setItem(k,json);pendingWrites.delete(k);return true}
 catch{pendingWrites.set(k,json);$('warn').textContent='Нет места для сохранения. Последние изменения пока в памяти. Скачайте копию JSON до закрытия страницы.';return false}
}
const prefs={...localValue(prefsKey,{})}, daily={...localValue(dailyKey,{})};
function setPref(k,v){prefs[k]=v;persist(prefsKey,prefs)}
function saveDaily(){persist(dailyKey,daily)}
const topicsById=n=>n5Topics[n-1]?.title||'Практика';
const dailyStates=['Не изучено','Изучается','Пройдено','Требует закрепления','Освоено','Пора повторить'];
const sessions=[5,15,30,60];
const intervals=[1,3,7,14,30,60];
const challenging=a=>a.h.slice(-5).filter(([,ok,help])=>!ok||help).length>=2;
function schedule(id,n,ok,help=false){
 const now=Date.now(),a=daily[id]??={n,h:[],step:0};
 if(ok===null){a.due??=now;saveDaily();return}
 const good=ok&&!help;
 a.h.push([now,Boolean(ok),Boolean(help)]);
 if(a.h.length>40)a.h.shift();
 a.fail=good?0:(a.fail||0)+1;
 // An early unassisted rehearsal still belongs to the current interval.
 if(good&&a.step>0&&a.due>now){saveDaily();return}
 a.step=good?Math.min(intervals.length,a.step+1):0;
 const days=good?intervals[a.step-1]:0;
 a.due=now+(good?(days>3&&challenging(a)?Math.round(days*.7):days)*day:a.fail>=2?day:0);
 if(/^write:1:[0-4]$/.test(id)){state.due[id.slice(-1)]=a.due;save()}
 if(a.fail===2&&n>0&&!id.startsWith('transfer:')){
   // The separate transfer question cannot promote a lesson before the next day.
   const other='transfer:'+n;
   if(!daily[other])daily[other]={n,h:[],step:0,due:now+day};
 }
 saveDaily()
}
function recordLesson(n,i,ok){
 schedule('lesson:'+n+':'+i,n>0?n:Math.abs(n),ok);
}
function lessonStatus(n){
 const a=courseState.lessons[n],bank=lessonQuestions(n),items=Object.values(daily).filter(x=>x.n===n);
 if(!a||a.index<bank.length)return a||items.length||courseState.written[n]?.length||prefs.last?.page===unitId(n)?1:courseState.done.includes(n)?2:0;
 if(pendingErrors(a,bank).length||items.some(x=>x.fail))return 3;
 const transfer=daily['transfer:'+n];
 const verified=transfer?.h.some(([t,ok,help])=>t>=(a.completed||Infinity)+day&&ok&&!help);
 if(items.some(x=>x.due<=Date.now()))return 5;
 const initial=a.answers.filter((v,i)=>v===bank[i][2]).length/bank.length;
 const later=bank.map((_,i)=>daily['lesson:'+n+':'+i]).filter(x=>x?.h.some(([t])=>t>=(a.completed||Infinity)+day));
 return verified&&(initial>=.8||later.length>=Math.ceil(.8*bank.length)&&later.every(x=>x.step))?4:2;
}
function migrateDaily(){
 if(prefs.version===2)return;
 for(const [k,a] of Object.entries(courseState.lessons)){
   const n=Number(k),bank=practiceBank(n),miss=pendingErrors(a,bank);
   a.answers.forEach((v,i)=>{const id='lesson:'+n+':'+i;if(!daily[id])daily[id]={n:Math.abs(n),step:0,fail:+miss.includes(i),h:[],due:Date.now()}});
   if(n>0&&a.index===bank.length&&!a.completed){a.completed=Date.now();saveLessonProgress(n,a);schedule('transfer:'+n,n,null);daily['transfer:'+n].due=Date.now()+day}
 }
 for(const task of n5SyntaxTasks)if(readSyntaxAttempt(task.id)?.correct===false)schedule('syntax:'+task.id,task.unit,false);
 for(const [i,due] of Object.entries(state.due))if(signs[i])daily['write:1:'+i]??={n:1,h:[],step:0,due};
 saveMigration();setPref('version',2)
}
function saveMigration(){return persist(dailyKey,daily)}
const reviewLabels={word:'Слова',write:'Письмо',grammar:'Грамматика',lesson:'Урок',syntax:'Практикум',transfer:'Новый пример',bridge:'Конструкция',stories:'Чтение',dictation:'Диктант',scene:'Диалоги'};
const dueItems=()=>Object.entries(daily).filter(([,a])=>a.due<=Date.now()).sort(([,a],[,b])=>Number(!!b.fail)-Number(!!a.fail)||a.due-b.due);
function lessonStats(n){
 const a=courseState.lessons[n];if(!a)return '';
 const bank=lessonQuestions(n);
 return ' · '+a.answers.filter((v,i)=>v===bank[i][2]).length+'/'+bank.length+' с первой попытки'+(a.retries?.length?' · ошибок осталось '+pendingErrors(a,bank).length:'');
}
function progressOverview(){
 const rows=n5Topics.map((topic,i)=>[unitId(i+1),(i+1)+'. '+topic.title+' · '+dailyStates[lessonStatus(i+1)]+lessonStats(i+1)]);
 return '<details data-n5-own><summary>Освоение по темам</summary><p>Ориентир — 80% с первой попытки или повторная проверка не менее 80% заданий. Нужен также новый пример без подсказки спустя сутки. Ошибки и наступившие повторы учитываются отдельно.</p>'+menu(rows)+'</details>'
}
function nextLesson(){
 return n5Topics.findIndex((t,i)=>!courseState.done.includes(i+1))+1
}
function reviewSeconds(){
 const times=prefs.reviewTimes||[];
 if(times.length<5)return 60;
 // Include time to read feedback. Keep the existing maximum of one card per minute.
 return Math.max(60,[...times].sort((a,b)=>a-b)[Math.floor(times.length/2)]+10)
}
function reviewLimit(mins,total){
 return Math.min(total,Math.max(1,Math.floor(mins*60/reviewSeconds())))
}
function today(){
 const mins=sessions.includes(prefs.minutes)?prefs.minutes:15;
 const due=dueItems(),mistakes=Object.values(daily).filter(x=>x.fail).length,weak=[...new Set(Object.values(daily).filter(x=>x.fail&&x.n).map(x=>x.n))];
 const next=nextLesson(),current=prefs.last?.page||unitId(next||1);
 const first=!prefs.last&&!courseState.done.length&&!Object.keys(daily).length;
 const lastUnit=Number(current.split('topic-')[1]);
 const done=courseState.lessons[lastUnit];
 const lastRound=done?.retries?.at(-1)||done;
 const finished=lastRound&&lastRound.index===(lastRound.indices||lessonQuestions(lastUnit)).length;
 const following=due.length?'n5-queue':next?unitId(next):'n5-lab';
 const target=courseState.exam&&!courseState.exam.finished?'n5-final':first?unitId(1):finished?following:current;
 const action=first?'Начать с нуля — N5':'Продолжить обучение';
 const repeat=reviewLimit(mins,due.length);
 const reviewMinutes=repeat<due.length?mins:Math.min(mins,Math.ceil(repeat*reviewSeconds()/60));
 const learn=mins-reviewMinutes;
 const ready=n5Topics.filter((_,i)=>lessonStatus(i+1)===4).length;
 const soon=Math.min(...Object.values(daily).map(x=>x.due).filter(d=>d>Date.now()));
 const number=Number(current.split('topic-')[1]),check=Number(current.split('review-')[1]),a=courseState.lessons[number||-check],r=a?.retries?.at(-1)||a;
 const point=finished?(target==='n5-queue'?'Повторение · '+repeat+' из '+due.length:next?'Тема '+next+' · '+topicsById(next):routeName(target)):(number?'Тема '+number+' · '+topicsById(number):routeName(current))+(r?' · '+(r.index===(r.indices||practiceBank(number||-check)).length?'результат':'задание '+(r.index+1)):'');
 const plan= '<h3>План на '+mins+' минут</h3><ol class="plan">'+(repeat?'<li><a href="#n5-queue">Вспомнить без подсказок · '+reviewMinutes+' мин</a> ('+due.length+' на сегодня)</li>':'')+
 (learn?'<li><a href="#'+(next?unitId(next):'n5-lab')+'">'+(next?(number&&number!==next&&!finished?'По порядку курса':'Разобрать пример')+' · '+n5Text(topicsById(next)):'Проверить понимание диалога')+' · '+Math.ceil(learn*.55)+' мин</a></li>'+(learn>1?'<li><a '+(learn<=15&&next?'data-plan-practice ':'')+'href="#'+(learn>15?'n5-lab':next?unitId(next):'n5-practice')+'">'+(learn>15?'Ответить за собеседника':'Повторить вслух и проверить себя')+' · '+Math.floor(learn*.45)+' мин</a></li>':''):'<li>Сегодня без нового материала. Начни с самых трудных карточек.</li>')+
 '</ol><p class="note">'+(due.length?'Начни с повторения.':isFinite(soon)?'Ближайшее повторение — '+new Date(soon).toLocaleString('ru-RU'):'Прочитай пример, послушай, закрой текст и повтори.')+'</p>';
 const recall={attempts:0,correct:0,hard:0,dueLeft:due.length-repeat};
 for(const a of Object.values(daily)){
  if(challenging(a))recall.hard++;
  for(const [,ok,help] of a.h){recall.attempts++;if(ok&&!help)recall.correct++}
 }
 return homeScreen({recall,target,point,action,finished,current,lastUnit,mins,plan,ready,weak,mistakes,due})
}
const n5Pages={
 'n5-interactive':'Интерактивы','n5-life':'Японский в жизни',
 'n5-writing':'Тетрадь',
 'n5-settings':'Настройки',
 'n5-practice':'Практика','n5-queue':'Повторение','n5-errors':'Ошибки','n5-lab':'Разговоры и чтение',
 'n5-guide':'Справочник','n5-backup':'Прогресс и копия','n5-history':'История экзаменов','n5-bridge':'Практика конструкций'
};
function routeName(page){
 return n5Pages[page]||({'n5-lexicon':'Словарь','n5-final':'Экзамен','lesson1':'Первые гласные'})[page]||
 (page.startsWith('n5-review-')?'Контрольная · '+page.slice(10):page.startsWith('n5-syntax')?'Грамматический практикум':'Курс N5');
}
function practiceHub(){
 const group=(title,rows)=>'<h2>'+title+'</h2><div class="practice-list">'+rows.map(uiLink).join('')+'</div>';
 return `<div class="ix-launch">
   <a href="#n5-interactive">${icon('target')}<span>Интерактивы</span>${icon('arrow')}</a>
   <a href="#n5-life">${icon('talk')}<span>Японский в жизни</span>${icon('arrow')}</a>
 </div>`+group('Тренажёры',[
  ['n5-syntax','Предложения и диктанты','practice'],['n5-writing','Тетрадь · слова и кандзи','pen'],
  ['n5-lab','Диалоги, аудирование и чтение','sound'],['n5-bridge','От звуков к конструкциям','grammar'],
  ['lesson1','Первые гласные · письмо','あ']
 ])+group('Закрепление',[
  ['n5-errors','Работа над ошибками','target'],['n5-queue','Коллекция и повторение · '+dueItems().length,'repeat']
 ])+group('Проверка знаний',[
  ['n5-final','Пробные экзамены','exam'],['n5-history','Результаты экзаменов','progress'],
  ...checkpoints.map(n=>['n5-review-'+n,'Контрольная · темы '+(n-5)+'–'+n,'book'])
 ])
}
let resumeNow=false,planPractice=false;
function rememberPoint(){
 if(!prefs.last||prefs.last.page!==lastPage||location.hash!=='#'+lastPage)return;
 const root=$('catalog');
 setPref('last',{page:lastPage,pane:$('unit-study')?.dataset.pane,full:!!$('unit-study')&&!$('unit-study').classList.contains('brief'),y:scrollY,open:[...root.querySelectorAll('details')].flatMap((d,i)=>d.open?[i]:[]),writing:root.querySelector('#unit-writing select')?.selectedIndex})
}
document.addEventListener('click',ev=>{
 if(ev.target.closest('[data-continue]'))resumeNow=true;
 if(ev.target.closest('[data-plan-practice]'))planPractice=true;
 if(ev.target.closest('a[href]'))rememberPoint();
 const m=ev.target.closest('[data-minute]');
 if(m){setPref('minutes',Number(m.dataset.minute));route();document.querySelector('[data-minute="'+prefs.minutes+'"]').focus()}
},true);
let rememberTimer;
window.addEventListener('scroll',()=>{clearTimeout(rememberTimer);rememberTimer=setTimeout(rememberPoint,200)},{passive:true});
window.addEventListener('pagehide',rememberPoint);
function finishRoute(page,unit,checkpoint){
 let resumeY;
 const inExam=page==='n5-final'&&courseState.exam&&!courseState.exam.finished;
 frame(page,unit,inExam);
 if(unit||checkpoint||/^(n5-syntax(-\d+)?|n5-lab|n5-bridge|lesson1)$/.test(page)){
  const old=prefs.last,restore=resumeNow&&old?.page===page;
  if(!restore)setPref('last',{page});
  if(restore){
   if(old.open)document.querySelectorAll('#catalog details').forEach((el,i)=>el.open=old.open.includes(i));
   const sel=document.querySelector('#unit-writing select');
   if(sel&&old.writing>=0&&old.writing<sel.options.length){sel.selectedIndex=old.writing;sel.dispatchEvent(new Event('change'))}
   const r=courseState.lessons[unit||-checkpoint];
   if(r&&!old.y&&$('practice')){$('practice').scrollIntoView();focusHeading($('practice'))}
   else resumeY=old.y||0
  }
 }
 if(planPractice&&unit&&$('practice')){$('practice').scrollIntoView();focusHeading($('practice'))}
 planPractice=resumeNow=false;
 return resumeY
}
function el(parent,tag,text='',cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e
}
function jump(host,page,label){
 const a=el(host,'a',label);a.href='#'+page;return a
}
function act(host,label,fn,cls=''){const b=button(label,fn,cls);host.append(b);return b}
function choose(host,values,onchange,selected){
 const s=el(host,'select');values.forEach(([k,v])=>s.add(new Option(v,k)));
 if(selected!=null&&values.some(([x])=>String(x)===String(selected)))s.value=selected;
 s.onchange=()=>onchange(s.value);return s
}
function exampleLine(host,row,key,headword){
 const line=el(host,'div','','lab-example spoken-example');line.dataset.n5Own='';
 const jp=el(line,'p',row[0],'jp-example');jp.lang='ja';
 annotateLine(jp,row[1],row[2],null,null,headword);
 if(/\p{Script=Han}/u.test(row[0])&&row[0].replaceAll(' ','')!==n5KanaText(row[1]).replaceAll(' ',''))el(line,'div',n5KanaText(row[1]),'context-kana').lang='ja';
 line.insertAdjacentHTML('beforeend',hepburnLine(row[1])+transcriptionLine(row[1],true)+studyPlay(key,row[0]));
 el(line,'p',row[2],'meaning');
 const words=wordsIn(row[0],row[1]).filter(([w])=>![...jp.querySelectorAll('.reader-token')].some(s=>s.textContent===w));
 if(words.length){
  const d=el(line,'details');el(d,'summary','Слова в контексте');
  words.forEach(entry=>{
   const [w,k,m]=entry;
   const b=act(d,w,()=>speak(n5Support.words[lexiconKey(entry)],b),'inline-word');
   if(/\p{Script=Han}/u.test(w)&&w!==k)el(b,'span',' · '+k,'context-kana').lang='ja';
   el(b,'span',' — '+m,'meaning')
  })
 }
}
function optionsIn(host,choices,correct,done){
 const group=el(host,'div','','row option-set');
 const order=optionOrder(choices);
 for(const i of order)act(group,choices[i],()=>{
  for(const b of group.children)b.disabled=true;
  group.children[order.indexOf(correct)]?.classList.add('right-choice');
  if(i!==correct)group.children[order.indexOf(i)].classList.add('wrong-choice');
  done(i===correct,i)
 })
}
function replyBox(host,answers,done){
 const form=el(host,'form','','row reply-form'),input=el(form,'input');input.lang='ja';input.required=true;
 input.placeholder='Ответ по-японски';input.setAttribute('aria-label',input.placeholder);input.autocomplete='off';
 const b=el(form,'button','Проверить','primary');
 let composing=false;
 input.oncompositionstart=()=>{composing=true;b.disabled=true};
 input.oncompositionend=()=>{composing=false;b.disabled=false};
 input.onkeydown=e=>{if(e.key==='Enter'&&(e.isComposing||e.keyCode===229||composing))e.preventDefault()};
 form.onsubmit=event=>{event.preventDefault();if(composing||!input.value.trim()||b.disabled)return;
  b.disabled=input.disabled=true;done(answers.some(s=>syntaxNormalize(s)===syntaxNormalize(input.value)))}
}
// The second question uses the other spoken example from the lesson's first rule.
const listeningChecks=[
 ['Какое слово вы слышите?','あお','あい','いえ'],
 ['Как записать услышанное слово?','かさ','かし','かそ'],
 ['Как записать услышанное слово?','ほん','ほむ','ほの'],
 ['Как записать услышанное слово?','きょう','きよう','きょ'],
 ['Кем работает Танака?','Учителем','Врачом','Продавцом'],
 ['Как записать название транспорта?','タクシー','タクシ','タクス'],
 ['Который час?','09:05','09:50','21:05'],
 ['Что продают в магазине?','Хлеб','Обувь','Книги'],
 ['Где стоит стул?','На кухне','В комнате','В саду'],
 ['Что сказано про хлеб?','Утром не едят','Едят утром','Утром покупают'],
 ['С кем идут на станцию?','С мамой','С отцом','С другом'],
 ['Когда библиотека закрыта?','В воскресенье','В субботу','В пятницу'],
 ['Что сказано о фильме?','Не смотрели','Будут смотреть','Уже посмотрели'],
 ['Что сказано о цене в отеле?','Недорого','Дорого','Бесплатно'],
 ['Что хочет получить говорящий?','Новый фотоаппарат','Новая машина','Новая книга'],
 ['О чём просят?','Прочитать книгу','Купить книгу','Написать имя'],
 ['Что делают перед сном?','Домашнее задание','Завтракают','Идут в школу'],
 ['Что разрешили?','Открыть окно','Закрыть дверь','Войти'],
 ['Как отреагировали на предложение?','Согласились','Отказались','Переспросили'],
 ['Что решили насчёт книги?','Не покупать','Уже купили','Прочитать'],
 ['Почему остаются дома?','Идёт дождь','Холодно','Выпал снег'],
 ['Какая дорога длиннее?','Эта','Та','Одинаковые'],
 ['Где просят подождать?','У северного выхода','У южного выхода','В поезде'],
 ['Как просят говорить?','Медленно','Громко','Тихо']
];
function describeCard(id){
 const [type,x,y]=id.split(':'),n=Number(x),i=Number(y);
 if(type==='word'){
  const row=courseLexicon[n],audio=n5Support.words[lexiconKey(row)];
  return {prompt:'Назови по-японски · '+row[2],answer:row[0]+(normalizeKana(row[0])===normalizeKana(row[1])?'':' · '+row[1]),reason:row[2],audio,example:contextFor(row)}
 }
 if(type==='write'){
  const w=writingTasks(n)[i];return {prompt:'Напиши по памяти · '+w.hint,answer:w.text,reason:'Сверь написание и порядок черт в уроке.',audio:studyEntry(w.text)?.[1]}
 }
 if(type==='lesson'){
  const [prompt,choices,c,reason,sound,audio]=practiceBank(n)[i];
  return {prompt,choices,c,answer:choices[c],reason,audio,sound}
 }
 if(type==='grammar'){
  const a=n5Content.grammar[n][i],q=a.quiz;
  return {prompt:q.prompt,answer:q.kind==='order'?q.choices.join(''):q.choices[0],choices:q.kind==='order'?null:q.choices,c:0,reason:q.reason,sound:q.sound,rule:a.use,example:[a.examples[1],a.examples[1][4]]}
 }
 if(type==='syntax'){
  const t=n5SyntaxTasks.find(t=>t.id===x);
  return {prompt:t.mode==='slots'?'Переведи · '+t.translation:t.prompt,answer:t.mode?t.text:t.answer,reason:t.reason,choices:t.mode?null:t.choices,c:t.choices?.indexOf(t.answer),audio:studyEntry(t.text)?.[1]}
 }
 if(type==='dictation'){
  const row=lab.scenes[n].lines[i*2+1];
  return {prompt:'Запиши на слух и сверь с образцом.',sound:'line-'+n+'-'+(i*2+1),answer:row[0],reason:row[2],example:[row,'line-'+n+'-'+(i*2+1)]}
 }
 if(type==='scene'){
  const sc=lab.scenes[n];return {prompt:'Ответь вслух · '+sc.lines[i*2+1][2],sound:'line-'+n+'-'+(i*2),answer:sc.lines[i*2+1][0],reason:sc.rule,audio:'line-'+n+'-'+(i*2+1)}
 }
 if(type==='transfer' && daily[id]?.step%2===1){
  const [prompt,...choices]=listeningChecks[n-1],row=n5Content.grammar[n][0].examples[1];
  return {prompt:'На слух · '+prompt,choices,c:0,answer:choices[0],sound:row[4],reason:row[3],example:[row,row[4]]}
 }
 const transfer=type==='transfer',story=type==='stories',ix=transfer?n-1:n,row=lab[type][ix];
 return {prompt:transfer?row[2]:story?row[0]+' '+row[5]:row[0].replace(row[6],'（　）')+' '+row[2],choices:row.slice(transfer?3:6,transfer?6:9),c:0,answer:row[transfer?3:6],reason:row[story?9:transfer?6:5],example:[transfer?[row[0],row[1],row[6]]:row,type+'-'+ix]}
}
let requestedWordList='';
function reviewReading(host,id,card,record){
 const row=courseLexicon[+id.split(':')[1]];
 const [w,k]=row;
 const streak=record.h.slice(-3).reverse().findIndex(([,ok,help])=>!ok||help);
 const wins=streak<0?Math.min(record.h.length,3):streak;
 const level=prefs.readingHelp==='full'?0:prefs.readingHelp==='manual'?3:wins;
 const answer=el(host,'div','','review-reveal');
 el(answer,'strong',w).lang='ja';
 const kana=w!==n5KanaText(k)&&displayPrefs.furigana!==false;
 function clues(all){
  if(kana)el(answer,'span',n5KanaText(k),'kana-reading').lang='ja';
  if(all)answer.insertAdjacentHTML('beforeend',hepburnLine(k)+transcriptionLine(k))
 }
 if(level<2)clues(level===0);
 if(level>0){
  const help=act(answer,level===1?'Транскрипция':'Показать чтение',()=>{
   help.remove();answer.querySelector('.kana-reading')?.remove();clues(true)
  });
  const test=el(answer,'span');test.innerHTML=hepburnLine(k)+transcriptionLine(k);
  if(![...test.children].some(el=>getComputedStyle(el).display!=='none')&&(!kana||level===1))help.remove();
  test.remove()
 }
 if(card.audio)answer.insertAdjacentHTML('beforeend',studyPlay(card.audio,card.answer))
}
function reviewQueue(panel,errors){
 let filter=errors?'errors':'due',index=0,items=[];
 const mins=prefs.minutes||15;
 const controls=el(panel,'div','','row'),where=el(panel,'section');
 const lists=personalLists().map(name=>[':list:'+name,'Список · '+name]);
 if(!errors&&lists.some(([id])=>id===requestedWordList))filter=requestedWordList;
 requestedWordList='';
 const picker=choose(controls,[['due','На сегодня'],['errors','Ошибки'],['star','Избранное'],['all','Вся коллекция'],...lists],x=>{filter=x;reset()},filter);
 picker.setAttribute('aria-label','Показать карточки');
 function reset(){
  const all=Object.entries(daily);
  if(filter.startsWith(':list:')){
   items=visibleWords.flatMap(row=>{
    const id='word:'+courseLexicon.indexOf(row);
    return inList(id,filter)?[[id,daily[id]||{n:wordUnit(row),h:[],step:0}]]:[]
   })
  }else items=(filter==='due'?dueItems():all.filter(([,a])=>filter==='all'||(filter==='star'?a.star:a.fail))).slice(0,filter==='due'?reviewLimit(mins,all.filter(([,a])=>a.due<=Date.now()).length):Infinity);
  index=0;render()
 }
 function render(){
  stopSound();where.replaceChildren();
  if(!items[index]){
   el(where,'h2',items.length?'Сессия завершена':'В этой подборке нет карточек');
   if(filter==='due'&&dueItems().length)act(where,'Продолжить повторение',reset);
   else if(filter==='due'&&nextLesson())jump(el(where,'p'),unitId(nextLesson()),'Дальше · '+topicsById(nextLesson()));
   jump(where,'home','К плану на сегодня');return
  }
  const [id,a]=items[index],card=describeCard(id);
  if(filter.startsWith(':list:'))jump(where,'n5-lexicon','К словарю');
  const title=el(where,'h2',reviewLabels[id.split(':')[0]]+' · '+(index+1)+' из '+items.length);
  title.tabIndex=-1;title.focus({preventScroll:true});
  const gauge=el(where,'progress');gauge.max=items.length;gauge.value=index;gauge.setAttribute('aria-label','Повторено');
  el(where,'p',card.prompt,'review-prompt');
  if(card.sound)where.insertAdjacentHTML('beforeend',listenButton(card.sound,'Прослушать'));
  const box=el(where,'div');let assisted=false;
  const started=performance.now();
  function result(ok,selected){
   const seconds=Math.round((performance.now()-started)/1000);
   if(seconds>=2&&seconds<=180&&!document.hidden)setPref('reviewTimes',[...(prefs.reviewTimes||[]),seconds].slice(-15));
   schedule(id,a.n,ok,assisted);
   if(a!==daily[id])Object.assign(a,daily[id]);
   const [kind,x,y]=id.split(':');
   if(kind==='syntax')recordCourseValue('syntax:'+x,{correct:ok&&!assisted});
   if(kind==='lesson'&&!assisted){
    const attempt=courseState.lessons[x];
    if(attempt){
     (attempt.reviewed??={})[y]=selected;
     saveLessonProgress(+x,attempt)
    }
   }
   box.replaceChildren();
   el(box,'h3',(ok?'Верно · ':'Ответ · ')+card.answer,ok?'review-answer':'review-answer retry');
   el(box,'p',card.reason);
   if(card.audio)box.insertAdjacentHTML('beforeend',studyPlay(card.audio,card.answer));
   if(card.example)exampleLine(box,...card.example,kind==='word'?courseLexicon[+x]:null);
   if(a.fail>=2&&!a.n&&kind==='word'){
    el(box,'p','Закрой слово и назови его по смыслу. Сверь чтение вслух. Попробуй завтра без опоры.');
    jump(box,'n5-guide','Поиск в справочнике').onclick=()=>setPref('guide',courseLexicon[+x][0])
   }
   if(a.fail>=2&&a.n){
    const block=n5Content.grammar[a.n][0];
    el(box,'h3','Разбор · '+topicsById(a.n));
    if(card.rule)el(box,'p',card.rule);
    if(id.startsWith('transfer:'))exampleLine(box,block.examples[0],block.examples[0][4]);
    else exampleLine(box,...describeCard('transfer:'+a.n).example);
   }
   el(box,'p','Следующая проверка · '+new Date(a.due).toLocaleString('ru-RU'),'note');
   act(box,'Дальше',()=>{index++;render()},'primary').focus();
   if(a.n)jump(box,unitId(a.n),' К теме '+a.n);
   if(ok&&assisted)el(box,'p','Ответ с подсказкой. Проверь себя ещё раз без неё.','note');
  }
  if(id.startsWith('dictation:')){
   replyBox(box,[card.answer,n5KanaText(card.example[0][1])],result)
  }else if(card.choices?.length&&card.c>=0){
   optionsIn(box,card.choices,card.c,result);
   const buttonHint=act(box,'Нужна подсказка',()=>{
    assisted=true;
    const hint=el(box,'div','','hint-steps');hint.dataset.n5Own='';
    const listening=!!card.sound;
    const rule=id.startsWith('grammar:')?n5Content.grammar[a.n][+id.split(':')[2]]:null;
    el(hint,'p',listening?'Прослушай ещё раз. Обрати внимание на конец фразы.':rule?'Определи, какая часть схемы пропущена.':'Определи, что нужно выбрать — значение, чтение или форму.');
    buttonHint.textContent='Правило';
    buttonHint.onclick=()=>{
     const focus=practiceParticles.find(w=>card.prompt.includes(' '+w+' '));
     const principle=listening?'Сравни долготу гласных, паузы и окончания вариантов.':
      focus?caseReasons[focus]:a.n<=4?'Сравни звучание с написанием. Маленькие ゃ, ゅ и ょ читаются вместе с предыдущим знаком.':
      'Сначала найди сказуемое в конце. Затем определи, к каким словам относятся частицы.';
     el(hint,'p',rule?.formula||principle);
     buttonHint.textContent='Разобрать ответ';
     buttonHint.onclick=()=>{el(hint,'p',card.reason);buttonHint.remove()}
    }
   })
  }else act(box,'Сверить ответ',()=>{
   box.replaceChildren();
   if(id.startsWith('word:'))reviewReading(box,id,card,a);
   else{
    el(box,'p',card.answer,'jp-example');
    if(card.audio)box.insertAdjacentHTML('beforeend',studyPlay(card.audio,card.answer))
   }
   act(box,'Вспомнил',()=>result(true));act(box,'Нужно повторить',()=>result(false))
  });
  const star=act(where,a.star?'★ В избранном':'☆ В избранное',()=>{
   if(!daily[id])schedule(id,a.n,null);
   a.star=!daily[id].star;daily[id].star=a.star;saveDaily();
   if(filter==='star'&&!a.star){
    items.splice(index,1);index=Math.min(index,Math.max(0,items.length-1));render();
    if(!items.length)picker.focus();
   }else star.textContent=a.star?'★ В избранном':'☆ В избранное'
  });
  el(where,'p','Проверок · '+(a.h.length===40?'40+':a.h.length)+' · '+(a.fail?'закрепить':a.step?'интервал '+intervals[a.step-1]+' дн.':'новая'),'note');
 }
 reset()
}
function bridgePanel(panel,initial){
 const rows=lab.bridge;
 const ix=initial??prefs.bridge??0;
 const pick=choose(panel,rows.flatMap((r,i)=>i%2?[]:[[i,r[3]+' · '+r[4]]]),i=>display(Number(i)),ix);
 pick.setAttribute('aria-label','Конструкция');
 const place=el(panel,'div');
 function display(i){
  setPref('bridge',i);stopSound();place.replaceChildren();
  const a=rows[i],b=rows[i+1];
  el(place,'h2',a[4]);el(place,'p',a[5]);
  const lesson=el(place,'details');lesson.open=true;el(lesson,'summary','Образец');
  exampleLine(lesson,a,'bridge-'+i);
  act(lesson,'Скрыть и попробовать',()=>{lesson.open=false;place.querySelector('.row button')?.focus()});
  el(place,'h3','Выбери форму');
  el(place,'p',a[2]+' '+a[0].replace(a[6],'（　）'));
  optionsIn(place,a.slice(6),0,ok=>{
   schedule('bridge:'+i,+a[3],ok);
   el(place,'p',(ok?'Верно. ':'Правильно · '+a[6]+'. ')+a[5]);
   el(place,'h3','Теперь самостоятельно');
   el(place,'p',b[2]+' '+b[0].replace(b[6],'（　）'));
   const spelling=b[6],plain=studyEntry(spelling)?.[0];
   replyBox(place,[spelling,plain,bridgeReadings[spelling]].filter(Boolean),correct=>{
    schedule('bridge:'+(i+1),+a[3],correct);
    el(place,'p',(correct?'Верно. ':'Сверь форму. ')+b[5]);exampleLine(place,b,'bridge-'+(i+1));
    jump(place,unitId(+a[3]),'Вернуться к уроку');
   })
  })
 }
 display(+pick.value)
}
const bridgeReadings={'病院':'びょういん','寝る':'ねる','来ませんでした':'きませんでした','歌ったり':'うたったり','撮って':'とって','お母さん':'おかあさん','来ます':'きます','来て':'きて'};
function playLines(keys,control){
 if(playing?.control===control&&!playing.audio?.ended){stopSound();return}
 function next(i){
  if(!control.isConnected||i>=keys.length)return;
  speak(keys[i],control);
  const clip=playing?.audio;
  clip?.addEventListener('ended',()=>{if(playing?.audio===clip)next(i+1)},{once:true});
 }
 next(0)
}
function longerConversation(host,scene,index){
 const extra=lab.followup.flatMap((row,i)=>+row[3]===index?[[row,'followup-'+i]]:[]);
 if(!extra.length)return;
 const pairs=[...scene.lines.slice(0,2).map((row,i)=>[row,'line-'+index+'-'+i]),...extra];
 const section=el(host,'details');
 el(section,'summary','Длинный диалог · 6 реплик');
 const questions={
  2:['Что заказали к воде?','Только карри','Карри и салат','Только салат'],
  4:['Где проходит завтрак?','На первом этаже','На втором этаже','В номере'],
  6:['Сколько идти пешком?','Около пяти минут','Около десяти минут','Полчаса']
 };
 const [prompt,...options]=questions[index];
 el(section,'p',prompt);
 const play=act(section,'▶ Слушать целиком',()=>playLines(pairs.map(p=>p[1]),play));
 section.ontoggle=()=>{if(!section.open&&section.contains(playing?.control))stopSound()};
 optionsIn(section,options,0,ok=>{
  el(section,'p',ok?'Верно.':'Ответ · '+options[0]);
  for(const [i,[row,key]] of pairs.entries()){
   el(section,'strong',i%2?'Б':'А');
   exampleLine(section,row,key)
  }
 })
}
function labPanel(panel){
 const data=lab.scenes;
 const pick=choose(panel,[...data.map((s,i)=>[i,'Диалог · '+s.title+(lab.followup.some(row=>+row[3]===i)?' · 6 реплик':'')]),...lab.stories.map((r,i)=>[i+data.length,'Текст · '+r[4]])],()=>open(0),prefs.scene||0);
 pick.setAttribute('aria-label','Ситуация');
 const box=el(panel,'section');
 function open(part){
  stopSound();box.replaceChildren();const ix=+pick.value;setPref('scene',ix);setPref('part',part);
  if(ix>=data.length){
   const j=ix-data.length,row=lab.stories[j];
   el(box,'h2',row[4]);el(box,'p',row[0],'jp-example').lang='ja';
   box.insertAdjacentHTML('beforeend',listenButton('stories-'+j,'Прослушать текст'));
   el(box,'p',row[5]);optionsIn(box,row.slice(6,9),0,ok=>{
    schedule('stories:'+j,+row[3],ok);
    el(box,'p',(ok?'Верно. ':'Ответ · '+row[6]+'. ')+row[9]);exampleLine(box,row,'stories-'+j)
   });return
  }
  const sc=data[ix],start=part*2,lines=sc.lines.slice(start,start+2),base='line-'+ix+'-',id='scene:'+ix+':'+part;
  el(box,'h2',sc.title+' · '+(part+1)+' из 2');
  el(box,'p','Сначала послушай обе реплики без текста.');
  const play=act(box,'▶ Диалог',()=>playLines([base+start,base+(start+1)],play));
  box.insertAdjacentHTML('beforeend',listenButton(base+start,'А')+listenButton(base+(start+1),'Б'));
  el(box,'p',sc.question);
  optionsIn(box,sc.options,sc.options.indexOf(sc.answers[part]),ok=>{
    schedule(id,sc.unit,ok);el(box,'p',ok?'Верно.':'Сверь ответ с репликой Б.');
    el(box,'h3','Диктант · реплика Б');
    el(box,'p','Восстанови ответ полностью или выбери пропуск.');
    const area=el(box,'div');let blank=false;
    function ask(){
      area.replaceChildren();const answer=sc.answers[part],reading=n5KanaText(lines[1][1]);
      if(blank)el(area,'p',reading.replace(answer,'＿＿'));
      replyBox(area,blank?[answer]:[lines[1][0],reading],ok=>reveal(ok));
      act(area,blank?'Вся реплика':'Только пропуск',()=>{blank=!blank;ask()});
      act(area,'К разбору без диктанта',()=>reveal(null))
    }
    function reveal(ok){
      area.replaceChildren();
      if(ok!==null)schedule('dictation:'+ix+':'+part,sc.unit,ok);
      if(ok!==null)el(area,'p',ok?'Записано верно.':'Сравни с образцом ниже.');
      el(area,'h3','Повторяй сразу за диктором');
      for(const [j,line] of lines.entries())exampleLine(area,line,base+(start+j));
      el(area,'p',sc.rule);
      act(area,'Ответить за Б',()=>{
        stopSound();box.replaceChildren();el(box,'h2','Ваша реплика');
        el(box,'p','Послушай А и ответь вслух. '+lines[1][2]);
        box.insertAdjacentHTML('beforeend',listenButton(base+start,'Реплика А'));
        act(box,'Сравнить с образцом',ev=>{
          ev.target.disabled=true;exampleLine(box,lines[1],base+(start+1));
          el(box,'p','Передан смысл? Слышны долгие гласные и частицы? Оцени себя.');
          const ratings=el(box,'div','','row');
          for(const ok of [true,false])act(ratings,ok?'Ответил сам':'Повторить позже',()=>{
            schedule(id,sc.unit,ok);ratings.replaceChildren();
            act(ratings,part?'К следующей ситуации':'Изменить ситуацию',()=>{if(part)pick.selectedIndex=(ix+1)%data.length;open(1-part)},'primary')
          })
        })
      },'primary')
    }
    ask()
  })
  longerConversation(box,sc,ix)
 }
 open(resumeNow?prefs.part||0:0)
}
