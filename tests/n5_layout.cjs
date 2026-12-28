const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const routes=['home','N5','n5-writing','lesson1','tables','hiragana','katakana','kanji','words','n5-guide','n5-lexicon','n5-practice','n5-queue','n5-errors','n5-syntax','n5-lab','n5-bridge','n5-final','n5-history','n5-backup','n5-settings','n5-review-6',...Array.from({length:24},(_,i)=>'n5-topic-'+(i+1))];
(async()=>{
 const apple=!!process.env.APPLE;
 const b=await (apple?webkit:chromium).launch({executablePath:apple?process.env.WEBKIT:process.env.CHROMIUM});
 try{
   const p=await b.newPage({serviceWorkers:'block',reducedMotion:'reduce',isMobile:true,hasTouch:true});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('http://ui.test/**',r=>r.fulfill({path:'_site/index.html',contentType:'text/html; charset=utf-8'}));
   await p.goto('http://ui.test/');
   for(const colorScheme of ['light','dark']){
     await p.emulateMedia({colorScheme});
     for(const width of [320,360,375,390,430,768,1024,1440,1920]){
       await p.setViewportSize({width,height:width===1024?768:844});
       const issues=await p.evaluate(async routes=>{
         const missed=[];
         for(const k of routes){
           location.hash=k;while(lastPage!==k)await new Promise(r=>setTimeout(r,5));
           if(document.documentElement.scrollWidth>innerWidth)missed.push([k,'overflow',document.documentElement.scrollWidth]);
           for(const e of document.querySelectorAll('.word-entry,.kana-grid,.n5-grammar-example,tr,.n5-word details')){
             const keys=[...e.querySelectorAll('[data-sound]')].map(n=>n.dataset.sound);
             if(new Set(keys).size<keys.length)missed.push([k,'duplicate',e.textContent.slice(0,16)]);
           }
         }
         return missed;
       },routes);
       console.log(colorScheme,width,issues.slice(0,4));errors.push(...issues)
     }
   }
   assert.deepEqual(errors,[]);
 }finally{await b.close()}
})()
