const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const page=await browser.newPage({viewport:{width:320,height:710}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const url=process.env.COMPARE_URL||'https://n5.test/audio-check.html';
  if(!process.env.COMPARE_URL)await page.route(url,r=>r.fulfill({path:path.resolve('_site/audio-check.html'),contentType:'text/html; charset=utf-8'}));
  await page.goto(url);await page.context().setOffline(true);
  for(const [index,count] of [10,15,37,17,15,5].entries()){
   await page.selectOption('#filter',{index});assert.equal(await page.locator('article').count(),count);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  await page.selectOption('#filter',{index:2});
  const total=await page.evaluate(async()=>{
    const ctx=new AudioContext(),buttons=[...document.querySelectorAll('article button')];
    for(const b of buttons){
     const prev=active?.audio;b.click();
     if(prev&&!prev.paused)throw Error('overlap');
     const d=await ctx.decodeAudioData(Uint8Array.from(atob(active.audio.src.split(',')[1]),c=>c.charCodeAt(0)).buffer);
     if(!d.getChannelData(0).some(x=>Math.abs(x)>.01))throw Error('silence')
    }
    await ctx.close();halt();return buttons.length
  });assert.equal(total,111);
  await page.selectOption('#filter',{index:0});
  for(const rate of ['1','0.8']){
   await page.selectOption('#speed',rate);
   for(const i of [0,1,2,3,4,5,6,7,8,9]){
    await page.locator('article .new').nth(i).click();
    await page.waitForFunction(speed=>active?.audio.currentTime>0&&active.audio.playbackRate===+speed,rate,{timeout:3500});
   }
  }
  await page.click('#stop');assert(await page.evaluate(()=>!active));assert.deepEqual(errors,[]);
  console.log('PASS 111 buttons, two speeds, no overlap, 320px and offline playback')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,350));process.exitCode=1})
