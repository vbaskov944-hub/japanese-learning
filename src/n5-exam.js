const mockForms=/*__N5_FORMS__*/;
const mockRanges=[0,21,43,67], mockMinutes=[20,40,30];
const mockSections=['もじ・ごい','ぶんぽう・どっかい','ちょうかい'];
const mockTopics=['Чтение кандзи','Написание слов','Лексика в контексте','Близкие выражения',
 'Выбор формы','Порядок слов ★','Грамматика текста','Короткие тексты','Средние тексты','Поиск информации',
 'Понимание задачи','Ключевая информация','Выбор высказывания','Быстрый ответ'];
const mockDirections=[
 'せんの ことばは どう よみますか。','せんの ことばは どう かきますか。',
 '（　）に なにを いれますか。','この ぶんと だいたい おなじ いみの ぶんは どれですか。',
 '（　）に なにを いれますか。','★に はいる ことばは どれですか。',
 'ぶんを よんで、（　）に はいる ことばを えらんで ください。',
 'つぎの ぶんを よんで、しつもんに こたえて ください。',
 'つぎの ぶんを よんで、しつもんに こたえて ください。',
 'つぎの おしらせを みて、しつもんに こたえて ください。',
 'しつもんを きいて から、はなしを きいて ください。なにを しますか。',
 'しつもんを きいて、こたえを みて ください。それから はなしを きいて ください。',
 'えを みて、はなしを きいて ください。なんと いいますか。',
 'はじめに ことばを ききます。つぎに へんじを きいて ください。'];
