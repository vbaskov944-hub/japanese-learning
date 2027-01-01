const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{let b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});try{
let p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,120))});
await p.route('http://lesson.test/**',r=>r.fulfill({path:'_site/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
await p.goto('http://lesson.test/#n5-topic-7');p.setDefaultTimeout(4000);
const go=async id=>{await p.evaluate(id=>location.hash=id,id);await p.waitForFunction(id=>lastPage===id,id)};
await go('N5');
const credits=await p.locator('#n5-audio-credits a[lang=ja]').evaluateAll(ls=>ls.map(e=>[e.textContent,e.getAttribute('href')]));
const expected=require('../src/n5-approved.json');
for(const [jp,v] of Object.entries(require('../src/n5-interactive-human.json')))expected[v.key]={...v,jp};
assert.deepEqual(credits,Object.values(expected).map(r=>[r.jp,r.url]));
let errorsChecked=0;
for(let n=1;n<=24;n++){
 await go('n5-topic-'+n);
 errorsChecked+=await p.evaluate(n=>{
 let checked=0;
 for(const [i,card] of n5Content.grammar[n].entries()){
   const q=card.quiz;if(q.kind!=='choice')continue;
   const box=document.querySelector('[data-grammar-quiz="'+i+'"]');
   const options=[...box.querySelectorAll('button')];
   const notes=choiceNotes[n+'.'+i];if(!notes||notes.length!==q.choices.length-1)throw Error(n+'.'+i);
   for(const j of [1,2,0]){
     options.find(b=>b.textContent===q.choices[j]).click();
     if(!box.querySelector('[role=status]').textContent.includes(j?notes[j-1]:q.reason))throw Error('feedback '+n+'.'+i);
     if(j)checked++
   }
   if(daily['grammar:'+n+':'+i].step!==0)throw Error('assisted credit')
 }
 return checked
 },n)
}
assert.equal(errorsChecked,92);assert.deepEqual(errors,[]);console.log(errorsChecked,'choice hints and',credits.length,'credit links OK')
}finally{await b.close()}})()
