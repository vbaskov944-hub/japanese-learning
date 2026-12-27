/* Run on the Pages build. APPLE=1 uses WebKit. All data is in an isolated profile. */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const apple=!!process.env.APPLE;
 const b=await (apple?webkit:chromium).launch({executablePath:apple?process.env.WEBKIT:process.env.CHROMIUM});
 try{
  const p=await b.newPage({viewport:{width:320,height:780},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('http://print.test/**',r=>r.fulfill({path:'_site/index.html',contentType:'text/html; charset=utf-8'}));
  await p.goto('http://print.test/#tables');
  const go=async k=>{await p.evaluate(k=>location.hash=k,k);await p.waitForFunction(k=>lastPage===k,k)};
  await p.locator('#catalog a[href="#hiragana"]').click();
  const reading=p.locator('.kana-key small').first();
  assert(await reading.isVisible());
  await p.getByLabel('Скрыть чтения').check();
  assert(await reading.isHidden());
  assert.equal(await p.locator('.kana-key:visible').count(),71);
  await p.locator('.script-switch a').click();
  await p.waitForSelector('.script-switch a[href="#hiragana"]');
  assert.equal(await p.locator('.kana-key span').first().textContent(),'ア');
  assert(await reading.isVisible());
  await go('n5-topic-1');
  const mode=p.getByLabel('Режим концентрации');
  const rail=p.locator('#daily-nav');
  await mode.check();assert(await rail.isHidden());
  await p.locator('[data-jump=practice]').click();
  await p.waitForFunction(()=>{const r=document.querySelector('#practice .menu button').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight});
  await mode.uncheck();assert(await rail.isVisible());
  await mode.check();await go('N5');assert(await rail.isVisible());
  assert.equal(await p.locator('.station').count(),24);
  await go('n5-topic-1');assert(!await mode.isChecked());
  await p.evaluate(()=>{
   const after=n=>{const d=new Date();d.setDate(d.getDate()+n);d.setHours(12,0,0,0);return d.getTime()};
   for(const [i,n] of [-1,0,1,6,7].entries()){
    const k='lesson:1:'+i;schedule(k,1,true);daily[k].due=after(n)
   }
  });
  const state=()=>p.evaluate(()=>JSON.stringify(daily));
  const before=await state();
  await go('n5-backup');
  assert.deepEqual(await p.locator('.week li b').allTextContents(),['2','1','0','0','0','0','1']);
  assert.equal(await state(),before);
  await p.emulateMedia({colorScheme:'dark'});
  await p.waitForSelector('html.night');
  await go('home');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth===320));
  assert.deepEqual(errors,[]);
  console.log('PASS script switching, recall, focus navigation, 24 stations, local review dates, unchanged SRS and system theme');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
