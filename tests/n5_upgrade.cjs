// Run with OLD_SITE pointing to the _site artifact of the preceding revision.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('fs'),path=require('path');
(async()=>{
 let site=process.env.OLD_SITE;assert(site&&fs.existsSync(path.join(site,'kana-sw.js')));
 const prefix='/japanese-learning/',types={html:'text/html; charset=utf-8',js:'application/javascript',json:'application/json',png:'image/png',webmanifest:'application/manifest+json'};
 const server=http.createServer((req,res)=>{
  const name=req.url.slice(prefix.length).split('?')[0]||'index.html';
  if(!req.url.startsWith(prefix)||!fs.readdirSync(site).includes(name))return res.writeHead(404).end();
  res.setHeader('content-type',types[name.split('.').pop()]);res.setHeader('cache-control','no-store');fs.createReadStream(path.join(site,name)).pipe(res)
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const c=await b.newContext(),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+server.address().port+prefix+'#n5-topic-1');
  await p.waitForFunction(()=>navigator.serviceWorker.controller);
  await p.locator('#practice .menu button').first().click();
  const old=await p.evaluate(async()=>({cache:await caches.keys(),data:snapshot()}));
  assert.equal(old.cache.length,1);site='_site';
  await p.evaluate(async()=>{
    const changed=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(),{once:true}));
    await (await navigator.serviceWorker.ready).update();await changed
  });
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated');
  const current=await p.evaluate(()=>caches.keys());
  assert.equal(current.length,1);assert.notEqual(current[0],old.cache[0]);
  assert(fs.readFileSync('_site/kana-sw.js','utf8').includes(current[0].split(':').pop()));
  await c.setOffline(true);await p.reload();
  assert.equal(await p.evaluate(()=>typeof n5Interactive),'object');
  await p.locator('[data-jump=unit-study]').click();await p.locator('#reference-toggle').click();await p.locator('.ix-unit a').first().waitFor();
  assert(await p.locator('#practice .menu button').first().isDisabled());
  await p.evaluate(data=>{validateBackup(data);restoreBackup(data)},old.data);
  assert.deepEqual(await p.evaluate(()=>snapshot().records),old.data.records);
  await p.evaluate(()=>location.hash='n5-life');await p.locator('.ix-case').first().click();
  await p.locator('.ix-spoken button').click();await p.waitForFunction(()=>playing?.audio?.currentTime>0);
  await p.evaluate(()=>n5Interactive.settings('translation',true));
  const now=await p.evaluate(()=>snapshot());
  const key='kana-n5-interactive-v1';
  assert(now.records[key].translation&&now.records[key].resume);
  await p.evaluate(d=>{localStorage.removeItem(ixKey);restoreBackup(d)},now);
  assert.deepEqual(await p.evaluate(()=>snapshot().records),now.records);
  await p.evaluate(d=>restoreBackup(d),old.data);
  assert.deepEqual(await p.evaluate(()=>snapshot().records[ixKey]),now.records[key]);
  assert(await p.evaluate(()=>{let d=snapshot();d.records[ixKey].resume.index=-1;try{restoreBackup(d)}catch{return true}return false}));
  assert.deepEqual(await p.evaluate(()=>snapshot().records[ixKey]),now.records[key]);
  await p.reload();await p.locator('#nx-body .choice').first().click();
  await p.locator('.ix-spoken button').click();await p.waitForFunction(()=>playing?.audio?.currentTime>0);
  const records=require('../src/n5-interactive-lines.json');
  const played=await p.evaluate(async keys=>{
    let n=0;
    for(const k of keys)for(const r of [1,.8]){
      const api=n5Interactive;
      api.say(k,null,null,r);
      const a=playing?.audio;
      if(!a||a.playbackRate!==r||!a.preservesPitch)throw Error(k);
      await new Promise((ok,fail)=>{
       const t=setTimeout(()=>fail(Error('offline '+k)),4000);
       a.addEventListener('playing',()=>{clearTimeout(t);ok()},{once:true})
      });
      if(!Number.isFinite(a.duration)||a.duration<=0)throw Error(k);
      n++
    }
    n5Interactive.stopSound();return n
  },Object.keys(records));
  assert.equal(played,2*Object.keys(records).length);console.log('offline starts',played);
  assert.deepEqual(errors,[]);console.log('PASS cache replacement, offline N5 progress, old and new backups, invalid data, scenario resume and audio')
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e.stack.slice(0,600));process.exit(1)})
