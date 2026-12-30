const lifeGroups=[...new Set(ixLife.map(v=>v.group))];
function life(filter=-1){
 lessonTop();
 stopSound();st={filter};const a=ixLife.find(v=>v.id===ix.resume?.id);
 let list=ixLife.filter(v=>filter<0||v.group===lifeGroups[filter]);
 if(sourceUnit)list.sort((a,b)=>Math.abs(a.unit-sourceUnit)-Math.abs(b.unit-sourceUnit));
 render(promptLine('Дополнительно для жизни · некоторые разговорные фразы сложнее N5.')+
 (a?primary('Продолжить · '+a.title,`startLife('${a.id}',${ix.resume.index},${!!ix.resume.alt})`):'')+
 ixSelect('Тема',['Все ситуации',...lifeGroups],filter+1,'lifeFilter')+
 `<div class="between"><small>Пройдено ${ixLife.filter(v=>ix.done[v.id]).length} из ${ixLife.length}</small><small>${sourceUnit?'Ближе к уроку '+sourceUnit:''}</small></div>`+
 list.map(v=>`<button class="ix-case" onclick="startLife('${v.id}')"><span><small>${v.group} · Урок ${v.unit}</small><strong>${v.title}</strong></span>${ix.done[v.id]?'✓':next}</button>`).join(''))
}
function lifeFilter(i){life(i-1)}

