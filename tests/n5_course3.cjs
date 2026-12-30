const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const life=require('../src/n5-additional-life.json');
assert.deepEqual(life.find(a=>a.id==='med-3').steps[2].choices,['Синий','Чёрный','Белый']);
(async()=>{
 const b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});
 try{
  const p=await b.newPage({viewport:{width:375,height:812},reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(5000);
  await p.route('http://lesson.test/**',r=>r.fulfill({path:'_site/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
  await p.goto('http://lesson.test/#n5-topic-1');
  const answers={9:['しか'],11:['も'],17:['まえに'],20:['たり'],23:['に'],24:['ありません','どこにも','食べる','よんだり','もらいます']};
  for(let n=2;n<=24;n++){
   await p.evaluate(n=>location.hash='n5-topic-'+n,n);
   await p.waitForFunction(n=>lastPage==='n5-topic-'+n,n);
   const blocks=p.locator('#n5-grammar + div > details');
   assert.equal(await blocks.count(),1+(answers[n]?.length||0),'lesson '+n);
   assert.equal(await blocks.first().locator('details').count(),require('../src/n5-content.json').grammar[n-1].length);
   for(const [i,answer] of (answers[n]||[]).entries()){
    const section=blocks.nth(i+1),input=section.locator('textarea');
    await section.locator('summary').first().evaluate(s=>s.click());
    for(const text of ['はい',answer]){
     await input.fill(text);await input.press('Enter');
     assert.equal(await section.locator(text===answer?'.answer-ok':'.answer-review').count(),1);
    }
    assert.equal(await input.evaluate(t=>t.readOnly),true);
   }
   const check={7:[1,'来ます'],8:[2,'入れてください'],12:[5,'Сколько времени'],15:[1,'日本に行きたいです'],24:[0,'Перед интервью']}[n];
   if(check){
    await p.locator('.ls-launch').nth(check[0]).evaluate(v=>v.click());
    assert((await p.locator('#nx-body').textContent()).includes(check[1]),'stop '+n);
   }
  }
  assert.deepEqual(errors,[]);console.log('PASS 23 recaps, 10 contrast tasks with retries, lesson scaffolds and aligned scenes');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
