const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const page=await browser.newPage({viewport:{width:320,height:710}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const url=process.env.COMPARE_URL||'https://n5.test/audio-check.html';
  if(!process.env.COMPARE_URL)await page.route(url,r=>r.fulfill({path:path.resolve('_site/audio-check.html'),contentType:'text/html; charset=utf-8'}));
  await page.goto(url);await page.context().setOffline(true);
  const [size,total,live]=await page.evaluate(()=>[rows.length,all.length,all.filter(o=>o.url).length]);
  assert.equal(size,196);assert.equal(live,105);assert.equal(total,406);
  assert.equal(await page.evaluate(()=>new Set(all.map(o=>o.id)).size),total);
  assert.deepEqual(await page.evaluate(()=>rows.slice(0,5).map(r=>r.jp)),['く','む','め','も','あお']);
  const filter=i=>page.selectOption('#filter',{index:i});
  const words=require('../tools/compare/kokoro-review.json').filter(x=>x.group===1).length;
  for(const [index,count] of [size,161,23,15,72,36+words,88-words,104,25,60].entries()){
   await filter(index);assert.equal(await page.locator('#item option').count(),count);
  }
  await filter(0);
  await page.evaluate(()=>{
   window.active=new Set();window.overlap=false;
   const start=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    for(const a of active)if(a!==this&&!a.paused&&!a.ended)overlap=true;
    active.add(this);return start.call(this);
   };
  });
  let played=0;
  for(let i=0;i<size;i++){
   await page.selectOption('#item',{index:i});
   await page.waitForFunction(()=>[...document.querySelectorAll('article span')].every(s=>s.textContent.endsWith(' с')),null,{timeout:4000});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const cards=page.locator('article');
   for(const rate of ['1','0.8']){
    await page.selectOption('#speed',rate);
    for(let n=0;n<await cards.count();n++){
     const card=cards.nth(n);
     await card.locator('.play').click();
     await page.waitForFunction(([speed,k])=>player?.currentTime>0&&player.playbackRate===+speed&&player.preservesPitch&&
      player.src.split(',')[1]===(current.options[k]||rows.flatMap(r=>r.options).find(o=>o.id===current.reference)).audio,[rate,n],{timeout:3500});
     if(i===0&&n===0)await page.waitForFunction(()=>!player,null,{timeout:3500});
     played++;
    }
   }
  }
  assert.equal(played,(total+3)*2);
  await page.click('#stop');assert(await page.evaluate(()=>!player&&!overlap));
  await page.setViewportSize({width:1100,height:850});
  await page.selectOption('#item','く');
  const first=page.locator('article').first();
  assert.equal(await first.locator('.rates [aria-pressed=true]').textContent(),'Неестественно');
  await first.locator('.rates button').nth(2).click();
  await first.locator('.rates button').nth(1).click();
  await first.locator('.best').click();await page.locator('.best').nth(1).click();
  await first.locator('input').fill('チェック <img>');
  assert.equal(await page.locator('.best[aria-pressed=true]').count(),1);
  assert.equal(await page.locator('#progress').evaluate(p=>p.value),88);
  await page.click('#next');assert.equal(await page.innerText('#title'),'む · ム');
  await filter(2);assert.equal(await page.innerText('#title'),'く · ク');
  await page.context().setOffline(false);
  await page.reload();await page.context().setOffline(true);
  assert.equal(await first.locator('input').inputValue(),'チェック <img>');
  const download=page.waitForEvent('download');await page.click('#export');
  const file=await download;assert.equal(file.suggestedFilename(),'AUDIO_FEEDBACK.json');
  const feedback=JSON.parse(require('node:fs').readFileSync(await file.path()));
  assert.equal(feedback.records.length,total);assert(!feedback.records.some(o=>o.audio));
  assert.equal(feedback.records[0].grade,'Неестественно');assert(feedback.records[1].best);
  await first.locator('.rates button').first().click();
  await page.setInputFiles('#key',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('не подходит'));
  assert.equal(await first.locator('.rates [aria-pressed=true]').textContent(),'Хорошо');
  page.once('dialog',d=>d.accept());await page.setInputFiles('#key',await file.path());
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('импортированы'));
  assert.equal(await first.locator('.rates [aria-pressed=true]').textContent(),'Неестественно');
  assert.equal(await page.locator('article img').count(),0);
  await filter(8);
  await page.selectOption('#voice','Mei');
  assert.equal(await page.locator('#item option').count(),23);
  await page.selectOption('#voice','');
  assert.equal(await page.innerText('#title'),'ちゃ · チャ');
  assert.equal(await page.locator('#progress').evaluate(p=>p.value),0);
  for(const b of await page.locator('.rates button:first-child').all())await b.click();
  await page.click('#next');assert.equal(await page.innerText('#title'),'七');
  assert.equal(await page.locator('#item option').count(),24);
  await filter(1);assert.equal(await page.locator('#item option').count(),160);
  await page.context().setOffline(false);
  await page.goto(url+'#new');await page.reload();
  assert.equal(await page.locator('#filter').evaluate(s=>s.selectedIndex),8);
  assert.equal(await page.locator('#item option').count(),24);
  assert.equal(await page.locator('#progress').evaluate(p=>p.value),1);
  await filter(9);
  assert.equal(await page.locator('#item option').count(),60);
  assert.equal(await page.locator('article').count(),2);
  assert(await page.evaluate(()=>rows.filter(r=>r.options.some(o=>o.batch)).every(r=>r.options.length===2&&!r.control)));
  await first.locator('.rates button').first().click();await page.click('#next');
  assert.equal(await page.locator('#item option').count(),59);
  await filter(0);
  for(const source of ['Fukujinzuke','Другие носители','Kokoro','Прежняя озвучка']){
    await page.selectOption('#source',{label:source});
    assert(await page.locator('#item option').count()>0,source);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS',{size,total,live,played},'offline playback, ratings, persistence, filters, import/export');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1})
