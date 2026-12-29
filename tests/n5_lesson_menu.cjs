const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});
 try{
 const errors=[],p=await b.newPage({serviceWorkers:'block',viewport:{width:process.env.APPLE?320:375,height:844},reducedMotion:'reduce'});
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(9000);
 if(!process.env.SITE)await p.route('http://lesson.test/**',r=>r.fulfill({path:'_site/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
 await p.goto((process.env.SITE||'http://lesson.test/')+'#n5-topic-9');
 for(let i=0;i<24;i++){
 const n=(8+i)%24+1;
 await p.evaluate(n=>location.hash='n5-topic-'+n,n);
 await p.waitForFunction(n=>lastPage==='n5-topic-'+n,n);
 const launch=p.locator('#ls-start');
 assert(await launch.isVisible(),'lesson '+n);
 assert(await p.locator('#ls-toggle').evaluate(b=>b.offsetHeight<50&&b.scrollWidth<=b.clientWidth));
 assert.equal(await launch.innerText(),'Начать');
 await p.locator('#ls-toggle').click();
 assert.equal(await p.locator('#ls-list button:visible').count(),6);
 if(i===0&&process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/menu.png'});
 await launch.click();
 assert(await p.locator('#stop-0 #nx-body').isVisible());
 if(i===0&&process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/room.png'});
 await p.locator('#ls-toggle').click();
 await p.locator('#ls-list button').nth(2).click();
 assert(await p.locator('#stop-2 #nx-body').isVisible());
 assert.equal(await p.locator('#ls-count').textContent(),'0 / 6');
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 assert.deepEqual(errors,[]);console.log('PASS 24 lesson menus, launch, direct selection, no false credit')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
