const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
(async()=>{
 const b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});
 try{
 const p=await b.newPage({serviceWorkers:'block',reducedMotion:'reduce'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('http://lesson.test/**',r=>r.fulfill({path:'_site/index.html'}));
 await p.goto('http://lesson.test/#n5-practice');
 const links=p.locator('.ix-launch a');
 await links.first().waitFor();
 for(const width of [320,390,768,1440])for(const theme of ['dark','light']){
 await p.setViewportSize({width,height:840});
 await p.evaluate(t=>{displayPrefs.theme=t;applyDisplay()},theme);
 assert.equal(await links.count(),2);
 assert(await links.evaluateAll(xs=>xs.every(a=>a.offsetHeight>=48&&a.scrollWidth<=a.clientWidth+1&&getComputedStyle(a).textDecorationLine==='none')&&document.documentElement.scrollWidth<=innerWidth+1));
 if(process.env.SHOTS&&[390,1440].includes(width))await p.locator('.ix-launch').screenshot({path:process.env.SHOTS+'/'+width+theme+'.png'});
 }
 for(const [i,target] of ['#n5-interactive','#n5-life'].entries()){
 await links.nth(i).click();await p.waitForURL('**/'+target);
 await p.locator(i?'.ix-case':'#nx .tile').first().waitFor();
 await p.goBack();await links.first().waitFor()
 }
 await p.evaluate(()=>location.hash='n5-topic-1');
 await p.locator('#ls-toggle').click();assert.equal(await p.locator('#ls-list button:visible').count(),6);
 await p.locator('#ls-start').click();await p.locator('#nx-body .sound').first().waitFor();
 assert.deepEqual(errors,[]);console.log('PASS practice links, two themes, four widths, lesson launch');
 }finally{await b.close()}
})()
