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
  await go('n5-topic-'+n);await p.locator('#reference-toggle').click();const links=await p.locator('.ix-unit a').evaluateAll(as=>as.map(a=>a.hash));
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
 for(const w of [320,360,375,390,393,414,430,768,1024,1440])for(const theme of ['light','dark']){
  await p.setViewportSize({width:w,height:w===768?375:820});
  await p.evaluate(theme=>{displayPrefs.theme=theme;applyDisplay()},theme);
  for(let i=0;i<11;i++){
   await open(i);
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth+1),w+' / '+i);
   if(dir&&((w===320||w===1440)&&theme==="light"||w===390&&theme==="dark"))await p.screenshot({path:dir+'/'+w+'-'+i+'.jpg',quality:86,fullPage:true})
  }
 }
 console.log('10 widths, 2 themes, audio keys');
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
 await p.setViewportSize({width:375,height:720});
 await p.evaluate(async()=>{
  const a=n5Interactive,check=(ok,m)=>{if(!ok)throw new Error(m)};
  const good=()=>document.querySelector('#nx .good');
  a.openPage(1);
  a.lines.forEach(([s,w],i)=>{
    a.selfParse(i);
    const parts=n5Practice.sentences[i].parts;
    for(let j=0;j<w.length;j++)a.parseAnswer(syntaxDisplayRole(parts,j));
    check(good(),'self parse '+s);
    for(let j=0;j<w.length;j++){
     a.layers(i,j,true);a.token(j);check(good(),'layer '+s);
     check(!/undefined|NaN/.test(a.$('nx-body').innerText),'analysis '+s)
    }
  });
  a.openPage(2);
  for(let i=0;i<19;i++)for(let m of [1,2]){
    a.motion(i,0,m);a.nxFilmStep(1);a.nxFilmAnswer((a.st.fj+1)%a.st.fOrder.length);check(!good(),'wrong film');
    a.nxFilmAnswer(a.st.fj);check(good(),'right film '+i)
  }
  a.openPage(4);
  for(let i=0;i<25;i++){
    a.kana(i,2);const buttons=a.all('.mid .jp');const b=buttons.find(b=>b.textContent===a.st.target);
    check(b,'target '+i);b.click();check(good(),'find '+i)
  }
  a.pairMode(3);check(a.$('ix-ink').querySelector('svg'),'handwriting');
  a.openPage(5);
  for(const opt of document.querySelectorAll('#nx-body select:first-of-type option')){
    if(!isNaN(+opt.value))continue;
    a.st.location=opt.value;
    for(let m of [0,1,3,4,5,6]){
     a.room(m);const t=a.st.target;
     if(m===3)a.$('nx-recall').click();
     else if(m===5){
       check(a.all('[data-nx-part]').every(b=>b.disabled),'premature answer');
       await new Promise((ok,fail)=>{
         const timeout=setTimeout(()=>fail(Error('no room playback')),7000);
         a.$('nx-body').querySelector('.sound').addEventListener('clipstarted',()=>{clearTimeout(timeout);ok()},{once:true})
       });
       a.all('[data-nx-part]').sort((x,y)=>x.dataset.nxPart-y.dataset.nxPart).forEach(b=>b.click());
     }
     else if(m===6){a.$('nx-kb').value='違う';a.nxRoomAnswer();check(!a.st.solved,'wrong object')}
     else a.$('nx-prop-'+t).click();
     if([1,4,5].includes(m))check(a.st.solved,'room '+m+' '+opt.value)
    }
  }
  a.openPage(6);
  a.lines.forEach(([s],i)=>{
    a.memory(i,4);a.$('entry').value=s;a.checkMemory();check(good(),'memory '+s)
  });
  a.openPage(7);for(let i=0;i<13;i++){a.kanji(i,1);a.woodStep(2);check(a.$('ix-ink').querySelector('svg'),'kanji '+i)}
  a.openPage(8);for(let i=0;i<12;i++){
   a.rhythm(i);
   const options=[...a.$('ls-options').querySelectorAll('button')];
   check(options.every(x=>x.disabled)&&options.length>=2,'listen first '+i);
   a.$('nx-body').querySelector('.sound').dispatchEvent(new Event('clipstarted'));
   options.find(x=>x.textContent!==a.st.target).click();check(!good(),'reject wrong '+i);
   options.find(x=>x.textContent===a.st.target).click();check(good(),'listen '+i)
  }
  a.openPage(9);
  for(let i=0;i<20;i++)for(let f=0;f<(i<14?8:4);f++){
   a.nxVQuiz(i,f,0);check(a.all('button.jp').length>=2,'options '+i+' '+f);
   a.nxVAnswer(f);check(good(),'form '+i+' '+f);
   a.nxVQuiz(i,f,1);a.$('nx-v-answer').value='ですです';a.nxVAnswer();check(!good(),'wrong form')
  }
 });
 await p.evaluate(()=>{n5Interactive.openPage(6);n5Interactive.memory(0,4)});
 await p.fill('#entry',await p.evaluate(()=>n5Interactive.lines[0][0]));
 await p.dispatchEvent('#entry','keydown',{key:'Enter',isComposing:true});assert.equal(await p.locator('#nx .good').count(),0);
 await p.press('#entry','Enter');await p.locator('#nx .good').first().waitFor();
 await open(5);
 for(let drag of [false,true]){
  const [s,t]=await p.evaluate(()=>{const a=n5Interactive;a.room(7);a.$('nx-touch').scrollIntoView({block:'center'});return ['#nx-prop-'+a.st.target,'#nx-box-'+a.st.box]});
  if(drag)await p.dragAndDrop(s,t);else{await p.tap(s);await p.tap(t)}
  assert(await p.evaluate(()=>n5Interactive.st.solved),'move '+drag)
 }
 console.log('roles, film pairs, glyphs, handwriting, locations, tap/drag, memory, IME, listening contrasts, forms');
 assert.deepEqual(errors,[]);
 }finally{await b.close();site.close()}
})().catch(e=>{console.error(e.stack.slice(0,800));process.exit(1)})
