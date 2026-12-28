/* Run on the Pages build. APPLE=1 uses WebKit. All data is in an isolated profile. */
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const apple=!!process.env.APPLE;
 const b=await (apple?webkit:chromium).launch({executablePath:apple?process.env.WEBKIT:process.env.CHROMIUM});
 try{
  const p=await b.newPage({viewport:{width:320,height:780},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('http://print.test/**',r=>r.fulfill({path:'_site/index.html',contentType:'text/html; charset=utf-8'}));
  await p.goto('http://print.test/#tables');
  const go=async k=>{await p.evaluate(k=>location.hash=k,k);await p.waitForFunction(k=>lastPage===k,k)};
  await go('n5-topic-5');
  const stats=await p.evaluate(()=>{
   function collect(rows,lex=false){
    let n=0,marked=0,full=0;
    for(const [w,k,c] of rows){
     const line=document.createElement('p');line.textContent=w;
     annotateLine(line,k,c,null,null,lex?visibleWords[n]:null);
     n++;if(line.dataset.reader)marked++;
     if(line.dataset.reader==='analysis')full++;
     if(line.textContent!==w)throw Error(w);
    }
    return [rows.length,marked,full]
   }
   for(const {parts,unit} of analyses.values())parts.forEach(([role,w],i)=>{
    if(!role)return;
    const t=readerPart(parts,i,unit);
    if(!t.meaning||!t.reading||!readerRoles[t.name])throw Error(w);
   });
   for(const [text,{parts}] of richContexts){
    if(text.replace(/[。、？！]/g,'')!==syntaxText(parts))throw Error(text);
    parts.forEach(([,w],i)=>{
     const t=readerPart(parts,i);
     if(!t.meaning||!t.rule||!t.reading||!readerRoles[t.name])throw Error(text+' '+w)
    })
   }
   for(const [start,token,expected] of [['はを','は','зубы'],['しゃしんをとって','とって','撮る'],['もういちどいって','いって','言う'],['ちちはバス','きます','来る'],['いっしょにさんぽ','さんぽしませんか','散歩する'],['ここではたばこ','で','место действия']]){
    const {parts}=[...richContexts].find(([k])=>k.startsWith(start))[1];
    const t=readerPart(parts,parts.findIndex(x=>x[1]===token));
    if(![t.base,t.meaning,t.rule].join(' ').includes(expected))throw Error(start+' '+token)
   }
   return [collect(Object.values(n5Content.grammar).slice(4).flatMap(cs=>cs.flatMap(c=>c.examples))),
    collect(lab.scenes.flatMap(x=>x.lines)),collect(visibleWords.map(x=>contextFor(x)[0]),true)]
  });
  assert.deepEqual(stats.slice(0,2),[[96,96,96],[36,36,36]]);
  assert.deepEqual(stats[2],[791,791,791]);
  const token=p.locator('#n5-grammar .reader-token[data-role=h]').first();
  await token.tap();
  const sheet=p.locator('.reader-sheet');
  assert.match(await sheet.innerText(),/тему/);
  assert.equal(await sheet.locator('button[data-sound]').getAttribute('data-sound'),'わ');
  await sheet.getByLabel('Следующий фрагмент').tap();
  assert.match(await sheet.locator('h2').innerText(),/学生/);
  assert.equal(await sheet.locator('.reader-context mark').innerText(),'学生');
  await p.keyboard.press('ArrowLeft');
  assert.equal(await sheet.locator('.reader-context mark').innerText(),'は');
  await p.keyboard.press('Escape');await sheet.waitFor({state:'detached'});
  await token.press('Enter');await sheet.locator('.reader-close').tap();
  await go('n5-lab');assert.equal(await p.locator('.reader-token').count(),0);
  await go('n5-final');assert.equal(await p.locator('.reader-token').count(),0);
  await go('n5-lexicon');
  await p.getByRole('searchbox').fill('школа');
  await p.locator('.personal-edit').click();
  const memo='Вспомнить 学校 <b>тест</b>';
  await sheet.locator('textarea').fill(memo);
  await sheet.locator('input').fill('Учёба');
  await sheet.getByText('Сохранить').click();
  await p.reload();
  await p.locator('#lex-reset').click();
  await p.locator('#lex-theme').selectOption({label:'Учёба'});
  assert.equal(await p.locator('.lex-card').count(),1);
  assert.equal(await p.locator('.personal-note').innerText(),memo);
  assert(await p.evaluate(()=>{
   const copy=snapshot();
   const key=Object.keys(library)[0];validateBackup(copy);
   localStorage.removeItem(libraryKey);restoreBackup(copy);
   if(localValue(libraryKey,{})[key].note!==library[key].note)return false;
   copy.records[libraryKey][key].lists=[null];
   try{restoreBackup(copy);return false}catch{return localValue(libraryKey,{})[key].note===library[key].note}
  }));
  await p.locator('.personal-edit').click();await sheet.locator('input[type=checkbox]').uncheck();
  await sheet.locator('textarea').fill('');await sheet.getByText('Сохранить').click();
  assert.equal(await p.locator('.lex-card').count(),30);
  await go('n5-bridge');await p.getByRole('button',{name:'行く',exact:true}).click();
  assert(await p.locator('#daily-content input').isVisible());
  await go('N5');assert.equal(await p.locator('.journey button').count(),5);
  await p.locator('.journey button').last().click();assert(await p.locator('h2:focus').count());
  assert.equal(await p.locator('.stroke-replay:visible').count(),0);
  assert.deepEqual(errors,[]);console.log('PASS',stats);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