function validMock(e){
 const form=mockForms[e.form];
 return e.order===2&&Number.isInteger(e.form)&&!!form&&typeof e.id==='string'&&
   Number.isInteger(e.section)&&e.section>=0&&e.section<3&&Number.isInteger(e.cursor)&&
   e.cursor>=mockRanges[e.section]&&e.cursor<mockRanges[e.section+1]&&
   typeof e.finished==='boolean'&&typeof e.heard==='boolean'&&
   [undefined,true,false].includes(e.strict)&&[undefined,true,false].includes(e.started)&&
   (!e.strict||!e.heard||e.finished||Number.isFinite(e.until))&&
   (e.deadline===null||Number.isFinite(e.deadline))&&Array.isArray(e.answers)&&
   e.answers.length===form.length&&e.answers.every((v,i)=>v===null||(Number.isInteger(v)&&v>=0&&v<form[i].options.length));
}
function mockAdvance(e){
 if(e.section===2)return {...e,deadline:null,finished:true};
 return {...e,deadline:null,section:e.section+1,cursor:mockRanges[e.section+1],heard:false};
}
function mockScores(e){
 const right=mockForms[e.form].map((q,i)=>e.answers[i]===q.answer);
 const counts=mockMinutes.map((_,s)=>right.slice(mockRanges[s],mockRanges[s+1]).filter(Boolean).length);
 const written=Math.round(120*(counts[0]+counts[1])/43),audio=Math.round(60*counts[2]/24);
 return {right,counts,written,audio,pass:written>=38&&audio>=19&&written+audio>=80};
}
function mockText(el,text,annotate=true){
 // Readings only in grammar and passages. Never annotate a tested spelling.
 const readings={入れない:'はいれない',来ます:'きます',来なかった:'こなかった',入らない:'はいらない',入りました:'はいりました',入って:'はいって',先週:'せんしゅう',年上:'としうえ',手紙:'てがみ',天気:'てんき',外国:'がいこく',先月:'せんげつ',来月:'らいげつ',山田:'やまだ',田中:'たなか',市:'し',海:'うみ',魚:'さかな',青:'あお',兄:'あに',夜:'よる',帰:'かえ',食:'た',書:'か',休:'やす',高:'たか',多:'おお',見:'み',母:'はは',父:'ちち',家:'いえ'};
 el.lang='ja';
 for(const [i,t] of text.split('_').entries()){
   if(i%2){const u=document.createElement('u');u.textContent=t;el.append(u);continue}
   if(!annotate){el.append(t);continue}
   for(const part of t.split(new RegExp('('+Object.keys(readings).join('|')+')','g'))){
     if(!readings[part]){el.append(part);continue}
     const ruby=document.createElement('ruby'),rt=document.createElement('rt');
     rt.textContent=readings[part];ruby.append(part,rt);el.append(ruby);
   }
 }
}
function mockView(panel,e){
 panel.dataset.n5Own='';
 panel.classList.add('n5-paper');
 function add(tag,text,parent=panel){
   const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
 }
 function button(label,fn,parent){
   const b=add('button',label,parent);b.onclick=fn;return b;
 }
 if(!e){
   if(damagedExam)add('p','Прежнюю попытку не удалось восстановить.');
   add('h2','Пробный экзамен N5');
   add('p','67 заданий · 90 минут');
   add('p','Лексика — 21 задание, 20 минут.\nГрамматика и чтение — 22 задания, 40 минут.\nАудирование — 24 задания, 30 минут.');
   add('p','Каждый раздел запускается отдельно. Время идёт и при закрытой вкладке. В письменных разделах можно менять ответы. Запись звучит один раз. Разбор откроется после сдачи.');
   add('p','Оценка приблизительная. Нужно набрать от 80 из 180, включая от 38 из 120 за письменную часть и от 19 из 60 за аудирование.').className='note';
   const opt=add('label',''),strict=add('input','',opt);strict.type='checkbox';
   opt.append(' Строгая тренировка аудирования');
   add('p','Обычный режим позволяет заново запустить прерванную реплику. В строгом режиме треки идут по очереди, после каждого 12 секунд на ответ. Прерванный трек не повторяется. Лимит раздела 30 минут. При 1× записи и учебные паузы займут около 11 минут без задержек загрузки. Темп отличается от очного экзамена.').className='note';
   jump(panel,'n5-history','История экзаменов');
   mockForms.forEach((form,i)=>button('Вариант '+(i+1),()=>changeExam(null,{order:2,id:newAttemptId(),strict:strict.checked,form:i,section:0,cursor:0,answers:form.map(()=>null),deadline:null,heard:false,finished:false})));
   return;
 }
 const form=mockForms[e.form],s=e.section,i=e.cursor,q=form[i],end=mockRanges[s+1];
 if(e.finished){
   const {right,counts,written,audio,pass}=mockScores(e);
   add('h2','Вариант '+(e.form+1)+' · ≈ '+(written+audio)+' / 180');
   add('p',pass?'Учебные пороги пройдены':'Учебные пороги не пройдены');
   add('p','Письменная часть — '+written+'/120 (от 38) · Аудирование — '+audio+'/60 (от 19) · Всего нужно 80.');
   add('p','Верных ответов по разделам — '+counts[0]+'/21, '+counts[1]+'/22, '+counts[2]+'/24.');
   add('p','Приблизительная оценка по доле верных ответов. JLPT использует шкалирование по сочетанию ответов. Официальный балл по этой тренировке вычислить нельзя.').className='note';
   mockPlan(panel,e);
   button('К выбору варианта',()=>{stopSound();changeExam(e,null)});
   form.forEach((item,j)=>{
     const entry=add('details',''),selected=e.answers[j];
     add('summary',(right[j]?'✓ ':selected===null?'Пропуск · ':'Ошибка · ')+(j+1)+' · '+mockTopics[item.kind],entry);
     if(item.passage)add('p',item.passage,entry).lang='ja';
     add('p',item.prompt.replaceAll('_',''),entry).lang='ja';
     if(item.sound)button('▶ Прослушать',ev=>speak(item.sound,ev.currentTarget),entry);
     if(item.solution)add('p',item.solution,entry).lang='ja';
     add('p','Ваш ответ — '+(item.options[selected]||'нет')+'\nВерно — '+(item.answer+1)+'. '+item.options[item.answer],entry);
     add('p',item.reason,entry);
   });
   return;
 }
 panel.lang='ja';
 add('h2','N5 · '+(e.form+1)+'　'+mockSections[s]);
 if(!e.deadline){
   add('p',mockMinutes[s]+'分　'+(end-mockRanges[s])+'もん');
   if(s===2)add('p','おとは いちどだけ ながれます。');
   button('はじめる',()=>{
     if(s===2&&e.strict)strictLaunch=e.id+'-'+i;
     changeExam(e,{...e,deadline:Date.now()+mockMinutes[s]*60000,started:s===2&&e.strict})
   });
   if(!s)button('もどる',()=>changeExam(e,null));
   return;
 }
 const remaining=e.answers.slice(mockRanges[s],end).filter(v=>v==null).length;
 add('small','のこり '+remaining+' もん').className='exam-count';
 const clock=add('div','');clock.className='mock-clock';clock.setAttribute('role','timer');
 function tick(){
   const left=Math.ceil((e.deadline-Date.now())/1000);
   if(left<=0){clearInterval(examInterval);stopSound();changeExam(e,mockAdvance(e));return false}
   clock.textContent=(i-mockRanges[s]+1)+' / '+(end-mockRanges[s])+'　'+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
   return true;
 }
 if(!tick())return;
 examInterval=setInterval(tick,500);
 add('p','もんだい '+(q.kind-[0,4,10][s]+1)+'　'+mockDirections[q.kind]+' いちばん いい ものを ひとつ えらんで ください。');
 if(q.passage)mockText(add('p',''),q.passage);
 if(s!==2)mockText(add('h3',''),q.prompt);
 if(q.scene)mockScene(panel,q);
 const strict=s===2&&e.strict;
 const startKey=e.id+'-'+i;
 if(strict&&e.started&&!e.heard&&strictLaunch!==startKey){
   add('p','おとが とまりました。もういちど きくことは できません。');
   changeExam(e,{...e,heard:true,interrupted:true,until:Date.now()+12000});return
 }
 let play,submit;
 if(s===2&&!e.heard){
   play=button('▶ きく',()=>{
     if(strict&&!e.started){strictLaunch=startKey;changeExam(e,{...e,started:true});return}
     stopSound();play.disabled=true;submit.disabled=true;play.textContent='♪';
     const audio=new Audio();
     playing={audio,control:play,reading:q.sound};
     const retry=()=>{
       if(playing?.audio!==audio)return;
       stopSound();play.disabled=false;submit.disabled=false;play.textContent='▶ もういちど';
     };
     audio.onerror=retry;
     audio.onended=()=>{
       if(playing?.audio!==audio)return;
       stopSound();changeExam(e,{...e,heard:true,until:strict?Date.now()+12000:null});
     };
     startClip(audio,audioPayload(q.sound),retry);
   });
 }
 const choices=add('div','');choices.className='menu';
 q.options.forEach((opt,j)=>{
   const b=button(String(j+1),()=>{
     const answers=e.answers.slice();answers[i]=j;
     changeExam(e,{...e,answers});
   },choices);
   if(q.kind<12)mockText(b,'　'+opt,q.kind!==1);
   b.disabled=s===2&&!e.heard;
   b.setAttribute('aria-pressed',String(e.answers[i]===j));
 });
 if(s!==2&&i>mockRanges[s])button('まえへ',()=>changeExam(e,{...e,cursor:i-1}));
 if(strict){
   submit=play;
   if(e.interrupted)add('p','おとが とまりました。こたえを えらんで ください。');
   if(play&&strictLaunch===startKey){strictLaunch='';play.click()}
   if(e.heard){
    const advance=()=>{
      if(i+1===end){changeExam(e,mockAdvance(e));return}
      strictLaunch=e.id+'-'+(i+1);
      changeExam(e,{...e,cursor:i+1,heard:false,started:true,interrupted:false,until:null})
    };
    const countdown=add('p','');
    function run(){
      const ms=e.until-Date.now();if(ms<=0){advance();return}
      countdown.textContent='あと '+Math.ceil(ms/1000)+' びょう';
      strictTimer=setTimeout(run,Math.min(ms,500))
    }
    run()
   }
   return
 }
 if(i+1<end)button('つぎへ',()=>changeExam(e,{...e,cursor:i+1,heard:false})).disabled=s===2&&!e.heard;
 function confirmSection(){
     stopSound();
     for(const b of panel.querySelectorAll('button'))b.disabled=true;
     const missing=e.answers.slice(mockRanges[s],end).filter(v=>v===null).length;
     add('p','こたえて いない もんだい　'+missing+'\nこの テストを おわりますか。');
     button('はい',()=>changeExam(e,mockAdvance(e))).focus();
     button('いいえ',examView);
 }
 submit=button(i+1===end?'おわる':'ここで おわる',confirmSection);
 if(i+1<end)submit.className='mock-submit';
}

