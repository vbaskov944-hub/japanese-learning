const {chromium}=require('playwright');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const launch={executablePath:process.env.CHROMIUM||undefined};
(async()=>{
 const server=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync(path.join(root,'kana-start.html')))});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const b=await chromium.launch(launch);
 try{
  const c=await b.newContext({serviceWorkers:'block'}),p=await c.newPage();
  await p.goto('http://127.0.0.1:'+server.address().port+'/kana-start.html');
  const phrases=await p.evaluate(()=>{
   const seen=new Set(), jp=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々]+(?:[ \u3000、。・（）]+[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々]+)*[。？！]?/gu;
   function add(it){
    if(typeof it==='string')for(const match of it.matchAll(jp))seen.add(match[0]);
    else if(Array.isArray(it))it.forEach(add);
   }
   for(const hash of ['hiragana','katakana','kanji','words','lesson1','N5']){
    history.replaceState(null,'','#'+hash);route();
    const walk=document.createTreeWalker(hash==='lesson1'?$('lesson'):$('catalog'),NodeFilter.SHOW_TEXT);
    while(walk.nextNode())add(walk.currentNode.nodeValue);
   }
   for(let i=1;i<=24;i++)for(const q of lessonQuestions(i))add(q);
   for(const c of checkpoints)for(const q of checkpointQuestions(c))add(q);
   for(const q of [...practiceSets.N5,...Object.values(shortTests).filter(x=>x.level==='N5').flatMap(x=>x.questions)])add(q);
   return [...seen].sort();
  });
  fs.writeFileSync(path.join(root,'src/n5-exposed-ja.json'),JSON.stringify(phrases,null,2)+'\n');
  console.log(phrases.length);
 }finally{await b.close();server.close()}
})().catch(err=>{console.error(err.message);process.exitCode=1});
