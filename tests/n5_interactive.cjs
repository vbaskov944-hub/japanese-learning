const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),http=require('http'),fs=require('fs'),path=require('path');
(async()=>{
 const site=http.createServer((req,res)=>{
  const f=path.basename(req.url.split('?')[0])||'index.html';
  if(!fs.existsSync('_site/'+f))return res.writeHead(404).end();
  res.setHeader('content-type',f.endsWith('.html')?'text/html; charset=utf-8':'application/json');fs.createReadStream('_site/'+f).pipe(res)
 });
 await new Promise(resolve=>site.listen(0,'127.0.0.1',resolve));
 const apple=!!process.env.APPLE;
 const b=await (apple?webkit:chromium).launch({executablePath:apple?process.env.WEBKIT:process.env.CHROMIUM,args:apple?[]:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
 try{
 const errors=[],p=await b.newPage({viewport:{width:375,height:815},serviceWorkers:'block',reducedMotion:'reduce',isMobile:true,hasTouch:true});
 const dir=process.env.IX_CAPTURE;
 if(dir)fs.mkdirSync(dir,{recursive:true});
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(7500);
 const click=s=>p.locator(s).first().click(),go=async h=>{await p.evaluate(h=>location.hash=h,h);await p.waitForFunction(h=>lastPage===h,h)};
 const open=i=>p.evaluate(i=>n5Interactive.openPage(i),i);
 await p.goto('http://127.0.0.1:'+site.address().port+'/#n5-practice');
 await click('.ix-launch a[href="#n5-interactive"]');await p.locator('#nx .tile').first().waitFor();
 for(let n=1;n<=24;n++){
  await go('n5-topic-'+n);const links=await p.locator('.ix-unit a').evaluateAll(as=>as.map(a=>a.hash));
  assert(links.length,'lesson '+n);
  for(const h of links){
   await go(h.slice(1));assert.equal(await p.evaluate(()=>n5Interactive.sourceUnit),n);
   assert(await p.locator('#nx-body').innerText());assert(await p.locator('#nx-top a[href="#n5-topic-'+n+'"]').count());
  }
  await click('#nx-top a');await p.locator('.ix-unit a').first().waitFor();
 }
 console.log('24 lesson entry points and returns');
 await go('n5-interactive');
 const missing=await p.evaluate(keys=>{const a=n5Interactive;return [...new Set(keys.concat(a.lines.map(x=>x[0]),a.pairs.flatMap(([s,,w])=>w||[...s])))].filter(k=>!audioPayload(a.resolveAudio(k)))},Object.keys(require('../src/n5-interactive-lines.json')));
 assert.deepEqual(missing,[]);
 for(const [w,theme] of [[320,'light'],[390,'dark'],[1280,'light']]){
  await p.setViewportSize({width:w,height:820});
  await p.evaluate(theme=>{displayPrefs.theme=theme;applyDisplay()},theme);
  for(let i=0;i<11;i++){
   await open(i);
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth+1),w+' / '+i);
   if(dir)await p.screenshot({path:dir+'/'+w+'-'+i+'.jpg',quality:86,fullPage:true})
  }
 }
 console.log('3 widths, 2 themes, audio keys');
 await open(3);
 for(let r of [.8,1]){
  await p.locator('#slow').setChecked(r===.8);await click('#orig');
  await p.waitForFunction(r=>playing?.audio?.currentTime>0&&playing.audio.playbackRate===r,r);
 }
 if(!apple){
  await click('#nx-record');await p.waitForFunction(()=>n5Interactive.record?.state==='recording');await p.waitForTimeout(600);await click('#nx-record');
  await p.evaluate(()=>{window.replayed=false;document.addEventListener('playing',()=>window.replayed=true,true);const play=Audio.prototype.play;Audio.prototype.play=function(){this.addEventListener('timeupdate',()=>{if(this.src.startsWith('blob:')&&this.currentTime>0)window.replayed=true});return play.call(this)}})
  await click('#own button');await p.waitForFunction(()=>window.replayed);await open(3);assert.equal(await p.evaluate(()=>n5Interactive.link),'');
 }
 await p.evaluate(()=>Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>{throw new Error('denied')}}}));
 await click('#nx-record');await p.waitForSelector('#nx .bad');assert(await p.locator('#orig').isEnabled());
 console.log('both rates, denied permission'+(apple?'':', virtual mic and replay'));
 assert.deepEqual(errors,[]);
 }finally{await b.close();site.close()}
})().catch(e=>{console.error(e.stack.slice(0,800));process.exit(1)})
