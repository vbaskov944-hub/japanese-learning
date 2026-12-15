const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const {chromium, devices} = require('playwright');

const root = path.resolve(__dirname, '..');
const resources = {'kana-start.html':'text/html; charset=utf-8', 'kana-sw.js':'text/javascript',
  'kana.webmanifest':'application/manifest+json', 'kana-icon.png':'image/png'};
const launch = {executablePath: process.env.CHROMIUM || undefined};
const legacy = 'kana-n5-course-v1', prefix = 'kana-n5-progress:';
let version = '', missingIcon = false, url;

async function serve() {
  const server = http.createServer((req, res) => {
    const name = new URL(req.url, 'http://localhost').pathname.slice(1) || 'kana-start.html';
    if (!Object.hasOwn(resources, name) || (missingIcon && name === 'kana-icon.png')) return res.writeHead(404).end();
    res.setHeader('content-type', resources[name]);
    let body = fs.readFileSync(path.join(root, name));
    if (version && name === 'kana-sw.js') body = body.toString().replace(/const cacheName = prefix \+ '[^']+'/,
      `const cacheName = prefix + '${version}'`);
    res.end(body);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  url = `http://127.0.0.1:${server.address().port}/kana-start.html`;
  return server;
}
async function go(page, route) {
  await page.goto(url + '#' + route);
  await page.waitForFunction(route => lastPage === route, route);
}
async function lesson(page, n, allWrong = false) {
  await go(page, 'n5-topic-' + n);
  return page.evaluate(allWrong => {
    const n = Number(location.hash.split('-').at(-1));
    const panel = document.querySelector('#practice');
    for (const [i, q] of lessonQuestions(n).entries()) {
      const opts = [...panel.querySelectorAll('.menu button')];
      const answer = q[1][(q[2] + (allWrong || i === 0 ? 1 : 0)) % opts.length];
      opts.find(option=>option.textContent===answer).click();
      panel.querySelector(':scope > button:last-child').click();
    }
    return panel.querySelector('h2').textContent;
  }, allWrong);
}
async function stroke(page, context, mouse = false) {
  const pad = page.locator('#unit-writing svg');
  await pad.scrollIntoViewIfNeeded();
  const rows = await pad.evaluate(svg => Array.from(svg.children[0].querySelectorAll('path'), guide =>
    Array.from({length: 16}, (_, i) => {
      const pt = guide.getPointAtLength(guide.getTotalLength() * i / 15).matrixTransform(svg.getScreenCTM());
      return {x:pt.x, y:pt.y};
    })));
  if (mouse) {
    for (const [first, ...rest] of rows) {
      await page.mouse.move(first.x, first.y);
      await page.mouse.down();
      for (const point of rest) await page.mouse.move(point.x, point.y);
      await page.mouse.up();
    }
    return;
  }
  const session = await context.newCDPSession(page);
  try {
    for (const row of rows) {
      await session.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[row[0]]});
      for (const pt of row.slice(1)) await session.send('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:[pt]});
      await session.send('Input.dispatchTouchEvent', {type:'touchEnd', touchPoints:[]});
    }
  } finally { await session.detach(); }
}
async function examChoice(page, index, count) {
  const text=await page.evaluate(index=>examQuestions(courseState.exam)[courseState.exam.answers.length].options[index],index);
  await page.locator('#n5-exam .menu').getByRole('button',{name:text,exact:true}).click();
  await page.waitForFunction(count => courseState.exam.answers.length === count, count);
}
async function play(page, key, rate) {
  await page.locator(`button[data-sound="${key}"]:visible`).first().click();
  await page.waitForFunction(() => playing?.audio.currentTime > 0);
  assert.deepEqual(await page.evaluate(() => [playing.audio.playbackRate, playing.audio.preservesPitch]), [rate,true]);
  await page.evaluate(() => stopSound());
}

