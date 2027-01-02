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
  p.setDefaultTimeout(25000);
  assert(await p.evaluate(()=>[
    ['学校へいきます','学校へいきました','прошедшее'],
    ['がこう','がっこう','пауза'],
    ['きよう','きょう','Маленькие'],
    ['おばさん','おばあさん','долготу'],
    ['駅へバスに行きます','駅へバスで行きます','транспорт']
  ].every(([a,b,why])=>difference(a,b).includes(why))));
  await go('n5-lexicon');
  await p.getByRole('searchbox').fill('школа');await p.getByRole('searchbox').blur();
  await p.locator('.personal-edit').first().click();
  const sheet=p.locator('.reader-sheet');
  await sheet.locator('input').fill('Мои занятия');await sheet.getByText('Сохранить').click();
  await p.locator('#lex-reset').click();
  await p.locator('#lex-theme').selectOption({label:'Мои занятия'});
  const before=await p.evaluate(()=>JSON.stringify(daily));
  await p.locator('.train-list').click();
  const picker=p.getByLabel('Показать карточки');
  await p.waitForSelector('.review-prompt');
  assert.equal(await picker.inputValue(),':list:Мои занятия');
  assert.equal(await p.evaluate(()=>JSON.stringify(daily)),before);
  for(let i=0;i<4;i++){
    await p.getByText('Сверить ответ',{exact:true}).click();
    const card=p.locator('.review-reveal');
    assert.equal(await card.locator('.kana-reading').count(),i===2?0:1);
    assert.equal(await card.locator('.n5-romaji').count(),i===0||i===3?1:0);
    if(i===2){
     await card.getByText('Показать чтение').click();
     assert.equal(await card.locator('.kana-reading').count(),1)
    }
    await p.getByText(i===2?'Нужно повторить':'Вспомнил',{exact:true}).click();
    assert(await p.evaluate(()=>!!validateBackup(snapshot())));
    if(i<3){await picker.selectOption('due');await picker.selectOption(':list:Мои занятия')}
  }
  await go('n5-settings');
  await p.getByLabel('Чтение после самопроверки слова').selectOption('manual');
  assert(await p.evaluate(()=>validateBackup(snapshot())[prefsKey].readingHelp==='manual'));
  await p.reload();
  await p.waitForFunction(()=>prefs.readingHelp==='manual');
  await go('n5-queue');await picker.selectOption(':list:Мои занятия');
  await p.getByText('Сверить ответ',{exact:true}).click();
  assert.equal(await p.locator('.review-reveal .kana-reading').count(),0);
  await go('n5-syntax-11');
  await p.getByLabel('Формат',{exact:true}).selectOption('dictate');
  await p.locator('textarea').fill('駅へバスに行きます。');
  await p.locator('#n5-syntax-practice [data-sound]').first().click();
  await p.waitForFunction(()=>playing?.audio.currentTime>0);
  await p.locator('#n5-player [data-media=toggle]').click();
  await p.locator('textarea').press('Enter');
  assert.equal(await p.locator('.submitted-copy mark').innerText(),'に');
  assert(await p.locator('.ime-box').isHidden());
  for(const [width,height] of [[320,690],[375,780],[844,390],[1440,960]]){
   await p.setViewportSize({width,height});
   await p.locator('.compose-feedback .primary').scrollIntoViewIfNeeded();
   const a=await p.locator('.compose-feedback .primary').boundingBox(),b=await p.locator('#n5-player').boundingBox();
   assert(b&&a.y+a.height<=b.y,'audio covers feedback at '+width)
  }
  await p.getByText('Ещё раз',{exact:true}).click();
  assert(await p.locator('textarea').isEditable());
  assert.deepEqual(errors,[]);
  console.log('PASS five contrasts, list launch, review stages, failed recall, backup and manual mode')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
