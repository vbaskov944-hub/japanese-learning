const pairs=[
 ['ぬめ','У ぬ в конце маленькая петля, у め её нет.'],
 ['れねわ','У ね справа петля, у わ широкая дуга, у れ короткий выход вправо.'],
 ['さき','У さ одна верхняя поперечная черта, у き две.'],
 ['るろ','Ищите маленькую петлю внизу у る.'],
 ['あお','Сравните последнюю короткую черту справа у お и дугу у あ.'],
 ['はほ','Сосчитайте горизонтальные черты справа. У ほ их две.'],
 ['いり','У り длинная правая черта спускается влево.'],
 ['ちら','У ら сверху короткий штрих, у ち посередине пересечение.'],
 ['たな','У な справа внизу петля, у た два отдельных штриха.'],
 ['シツ','У シ короткие черты идут одна под другой, длинная — снизу вверх. У ツ короткие стоят рядом, длинная идёт вниз влево.'],
 ['ソン','У ソ длинная черта идёт сверху вниз, у ン — снизу вверх.'],
 ['クケ','Сравните верхнюю часть. У ケ есть поперечная черта, у ク — угол.'],
 ['スヌ','У ス ветви расходятся вниз. У ヌ внизу пересечение.'],
 ['ワウ','Найдите верхнюю короткую черту у ウ.'],
 ['マム','У マ длинная горизонталь вверху, у ム внизу.'],
 ['チテ','У チ верхняя черта наклонена и нижняя пересекает середину. У テ верхние черты параллельны.'],
 ['コユ','У コ правая сторона вертикальна, у ユ нижняя линия выходит за край.'],
 ['ルレ','У ル две черты, у レ одна.'],
 ['人入','У 人 самая длинная первая черта идёт влево, у 入 длинная вторая идёт вправо.',['人','入る']],
 ['大犬','Обратите внимание на точку справа сверху у 犬.',['大きい','犬']],
 ['木本','Короткая черта внизу у 本.',['木','本']],
 ['日目','У 目 две внутренние горизонтали.',['日','目']],
 ['土士','У 土 длиннее нижняя черта, у 士 верхняя.',['土','武士']],
 ['千干','У 千 верхняя черта наклонная. У 干 горизонтальная.',['千','干す']],
 ['午牛','У 牛 вертикальная черта выходит наверх.',['午前','牛']]
];
function ixSelect(name,options,i,fn){return `<label class="ix-select">${name}<select onchange="${fn}(+this.value)">${options.map((s,j)=>`<option value="${j}" ${j===i?'selected':''}>${n5Text(s)}</option>`).join('')}</select></label>`}
function glyph(c,run=false){
 return `<svg class="glyph" viewBox="0 0 109 109"><path d="M0 54H109M54 0V109" stroke="#cfcec3" stroke-dasharray="3 4"/>${[false,true].map(on=>paths[c].map((d,j)=>`<path d="${d}" pathLength="1" class="${on&&run?'stroke':''}" style="--wait:${j*.6}s" fill="none" stroke="${on?['#c2472c','#285869','#278064','#86568a'][j%4]:'#dfded4'}" stroke-linecap="round" stroke-width="4"/>`).join('')).join('')}</svg>`
}
function shuffleIX(xs){const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function kana(i=sourceUnit===6?9:0,m=0){
 stopSound();const [group,help,words]=pairs[i],chars=[...group],sounds=words||chars;
 const t=Math.floor(Math.random()*chars.length);
 Object.assign(st,{i,m,target:chars[t],sound:sounds[t],answered:false});
 const question=i===4?['У какого знака нет отдельного короткого штриха справа вверху?','У какого знака справа вверху отдельный короткий штрих?'][t]:
 i===0?['У какого знака есть маленькая петля в конце?','У какого знака нет петли в конце?'][t]:'';
 render(ixSelect('Группа',pairs.map(([s],n)=>(n<9?'Хирагана':n<18?'Катакана':'Сравнение кандзи')+' · '+s),i,'kana')+
 sw(['Черты','На слух','Поиск','Письмо'],m,'pairMode')+
 (m===0?promptLine(words?'Дополнительно · чтение в словах.':'Проследите направление штрихов.')+
 `<div class="tiles" style="grid-template-columns:repeat(${chars.length},minmax(0,1fr))">${chars.map((c,j)=>`<div class="center">${glyph(c,true)}<div class="mid">${playBtn(sounds[j])}</div>${words?nxJP(sounds[j]):''}</div>`).join('')}</div><div class="pad">${help}</div>`+primary('Повторить штрихи','kana(st.i)')+primary('Проверить себя','pairMode(1)'):
 m===3?'<div class="mid">'+chars.map(c=>`<button class="jp large" onclick="ixWrite('${c}')">${c}</button>`).join('')+'</div><div id="ix-ink"></div>':
 (m===1?`<div class="mid">${playBtn(sounds[t],'Повторить')}</div>${promptLine(words?'Какой знак входит в услышанное слово?':'Выберите услышанный знак.')}`:question?promptLine(question):`<p>Найдите знак <b class="large jp">${chars[t]}</b></p>`)+
 '<div class="mid">'+shuffleIX(m===1||question?chars:searchChoices(i,chars)).map(c=>`<button class="jp large pair-option" onclick="pairAnswer('${c}',this)">${c}</button>`).join('')+'</div>'+feedback+primary('Другое задание','pairMode(st.m)')));
 if(m===1)listenFirst(st.sound,'.pair-option');if(m===3)ixWrite(chars[0])
}
function searchChoices(i,chars){
 const pool=i<9?pairs.slice(0,9):i<18?pairs.slice(9,18):pairs.slice(18);
 const others=[...new Set(pool.flatMap(([group])=>[...group]))].filter(c=>!chars.includes(c));
 return chars.concat(shuffleIX(others).slice(0,4-chars.length))
}
function pairMode(m){kana(st.i,m)}
function pairAnswer(c,b){
 if(st.answered||st.m===1&&!st.gate?.ready)return;
 const ok=c===st.target;
 const note=pairs[st.i][1];
 msg(ok,ok?'Верно! '+st.sound+'. '+note:'Попробуйте ещё раз. '+note);
 if(ok){st.answered=true;b.classList.add('active');all('.mid button.jp').forEach(el=>el.disabled=true)}
}
function ixWrite(c){
 const dest=$('ix-ink');dest.className='notebook';
 dest.innerHTML=`<div class="ink-options"><label><input type="checkbox" class="ink-numbers" checked> Номера черт</label><label><input type="checkbox" class="ink-guides" checked> Сетка</label></div><div class="ink-model-note"></div><div class="ink-grid"></div><small class="ink-info"></small><div class="mid"><button class="ink-undo">Отменить</button><button class="ink-erase" hidden>Стереть</button><button class="ink-clear">Очистить</button></div><button class="choice" id="ix-check">Проверить ${c}</button>${feedback}`;
 const sheet=writingSheet(dest,c,true,paths);$('ix-check').onclick=()=>{const notes=sheet.compare();msg(!notes.length,notes[0]||'Порядок и направление совпали с образцом.')}
}
const ideos=[
 ['木','き','木の下','Рисунок дерева помогает увидеть ствол, ветви и корни. Сравните с 本.'],
 ['林','はやし','林の中','Два 木 рядом. У левого последняя черта короче.'],
 ['森','もり','森の中','Один 木 наверху, ещё два внизу.'],
 ['山','やま','山の上','Вспомните три вершины. Средняя вертикаль пишется первой.'],
 ['水','みず','水を飲みます。','Вообразите поток воды в центре и брызги с двух сторон.'],
 ['火','ひ','火曜日','В центре пламя, по бокам искры. В слове 火曜日 читается か.'],
 ['日','ひ','今日','Запомните как окошко с одной перекладиной. 今日 читается целиком きょう.'],
 ['月','つき','一か月','Месяц и луна пишутся одним знаком. В 一か月 чтение げつ.'],
 ['明','めい · あか（るい）','明るい','Слева 日, справа 月. Представьте свет солнца и луны.'],
 ['休','やす（む）','休む','Слева 亻 — форма 人, справа 木. Представьте человека под деревом.'],
 ['本','ほん','本','Короткая черта у основания 木. В значении «книга» запомните бумагу из дерева.'],
 ['口','くち','入口','Вспомните открытый рот. В 入口 второй знак читается ぐち.'],
 ['品','しな · ひん','品物','Три 口 напоминают коробки с товарами.']
];
function ixPicture(i){
 const sky=rect(0,0,400,220,'#f3e7c9'),beam=d=>path(d,ink,6);
 const content=()=> {
 if(i<3)return seq(i+1,j=>tree(200+(j-i/2)*94,177-j%2*16,i===0?1.39:1.04));
 if(i===3)return path('M30 180L110 70 142 116 205 24 263 116 310 66 372 180Z',pine)+path('M174 70L205 24 233 68 206 57 190 73',cream);
 if(i===4)return seq(4,j=>path('M42 '+(65+29*j)+' q40-24 80 0t80 0t80 0t80 0',j%2?indigo:'#429a9e',10));
 if(i===5)return path('M198 194Q60 170 165 61L166 96Q216 52 190 14Q263 55 241 110L270 81Q316 182 198 194',coral)+path('M206 188Q154 182 205 101Q264 165 206 188',sun);
 if(i===6)return disk(200,111,72,coral)+beam('M133 110H267');
 if(i===7)return disk(194,106,82,sun)+disk(226,85,72,'#f3e7c9');
 if(i===8)return disk(116,110,60,coral)+disk(280,110,60,sun)+disk(304,85,55,'#f3e7c9');
 if(i===9)return tree(246,180,1.48)+figure(171,182,indigo);
 if(i===10)return tree(134,177,1.4)+rect(208,93,105,73,coral,6)+rect(215,99,90,60,cream,4)+beam('M260 100V159');
 if(i===11)return rect(137,53,126,122,coral,40)+rect(147,69,106,90,ink,32);
 return seq(3,j=>rect([163,123,203][j],j?110:33,72,70,j===0?pine:j===1?indigo:coral,8))
 };
 return svg(sky+content())
}
function kanji(i=0,s=0){
 cancelAnimationFrame(tick);stopSound();st.i=i;st.step=s;
 const [w,k,example,help]=ideos[i];
 render(ixSelect('Знак',ideos.map(v=>v[0]),i,'kanji')+sw(['Образ','Черты','Письмо'],s,'woodStep')+
 (s===2?'<div id="ix-ink"></div>':s===0?'<div id="forest">'+ixPicture(i)+'</div>':'<div>'+glyph(w,true)+'</div>')+
 `<div class="card"><div class="between"><strong class="large jp">${w} · ${k}</strong><small>Черт · ${paths[w].length}</small></div><p>Мнемоника · ${help}</p><div class="between">${nxJP(example)}${playBtn(example)}</div></div>`+
 primary(s===2?'Следующий знак':s===1?'Повторить черты':'От рисунка к знаку',s===2?'kanji((st.i+1)%13)':s===1?'woodStep(1)':'ixMorph()'))
 if(s===2)ixWrite(w)
}
function woodStep(j){kanji(st.i,j);explore()}
function ixMorph(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return woodStep(1);
 const el=$('forest');animate(1150,f=>el.style.opacity=1-f,()=>woodStep(1))}

const beats=[
 ['がっこう','が|っ|こ|う','На っ задержите смычку перед к. う продлевает о.'],
 ['切手','き|っ|て','На っ задержите т без дополнительного гласного.'],
 ['今日','きょ|う','きょ — одна мора. う продлевает о.'],
 ['東京','と|う|きょ|う','Два долгих о, четыре моры.'],
 ['写真','しゃ|し|ん','Маленькая ゃ входит в しゃ. Для ん нужен отдельный такт.'],
 ['おばさん','お|ば|さ|ん','Короткое а после б.'],
 ['おばあさん','お|ば|あ|さ|ん','После ば ещё один такт а.'],
 ['おじさん','お|じ|さ|ん','После じ сразу идёт さ.'],
 ['おじいさん','お|じ|い|さ|ん','Удерживайте и два такта.'],
 ['病院','びょ|う|い|ん','Маленькая ょ образует сочетание びょ.'],
 ['美容院','び|よ|う|い|ん','Большая よ даёт отдельный такт.'],
 ['あいうえお','あ|い|う|え|お','У каждого гласного свой такт.']];
function rhythm(i=sourceUnit===1?11:0,m=0){
 stopSound();cancelAnimationFrame(tick);
 const [k,seg,help]=beats[i],ms=seg.split('|'),w=ms.join('');
 Object.assign(st,{i,m,ms,beatDone:false,times:[],marks:[]});
 let body='';
 if(!m)body=`<div class="row center" style="margin:15px 0">${ms.map(c=>`<div class="slot jp">${c}</div>`).join('')}</div><p class="tip">${help}</p><button class="taps" id="drum" onclick="tap()">Коснитесь в ритме</button>${feedback}<div class="between"><button onclick="guide()">Показать ритм</button><button onclick="rhythm(st.i)">Сбросить</button></div><p class="small">Считаем моры и сравниваем интервалы. В живой речи длительность меняется.</p>`;
 if(m===1)body=promptLine('Сколько мор в слове?')+'<div class="mid">'+seq(5,j=>`<button onclick="checkBeat(${j+1})">${j+1}</button>`)+'</div>'+feedback;
 if(m===2)body=promptLine('Нажмите после каждой моры, кроме последней. Повторное нажатие убирает границу.')+'<div class="mid">'+[...w].map((c,j)=>j===w.length-1?c:`<button lang="ja" onclick="splitBeat(${j},this)">${c}</button>`).join('')+'</div>'+primary('Проверить деление','checkBeat(0)')+feedback;
 if(m===3){const p=shuffleIX([[5,6],[7,8],[9,10]])[0];st.which=shuffleIX(p)[0];body=promptLine('Какое слово вы услышали?')+playBtn(beats[st.which][0],'Повторить')+shuffleIX(p).map(n=>`<button class="choice" onclick="checkBeat(${n})">${beats[n][1].replaceAll('|','')}</button>`).join('')+feedback}
 render(promptLine('Мора — единица ритма. В отличие от русского слога, отдельный такт получают и ん, и っ, и продолжение долгой гласной.')+sw(['Ритм','Счёт','Деление','На слух'],m,'beatMode')+
 (m!==3?ixSelect('Слово',beats.map(x=>x[0]),i,'beatWord')+`<div class="between card"><div class="large jp">${nxJP(k)}</div>${playBtn(k)}</div>`:'')+body+primary('Другой пример','beatWord((st.i+1)%12)'));
 if(m===3)listenFirst(beats[st.which][0],'button[onclick*=checkBeat]')
}
function beatWord(j){rhythm(j,st.m)}
function beatMode(m){rhythm(st.i,m)}
function splitBeat(j,b){st.marks[j]=!st.marks[j];b.textContent=st.ms.join('')[j]+(st.marks[j]?' |':'');b.classList.toggle('active',st.marks[j]);$('msg').replaceChildren()}
function checkBeat(n){if(st.beatDone||st.m===3&&!st.gate?.ready)return;const {m,ms,marks,which}=st;
 const ok=m===1?n===ms.length:m===3?n===which:[...ms.join('')].map((c,i)=>c+(marks[i]?'|':'')).join('')===ms.join('|');
 if(ok){
   st.beatDone=true;
   for(const action of ['checkBeat','splitBeat'])all('button[onclick*='+action+']').forEach(b=>b.disabled=true)
 }
 msg(ok,ok?'Верно! '+(m===3?beats[n][1].replaceAll('|','・'):ms.join('・')):'Попробуйте ещё раз. Прислушайтесь к длительности звуков.')}

function guide(){st.times=[];$('msg').textContent='';$('drum').textContent='Ваш ход после показа';let els=all('.slot');els.forEach(e=>e.classList.remove('done'));animate(els.length*530,f=>els.forEach((e,i)=>e.classList.toggle('lit',Math.floor(f*els.length)===i)),()=>{$('drum').textContent='Теперь вы'})}
function tap(){
 cancelAnimationFrame(tick);let els=all('.slot'),n=els.length,time=performance.now(),a=st.times;
 if(a.length>=n||time-a[a.length-1]>2200){a=st.times=[];$('msg').textContent=''}
 a.push(time);els.forEach((e,j)=>{e.classList.remove('lit');e.classList.toggle('done',j<a.length)});
 $('drum').textContent=a.length+' / '+n;
 if(a.length===n){let ints=a.slice(1).map((v,i)=>v-a[i]),mean=(time-a[0])/(n-1),ok=mean>=110&&ints.every(v=>Math.abs(v-mean)/mean<=.38);msg(ok,ok?'Ровно! '+n+(n===5?' мор':' моры')+' · '+Math.round(mean)+' мс между касаниями.':'Число верное. Попробуйте сделать интервалы ровнее.');$('drum').textContent='Начать ещё раз'}
}
function shadow(i=ixStart()){
 cleanup();st.i=i;
 const [k,w,r,t]=lines[i];
 render(promptLine('Слушайте и повторяйте вслед за диктором. Для сравнения запишите свою попытку.')+ixSentence(i,'shadow')+
 `<div class="card center"><div id="wave">${svg(seq(38,n=>{let h=12+Math.abs(Math.sin(.42*n)*Math.cos(.17*n))*78;return rect(n*10+12,55-h/2,6,h,'#76a99b',4)}),110)}</div>
 <div id="spoken"><div class="large jp listenline">${w.map(x=>'<span>'+x+'</span>').join('')}</div>${labels(t,r)}<span class="cy">${transcribeKana(syntaxKana(n5Practice.sentences[i].parts))}</span></div>
 <div class="mid"><label><input type="checkbox" onchange="$('spoken').hidden=this.checked">Без текста</label><label><input type="checkbox" id="slow" ${n5PlaybackRate===.8?"checked":""}>0,8×</label></div>
 <button class="choice" id="orig" onclick="original()">${speaker} Слушать оригинал</button><small>Подсветка приблизительная. Ориентируйтесь на звук.</small></div>`+
 `<button class="choice rec" id="nx-record" onclick="capture()">Записать свой голос</button><div id="own"></div>${feedback}<small>До 15 секунд. Запись остаётся на устройстве до смены фразы. Для микрофона нужно разрешение браузера.</small>`)
 if(studio)act($('nx-body'),'Проверить себя по памяти',()=>{cleanup();memory(i,4)},'choice')
}
function original(cb){
 const words=all('.listenline span'),wave=all('#wave rect'),ws=words.map(el=>el.textContent.replace('。','').length),total=ws.reduce((a,b)=>a+b,0);
 say(lines[st.i][0],$('orig'),()=>{words.forEach(w=>w.classList.remove('lit'));wave.forEach(el=>el.setAttribute('fill','#76a99b'));explore();if(cb)cb()},$('slow').checked?.8:1,f=>{
 wave.forEach((el,j)=>el.setAttribute('fill',j<wave.length*f?coral:'#76a99b'));
 let n=f*total;words.forEach((el,j)=>{el.classList.toggle('lit',n>=0&&n<ws[j]);n-=ws[j]})
 })
}
async function capture(){
 let b=$('nx-record'),id=epoch;stopSound();
 if(record&&record.state==='recording'){clearTimeout(stopTimer);b.disabled=true;record.stop();return}
 b.disabled=true;
 try{
 const mic=await navigator.mediaDevices.getUserMedia({audio:true});
 if(id!==epoch){mic.getTracks().forEach(t=>t.stop());return}
 stream=mic;let rec=record=new MediaRecorder(mic),chunks=[];
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 rec.onstop=()=>{mic.getTracks().forEach(t=>t.stop());if(id!==epoch)return;
 clearTimeout(stopTimer);b.disabled=false;b.textContent='Записать заново';$('orig').disabled=false;
 if(!chunks.length){msg(false,'Пустая запись. Попробуйте ещё раз.');return}
 if(link)URL.revokeObjectURL(link);
 link=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType||chunks[0].type}));
 $('own').innerHTML=`<div class="row"><button class="grow" onclick="say(link,this)">Мой голос</button><button class="grow" onclick="original(()=>say(link,this))">Оригинал → я</button></div><button class="back" onclick="shadow(st.i)">Удалить запись</button>`;
 explore();$('msg').textContent='Запись готова. Сравните ритм и длину звуков.'};
 rec.start();$('own').replaceChildren();$('orig').disabled=true;b.textContent='Остановить запись';b.disabled=false;msg(false,'Идёт запись…');stopTimer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},15000)
 }catch(e){if(id!==epoch)return;if(stream)stream.getTracks().forEach(t=>t.stop());b.disabled=false;msg(false,'Нет доступа к микрофону. Откройте ссылку по HTTPS в Safari или Chrome и разрешите запись. Можно повторять вслух без записи.')}
}

