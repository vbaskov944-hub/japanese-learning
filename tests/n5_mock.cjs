const assert=require('node:assert/strict');
const engine=require('playwright')[process.env.ENGINE||'chromium'];
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await engine.launch({executablePath:process.env.CHROMIUM||undefined});
 try{
  const page=await browser.newPage({viewport:{width:340,height:780},offline:process.env.ENGINE!=='webkit'});
  page.setDefaultTimeout(6000);page.setDefaultNavigationTimeout(30000);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  if(process.env.ENGINE==='webkit')await page.route(/^https?:/,route=>route.abort('internetdisconnected'));
  const source=path.resolve(__dirname,'../kana-start.html');
  const file=process.env.ENGINE==='webkit'?pathToFileURL(source).href:'https://n5.test/kana-start.html';
  if(file.startsWith('https'))await page.route(file,route=>route.fulfill({path:source,contentType:'text/html; charset=utf-8'}));
  await page.goto(file+'#n5-syntax');
  const practice=page.locator('#n5-syntax-practice');
  await practice.locator('select').first().selectOption('function');
  await practice.locator('section .row button').first().click();
  await practice.getByRole('button',{name:'Дальше'}).click();
  await practice.getByRole('button',{name:'Вопрос',exact:true}).click();
  const header=practice.locator('[data-n5-reveal]');
  assert.equal(await header.innerText(),'Верно. В конце か превращает вежливое утверждение в вопрос.');
  assert.equal(await header.locator('button,small').count(),0);
  assert.equal(await practice.locator('.n5-analysis-line').textContent(),'田中さんは先生ですか。');
  assert.match(await practice.locator('.n5-cues:not([data-prose-cues]) small.n5-romaji').textContent(),/ka\.$/);
  assert.match(await practice.locator('.n5-cues:not([data-prose-cues]) small.n5-transcription').textContent(),/ва сэнсэй дэс ка/);
  await practice.locator('.n5-cues:not([data-prose-cues]) button').click();
  await page.waitForFunction(()=>playing?.audio?.currentTime>0);
  assert(await page.evaluate(()=>n5SyntaxTasks.filter(t=>t.id.startsWith('question-')).every(t=>
    !t.text.endsWith('か？')&&!!audioPayload(studyEntry(t.text)?.[1]))));
  await page.evaluate(()=>location.hash='n5-final');
  const panel=page.locator('#n5-exam');
  const press=name=>panel.getByRole('button',{name,exact:true}).click();
  await press('Вариант 1');await press('はじめる');
  await panel.locator('.menu button').first().click();
  await page.waitForFunction(()=>courseState.exam?.answers[0]===0);
  const started=await page.evaluate(()=>courseState.exam.deadline);
  await page.reload();
  assert.equal(await page.evaluate(()=>courseState.exam.deadline),started);
  assert.equal(await panel.locator('.menu [aria-pressed=true]').count(),1);
  await press('ここで おわる');
  assert.match(await panel.innerText(),/こたえて いない もんだい　20/);
  await press('いいえ');
  assert.equal(await panel.locator('.menu [aria-pressed=true]').count(),1);
  const facts=await page.evaluate(()=>{
    const results=[];
    const e=courseState.exam;
    for(const [form,questions] of mockForms.entries()){
      const counts=Array(14).fill(0);
      for(const [cursor,q] of questions.entries()){
        counts[q.kind]++;
        const section=cursor<21?0:cursor<43?1:2;
        courseState.exam={...e,form,section,cursor};
        examView();
        const panel=document.querySelector('#n5-exam');
        if(panel.querySelector('.n5-romaji,.n5-transcription,details,[data-sound],u rt')||
           /[А-Яа-я]/.test(panel.innerText)||panel.innerText.includes(q.reason)||
           panel.querySelectorAll('.menu button').length!==q.options.length||
           (q.kind>=12&&q.options.some(v=>panel.innerText.includes(v)))||
           (q.kind===1&&panel.querySelector('rt'))||
           (q.kind===5&&!q.prompt.includes('★'))||panel.scrollWidth>panel.clientWidth+1)
             throw Error('render '+form+' '+cursor);
      }
      results.push(counts);
    }
    courseState.exam=e;examView();
    return results;
  });
  for(const counts of facts)assert.deepEqual(counts,[7,5,6,3,9,4,3,3,2,1,7,6,5,6]);
  const expire=async section=>{
    await page.evaluate(()=>{const e={...courseState.exam,deadline:Date.now()-1};recordCourseValue('exam',e);examView()});
    await page.waitForFunction(section=>section===3?courseState.exam.finished:courseState.exam.section===section&&courseState.exam.deadline===null,section);
  };
  await expire(1);await press('はじめる');
  await page.waitForFunction(()=>courseState.exam.deadline>Date.now()+39*60000);
  await expire(2);await press('はじめる');
  await page.waitForFunction(()=>courseState.exam.deadline>Date.now()+29*60000);
  await press('▶ きく');
  await page.waitForFunction(()=>playing?.audio?.currentTime>.2);
  await page.evaluate(()=>{playing.audio.currentTime=playing.audio.duration-.2});
  await page.waitForFunction(()=>courseState.exam.heard);
  await page.reload();
  assert.equal(await panel.getByText('▶ きく').count(),0);
  assert.equal(await panel.locator('.menu button:enabled').count(),4);
  await press('ここで おわる');await press('はい');
  await page.waitForFunction(()=>courseState.exam.finished);
  assert.equal(await panel.locator('details').count(),67);
  assert.match(await panel.innerText(),/Приблизительная оценка/);
  const stats=await page.evaluate(async()=>{
    function score(w,l){
      return mockScores({...courseState.exam,answers:mockForms[0].map((q,i)=>(i<w||i>=43&&i<43+l)?q.answer:null)});
    }
    const audio=new AudioContext(),durations=[];
    for(const q of mockForms.flat().filter(q=>q.sound)){
      const buffer=await audio.decodeAudioData(Uint8Array.from(atob(audioPayload(q.sound)),c=>c.charCodeAt(0)).buffer);
      if(!buffer.getChannelData(0).some(x=>Math.abs(x)>.01))throw Error(q.sound);
      durations.push(buffer.duration);
    }
    await audio.close();
    return [durations.length,Math.min(...durations),score(43,24).pass,score(13,24).pass,score(43,7).pass,score(14,8).pass,score(18,12).pass];
  });
  assert.equal(stats[0],72);assert(stats[1]>2);
  assert.deepEqual(stats.slice(2),[true,false,false,false,true]);
  await press('К выбору варианта');await press('Вариант 3');
  await press('はじめる');
  await page.waitForFunction(()=>courseState.exam.form===2&&!!courseState.exam.deadline);
  await expire(1);await press('はじめる');
  await page.waitForFunction(()=>!!courseState.exam.deadline);
  await expire(2);await press('はじめる');
  await page.waitForFunction(()=>!!courseState.exam.deadline);
  await expire(3);
  await press('К выбору варианта');await press('Начать без таймера');
  await page.waitForFunction(()=>courseState.exam?.order===1);
  assert.deepEqual(errors,[]);
  console.log('PASS punctuation, cues, 201 prompts, persisted timers, expiry, scoring, legacy, playback, decoded clips',stats[0]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
