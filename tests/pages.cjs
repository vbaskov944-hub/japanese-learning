const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const base='/japanese-learning/';
 const types={'json':'application/json','html':'text/html; charset=utf-8','js':'application/javascript','webmanifest':'application/manifest+json','png':'image/png'};
 let attempts=0;
 const pack=fs.readdirSync('_site').find(n=>n.startsWith('speech-'));
 const server=http.createServer((req,res)=>{
  const name=req.url.slice(base.length)||'index.html';
  if(!req.url.startsWith(base)||!fs.readdirSync('_site').includes(name))return res.writeHead(404).end();
  if(name===pack&&++attempts===1)return res.writeHead(503).end();
  res.setHeader('content-type',types[name.split('.').pop()]);fs.createReadStream('_site/'+name).pipe(res)
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+base;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const c=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2}),p=await c.newPage(),errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  assert(fs.statSync('_site/index.html').size<2500000);
  await p.goto(url+'start.html#n5-topic-1');
  await p.locator('[data-jump=practice]').click();await p.locator('#practice .menu button').first().waitFor();await p.locator('[data-jump=unit-study]').click();
  await p.locator('button[data-sound="あ"]:visible').first().click();
  await p.waitForFunction(()=>playing?.audio.currentTime>0);
  await p.goto(url);await p.waitForFunction(()=>navigator.serviceWorker.controller!==null);
  assert.equal(await p.evaluate(async()=>(await navigator.serviceWorker.ready).scope),url);
  const manifest=await p.evaluate(async()=>await (await fetch(document.querySelector('link[rel=manifest]').href)).json());
  assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./');
  for(const item of manifest.icons)assert(await p.evaluate(async k=>!!await caches.match(new URL(k,location.href)),item.src));
  const go=async k=>{await p.evaluate(k=>location.hash=k,k);await p.waitForFunction(k=>lastPage===k,k)};
  if(process.env.CAPTURE){
   for(const k of ['home','n5-topic-5','n5-lexicon']){
    await go(k);
    if(k==='n5-lexicon'){await p.getByRole('searchbox').fill('目覚まし時計');await p.locator('.lab-example').first().waitFor();await p.locator('#n5-lex').evaluate(e=>e.scrollIntoView())}
    await p.screenshot({path:'docs/screenshots/'+k+'.png'})
   }
  }
  await c.setOffline(true);
  await go('n5-topic-1');await p.locator('[data-jump=practice]').click();await p.locator('#practice .menu button').first().click();await p.reload();
  assert(await p.locator('#practice .menu button').first().isDisabled());
  await p.locator('button[data-sound="あ"]:visible').first().click();await p.waitForFunction(()=>playing?.audio.currentTime>0);
  await p.evaluate(()=>speak('mock-39'));
  await p.waitForFunction(()=>playing?.reading==='mock-39'&&playing.audio.currentTime>0);
  await go('n5-backup');
  const data=await p.evaluate(()=>snapshot());
  const file=process.env.OLD_BACKUP?fs.readFileSync(process.env.OLD_BACKUP):Buffer.from(JSON.stringify(data));
  await p.locator('input[type=file]').setInputFiles({name:'old.json',mimeType:'application/json',buffer:file});
  await Promise.all([p.waitForEvent('load'),p.getByText('Подтвердить замену',{exact:true}).click()]);
  assert.deepEqual(await p.evaluate(()=>snapshot().records),JSON.parse(file).records);
  assert.deepEqual(errors,[]);assert(attempts>=2);console.log('PASS transient 503 retry');
  console.log('PASS project path, scope, icons, offline reload, audio, lesson and backup import')
 } finally{await browser.close();server.close()}
})().catch(err=>{console.error(err.message.slice(0,350));process.exitCode=1})
