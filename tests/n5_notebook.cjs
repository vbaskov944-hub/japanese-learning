const {chromium,webkit,devices}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const apple=!!process.env.APPLE;
 const b=await (apple?webkit:chromium).launch({executablePath:apple?process.env.WEBKIT:process.env.CHROMIUM});
 try{
 const p=await b.newPage({...devices['iPhone 13'],deviceScaleFactor:1,colorScheme:apple?'dark':'light',serviceWorkers:'block'});
 p.setDefaultTimeout(14000);
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 const url=process.env.SITE||'http://ux.test/';
 if(!process.env.SITE)await p.route('http://ux.test/**',r=>/speech-[a-f0-9]+\.json$/.test(r.request().url())?r.fulfill({path:'_site/'+r.request().url().split('/').pop(),contentType:'application/json'}):r.fulfill({path:'_site/index.html',contentType:'text/html; charset=utf-8'}));
 await p.goto(url+'#n5-topic-3',{timeout:60000});
 await p.click('#unit-writing .ink-link');
 const q=s=>p.locator('.ink-'+s),select=(s,v)=>q(s).selectOption(s==='input'?{index:v}:String(v));
 await q('grid').waitFor();
 const count=()=>q('grid').locator('svg').count();
 const snap=async name=>{
   if(!process.env.SHOTS)return;
   await p.evaluate(()=>document.querySelector('.notebook,#n5-syntax-practice section,.beats').scrollIntoView());
   await p.waitForTimeout(140);await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'})
 };
 assert.equal(await q('unit').inputValue(),'3');
 console.log(await p.evaluate(()=>{
   const seen=new Set(),counts={};
   for(let i=1;i<=24;i++)for(const a of notebookItems(i)){
     if(seen.has(a.text)||!/^[ぁ-ヶー一-龯々、。]+$/.test(a.text)||!/[а-яё]/i.test(a.meaning)||!audioPayload(a.key)||isMoraAudio(a.key)||!/[a-z]/i.test(romanizeN5(a.reading))||!/[а-яё]/i.test(transcribeKana(a.reading))||/[一-龯]/.test(a.kana)||/か？/.test(a.text))throw Error(JSON.stringify(a));
     seen.add(a.text);counts[a.kind]=(counts[a.kind]||0)+1;
   }
   return counts;
 }));
 await select('task',1);assert.equal(await count(),2);await snap('word');
 const pad=q('grid').locator('svg').first();
 await pad.scrollIntoViewIfNeeded();
 const {x,y}=await pad.boundingBox();
 await p.mouse.move(x+26,y+20);await p.mouse.down();await p.mouse.move(x+38,y+74,{steps:10});await p.mouse.up();
 const strokes=q('lines').locator('path');
 assert.equal(await strokes.count(),1);
 await p.setViewportSize({width:844,height:390});assert.equal(await strokes.count(),1);
 await q('undo').click();assert.equal(await strokes.count(),0);
 await p.setViewportSize({width:390,height:844});
 const write=()=>p.evaluate(()=>{
   for(const pad of document.querySelectorAll('.ink-grid svg')){
     const r=pad.getBoundingClientRect();
     for(const [type,n] of [['pointerdown',28],['pointermove',44],['pointerup',69]]){
       pad.setPointerCapture=()=>{};
       pad.dispatchEvent(new PointerEvent(type,{pointerType:'pen',pointerId:5,isPrimary:true,clientX:r.left+n,clientY:r.top+n}));
     }
   }
 });
 await write();await q('erase').click();assert.equal(await strokes.count(),1);
 await q('clear').click();assert.equal(await strokes.count(),0);
 await select('unit',4);await select('task',2);assert.equal(await count(),4);
 await write();await q('check').click();assert(await q('grid').locator('.inspect').count());
 await p.click('[data-grade=again]');assert.match(await q('score').textContent(),/повторить 1/);
 await select('unit',9);await select('task',1);await q('kana').check();assert.equal(await count(),2);await q('kana').uncheck();
 await select('unit',11);await select('task',11);assert.equal(await count(),2);await snap('kanji');
 await select('unit',10);await select('task',1);assert.equal(await count(),3);
 await snap('mixed');
 await q('hide').click();await q('tip').click();
 await select('mode','memory');assert(!/食べ|たべ|табэ|tabe/.test(await p.locator('.notebook').innerText()));
 await write();await q('check').click();await p.click('[data-grade=yes]');
 await p.reload({timeout:60000});await select('unit',10);assert.match(await q('score').textContent(),/получилось 1/);
 assert.equal(await p.locator('.ink-mode option').count(),3);
 assert(await p.evaluate(()=>n5Topics.every((t,i)=>inkItems(i+1).every(a=>a.key&&audioPayload(a.key)&&!/[、。]/.test(a.text)&&['Слово','Кандзи','Повторение'].includes(a.kind)))));
 await select('unit',23);await select('task',3);
 for(const width of [320,360,390,430,768,1024,1440,1920]){
   await p.setViewportSize({width,height:844});
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.ink-grid svg')].every(e=>e.clientWidth>=92)),String(width));
 }
 // Composition checks
 await p.setViewportSize({width:390,height:844});
 const go=async k=>{await p.evaluate(k=>location.hash=k,k);await p.waitForFunction(k=>lastPage===k,k)};
 await go('n5-topic-4');assert.equal(await p.locator('.beat').count(),10);await snap('rhythm');
 const summary=await p.evaluate(()=>{
   const bank=composeBank(),seen=new Set(),counts={};
   for(const t of bank){
     if(!t.prompt||!t.reason||!t.unit||seen.has(t.id)||!t.text&&!t.answers?.length||t.text&&(!t.meaning||!t.key||!audioPayload(t.key)||isMoraAudio(t.key)||!romanizeN5(t.reading)||!transcribeKana(t.reading)))throw Error(JSON.stringify(t));
     seen.add(t.id);counts[t.kind]=(counts[t.kind]||0)+1;
   }
   for(const t of n5SyntaxTasks.filter(t=>t.mode==='tiles'))if(!t.equivalents.includes(t.choices.join('')))throw Error(t.id);
   return counts;
 });console.log(summary);assert.deepEqual(summary,{complete:20,change:9,repair:4,produce:42,dictate:49,free:9});
 await go('n5-topic-10');await p.locator('a[href="#n5-syntax-10"]').click();
 const panel=p.locator('#n5-syntax-practice'),mode=v=>panel.getByLabel('Формат',{exact:true}).selectOption(v);
 const area=panel.locator('textarea'),check=panel.locator('.ime-box button'),feedback=panel.locator('.compose-feedback');
 await mode('produce');
 assert(!/パン|食べ|たべ|табэ|tabema/.test(await panel.innerText()));
 await area.fill('pan');await check.click();assert(await check.isEnabled());
 await area.dispatchEvent('compositionstart');assert(await check.isDisabled());
 await area.fill('パンをたべます。');await area.press('Enter');assert.equal(await feedback.innerText(),'');
 await area.dispatchEvent('compositionend');await check.click();assert.match(await feedback.innerText(),/Верно/);
 await mode('dictate');assert(!/パン|食べ|たべ|табэ|tabema|хлеб/.test(await panel.innerText()));
 await panel.locator('[data-sound]').first().click();await p.waitForFunction(()=>playing?.audio?.currentTime>0);
 await area.fill('パンを食べます');await check.click();assert.match(await feedback.innerText(),/Верно/);await snap('dictate');
 await mode('free');await area.fill('朝ご飯を食べます。');await check.click();
 assert.match(await feedback.innerText(),/автоматически не оценивается/);
 await mode('change');await area.fill('食べました');await check.click();assert.match(await feedback.innerText(),/отличие/);
 await feedback.getByText('Ещё раз').click();await area.fill('たべます');await check.click();assert.match(await feedback.innerText(),/Верно/);
 await go('n5-syntax-11');
 for(const [kind,v] of [['repair','学校へ行きます。'],['repair','がっこうにいきます'],['complete','に'],['complete','へ'],['translation','バスで駅に行きます。']]){
   await mode(kind);await area.fill(v);await check.click();assert.match(await panel.innerText(),/Верно/);
   if(v==='学校へ行きます。')await snap('repair')
 }
 await mode('repair');await area.fill('学校を行きます');await check.click();assert.match(await feedback.innerText(),/Вместо/);
 await mode('blocks');const chips=panel.locator('section .row>button[lang=ja]');
 for(const word of ['バスで','駅へ','行きます'])await chips.getByText(word,{exact:true}).or(panel.getByRole('button',{name:word,exact:true})).first().click();
 await panel.getByRole('button',{name:'Проверить',exact:true}).click();assert.match(await panel.innerText(),/Верно/);
 for(const width of [320,360,390,430,768,1024,1440]){
   await p.setViewportSize({width,height:width===768?390:844});
   for(const k of ['n5-topic-4','n5-syntax-11','n5-writing']){
     await go(k);if(k.includes('syntax'))await mode('repair');
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' '+k)
   }
 }
 assert.deepEqual(errors,[]);console.log('Notebook OK')
 }finally{await b.close()}
})()
