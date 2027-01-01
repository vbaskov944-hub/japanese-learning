const vocabGroups=new Map(),aliasRows=new Map();
for(const row of courseLexicon){
 const group=normalizeKana(row[1])+'|'+row[2];
 if(!vocabGroups.has(group))vocabGroups.set(group,[]);
 const rows=vocabGroups.get(group);rows.push(row);aliasRows.set(row,rows)
}
const visibleWords=[...vocabGroups.values()].map(rows=>rows.sort((a,b)=>Number(/[一-龯]/.test(b[0]))-Number(/[一-龯]/.test(a[0])))[0]);
function wordsIn(s,reading){
 const tokens=normalizeKana(n5KanaText(reading)).split(/[ 、。]+/);
 return visibleWords.filter(([w,k])=>s.includes(w)&&tokens.includes(normalizeKana(k))).sort((a,b)=>b[0].length-a[0].length).slice(0,10)
}
const contextual=new Map(),explicitContexts=new Map();
const transferTranslations={
 6:'Сейчас четыре часа.',7:'Четыре булочки, пожалуйста.',12:'Вчера я написал письмо.',
 16:'Отец сейчас читает газету.',23:'Говорите, пожалуйста, немного медленнее.'
};
function indexExample(example,k,words=[]){
 for(const w of words){
  if(w.includes('@'))explicitContexts.set(lexiconKey(w.split('@')),[example,k]);
  else contextual.set(w,[example,k])
 }
 for(const [w,r] of wordsIn(example[0],example[1])){
  const id=lexiconKey([w,r]);
  if(!contextual.has(id)&&!['は','へ','を'].includes(w))contextual.set(id,[example,k])
 }
}
for(const cards of Object.values(n5Content.grammar))for(const c of cards)for(const e of c.examples)indexExample(e,e[4]);
for(const name of ['bridge','stories','transfer','context'])lab[name].forEach((row,i)=>indexExample(name==='transfer'?[row[0],row[1],transferTranslations[i]||row[2].split('。')[0]]:row,name+'-'+i,name==='context'?row[3].split(' '):[]));
for(const t of n5SyntaxTasks.filter(t=>t.id.startsWith('translation-'))){
 const k=studyEntry(t.text)?.[1];if(k&&t.translation)indexExample([t.text,t.kana,t.translation],k)
}
lab.scenes.forEach((s,i)=>s.lines.forEach((e,j)=>indexExample(e,'line-'+i+'-'+j)));
function contextFor(entry){
 const group=aliasRows.get(entry)||[entry];
 for(const row of group){
   const exact=explicitContexts.get(lexiconKey(row));
   if(exact)return exact
 }
 for(const row of group){
   const old=examplesByHeadword.get(lexiconKey(row));
   if(old)return [[n5KanaText(old[0]),old[0],old[1]],old[3]||studyEntry(n5KanaText(old[0]))?.[1]]
 }
 for(const row of group){
   const example=contextual.get(row[0])||contextual.get(lexiconKey(row));
   if(example)return example
 }
}
function romanKey(s){
 return s.toLowerCase().replace(/ō|ou|oo/g,'o').replace(/ū|uu/g,'u').replace(/[\s'’.-]/g,'').replace(/ā/g,'a').replace(/ī/g,'i').replace(/ē/g,'e')
}
function findWords(query,theme=''){
 const words=visibleWords.filter(r=>matchWord(r,query,theme));
 if(!query)return words;
 const latin=/[a-zāīōūē]/i.test(query);
 const exact=r=>latin?romanKey(romanizeN5(r[1]))===romanKey(query):
  aliasRows.get(r).some(a=>a.some(x=>normalizeKana(x)===query));
 return words.sort((a,b)=>Number(exact(b))-Number(exact(a)))
}
function matchWord(row,query,theme){
 const aliases=aliasRows.get(row);
 if(theme?.startsWith(':')){
  if(!inList('word:'+courseLexicon.indexOf(row),theme))return false
 }else if(theme&&!aliases.some(r=>themeWords[theme]?.has(lexiconKey(r))))return false;
 if(!query)return true;
 if(/[a-zāīōūē]/i.test(query))return romanKey(romanizeN5(row[1])).includes(romanKey(query));
 return aliases.some(r=>normalizeKana(r.join(' ')).includes(query)||
   (/[а-яё]/i.test(query)&&transcribeKana(r[1]).toLowerCase()===query))||row[2].toLowerCase().includes(({школу:'школа',школы:'школа',воды:'вода',книгу:'книга'})[query]||'\0')
}
const ichidan=new Set('片付ける 出かける 起きる 食べる 寝る 見る 開ける 出る 答える 上げる あびる 生まれる 教える 覚える 降りる かける 借りる 消える 着る 閉める 締める 疲れる つける 勤める できる 並べる 晴れる 見せる 忘れる 入れる 居る'.split(' '));
const godan=new Set('飲む 行く 帰る 読む 書く 聞く 待つ 話す 出す 持つ 貸す 撮る 入る 買う 会う 泳ぐ 遊ぶ 作る 走る 降る 言う 分かる 開く ある 歩く 歌う 売る 押す 終わる 返す かかる 切る 曇る 消す 困る 咲く 差す 死ぬ 閉まる 知る 吸う 住む 座る 立つ 頼む 違う 使う 着く 飛ぶ 止まる 取る 鳴く 無くす 習う 並ぶ なる 脱ぐ 登る 乗る はく 始まる 働く 貼る 引く 弾く 吹く 曲がる 磨く 休む やる 呼ぶ 渡す 渡る 洗う 要る 置く'.split(' '));
function verbForms(word){
 let base=word.slice(0,-1),forms;
 if(word==='来る')forms=['III · особый','来ます（きます）','来て（きて）','来ない（こない）','来た（きた）'];
 else if(word.endsWith('する')){base=word.slice(0,-2)+'し';forms=['III · особый',base+'ます',base+'て',base+'ない',base+'た']}
 else if(ichidan.has(word))forms=['II · одноосновный',base+'ます',base+'て',base+'ない',base+'た'];
 else if(godan.has(word)){
   const j='うくぐすつぬぶむる'.indexOf(word.at(-1)),te=word==='行く'?'って':['って','いて','いで','して','って','んで','んで','んで','って'][j];
   forms=['I · пятиосновный',base+'いきぎしちにびみり'[j]+'ます',base+te,word==='ある'?'ない':base+'わかがさたなばまら'[j]+'ない',base+te.replace('て','た').replace('で','だ')]
 }
 return forms
}
function wordUnit(row){return n5Topics.findIndex(t=>t.words.some(([w,r])=>aliasRows.get(row).some(x=>x[0]===w&&x[1]===r)))+1}
function lexExtras(cell,row,copy){
 const id='word:'+courseLexicon.indexOf(row),unit=wordUnit(row);
 const form=verbForms(row[0]),extra=contextFor(row);
 const fold=el(cell,'details','','word-fold lex-example');
 const title=el(fold,'summary');
 title.innerHTML=copy+'<span class="word-more">'+(extra?'Пример':'Подробнее')+'</span>';
 if(extra){
  const d=el(fold,'div','','word-context');
  // Keep the 30-row search light. Only build the expanded context when requested.
  fold.addEventListener('toggle',()=>{if(fold.open&&!d.firstChild)exampleLine(d,...extra,row)})
 }
 if(form){
  const d=el(fold,'details','','verb-forms');d.dataset.n5Own='';el(d,'summary','Формы глагола');
  el(d,'p',form[0]);
  if(row[0]==='行く'&&row[1]==='ゆく')el(d,'p','Книжный вариант. В разговоре чаще いく. Формы て и た читаются いって и いった.');
  const labels=['Словарная форма','Вежливо','Форма て','Отрицание','Прошедшее'];
  [row[0],...form.slice(1)].forEach((value,i)=>el(el(d,'p',labels[i]+' · '),'b',value).lang='ja');
  jump(d,unitId(16),'Как образовать форму て')
 }

 memoryLink(fold,row[0]);
 n5Interactive.timeLens(fold,row[0],row[1]);
 const glyphs=[...row[0]].filter(ch=>/\p{Script=Han}/u.test(ch));
 if(glyphs.length||unit){
   const links=el(fold,'details');links.dataset.n5Own='';el(links,'summary','Связи');
   if(unit)jump(links,unitId(unit),'Тема '+unit);
   for(const ch of new Set(glyphs))act(links,'Другие слова с '+ch,()=>{
     const field=$('n5-lex').querySelector('input');$('lex-theme').value='';field.value=ch;field.oninput();field.focus()
   },'inline-word');
   jump(links,'n5-guide','Примеры в правилах').onclick=()=>setPref('guide',row[0])
 }
 personalWord(fold,id,row[0]);
 wordStar(cell,id,unit,row)
}
function wordStar(cell,id,unit,row){
 const b=act(cell,daily[id]?.star?'★ В коллекции':'☆ На повторение',()=>{
  if(!daily[id])schedule(id,unit,null);
  daily[id].star=!daily[id].star;saveDaily();refresh();
  if($('lex-theme')?.value===':star')$('lex-theme').onchange()
 },'word-star');
 function refresh(){
  const selected=!!daily[id]?.star;
  b.dataset.wordId=id;
  for(const copy of document.querySelectorAll('.word-star[data-word-id="'+id+'"]')){
   if(copy!==b){
    copy.setAttribute('aria-pressed',String(selected));
    copy.textContent=selected?'★ В коллекции':'☆ На повторение';
    copy.title=selected?'Убрать из избранного':'Добавить на повторение';
    copy.setAttribute('aria-label',copy.title+' · '+row[0])
   }
  }
  b.setAttribute('aria-pressed',String(selected));
  b.title=selected?'Убрать из избранного':'Добавить на повторение';
  b.setAttribute('aria-label',b.title+' · '+row[0]);
  b.textContent=selected?'★ В коллекции':'☆ На повторение'
 }
 refresh()
}
function n5Guide(panel){
 const search=el(panel,'input');search.type='search';search.autocomplete='off';search.placeholder='Слово, перевод, форма или смысл';search.setAttribute('aria-label','Поиск по курсу');search.value=prefs.guide||'';
 const results=el(panel,'section');
 function render(){
  const q=normalizeKana(search.value.trim());setPref('guide',search.value);results.replaceChildren();
  const matches=findWords(q);
  const all=jump(results,'n5-lexicon','Открыть словарь · '+matches.length);
  all.onclick=()=>{setPref('query',q);setPref('theme','')};
  if(q)for(const r of matches.slice(0,5)){
   const b=act(results,r.join(' · '),()=>{setPref('query',r[0]);setPref('theme','');location.hash='n5-lexicon'},'inline-word');b.lang='ru'
  }
  el(results,'h2','Грамматика и произношение');
  let found=0;
  for(const [u,cards] of Object.entries(n5Content.grammar))cards.forEach((card,i)=>{
   if(q&&!normalizeKana([card.title,card.formula,card.analysis,card.use,card.forms,card.mistake,...card.examples.map(e=>e[0]),topicsById(+u)].join(' ')).includes(q))return;
   const d=el(results,'details');d.dataset.kanaRole=+u<=4?'letter':'particle';found++;el(d,'summary',u+' · '+card.title);el(d,'p',card.use);el(d,'p',card.formula);
   exampleLine(d,card.examples[0],card.examples[0][4]);
   jump(d,unitId(+u),'К правилу и упражнению').onclick=()=>{openCard=[+u,i]}
  });
  lab.bridge.forEach((r,i)=>{
   if(i%2||q&&!normalizeKana(r.join(' ')).includes(q))return;
   const a=jump(el(results,'p'),'n5-bridge',r[4]);a.onclick=()=>setPref('bridge',i);found++
  });
  if(!found)el(results,'p','Попробуйте часть слова или название темы.');
  const more=el(results,'div','','links');jump(more,'tables','Таблицы');jump(more,'words','Первые слова');jump(more,'kanji','Первые кандзи')
 }
 search.oninput=render;render()
}
let openCard=null;

// Keep personal data separate from the SRS schedule. The numeric part is the
// existing stable courseLexicon index used for word cards and backups.
function personalLists(){
 return [...new Set(Object.values(library).flatMap(rec=>rec.lists))].sort((a,b)=>a.localeCompare(b,'ru'))
}
function listFilters(select){
 const current=select.value;
 select.querySelector('optgroup')?.remove();
 const group=el(select,'optgroup');group.label='Мой словарь';
 group.append(new Option('Избранное',':star'),new Option('С заметками',':notes'));
 for(const list of personalLists())group.append(new Option(list,':list:'+list));
 select.value=current; if(select.selectedIndex<0)select.value=''
}
function inList(id,filter){
 if(filter===':star')return daily[id]?.star;
 if(filter===':notes')return !!library[id]?.note;
 return filter.startsWith(':list:')&&library[id]?.lists.includes(filter.slice(6))
}
function personalWord(host,id,word){
 const section=el(host,'div','','personal-word');section.dataset.n5Own='';
 function paint(){
  section.replaceChildren();
  const saved=library[id];
  if(saved?.note)el(section,'p',saved.note,'personal-note');
  if(saved?.lists.length)el(section,'small',saved.lists.join(' · '));
  act(section,saved?'Изменить заметку и списки':'Заметка и списки',()=>readerSheet(sheet=>{
   const title=el(sheet,'h2',word);title.lang='ja';title.id='reader-title';
   const label=el(sheet,'label','Моя заметка');
   const note=el(label,'textarea');note.maxLength=1200;note.rows=3;note.value=saved?.note||'';
   const options=el(sheet,'div','','list-options');
   for(const name of personalLists()){
    const item=el(options,'label'),check=el(item,'input');check.type='checkbox';check.value=name;
    check.checked=!!saved?.lists.includes(name);item.append(name)
   }
   const input=el(el(sheet,'label','Новый список'),'input');input.placeholder='Например, «В поездке»';input.maxLength=48;
   const help=el(sheet,'p','Списки доступны в фильтре «Тема». Данные хранятся на устройстве и входят в резервную копию.','note');
   act(sheet,'Сохранить',()=>{
    const lists=new Set([...options.querySelectorAll('input:checked')].map(e=>e.value));
    if(input.value.trim())lists.add(input.value.trim());
    if(lists.size>40){help.textContent='Выберите до 40 списков для слова.';return}
    const text=note.value.trim();
    if(text||lists.size)library[id]={note:text,lists:[...lists]};
    else delete library[id];
    persist(libraryKey,library);sheet.close();paint();
    const select=$('lex-theme');
    if(select){
     const filtered=select.value.startsWith(':');
     listFilters(select);
     if(filtered)select.onchange()
    }
   },'primary')
  }),'personal-edit')
 }
 paint()
}
function skillProgress(){
 const groups=[['Слова',['word']],['Грамматика',['grammar','syntax','bridge']],['На слух',['scene','dictation']],['Письмо',['write']]];
 const tiles=groups.map(([name,types])=>{
  const cards=Object.entries(daily).filter(([id,a])=>types.includes(id.split(':')[0])&&a.h.length);
  const hits=cards.filter(([,a])=>{const [,ok,hint]=a.h.at(-1);return ok&&!hint}).length;
  return '<div><span>'+name+'</span><b>'+hits+' / '+cards.length+'</b><progress max="'+(cards.length||1)+'" value="'+hits+'" aria-label="'+name+'"></progress></div>'
 });
 return '<section class="skill-stats"><h2>По навыкам</h2><p class="note">Последний ответ без ошибки и подсказки из всех проверенных карточек каждого вида.</p><div>'+tiles.join('')+'</div></section>'
}

// A local reading exercise. Revealing a card never advances its SRS interval.
function recallSwitch(host,parent){
 const label=el(parent,'label','','recall-switch');
 const check=el(label,'input');check.type='checkbox';
 label.append('По памяти');
 check.onchange=()=>{
   host.classList.toggle('recall-only',check.checked);
   if(check.checked)host.querySelectorAll('.word-fold[open]').forEach(d=>d.open=false)
 };
 return label
}
function memoryLink(fold,word,full=false){
 const chars=[...new Set(word.match(/\p{Script=Han}/gu)||[])];
 if(!chars.length)return;
 const pictures=chars.map(c=>[c,n5Interactive.memoryPicture(c)]).filter(a=>a[1]);
 if(!full&&!pictures.length)return;
 const box=full?fold:el(fold,'details','','memory-fold');
 if(!full)el(box,'summary','Как запомнить '+pictures.map(([c])=>c).join(' · '));
 box.dataset.n5Own='';
 box.addEventListener('toggle',function draw(){
   if(!box.open)return;
   box.removeEventListener('toggle',draw);
   const area=el(box,'div','','memory-body');
   for(const [ch,[svg,note]] of pictures){
     const tile=el(area,'div','','memory-tile');
     const image=el(tile,'div');image.setAttribute('aria-hidden','true');image.innerHTML=svg;
     const caption=el(tile,'p');
     if(word!==ch)el(caption,'b',ch+' · ').lang='ja';
     caption.append(note)
   }
   const seen=new Set([word]),rows=[];
   for(const c of chars){
    const row=visibleWords.filter(([w,r])=>w.includes(c)&&!seen.has(w)&&n5Support.words[lexiconKey([w,r])])
     .sort((a,b)=>a[0].length-b[0].length)[0];
    if(row){rows.push(row);seen.add(row[0])}
    if(rows.length===2)break
   }
   if(rows.length)el(area,'small',chars.length===1?'Этот знак в другом слове':'Сравните чтения');
   for(const [w,r,m] of rows){
     const line=el(area,'div','','near-word');
     line.innerHTML=studyPlay(n5Support.words[lexiconKey([w,r])],w);
     const txt=el(line,'span');el(txt,'b',w).lang='ja';txt.append('　'+n5KanaText(r));el(txt,'small',m,'meaning')
   }
   if(!area.children.length)el(area,'small','Попробуйте прочитать ещё раз без подсказки.')
 })
}
function readingTools(host){
 const bar=el(host,'div','','memory-bar');
 host.prepend(bar);const title=host.querySelector('h2');if(title)bar.append(title);
 else el(bar,'strong','Прочитайте знак');
 recallSwitch(host,bar);
 for(const entry of host.querySelectorAll('.word-entry')){
   const copy=entry.querySelector('.word-copy');
   const d=el(entry,'details','','word-fold');
   const summary=el(d,'summary');summary.append(copy);el(summary,'span','Разбор','word-more');
   memoryLink(d,copy.querySelector('b').textContent,true)
 }
}