let strictLaunch='',strictTimer;
function pastResults(){
 const list=localValue(historyKey,[]);
 return recordOK(historyKey,list)?list:[]
}
function keepResult(e){
 const list=pastResults();
 if(list.some(x=>x.id===e.id))return;
 persist(historyKey,[{...e,saved:Date.now()},...list].slice(0,60))
}
function mockScene(host,q){
 const cues={
  '🚪🏠':'あなた → ともだちの いえ','✏️🤲':'ともだち → あなた',
  '🌙🛏️':'あなた → かぞく','🎂🎉':'ともだちの たんじょうび','🧍➡️🚉':'あなた → えき',
  '👂❓':'せんせい → あなた','🏠🚶':'あなた → じぶんの いえ',
  '🎬👥':'あなた と ともだち','🛍️💴':'あなた → みせの ひと','📖↩️':'あなた → せんせい',
  '🍚🥢':'ごはんの まえ','🏫⏰':'あなた → きょうしつ','📷❓':'あなた → せんせい',
  '📦🤲':'ともだちの にもつ','🌅🏫':'あなた → せんせい'
 };
 const card=el(host,'div',q.scene.replace('✏️','🖊️'));
 card.className='mock-scene';card.lang='ja';
 if(cues[q.scene])el(card,'div',cues[q.scene]).style.fontSize='1rem'
}
function mockPlan(host,e){
 const {right,written,audio}=mockScores(e),form=mockForms[e.form];
 const advice=[
  'Прочитайте слово вслух и сверьте долготу звуков.',
  'Запишите слово по чтению, затем сравните знаки.',
  'Подставьте слово и проверьте сочетание с глаголом.',
  'Сравните смысл фраз, включая отрицание.',
  'Определите время и проверьте частицу перед формой.',
  'Соберите всю фразу от сказуемого и найдите ★.',
  'Прочитайте соседние предложения и найдите связь.',
  'Уточните, кто пишет, кому и зачем.',
  'Отметьте последовательность событий.',
  'Сверьте день, время и исключения.',
  'Прослушайте до конца и назовите первое действие.',
  'Запишите нужную деталь и проверьте уточнения.',
  'Определите роль говорящего и произнесите свою реплику.',
  'Ответьте вслух до того, как услышите варианты.'
 ];
 const gaps=mockTopics.map((topic,k)=>{
  const ids=form.flatMap((q,i)=>q.kind===k?[i]:[]),miss=ids.filter(i=>!right[i]);
  return {topic,k,miss,n:ids.length,low:k<10?written<38:audio<19}
 }).filter(g=>g.miss.length).sort((a,b)=>b.low-a.low||b.miss.length/b.n-a.miss.length/a.n||b.miss.length-a.miss.length);
 if(!gaps.length){el(host,'p','Все ответы верны. Проверьте себя на другом варианте.');return}
 const box=el(host,'div');
 el(box,'h3','С чего начать повторение');
 const skips=e.answers.filter(a=>a===null).length;
 el(box,'p','Ошибок — '+(right.filter(v=>!v).length-skips)+' · пропусков — '+skips+'.'+(skips?' Пройдите пропуски без таймера.':''));
 for(const {topic,k,miss,n} of gaps.slice(0,3)){
  const row=el(box,'p');
  el(row,'strong',topic+' · верно '+(n-miss.length)+' из '+n);
  row.append(' — '+advice[k]+' № '+miss.map(i=>i+1).join(', ')+'. ');
  examJump(row,e,miss[0])
 }
}
function examDestination(e,j){
 if(e.order!==2)return [unitId(examQuestions(e)[j].unit),'Тема '+examQuestions(e)[j].unit];
 const item=mockForms[e.form][j];
 if(item.kind===9)return [unitId(12),'Тема 12 · '+topicsById(12)];
 if(item.kind>=10)return ['n5-lab','Практика аудирования'];
 const special={'1:27':0,'2:23':2,'2:27':4,'2:36':6}[e.form+':'+j];
 if(special!==undefined)return ['n5-bridge',lab.bridge[special][4],special];
 if(item.kind<=3)return ['n5-guide','Повторить лексику'];
 const grammar=[[9,10,14,16,18,15,13,22,10],[10,11,5,14,20,17,17,14,9],[11,7,21,19,14,13,20,19,14]];
 const n=item.kind===4?grammar[e.form][j-21]:[20,20,11,15,11,20,16,20,5,19,19,11][e.form*4+j-30]||[20,23,12][item.kind-6]||23;
 return [unitId(n),'Тема '+n+' · '+topicsById(n)]
}
function examJump(host,e,j){
 const [page,label,index]=examDestination(e,j);
 const a=jump(host,page,label);
 a.onclick=()=>{if(index!==undefined)setPref('bridge',index);if(page==='n5-guide'){
   const q=mockForms[e.form][j];
   setPref('guide',q.kind===2?q.options[q.answer]:q.prompt.match(/_([^_]+)_/)?.[1]||'')
  }};
}
function filterResults(panel,e){
 const entries=[...panel.querySelectorAll(':scope > details')];
 if(!entries.length)return;
 const questions=e.order===2?mockForms[e.form]:examQuestions(e);
 const toggle=button('Показать все ответы',()=>{only=!only;update()});
 let only=true;
 function update(){
   entries.forEach((entry,i)=>entry.hidden=only&&questions[i].answer===e.answers[i]);
   toggle.textContent=only?'Показать все ответы':'Только ошибки и пропуски'
 }
 entries[0].before(toggle);
 entries.forEach((entry,j)=>{if(e.order===2)examJump(entry,e,j)});
 only=questions.some((q,i)=>e.answers[i]!==q.answer);update();
 jump(panel,'n5-history','История и повторение')
}
function historyPanel(panel){
 const list=pastResults();
 if(!list.length)el(panel,'p','Завершённые попытки появятся после сдачи экзамена.');
 jump(panel,'n5-final','К экзамену');
 for(const e of list){
  const long=e.order===2,questions=long?mockForms[e.form]:examQuestions(e);
  const errors=questions.flatMap((q,i)=>q.answer!==e.answers[i]?[i]:[]);
  const score=long?mockScores(e):null,details=el(panel,'details');
  el(details,'summary',new Date(e.saved).toLocaleString('ru-RU')+' · '+(long?'Вариант '+(e.form+1)+' · ≈ '+(score.written+score.audio)+'/180':'Короткий · '+(32-errors.length)+'/32'));
  if(long)el(details,'p','Письменная часть '+score.written+'/120 · аудирование '+score.audio+'/60 · приблизительно');
  el(details,'p','Ошибки и пропуски · '+errors.length);
  const topics=new Set(errors.map(j=>long?mockTopics[questions[j].kind]:examSections[Math.floor(j/8)]));
  if(long)mockPlan(details,e);
  else if(topics.size)el(details,'p',[...topics].join(' · '));
  for(const j of errors){
    const q=questions[j],d=el(details,'details');
    el(d,'summary',(j+1)+'. '+(long?mockTopics[q.kind]:q.prompt));
    if(q.passage)el(d,'p',q.passage);
    el(d,'p',q.prompt.replaceAll('_',''));
    if(q.solution)el(d,'p',q.solution).lang='ja';
    if(q.sound)d.insertAdjacentHTML('beforeend',listenButton(q.sound,'Прослушать'));
    el(d,'p','Ваш ответ · '+(q.options[e.answers[j]]||'пропуск')+' · верно '+q.options[q.answer]);
    el(d,'p',q.reason);examJump(d,e,j)
  }
  if(errors.length)act(details,'Повторить ошибки',()=>{
   details.querySelector('section')?.remove();const area=el(details,'section');let pos=0;
   function show(){
    area.replaceChildren();if(pos===errors.length){el(area,'p','Повтор завершён.');return}
    const j=errors[pos],q=questions[j];el(area,'h3','Повтор · '+(pos+1)+' из '+errors.length).focus();
    if(q.passage)el(area,'p',q.passage);
    if(q.sound)area.insertAdjacentHTML('beforeend',listenButton(q.sound,'Прослушать'));
    if(!long||!q.sound)el(area,'p',q.prompt.replaceAll('_',''));
    if(q.scene)mockScene(area,q);
    optionsIn(area,q.kind>=12?['1','2','3']:q.options,q.answer,ok=>{
     el(area,'p',(ok?'Верно. ':'Ответ · '+q.options[q.answer]+'. ')+q.reason);
     examJump(area,e,j);act(area,'Дальше',()=>{pos++;show()}).focus()
    });
    area.scrollIntoView()
   }
   show()
  })
 }
}
