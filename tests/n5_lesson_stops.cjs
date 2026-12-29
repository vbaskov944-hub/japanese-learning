const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});
 try{
 const errors=[],p=await b.newPage({serviceWorkers:'block',viewport:{width:375,height:844},reducedMotion:'reduce'});
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(15000);
 await p.route('http://lesson.test/**',r=>r.fulfill({path:'_site/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
 await p.goto('http://lesson.test/#n5-topic-1');
 const go=async n=>{await p.evaluate(n=>location.hash='n5-topic-'+n,n);await p.waitForFunction(n=>lastPage==='n5-topic-'+n,n)};
 const open=j=>p.locator('.ls-launch').nth(j).evaluate(b=>b.click());
 assert.equal(await p.locator('.ls-body #nx,.kana-strip .n5-transcription:visible').count(),0);
 await open(0);
 await p.locator('#nx-body .sound').click();
 await p.waitForFunction(()=>playing?.audio.currentTime>0);
 const target=await p.evaluate(()=>playing.reading);
 await p.locator('#ls-options button').filter({hasText:target}).click();
 await p.waitForSelector('#msg.good');
 assert.equal(await p.locator('#ls-count').textContent(),'1 / 6');
 await go(6);await open(3);
 await p.locator('#ls-options textarea').fill('バス');
 await p.locator('#ls-options textarea').press('Enter');
 assert.equal(await p.locator('#msg.good').count(),0);
 await p.locator('#nx-body .sound').click();
 await p.waitForFunction(()=>playing?.audio.currentTime>0);
 await p.locator('#ls-options textarea').press('Enter');await p.waitForSelector('#msg.good');
 await go(11);await open(0);
 for(const name of ['Прямо','В аптеку'])await p.locator('#ls-options').getByText(name).click();
 await p.waitForSelector('#msg.good');
 await go(16);await open(0);await p.locator('#ls-options button').first().click();await p.waitForSelector('#msg.bad');
 await p.locator('#ls-options button').nth(1).click();await p.waitForSelector('#msg.good');
 await go(1);assert.equal(await p.locator('#ls-count').textContent(),'1 / 6');
 for(let n=1;n<=24;n++){
 await go(n);assert.equal(await p.locator('.ls-launch').count(),6);
 for(let j=0;j<6;j++){
 await open(j);
 assert(await p.locator('.ls-body #nx-body').innerText());
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&validInteractive(n5Interactive.ix)))
 }}
 assert.deepEqual(errors,[]);console.log('PASS 144 lesson panels, hearing, dictation gate, route, retry and state')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