const chunks=['はじめ|まして','ロシア|から|来ました','学生|です','田中|です','よろしく|お願いします','はい、|ぜひ','温かい|お茶|を|ください','いいえ、|結構です','お会計|を|お願いします','二人|です','メニュー|を|お願いします','卵|の|アレルギー|が|あります','コーヒー|を|お願いします','持ち帰り|で|お願いします','失礼|します','店|で|働いて|いました','二年|です','はい、|できます','日本語|は|少し|話せます','もう少し|ゆっくり|話して|いただけますか','いいえ、|ありません','はい、|働けます','勤務地|は|どちら|ですか','ありがとう|ございました','おはよう|ございます','これ|は|どこ|に|置きますか','すみません、|手伝って|いただけますか','終わり|ました','はい、|どうぞ','申し訳|ありません','見本|を|見せて|いただけますか','休憩|は|何時|まで|ですか','お先に|失礼|します','日曜日|は|どう|ですか','はい、|大丈夫|です','すみません、|十分|遅れます','はい、|分かりました'];
const lifeAlternatives={
 '温かいお茶をください。':['温かいお茶をお願いします','あたたかいおちゃをおねがいします','あたたかいお茶をください'],
 '水をお願いします。':['水をください','みずをください'],
 'お会計をお願いします。':['お会計お願いします','おかいけいおねがいします'],
 '学生です。':['私は学生です','わたしはがくせいです'],
 'ロシアから来ました。':['ロシアからきました'],
 '田中です。':['田中と申します','たなかともうします'],
 'よろしくお願いします。':['どうぞよろしくお願いします','よろしくおねがいします'],
 'はい、分かりました。':['分かりました','わかりました'],
 'メニューをお願いします。':['メニューをください'],
 'コーヒーをお願いします。':['コーヒーをください'],
 'もう少しゆっくり話していただけますか。':['もう少しゆっくり話してください','もうすこしゆっくりはなしてください'],
 'はい、できます。':['できます'],
 'すみません、十分遅れます。':['すみません、10分遅れます'],
 'ありがとうございました。':['どうもありがとうございました']
};
function startLife(id,index=0,alt=false){
 let a=ixLife.find(v=>v.id===id);if(!a)return life();
 if(id==='job-4'&&alt)a=alternateShift(a);
 st={a,filter:st.filter??-1,misses:[],running:true};lifeStep(index<a.steps.length?index:0)
}
function lifePrep(id,i){
 const phrase={
 'intro-1':{0:'はじめまして — приветствие при первой встрече.',1:'から указывает, откуда приехали. 来ました — «приехал».'},
 'work-2':{2:'Глагол в форме て + いただけますか — вежливая просьба о помощи.'},
 'job-2':{0:'していました — чем занимались раньше, どんな — «какой».'},
 'job-3':{0:'話せます — «могу говорить». どのくらい уточняет степень.',1:'Форма た + ことがあります — опыт. Форма て + いただけますか — вежливая просьба.',2:'Отрицая такой опыт, замените あります на ありません.'},
 'job-4':{0:'働けます — «могу работать». か превращает фразу в вопрос.',2:'勤務地 — место работы. どちら — вежливое «где».'},
 'work-6':{2:'お先に失礼します — формула прощания с теми, кто остаётся на работе.'}
 }[id]?.[i];
 return phrase?'<details><summary>N5+ · Разбор реплики</summary><p>'+phrase+'</p></details>':''
}
function lifeStep(index){
 lessonTop();
 stopSound();const {a}=st,s=a.steps[index];
 Object.assign(st,{index,s,solved:false,count:0,order:shuffleIX([0,1,2]),build:[],attempt:0,tab:0});
 if(studio)ix.done['case-'+a.id]=index;else ix.resume={id:a.id,index,alt:!!a.alt};save();
 const chat=a.id.startsWith('chat-'),isJob=a.id.startsWith('job-');
 const log=a.steps.slice(0,index).map(v=>`<p lang="ja">${v.ja}</p>${v.answers?'<p class="ix-sent" lang="ja">'+v.answers[v.correct].ja+'</p>':''}`).join('');
 render(`<div class="between"><button class="back" onclick="life(st.filter)">${back} Ситуации</button><span class="tag">${index+1} / ${a.steps.length}</span></div>
 <h2>${a.title}</h2><p class="desc">${a.goal}</p>${lifePrep(a.id,index)}${a.id==='job-4'&&!index?'<button class="back" onclick="switchShift()">Другой график · '+(a.alt?'суббота':'воскресенье')+'</button>':''}
 ${index&&log?'<details><summary>Предыдущие реплики</summary>'+log+'</details>':''}
 <div id="ix-picture"></div>
 <div class="ix-talk"><small>${chat?'Сообщение':isJob?'Интервьюер':a.group}${a.id==='train-3'&&index===2?' · Рейс B':''}</small>
 <div class="ix-spoken"><div>${nxJP(s.ja)}</div><button class="sound" aria-label="Слушать реплику" onclick="lifeListen(this)">${speaker}</button></div></div>
 <p class="ix-task"><b>${s.task}</b></p><div id="ix-work"></div><div role="status" id="ix-reply"></div>`);
 lifeArt();lifeWork(0);
 if(a.id==='work-2'&&index===2)$('ix-work').insertAdjacentHTML('beforebegin','<button class="back" onclick="requestDetail()">Уточнить, какая коробка</button>');
 if(a.id==='train-3'&&index===2)$('ix-picture').innerHTML='<div class="ix-board"><div>A　11:00 → 11:40</div><div>B　— → 11:55</div></div>';
 if(a.id==='buy-3'&&index===2)$('ix-picture').innerHTML='<div class="ix-board">パン　<del>¥ 200</del>　¥ 150 × 2</div>';
 if(a.id==='cafe-2'&&index===2)$('ix-picture').innerHTML='<div class="ix-board">ランチ　¥ 800<br>コーヒー　¥ 400<br>お茶　¥ 200</div>';
 if(a.id==='buy-2'&&index===2)$('ix-picture').innerHTML='<div class="ix-board">合計　¥ 680<br>お預かり　¥ 1,000<br>おつり　¥ ？</div>';
 if(!studio)$('nx-top').scrollIntoView({block:'start'})
}
function lifeListen(b){say(st.s.ja,b,undefined,st.a.id==='job-3'&&st.index===2?.8:n5PlaybackRate)}
function lifeArt(selected=-1){
 const {a,s,index,count}=st,id=a.id,kind=s.kind;
 const chosen=s.choices?.[selected]||'';
 let pic='',h=137;
 if(kind==='map'){
  const west=chosen==='Налево'||chosen==='Слева'||chosen==='Влево'||chosen==='Западный',east=['Направо','Справа','Вправо','Восточный'].includes(chosen);
  const city=rect(0,0,400,h,'#cee0c8')+rect(0,49,400,40,'#8fa2a3')+rect(179,0,42,h,'#8fa2a3')+
  seq(6,i=>rect(151+i*5,51,3,36,cream))+seq(6,i=>rect(224+i*5,51,3,36,cream));
  pic=city+[[65,12],[283,12],[74,94],[283,94]].map(([x,y],j)=>rect(x,y,56,35,['#ce8058','#ccad79','#ad785b','#729989'][j],3)+rect(x+4,y+4,48,25,cream,2)).join('')+
  (['road-1','med-1'].includes(id)?rect(164,0,72,37,indigo,4)+textAt(200,24,'銀行',17,cream):id==='road-2'?rect(254,14,57,21,ink,8)+seq(3,i=>disk(266+i*16,24,6,[sun,coral,'#8aea91'][i])):textAt(200,24,id==='road-4'?'北':'↑',20))+
  disk(200,103,16,indigo)+path('M194 106L200 98 206 106',cream,3);
  if(selected>=0){const x=west?91:east?309:200,y=west||east?69:['Позади','За спиной'].includes(chosen)?128:chosen==='В центре'?69:32;
    pic+=path('M200 103L200 69 '+x+' '+y,coral,6)+disk(x,y,8,cream)+disk(x,y,5,coral)}
 }else if(kind==='cart'){
  pic=rect(0,0,400,h,'#f1dab9')+rect(16,87,368,36,brown,9)+rect(8,82,384,13,'#c79856',6)+seq(count,j=>g(49+(j%6)*60,68-Math.floor(j/6)*38,.8,id==='work-3'?path('M-16 12L17-27',indigo,9)+path('M-17 13L-22 19',brown,4):disk(0,-2,23,index?'#f5962d':coral)+path('M0-20Q-11-40 11-35Z',pine)))
 }else if(id==='work-2'){
  pic=rect(0,0,400,h,'#f6dfbd')+rect(0,116,400,21,brown)+rect(303,14,69,101,indigo)+disk(317,66,4,sun)+rect(96,60,158,13,brown)+rect(107,73,10,43,brown)+rect(231,73,10,43,brown)+g(...(selected<0?[42,79]:selected===0?[176,80]:selected===1?[176,24]:[320,79]),1,rect(-24,0,48,35,'#c98142')+rect(-5,0,10,35,sun))
 }else if(kind==='clock'){
  pic=rect(0,0,400,h,'#cce2da')+disk(200,68,60,indigo)+disk(200,68,55,cream)+seq(12,i=>g(200,68,1,`<path d="M0-51v7" stroke="#34736a" stroke-width="2.5" transform="rotate(${i*30})"/>`));
  if(chosen){const [hh,mm]=chosen.split(':').map(Number);pic+=g(200,68,1,`<path d="M0 0V-34" stroke="${indigo}" stroke-width="6" transform="rotate(${hh*30+mm/2})"/><path d="M0 0V-45" stroke="${coral}" stroke-width="3" transform="rotate(${mm*6})"/>`)+disk(200,68,5,indigo)+textAt(317,76,chosen,23,indigo)}else pic+=textAt(200,81,'?',40)
 }else if(id==='cafe-1'&&index===0&&selected>=0){
  pic=rect(0,0,400,h,'#efca95')+rect(0,104,400,33,brown)+rect(144,100,112,10,cream,5)+rect(161,46,78,56,cream,12)+rect(165,50,70,12,[pine,'#90cddd',brown][selected],6)+(selected===1?'':path('M180 36q-9-9 0-22m33 22q-9-9 0-22',cream,4))
 }else if(id.startsWith('chat-'))pic=rect(0,0,400,68,indigo,15)+disk(37,34,21,'#96cbb2')+disk(37,28,8,cream)+rect(24,37,26,12,cream,7)+textAt(159,42,['Друг','Коллега','Курьер'][+id.slice(-1)-1],22,cream)+seq(3,n=>disk(327+14*n,34,4,sun)),h=68;
 else pic=nxBackdrop(a.scene)+figure(174,158,coral)+figure(249,158,pine,-1),h=157;
 if(kind==='map'&&selected===-1){
  const pos={Справа:[314,69],Слева:[86,69],'В центре':[200,69],Прямо:[200,26],Направо:[314,69],Налево:[86,69],Восточный:[314,69],Западный:[86,69],Северный:[200,26],'За спиной':[200,121],Позади:[200,121],Вправо:[314,69],Влево:[86,69],Вверх:[200,26]};
  pic+=s.choices.map((x,j)=>{const [cx,cy]=pos[x];return g(cx,cy,1,'<g class="hot" onclick="lifeAnswer('+j+')" aria-hidden="true">'+disk(0,0,24,'transparent')+disk(0,0,16,indigo)+textAt(0,6,x==='В центре'?'•':cx<200?'←':cx>200?'→':cy>104?'↓':'↑',19,cream)+'</g>')}).join('')
 }
 $('ix-picture').innerHTML=svg(pic,h)
}
function lifeWork(tab){
 const {s,order}=st;st.tab=tab;st.build=[];
 const right=s.answers?.[s.correct].ja,chunk=chunks.find(x=>x.replaceAll('|','')+'。'===right);
 let html=right?sw(chunk?['Выбрать','Написать','Собрать']:['Выбрать','Написать'],tab,'lifeWork'):'';
 if(tab===1||s.kind==='type')html+=`<label for="ix-entry">${tab?'Ответ по-японски':'Введите число'}</label><input id="ix-entry" class="field" ${tab?'lang="ja"':'inputmode="numeric"'} autocomplete="off" onkeydown="if(event.key==='Enter'&&!event.isComposing)lifeTyped()">${primary('Проверить','lifeTyped()')}`;
 else if(tab===2){
  st.words=shuffleIX(chunk.split('|'));if(st.words.join('')+'。'===right)st.words.reverse();
  html+='<p class="large jp" id="ix-composed">＿＿</p><div class="mid">'+st.words.map((x,j)=>`<button onclick="lifeBuild(${j},this)" lang="ja">${x}</button>`).join('')+'</div>'+primary('Отправить','lifeTyped()')+'<button onclick="lifeWork(2)">Заново</button>'
 }else if(s.kind==='cart')html+=`<div class="between"><button aria-label="Убрать" onclick="lifeQty(-1)">−</button><output class="large" id="ix-count">${st.count}</output><button aria-label="Добавить" onclick="lifeQty(1)">+</button></div>${primary('Передать заказ','lifeTyped()')}`;
 else html+='<div class="'+(right?'ix-options':'mid')+'">'+order.map(j=>{
 const x=s.choices?.[j],answer=s.answers?.[j],arrows={Справа:'→',Слева:'←',Налево:'←',Направо:'→',Прямо:'↑',Вправо:'→',Влево:'←',Вверх:'↑',Восточный:'東',Западный:'西',Северный:'北'};
 return `<button data-ix-option="${j}" onclick="lifeAnswer(${j})">${answer?nxJP(answer.ja):s.kind==='price'?'¥ '+x:(arrows[x]?arrows[x]+' ':'')+n5Text(x)}</button>`
 }).join('')+'</div>';
 $('ix-work').innerHTML=html;$('ix-reply').replaceChildren()
}
function lifeQty(n){st.count=Math.max(0,Math.min(10,st.count+n));$('ix-count').textContent=st.count;lifeArt()}
function lifeBuild(j,b){if(st.solved)return;b.disabled=true;st.build.push(st.words[j]);$('ix-composed').textContent=st.build.join('')}
function lifeTyped(){
 const v=st.tab===2?st.build.join(''):st.s.kind==='cart'?String(st.count):$('ix-entry').value.trim().normalize('NFKC');
 const {s}=st;
 if(!s.answers)return lifeAnswer(s.choices.indexOf(v));
 const norm=x=>syntaxNormalize(x).replaceAll('、','');
 const match=s.answers.findIndex(a=>[a.ja,n5KanaText(a.kana),...lifeAlternatives[a.ja]||[]].some(x=>norm(x)===norm(v)));
 lifeAnswer(match)
}
function lifeAnswer(j){
 if(st.solved)return;
 const {a,s,index}=st,ok=j===s.correct,said=s.answers?.[j];
 const again=ok&&a.id==='job-7'&&index===2;
 if(said)say(said.ja,null,again?()=>{if(st.s===s&&st.solved&&active)lifeListen()}:undefined);
 if(j>=0&&(s.kind==='clock'||s.kind==='map'||a.id==='cafe-1'||a.id==='work-2'))lifeArt(j);
 const reply=$('ix-reply');
 if(!ok){
  st.attempt++;if(studio)lessonMark(false);if(!st.misses.includes(index))st.misses.push(index);
  const wrong=s.answers&&j===-1?'Такого варианта нет в списке проверенных реплик. Сверьте с образцом или выберите ответ.':
   a.id==='cafe-1'&&!index?'Получился другой напиток. Измените заказ.':a.id==='job-3'&&index===1&&j===1?'Собеседник повторил вопрос в том же темпе. Попросите говорить медленнее.':
   'Попробуйте ещё раз. '+(s.kind==='cart'?'Проверьте количество.':'');
  reply.innerHTML=`<div class="pad"><b class="bad">${wrong}</b><p class="tip">${s.why}</p>${s.answers&&st.tab!==0?'<button onclick="lifeWork(0)">К вариантам</button>':''}</div>`;
  if(a.id==='job-3'&&index===1&&j===1)lifeListen();
  if(said)reply.insertAdjacentHTML('beforeend','<div class="ix-sent">'+nxJP(said.ja)+playBtn(said.ja)+'</div>');
  if(a.id==='job-4'&&index===0&&j===1)reply.insertAdjacentHTML('beforeend',primary('Сменить график и ответить заново','switchShift()'));
  if(s.kind==='map')reply.insertAdjacentHTML('beforeend','<button onclick="lifeArt()">К карте</button>');
  reply.scrollIntoView({block:'nearest'});
  return
 }
 st.solved=true;
 $('ix-work').innerHTML=`<div class="ix-sent">${said?nxJP(said.ja)+playBtn(said.ja):n5Text(s.choices[j])}</div>`;
 reply.innerHTML=`<div class="result"><b>Верно!</b> ${s.why}</div>`+(again?'<div class="ix-talk"><small>Интервьюер повторяет</small><div class="ix-spoken">'+nxJP(s.ja)+playBtn(s.ja)+'</div></div>':'')+primary(index+1===a.steps.length?'К результату':'Дальше','lifeNext()');
 if(index+1<a.steps.length){if(studio)ix.done['case-'+a.id]=index+1;else ix.resume.index=index+1;save()}else{if(studio)delete ix.done['case-'+a.id];else delete ix.resume;credit(a.id)}
 reply.scrollIntoView({block:'nearest'})
}
function lifeNext(){
 const {a,index,misses}=st;
 if(index+1<a.steps.length)return lifeStep(index+1);
 stopSound();
 render(`<h2>${a.title} · готово</h2><p>${misses.length?'Повторите шаги '+misses.map(j=>j+1).join(', ')+'.':'Все шаги выполнены.'}</p>`+
 a.steps.map((v,j)=>`<details ${misses.includes(j)?'open':''}><summary>${j+1}. ${v.task}</summary><div class="between">${nxJP(v.ja)}${playBtn(v.ja)}</div>${v.answers?'<div class="between">'+nxJP(v.answers[v.correct].ja)+playBtn(v.answers[v.correct].ja)+'</div>':''}<p>${v.why}</p></details>`).join('')+
 primary('К ситуациям','life(st.filter)')+primary('Пройти заново','startLife(st.a.id,0,!!st.a.alt)')+(misses.length?primary('К трудному шагу','lifeStep(st.misses[0])'):''));
 lessonTop()
}

