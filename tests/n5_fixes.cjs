const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const url='https://n5.test/japanese-learning/',shots=process.env.N5_SHOTS;
async function snap(p,name,selector){
 if(!shots)return;
 await p.locator(selector).first().evaluate(e=>scrollBy(0,e.getBoundingClientRect().top-105));
 await p.screenshot({path:path.join(shots,name+'.png')})
}
async function go(p,k){await p.evaluate(k=>location.hash=k,k);await p.waitForFunction(k=>lastPage===k,k)}
const mode=(p,v)=>p.getByLabel('Формат',{exact:true}).selectOption(v);
async function type(p,v){await p.locator('textarea').fill(v);await p.locator('.ime-box button').click()}
async function storage(page){
 const p=await page('n5-topic-3');
 const cues=()=>p.locator('#n5-grammar .n5-hint').evaluateAll(nodes=>nodes.map(el=>[el.innerText,el.querySelector('[data-sound]')?.dataset.sound,el.querySelector('.n5-romaji')?.textContent]));
 await p.locator('#reference-toggle').click();await p.locator('#n5-grammar .prose-toggle').first().click();
 assert.equal((await cues()).filter(a=>a[1]==='は'&&a[2]==='ha').length,2);
 await p.locator('#n5-grammar button[data-sound="は"]').first().click();
 await p.waitForFunction(()=>playing?.reading==='は'&&playing.audio.currentTime>0);
 await snap(p,'kana-ha','#n5-grammar');
 for(let [n,key,rom]of [[5,'わ','wa'],[11,'え','e'],[10,'お','o']]){
  await go(p,'n5-topic-'+n);assert((await cues()).some(a=>a[1]===key&&a[2]===rom),key)
 }
 assert.deepEqual(await p.evaluate(()=>['は','へ','を'].map(k=>studyEntry(k)[1])),['は','へ','を']);
 await go(p,'n5-topic-4');await p.locator('#reference-toggle').click();
 const guide=await p.locator('#n5-grammar').innerText();
 assert(!guide.includes('меняют звук предыдущего знака на'));assert(!/хлоп|моры|отстуч|такт|мору/i.test(guide));
 for(const term of ['маленькая ょ','きって','протяни','びょういん','びよういん'])assert(guide.includes(term),term);
 assert.equal(await p.locator('.beat').count(),10);await snap(p,'mora','#n5-grammar');
 await go(p,'n5-topic-1');await p.locator('[data-jump=practice]').click();await p.locator('#practice .menu button').first().click();
 await go(p,'n5-writing');await p.locator('.ink-unit').selectOption('7');
 await p.locator('.ink-grid svg').first().tap();await p.locator('.ink-check').click();await p.locator('[data-grade=yes]').click();
 await go(p,'n5-syntax-11');await mode(p,'complete');await type(p,'へ');
 await go(p,'n5-backup');
 await p.evaluate(()=>{
  persist(ixKey,{done:{'kind-2':1},resume:{id:'job-4',index:1,alt:true},translation:true});
  persist(appearanceKey,{japan:'120',theme:'dark',translation:false,furigana:true});
  persist(libraryKey,{'word:0':{note:'Моя заметка',lists:['Приветствия']}});
  setPref('minutes',30);
  const e={order:2,form:1,id:'saved',section:2,cursor:66,finished:true,heard:true,deadline:null,answers:mockForms[1].map(t=>t.answer)};
  recordCourseValue('exam',e);persist(historyKey,[{...e,saved:Date.now()}])
 });
 const raw=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('kana-')).map(k=>[k,JSON.parse(localStorage[k])])));
 const expected=await raw(p);
 const [download]=await Promise.all([p.waitForEvent('download',{timeout:7000}),p.getByText('Скачать копию JSON',{exact:true}).click()]);
 const file=fs.readFileSync(await download.path()),data=JSON.parse(file);
 assert.deepEqual(data.records,expected);assert(expected['kana-n5-notebook-v1'][7].yes);
 const q=await page('n5-backup');
 await q.locator('input[type=file]').setInputFiles({name:'copy.json',mimeType:'application/json',buffer:file});
 await Promise.all([q.waitForEvent('load'),q.getByText('Подтвердить замену',{exact:true}).click()]);
 assert.deepEqual(await raw(q),expected);
 await go(q,'n5-syntax-11');await mode(q,'complete');assert.match(await q.locator('#n5-syntax-practice').innerText(),/сверено — 1 из 1/);
 await snap(q,'restored','#n5-syntax-practice');
 const cases=await q.evaluate(()=>{
  const same=()=>JSON.stringify(Object.entries(localStorage).sort());
  const old=snapshot();for(const k of optionalKeys)delete old.records[k];old.count=Object.keys(old.records).length;
  restoreBackup(old);const retained=optionalKeys.every(k=>localStorage.getItem(k)!==null);
  const orig=same(),invalid=[];
  for(const [k,v]of [[ixKey,{done:{bad:-1}}],[compositionKey,{bad:'done'}],[notebookKey,{7:{yes:-1}}],[appearanceKey,{theme:1}],[libraryKey,{'word:0':{note:'test',lists:[4]}}]]){
   const bad=snapshot();bad.records[k]=v;try{restoreBackup(bad);invalid.push(false)}catch{invalid.push(orig===same())}
  }
  const fresh=snapshot();fresh.records[prefsKey].minutes=60;
  const set=Storage.prototype.setItem;let calls=0,rollback=false;
  Storage.prototype.setItem=function(k,v){if(++calls===fresh.count)throw new DOMException('Full','QuotaExceededError');set.call(this,k,v)};
  try{restoreBackup(fresh)}catch{rollback=orig===same()}
  Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError')};
  schedule('lesson:2:0',2,true);const emergency=validateBackup(snapshot())[dailyKey]['lesson:2:0']?.step;
  Storage.prototype.setItem=set;
  return [retained,...invalid,rollback,emergency]
 });
 assert.deepEqual(cases,[true,true,true,true,true,true,true,1]);
 console.log('PASS contextual keys, actual export/import, full storage equality, legacy, malformed, rollback and quota');await p.close();await q.close()
}
async function notebook(page){
 const p=await page('n5-writing');
 for(const theme of ['light','dark']){
  await p.emulateMedia({colorScheme:theme});await p.locator('.ink-unit').selectOption('7');
  assert.equal(await p.locator('.ink-numbers').isVisible(),false);
  assert.match(await p.locator('.ink-model-note').innerText(),/без порядка/);
  await snap(p,'time-'+theme,'.ink-head');
  const results=await p.evaluate(()=>{
   const change=(selector,v)=>{const a=document.querySelector(selector);a.value=v;a.onchange({target:a})};
   let tasks=0,mixed=0,unmodeled=0;
   for(let i=1;i<=24;i++){
    change('.ink-unit',i);
    for(const [j,item] of inkItems(i).entries()){
     change('.ink-task',j);tasks++;
     const grid=document.querySelector('.ink-grid'),fallback=[...grid.querySelectorAll('text[lang]')];
     const hasOrder=!!grid.querySelector('path');
     if(fallback.length)hasOrder?mixed++:unmodeled++;
     if(grid.childElementCount!==[...item.text].length||!!document.querySelector('.ink-numbers').offsetWidth!==hasOrder||
        fallback.some(a=>{let r=a.getBBox();return r.width<65||r.height<65||r.x<0||r.x+r.width>110||parseFloat(getComputedStyle(a).opacity)<.4}))
       return [item.text,fallback.map(a=>[a.getBBox().x,a.getBBox().width])];
    }
   }return [tasks,mixed,unmodeled]
  });
  assert.deepEqual(results,[272,63,61])
 }
 await go(p,'n5-topic-1');await p.locator('[data-jump=practice]').click();await p.locator('#practice .menu button').first().click();await go(p,'n5-queue');
 const pick=p.getByLabel('Показать карточки');await pick.selectOption('all');await p.getByText('☆ В избранное',{exact:true}).click();
 await pick.selectOption('star');await p.getByText('★ В избранном',{exact:true}).click();
 assert.equal(await p.locator('.review-prompt').count(),0);assert(await pick.evaluate(e=>document.activeElement===e));
 await snap(p,'star-cleared','main');await go(p,'n5-lexicon');await p.getByRole('searchbox').fill('гакко:');
 assert.equal(await p.locator('#n5-lex tbody tr').filter({hasText:'学校'}).count(),1);
 console.log('PASS 272 ink tasks × 2 themes, favorites, transcription search');await p.close()
}
async function answers(page){
 const p=await page('n5-syntax-10');
 const tested=await p.evaluate(()=>{
  const byKind={},errors=[];
  for(const item of [...n5SyntaxTasks,...composeBank()]){
   const kind=item.kind||item.id.split('-')[0];
   if(kind==='free')continue;
   const good=item.answer||item.answers[0],alts=item.equivalents||item.answers||[good];
   const accepted=[good,...alts,good.split('').join('　'),good.replace(/。$/,'')];
   if(item.kind==='dictate'||item.kind==='produce')accepted.push(...spellings(item.text));
   const stem=syntaxNormalize(good),bad=['','　','誤答',stem+'誤',stem.length>1?stem.slice(0,-1):'（　）'];
   const error=accepted.find(a=>!answerMatches(item,a))??bad.find(a=>answerMatches(item,a));
   if(error!==undefined)errors.push([item.id,error]);
   byKind[kind]=(byKind[kind]||0)+1
  }
  return [byKind,errors]
 });
 assert.deepEqual(tested[1],[]);assert.equal(Object.keys(tested[0]).length,18);
 assert.equal(Object.values(tested[0]).reduce((a,b)=>a+b),514);
 const cases=await p.evaluate(()=>{
   const bank=composeBank(),dict=bank.find(t=>t.kind==='dictate'&&t.text==='駅へバスで行きます。');
   const translate=n5SyntaxTasks.find(t=>t.id==='translation-9');
   const rows=[
    [dict,['駅へバスでいきます。','えきへﾊﾞｽで行きます','駅 へ バス で 行きます'],['駅にバスで行きます','駅へバスで','駅へバスに行きます']],
    [translate,['私はバスで駅に行きます。','バスでえきへいきます','駅へバスで行きます'],['駅をバスで行きます','駅へ行きます','バスに駅で行きます']],
    [bank.find(t=>t.kind==='repair'&&t.unit===11),['学校に行きます','がっこうへいきます'],['学校を行きます','学校へ']],
    [bank.find(t=>t.kind==='produce'&&t.text==='パンを食べます。'),['私はパンを食べます。','ﾊﾟﾝ を たべます'],['パンは私を食べます','私はパン食べます']],
    [bank.find(t=>t.kind==='change'&&t.unit===16),['書いて','かいて'],['書きて','書い']],
    [bank.find(t=>t.kind==='complete'&&t.unit===19),['ません','ましょう'],['ませんでした','ましょ']],
   ];
   return rows.map(([t,yes,no])=>yes.every(v=>answerMatches(t,v))&&no.every(v=>!answerMatches(t,v)))
 });
 assert(cases.every(Boolean),JSON.stringify(cases));
 await mode(p,'translation');await type(p,'私は水を飲みます。');
 assert.equal(await p.locator('.answer-ok').count(),1);assert.equal(await p.evaluate(()=>daily['syntax:translation-7'].fail),0);
 await snap(p,'translation','.answer-ok');
 await go(p,'n5-syntax-5');await mode(p,'translation');await type(p,'私は、学。生で、す。');
 assert.match(await p.locator('.answer-review').innerText(),/границы/);
 await snap(p,'punctuation','.answer-review');
 await go(p,'n5-syntax-11');await mode(p,'dictate');await type(p,'駅へバスでいきます。');
 assert.equal(await p.locator('.answer-ok').count(),0);
 assert.match(await p.locator('.ime-box small').innerText(),/прослушайте/);
 await snap(p,'before-audio','.ime-box');
 await p.locator('#n5-syntax-practice [data-sound]').first().click();
 await p.waitForFunction(()=>playing?.audio.currentTime>0);
 await p.locator('textarea').press('Enter');assert.equal(await p.locator('.answer-ok').count(),1);
 await snap(p,'dictation','.answer-ok');
 await p.locator('.compose-feedback .primary').click();await type(p,'母と駅に行きます。');
 assert.match(await p.locator('.ime-box small').innerText(),/прослушайте/);
 await mode(p,'repair');await p.locator('textarea').dispatchEvent('compositionstart');
 await p.locator('textarea').fill('学校へ行きます');await p.locator('textarea').press('Enter');
 assert(await p.locator('.ime-box button').isDisabled());await p.locator('textarea').dispatchEvent('compositionend');
 await p.locator('textarea').press('Enter');assert.equal(await p.locator('.answer-ok').count(),1);
 await go(p,'n5-syntax-10');await mode(p,'free');await type(p,'あ');
 assert.equal(await p.locator('.answer-ok').count(),0);
 assert.match(await p.locator('.compose-feedback').innerText(),/автоматически не оценивается/);
 console.log('PASS 514 objective items, six contrast sets, SRS, punctuation, audio gate, IME and self-check');await p.close()
}
(async()=>{
 const apple=!!process.env.APPLE,b=await (apple?webkit:chromium).launch({executablePath:apple?process.env.WEBKIT:process.env.CHROMIUM});
 try{
  const page=async k=>{
   const p=await b.newPage({viewport:{width:375,height:812},hasTouch:true,isMobile:true,serviceWorkers:'block'});p.setDefaultTimeout(12000);
   p.on('pageerror',err=>{throw err});
   await p.route('**/*',r=>{let f=path.basename(new URL(r.request().url()).pathname);
    if(f==='japanese-learning')f='index.html';
    return r.fulfill({path:path.join(__dirname,'../_site',f)})});
   await p.goto(url+'#'+k);return p
  };
  await answers(page);await storage(page);await notebook(page);
 }finally{await b.close()}
})().catch(err=>{console.error(err.stack?.slice(0,800));process.exitCode=1})
