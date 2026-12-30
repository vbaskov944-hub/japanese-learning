const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const apple=!!process.env.APPLE,b=await (apple?webkit:chromium).launch({executablePath:apple?process.env.WEBKIT:process.env.CHROMIUM});
 try{
 const p=await b.newPage({viewport:{width:375,height:815},serviceWorkers:'block',reducedMotion:'reduce',isMobile:true,hasTouch:true}),errors=[];
 p.setDefaultTimeout(4500);p.on('pageerror',e=>errors.push(e.message));
 await p.route('http://ix.test/**',r=>r.fulfill({path:path.join('_site',path.basename(new URL(r.request().url()).pathname)||'index.html')}));
 await p.goto('http://ix.test/index.html#n5-life');
 await p.locator('.ix-case').first().waitFor();
 const scenarios=require('../src/n5-life.json').concat(require('../src/n5-additional-life.json'));
 const shots=process.env.IX_SHOTS;if(shots)fs.mkdirSync(shots,{recursive:true});
 const click=sel=>p.locator(sel).first().click();
 await click('.ix-case');await click('#nx-help summary');assert.equal(await p.locator('#ix-work .tr:visible').count(),0);
 await click('#nx-settings input');assert.equal(await p.locator('#ix-work .tr:visible').count(),3);await click('#nx-settings input');await click('#nx-help summary');
 await click('[data-ix-option="0"]');await p.reload();await click('#nx-body .choice');assert.equal(await p.evaluate(()=>n5Interactive.st.index),1);
 let n=0,branches=0;
 for(const a of scenarios){
 await p.evaluate(id=>n5Interactive.startLife(id),a.id)
 if(shots)await p.screenshot({path:shots+'/'+a.id+'.jpg',quality:81,fullPage:true})
 for(const [i,s] of a.steps.entries()){
 const err=await p.evaluate(({s,i})=>{
 const api=n5Interactive,st=api.st,d=document,ix=id=>d.getElementById(id);
 const check=(test,msg)=>{if(!test)throw Error(st.a.id+' '+i+' '+msg)};
 check(i===st.index&&st.s.ja===s.ja,'step');
 check(d.body.scrollWidth<=innerWidth,'overflow');
 const board={'buy-2:2':'680','buy-3:2':'150','train-3:2':'11:55','cafe-2:2':'800'}[st.a.id+':'+i];check((board?d.querySelector('#ix-picture .ix-board')?.textContent.includes(board):d.querySelector('#ix-picture svg'))&&!/NaN|undefined/.test(ix('ix-picture').innerHTML),'picture');
 check(audioPayload(api.resolveAudio(s.ja)),'voice');
 const option=j=>d.querySelector('[data-ix-option="'+j+'"]');
 const invoke=j=>{
 if(s.kind==='cart'){while(st.count<+s.choices[j])api.lifeQty(1);while(st.count>+s.choices[j])api.lifeQty(-1);ix('ix-work').querySelector('.choice').click()}
 else if(s.kind==='type'){ix('ix-entry').value=s.choices[j];ix('ix-work').querySelector('.choice').click()}
 else option(j).click()
 };
 for(let j=0;j<3;j++){
 if(s.answers)check(audioPayload(api.resolveAudio(s.answers[j].ja)),s.answers[j].ja)
 if(j!==s.correct){invoke(j);check(!st.solved&&ix('ix-reply').textContent.length,'distractor')}
 }
 if(s.answers){
 api.lifeWork(1);ix('ix-entry').value='あいう';api.lifeTyped();check(!st.solved,'free text');api.lifeWork(0)
 }
 invoke(s.correct);check(st.solved,'answer');
 if(st.a.id==='job-7'&&i===2)check(ix('ix-reply').querySelector('.ix-spoken .sound'),'interviewer replay');
 ix('ix-reply').querySelector('button.choice').click();return st.index
 },{s,i});n++;branches+=3;
 }
 assert.equal(await p.locator('#nx-body details').count(),a.steps.length);
 }
 console.log(n,branches,'states OK');
 for(const a of scenarios)await p.evaluate(a=>{
 const api=n5Interactive;
 for(const [i,s] of a.steps.entries()){
 if(!s.answers)continue;
 api.startLife(a.id,i);api.lifeWork(1);
 document.getElementById('ix-entry').value=s.answers[s.correct].kana.replace(/[\[\]]/g,'');api.lifeTyped();
 if(!api.st.solved)throw Error('typed '+a.id+' '+i);
 api.startLife(a.id,i);
 if(document.querySelectorAll('#ix-work .switch button').length===3){
 api.lifeWork(2);let target=s.answers[s.correct].ja;
 while(target!=='。'){
 const b=[...document.querySelectorAll('#ix-work .mid button')].find(x=>!x.disabled&&target.startsWith(x.textContent));if(!b)throw Error(target);b.click();target=target.slice(b.textContent.length)
 }
 api.lifeTyped();if(!api.st.solved)throw Error('build '+a.id)
 }
 }
 },a);
 await p.evaluate(()=>n5Interactive.startLife('job-4'));await click('#nx-body button[onclick*="switchShift"]');
 await click('[data-ix-option="0"]');await p.reload();await click('#nx-body .choice');
 assert.equal(await p.evaluate(()=>n5Interactive.st.s.ja),'では、日曜日はどうですか。');
 for(let n=1;n<5;n++){await click('[data-ix-option="0"]');await click('#ix-reply button')}
 await p.evaluate(()=>n5Interactive.startLife('work-2',2));await click('button[onclick*="requestDetail"]');assert.match(await p.locator('#ix-reply').innerText(),/大きい箱/);
 assert.deepEqual(errors,[]);console.log('typed, assembly and resume OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,800));process.exit(1)})
