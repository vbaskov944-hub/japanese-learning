/* Run on the Pages build. APPLE=1 uses WebKit. All data is in an isolated profile. */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const apple=!!process.env.APPLE;
 const b=await (apple?webkit:chromium).launch({executablePath:apple?process.env.WEBKIT:process.env.CHROMIUM});
 try{
  const p=await b.newPage({viewport:{width:320,height:780},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('http://print.test/**',r=>r.fulfill({path:'_site/index.html',contentType:'text/html; charset=utf-8'}));
  await p.goto('http://print.test/#tables');
  const go=async k=>{await p.evaluate(k=>location.hash=k,k);await p.waitForFunction(k=>lastPage===k,k)};
  p.setDefaultTimeout(5000);
  const card=p.locator('.lex-card').first(),word=card.locator('.word-copy');
  const visible=async (root,sel,yes=true)=>assert.equal(await root.locator(sel).first().isVisible(),yes,sel);
  const check=async (name,on)=>p.getByRole('checkbox',{name,exact:true}).setChecked(on);
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const shot=async n=>{if(process.env.WORD_SHOTS)await p.screenshot({path:process.env.WORD_SHOTS+'/'+n+'.jpg',quality:88})};
  await go('n5-lexicon');
  await visible(word,'.n5-transcription',false);
  for(const s of ['.kana-reading','.n5-romaji','.meaning'])await visible(word,s);
  const all=await p.evaluate(()=>{
   const more=document.getElementById('lex-more');
   for(let i=0;i<30&&!more.hidden;i++)more.click();
   const cells=[...document.querySelectorAll('.lex-card')];
   return [cells.length,cells.every((c,i)=>{
    const [w,r,m]=visibleWords[i],head=c.querySelector('.word-copy');
    return head.querySelector('b').textContent===w && head.querySelector('.meaning').textContent===m &&
     (!head.querySelector('.kana-reading')||normalizeKana(w)!==normalizeKana(r)) &&
     c.querySelectorAll(':scope>.listen').length===1 && c.querySelectorAll('.word-star').length===1
   })]
  });
  assert.deepEqual(all,[791,true]);await fit();
  const search=p.getByRole('searchbox');
  await search.fill('カメラ');assert.equal(await word.locator('.kana-reading').count(),0);
  await search.fill('書く');await search.blur();
  await card.locator('.lab-example').waitFor();
  await card.locator('.verb-forms summary').click();await visible(card,'.verb-forms p');
  await shot('verb');await fit();
  await card.locator('.word-star').tap();assert.equal(await card.locator('.word-star').getAttribute('aria-pressed'),'true');
  await word.locator('b').tap();await visible(card,'.lab-example',false);
  await p.locator('#catalog .reading-toggle').click();
  await check('Русская транскрипция',true);await visible(word,'.n5-transcription');
  await check('Ромадзи',false);await visible(word,'.n5-romaji',false);
  await check('Чтение кандзи и фуригана',false);await visible(word,'.kana-reading',false);
  await p.reload();await word.waitFor();
  await visible(word,'.n5-transcription');await visible(word,'.n5-romaji',false);await visible(word,'.kana-reading',false);
  assert.equal(await card.locator('.word-star').getAttribute('aria-pressed'),'true');
  await go('n5-topic-16');const lesson=p.locator('#n5-words .word-copy').first();
  await visible(lesson,'.n5-transcription');await visible(lesson,'.n5-romaji',false);
  await go('n5-settings');await check('Переводы',false);await check('Фуригана',true);
  await check('Ромадзи',true);await p.getByLabel('Японский текст').selectOption('160');
  await go('n5-topic-16');await visible(lesson,'.meaning',false);await visible(lesson,'.kana-reading');
  await p.locator('#catalog .reading-toggle').click();
  assert(await p.locator('[data-furigana-toggle]').isChecked());
  await go('kanji');await visible(p,'.word-entry .n5-romaji');await visible(p,'.word-entry .meaning',false);
  await go('n5-lexicon');await p.locator('#lex-reset').click();
  await p.locator('#catalog .reading-toggle').click();
  await p.getByLabel('Размер учебного текста').selectOption('200');
  await fit();await shot('large');
  assert(await p.locator('#catalog [data-speed]').first().evaluate(s=>parseFloat(getComputedStyle(s).fontSize)>=14&&s.clientWidth>=125));
  assert(await card.locator('.word-star').evaluate(b=>b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1));
  assert(await word.locator('.word-title').evaluate(t=>t.offsetWidth>245));
  await word.evaluate(e=>e.scrollIntoView({block:'center'}));await shot('large-word');
  await p.getByLabel('Размер учебного текста').selectOption('100');
  await go('n5-settings');await p.getByLabel('Японский текст').selectOption('100');await check('Переводы',true);
  await p.setViewportSize({width:390,height:844});await go('n5-lexicon');
  await shot('all');await p.locator('#catalog .reading-toggle').click();
  await check('Ромадзи',false);await check('Русская транскрипция',false);
  await p.locator('#catalog .reading-toggle').click();await visible(word,'.readings',false);
  await p.emulateMedia({colorScheme:'dark'});await p.waitForSelector('html.night');await shot('hidden');
  await p.setViewportSize({width:844,height:390});await fit();await visible(word,'.meaning');
  await go('n5-topic-6');await visible(lesson,'.readings',false);
  await lesson.locator('b').tap();await visible(p,'#n5-words .spoken-example');
  assert.deepEqual(errors,[]);
  console.log('PASS 791 entries, readings, filters, settings, star, examples, forms, scales and orientation');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
