const historyKey='kana-n5-results-v2';
const notebookKey='kana-n5-notebook-v1',compositionKey='kana-n5-composition-v1',appearanceKey='kana-n5-display-v1';
const libraryKey='kana-n5-library-v1';
const ixKey='kana-n5-interactive-v1';
function validInteractive(v){
 const counter=n=>Number.isSafeInteger(n)&&n>=0;
 return plainRecord(v)&&['translation','latin','cyrillic','tips','furigana','colors'].every(k=>v[k]===undefined||typeof v[k]==='boolean')&&
 [undefined,0,1,2].includes(v.mode)&&plainRecord(v.done)&&Object.entries(v.done).every(([id,n])=>/^[a-z0-9-]{1,48}$/.test(id)&&counter(n))&&
 (!v.resume||plainRecord(v.resume)&&/^[a-z]+-\d+$/.test(v.resume.id)&&counter(v.resume.index)&&v.resume.index<50&&[true,false,undefined].includes(v.resume.alt));
}
const optionalKeys=[ixKey,notebookKey,compositionKey,appearanceKey,libraryKey];
function validLibrary(value){
 return plainRecord(value)&&Object.entries(value).every(([id,a])=>
  /^word:(0|[1-9]\d*)$/.test(id)&&!!courseLexicon[id.slice(5)]&&plainRecord(a)&&
  typeof a.note==='string'&&a.note.length<=1200&&Array.isArray(a.lists)&&a.lists.length<=40&&
  a.lists.every(n=>typeof n==='string'&&n.trim()===n&&n.length>0&&n.length<=48))
}
const savedLibrary=localValue(libraryKey,{});
const library=validLibrary(savedLibrary)?savedLibrary:{};
if(library!==savedLibrary)localProblem();
const appKeys=[key,courseKey,romajiKey,n5TranscriptionKey,prefsKey,dailyKey,historyKey,...optionalKeys];
function backupKeys(){
 return [...new Set([...Object.keys(localStorage),...pendingWrites.keys(),...Array.from(sessionProgress.keys(),k=>progressPrefix+k)])]
  .filter(k=>appKeys.includes(k)||k.startsWith(progressPrefix))
}
function snapshot(){
 const records={};
 for(const k of backupKeys()){
  const sub=k.slice(progressPrefix.length);
  records[k]=k.startsWith(progressPrefix)&&sessionProgress.has(sub)?sessionProgress.get(sub):
    JSON.parse(pendingWrites.get(k)??localStorage.getItem(k));
 }
 return {app:'kana-n5',version:2,saved:Date.now(),count:Object.keys(records).length,records}
}
function validExamRecord(x){
 if(x===null)return true;
 if(!x||!Array.isArray(x.answers)||typeof x.finished!=='boolean'||!(x.deadline===null||Number.isFinite(x.deadline)))return false;
 if(x.order===2)return validMock(x)&&[undefined,true,false].includes(x.strict)&&[undefined,true,false].includes(x.started);
 return (x.order===undefined||x.order===1&&typeof x.id==='string')&&x.answers.length<=examBank.length&&x.answers.every((v,i)=>Number.isInteger(v)&&v>=0&&v<examBank[i].options.length)
}
function validCard(id,a){
 if(!a||!Number.isInteger(a.n)||a.n<0||a.n>24||!Number.isFinite(a.due)||!Number.isInteger(a.step)||a.step<0||a.step>intervals.length||
    !Array.isArray(a.h)||!a.h.every(r=>Array.isArray(r)&&r.length===3&&Number.isFinite(r[0])&&typeof r[1]==='boolean'&&typeof r[2]==='boolean')||
    (a.fail!==undefined&&(!Number.isInteger(a.fail)||a.fail<0))||(a.star!==undefined&&typeof a.star!=='boolean'))return false;
 const [type,x,y,z]=id.split(':');if(z||!x)return false;
 const n=Number(x),i=Number(y);
 if(type==='syntax')return !y&&n5SyntaxTasks.some(t=>t.id===x);
 if(!Number.isInteger(n)||String(n)!==x)return false;
 if(['lesson','grammar','write','scene','dictation'].includes(type)){
  if(!Number.isInteger(i)||i<0)return false;
  if(type==='scene'||type==='dictation')return !!lab.scenes[n]&&i<2;
  if(type==='lesson'&&checkpoints.includes(-n))return !!practiceBank(n)[i];
  if(n<1||n>24)return false;
  return !!(type==='write'?writingTasks(n):type==='grammar'?n5Content.grammar[n]:practiceBank(n))[i]
 }
 return y===undefined&&(type==='word'?!!courseLexicon[n]:type==='transfer'?n===a.n&&n>=1&&n<=24:['bridge','stories'].includes(type)&&!!lab[type][n])
}
function validRound(v){
 if(!plainRecord(v))return false;
 const r=v.resume,h=v.history;
 const step=i=>i===0||i===1;
 return (r==null||plainRecord(r)&&step(r.i)&&typeof r.repeat==='boolean'&&
   Array.isArray(r.done)&&r.done.length<=2&&r.done.every(step)&&
   (r.misses===undefined||Number.isSafeInteger(r.misses)&&r.misses>=0)&&
   (r.helped===undefined||typeof r.helped==='boolean'))&&
   (h===undefined||Array.isArray(h)&&h.length<=20&&h.every(a=>Array.isArray(a)&&a.length===4&&
   Number.isFinite(a[0])&&step(a[1])&&typeof a[2]==='boolean'&&typeof a[3]==='boolean'))
}
function validPrefs(v){
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 if(v.microPlace!==undefined&&(!plainRecord(v.microPlace)||!Object.values(v.microPlace).every(i=>Number.isSafeInteger(i)&&i>=0&&i<32)))return false;
 if(v.fieldRounds!==undefined&&(!plainRecord(v.fieldRounds)||!Object.entries(v.fieldRounds).every(([n,a])=>/^([1-9]|1[0-9]|2[0-4])$/.test(n)&&validRound(a))))return false;
 if(v.knownReadings!==undefined&&(!plainRecord(v.knownReadings)||!Object.values(v.knownReadings).every(x=>typeof x==='boolean')))return false;
 if(v.reviewTimes!==undefined&&(!Array.isArray(v.reviewTimes)||v.reviewTimes.length>15||!v.reviewTimes.every(t=>Number.isFinite(t)&&t>=2&&t<=180)))return false;
 const page=v.last?.page;
 return (!v.last||typeof page==='string'&&/^(lesson1|n5-(?:topic-(?:[1-9]|1\d|2[0-4])|review-(?:6|12|18|24)|lab|bridge|syntax(?:-\d{1,2})?))$/.test(page)&&
  (!v.last.open||Array.isArray(v.last.open)&&v.last.open.every(Number.isInteger))&&(!v.last.y||Number.isFinite(v.last.y)))&&
 [undefined,'auto','manual','full'].includes(v.readingHelp)&&[undefined,100,125,150,200].includes(v.size)&&[undefined,1,.8].includes(v.speed)&&[undefined,...sessions].includes(v.minutes)&&
 [v.query,v.guide,v.theme].every(x=>x===undefined||typeof x==='string')&&(!v.syntax||(Object.hasOwn(syntaxKinds,v.syntax.kind)||Object.hasOwn(composeKinds,v.syntax.kind))&&Number.isInteger(v.syntax.index)&&v.syntax.index>=0&&['0','1','2','3'].includes(v.syntax.level))&&
 (v.scene===undefined||Number.isInteger(v.scene)&&v.scene>=0&&v.scene<lab.scenes.length+lab.stories.length)&&[undefined,0,1].includes(v.part)&&
 (v.bridge===undefined||Number.isInteger(v.bridge)&&v.bridge%2===0&&!!lab.bridge[v.bridge])
}
function plainRecord(v){return v!==null&&typeof v==='object'&&!Array.isArray(v)}
function recordOK(k,v){
 if(k===ixKey)return validInteractive(v);
 if(k===libraryKey)return validLibrary(v);
 if(k===notebookKey)return plainRecord(v)&&Object.entries(v).every(([unit,row])=>
   /^([1-9]|1[0-9]|2[0-4])$/.test(unit)&&plainRecord(row)&&Object.entries(row).every(([grade,n])=>
    ['yes','again'].includes(grade)&&Number.isSafeInteger(n)&&n>=0));
 if(k===compositionKey){
   const ids=new Set(composeBank().map(t=>t.id));
   return plainRecord(v)&&Object.entries(v).every(([id,result])=>ids.has(id)&&['done','review'].includes(result))
 }
 if(k===appearanceKey)return plainRecord(v)&&['dark','light','auto'].includes(v.theme)&&
   [100,120,140,160].includes(Number(v.japan))&&Object.keys(v).every(k=>
     ['theme','japan'].includes(k)||['translation','furigana'].includes(k)&&typeof v[k]==='boolean');

 if(k===prefsKey)return validPrefs(v);
 if(k===dailyKey)return !!v&&typeof v==='object'&&!Array.isArray(v)&&Object.entries(v).every(([id,a])=>validCard(id,a));
 if(k===historyKey)return Array.isArray(v)&&v.every(e=>e&&e.finished&&validExamRecord(e)&&Number.isFinite(e.saved));
 if(k===key)return !!v&&Number.isInteger(v.index)&&!!signs[v.index]&&Array.isArray(v.seen)&&v.seen.every(n=>Number.isInteger(n)&&signs[n])&&v.due&&Object.entries(v.due).every(([i,t])=>/^\d$/.test(i)&&!!signs[i]&&Number.isFinite(t));
 if(k===courseKey)return !!v&&typeof v==='object'&&!Array.isArray(v)&&(!v.done||Array.isArray(v.done)&&v.done.every(n=>Number.isInteger(n)&&n>=1&&n<=24))&&validExamRecord(v.exam??null)&&(!v.written||Object.values(v.written).every(r=>Array.isArray(r)&&r.every(s=>typeof s==='string')));
 if([romajiKey,n5TranscriptionKey].includes(k))return typeof v==='boolean';
 if(!k.startsWith(progressPrefix))return false;
 const sub=k.slice(progressPrefix.length),[type,x]=sub.split(':'),n=Number(x);
 if(sub==='exam')return validExamRecord(v);
 if(type==='syntax')return sub===type+':'+x&&n5SyntaxTasks.some(t=>t.id===x)&&typeof v?.correct==='boolean';
 if(!(Number.isInteger(n)&&n>=1&&n<=24||checkpoints.includes(-n)))return false;
 if(type==='lesson'||type==='past')return (type==='lesson'?sub==='lesson:'+n:sub==='past:'+n+':'+v?.id)&&validLesson(v,practiceBank(n))&&typeof v.id==='string'&&(v.completed===undefined||Number.isFinite(v.completed));
 return n>0&&v===true&&(sub==='done:'+n||type==='written'&&writingTasks(n).some(w=>sub==='written:'+n+':'+w.text))
}
function validateBackup(data){
 if(data?.app!=='kana-n5'||data.version!==2||!Number.isFinite(data.saved)||!data.records||typeof data.records!=='object'||Array.isArray(data.records)||data.count!==Object.keys(data.records).length||
   !Object.hasOwn(data.records,dailyKey)||data.records[prefsKey]?.version!==2||
   !Object.entries(data.records).every(([k,v])=>recordOK(k,v)))throw Error('Файл неполный, повреждён или имеет другую версию. Изменений нет.');
 return data.records
}
function restoreBackup(data){
 const incoming=validateBackup(data),old=new Map(backupKeys().map(k=>[k,localStorage.getItem(k)]));
 try{
  for(const [k,v] of Object.entries(incoming))localStorage.setItem(k,JSON.stringify(v));
  // Older v2 backups could not contain the notebook, composition or display keys.
  for(const k of old.keys())if(!Object.hasOwn(incoming,k)&&!optionalKeys.includes(k))localStorage.removeItem(k);
  pendingWrites.clear();sessionProgress.clear()
 }catch(err){
  // Release space taken by new/expanded records first. Never rewrite unchanged keys.
  const changed=Object.keys(incoming).filter(k=>localStorage.getItem(k)!==(old.get(k)??null));
  for(const k of changed)localStorage.removeItem(k);
  for(const k of changed)if(old.get(k)!=null)localStorage.setItem(k,old.get(k));
  throw err
 }
}
function backupPanel(panel){
 el(panel,'h2','Перенос из автономной версии');
 el(panel,'p','Откройте прежний HTML в привычном браузере. На странице «Сегодня» выберите «Прогресс и копия» и скачайте JSON. Здесь выберите этот файл и проверьте дату перед заменой. Файл остаётся на устройстве.');

 el(panel,'p','Версия 2 · данные хранятся в этом браузере. Перед переносом сохраните копию. Закройте другие вкладки курса.');
 const status=el(panel,'p');status.setAttribute('role','status');
 act(panel,'Скачать копию JSON',()=>{
  try{
   const data=snapshot();validateBackup(data);
   const a=document.createElement('a');a.download='n5-'+Date.now()+'.json';
   a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }catch{status.textContent='Не удалось проверить сохранённые данные. Импортируйте последнюю исправную копию.'}
 });
 const label=el(panel,'label','Восстановить из копии '),input=el(label,'input');input.type='file';input.accept='.json,application/json';
 const preview=el(panel,'div');let revision=0;
 input.onchange=async()=>{
  const id=++revision;preview.replaceChildren();status.textContent='';
  try{
   const file=input.files[0];if(!file||file.size>6*1024*1024)throw Error();
   const data=JSON.parse(await file.text());if(id!==revision)return;
   const records=validateBackup(data);
   el(preview,'p','Копия от '+new Date(data.saved).toLocaleString('ru-RU')+' · записей '+Object.keys(records).length+' · карточек '+Object.keys(records[dailyKey]||{}).length+' · экзаменов '+(records[historyKey]||[]).length+'. Текущие данные курса будут заменены.');
   act(preview,'Подтвердить замену',()=>{try{restoreBackup(data);location.reload()}catch{status.textContent='Запись не удалась. Проверьте свободное место.'}});
   act(preview,'Отмена',()=>{preview.replaceChildren();input.value=''})
  }catch{status.textContent='Неподходящий или повреждённый файл. Прогресс не изменён.'}
 }
}
function checkLocal(){
 if(!recordOK(historyKey,localValue(historyKey,[])))localProblem();
 if(!validPrefs(prefs)){localProblem();for(const k of Object.keys(prefs))delete prefs[k]}
 for(const [id,a] of Object.entries(daily))if(!validCard(id,a)){localProblem();delete daily[id]}
}
checkLocal();
