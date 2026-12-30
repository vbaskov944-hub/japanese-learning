const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});
 try{
 const page=await b.newPage({serviceWorkers:'block',viewport:{width:375,height:812},reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('http://lesson.test/**',r=>r.fulfill({path:(process.env.BOARDS_SITE||'_site')+'/'+(new URL(r.request().url()).pathname.split('/').pop()||'index.html')}));
 await page.goto('http://lesson.test/#n5-topic-6');
 const issues=[];
 for(const [unit,slot] of [[6,0],[7,0],[7,5],[8,0],[9,0],[13,0],[14,0]]){
  await page.evaluate(u=>location.hash='n5-topic-'+u,unit);
  await page.waitForFunction(u=>lastPage==='n5-topic-'+u,unit);
  await page.locator('#stop-'+slot+' .ls-launch').click();
  issues.push(...await page.evaluate(([n,s])=>{
   const failures=[],check=(v,id)=>{if(!v)failures.push(id)};
   const buttons=()=>[...document.querySelectorAll('#ls-options button')];
   const content=()=>document.querySelector('#nx-body').innerText;
   const by=t=>[...document.querySelectorAll('#nx-body button')].find(x=>x.innerText.trim()===t);
   if(n===6)check(!content().includes('ищет')&&document.querySelectorAll('#ls-picture svg g[data-item]').length===3,'M1');
   if(n===7&&!s){
    const time=()=>document.querySelector('#ls-time text:last-child').textContent;
    by('−5 мин').click();check(time()==='08:55','U1 wrap');
    for(let i=0;i<9;i++)by('−1 ч').click();check(time()==='23:55','U1 midnight');
    by('+5 мин').click();check(time()==='00:00','U1 return')
   }
   if(n===7&&s)check(!/возраст|полных лет/i.test(content())&&buttons().every(b=>b.disabled),'M6');
   if(n===8){
    const plus=by('+ Булочка');for(let i=0;i<3;i++)plus.click();
    check(plus.disabled,'U2 limit');by('− Булочка')?.click();check(!plus.disabled,'U2 undo')
   }
   if(n===9)check(content().includes('台所に椅子があります。')&&!content().includes('焼きます'),'M4');
   if(n===13){
    for(const cue of ['昨日映画を見ました。','映画は見ませんでした。','昨日は休みじゃありませんでした。']){
     if(!content().includes(cue)){failures.push('M3 '+cue);break}
     for(const btn of buttons()){btn.click();if(document.querySelector('#msg.good'))break}
     by('Следующая запись')?.click()||by('Следующий день')?.click()
    }
   }
   if(n===14)check(buttons().map(b=>b.innerText).some(x=>x.includes('L'))&&!content().includes('не подошла'),'M2');
   return failures
  },[unit,slot]));
  if(unit===7&&slot){
   await page.locator('#nx-body .sound').first().click();
   await page.locator('#ls-options button:enabled').first().waitFor({timeout:5000});
   await page.getByText('23',{exact:true}).first().click();
   assert.equal(await page.locator('#msg.good').count(),1)
  }
  if(process.env.BOARD_SHOTS)await page.locator('#stop-'+slot).screenshot({path:process.env.BOARD_SHOTS+'/board-'+unit+'-'+slot+'.png'});
 }
 assert.deepEqual(errors,[]);assert.deepEqual(issues,[]);console.log('PASS M1 M2 M3 M4 M6 U1 U2')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
