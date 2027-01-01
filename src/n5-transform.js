// Conjugation by inflection class, including the contracted て and た bases.
const nxVG=['Словарная','ます','ません','ました','ませんでした','て','ない','た'];
const nxVN=['Утверждение','Отрицание','Прошедшее','Отрицание в прошлом'];
const nxVBank=[
 ['食べる','たべる',2,'есть/ем/не ем/поел/не ел','パンを','хлеб'],
 ['見る','みる',2,'смотреть/смотрю/не смотрю/посмотрел/не смотрел','テレビを','телевизор'],
 ['飲む','のむ',1,'пить/пью/не пью/выпил/не пил','水を','воду'],
 ['読む','よむ',1,'читать/читаю/не читаю/прочитал/не читал','本を','книгу'],
 ['帰る','かえる',1,'возвращаться/возвращаюсь/не возвращаюсь/вернулся/не вернулся','家に','домой'],
 ['行く','いく',1,'идти/иду/не иду/ходил/не ходил','駅へ','на станцию'],
 ['買う','かう',1,'покупать/покупаю/не покупаю/купил/не покупал','本を','книгу'],
 ['待つ','まつ',1,'ждать/жду/не жду/подождал/не ждал','友達を','друга'],
 ['書く','かく',1,'писать/пишу/не пишу/написал/не писал','手紙を','письмо'],
 ['泳ぐ','およぐ',1,'плавать/плаваю/не плаваю/плавал/не плавал','海で','в море'],
 ['遊ぶ','あそぶ',1,'играть/играю/не играю/поиграл/не играл','公園で','в парке'],
 ['話す','はなす',1,'говорить/говорю/не говорю/говорил/не говорил','日本語で','по-японски'],
 ['する','する',3,'делать/делаю/не делаю/сделал/не делал','宿題を','домашнее задание'],
 ['来る','くる',3,'приходить/прихожу/не прихожу/пришёл/не пришёл','ここに','сюда'],
 ['高い','たかい',4,'высокий или дорогой/невысокий или недорогой/был высоким или дорогим/не был высоким или дорогим','この本は','Эта книга'],
 ['いい','いい',4,'хорошо/не очень хорошо/было хорошо/было нехорошо','天気は','Погода'],
 ['静か','しずか',5,'тихо/не тихо/было тихо/не было тихо','部屋は','В комнате'],
 ['きれい','きれい',5,'красиво/некрасиво/было красиво/было некрасиво','庭は','В саду'],
 ['学生','がくせい',6,'студент/не студент/был студентом/не был студентом','私は','Я'],
 ['先生','せんせい',6,'преподаватель/не преподаватель/был преподавателем/не был преподавателем','父は','Отец']
].map(([base,y,group,mean,prefix])=>{
 const l=base.slice(-1),v=group<=3,gloss=mean.split('/');
 const row='うくぐすつぬぶむる'.indexOf(l);
 const mi=group===1?'いきぎしちにびみり'[row]:group===3?'し':'',neg=group===1?'わかがさたなばまら'[row]:mi;
 const te=base==='行く'?'って':group===1?['って','いて','いで','して','って','んで','んで','んで','って'][row]:mi+'て';
 const ta=te.slice(0,-1)+(te.endsWith('で')?'だ':'た');
 const suffix=v?[l,mi+'ます',mi+'ません',mi+'ました',mi+'ませんでした',te,neg+'ない',ta]:group===4?['いです','くないです','かったです','くなかったです']:['です','ではありません','でした','ではありませんでした'];
 const root=group>4?base:group===3?'':base.slice(0,-1);
 const rows=suffix.map((part,i)=>{
  let pre=root,k=group>4?y:y.slice(0,-1),ru=gloss[i],ja=pre+part,kana=k+part;
  if(group===3){ja=base==='する'?(i===0?base:part):['来る','来ます','来ません','来ました','来ませんでした','来て','来ない','来た'][i];kana=base==='する'?ja:['くる','きます','きません','きました','きませんでした','きて','こない','きた'][i]}
  if(base==='いい'&&i){pre='';ja=kana='よ'+part}
  if(v){if(i===5)ru=gloss[0]+' · форма て';if(i===6)ru=gloss[2];if(i===7)ru=gloss[3]}
  kana=kana.replace('では','で[は]');
  return {ja,kana,ru,pre,part:ja.slice(pre.length)}
 });
 return {base,group,prefix,v,mi,neg,te,rows}
});


