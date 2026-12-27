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
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
