const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{let b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});try{
let p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,120))});
await p.route('http://lesson.test/**',r=>r.fulfill({path:'_site/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
await p.goto('http://lesson.test/#n5-topic-7');p.setDefaultTimeout(4000);
const go=async id=>{await p.evaluate(id=>location.hash=id,id);await p.waitForFunction(id=>lastPage===id,id)};
const task=p.locator('.field-practice'),open=()=>task.locator('summary').first().click();
async function enter(v){
 if(!await task.locator('textarea').count())await task.getByText('Клавиатура',{exact:true}).click();
 const t=task.locator('textarea');await t.fill(v);await t.press('Enter')
}
const snap=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'})};
await go('n5-topic-11');await open();
await enter('バスで');assert.match(await task.innerText(),/уже написано/);
await enter('へ');assert.match(await task.innerText(),/куда вы едете/);
await enter('で');await p.reload();await open();
await task.getByText('Шаг 2 из 2').waitFor();
await enter('まで');await task.getByText('Закрепить без помощи').click();
await enter('で');await task.getByText('Оба ответа без помощи').waitFor();
await task.locator('a[data-skill]').click();
await task.getByText('Шаг 1 из 2').waitFor();
assert.equal(await p.evaluate(()=>lastPage),'n5-topic-12');
await enter('から');await task.getByText('Дальше',{exact:true}).click();
await p.reload();await open();await task.getByText('Шаг 2 из 2').waitFor();
await task.evaluate(t=>t.scrollIntoView({block:'center'}));await snap('scene');
await go('n5-topic-24');await open();await enter('もう一回お願いします。');
await task.locator('.answer-ok').waitFor();
assert.match(await task.innerText(),/もう一回 тоже/);
await go('home');await p.locator('.skill-map summary').click();
await p.locator('.skill-map').evaluate(t=>t.scrollIntoView({block:'center'}));await snap('skills');
await p.locator('[data-method=input]').click();
await task.locator('textarea').waitFor();
await go('n5-topic-7');await p.locator('#reference-toggle').click();const token=p.locator('#n5-grammar .jp-example [data-yomi]').first();
const w=await token.innerText();await token.click();
await p.getByText('Знаю чтение · скрыть',{exact:true}).click();
await p.reload();
assert.equal(await p.locator('#n5-grammar .jp-example .reader-token').first().getAttribute('data-yomi'),null);
await p.locator('#reference-toggle').click();await p.locator('#n5-grammar .jp-example .reader-token').first().click();
await p.getByText('Вернуть чтение над словом').click();await p.reload();await p.locator('#reference-toggle').click();
assert.equal(await token.innerText(),w);
assert(await p.evaluate(()=>!!validateBackup(snapshot())));
for(let i=1;i<=24;i++){
 await go('n5-topic-'+i);await p.locator('#ls-start').click();
 assert.equal(await p.locator('.ls-stop:visible').count(),1);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(i===11)await snap('step');
 await p.locator('#view-all').click();
 assert.equal(await p.locator('.ls-stop:visible').count(),6);
}
assert(await p.evaluate(()=>{
 const before=snapshot(),bad=snapshot();
 bad.records[prefsKey].fieldRounds[12].history=[null];
 try{restoreBackup(bad);return false}catch{}
 if(JSON.stringify(snapshot().records)!==JSON.stringify(before.records))return false;
 prefs.reviewTimes=[92,95,90,90,90];
 if(reviewLimit(5,20)!==3)return false;
 restoreBackup(before);
 return true
}));
await go('n5-topic-11');
assert(await p.evaluate(()=>{
 const token=document.querySelector('.jp-example [data-yomi]'),part=tokenParts.get(token);
 const id='word:'+courseLexicon.findIndex(r=>r[0]===part.w&&n5KanaText(r[1])===part.reading);
 if(id==='word:-1')return false;
 schedule(id,11,true);schedule(id,11,true);refreshReadings();
 if(token.dataset.yomi)return false;
 schedule(id,11,false);refreshReadings();
 return token.dataset.yomi===part.reading
}));
assert.deepEqual(errors,[]);console.log('PASS adaptive 24, 11/12/24, reading, skills and backup')
}finally{await b.close()}})()
