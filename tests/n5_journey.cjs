/* Run on the Pages build. APPLE=1 uses WebKit. All data is in an isolated profile. */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const apple=!!process.env.APPLE;
 const b=await (apple?webkit:chromium).launch({executablePath:apple?process.env.WEBKIT:process.env.CHROMIUM});
 try{
  const p=await b.newPage({viewport:{width:320,height:780},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'no-preference'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('http://print.test/**',r=>r.fulfill({path:'_site/'+(new URL(r.request().url()).pathname.split('/').pop()||'index.html')}));
  await p.goto('http://print.test/#tables');
  const go=async k=>{await p.evaluate(k=>location.hash=k,k);await p.waitForFunction(k=>lastPage===k,k)};
  await go('n5-topic-1');
  const replay=p.locator('#unit-writing .stroke-replay');
  await replay.click();
  assert(await p.locator('#unit-writing').evaluate(x=>x.getAnimations({subtree:true}).length>0));
  await p.getByText('Писать по памяти',{exact:true}).first().click();
  assert(await replay.isHidden());
  await go('n5-topic-6');
  const camera=p.locator('.n5-word').filter({hasText:'カメラ'}).first();
  await camera.locator('summary').click();
  await camera.locator('.word-star').click();
  await camera.getByText('В словарь',{exact:true}).click();
  await p.waitForSelector('.lex-card .word-star[aria-pressed=true]');
  await go('n5-topic-5');
  await p.locator('#n5-grammar .reader-token[data-role=h]').first().tap();
  await p.locator('.reader-sheet .listen').click();
  await p.waitForFunction(()=>playing?.reading==='わ'&&playing.audio.currentTime>0);
  await p.keyboard.press('Escape');
  await p.evaluate(()=>{schedule('lesson:5:0',5,null);daily['lesson:5:0'].due=1});
  await go('n5-queue');
  for(const name of ['Нужна подсказка','Правило','Разобрать ответ']){
   await p.getByRole('button',{name,exact:true}).click()
  }
  assert.equal(await p.locator('.hint-steps p').count(),3);
  await p.locator('.option-set button').first().click();
  assert(await p.evaluate(()=>daily['lesson:5:0'].h.at(-1)[2]));
  await go('n5-backup');
  assert.equal(await p.locator('.skill-stats progress').count(),4);
  assert.deepEqual(errors,[]);
  console.log('PASS stroke replay, recall, lesson star, speaker, assisted review and skill summaries')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
