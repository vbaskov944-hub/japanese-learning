/* Pass OLD_SITE to test a real cached release before upgrading. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const approved=require('../src/n5-approved.json'),clips=require('../src/audio-clips.json');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 let dir=process.env.OLD_SITE||'_site';
 const server=http.createServer((req,res)=>{
  const name=path.basename(req.url.split('?')[0])||'index.html';
  const file=name==='japanese-learning'?'index.html':name;
  if(!fs.readdirSync(dir).includes(file))return res.writeHead(404).end();
  res.setHeader('content-type',file.endsWith('.js')?'application/javascript':file.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream');
  res.setHeader('cache-control','no-store');
  fs.createReadStream(path.join(dir,file)).pipe(res);
 });
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const p=await browser.newPage({viewport:{width:375,height:812}});
  const errors=[];p.on('pageerror',err=>errors.push(err.message));
  await p.addInitScript(()=>Object.defineProperty(window,'speechSynthesis',{value:undefined}));
  await p.goto('http://127.0.0.1:'+server.address().port+'/japanese-learning/#n5-topic-1');
  await p.waitForFunction(()=>navigator.serviceWorker.controller);
  await p.locator('#practice .menu button').first().click();
  // DOM measurements can be saved on pagehide. Compare persisted learning state
  // separately from the transient scroll and expanded panels.
  const learningState=()=>p.evaluate(()=>{
   const records=snapshot().records;
   for(const v of Object.values(records)){
    if(v?.last&&typeof v.last==='object'){
     for(const field of ['y','open','writing'])delete v.last[field];
    }
   }
   return records;
  });
  const state=await learningState();
  if(process.env.OLD_SITE){
   const old=await p.evaluate(()=>caches.keys());
   assert.equal(old.length,1);dir='_site';
   await p.evaluate(async()=>{
    const reg=await navigator.serviceWorker.ready;
    const updated=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(true),{once:true}));
    await reg.update();await updated;
   });
   // controllerchange fires before the activate handler finishes removing old caches.
   await p.waitForFunction(()=>navigator.serviceWorker.controller.state==='activated');
   const keys=await p.evaluate(()=>caches.keys());
   assert.equal(keys.length,1);assert.notEqual(keys[0],old[0]);
  }
  await p.context().setOffline(true);await p.reload();
  assert.deepEqual(await learningState(),state);
  const hashes=await p.evaluate(async entries=>{
   const out=[];
   for(const a of entries)for(const k of a.keys){
    const data=Uint8Array.from(atob(await loadClip(audioPayload(k))),c=>c.charCodeAt(0));
    const hash=await crypto.subtle.digest('SHA-256',data);
    if(Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')!==a.sha256)out.push(k);
   }
   return out;
  },Object.values(approved));assert.deepEqual(hashes,[]);
  const registry=fs.readFileSync('docs/N5_AUDIO.jsonl','utf8').trim().split('\n').map(line=>JSON.parse(line));
  const excluded=new Set('きんじょ かりて たべた しめきり えんき ように そち だきょう はじめて しゅっぱつ のりかえます ついたら ゆうがた もどします かっておきました'.split(' '));
  const installed=registry.filter(r=>!excluded.has(r.key));
  assert.equal(installed.length,2761);
  assert.deepEqual(await p.evaluate(async rows=>{
    const wrong=[];
    for(const {key,sha256} of rows){
      const bytes=Uint8Array.from(atob(await loadClip(audioPayload(key))),c=>c.charCodeAt(0));
      const digest=await crypto.subtle.digest('SHA-256',bytes);
      if(Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')!==sha256)wrong.push(key);
    }
    return wrong;
  },installed),[]);
  const started=await p.evaluate(async keys=>{
   let count=0;
   for(const rate of [1,0.8]){
    n5PlaybackRate=rate;
    for(const k of keys){
     const old=playing?.audio;
     speak(k);
     const a=playing?.audio;
     if(!a||a.playbackRate!==rate||!a.preservesPitch||(old&&!old.paused))throw Error(k);
     await new Promise((ok,fail)=>{
      const timer=setTimeout(()=>fail(Error(k+' failed to play')),4000);
      a.addEventListener('playing',()=>{clearTimeout(timer);ok()},{once:true});
     });
     if(!Number.isFinite(a.duration)||a.duration<=0)throw Error(k+' duration');
     count++;
    }
   }
   stopSound();return count;
  },installed.map(entry=>entry.key));
  assert.equal(started,installed.length*2);
  console.log('Offline starts for new recordings:',started);
  for(const [route,rate] of [['hiragana',1],['katakana',0.8]]){
   await p.evaluate(r=>location.hash=r,route);await p.waitForFunction(r=>lastPage===r,route);
   const count=await p.evaluate(async({rate,expected})=>{
    n5PlaybackRate=rate;
    const keys=new Set();
    for(const b of document.querySelectorAll('table button[data-sound]')){
     const old=playing?.audio;
     b.click();
     const key=b.dataset.sound,a=playing.audio;
     if(!a||a.playbackRate!==rate||!a.preservesPitch||(old&&!old.paused))throw Error(key);
     await new Promise((ok,fail)=>{
      const timer=setTimeout(()=>fail(Error(key+' did not start')),4000);
      a.addEventListener('playing',()=>{clearTimeout(timer);ok()},{once:true});
     });
     if(a.src.split(',')[1]!==expected[key])throw Error(key+' wrong audio');
     keys.add(key);
    }
    stopSound();return keys.size;
   },{rate,expected:Object.fromEntries(Object.entries(clips).filter(([k])=>k.length===1))});
   assert.equal(count,71);
  }
  await p.evaluate(()=>location.hash='N5');
  await p.waitForFunction(()=>lastPage==='N5');
  const allLinks=await p.locator('#n5-audio-credits a[lang=ja]').evaluateAll(links=>links.map(a=>a.getAttribute('href')));
  const sources=[...Object.values(approved),...Object.values(require('../src/n5-interactive-human.json'))];
  assert.deepEqual(allLinks.sort(),sources.map(x=>x.url).sort());
  assert.deepEqual(errors,[]);console.log('PASS',installed.length,'bindings, 142 kana buttons, two rates, offline, credits, progress. Cache upgrade:',!!process.env.OLD_SITE);
 }finally{server.close();await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,480));process.exitCode=1});
