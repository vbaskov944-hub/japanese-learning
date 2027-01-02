const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{let b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});try{
let p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,120))});
await p.route('http://lesson.test/**',r=>r.fulfill({path:'_site/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
await p.goto('http://lesson.test/#n5-topic-7');p.setDefaultTimeout(15000);
const go=async id=>{await p.evaluate(id=>location.hash=id,id);await p.waitForFunction(id=>lastPage===id,id)};
const shots=process.env.MICRO_SHOTS;
let steps=0,questions=0,largest=0;
for(let n=1;n<=24;n++){
 const width=[390,320,390,430,768,375][(n-1)%6];
 await p.setViewportSize({width,height:844});
 await p.evaluate(n=>{displayPrefs.theme=n%2?'dark':'light';applyDisplay()},n);
 await go('n5-topic-'+n);
 const micro=p.locator('.micro');
 await micro.waitFor();
 const count=await p.evaluate(()=>document.querySelectorAll('.kana-strip .kana-grid,.n5-grammar-card').length);
 for(let i=0;i<count;i++){
   const snapshot=await micro.evaluate(m=>[m.offsetHeight,document.documentElement.scrollWidth,innerWidth,
   [...m.querySelectorAll('[data-sound]')].every(b=>!!audioPayload(b.dataset.sound))]);
   assert(snapshot[1]<=snapshot[2]&&snapshot[3],n+'/'+i+' '+snapshot);
   largest=Math.max(largest,snapshot[0]);steps++;
   if(shots&&!i&&[1,3,4,11].includes(n))await p.screenshot({path:shots+'/'+n+'.png'});
   if(await micro.locator('.kana-grid').count()){
     if(!i){
       await micro.getByText('Проверить слух',{exact:true}).click();
       await micro.locator('.micro-pick button:enabled').first().waitFor();
       assert.equal(await micro.locator('.kana-grid').count(),0);
       await micro.evaluate(m=>{for(const b of m.querySelectorAll('.micro-pick button')){b.click();if(b.classList.contains('right-choice'))return}throw Error('answer missing')})
     }
   }else{
     await micro.locator('.micro-actions button.primary').click();
     await p.locator('[data-grammar-quiz]:visible').waitFor();
     assert.equal(await p.locator('[data-grammar-quiz]:visible').count(),1);
     assert(!await micro.isVisible());questions++;
     await p.locator('.micro-nav').getByText('К примеру',{exact:true}).click()
   }
   if(i+1<count)await micro.getByText('Дальше',{exact:true}).click()
 }
 for(const id of ['unit-writing','practice','unit-study']){
   await p.locator('[data-jump='+id+']').click();
   assert.deepEqual(await p.evaluate(()=>['unit-study','unit-writing','practice'].filter(x=>document.getElementById(x).offsetHeight)),[id])
 }
 await p.locator('#reference-toggle').click();
 assert(await p.locator('#n5-grammar').isVisible());
 assert(!await micro.isVisible());
 if(n===3){
   await p.locator('.kana-group .recall summary').first().click();
   assert(!await p.locator('.kana-strip .kana-grid').first().isVisible())
 }
}
assert.deepEqual(errors,[]);console.log({steps,questions,largest})
}finally{await b.close()}})()
