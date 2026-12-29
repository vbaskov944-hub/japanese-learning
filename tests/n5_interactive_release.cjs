// Run against HTTPS Pages, or a local web server serving _site/ before publication.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1.5,reducedMotion:'reduce'}),errors=[];
 p.setDefaultTimeout(25000);
 p.on('pageerror',e=>errors.push(e.message));
 const url=process.env.SITE||'http://127.0.0.1:3086/';
 const response=await p.goto(url+'#n5-practice',{waitUntil:'domcontentloaded'});
 assert.equal(response.status(),200);
 assert((await response.body()).equals(fs.readFileSync('_site/index.html')),'expected Pages build');
 await p.locator('.ix-launch a').first().click();await p.locator('#nx .tile').first().waitFor();
 const dir=process.env.SCREENS,shot=async name=>{
   if(!dir)return;
   fs.mkdirSync(dir,{recursive:true});
   await p.screenshot({path:path.join(dir,name+'.jpg'),quality:90})
 };
 await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:180000});
 console.log(await p.evaluate(()=>caches.keys()));
 assert(await p.evaluate(async sw=>(await (await fetch('./kana-sw.js',{cache:'no-store'})).text())===sw,fs.readFileSync('_site/kana-sw.js','utf8')));
 await shot('practice');
 const meta=await p.evaluate(()=>Object.entries(n5Interactive.ixLines).map(([ja,[kana,ru,key]])=>({ja,kana,ru,romaji:romanizeN5(kana),transcription:transcribeKana(kana),key})));
 for(const r of meta){assert(r.transcription&&r.romaji&&r.key,r.ja);assert(!/undefined|NaN/.test(r.romaji+r.transcription))}
 if(process.env.IX_INDEX)fs.writeFileSync(process.env.IX_INDEX,meta.map(row=>JSON.stringify(row)).join('\n')+'\n');
 await p.context().setOffline(true);await p.reload();
 await p.getByRole('button',{name:'Живая грамматика'}).click();await shot('motion');
 await p.evaluate(()=>{n5Interactive.openPage(4);n5Interactive.kana(9,3)});
 await p.locator('#ix-ink .ink-grid svg').first().tap();await p.locator('#ix-check').click();
 await p.locator('#ix-ink [role=status]').first().waitFor();await shot('ink');
 await p.evaluate(()=>n5Interactive.openPage(5));await shot('room');
 await p.evaluate(()=>{n5Interactive.say('東京')});await p.waitForFunction(()=>playing?.audio?.currentTime>0);
 await p.evaluate(()=>location.hash='n5-life');await p.locator('.ix-case').first().waitFor();
 await p.evaluate(()=>n5Interactive.startLife('cafe-1'));
 await shot('cafe');
 await p.locator('.ix-spoken button').click();await p.waitForFunction(()=>playing?.audio?.currentTime>0);
 await p.locator('[data-ix-option="0"]').click();await p.locator('#ix-reply .result').waitFor();
 await p.reload();await p.locator('#nx-body .choice').first().click();
 assert.equal(await p.evaluate(()=>n5Interactive.st.index),1);
 await p.evaluate(()=>{displayPrefs.theme='dark';applyDisplay();n5Interactive.startLife('job-4')});await shot('interview');
 assert.deepEqual(errors,[]);console.log('PASS exact release, worker, offline handwriting, new natural and synthetic speech, cafe and saved step')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,600));process.exit(1)})