const nxVTypes=['I группа','II группа','Исключения','い-прилагательные','な-прилагательные','Существительные'];
function nxVRule(w,f){
 const {group:g,base,te,mi,neg}=w;
 if(g>=5)return (g===5?(base==='きれい'?'Хотя きれい заканчивается на い, это な-прилагательное. ':'Перед です не добавляем な. '):'Существительное не меняется. ')+['Связка です выражает утверждение.','Меняем связку на отрицательную ではありません.','Ставим связку в прошедшее время でした.','Отрицание в прошлом выражает ではありませんでした.'][f];
 if(g===4)return (base==='いい'?'У いい основа изменённых форм — よ. ':'')+['Сохраняем い и добавляем です.','Конечное い переходит в く, затем ставим ないです.','Заменяем い на かった перед です.','Образуем отрицание на くない, затем меняем последнее い на かった и добавляем です.'][f];
 if(g===3)return base==='来る'?'Исключение. У 来 меняется чтение. В словаре くる, в вежливой форме きます, в отрицании こない.':'Исключение. Вместо する перед окончаниями используем し.';
 if(!f)return base==='帰る'?'帰る относится к I группе, хотя перед る стоит звук э. Группу нужно запомнить.':'Начальная форма. Одного окончания る недостаточно, чтобы определить группу.';
 const why=g===2?'У II группы отбрасываем る и присоединяем нужное окончание.':f===5||f===7?(base==='行く'?'Особая пара 行って и 行った. Другие глаголы на く обычно дают いて и いた.':'У этой группы '+base.slice(-1)+' переходит в '+te+' для формы て и в '+w.rows[7].part+' для прошедшего времени.'):f===6?'Перед ない меняем '+base.slice(-1)+' на '+neg+'.':'Перед вежливым окончанием ставим '+mi+' вместо '+base.slice(-1)+'.';
 return why+' '+['','ます — вежливое утверждение.','ません выражает отрицание.','ました — прошлое действие.','ませんでした — отрицание в прошлом.','Форма て позволяет связать действия.','Это простое отрицание.','Это простое прошедшее время.'][f]
}
function nxVSelect(w){
 return `<label>Слово <select style="max-width:76%;min-height:44px;font:inherit" onchange="verbForms(+this.value)">${nxVTypes.map((name,i)=>`<optgroup label="${name}">${nxVBank.map((x,j)=>x.group===i+1?`<option value="${j}" ${w===x?'selected':''}>${x.base}</option>`:'').join('')}</optgroup>`).join('')}</select></label>`
}
function verbForms(i=0,f=nxVBank[i].v?1:0){
 stopSound();const w=nxVBank[i],r=w.rows[f];
 Object.assign(st,{vi:i,vf:f});
 render(nxVSelect(w)+
 `<div class="card center"><b class="tag">${nxVTypes[w.group-1]}</b><div class="large jp" style="margin:15px 0">${r.pre}<mark class="pop" style="display:inline-block;background:#ffdbb0;color:#66341e;border-radius:8px;padding:3px">${r.part}</mark></div><div class="mid">${playBtn(r.ja)}<span class="reading">${r.kana.replace(/[\[\]]/g,'')}</span></div>${labels(r.ru,romanizeN5(ixLines[r.ja][0]))}<span class="cy">${transcribeKana(ixLines[r.ja][0])}</span></div>`+
 `<div class="mid">${(w.v?nxVG:nxVN).map((tag,j)=>`<button class="${f===j?'active':''}" aria-pressed="${f===j}" onclick="verbForms(${i},${j});explore()">${tag}</button>`).join('')}</div>`+
 `<div class="pad">${nxVRule(w,f)}</div>`+
 `<div class="tiles">${['Выбрать часть','Ввести форму','Вся фраза','Найти ошибку'].map((m,j)=>`<button onclick="nxVQuiz(${i},${f},${j})">${m}</button>`).join('')}</div>`+primary('Вперемешку','nxVQuiz()'))
}
function nxVQuiz(i,f,m){
 stopSound();let mixed=i===undefined;
 if(mixed){i=Math.floor(Math.random()*nxVBank.length);f=Math.floor(Math.random()*nxVBank[i].rows.length);m=Math.floor(Math.random()*4)}
 const w=nxVBank[i],names=w.v?nxVG:nxVN;
 if(m===2&&w.v&&(f===0||f>4))f=1+Math.floor(Math.random()*4);
 Object.assign(st,{vi:i,vf:f,vm:m,vmix:mixed});
 const r=w.rows[f],stem=w.base==='いい'?'':r.pre,asked=m===2?w.prefix+w.rows[f===(w.v?1:0)?(w.v?3:2):(w.v?1:0)].ja+'。':w.base;
 const target=w.v?['простая начальная','вежливое утверждение','вежливое отрицание','вежливое прошедшее','вежливое отрицание в прошлом','соединительная форма て','простое отрицание ない','простое прошедшее た'][f]:names[f]+' · вежливая форма';
 let list=w.rows.map((v,j)=>({ans:j,label:v.ja.slice(stem.length)})).filter((v,j)=>w.rows[j].ja.startsWith(stem)&&j!==f);
 list.sort(()=>Math.random()-.5);list=list.slice(0,3);list.splice(Math.floor(Math.random()*(list.length+1)),0,{ans:f,label:r.ja.slice(stem.length)});
 const wrong=w.group===4?w.base+'でした':w.group>=5?w.base+'ですでした':w.base+'ます';
 const question=m===3?'Исправьте неверную форму':m===2?'Преобразуйте предложение':m===1?'Введите полную форму':'Восстановите пропуск';
 render(`<div class="pad center"><b>${question}</b><div class="large jp">${m===3?'<del>'+wrong+'</del>':asked}</div>${m===3?'Исходное слово · '+w.base+'<br>':''}${target}</div>`+
 (m===0?`<div class="center large jp">${stem}＿＿</div><div class="tiles">${list.map(v=>`<button class="jp" onclick="nxVAnswer(${v.ans})">${v.label}</button>`).join('')}</div>`:
 `<input class="field" id="nx-v-answer" lang="ja" autocomplete="off" aria-label="Ваш ответ" onkeydown="if(event.key==='Enter'&&!event.isComposing)nxVAnswer()"><p class="small">${m===2?'Сохраните начало фразы. Измените только сказуемое. ':''}Можно писать каной.</p>`+primary('Проверить','nxVAnswer()'))+
 feedback+primary('Другое задание','nxVAgain()')+'<button onclick="verbForms(st.vi,st.vf)">Показать правило</button>')
}
function nxVAgain(){
 if(st.vmix){nxVQuiz();return}
 const w=nxVBank[st.vi];nxVQuiz(st.vi,(st.vf+1)%w.rows.length,st.vm)
}
function nxVAnswer(ans){
 const {vi:i,vf:f,vm:m}=st,w=nxVBank[i],r=w.rows[f];
 const norm=s=>s.normalize('NFKC').replace(/[。．.\s\[\]]/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
 const pre=m===2?w.prefix:'',kanaPre=m===2?['ぱんを','てれびを','みずを','ほんを','いえに','えきへ','ほんを','ともだちを','てがみを','うみで','こうえんで','にほんごで','しゅくだいを','ここに','このほんは','てんきは','へやは','にわは','わたしは','ちちは'][i]:'';
 const variants=[r.ja,r.kana];
 if(w.group>=5&&f%2){
  for(const s of variants.slice())for(const first of ['では','じゃ'])for(const last of f===1?['ありません','ないです']:['ありませんでした','なかったです'])
    variants.push(norm(s).split('では')[0]+first+last)
 }
 if(w.group===4&&f%2){
  for(const s of variants.slice())variants.push(s.replace(f===1?'ないです':'なかったです',f===1?'ありません':'ありませんでした'))
 }
 if(w.base==='いい')for(const s of variants.slice())variants.push(s.replace(/^いい/,'よい'),s.replace(/^(よ|い)/,'良'))


 let ok=m===0?ans===f:[pre,kanaPre].some(p=>variants.some(v=>norm(p+v)===norm($('nx-v-answer').value)));
 msg(ok,ok?'Верно! Образец · '+pre+r.ja+(pre?'。':''):'Проверьте форму. '+nxVRule(w,f));
 if(ok)$('msg').insertAdjacentHTML('beforeend',playBtn(pre?pre+r.ja+'。':r.ja,pre?'Вся фраза':'Форма'))
}


// Practice with the same four polite forms and recordings as the main trainer.
function timeLens(host,word,reading){
 const w=nxVBank.find(a=>a.v&&a.base===word&&(!reading||a.rows[0].kana===reading));
 if(!w)return;
 const box=el(host,'details','','time-lens');box.dataset.n5Own='';
 el(box,'summary','Время и отрицание');
 const names=['Настоящее или будущее','Прошедшее','Утверждение','Отрицание'];
 const hint=['ます — обычное действие или план на будущее.','ません — действие отрицается.','ました — действие произошло.','ませんでした — действие не произошло.'];
 let tense=0,negative=0,prev=-1;
 const panel=el(box,'div');
 const index=()=>2*tense+negative;
 function compare(){
   panel.replaceChildren();
   const groups=[];
   for(let j=0;j<2;j++){
    const row=el(panel,'div','','lens-buttons');groups.push(row);
    row.role='group';row.setAttribute('aria-label',j?'Утверждение или отрицание':'Время');
    for(let k=0;k<2;k++)act(row,names[2*j+k],()=>{if(j)negative=k;else tense=k;paint()})
   }
   const out=el(panel,'div','','lens-result');out.setAttribute('aria-live','polite');
   function paint(){
     groups.forEach((g,j)=>[...g.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===(j?negative:tense))));
     const r=w.rows[index()+1];out.replaceChildren();
     const line=el(out,'div','','near-word');
     line.innerHTML=studyPlay(resolveAudio(r.ja),r.ja);
     const text=el(line,'span');
     const jp=el(text,'strong',r.pre);jp.lang='ja';el(jp,'mark',r.part);
     if(r.ja!==r.kana)el(text,'small',r.kana).lang='ja';
     el(out,'p',hint[index()]);
     el(out,'small',r.ru,'meaning')
   }
   paint();act(panel,'Проверить себя',quiz,'lens-main')
 }
 function quiz(){
   panel.replaceChildren();
   const picks=shuffleIX([0,1,2,3]),target=picks.find(i=>i!==prev);prev=target;
   const question=el(panel,'p',names[target>>1]+' · '+names[2+(target%2)].toLowerCase());question.tabIndex=-1;
   const answers=el(panel,'div','','lens-options'),result=el(panel,'div');result.role='status';
   for(const i of shuffleIX([0,1,2,3]))act(answers,w.rows[i+1].ja,e=>{
     const ok=i===target;
     result.replaceChildren();
     if(!ok){
       e.currentTarget.disabled=true;
       el(result,'p',hint[i]+' '+((i>>1)!==(target>>1)?'Проверьте время.':'Проверьте отрицание.'),'answer-review');return
     }
     tense=i>>1;negative=i%2;
     for(const b of answers.children)b.disabled=true;
     e.currentTarget.classList.add('lens-hit');
     el(result,'p','Верно. '+hint[i],'answer-ok');
     const ja=w.rows[i+1].ja;
     result.insertAdjacentHTML('beforeend',studyPlay(resolveAudio(ja),ja));
     act(result,'Ещё пример',quiz)
   }).lang='ja';
   act(panel,'Вернуться к формам',()=>{compare();panel.querySelector('button').focus()});
   question.focus({preventScroll:true})
 }
 box.addEventListener('toggle',()=>{if(box.open&&!panel.children.length)compare()})
}
