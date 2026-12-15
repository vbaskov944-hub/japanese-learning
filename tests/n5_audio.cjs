/* Exercise the actual lesson controls, including the decoded Web Audio signal. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs');
const expected=require('../src/audio-clips.json');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 const server=http.createServer((req,res)=>{
  res.setHeader('content-type','text/html; charset=utf-8');
  fs.createReadStream('kana-start.html').pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const Native=window.Audio;
   window.Audio=class extends Native{
    constructor(src){
     super(src);
     const ctx=window.testCtx??=new AudioContext();
     const input=ctx.createMediaElementSource(this),meter=ctx.createAnalyser();
     input.connect(meter);meter.connect(ctx.destination);
     const samples=new Float32Array(meter.fftSize);
     window.testClip=this;
     this.peak=0;
     const timer=setInterval(()=>{
      meter.getFloatTimeDomainData(samples);
      for(const sample of samples)this.peak=Math.max(this.peak,Math.abs(sample));
     },10);
     this.addEventListener('ended',()=>clearInterval(timer));
    }
   };
  });
  const url=process.env.N5_URL||'http://127.0.0.1:'+server.address().port+'/kana-start.html';
  await page.goto(url+'#lesson1',{timeout:90000});
  async function check(button,key,rate){
   await page.evaluate(()=>window.testClip=null);
   await button.click();
   await page.waitForFunction(()=>window.testClip?.ended,null,{timeout:8000});
   const data=await page.evaluate(()=>[testClip.src.split(',')[1],testClip.peak,testClip.playbackRate,testClip.preservesPitch]);
   assert(data[0]===expected[key],key+' wrong MP3');
   assert(data[1]>.025,key+' silent output');
   assert.equal(data[2],rate);assert(data[3]);
  }
  for(const key of 'あいうえお'){
   await page.locator('#letters').getByRole('button',{name:key,exact:true}).click({timeout:6000});
   await check(page.locator('#actions button').first(),key,.8);
  }
  await page.locator('#n5-player [data-speed]').selectOption('1');
  for(const [route,keys] of [['hiragana','あいうえおはへをしちつふじん'],['katakana','あいうえお']]){
   await page.evaluate(r=>location.hash=r,route);
   for(const key of keys)await check(page.locator('table button[data-sound="'+key+'"]').first(),key,1);
  }
  await page.evaluate(()=>location.hash='n5-topic-1');
  for(const key of ['いえ','うえ','あお','いい','あい','example-1'])await check(page.locator('[data-sound="'+key+'"]').first(),key,1);
  assert.deepEqual(errors,[]);
  console.log('PASS lesson, kana tables and topic 1, signal and identity at both speeds');
 }finally{server.close();await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,400));process.exitCode=1});
