const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
 const p=await b.newPage({serviceWorkers:'block',reducedMotion:'reduce'}),issues=[];
 p.on('pageerror',e=>issues.push(e.message));
 await p.route('http://lesson.test/**',r=>r.fulfill({path:'_site/index.html'}));
 await p.goto('http://lesson.test/#n5-topic-1');
 for(const width of [320,360,375,390,393,414,430,768,1024,1440,1920]){
 await p.setViewportSize({width,height:width>900?960:844});
 for(const theme of ['dark','light']){
 await p.evaluate(theme=>{displayPrefs.theme=theme;applyDisplay()},theme);
 for(const n of [6,20,24]){
 await p.evaluate(n=>location.hash='n5-topic-'+n,n);
 await p.waitForFunction(n=>lastPage==='n5-topic-'+n,n);
 const ok=await p.evaluate(()=>{
 document.querySelector('#ls-toggle').click();
 const brief=document.querySelector('#ls-list .ls-focus')?.innerText;
 document.querySelector('#ls-start').click();
 return !!brief&&document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('#nx-body').innerText.length>0;
 });
 if(!ok)issues.push([width,theme,n]);
 if(process.env.BOARD_SHOTS&&n===6&&[390,1440].includes(width))await p.screenshot({path:process.env.BOARD_SHOTS+'/'+width+'-'+theme+'.png'});
 }
 }
 }
 assert.deepEqual(issues,[]);console.log('PASS 11 widths × 2 themes × 3 lesson entries')
 }finally{await b.close()}
})()
