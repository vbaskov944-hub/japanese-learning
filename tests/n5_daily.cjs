const assert=require('node:assert/strict'),{chromium}=require('playwright'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
 try{
 const p=await browser.newPage({viewport:{width:360,height:780},offline:true}),url='https://daily.test/kana-start.html';
 await p.route(url,r=>r.fulfill({path:path.resolve(__dirname,'../kana-start.html'),contentType:'text/html; charset=utf-8'}));
 await p.addInitScript(()=>Object.defineProperty(speechSynthesis,'getVoices',{value:()=>[]}));
 const errors=[];p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
 p.setDefaultTimeout(5000);
 const go=async k=>{await p.goto(url+'#'+k);await p.waitForFunction(k=>lastPage===k,k)};
 const press=name=>p.getByRole('button',{name,exact:true}).first().click();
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
 await go('n5-topic-1');await answer(false);await press('Повторить ошибки · 4');await answer(true);await p.reload();
 assert.match(await p.locator('#practice').innerText(),/4 из 4/);
 assert.equal(await p.evaluate(()=>pendingErrors(courseState.lessons[1],lessonQuestions(1)).length),0);
 await go('n5-review-6');await p.locator('#practice .menu button').first().click();await p.locator('#practice>button').last().click();await p.reload();
 assert.match(await p.locator('#practice').innerText(),/2 из 6/);
 console.log('PASS particles, tense, retries, checkpoints');
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