// A different shift is a separate, optional conversation, with its own resume point.
function alternateShift(a){
 const turn=(ja,task,words,why)=>({ja,task,why,correct:0,answers:words.map(x=>({ja:x,kana:ixLines[x][0],ru:ixLines[x][1]}))});
 const steps=[
 turn('土曜日は働けますか。','В субботу вы заняты. Откажитесь.',['いいえ、働けません。','はい、働けます。','二年です。'],'ません передаёт отрицание. Теперь интервьюер предложит другой день.'),
 turn('では、日曜日はどうですか。','Предложите выйти в воскресенье.',['日曜日なら働けます。','どのくらいですか。','どの箱ですか。'],'なら выделяет условие, при котором вы сможете работать.'),
 ...a.steps.slice(1)];
 return {...a,goal:'У Анны выходной в субботу. Договоритесь о воскресной смене и уточните адрес.',steps,alt:true}
}
function switchShift(){startLife('job-4',0,!st.a.alt)}
function requestDetail(){
 const q='どの箱ですか。',r='大きい箱です。';
 $('ix-reply').innerHTML=`<div class="ix-sent">${nxJP(q)}${playBtn(q)}</div><div class="ix-talk">${nxJP(r)}${playBtn(r)}</div><small>Теперь попросите коллегу помочь.</small>`;
 say(q,null,()=>say(r));$('ix-reply').scrollIntoView({block:'nearest'})
}
