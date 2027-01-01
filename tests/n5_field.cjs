const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{let b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});try{
let p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,120))});
await p.route('http://lesson.test/**',r=>r.fulfill({path:'_site/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
await p.goto('http://lesson.test/#n5-topic-7');p.setDefaultTimeout(4000);
const go=async id=>{await p.evaluate(id=>location.hash=id,id);await p.waitForFunction(id=>lastPage===id,id)};
const shots=process.env.FIELD_SHOTS;
for(let n=1;n<=24;n++){
 await p.evaluate(n=>{displayPrefs.theme=n%2?'light':'dark';applyDisplay()},n);
 const width=[360,390,430,768,1366,1920][(n-1)%6];
 await p.setViewportSize({width,height:width<450?844:960});
 await go('n5-topic-'+n);
 const box=p.locator('.field-practice');
 await box.locator(':scope > summary').click();
 for(let i=0;i<2;i++){
  const answer=await p.evaluate(({n,i})=>{
    const [idx,part,t,h,x,y]=fieldCases[n-1][i+3];
    const row=n5Content.grammar[n].flatMap(c=>c.examples)[idx];
    const line=document.querySelector('.field-line');
    if(!row[0].includes(part)||line.textContent!==row[0].replace(part,'…')||line.querySelector('button').dataset.sound!==row[4]||!audioPayload(row[4]))throw Error('prompt '+n+' '+i);
    return n<5&&y?y:part
  },{n,i});
  if(n<=4){
   assert.equal(await box.locator('.field-keys button').count(),0);
   await box.locator('.field-line button').click();
   await box.locator('.field-keys').waitFor({timeout:8000});
  }
  if(shots&&[1,8,11,20,23].includes(n)&&!i){
    await box.scrollIntoViewIfNeeded();
    await box.screenshot({path:shots+'/'+n+'.png'})
  }
  const input=box.locator('textarea');
  if(await input.count()){
   await input.fill('ぬ');await input.press('Enter');await box.locator('.answer-review').waitFor();
   await input.fill(answer);await input.press('Enter')
  }else{
   await box.evaluate((d,a)=>{
    const buttons=[...d.querySelectorAll('.field-keys button')];
    const check=d.querySelector('.field-check');
    buttons.find(b=>b.textContent!==a).click();check.click();
    if(!d.querySelector('.answer-review'))throw Error('no feedback');
    for(const c of a)buttons.find(b=>b.textContent===c).click();
    check.click()
   },answer)
  }
  await box.locator('.answer-ok').waitFor();
  assert.ok(await box.evaluate(d=>d.scrollWidth<=d.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1),'width '+n);
  if(!i)await box.getByText('Дальше',{exact:true}).click();
  else assert.equal(await box.getByText('Закрепить без помощи',{exact:true}).count(),1)
 }
}
await go('n5-topic-11');
const task=p.locator('.field-practice');
await task.locator(':scope > summary').click();
await task.getByText('С начала',{exact:true}).click();
await task.getByText('Подсказка',{exact:true}).click();
await task.locator('.field-keys button').getByText('で',{exact:true}).click();
await task.locator('.field-check').click();
await task.getByText('Дальше',{exact:true}).click();
const input=task.locator('textarea');
await input.fill('いえからえきまであるいていきます。');await input.press('Enter');
await task.getByText('Закрепить без помощи',{exact:true}).click();
await input.fill('で');await input.press('Enter');
assert.equal(await task.getByText('Оба ответа без помощи',{exact:true}).count(),1);
await task.getByText('Пройти снова',{exact:true}).click();
assert.equal(await task.locator('.answer-ok').count(),0);
assert.deepEqual(errors,[]);console.log('48 prompts, errors, retries and audio keys OK')
}finally{await b.close()}})()
