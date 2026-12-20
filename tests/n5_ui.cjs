/* Run after tools/pages.py. OLD_SITE optionally points to the checkpoint Pages build. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const views=['home','N5','n5-topic-1','n5-topic-5','n5-topic-16','n5-topic-24','lesson1','tables','hiragana','katakana','kanji','words','n5-guide','n5-lexicon','n5-practice','n5-queue','n5-errors','n5-syntax','n5-lab','n5-bridge','n5-final','n5-history','n5-backup','n5-settings'];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const errors=[];
  const open=async dir=>{
   const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',colorScheme:'light'});
   p.on('pageerror',err=>errors.push(err.message));
   await p.route('https://ui.test/**',r=>r.fulfill({path:dir+'/index.html',contentType:'text/html; charset=utf-8'})); await p.goto('https://ui.test/');await p.waitForSelector('.daily-start');return p
  };
  const measure=async p=>p.evaluate(()=>[document.querySelector('.daily-start').getBoundingClientRect().top,performance.getEntriesByType('navigation')[0].loadEventEnd]);
  const data=async p=>hash(await p.evaluate(()=>[n5Topics,n5Content,courseLexicon,mockForms,lab,n5SyntaxTasks,examBank,n5ExampleReadings,n5Support.words,kanaRows,signs,n5Topics.map((_,i)=>lessonQuestions(i+1)),checkpoints.map(n=>checkpointQuestions(n))]));
  const bindings=async p=>p.evaluate(async()=>{
   const out={};
   for(const k of [...n5Topics.map((_,i)=>unitId(i+1)),'hiragana','katakana','kanji','n5-lexicon','n5-guide','n5-lab']){
    location.hash=k;while(lastPage!==k)await new Promise(r=>setTimeout(r,5));
    out[k]=[...document.querySelectorAll('#catalog [data-sound]')].map(b=>[b.dataset.sound,b.getAttribute('aria-label')]).sort()
   }
   return out
  });
  const p=await open('_site');console.log('new CTA top and load ms',await measure(p));
  if(process.env.OLD_SITE){
   const old=await open(process.env.OLD_SITE);
   console.log('old CTA top and load ms',await measure(old));
   const digest=await data(old);assert.equal(await data(p),digest);
   const before=await bindings(old),after=await bindings(p);
   for(const k in before)assert.equal(hash(after[k]),hash(before[k]),k);
   console.log('same structures and audio labels',digest,Object.values(before).flat().length);await old.close();
  }
  const go=async k=>{await p.evaluate(k=>location.hash=k,k);await p.waitForFunction(k=>lastPage===k,k)};
  await go('home');await p.locator('#ui-more').click();await p.locator('#ui-sheet a[href="#n5-settings"]').click();
  await p.waitForSelector('#daily-content select');
  await p.locator('#daily-content select').first().selectOption('dark');
  await p.locator('#daily-content select').nth(1).selectOption('140');
  for(const name of ['Переводы','Фуригана','Ромадзи','Русская транскрипция'])await p.getByRole('checkbox',{name,exact:true}).uncheck();
  await p.reload();await p.waitForSelector('#daily-content .jp-example');
  assert(await p.locator('html').evaluate(x=>x.classList.contains('night')));
  for(const s of ['.meaning','rt','.n5-romaji','.n5-transcription'])assert(await p.locator('#daily-content '+s).first().isHidden(),s);
  assert.equal(await p.locator('#daily-content select').nth(1).inputValue(),'140');
  if(process.env.CAPTURE)await p.screenshot({path:'docs/ux/after-settings-dark-390.png'});
  await p.locator('#daily-content select').first().selectOption('auto');
  await p.emulateMedia({colorScheme:'dark'});await p.waitForSelector('html.night');
  await p.emulateMedia({colorScheme:'light'});await p.waitForSelector('html:not(.night)');
  for(const name of ['Переводы','Фуригана','Ромадзи','Русская транскрипция'])await p.getByRole('checkbox',{name,exact:true}).check();
  await p.locator('#daily-content select').nth(1).selectOption('100');
  const gaps=[];
  for(const width of [360,390,768,1024,1440,1920]){
   await p.setViewportSize({width,height:844});
   const issues=await p.evaluate(async views=>{
    const missed=[];
    for(const k of views){
     location.hash=k;while(lastPage!==k)await new Promise(r=>setTimeout(r,4));
     if(document.documentElement.scrollWidth>innerWidth)missed.push([k,'width',document.documentElement.scrollWidth]);
     for(const a of document.querySelectorAll('#daily-nav a,#daily-nav button,.daily-start,.n5-unit-nav button,[data-speed]')){
      if(!a.offsetWidth)continue;
      if(a.offsetHeight<44||a.scrollWidth>a.clientWidth+2||parseFloat(getComputedStyle(a).fontSize)<10)missed.push([k,a.outerHTML.slice(0,55)])
     }
    }
    return missed
   },views);
   gaps.push(...issues.map(i=>[width,...i]))
  }
  console.log('layout exceptions',gaps.slice(0,8),gaps.length);assert.equal(gaps.length,0);
  await go('n5-topic-1');await p.locator('[data-jump=practice]').click();
  await p.waitForSelector('[data-jump=practice][aria-current=step]');
  await p.keyboard.press('1');await p.waitForSelector('#practice .right-choice');
  await p.keyboard.press('Enter');await p.waitForFunction(()=>questionIndex===1);
  await go('n5-guide');await p.evaluate(()=>scrollTo(0,740));await p.waitForTimeout(100);
  await p.locator('#daily-nav a[href="#n5-lexicon"]').click();await p.waitForSelector('#n5-lex');
  await p.goBack();await p.waitForFunction(()=>lastPage==='n5-guide'&&Math.abs(scrollY-740)<3);
  assert.deepEqual(errors,[]);console.log('PASS 144 layouts, keyboard, back, mobile menu, persisted settings, themes');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
