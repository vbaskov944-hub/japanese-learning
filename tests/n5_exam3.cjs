const assert=require('node:assert/strict');
const engine=require('playwright')[process.env.ENGINE||'chromium'];
(async()=>{
 const browser=await engine.launch({executablePath:process.env.CHROMIUM||undefined});
 try{
  const p=await browser.newPage({viewport:{width:320,height:700}});
  await p.route('https://n5.test/**',r=>r.fulfill({path:require('node:path').resolve(__dirname,'../kana-start.html'),contentType:'text/html; charset=utf-8'}));
  await p.goto('https://n5.test/#n5-final');
  const results=await p.evaluate(()=>mockForms.map((qs,form)=>{
   const panel=document.createElement('section');
   const e={form,order:2,finished:true,section:2,cursor:66,answers:qs.map(q=>q.answer)};
   mockView(panel,e);
   const clear=panel.textContent.includes('Все ответы верны');
   panel.replaceChildren();
   e.answers.fill(null,43);
   e.answers[0]=(e.answers[0]+1)%4;
   const snapshot=JSON.stringify(e);
   mockView(panel,e);
   filterResults(panel,e);
   const scene=document.createElement('div');
   qs.filter(q=>q.scene).forEach(q=>mockScene(scene,q));
   return [clear,panel.textContent.includes('Ошибок — 1 · пропусков — 24'),
    panel.querySelector('p strong')?.parentElement.querySelector('a')?.hash,
    panel.querySelectorAll(':scope>details:not([hidden])').length,
    scene.querySelectorAll('.mock-scene>div').length,!scene.textContent.includes('✏'),snapshot===JSON.stringify(e)]
  }));
  assert.deepEqual(results,Array(3).fill([true,true,'#n5-lab',25,5,true,true]));
  console.log('N5 exam review · 3 forms OK');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
