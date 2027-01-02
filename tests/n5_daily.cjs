const assert=require('node:assert/strict'),{chromium}=require('playwright'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
 try{
 const p=await browser.newPage({viewport:{width:360,height:780},offline:true}),url='https://daily.test/kana-start.html';
 await p.route(url,r=>r.fulfill({path:path.resolve(__dirname,'../kana-start.html'),contentType:'text/html; charset=utf-8'}));
 await p.addInitScript(()=>Object.defineProperty(speechSynthesis,'getVoices',{value:()=>[]}));
 const errors=[];p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
 p.setDefaultTimeout(5000);p.setDefaultNavigationTimeout(30000);
 const go=async k=>{await p.evaluate(k=>location.hash=k,k);await p.waitForFunction(k=>lastPage===k,k)};
 const press=name=>p.getByRole('button',{name,exact:true}).first().click();
 await p.goto(url+'#home');
 const hero=p.locator('.daily-start[data-continue]');
 assert.equal(await hero.innerText(),'Начать с нуля — N5');
 for(const m of [5,30,60,15]){
   await press(m+' мин');assert.match(await p.locator('.plan').evaluate(e=>e.previousElementSibling.innerText),new RegExp(m+' минут'))
 }
 await hero.click();await p.waitForURL(/topic-1$/);await p.locator('[data-jump=practice]').click();
 await p.locator('#practice .menu button').first().click();await p.locator('#practice>button').last().click();
 await p.locator('[data-jump=unit-writing]').click();await p.locator('#unit-writing select').selectOption({index:2});
 await p.locator('[data-jump=unit-study]').click();await p.locator('#reference-toggle').click();await p.evaluate(()=>{scrollTo(0,510);rememberPoint()});
 await go('home');await hero.click();await p.waitForURL(/topic-1$/);
 assert.match(await p.locator('#practice').innerText(),/2 из 4/);
 assert.equal(await p.locator('#unit-writing select').evaluate(s=>s.selectedIndex),2);
 assert(await p.evaluate(()=>Math.abs(scrollY-510)<10));
 await p.evaluate(()=>{localStorage.clear()});await p.reload();
 console.log('PASS start, duration and direct resume');
 const srs=await p.evaluate(()=>{
  const real=Date.now;let time=real();Date.now=()=>time;
  try{
   for(let n=1;n<=24;n++){
    const bank=lessonQuestions(n);
    courseState.lessons[n]={id:'test'+n,index:bank.length,answers:bank.map(q=>(q[2]+1)%q[1].length),completed:time};
    courseState.done.push(n);
    const id='transfer:'+n;schedule(id,n,null);daily[id].due=time+day;
    daily[id].step=1;
    const variant=describeCard(id);
    if(!audioPayload(variant.sound)||variant.example[1]!==variant.sound||variant.choices.length!==3||variant.choices[variant.c]!==variant.answer)throw Error('listening '+id);
    daily[id].step=0;
    if(!validCard(id,daily[id])||describeCard(id).prompt!==lab.transfer[n-1][2])throw Error(id);
   }
   const wrong=n5Topics.every((t,i)=>lessonStatus(i+1)===3);
   const bank=lessonQuestions(2);courseState.lessons[2].answers=bank.map(q=>q[2]);
   const states=[lessonStatus(2)];
   time+=day+1;states.push(lessonStatus(2));schedule('transfer:2',2,true);states.push(lessonStatus(2));
   time+=day+1;states.push(lessonStatus(2));schedule('transfer:2',2,true,true);states.push(lessonStatus(2));
   schedule('transfer:2',2,false);
   const tomorrow=time+day;
   schedule('word:0',0,true);schedule('word:0',0,true);
   if(daily['word:0'].due!==tomorrow||daily['word:0'].step!==1)throw Error('premature interval');
   const held=daily['transfer:2'].due===time+day&&!dueItems().some(([k])=>k==='transfer:2');
   return [wrong,states,held,today().includes('Сегодня без нового материала')]
  }finally{Date.now=real}
 });
 assert.deepEqual(srs,[true,[2,5,4,5,3],true,true]);
 await p.evaluate(()=>localStorage.removeItem(dailyKey));
 await p.reload();
 await p.evaluate(()=>{recordCourseValue('lesson:2',{id:'correct',index:1,answers:[(lessonQuestions(2)[0][2]+1)%lessonQuestions(2)[0][1].length]});schedule('lesson:2:0',2,false)});
 await go('n5-errors');
 await press(await p.evaluate(()=>{const q=lessonQuestions(2)[0];return q[1][q[2]]}));
 assert.equal(await p.evaluate(()=>pendingErrors(courseState.lessons[2],lessonQuestions(2)).length),0);
 console.log('PASS 24 wrong attempts, SRS dates, mastery, hints, load limit and corrections');
 await go('n5-topic-5');
 for(const [unit,k,r] of [[5,'わ','wa'],[11,'え','e']]){
  await go('n5-topic-'+unit);
  assert(await p.locator('#n5-grammar .n5-hint').filter({has:p.locator('[data-sound="'+k+'"]')}).locator('small.n5-romaji').allTextContents().then(a=>a.includes(r)));
 }
 assert(await p.evaluate(()=>studyEntry('は')[1]==='は'&&studyEntry('へ')[1]==='へ'));
 await go('n5-syntax');
 const time=await p.evaluate(()=>n5SyntaxTasks.filter(t=>t.id.startsWith('time-')).map(t=>[t.text,!!audioPayload(studyEntry(t.text)?.[1])]));
 assert.equal(time.length,30);assert(time.every(([,ok])=>ok));assert.equal(time[12][0],'明日映画を見ます。');assert.equal(time[13][0],'来年日本に行きます。');assert.equal(time[24][0],'明日カレーを作る。');
 const answer=correct=>p.evaluate(correct=>{
   const panel=document.querySelector('#practice');
   for(const q of lessonQuestions(1)){
    const options=[...panel.querySelectorAll('.menu button')];
    options.find(b=>b.textContent===q[1][(q[2]+(correct?0:1))%q[1].length]).click();
    panel.querySelector(':scope > button:last-child').click()
   }
 },correct);
 await go('n5-topic-1');await p.locator('[data-jump=practice]').click();await answer(false);await press('Повторить ошибки · 4');await answer(true);await p.reload();
 assert.match(await p.locator('#practice').innerText(),/4 из 4/);
 assert.equal(await p.evaluate(()=>pendingErrors(courseState.lessons[1],lessonQuestions(1)).length),0);
 await go('home');assert.equal(await hero.getAttribute('href'),'#n5-topic-2');
 await p.locator('[data-plan-practice]').click();await p.waitForURL(/topic-2$/);await p.waitForFunction(()=>lastPage==='n5-topic-2');
 assert(await p.evaluate(()=>document.activeElement===document.querySelector('#practice h2')));
 await go('n5-review-6');await p.locator('#practice .menu button').first().click();await p.locator('#practice>button').last().click();await p.reload();
 assert.match(await p.locator('#practice').innerText(),/2 из 6/);
 console.log('PASS particles, tense, retries, checkpoints');
 await go('n5-lexicon');
 const search=p.getByRole('searchbox');
 for(const q of ['学校','がっこう','ガッコウ','школа','gakkō','gakkou']){
  await search.fill(q);assert.equal(await p.locator('#n5-lex tbody tr').filter({hasText:'школа'}).count(),1,q)
 }
 await p.locator('#catalog [data-speed]').selectOption('1');await p.reload();
 assert.equal(await search.inputValue(),'gakkou');assert.equal(await p.locator('#catalog [data-speed]').inputValue(),'1');
 await p.getByText('☆ На повторение',{exact:true}).first().click();
 assert.deepEqual(await p.evaluate(()=>[verbForms('する')[1],verbForms('行く')[2],verbForms('来る')[3],verbForms('読む')[4]]),['します','行って','来ない（こない）','読んだ']);
 await go('n5-guide');assert.equal(await p.locator('#daily-content section>details').count(),52);
 await go('n5-syntax');
 const syntax=p.locator('#n5-syntax-practice');await syntax.getByLabel('Формат',{exact:true}).selectOption('translation');
 for(const [text,ok] of [['私を学生です',false],['私はがくせいです。',true]]){
  await syntax.getByRole('textbox').fill(text);await syntax.getByRole('button',{name:'Проверить',exact:true}).click();
  assert.equal((await syntax.locator('[data-n5-reveal]').first().innerText()).startsWith('Верно'),ok)
  if(!ok)await syntax.getByRole('checkbox',{name:'Только ошибки'}).check();
 }
 console.log('PASS dictionary, grammar index, spelling and settings');
 await go('n5-lab');await press('▶ Диалог');
 await p.waitForFunction(()=>playing?.reading==='line-0-1'&&playing.audio.currentTime>0);
 await press('ロシア');await press('Только пропуск');
 await p.locator('#daily-content input').fill('ロシア');await press('Проверить');
 assert(await p.getByText('Записано верно.').isVisible());assert.equal(await p.evaluate(()=>daily['dictation:0:0'].step),1);await press('Ответить за Б');await press('Сравнить с образцом');await press('Ответил сам');await press('Изменить ситуацию');
 assert.match(await p.locator('#daily-content h2').innerText(),/2 из 2/);
 for(const [scene,answer] of [[2,'Только карри'],[4,'На первом этаже'],[6,'Около пяти минут']]){
  await p.getByLabel('Ситуация',{exact:true}).selectOption(String(scene));
  await p.getByText('Длинный диалог · 6 реплик',{exact:true}).click();
  if(scene===2){
   await press('▶ Слушать целиком');
   await p.waitForFunction(()=>playing?.reading==='followup-3'&&playing.audio.currentTime>0,null,{timeout:35000});
  }
  await press(answer);
  assert.equal(await p.locator('#daily-content .lab-example').count(),6);
  assert(await p.locator('#daily-content').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
 }
 await go('n5-bridge');await press('行く');await p.locator('#daily-content input').fill('ねる');await press('Проверить');assert.equal(await p.evaluate(()=>daily['bridge:1'].step),1);
 assert.deepEqual(await p.evaluate(async()=>{
  const keys=Object.keys(lab).flatMap(type=>type==='scenes'?lab.scenes.flatMap((s,i)=>s.lines.map((l,j)=>'line-'+i+'-'+j)):lab[type].map((r,i)=>type+'-'+i));
  const ctx=new AudioContext(),bad=[];
  for(const key of keys){
   try{const b=await ctx.decodeAudioData(Uint8Array.from(atob(audioPayload(key)),c=>c.charCodeAt(0)).buffer);if(!b.getChannelData(0).some(v=>Math.abs(v)>.01))bad.push(key)}catch{bad.push(key)}
  }
  await ctx.close();return [keys.length,bad]
 }),[455,[]]);
 console.log('PASS dialog, cloze dictation, shadowing, transfer and 455 non-silent recordings');
 await p.evaluate(()=>{
  const e={id:'strict',order:2,strict:true,section:2,form:0,cursor:43,answers:mockForms[0].map(()=>null),deadline:null,heard:false,finished:false};
  recordCourseValue('exam',e)
 });
 await go('n5-final');await press('はじめる');await p.waitForFunction(()=>playing?.audio.currentTime>0);
 await p.reload();await p.waitForFunction(()=>courseState.exam.interrupted&&courseState.exam.heard);
 assert.equal(await p.locator('#n5-exam [data-sound],#n5-exam .n5-romaji,#n5-exam .n5-transcription').count(),0);
 await p.locator('#n5-exam .menu button').first().click();
 await p.waitForFunction(()=>courseState.exam.cursor===44&&playing?.audio.currentTime>0,null,{timeout:16000});
 await p.evaluate(()=>{stopSound();recordCourseValue('exam',{...mockAdvance(courseState.exam),answers:mockForms[0].map((q,i)=>i===1?null:q.answer)});examView()});
 assert.equal(await p.locator('#n5-exam details:visible').count(),1);await press('Показать все ответы');
 assert.equal(await p.locator('#n5-exam details:visible').count(),67);await go('n5-history');
 await p.locator('#daily-content summary').first().click();await press('Повторить ошибки');assert.match(await p.locator('#daily-content section').innerText(),/1 из 1/);
 console.log('PASS strict interruption, automatic playback and history');
 await go('n5-backup');
 const bad=await p.evaluate(()=>Object.entries(snapshot().records).filter(([k,v])=>!recordOK(k,v)).map(([k])=>k));
 assert.deepEqual(bad,[]);
 const download=p.waitForEvent('download');await press('Скачать копию JSON');const file=await (await download).path();
 const upload=p.locator('#daily-content input[type=file]');
 await upload.setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"version":2}')});
 await p.waitForFunction(()=>document.querySelector('#daily-content [role=status]').textContent.length>0);
 assert.match(await p.locator('#daily-content [role=status]').innerText(),/повреждённый/);
 await p.evaluate(()=>{localStorage.removeItem(historyKey);localStorage.setItem('untouched','1')});
 await upload.setInputFiles({name:'good.json',mimeType:'application/json',buffer:require('fs').readFileSync(file)});
 await p.waitForSelector('#daily-content button:text("Подтвердить замену")');assert.equal(await p.evaluate(()=>pastResults().length),0);
 assert(await p.evaluate(()=>{
  const data=snapshot();delete data.records[dailyKey];try{restoreBackup(data);return false}catch{return !!localStorage.getItem(dailyKey)}
 }));
 await Promise.all([p.waitForEvent('load',{timeout:30000}),press('Подтвердить замену')]);
 assert.deepEqual(await p.evaluate(()=>[pastResults().length,localStorage.getItem('untouched'),prefs.query]),[1,'1','gakkou']);
 console.log('PASS validated export, damaged file rejection and confirmed restore');
 await go('lesson1');assert(await p.locator('#guide path').count()>0);await press('Изучено');
 assert(await p.evaluate(()=>state.due[0]===daily['write:1:0'].due&&!!validateBackup(snapshot())));
 await go('n5-lexicon');
 const audit=await p.evaluate(()=>{
   const missing=[],bad=[];
   for(const row of courseLexicon){
     const result=contextFor(row);
     if(!result){missing.push(lexiconKey(row));continue}
     const [[jp,k,ru],clip]=result;
     const roman=romanizeN5(k),russian=transcribeKana(k);
     if(!jp||!k||!/[а-яё]/i.test(ru)||!audioPayload(clip)||!/[а-я]/i.test(russian)||!/[a-zāīōūē]/i.test(roman)||/[ぁ-ゖァ-ヺ一-龯]/.test(roman+russian)||/[か][?？]/.test(jp))bad.push([row[0],k,clip])
   }
   for(const [w,r] of visibleWords.filter(x=>['一日','一月','私','四','七','毎年','毎月','九','何'].includes(x[0]))){
     const row=visibleWords.find(a=>a[0]===w&&a[1]===r);
     if(!contextFor(row)[0][1].includes(r))bad.push([w,r])
   }
   return [courseLexicon.length,visibleWords.length,visibleWords.filter(r=>verbForms(r[0])).length,missing.slice(0,5),bad.slice(0,8)]
 });
 assert.deepEqual(audit,[829,791,111,[],[]]);
 await search.fill('gobbledegook');assert.match(await p.locator('#n5-lex output').innerText(),/Ничего/);
 await press('Сбросить поиск');assert.equal(await search.inputValue(),'');
 await search.fill('目覚まし時計');
 const example=p.locator('#n5-lex .lex-example .lab-example');
 await example.waitFor();assert(await example.locator('.n5-romaji').isVisible());assert.match(await example.innerText(),/будильник/);
 await example.locator('button[data-sound]').click();await p.waitForFunction(()=>playing?.audio?.currentTime>0&&playing.reading.startsWith('context-'));
 await p.evaluate(()=>stopSound());
 await search.fill('一日');assert.equal(await p.locator('#n5-lex tbody tr').first().locator('b').first().innerText(),'一日');
 await search.fill('');
 console.log('PASS 791 contexts with translations, two transcriptions, homographs, 829 spellings and offline sample');
  for(const width of [320,390,412,1280]){
  await p.setViewportSize({width,height:820});
  for(const size of [100,200]){
   await p.evaluate(s=>setPref('size',s),size);
   for(const page of ['home','N5','n5-practice','n5-topic-5','n5-topic-16','n5-topic-20','n5-lexicon','n5-guide','n5-bridge','n5-lab','n5-history','n5-queue','n5-backup']){
    await go(page);
    const extra=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert.equal(extra,0,page+' '+width+'px '+size+'%')
   }
  }
 }
 console.log('PASS 13 routes at 320, 390, 412, 1280 and 100%, 200% text');
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