// Visual memory aids. Keep pronunciation on the complete word, never an inferred component.
const pictureCache=new Map();
function memoryPicture(c){
 if(!pictureCache.has(c))pictureCache.set(c,drawMnemonic(c));
 return pictureCache.get(c)
}
function drawMnemonic(c){
 const i=ideos.findIndex(([w])=>w===c);
 if(i>=0)return [ixPicture(i),ideos[i][3]];
 const line=d=>path(d,indigo,10),bar=(y,w=148)=>rect(200-w/2,y,w,12,indigo,5);
 const group=(n,fn)=>seq(n,j=>fn(200+(j-(n-1)/2)*82,j));
 const page=rect(127,30,146,160,cream,6)+seq(4,j=>rect(149,66+25*j,96,6,indigo,2));
 const coin=(x,y)=>disk(x,y,31,'#af6527')+disk(x,y,26,sun)+textAt(x,y+11,'¥',32);
 const roof=path('M80 91L200 20 320 91Z',coral),house=roof+rect(118,92,164,92,pine)+rect(184,115,32,69,cream);
 const cup=path('M150 47H250L236 183H164Z',indigo)+path('M163 83H237L226 171H174Z','#69b6b8');
 const clouds=disk(159,101,32,cream)+disk(203,83,52,cream)+disk(244,100,34,cream)+rect(159,95,85,40,cream);
 const road=path('M182 46H218L306 220H94Z',indigo);
 const more={
 顔:()=>[rect(128,18,144,184,indigo,52)+rect(137,27,126,166,cream,52)+path('M170 100Q198 55 227 85L243 113 228 116 222 145 197 146 192 172',pine,7),'Представьте лицо в зеркале. Справа 頁, как в 頭 (голова).'],
 声:()=>[seq(3,j=>path('M'+(154+j*36)+' '+(72-j*11)+'q'+(39+j*16)+' '+(38+j*11)+' 0 '+(76+j*22),indigo,10)),'Верхняя часть 士 похожа на стойку микрофона. Представьте звучащий голос.'],
 池:()=>[rect(45,115,310,78,'#38808a',40)+seq(3,j=>rect(95+j*44,137+j%2*26,52,5,cream,2))+disk(274,136,28,pine)+disk(260,123,12,coral),'Три капли 氵 слева напоминают о воде в пруду.'],
 百:()=>[coin(128,105)+coin(272,105)+textAt(200,121,'100',40),'Одна черта над 白. Представьте сотню белых монет.'],
 千:()=>[rect(67,54,266,116,pine,10)+textAt(200,131,'1000',64,cream),'К 十 добавлен короткий косой штрих сверху. Сравните 十 и 千.'],
 学:()=>[house+disk(200,72,16,cream)+line('M200 65V73H206'),'Внизу 子 — ребёнок. Представьте ученика под крышей школы.'],
 高:()=>[rect(141,16,118,188,indigo,5)+seq(12,j=>rect(156+j%3*32,34+Math.floor(j/3)*40,20,24,sun)),'Верхушка, этаж и вход. Представьте высокое здание. У цены 高い значит «дорогой».'],
 先:()=>[figure(148,185,pine)+figure(250,159,indigo)+path('M170 47H248l-14-14',coral,8),'先 — впереди. Представьте преподавателя, который идёт впереди группы.'],
 書:()=>[page+path('M244 166L319 56',brown,18)+path('M238 170L220 188 230 160Z',ink),'Представьте кисть над листом. Линии наверху напоминают штрихи кисти.'],
 読:()=>[path('M61 54L200 76 339 54V163L200 185 61 163Z',pine)+line('M200 76V184')+seq(3,j=>path('M90 '+(89+j*22)+'l75 12m70-1 75-12',cream,5)),'Слева 言 — речь. Представьте, как читаете книгу вслух.'],
 聞:()=>[line('M104 180V40H296V180')+textAt(200,143,'耳',80),'Внутри ворот 門 прячется ухо 耳. За воротами что-то слышно.'],
 今:()=>[disk(200,110,84,indigo)+disk(200,110,74,cream)+line('M200 56V110L244 130')+disk(200,110,9,coral),'Представьте стрелки часов, которые показывают время прямо сейчас.'],
 手:()=>[rect(154,88,102,101,pine,33)+seq(4,j=>rect(154+j*26,49-Math.min(j,3-j)*22,23,96,pine,11))+path('M165 156L122 103',pine,23),'Три поперечных штриха напоминают пальцы, а крючок — запястье.'],
 見:()=>[path('M66 110Q200-22 334 110Q200 242 66 110',cream)+disk(200,110,58,pine)+disk(200,110,30,ink)+disk(185,95,10,cream),'Сверху 目 — глаз, снизу словно ноги. Идём смотреть.'],
 行:()=>[road+path('M200 196V88m-23 27 23-27 23 27',cream,9),'Слева 彳 напоминает шаги. Представьте дорогу к станции.'],
 友:()=>[figure(145,182,indigo)+figure(251,182,pine)+path('M168 116L201 128 228 116',coral,9),'Представьте, как друзья протягивают друг другу руки.'],
 会:()=>[figure(158,187,pine)+figure(243,187,indigo)+roof,'Люди встречаются под одной крышей. Верхняя часть похожа на крышу.'],
 来:()=>[road+path('M200 88V186m-35-36 35 36 35-36',cream,10),'Стрелка направлена к говорящему. Сравните с 行く — идти туда.'],
 買:()=>[path('M116 81H284L260 188H140Z',pine)+line('M156 85Q200-14 244 85')+coin(200,134),'Нижняя часть 貝 встречается в знаках, связанных с деньгами. Представьте оплату покупки.'],
 食:()=>[disk(200,118,83,cream)+path('M102 112H298Q278 194 200 194T102 112',indigo)+path('M234 98L318 28M244 103L326 41',brown,7),'Верх напоминает крышку, низ — чашку. Запомните 食 как знак еды.'],
 飲:()=>[cup+line('M202 130L239 36H275'),'Слева 飠 — вариант 食. Представьте напиток рядом с обедом.'],
 天:()=>[rect(0,0,400,220,'#70a6b0')+disk(259,64,43,sun)+clouds,'Над 大 проходит черта. Представьте небо над человеком.'],
 空:()=>[rect(0,0,400,220,'#70a6b0')+clouds,'Внизу 工. Представьте, что смотрите через проём на открытое небо.'],
 安:()=>[roof+coin(199,144),'Под крышей 宀 находится 女. Для 安い представьте недорогой дом.'],
 長:()=>[rect(45,80,310,62,sun,6)+seq(15,j=>rect(55+j*20,80,4,j%5?16:36,ink)),'Длинная нижняя черта тянется вправо, как развёрнутая линейка.'],
 白:()=>[rect(132,27,136,166,'#fff',5)+path('M223 27L268 72H223Z','#c6d6d5'),'Белый лист бумаги. Сравните 白 и 日 — у 白 сверху есть короткий штрих.'],
 前:()=>[road+figure(200,168,coral),'Представьте человека прямо перед собой. 前 может означать и место впереди, и время до события.'],
 名:()=>[rect(89,48,222,128,indigo,10)+rect(100,77,200,88,cream,4)+textAt(200,137,'名前',43),'Внизу 口 — рот. Представьте, как произносите своё имя.']
 };
 const scenes={
 人:()=>[figure(200,181,indigo),'Представьте человека в движении. Две черты расходятся, как ноги при шаге.'],
 川:()=>[group(3,x=>path('M'+x+' 33q-18 35 0 74t0 78','#287897',16)),'Три линии воды текут рядом. Слева линия слегка изгибается.'],
 雨:()=>[rect(104,40,192,42,indigo,20)+disk(200,51,35,indigo)+seq(4,j=>path('M'+(138+j*46)+' 106l-14 42','#287897',10)),'Под верхней чертой видны четыре капли дождя.'],
 上:()=>[bar(170,210)+line('M200 141V42m-42 42 42-42 42 42'),'Длинная черта внизу — земля. Всё остальное находится над ней.'],
 下:()=>[bar(34,210)+line('M200 70v107m-42-42 42 42 42-42'),'Длинная черта наверху — потолок. Взгляд направлен вниз.'],
 一:()=>[bar(105),'Одна горизонтальная черта.'],
 二:()=>[bar(67,112)+bar(140,184),'Две черты, нижняя длиннее.'],
 三:()=>[bar(45)+bar(102,110)+bar(157,200),'Три черты. Средняя короче, нижняя длиннее.'],
 十:()=>[bar(104)+line('M200 28V188'),'Две пересекающиеся черты. Сначала горизонтальная.'],
 中:()=>[rect(115,59,170,102,indigo,8)+rect(127,71,146,78,cream,2)+path('M200 23V197',coral,11),'Вертикаль проходит через самый центр рамки.'],
 円:()=>[disk(200,110,86,'#ab6826')+disk(200,110,76,sun)+textAt(200,138,'¥',80),'Представьте круглую монету. После числа 円 обозначает иены.'],
 入:()=>[line('M124 180V44H276V180')+path('M80 134H220m-34-34 34 34-34 34',coral,10),'У 入 правая черта начинается выше. Сравните с 人 — человек.'],
 出:()=>[line('M124 180V44H276V180')+path('M184 134H326m-34-34 34 34-34 34',coral,10),'Две формы одна над другой напоминают ступени к выходу.'],
 右:()=>[line('M105 110H295m-54-54 54 54-54 54'),'Справа внизу — маленький квадрат 口.'],
 左:()=>[line('M295 110H105m54-54-54 54 54 54'),'Снизу — 工, как двутавровая балка. Сравните с квадратом в 右.'],
 家:()=>[path('M96 99L200 24 304 99Z',coral)+rect(125,99,150,86,pine)+rect(184,120,32,65,cream),'Сверху видна крыша 宀. Под ней — дом.'],
 青:()=>[disk(258,68,35,sun)+rect(0,104,400,116,'#32738b')+path('M0 125q50-22 100 0t100 0t100 0t100 0',cream,6),'Представьте синее море в солнечный день.'],
 大:()=>[line('M126 81H274M200 60V108L135 183M200 108L265 183')+disk(200,42,20,coral),'Человек широко раскинул руки — большой.'],
 小:()=>[disk(134,117,13,indigo)+disk(266,117,13,indigo)+line('M200 46V171l-18-8'),'Две маленькие черты по бокам от центральной.']
 };
 if(Object.hasOwn(more,c))scenes[c]=more[c];
 if(!Object.hasOwn(scenes,c))return null;
 const [art,hint]=scenes[c]();
 return [svg(rect(0,0,400,220,'#f3e7c9')+art),hint]
}
