const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});
 try{
 const p=await b.newPage({viewport:{width:375,height:812},reducedMotion:'reduce'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('http://lesson.test/**',r=>r.fulfill({path:'_site/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
 await p.goto('http://lesson.test/#n5-topic-1');
 const bad=await p.evaluate(()=>{
 const failures=[];
 for(const [word,no,yes] of [['銀行','銀い','ぎんこう'],['お母さん','おははさん','おかあさん'],['今朝','いま朝','けさ'],['切手','切て','きって'],['会計','あ計','かいけい'],['電話','電はな','でんわ'],['家族','いえ族','かぞく']]){
 for(const [ja,k] of lab.context)if(ja.includes(word)){
 const t={kind:'dictate',answers:[ja,n5KanaText(k)]};
 if(answerMatches(t,ja.replace(word,no))||!answerMatches(t,ja.replace(word,yes)))failures.push(ja);
 }}
 for(const kind of ['dictate','produce'])if(answerMatches({kind,text:'土曜日に行きます。',answers:['土曜日に行きます。']},'土曜日、行きます。')!==(kind==='produce'))failures.push(kind);
 if(!JSON.stringify(n5Content.grammar[5]).includes('Танака не служащий компании'))failures.push('会社員');
 return failures;
 });assert.deepEqual(bad,[]);
 const limits=await p.evaluate(()=>{
 const a=n5Interactive,issues=[];
 for(let n=9;n<=23;n++){
 const base=a.lessonTexts(n),all=a.lessonTexts(n,true);
 if(!base.length||base.length>10||all.length<355||base.some(v=>!v[3]))issues.push(n)
 }
 for(const m of [5,15,30,60])for(let i=1;i<=200;i++){
 const count=reviewLimit(m,i),delta=count-reviewLimit(m,i-1);
 if(delta<0||delta>1||count>m||count>i)issues.push([m,i,delta])
 }
 return issues;
 });assert.deepEqual(limits,[]);

 const gates=await p.evaluate(()=>{
 const a=n5Interactive,out=[];
 document.querySelector('.ls-launch').click();
 for(const start of [()=>a.listening(1)[1](),()=>a.lWord(1,5),()=>a.lRead(9,0,1)]){
 start();const bs=[...document.querySelectorAll('#ls-options button')];
 out.push(bs.length>=2&&bs.every(b=>b.disabled));
 }
 a.lRead(9);document.querySelector('#ls-line button')?.click();
 out.push(!a.ix.done['step-1-0']);
 return out;
 });assert.deepEqual(gates,[true,true,true,true]);
 for(const task of ['word','phrase','ear']){
 await p.evaluate(t=>{const a=n5Interactive;t==='word'?a.lWord(1,5):t==='ear'?a.listening(1)[1]():a.lRead(9,0,1)},task);
 await p.locator('#nx-body .sound').first().click();
 await p.waitForSelector('#ls-options button:enabled',{timeout:4500});
 }

 assert.deepEqual(errors,[]);console.log('N5 v2 OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
