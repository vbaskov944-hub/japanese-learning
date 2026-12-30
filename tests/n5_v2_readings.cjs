const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
(async()=>{
 const b=await (process.env.APPLE?webkit:chromium).launch({executablePath:process.env.APPLE?process.env.WEBKIT:process.env.CHROMIUM});
 try{
  const p=await b.newPage({serviceWorkers:'block'});
  await p.route('http://dictation.test/**',r=>r.fulfill({path:'_site/index.html'}));
  await p.goto('http://dictation.test/');
  const results=await p.evaluate(()=>{
   const errors=[],counts={contexts:0,mixed:0,negative:0,practice:0,dictation:0};
   const verify=(model,v,expected=true)=>{
    if(answerMatches({kind:'dictate',answers:[model]},v)!==expected)errors.push([model,v,expected]);
   };
   for(const [ja,k] of lab.context){
    const info=richContexts.get(parseKey(ja));
    if(!info){verify(ja,n5KanaText(k));continue;}
    counts.contexts++;
    verify(ja,n5KanaText(k));verify(ja,ja);
    let offset=0;
    for(const [,w,y] of info.parts){
     const idx=ja.indexOf(w,offset);
     if(idx<0)throw Error('Missing part '+w+' in '+ja);
     offset=idx+w.length;
     if(!/[一-龯々]/.test(w))continue;
     const replace=value=>ja.slice(0,idx)+value+ja.slice(offset);
     verify(ja,replace(n5KanaText(y)));counts.mixed++;
     verify(ja,replace('ぬ'+n5KanaText(y)),false);counts.negative++;
    }
   }
   for(const {parts} of n5Practice.sentences){
    verify(syntaxText(parts),n5KanaText(syntaxKana(parts)));counts.practice++;
   }
   for(const t of composeBank().filter(t=>t.kind==='dictate')){
    verify(t.text,t.kana);counts.dictation++;
   }
   for(const [model,good,bad] of [
    ['昨日本を読みました。','きのう本を読みました','さくにほんを読みました'],
    ['毎朝七時に起きます。','毎朝しちじに起きます','毎朝なのじに起きます'],
    ['午前九時五分です。','ごぜん九時ごふんです','午前きゅうじ五分です'],
    ['午後三時半です。','ごご三時はんです','午後さんとき半です'],
    ['一月一日は休みです。','一月ついたちは休みです','一月いちにちは休みです'],
    ['八月は一日中暑いです。','八月はいちにちじゅう暑いです','八月はついたち中暑いです'],
    ['電話番号を忘れました。','電話ばんごうを忘れました','電はな番号を忘れました'],
    ['私は学生です。','わたしは学生です','わたしわ学生です'],
    ['土曜日に行きます。','どようびに行きます','土曜日、行きます。']
   ]){verify(model,good);verify(model,bad,false)}
   return {counts,errors};
  });
  assert.equal(results.counts.contexts,355);assert.equal(results.counts.practice,30);
  assert.equal(results.counts.mixed,934);assert.equal(results.counts.negative,934);assert.equal(results.counts.dictation,49);
  console.log(results.counts);assert.deepEqual(results.errors,[]);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
