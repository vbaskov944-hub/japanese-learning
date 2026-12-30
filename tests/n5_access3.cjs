const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});
 try{
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('http://lesson.test/**',r=>r.fulfill({path:'_site/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
 await p.goto('http://lesson.test/#n5-topic-1');
const result={};
await p.evaluate(()=>{window.starts=0;window.originalPlay=HTMLMediaElement.prototype.play;document.addEventListener('playing',()=>window.starts++,true);HTMLMediaElement.prototype.play=()=>Promise.reject(new Error('QA blocked'))});
for(const n of [12,24]){
 await p.evaluate(n=>location.hash='n5-topic-'+n,n);await p.waitForFunction(n=>lastPage==='n5-topic-'+n,n);
 const box=p.locator('[data-grammar-quiz]').filter({has:p.locator('[data-sound="n5-listen-'+n+'"]')}).first();
 result[n]=await box.evaluate((e,n)=>{
 const k='grammar:'+n+':'+e.dataset.grammarQuiz;
 for(let a=e;a;a=a.parentElement)if(a.tagName==='DETAILS')a.open=true;
 const before=daily[k]?.step||0;
 const name=n===12?'До шести вечера':'Молоко';
 const answer=[...e.querySelectorAll('button')].find(b=>b.textContent.trim()===name);
 assertButton();function assertButton(){if(!answer?.disabled)throw Error('answer unlocked')}answer.click();return {before,after:daily[k]?.step||0,playing:window.starts,text:e.innerText.slice(0,250)}
 },n);
 assert.equal(result[n].before,result[n].after);
 await p.evaluate(()=>HTMLMediaElement.prototype.play=originalPlay);
 await box.locator('[data-sound="n5-listen-'+n+'"]').evaluate(b=>b.click());
 if(n===24)await box.evaluate(e=>[...e.querySelectorAll('button')].find(b=>!b.dataset.sound&&b.textContent.trim()!=='Молоко'&&b.parentElement===[...e.querySelectorAll('button')].find(v=>v.textContent.trim()==='Молоко').parentElement)?.click());
 await box.getByText(n===12?'До шести вечера':'Молоко',{exact:true}).first().click({timeout:5000});
 assert.equal(await box.evaluate((e,n)=>daily['grammar:'+n+':'+e.dataset.grammarQuiz]?.step,n),n===24?0:1);
 await p.evaluate(()=>{HTMLMediaElement.prototype.play=()=>Promise.reject(Error('blocked'));window.starts=0});
}
await p.evaluate(()=>location.hash='n5-topic-2');await p.waitForFunction(()=>lastPage==='n5-topic-2');
await p.locator('.ls-launch').nth(4).evaluate(b=>b.click());await p.waitForTimeout(300);
result.kana=await p.evaluate(()=>{
 const a=n5Interactive;const btn=a.all('.pair-option').find(b=>b.textContent===a.st.target);
 btn.click();return [a.ix.done['step-2-4'],window.starts,document.querySelector('#nx-body').innerText.slice(-145)]
});
assert.ok(!result.kana[0]);await resume('.pair-option');
for(const t of ['rhythm','room']){
 await p.evaluate(t=>{const a=n5Interactive;t==='room'?a.room(2):a.rhythm(0,3)},t);await p.waitForTimeout(300);
 result[t]=await p.evaluate(t=>{const a=n5Interactive;const before=JSON.stringify(a.ix.done);
 if(t==='room')document.querySelector('#nx-prop-'+a.st.target).click();else a.checkBeat(a.st.which);
 return [before!==JSON.stringify(a.ix.done),window.starts,document.querySelector('#msg')?.innerText]},t);
 assert.equal(result[t][0],false);await resume(t==='room'?'[id^=nx-prop-]':'button[onclick*=checkBeat]')
}
assert.deepEqual(await p.evaluate(()=>{
 const a=n5Interactive;
 a.rhythm(0,1);a.checkBeat(a.st.ms.length);
 const old=JSON.stringify(a.ix.done);a.checkBeat(a.st.ms.length);a.checkBeat(-1);
 const id='lesson:1:0';delete daily[id];
 for(const ok of [false,false,true,true,true]){
   if(daily[id])daily[id].due=0;
   schedule(id,1,ok);
 }
 return [old===JSON.stringify(a.ix.done),!!document.querySelector('#msg.good'),Math.round((daily[id].due-Date.now())/86400000)]
}),[true,true,5]);
async function resume(sel){
 assert.ok(await p.evaluate(sel=>n5Interactive.all(sel).length>0&&n5Interactive.all(sel).every(b=>b.disabled),sel),sel);
 await p.evaluate(()=>{HTMLMediaElement.prototype.play=originalPlay;document.querySelector('#nx-body .sound').click()});
 await p.waitForFunction(sel=>n5Interactive.all(sel).every(b=>!b.disabled),sel,{timeout:5000});
 await p.evaluate(()=>HTMLMediaElement.prototype.play=()=>Promise.reject(Error('blocked')))
}
assert.deepEqual(errors,[]);console.log('5 blocked / resumed exercises OK');
}finally{await b.close()}})()
