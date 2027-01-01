const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{let b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});try{
let p=await b.newPage({serviceWorkers:'block',viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,120))});
await p.route('http://lesson.test/**',r=>r.fulfill({path:'_site/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
await p.goto('http://lesson.test/#n5-topic-7');p.setDefaultTimeout(4000);
const go=async id=>{await p.evaluate(id=>location.hash=id,id);await p.waitForFunction(id=>lastPage===id,id)};
let count=0,forms=0;
for(const n of [0,...Array.from({length:24},(_,i)=>i+1)]){
 await go(n?'n5-topic-'+n:'kanji');
 const stats=await p.evaluate(async n=>{
   const check=(v,m)=>{if(!v)throw Error(n+' '+m)};
   const host=document.querySelector(n?'.kanji-reading':'.first-kanji');
   const tick=()=>new Promise(r=>setTimeout(r,20));
   const cards=host?[...host.querySelectorAll('.word-entry')]:[];
   check(cards.length===(n?n5Topics[n-1].readings||[]:vocabulary).length,'card count');
   if(host){
    host.querySelector('.recall-switch input').click();
    for(const c of cards){
      check(!c.querySelector('.word-caption').getClientRects().length,'leak');
      c.querySelector('summary').click()
    }
    await tick();
    for(const c of cards){
      check(c.querySelector('.memory-tile svg'),'missing art '+c.innerText);
      check(c.querySelector('.word-caption').getClientRects().length,'hidden answer');
      for(const row of c.querySelectorAll('.near-word'))check(audioPayload(row.querySelector('[data-sound]').dataset.sound),'missing audio')
    }
   }
   const lens=[...document.querySelectorAll('#n5-words .time-lens')];
   for(const d of lens){
    d.parentElement.open=true;d.open=true
   }
   await tick();
   for(const d of lens){
    const groups=d.querySelectorAll('.lens-buttons'),keys=new Set();
    for(let i=0;i<4;i++){
      groups[0].children[i>>1].click();groups[1].children[i%2].click();
      const f=d.querySelector('.lens-result strong').textContent;
      const key=d.querySelector('.lens-result [data-sound]').dataset.sound;
      check(audioPayload(key)&&key===n5Interactive.resolveAudio(f),'form audio '+f);
      keys.add(key)
    }
    check(keys.size===4,'distinct forms');
    d.querySelector('.lens-main').click();
    const q=d.querySelector('p').textContent;
    const end=['ます','ません','ました','ませんでした'][2*Number(q.startsWith('Прошедшее'))+Number(q.includes('отрицание'))];
    const opts=[...d.querySelectorAll('.lens-options button')];
    const yes=opts.filter(b=>b.textContent.endsWith(end));
    check(yes.length===1,'answer');
    opts.find(b=>b!==yes[0]).click();check(d.querySelector('.answer-review'),'feedback');
    yes[0].click();check(d.querySelector('.answer-ok')&&opts.every(b=>b.disabled),'retry')
   }
   check(document.documentElement.scrollWidth<=innerWidth+1,'overflow');
   return [cards.length,lens.length]
 },n);
 count+=stats[0];forms+=stats[1]
}
await go('n5-lexicon');
await p.locator('#n5-lex .recall-switch input').check();
await p.locator('#n5-lex input[type=search]').fill('食べる');
const card=p.locator('.lex-example').first();
assert.equal(await card.locator('.word-caption').first().isVisible(),false);
await card.locator('summary').first().click();
await card.locator('.time-lens summary').click();
await card.locator('.lens-result [data-sound]').evaluate(b=>new Promise((resolve,reject)=>{
 const timer=setTimeout(()=>reject(Error('playback')),6000);
 b.addEventListener('clipstarted',()=>{clearTimeout(timer);resolve()},{once:true});b.click()
}));
assert.deepEqual(errors,[]);assert.ok(count===64&&forms>=10);console.log({count,forms,errors})
}finally{await b.close()}})()
