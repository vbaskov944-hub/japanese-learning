const assert=require('node:assert/strict'),{webkit}=require('playwright'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await webkit.launch({executablePath:process.env.WEBKIT});
 try{
  const p=await b.newPage({viewport:{width:375,height:812}}),errors=[];
  await p.route(/^https?:/,r=>r.abort('internetdisconnected'));
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL('kana-start.html').href+'#n5-interactive');
  await p.getByRole('button',{name:'Комната',exact:true}).click();
  await p.locator('#nx-prop-0').click();
  await p.waitForFunction(()=>playing?.audio?.currentTime>0);
  await p.evaluate(()=>location.hash='n5-life');
  await p.locator('.ix-case').first().click();await p.locator('.ix-spoken button').click();
  await p.waitForFunction(()=>playing?.audio?.currentTime>0);
  assert.equal(await p.locator('#ix-work .tr:visible').count(),0);
  await p.locator('[data-ix-option="0"]').click();await p.reload();
  await p.locator('#nx-body .choice').first().click();
  assert.equal(await p.evaluate(()=>n5Interactive.st.index),1);
  assert.deepEqual(errors,[]);console.log('PASS file URL, embedded audio, hidden translations and offline resume')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,600));process.exit(1)})
