const {chromium,webkit,devices}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http');
(async()=>{
 const server=http.createServer((req,res)=>{
  const file=req.url.slice(1)||'index.html';
  if(!fs.readdirSync('_site').includes(file))return res.writeHead(404).end();
  res.setHeader('content-type',file.endsWith('html')?'text/html; charset=utf-8':'application/json');
  fs.createReadStream('_site/'+file).pipe(res)
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
 for(const engine of [webkit,chromium]){
  const browser=await engine.launch({executablePath:engine===webkit?process.env.WEBKIT:process.env.CHROMIUM});
  try{
   const p=await browser.newPage({...devices['iPhone 13'],deviceScaleFactor:1,serviceWorkers:'block',ignoreHTTPSErrors:true});
   const errors=[];p.on('pageerror',err=>errors.push(err.message));
   const go=async k=>{await p.evaluate(k=>location.hash=k,k);await p.waitForFunction(k=>lastPage===k,k)};
   await p.goto((process.env.SITE||'http://127.0.0.1:'+server.address().port+'/')+'#n5-topic-2');
   await p.waitForSelector('.kana-grid');
   for(const colorScheme of ['dark','light']){
    await p.emulateMedia({colorScheme});
    for(const width of (process.env.SITE?[390]:[320,360,390,430])){
     await p.setViewportSize({width,height:844});
     for(const k of ['n5-topic-1','n5-topic-2','n5-topic-3','n5-topic-6','hiragana','katakana','n5-topic-5','n5-lexicon','n5-topic-16']){
      await go(k);
      const failures=await p.evaluate(()=>{
       const issues=[];
       document.querySelectorAll('.kana-group').forEach(d=>d.open=true);
       if(document.documentElement.scrollWidth>innerWidth)issues.push('overflow');
       if(document.querySelector('.kana-group summary button,.recall .n5-hint'))issues.push('duplicate');
       for(const row of document.querySelectorAll('.kana-grid,table[aria-label="Знаки по рядам"] tr')){
        const keys=[...row.querySelectorAll('.kana-key')];
        if(new Set(keys.map(b=>b.offsetTop)).size!==1)issues.push('wrap');
        for(const b of keys)if(b.offsetWidth<44||b.scrollWidth>b.clientWidth+1||b.querySelectorAll('small').length!==2)issues.push(b.textContent)
       }
       return issues
      });
      assert.deepEqual(failures,[],k+' '+width+' '+failures);
     }
    }
    await go('n5-topic-2');await p.setViewportSize({width:390,height:844});
    await p.locator('.kana-strip').evaluate(e=>e.scrollIntoView());
    if(process.env.CAPTURE)await p.screenshot({path:'/tmp/'+engine.name()+colorScheme+'.png'});
    await p.locator('.recall-switch input').check();
    assert(await p.locator('.kana-grid small').first().isHidden());
    await p.locator('.recall summary').first().click();assert(await p.locator('.recall details p').first().isVisible());
    await p.locator('.recall-switch input').uncheck();
   }
   console.log(engine.name(),'layouts OK',errors);
   for(const rate of ['1','0.8']){
    await p.locator('#catalog [data-speed]').selectOption(rate);
    await p.locator('.kana-grid [data-sound="か"]').click();
    await p.waitForFunction(rate=>playing?.audio?.currentTime>0&&playing.audio.playbackRate===+rate,rate,{timeout:8000});
    assert(await p.locator('#n5-player').isHidden());
    await p.waitForFunction(()=>playing?.audio?.ended)
   }
   await go('n5-topic-1');
   await p.locator('#unit-study button[data-sound="こんにちは"]').first().click();
   await p.waitForFunction(()=>playing?.audio?.currentTime>0);
   await p.waitForFunction(()=>playing.audio.ended&&n5Player.hidden);
   await go('n5-topic-23');await p.locator('button[data-sound="example-23"]').first().click();
   await p.waitForFunction(()=>playing?.audio?.currentTime>0);
   await p.waitForFunction(()=>!n5Player.hidden&&playing.control.getBoundingClientRect().bottom<=n5Player.getBoundingClientRect().top);
   await p.locator('[data-media=toggle]').click();await p.waitForFunction(()=>playing.audio.paused);
   await p.locator('.fold-player').click();assert(await p.locator('[data-media=restart]').isHidden());
   await p.locator('.fold-player').click();assert(await p.locator('[data-media=restart]').isVisible());
   await p.locator('[data-media=restart]').click();await p.waitForFunction(()=>!playing.audio.paused);
   await p.locator('[data-media=stop]').click();assert(await p.locator('#n5-player').isHidden());
   assert.deepEqual(errors,[]);console.log(engine.name(),'audio OK')
  }finally{await browser.close()}
 }
 }finally{server.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