async function main() {
  const server = await serve();
  const browser = await chromium.launch(launch);
  const profile = fs.mkdtempSync(path.join(process.env.KANA_TEST_TEMP || os.tmpdir(),'kana-n5-regression-'));
  const errors = [];
  try {
    const context = await browser.newContext(devices['iPhone 13']);
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await go(page,'N5');
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    console.log('Chrome', browser.version());
    const facts = await page.evaluate(() => {
      const all = n5Topics.map((_, i) => lessonQuestions(i+1));
      const checks = all.flat().concat(checkpoints.flatMap(checkpointQuestions), practiceSets.N5,
        ...Object.values(shortTests).filter(t=>t.level==='N5').map(t=>t.questions));
      const han = text => text.match(/\p{Script=Han}/gu) ?? [];
      const known = new Set();
      const early = [];
      n5Topics.forEach((topic,i) => {
        (topic.readings??[]).flatMap(row=>han(row[0])).forEach(c=>known.add(c));
        all[i].forEach(([q,opts])=>early.push(...han(q+opts.join('')).filter(c=>!known.has(c))));
      });
      const keys = examBank.map(q => q.options[q.answer]);
      const audioKeys=new Set(checks.flatMap(q=>[q[4],q[5]]).concat(examBank.map(q=>q.sound),
        n5Topics.flatMap(topic=>topic.words.map(w=>w[1]))).filter(Boolean));
      return {topics:all.length, count:checks.length, early,
        primaryAudio:[...audioKeys].every(key=>audioPayload(key)&&!isMoraAudio(key)),
        grammarBlocks:Object.values(n5Content.grammar).flat().length,
        coverage:checks.every(([,opts,i,reason,sound,review])=>opts[i]&&reason&&new Set(opts).size===opts.length&&(clips[sound]||clips[review])),
        exam:keys, examKanji:examBank.every(q=>han(q.prompt+q.options.join('')).every(c=>known.has(c))),
        writing:n5Topics.every((_,i)=>writingTasks(i+1).every(w=>[...w.text].every(c=>writeModels[c])&&writingExample(i+1,w.text))),
        words:courseLexicon.length, uniq:new Set(courseLexicon.map(lexiconKey)).size,
        glossary:courseLexicon.filter(r=>['誰','誰か','あの','四時','四時間'].includes(r[0]))};
    });
    assert.equal(facts.topics,24);
    assert.equal(facts.count,331);
    assert.deepEqual(facts.early,[]);
    assert(facts.coverage && facts.examKanji && facts.writing && facts.primaryAudio);
    assert.equal(facts.grammarBlocks,52);
    const orders = await page.evaluate(() => Array.from({length: 24}, (_,i) =>
      optionOrder(['a','b','c'], 'trial-'+i)));
    assert(orders.every(order=>new Set(order).size===3));
    assert(new Set(orders.map(order=>order.join(','))).size>1);
    assert.equal(facts.words,facts.uniq);
    assert(facts.glossary.some(r=>r[0]==='誰か'&&r[1]==='だれか'&&r[2].startsWith('кто-то')));
    assert(facts.glossary.some(r=>r[0]==='誰'&&r[1]==='だれ'&&r[2]==='кто'));
    assert.deepEqual(facts.exam, 'がっこう|三十二|千百円|出口|На прошлой неделе|おおきい|カメラ|С другом|に|に|しずかな|まって|あけて|み|よまなかった|より|В субботу в 14:00|Внутри станции|700 иен|Завтрак|На автобусе за 15 минут|Дома за книгой|Вчера после полудня|На воскресенье|На понедельник|При встрече вечером|Направо|Молоко|Благодарность|Извиняются|Кошка|День рождения'.split('|'));
    console.log('PASS data, sequencing, dictionary and 32 independent exam answers', facts.words);

    await go(page,'n5-topic-1');
    await page.locator('#catalog a[href="#lesson1"]').click();
    assert.deepEqual(await page.locator('#lesson nav button').allTextContents(), ['С образцом','Письмо','На слух','Повторение']);
    await page.locator('#legacy-back').click();
    await page.waitForURL(url+'#n5-topic-1');
    assert.deepEqual(await page.locator('#catalog nav button').allTextContents(), ['Материал','Письмо','Задания']);
    await go(page,'n5-topic-6');
    assert(await page.locator('[data-n5-prose] span[lang=ja]').count()>0);
    await page.getByRole('button',{name:'Задания',exact:true}).focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>document.activeElement.closest('article').id),'practice');
    const savedOrder=await page.locator('#practice .menu button').allTextContents();
    await page.locator('#practice .menu button').first().click();
    await page.locator('#unit-writing select').selectOption({index:2});
    await page.locator('a[href="#katakana"]').click();
    await page.getByRole('link',{name:'‹ К уроку'}).click();
    assert(await page.locator('#practice .menu button').first().isDisabled());
    assert.deepEqual(await page.locator('#practice .menu button').allTextContents(),savedOrder);
    assert.equal(await page.evaluate(()=>document.activeElement.hash),'#katakana');
    assert.equal(await page.locator('#unit-writing select').evaluate(el=>el.selectedIndex),2);
    await page.getByText('Дальше',{exact:true}).click();
    await page.reload();
    assert.match(await page.locator('#practice > p').first().innerText(), /2 из 10/);
    await page.getByRole('link',{name:'‹ Все темы N5'}).first().click();
    await page.waitForFunction(()=>document.activeElement.hash==='#n5-topic-6');
    await page.evaluate(() => localStorage.clear());
    console.log('PASS navigation, lesson resume and keyboard focus');

    const observer = await context.newPage(), second = await context.newPage();
    await go(observer,'N5');
    await go(second,'n5-topic-2');
    assert.equal(await lesson(page,1,true),'Результат: 0 из 4');
    assert.match(await page.locator('#practice').innerText(), /Ошибок для повторения: 4/);
    await lesson(second,2);
    await observer.waitForFunction(()=>document.querySelector('#course-completed').textContent==='2');
    assert.deepEqual(await observer.evaluate(()=>courseState.done),[1,2]);
    await observer.close(); await second.close();
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    for(let n=1;n<=24;n++) {
      const count = await page.evaluate(n=>lessonQuestions(n).length,n);
      assert.equal(await lesson(page,n),`Результат: ${count-1} из ${count}`);
      await page.getByRole('button',{name:'Повторить ошибки · 1'}).click();
      assert.match(await page.locator('#practice > p').first().innerText(), /1 из 1/);
    }
    for(const route of ['n5-review-6','n5-review-12','n5-review-18','n5-review-24','practice-N5','n5-house','n5-school']){
      await go(page,route);
      const length = Number((await page.locator('#practice > p').first().innerText()).split(' из ')[1]);
      for(let i=0; i<length; i++) {
        await page.locator('#practice .menu button').first().click();
        await page.locator('#practice > button').last().click();
      }
      assert.match(await page.locator('#practice h2').innerText(),new RegExp(' из '+length+'$'));
    }
    console.log('PASS 24 lessons, 4 reviews, 3 extra scenarios and multi-tab completion');

    await go(page,'n5-lexicon');
    await page.locator('#lex-theme').selectOption('Покупки и еда');
    await page.locator('[type=search]').fill('сдача');
    assert.equal(await page.locator('#n5-lex tbody tr').count(),1);
    assert.match(await page.locator('#n5-lex tbody').innerText(),/お釣り/);
    await page.locator('#lex-theme').selectOption('Лексика уроков');
    for(const query of ['カメラ','かめら','ｶﾒﾗ']) {
      await page.locator('[type=search]').fill(query);
      assert.equal(await page.locator('#n5-lex tbody tr').count(),1);
      assert.equal(await page.locator('#n5-lex tbody button[data-sound="かめら"]').count(),1);
    }
    await go(page,'n5-topic-22');
    const comparisonExplanation=await page.locator('#unit-study').evaluate(section=>{
      const copy=section.cloneNode(true);
      for(const helper of copy.querySelectorAll('.n5-romaji,.n5-hint button'))helper.remove();
      return /Перед より стоит ориентир/.test(copy.textContent);
    });
    assert(comparisonExplanation,'The explanation must identify the comparison reference after より');
    assert.equal(await page.locator('[data-sound="example-22"]').getAttribute('aria-label'),'Прослушать предложение');
    assert.equal(await page.locator('[data-sound="n5-parts-22"]').getAttribute('aria-label'),'Прослушать по частям');
    assert(await page.evaluate(()=>audioPayload('example-22')===n5Speech['n5-full-22']));
    assert(await page.evaluate(()=>audioPayload('かめら')===n5Speech['n5-word-かめら']));
    console.log('PASS dictionary filtering and accessible pronunciation labels');

    const modelResults = await page.evaluate(() => {
      const small='っゃゅょッャュョ', large='つやゆよツヤユヨ';
      const points = ch => writeModels[ch].map(d=>sample(d).map(p=>[p.x,p.y]));
      return [Object.keys(writeModels).filter(ch=>evaluateStrokes(writeModels[ch],points(ch),small.includes(ch))),
        [...small].filter((ch,i)=>!evaluateStrokes(writeModels[ch],points(large[i]),true))];
    });
    assert.deepEqual(modelResults,[[],[]]);
    const wrongWriting = await page.evaluate(() => {
      const points = ch => writeModels[ch].map(d=>sample(d).map(p=>[p.x,p.y]));
      const check = (ch, drawn) => evaluateStrokes(writeModels[ch],drawn)?.text;
      return [
        check('一', points('一').map(row=>row.reverse())),
        check('二', points('二').reverse()),
        check('二', points('一')),
        check('シ', points('ツ')),
        check('ン', points('ソ')),
        check('か', points('か').map(row=>row.map(([x,y])=>[.65*x+8,.65*y+10]))),
      ];
    });
    assert.match(wrongWriting[0], /обратную сторону/);
    assert.match(wrongWriting[1], /Порядок черт/);
    assert.match(wrongWriting[2], /черт/);
    assert(wrongWriting[3], 'ツ must be rejected when tracing シ');
    assert(wrongWriting[4], 'ソ must be rejected when tracing ン');
    assert.equal(wrongWriting[5], undefined, 'Scaled か should be accepted');
    for(const [n,text] of [[2,'か'],[6,'カ'],[7,'一']]) {
      await go(page,'n5-topic-'+n);
      const select=page.locator('#unit-writing select');
      const index=await select.evaluate((el,text)=>Array.from(el.options).findIndex(o=>o.textContent.startsWith(text+' · ')),text);
      assert(index>=0);
      await select.selectOption({index});
      await stroke(page,context);
      await page.locator('#unit-writing').getByText('Отменить черту',{exact:true}).click();
      const erase=page.locator('#unit-writing').getByText('Стереть всё',{exact:true});
      if(await erase.isEnabled())await erase.click();
      await select.selectOption({index:index===0?1:0});
      await select.selectOption({index});
      await stroke(page,context,n===7);
      await page.locator('#unit-writing').getByText('Проверить',{exact:true}).click();
      assert.match(await page.locator('#unit-writing [role=status]').innerText(),new RegExp('Получилось: '+text));
      await page.reload();
      assert(await page.evaluate(([n,text])=>courseState.written[n].includes(text),[n,text]));
    }
    console.log('PASS 207 writing models, mistakes, small kana, scaling, mouse, touch and reload');

    await go(page,'n5-final');
    for(const [scores,want] of [[[8,8,8,8],'Зачёт · 32 из 32'],[[6,6,6,6],'Зачёт · 24 из 32'],
      [[8,7,5,4],'Нужно повторить · 24 из 32'],[[6,6,6,5],'Нужно повторить · 23 из 32']]) {
      if(await page.getByText('Новая попытка',{exact:true}).count()) await page.getByText('Новая попытка',{exact:true}).click();
      await page.getByText('Начать без таймера',{exact:true}).click();
      await page.waitForFunction(()=>courseState.exam?.order===1);
      const examKeys=await page.evaluate(()=>examQuestions(courseState.exam).map(q=>q.answer));
      for(let i=0;i<32;i++) {
        await examChoice(page,(examKeys[i]+(i%8<scores[i>>3]?0:1))%4,i+1);
        if(i===0) {
          const shown=await page.locator('#n5-exam .menu button').allTextContents();
          await page.reload();
          assert.equal(await page.evaluate(()=>courseState.exam.answers.length),1);
          assert.deepEqual(await page.locator('#n5-exam .menu button').allTextContents(),shown);
        }
      }
      await page.locator('#n5-exam details').first().waitFor({state:'attached'});
      assert.equal(await page.locator('#n5-exam details').count(),32);
      assert.equal(await page.locator('#n5-exam h2').innerText(),want);
    }
    await page.getByText('Новая попытка',{exact:true}).click();
    await page.clock.install();
    await page.getByText('Начать на 35 минут',{exact:true}).click();
    await page.locator('#n5-exam .menu button').first().waitFor();
    await page.clock.fastForward(2101000);
    await page.getByText('Нужно повторить · 0 из 32',{exact:true}).waitFor();
    await page.evaluate(([legacy,prefix])=>{
      localStorage.removeItem(prefix+'exam');
      localStorage.setItem(legacy,JSON.stringify({exam:{deadline:null,finished:false,answers:[examBank[0].answer]}}));
    },[legacy,prefix]);
    await page.reload();
    const oldQuestion=await page.evaluate(()=>examBank[1]);
    assert.equal(await page.locator('#n5-exam h2').innerText(),oldQuestion.prompt);
    assert.deepEqual(await page.locator('#n5-exam .menu button').allTextContents(),oldQuestion.options);
    await page.evaluate(([legacy,prefix])=>{
      localStorage.removeItem(prefix+'exam');
      localStorage.setItem(legacy,JSON.stringify({done:[3],exam:{finished:false}}));
    },[legacy,prefix]);
    await page.reload();
    await page.getByText('Прежнюю попытку не удалось восстановить.').waitFor();
    assert(await page.evaluate(()=>courseState.done.includes(3)));
    const examTab = await context.newPage();
    await go(examTab,'n5-final');
    await page.getByText('Начать без таймера',{exact:true}).click();
    await Promise.all([page.waitForSelector('#n5-exam .menu button'),examTab.waitForSelector('#n5-exam .menu button')]);
    await Promise.all([page.locator('#n5-exam .menu button').first().evaluate(e=>e.click()),
      examTab.locator('#n5-exam .menu button').last().evaluate(e=>e.click())]);
    await page.waitForFunction(()=>courseState.exam.answers.length===1);
    await examTab.waitForFunction(()=>courseState.exam.answers.length===1);
    assert.deepEqual(await page.evaluate(()=>courseState.exam),await examTab.evaluate(()=>courseState.exam));
    await examTab.close();

    const withoutLocks=await browser.newContext();
    await withoutLocks.addInitScript(()=>Object.defineProperty(navigator,'locks',{value:undefined}));
    const fallbackA=await withoutLocks.newPage(),fallbackB=await withoutLocks.newPage();
    await Promise.all([go(fallbackA,'n5-final'),go(fallbackB,'n5-final')]);
    await Promise.all([fallbackA, fallbackB].map(tab=>tab.getByText('Начать без таймера',{exact:true}).evaluate(button=>button.click())));
    await Promise.all([fallbackA, fallbackB].map(tab=>tab.waitForFunction(()=>courseState.exam?.order===1)));
    assert.deepEqual(await fallbackA.evaluate(()=>courseState.exam),await fallbackB.evaluate(()=>courseState.exam));
    assert.deepEqual(await fallbackA.locator('#n5-exam .menu button').allTextContents(),
      await fallbackB.locator('#n5-exam .menu button').allTextContents());
    await Promise.all([fallbackA.locator('#n5-exam .menu button').first().evaluate(button=>button.click()),
      fallbackB.locator('#n5-exam .menu button').last().evaluate(button=>button.click())]);
    await Promise.all([fallbackA, fallbackB].map(tab=>tab.waitForFunction(()=>courseState.exam.answers.length===1)));
    assert.deepEqual(await fallbackA.evaluate(()=>courseState.exam),await fallbackB.evaluate(()=>courseState.exam));
    assert((await fallbackA.evaluate(()=>indexedDB.databases())).some(db=>db.name==='kana-n5-exam-lock'));
    await withoutLocks.close();
    console.log('PASS exam order, scoring, timeout, resume and contention with Web Locks and IndexedDB');

    await go(page,'n5-topic-6');
    const audio = await page.evaluate(async()=>{
      const context = new AudioContext(), bad=[];
      const bank=Object.entries({...clips,...n5Speech});
      for(const [key,b64] of bank) {
        try {const sound=await context.decodeAudioData(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer);
          if(!sound.getChannelData(0).some(sample=>Math.abs(sample)>.001))bad.push(key);
        } catch {bad.push(key)}
      }
      await context.close();return [bank.length,bad];
    });
    const expected=new Set(['audio-clips','n5-audio-text','n5-mock-text'].flatMap(name=>Object.keys(JSON.parse(fs.readFileSync(path.join(root,'src',name+'.json'))))));
    assert.equal(audio[0],expected.size);
    assert.deepEqual(audio[1],[]);
    await play(page,'example-6',.8);
    await page.locator('#catalog [data-speed]').selectOption('1');
    await play(page,'example-6',1);
    console.log('PASS '+audio[0]+' audio decodes and 0.8× / 1× playback');
    for(const [name,width] of [['iPhone 13',390],['Pixel 7',412],['Pixel 7',320]]){
      const mobile=await browser.newContext({...devices[name],viewport:{width,height:844}});
      await mobile.route('**/kana-sw.js',route=>route.abort());
      const p=await mobile.newPage();
      for(const hash of [...Array.from({length:24},(_,i)=>'n5-topic-'+(i+1)),'N5','n5-lexicon','n5-final','hiragana','katakana','lesson1']){
        await go(p,hash);
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),name+' '+width+' '+hash);
        if(hash.startsWith('n5-topic-')){
          assert(await p.locator('#n5-grammar .n5-grammar-card').count()>0,hash);
          assert(await p.locator('#n5-words .n5-word details').count()>0,hash);
        }
      }
      await mobile.close();
    }
    console.log('PASS emulated Android and iPhone layouts at 320, 390 and 412 CSS px');

    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    for(const next of ['audit-update','audit-failed']){
      version=next;missingIcon=next==='audit-failed';
      const status=await page.evaluate(async()=>{
        const registration=await navigator.serviceWorker.getRegistration();
        const completion=new Promise(resolve=>{registration.onupdatefound=()=>{
          const worker=registration.installing;
          worker.onstatechange=()=>{if(['activated','redundant'].includes(worker.state))resolve(worker.state)};
        }});
        await registration.update();return completion;
      });
      assert.equal(status,missingIcon?'redundant':'activated');
      const cachesFound=await page.evaluate(()=>caches.keys());
      assert.equal(cachesFound.length,1);
      assert(cachesFound[0].endsWith(':audit-update'));
    }
    version='';missingIcon=false;
    const persistent = await chromium.launchPersistentContext(profile,launch);
    try {
      const pp = persistent.pages()[0];
      await go(pp,'n5-topic-1');
      await pp.locator('#practice .menu button').first().click();
      await pp.waitForFunction(()=>!!navigator.serviceWorker.controller,undefined,{polling:100,timeout:10000});
    } finally {await persistent.close()}
    const restarted=await chromium.launchPersistentContext(profile,launch);
    try {
      await restarted.setOffline(true);
      const pp=restarted.pages()[0];
      await go(pp,'n5-topic-1');
      assert(await pp.locator('#practice .menu button').first().isDisabled());
    } finally {await restarted.close()}
    const stopped=new Promise(resolve=>server.close(resolve));server.closeAllConnections();await stopped;
    await context.setOffline(true);
    const offline=await context.newPage();await go(offline,'n5-topic-6');await play(offline,'example-6',.8);
    assert.deepEqual(errors,[]);
    console.log('PASS PWA update, failed-update cleanup, browser restart and server-off audio');
  } finally {
    await browser.close();
    server.close();
    try {fs.rmSync(profile,{recursive:true,force:true,maxRetries:3})}
    catch(error) {console.warn('Temporary browser profile could not be removed:',error.code)}
  }
}
main().catch(error=>{console.error(error);process.exitCode=1});
