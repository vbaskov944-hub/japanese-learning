const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});
 try{
 const errors=[],p=await b.newPage({serviceWorkers:'block',viewport:{width:360,height:800},reducedMotion:'reduce'});
 p.on('pageerror',e=>errors.push(e.message));
 if(!process.env.SITE)await p.route('http://lesson.test/**',r=>r.fulfill({path:'_site/index.html',contentType:'text/html; charset=utf-8'}));
 await p.goto((process.env.SITE||'http://lesson.test/')+'#n5-topic-1');
 await p.locator('#stop-2 .ls-launch').click();
 assert.deepEqual((await p.locator('#nx-body .mid .jp').allTextContents()).sort(),['あ','お']);
 assert.match(await p.locator('#nx-body').innerText(),/У какого знака/);
 if(process.env.SHOT)await p.locator('#stop-2').screenshot({path:process.env.SHOT});
 const count=await p.evaluate(()=>{
 const a=n5Interactive;
 for(let i=0;i<a.pairs.length;i++)for(let j=0;j<10;j++){
 a.kana(i,2);
 const choices=a.all('.mid .jp'),values=choices.map(v=>v.textContent);
 if(new Set(values).size!==values.length||!values.includes(a.st.target)||![...a.pairs[i][0]].every(c=>values.includes(c)))throw Error(values);
 choices.find(b=>b.textContent!==a.st.target).click();
 if(!document.querySelector('#msg.bad'))throw Error('wrong');
 choices.find(b=>b.textContent===a.st.target).click();
 if(!document.querySelector('#msg.good')||choices.some(b=>!b.disabled))throw Error('right')
 }
 return a.pairs.length
 });
 assert.deepEqual(errors,[]);console.log('PASS',count,'groups x 10, unique options, wrong answer, retry and lock')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
