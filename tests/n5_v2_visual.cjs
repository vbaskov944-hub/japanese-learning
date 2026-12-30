const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});
 try{
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('http://lesson.test/**',r=>r.fulfill({path:'_site/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
 await p.goto('http://lesson.test/#n5-topic-1');
 const dir=process.env.BOARD_SHOTS;if(dir)fs.mkdirSync(dir,{recursive:true});
 async function open(n,j){
 await p.evaluate(n=>location.hash='n5-topic-'+n,n);
 await p.waitForFunction(n=>lastPage==='n5-topic-'+n,n);
 await p.locator('.ls-launch').nth(j).evaluate(b=>b.click());
 await p.waitForSelector('#nx-body');
 const a=await p.evaluate(()=>{
 const nav=document.querySelector('.n5-unit-nav');
 return [document.querySelector('#nx').closest('.ls-stop').getBoundingClientRect().top,getComputedStyle(nav).position==='sticky'?nav.getBoundingClientRect().bottom:0,document.documentElement.scrollWidth-innerWidth];
 });
 if(a[0]+1<a[1]||a[2]>1)errors.push([n,j,a]);
 }
 for(let n=1;n<=24;n++){
 await open(n,0);
 if(dir)await p.screenshot({path:dir+'/unit-'+String(n).padStart(2,'0')+'.png'})
 }
 await p.setViewportSize({width:844,height:390});await open(9,0);
 if(dir)await p.screenshot({path:dir+'/U4.png'});
 await p.setViewportSize({width:320,height:800});await p.evaluate(()=>setPref('size',200));await open(5,1);
 if(dir)await p.screenshot({path:dir+'/U5.png'});
 assert.deepEqual(errors,[]);console.log('PASS 24 entries, U4, U5')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
