const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http'),cp=require('child_process');
(async()=>{
 const server=http.createServer((req,res)=>{
  const file=req.url.slice(1);
  if(!['download.html','kana-start.html','kana-n5-web.zip'].includes(file))return res.writeHead(404).end();
  res.setHeader('content-type',file.endsWith('html')?'text/html; charset=utf-8':'application/zip');
  fs.createReadStream('_site/'+file).pipe(res)
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});
 try{
  const p=await b.newPage({viewport:{width:320,height:760},acceptDownloads:true});
  const base=process.env.SITE||'http://127.0.0.1:'+server.address().port+'/';
  const page=await p.goto(base+'download.html');
  assert.equal(page.status(),200);
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
  for(const name of ['kana-start.html','kana-n5-web.zip']){
   assert(!fs.readFileSync('_site/kana-sw.js','utf8').includes(name));
   const [file]=await Promise.all([p.waitForEvent('download'),p.locator('a[download="'+name+'"]').click()]);
   assert.equal(file.suggestedFilename(),name);assert.equal(await file.failure(),null);
   const target=await file.path();
   if(name.endsWith('html'))assert(fs.readFileSync(target).equals(fs.readFileSync('_site/'+name)));
   else cp.execFileSync('python3',['-c',"import zipfile,sys,pathlib; z=zipfile.ZipFile(sys.argv[1]); assert not z.testzip() and z.read('kana-start.html')==pathlib.Path('_site/kana-start.html').read_bytes()",target]);
   console.log('PASS',name,fs.statSync(target).size)
  }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e.stack.slice(0,440));process.exit(1)})
