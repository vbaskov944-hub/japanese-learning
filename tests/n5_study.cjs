const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium, devices} = require('playwright');

const root = path.resolve(__dirname, '..');
const files = {'kana-start.html':'text/html; charset=utf-8','kana-sw.js':'text/javascript',
  'kana.webmanifest':'application/manifest+json','kana-icon.png':'image/png'};

async function main(){
  const server=http.createServer((request,response)=>{
    const name=new URL(request.url,'http://localhost').pathname.slice(1);
    if(!files[name])return response.writeHead(404).end();
    response.setHeader('content-type',files[name]);
    fs.createReadStream(path.join(root,name)).pipe(response);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const rootUrl='http://127.0.0.1:'+server.address().port+'/kana-start.html';
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  try{
    const context=await browser.newContext({...devices['iPhone 13'],viewport:{width:320,height:780}});
    await context.addInitScript(()=>{
      Object.defineProperty(speechSynthesis,'getVoices',{value:()=>[]});
    });
    const page=await context.newPage(),errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    async function route(name){
      await page.goto(rootUrl+'#'+name);
      await page.waitForFunction(name=>lastPage===name,name);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),name);
    }
    await route('n5-lexicon');
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    assert.deepEqual(await page.evaluate(()=>[
      courseLexicon.length,
      courseLexicon.filter(([word,reading])=>!audioPayload(n5Support.words[lexiconKey([word,reading])])).length,
      romanizeN5('とうきょう がっこう まっちゃ しんよう せんせい こーひー わたし [は] こうえん [へ] みず [を]'),
      n5SyntaxTasks.length,
      Object.keys(syntaxKinds).every(kind=>[1,2,3].every(level=>
        n5SyntaxTasks.filter(task=>task.id.startsWith(kind+'-')&&task.level===level).length===10)),
      n5Content.grammar && Object.values(n5Content.grammar).flat().every(card=>card.examples.every(example=>audioPayload(example[4]))),
      n5SyntaxTasks.filter(task=>!studyEntry(task.text)?.[1]||!audioPayload(studyEntry(task.text)[1])).map(task=>task.id),
      Object.values(n5Content.wordExamples).flatMap(Object.values).filter(([reading,,,recorded])=>{
        const key=recorded||studyEntry(n5KanaText(reading))?.[1];
        return !key||!audioPayload(key);
      }).map(row=>row[0]),
    ]),[829,0,"tōkyō gakkō matcha shin'yō sensei kōhī watashi wa kōen e mizu o",390,true,true,[],[]]);
    const search=page.getByRole('searchbox');
    await search.fill('お釣り');
    const card=page.locator('#n5-lex tbody tr');
    assert(await card.locator('.n5-romaji').filter({hasText:/^otsuri$/}).isVisible());
    const toggle=page.getByRole('checkbox',{name:'Ромадзи',exact:true});
    const readingControls=page.locator('#catalog .reading-toggle');
    await readingControls.click();
    await toggle.uncheck();
    await page.reload();
    await readingControls.click();
    assert(!(await toggle.isChecked()));
    await toggle.check();
    await search.fill('お釣り');
    const audio=card.getByRole('button',{name:'Прослушать: お釣り',exact:true});
    await context.setOffline(true);
    await audio.click();
    await page.waitForFunction(()=>playing?.audio?.currentTime>0);
    await page.locator('#n5-player select').selectOption('1');
    assert.equal(await page.evaluate(()=>playing.audio.playbackRate),1);
    await page.getByRole('button',{name:'Стоп',exact:true}).click();
    assert(await page.evaluate(()=>playing===null));

    await route('n5-syntax');
    const practice=page.locator('#n5-syntax-practice');
    assert(await practice.getByText('Решено: 0 из 30').isVisible());
    assert.equal(await practice.locator('.n5-romaji').count(),0);
    await practice.locator('section .row button').evaluateAll(nodes=>nodes.find(node=>node.textContent!=='Тема').click());
    assert(await practice.getByText(/^Пока неверно/).isVisible());
    assert(await practice.locator('.n5-role-legend').isVisible());
    assert(await practice.locator('.n5-romaji').isVisible());
    await practice.getByRole('checkbox',{name:'Только ошибки'}).check();
    await practice.getByRole('button',{name:'Тема',exact:true}).click();
    assert(await practice.getByText(/^Верно/).isVisible());
    await practice.getByRole('button',{name:'Дальше',exact:true}).click();
    assert(await practice.getByText('В этой выборке ошибок нет.').isVisible());
    await practice.getByRole('checkbox',{name:'Только ошибки'}).uncheck();
    await practice.getByLabel('Формат',{exact:true}).selectOption('translation');
    await practice.getByRole('textbox',{name:'Ответ по-японски'}).fill('がくせいです。');
    await practice.getByRole('button',{name:'Проверить',exact:true}).click();
    assert(await practice.getByText(/^Верно/).isVisible());
    await route('n5-topic-19');
    assert(await page.getByRole('link',{name:'Ещё задания по грамматике этой темы'}).isVisible());
    assert.equal(await page.locator('#practice .n5-romaji').count(),0);
    await route('n5-final');
    await page.getByText('Начать без таймера').click();
    assert.equal(await page.locator('#n5-exam .n5-romaji').count(),0);
    assert.deepEqual(errors,[]);
    await context.close();

    const system=await browser.newContext();
    await system.addInitScript(()=>{
      Object.defineProperty(speechSynthesis,'getVoices',{value:()=>[
        {lang:'en-US',localService:true},{lang:'ja-JP',localService:true}
      ]});
      Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {constructor(text){this.text=text}}});
      Object.defineProperty(speechSynthesis,'speak',{value:utterance=>{
        window.selectedSpeech=[utterance.lang,utterance.voice.lang,utterance.rate,utterance.text];
      }});
      HTMLMediaElement.prototype.play=()=>Promise.reject(new DOMException('test decode error','NotSupportedError'));
    });
    const withFallback=await system.newPage();
    await withFallback.goto(rootUrl+'#n5-lexicon');
    await withFallback.getByRole('searchbox').fill('お釣り');
    await withFallback.getByRole('button',{name:'Прослушать: お釣り',exact:true}).click();
    await withFallback.waitForFunction(()=>playing?.system===true);
    const chosen=await withFallback.evaluate(()=>window.selectedSpeech);
    assert.deepEqual(chosen.slice(0,3),['ja-JP','ja-JP',.8]);
    assert.match(chosen[3],/[ぁ-ゖァ-ヺ一-龯]/u);
    await withFallback.getByRole('button',{name:'Стоп',exact:true}).click();
    assert.equal(await withFallback.evaluate(()=>playing),null);
    await system.close();
    console.log('PASS 829 dictionary recordings, Hepburn, 390 tasks, progress/retry, alternate answer, spoiler guard and offline audio without voices');
  }finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
}
main().catch(error=>{console.error(error);process.exitCode=1});
