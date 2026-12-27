/* Run against tools/pages.py output, APPLE=1 for WebKit. */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const apple=!!process.env.APPLE;
 const b=await (apple?webkit:chromium).launch({executablePath:apple?process.env.WEBKIT:process.env.CHROMIUM});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000);
  await p.route('http://ux.test/**',r=>r.fulfill({path:'_site/'+(r.request().url().split('/').pop()||'index.html')}));
  await p.goto('http://ux.test/#home');
  const go=async k=>{await p.evaluate(k=>location.hash=k,k);await p.waitForFunction(k=>lastPage===k,k)};
  const targets=await p.locator('.toolbelt a').evaluateAll(nodes=>nodes.map(a=>[a.hash,a.getBoundingClientRect().bottom]));
  assert.deepEqual(targets.map(a=>a[0]),['#n5-lexicon','#n5-writing','#n5-lab','#n5-guide']);
  assert(targets.every(a=>a[1]<=740));
  await p.locator('.toolbelt a').last().click();
  const search=p.getByRole('searchbox');await search.fill('学校');
  await p.locator('.clear-query').click();assert.equal(await search.inputValue(),'');
  assert(await search.evaluate(e=>document.activeElement===e));await search.blur();
  await go('N5');assert.equal(await p.locator('#catalog>h2+.menu [data-status]').count(),24);
  assert.equal(await p.locator('a[aria-current=location]').getAttribute('href'),'#n5-topic-1');
  await go('n5-practice');assert.equal(await p.locator('.practice-list a').count(),13);
  assert(await p.locator('#catalog [data-audio-speed]').isHidden());
  await p.locator('.practice-list a[href="#n5-writing"]').click();await p.locator('.ink-unit').selectOption('7');
  console.log('PASS navigation, visible shortcuts, search reset, course and practice');
  const first=p.locator('.ink-grid svg').first();
  const box=await first.boundingBox();
  assert(box.width>=142&&box.y+box.height<770,JSON.stringify(box));
  if(!apple){
   const session=await p.context().newCDPSession(p);
   for(const [type,dx] of [['mousePressed',0],['mouseMoved',24],['mouseReleased',32]]){
    await session.send('Input.dispatchMouseEvent',{type,pointerType:'pen',x:box.x+25+dx,y:box.y+40+dx,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
   }
   await p.waitForSelector('.ink-lines path');
   await p.setViewportSize({width:844,height:390});assert.equal(await p.locator('.ink-lines path').count(),1);
   await p.setViewportSize({width:390,height:844});await p.locator('.ink-undo').click();
   assert.equal(await p.locator('.ink-lines path').count(),0);
   console.log('PASS emulated pen, rotation and undo')
  }
  await go('n5-topic-5');
  await p.locator('.quiz-jump').click();
  assert(await p.locator('details[open] [data-grammar-quiz]').first().evaluate(e=>e===document.activeElement&&e.getBoundingClientRect().top>=44));
  await go('n5-final');
  await p.locator('#n5-exam>label input').check();
  assert(await p.locator('.exam-notes').evaluate(e=>e.open));
  await p.locator('#n5-exam>label input').uncheck();
  console.log('PASS grammar jump and strict instructions');
  await go('n5-syntax-11');
  const mode=p.getByLabel('Формат',{exact:true});
  await mode.selectOption('dictate');
  const item=p.getByLabel('Задание практикума');
  await item.selectOption({index:1});
  await p.locator('#daily-nav a[href="#home"]:visible').click();await p.locator('.daily-start').click();
  await p.waitForSelector('#n5-syntax-practice');
  assert.equal(await mode.inputValue(),'dictate');
  assert.equal(await item.inputValue(),'1');
  await p.locator('textarea').fill('駅へバスで行きます。');
  await p.locator('.ime-box button').click();
  assert.match(await p.locator('.ime-box small').innerText(),/прослушайте/);
  console.log('PASS resume at dictation 2 with playback still required');
  await p.locator('textarea').focus();await p.setViewportSize({width:390,height:360});
  await p.waitForFunction(()=>['textarea','.ime-box button'].every(s=>{
   const r=document.querySelector(s).getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight
  }));
  assert(await p.locator('#daily-nav').isHidden());
  await p.locator('textarea').blur();await p.setViewportSize({width:390,height:844});
  assert(await p.locator('#daily-nav').isVisible());
  console.log('PASS reduced viewport, input and submit unobstructed');
  await p.setViewportSize({width:320,height:820});
  await p.evaluate(()=>{setPref('size',200);displayPrefs.japan=160;applyDisplay()});
  await go('N5');assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
  console.log('PASS 320px course with 200% text and 160% Japanese');
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
