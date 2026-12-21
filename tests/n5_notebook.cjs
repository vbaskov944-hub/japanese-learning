const {chromium,webkit,devices}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const apple=!!process.env.APPLE;
 const b=await (apple?webkit:chromium).launch({executablePath:apple?process.env.WEBKIT:process.env.CHROMIUM});
 try{
 const p=await b.newPage({...devices['iPhone 13'],deviceScaleFactor:1,colorScheme:apple?'dark':'light',serviceWorkers:'block'});
 p.setDefaultTimeout(6000);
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
   await p.evaluate(()=>document.querySelector('.notebook').scrollIntoView());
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
 await select('unit',10);await select('task',3);assert.equal(await count(),8);
 await snap('sentence');
 await q('hide').click();await q('tip').click();
 for(const mode of ['memory','translate','dictate']){
   await select('mode',mode);
   assert(!/パン|食べ|たべ|табэ|tabema/.test(await p.locator('.notebook').innerText()));
   if(mode==='dictate'){
     await q('sound').click();
     await p.waitForFunction(()=>playing?.audio?.currentTime>0);
     assert(await p.locator('#n5-player').isHidden());
     await snap('dictate');
   }
 }
 await select('mode','translate');await select('input',1);
 const area=p.locator('textarea');
 await area.dispatchEvent('compositionstart');assert(await q('check').isDisabled());
 await area.fill('パンをたべます。');await area.dispatchEvent('compositionend');await q('check').click();
 assert.match(await q('result').innerText(),/совпадает/);
 await p.click('[data-grade=yes]');await select('mode','free');await area.fill('朝ご飯を食べます。');await q('check').click();
 assert.match(await q('result').innerText(),/грамматики нет/);
 await p.click('[data-grade=yes]');await select('input',0);await q('add').click();assert.equal(await count(),12);
 await p.reload({timeout:60000});await select('unit',10);assert.match(await q('score').textContent(),/получилось 2/);
 await select('unit',23);await select('task',3);
 for(const width of [320,360,390,430,768,1024,1440,1920]){
   await p.setViewportSize({width,height:844});
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.ink-grid svg')].every(e=>e.clientWidth>=92)),String(width));
 }
 assert.deepEqual(errors,[]);console.log('Notebook OK')
 }finally{await b.close()}
})()
