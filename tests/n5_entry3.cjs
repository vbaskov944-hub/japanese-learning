const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
 const p=await b.newPage({serviceWorkers:'block',reducedMotion:'reduce',viewport:{width:360,height:800}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('http://lesson.test/**',r=>r.fulfill({path:'_site/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
 await p.goto('http://lesson.test/#home');
 const hero=p.locator('.daily-start[data-continue]');
 await hero.waitFor();
 console.log('load ms',await p.evaluate(()=>Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd)));
 await hero.focus();await p.keyboard.press('Enter');
 await p.waitForFunction(()=>lastPage==='n5-topic-1');
 await p.focus('#ls-start');await p.keyboard.press('Enter');
 await p.waitForSelector('#nx-body');
 const dir=process.env.SHOTS;
 if(dir)await p.screenshot({path:dir+'/exercise.jpg',quality:90});
 for(const n of [20,1]){
 await p.evaluate(n=>location.hash='n5-topic-'+n,n);
 await p.waitForFunction(n=>lastPage==='n5-topic-'+n,n);
 await p.evaluate(()=>location.hash='home');
 await p.waitForFunction(()=>lastPage==='home');
 assert.equal(await hero.getAttribute('href'),'#n5-topic-'+n);
 assert.equal((await p.locator('.plan').innerText()).includes('По порядку курса'),n!==1);
 }
 assert.deepEqual(errors,[]);
 console.log('Keyboard, lesson launch, resume and sequential plan OK')
 }finally{await b.close()}
})()
