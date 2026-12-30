const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
(async()=>{
 const b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});
 try{
 const p=await b.newPage({serviceWorkers:'block',reducedMotion:'reduce'}),issues=[];
 p.on('pageerror',e=>issues.push(e.message));
 await p.route('http://lesson.test/**',r=>r.fulfill({path:'_site/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
 await p.goto('http://lesson.test/#home');
 let count=0;
 for(const [width,height] of [[390,844],[1366,768],[360,800],[430,932],[768,1024],[1920,1080]]){
 await p.setViewportSize({width,height});
 for(const theme of ['light','dark']){
 await p.evaluate(theme=>{displayPrefs.theme=theme;applyDisplay()},theme);
 for(const id of ['home','N5','n5-topic-1','n5-topic-20','n5-practice','n5-queue','n5-lexicon','n5-final','n5-life']){
 await p.evaluate(id=>location.hash=id,id);
 await p.waitForFunction(id=>lastPage===id,id,{timeout:6000});
 const size=await p.evaluate(()=>{scrollTo(0,0);return document.documentElement.scrollWidth});
 if(size>width+1)issues.push([width,theme,id,size]);
 if(process.env.SHOTS&&(width===390||width===1366||id==='home'))await p.screenshot({path:process.env.SHOTS+'/'+width+'-'+theme+'-'+id+'.jpg',quality:86});
 count++;
 }
 }
 }
 console.log(count,issues);assert.deepEqual(issues,[])
 }finally{await b.close()}
})()
