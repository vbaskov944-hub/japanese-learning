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
   mockForms.forEach((form,i)=>button('Вариант '+(i+1),()=>changeExam(null,{order:2,id:newAttemptId(),form:i,section:0,cursor:0,answers:form.map(()=>null),deadline:null,heard:false,finished:false})));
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
   const topics=[...new Set(form.filter((_,j)=>!right[j]).map(item=>mockTopics[item.kind]))];
   add('p',topics.length?'Повторить — '+topics.join(', '):'Все ответы верны.');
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
   button('はじめる',()=>changeExam(e,{...e,deadline:Date.now()+mockMinutes[s]*60000}));
   if(!s)button('もどる',()=>changeExam(e,null));
   return;
 }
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
 if(q.scene)add('div',q.scene).className='mock-scene';
 if(s===2&&!e.heard){
   const play=button('▶ きく',()=>{
     stopSound();play.disabled=true;submit.disabled=true;play.textContent='♪';
     const audio=new Audio('data:audio/mpeg;base64,'+audioPayload(q.sound));
     playing={audio,control:play,reading:q.sound};
     const retry=()=>{
       if(playing?.audio!==audio)return;
       stopSound();play.disabled=false;submit.disabled=false;play.textContent='▶ もういちど';
     };
     audio.onerror=retry;
     audio.onended=()=>{
       if(playing?.audio!==audio)return;
       stopSound();changeExam(e,{...e,heard:true});
     };
     audio.play().catch(retry);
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
 if(i+1<end)button('つぎへ',()=>changeExam(e,{...e,cursor:i+1,heard:false})).disabled=s===2&&!e.heard;
 function confirmSection(){
     stopSound();
     for(const b of panel.querySelectorAll('button'))b.disabled=true;
     const missing=e.answers.slice(mockRanges[s],end).filter(v=>v===null).length;
     add('p','こたえて いない もんだい　'+missing+'\nこの テストを おわりますか。');
     button('はい',()=>changeExam(e,mockAdvance(e))).focus();
     button('いいえ',examView);
 }
 const submit=button(i+1===end?'おわる':'ここで おわる',confirmSection);
 if(i+1<end)submit.className='mock-submit';
}
