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
function compactLesson(enabled){
 const root=$('unit-study');if(!root)return;
 root.classList.toggle('one-stop',enabled);
 const toggle=$('view-all');
 if(toggle)toggle.hidden=!enabled
}
function lessonClose(){
 compactLesson(false);
 if(!studio)return;
 cleanup();active=false;
 const {host}=studio;studio=null;
 host.querySelector('.ls-body').replaceChildren();host.querySelector('button').setAttribute('aria-expanded','false')
}
function lessonOpen(n,j,auto=false){
 const host=$('stop-'+j),same=studio?.host===host;
 const guided=$('unit-study').classList.contains('one-stop');
 lessonClose();if(same&&!auto)return;
 if(guided)compactLesson(true);
 const [name,run,kind=11]=lessons[n].cards[j],key='step-'+n+'-'+j;
 studio={host,key,n,j};active=true;page=kind;sourceUnit=n;st={};
 host.querySelector('button').setAttribute('aria-expanded','true');
 host.lastChild.innerHTML='<div id="nx"><div id="nx-body"></div><details id="nx-help"><summary>Настройки задания</summary><div id="nx-settings"></div></details><div id="nx-end" hidden></div></div>';
 if(!auto){ix.done['place-'+n]=j;lessonMenu(n);save()}
 settings();run();coursePrep(n,j);
 if(j+1<lessons[n].cards.length){
 const next=act($('nx-end'),'Дальше · '+lessons[n].cards[j+1][0],()=>lessonOpen(n,j+1),'choice');
 next.dataset.lessonNext=''
 }else {
 act($('nx-end'),'В жизни',()=>{
   lessonClose();
   const box=document.querySelector('.field-practice');
   box.open=true;box.firstChild.focus({preventScroll:true});box.scrollIntoView({block:'start'})
 },'choice');
 act($('nx-end'),'К письму',()=>document.querySelector('[data-jump="unit-writing"]').click(),'choice')}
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
 const label=$('ls-next')||el(menu.parentNode,'div');
 label.hidden=retry<0&&pending===0&&last==null;label.id='ls-next';label.textContent='Шаг '+(target+1)+' · '+plan.cards[target][0];
 start.setAttribute('aria-describedby',label.id);
 start.onclick=()=>{compactLesson(true);launch(target);lessonTop()};
 menu.replaceChildren();
 if(ix.mode!==2&&ix.tips)el(menu,'p',lessonFocus[n-1],'ls-focus');
 plan.cards.forEach(([title],j)=>{
   const mark=done['retry-'+key(j)]?'↻':done[key(j)]?'✓':j+1;
   const option=act(menu,'',()=>launch(j));
   el(option,'span',mark,'ls-num');option.append(title);
   if(j===target)option.setAttribute('aria-current','step')
 });
}
function attachLessons(n){
 const plan=lessons[n],root=$('unit-study');if(!plan||!root)return;
 if(root.querySelector('.ls-stop')){refreshReadings();openSkill(n);return}
 const grammar=$('n5-grammar'),words=$('n5-words');
 const links=root.querySelector('.ix-unit');
 const extra=links;links.querySelector('strong').textContent='Отдельные тренажёры';
 const anchors=[root.querySelector('.quick-rule'),grammar,grammar?.nextElementSibling,words,words.nextElementSibling,extra];
 const bar=document.createElement('div');bar.className='ls-bar';bar.dataset.n5Own='';
 bar.innerHTML='<button id="ls-toggle" aria-controls="ls-list" aria-expanded="false">Интерактивы <span id="ls-count"></span></button><button id="ls-start"></button><div id="ls-list" hidden></div>';
 root.prepend(bar);
 const back=act(bar,'Весь материал',()=>{
   compactLesson(false);
   if(studio)studio.host.firstChild.focus({preventScroll:true});
   lessonTop()
 });
 back.id='view-all';back.hidden=true;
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
 courseBridge(Number(n),grammar);fieldPractice(Number(n),bar);openSkill(n);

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
 return stop(a.title,(/^(job-|work-|intro-1$)/.test(id)?'N5+ · Дополнительно · ':'')+a.group+' · '+a.steps.length+' шага',()=>startLife(id,ix.done['case-'+id]||0),10)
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
// Optional briefings in the existing lesson menu. Never inserted into an exam.
const lessonFocus=[
'Различайте гласные на слух. Сначала произнесите ответ, затем найдите знак. В う губы сближены и почти не вытягиваются вперёд.',
'Сравните し, ち и つ. В し воздух идёт непрерывно, а в начале ち и つ ненадолго останавливается. Повторите запись без подсказки.',
'В ふ воздух проходит между губами. В ら язык один раз касается нёба. Для ん оставьте целый такт, без добавочной гласной.',
'Один такт — одна мора. Сравните き・よ и きょ, し・ゆ и しゅ. В き・っ・て задержите согласный на один такт. В お・ば・あ・さ・ん продлите гласную. Сравните с お・ば・さ・ん. Так же различаются おじさん и おじいさん.',
'В 私は学生です тема 私 отвечает на вопрос «о ком речь?». Частица は читается wa. 学生 называет роль, です вежливо завершает фразу. В 犬がいます подлежащее 犬 отмечено が. Тема и подлежащее могут различаться.',
'Прочитайте этикетку до взгляда на картинку. Разбейте カメラ на три такта. В ケーキ черта продлевает предыдущий гласный ещё на такт.',
'Уточните, что считают. 二十三 — число 23. 二十三歳 — 23 года. Для времени суток важны 午前 и 午後. 四時 читается よじ.',
'Сначала определите цену за штуку, затем количество. В кассовом чеке отличайте сумму покупки от сдачи. Проверьте сумму обратным сложением.',
'Готовая просьба 置いてください означает «поставьте». Её форму разберём в уроке 16. Найдите место перед に, затем предмет перед が. В 机の下 сначала назван ориентир, затем положение относительно него. Для предметов выбирайте あります, для людей и животных — います.',
'В распорядке найдите время, затем действие в конце. Сравните 七時に и 毎朝. После слова «каждое утро» частица に обычно не нужна.',
'Запомните まっすぐ行ってください целиком — «идите прямо». Форму просьбы изучим в уроке 16. Разделяйте направление и транспорт. В 電車で駅へ行きます поезд отмечен で, цель — へ. Здесь へ читается e.',
'Отметьте начало и конец события. После времени начала ищите から, после времени окончания — まで. Сверьте день недели отдельно от даты.',
'Сравните окончания. 見ました подтверждает просмотр, 見ませんでした отрицает его. В обоих случаях речь о прошлом.',
'Отзыв и размер на бирке — разные сведения. Сравните 小さい и 大きい. В отрицании 小さい превращается в 小さくない.',
'Различайте предпочтение и желание. 好きです говорит о том, что нравится. В 食べたいです окончание たい выражает желание совершить действие.',
'Найдите действие перед ください. В 書いてください просят написать. В 読んでください просят прочитать. Окончание зависит от глагола.',
'При чтении инструкции разбейте её на действия. В 手を洗って、食べます действие перед запятой выполняется первым.',
'Сопоставьте てもいいですか и てはいけません. В первом случае спрашивают разрешения, во втором запрещают. Если форма заканчивается на で, получаются でもいいですか и ではいけません. Пример — 読んでもいいですか。',
'Приглашение на ませんか часто подразумевает совместное действие. Проверьте, соглашается собеседник, предлагает другой день или вежливо отказывается.',
'Сравните 行く и 行きます. Обе формы могут относиться к будущему. Для выбора времени ищите слова вроде 明日. В отрицании сравните 行かない и 行きません. В 行かないでください просят не идти. Перед существительным простая форма даёт описание, например 来る人 — человек, который придёт.',
'Сначала выделите причину перед から, затем решение. Не путайте с началом интервала в 九時から.',
'В AはBより安いです дешевле A. Слово перед より задаёт точку сравнения. Проверьте, что сравниваете цену, а не скорость.',
'В сообщении найдите последнее уточнение. Если за первым местом следует じゃなくて, собеседник исправляет его. Запишите итоговое место и время.',
'Собеседование · N5+. Отличайте опыт от планов. Услышав 前はどんな仕事をしていましたか, расскажите о прошлом. Если вопрос непонятен, попросите повторить его медленнее.'
];

function coursePrep(n,j){
 const phrase={
 '5-1':'В имени アンナ (あんな) используется катакана. Пока можно читать по хирагане.',
 '7-1':'Дни недели оканчиваются на 曜日 (ようび). С понедельника по воскресенье первые знаки идут так — 月, 火, 水, 木, 金, 土, 日. После дня недели に отмечает время действия. 来ます (きます) — «придёт».',
 '8-0':'ですが здесь соединяет две цены. После 今日は («сегодня») ищите цену по акции.',
 '9-2':'置いてください (おいてください) — «поставьте». Частица に отмечает место назначения.',
 '11-0':'行ってください (いってください) — «идите». Пока запомните просьбу целиком.',
 '8-2':'右 (みぎ) — справа →, 左 (ひだり) — слева ←. の связывает сторону с 箱 (はこ, коробка). に указывает куда, 入れてください — «положите».',
 '24-0':'N5+ · Если вопрос непонятен, попросите повторить или замедлиться. していました описывает прошлое занятие.'
 }[n+'-'+j];
 if(!phrase)return;
 const box=document.createElement('details');
 box.open=ix.mode!==2&&ix.tips;
 el(box,'summary',n===24?'Перед интервью · N5+':'Перед заданием');
 el(box,'p',phrase);
 if(n===24)for(const i of [0,1]){
  const hint=el(box,'details');
  el(hint,'summary',i?'Как попросить говорить медленнее?':'Как попросить повторить?');
  hint.insertAdjacentHTML('beforeend',lessonCue([24,i]))
 }
 $('nx-body').prepend(box)
}
const examBridges=[
 [9,'しか и отрицание','りんごだけあります — есть только яблоки. りんごしかありません — кроме яблок, ничего нет. Ставьте しか после предмета и обязательно отрицайте глагол. С あります так нельзя.',
 '水＿ありません。','Только вода. Вставьте частицу.','しか','本しか＿。','Только книги. Вставьте отрицание あります.','ありません'],
 [11,'どこにも','学校に行きます — пойду в школу. どこにも行きません — никуда не пойду. К どこ («куда») добавьте に и も, затем отрицание. С 行きます отрицание потеряется.',
 'どこに＿行きません。','Никуда не пойду. Вставьте одну частицу.','も','今日は＿行きません。','Сегодня никуда не пойду. Впишите どこ с двумя частицами, используя に.','どこにも'],
 [17,'前に и порядок действий','出かける前に、水を飲みます — перед выходом пью воду. Перед 前に (まえに) ставьте словарную форму (出かける, выходить), не 出かけます. Второе действие происходит раньше первого. С てから порядок обратный.',
 '寝る＿、本を読みます。','Перед сном читаю книгу. Вставьте «перед» с частицей.','前に|まえに','＿前に、手を洗います。','Мою руки перед едой. Вставьте словарную форму 食べます.','食べる|たべる'],
 [20,'たり…たりします','読んだり、書いたりします — среди прочего читаю и пишу. Форма на た или だ + り даёт примеры действий. В отличие от て, порядок не важен. Не забудьте финальное します, в прошлом — しました.',
 '見たり、聞い＿します。','Смотрю, слушаю и так далее. Допишите окончание второго примера.','たり','本を＿、音楽を聞いたりします。','В числе прочего читаю книги и слушаю музыку. Преобразуйте 読む по образцу второго действия.','読んだり|よんだり'],
 [23,'てもらいます','私は友達に写真を撮ってもらいます — друг фотографирует меня по моей просьбе. 私 — получатель помощи, 友達に — помощник. После формы て ставьте もらいます. С てあげます я сам помогаю.',
 '友達＿本を読んでもらいます。','Друг читает мне книгу. Укажите помощника одной частицей.','に','兄に手伝って＿。','Старший брат помогает мне. Завершите фразу вежливой формой もらう в настоящем времени.','もらいます']
];
function bridgeTask(host,line,task,answers,why){
 const box=el(host,'div');
 el(box,'p',task);
 el(box,'p',line,'jp-example').lang='ja';
 const result=document.createElement('p');result.role='status';
 const input=imeAnswer(box,v=>{
  const ok=answers.split('|').includes(v);
  result.textContent=ok?'Верно. '+line.replace('＿',v):'Сверьте форму и повторите. '+why;
  result.className=ok?'answer-ok':'answer-review';
  if(!ok){input.readOnly=false;box.querySelector('button').disabled=false}
 });
 input.setAttribute('aria-label',task);
 box.append(result)
}
function courseBridge(n,grammar){
 if(!grammar||n<2)return;
 const host=document.createElement('div');host.dataset.n5Own='';
 grammar.after(host);
 const recap=el(host,'details');
 el(recap,'summary','По памяти · урок '+(n-1));
 el(recap,'p','Скажите по-японски, затем откройте образец для сверки.','note');
 for(const card of n5Content.grammar[n-1]){
  const [ja,y,ru,note,key]=card.examples[card.examples.length-1];
  const d=el(recap,'details');
  el(d,'summary',ru);
  el(d,'p',ja,'jp-example').lang='ja';
  if(n5KanaText(y)!==ja)el(d,'p',n5KanaText(y),'note').lang='ja';
  d.insertAdjacentHTML('beforeend',hepburnLine(y)+transcriptionLine(y,true)+listenButton(key,'Прослушать пример'));
  el(d,'p',card.title+'. '+note)
 }
 for(const [unit,name,why,q,t,a,q2,t2,a2] of examBridges){
  if(n!==unit&&n!==24)continue;
  const panel=el(host,'details');
  el(panel,'summary',n===24?'Без вариантов · урок '+unit:'К экзамену · '+name);
  if(n===24)bridgeTask(panel,q2,t2,a2,why);
  else{el(panel,'p',why);bridgeTask(panel,q,t,a,why)}
 }
}
