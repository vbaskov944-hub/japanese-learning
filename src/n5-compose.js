// Additional formats share the practice page but never insert items into the SRS bank.
const composeKinds={complete:'Впиши пропуск',change:'Измени форму',repair:'Исправь фразу',produce:'Перевод по теме · со сверкой',dictate:'Печатный диктант',free:'Своя фраза'};
const composeRules=[
 [5,'complete','Я студент. 私（　）学生です。','は','Укажите тему. После 私 ставим は. Частица читается «ва». が выделила бы именно меня.'],
 [6,'complete','Это фотоаппарат? これはカメラです（　）。','か','Вопрос задаёт конечная частица か. После неё в таком вопросе пишут 。'],
 [7,'complete','Сейчас половина четвёртого. 今は三時（　）です。','半|はん','Полчаса после трёх — 三時半. Сначала назовите полный час.'],
 [8,'complete','Сколько стоит этот хлеб? このパンは（　）ですか。','いくら','いくら спрашивает именно о цене. この уже относится к パン.'],
 [9,'complete','В комнате есть кошка. 部屋に猫が（　）。','います','Для животного выбираем います. С предметом, например стулом, было бы あります.'],
 [10,'complete','Я пью воду. Поставьте частицу прямого дополнения. 水（　）飲みます。','を','Пьём что? Воду. После объекта нужна を, хотя слышится «о». は выделила бы воду как тему.'],
 [11,'complete','Еду на станцию на автобусе. 駅（　）バスで行きます。','に|へ','に обозначает пункт назначения, へ — направление. Оба подходят. Транспорт уже отмечен で.'],
 [12,'complete','С девяти до пяти. 九時から五時（　）です。','まで','Начало отмечено から, конец — まで.'],
 [13,'complete','Вчера прочитал книгу. Впишите окончание. 昨日本を読み（　）。','ました','После 読み прошедшее вежливое окончание — ました. ます не выражает прошлое.'],
 [14,'complete','Тихая комната. 静か（　）部屋','な','Перед названием предмета после 静か нужна な. В конце фразы было бы 静かです.'],
 [15,'complete','Я хочу поехать в Японию. 日本に行き（　）です。','たい','Чтобы выразить желание сделать что-то, замените ます на たい.'],
 [16,'complete','Подождите здесь, пожалуйста. ここで待って（　）。','ください|下さい','После формы て добавьте ください. Писать это вспомогательное слово обычно принято каной.'],
 [17,'complete','Читаю прямо сейчас. 今、本を読んで（　）。','います','Форма 読んで с います показывает действие в процессе.'],
 [18,'complete','Можно открыть окно? 窓を開けて（　）いいですか。','も','Разрешение спрашивают по схеме て + も + いいですか.'],
 [19,'complete','Предложите прогуляться. 一緒に散歩し（　）か。','ません|ましょう','ませんか — мягкое приглашение. ましょうか тоже возможно как предложение.'],
 [20,'complete','Умею плавать. 泳ぐ（　）ができます。','こと','После словарной формы こと называет занятие. Затем ができます выражает умение.'],
 [21,'complete','Дождь, но я пойду. 雨です（　）、行きます。','が|けど|けれど|けれども','が связывает противоположные мысли. から означало бы причину.'],
 [22,'complete','Автобус дешевле поезда. バスは電車（　）安いです。','より','より ставят после ориентира сравнения — поезда.'],
 [23,'complete','Встретимся перед станцией. 駅の前（　）会いましょう。','で','Встреча — действие, его место отмечаем で. В описании местонахождения пригодилось бы に.'],
 [24,'complete','Ещё раз, пожалуйста. もう（　）お願いします。','一度|いちど|一回|いっかい','一度 и 一回 здесь означают один раз. もう добавляет значение «ещё».'],
 [5,'change','Скажите вежливо «не студент» вместо 学生です.','学生じゃありません|がくせいじゃありません|学生ではありません|がくせいではありません|学生じゃないです|がくせいじゃないです|学生ではないです|がくせいではないです','После существительного замените です на じゃありません. Более официальный вариант — ではありません.'],
 [10,'change','食べる → вежливо, утвердительно, не в прошлом.','食べます|たべます','У 食べる уберите る и добавьте ます.'],
 [10,'change','飲みます → вежливое отрицание на ません.','飲みません|のみません','Основа 飲み остаётся. Замените только ます.'],
 [13,'change','読みます → вежливое прошедшее.','読みました|よみました','Замените ます на ました.'],
 [14,'change','高いです → вежливое прошедшее, утвердительно.','高かったです|たかかったです','Конечное い замените на かった перед です.'],
 [16,'change','書く → форма て.','書いて|かいて','У 書く окончание く переходит в いて.'],
 [16,'change','読む → форма て.','読んで|よんで','У глаголов на む получается んで. Не забудьте озвончение.'],
 [16,'change','行く → форма て.','行って|いって','Это исключение. Вместо いて нужна маленькая っ и て.'],
 [20,'change','泳ぐ → простая отрицательная форма, не в прошлом.','泳がない|およがない','ぐ меняется на が, затем добавляется ない.'],
 [9,'repair','Исправьте глагол. 部屋に猫があります。','部屋に猫がいます|へやにねこがいます|部屋にねこがいます|へやに猫がいます','Кошка — животное. Замените あります на います.'],
 [11,'repair','Исправьте частицу. 学校を行きます。','学校に行きます|学校へ行きます|がっこうにいきます|がっこうへいきます|学校にいきます|学校へいきます|がっこうに行きます|がっこうへ行きます','Школа здесь — куда идут. Вместо を выберите に для цели или へ для направления.'],
 [13,'repair','Исправьте время. 昨日本を読みます。','昨日本を読みました|きのうほんをよみました|きのう本を読みました|昨日本をよみました','昨日 означает «вчера». В конце нужно прошедшее 読みました.'],
 [16,'repair','Исправьте просьбу. ここで待ちてください。','ここで待ってください|ここでまってください','У 待つ окончание つ меняется на って, а не ちて.']
];
const composePrompts=[
 [5,'Представьтесь. Скажите, чем занимаетесь.','私は学生です。'],
 [8,'Спросите цену в магазине.','このパンはいくらですか。'],
 [10,'Расскажите о своём утре.','毎朝七時に起きます。'],
 [11,'Скажите, куда идёте с кем-то из семьи.','母と駅に行きます。'],
 [15,'Назовите любимое занятие или музыку.','音楽が好きです。'],
 [15,'Куда вы хотите поехать?','日本に行きたいです。'],
 [19,'Расскажите о своих планах.','パンを買いに行きます。'],
 [23,'Договоритесь о встрече.','明日十時に駅の前で会いましょう。'],
 [24,'Сделайте заказ в кафе.','水をお願いします。']
];
function composeBank(){
 const bank=composeRules.map(([unit,kind,prompt,answers,reason])=>({unit,kind,prompt,answers:answers.split('|'),reason}));
 for(let unit=2;unit<=24;unit++){
   const examples=notebookItems(unit).filter(a=>a.kind!=='Слово');
   for(const a of examples){
     const reason=n5Content.grammar[unit].flatMap(c=>c.examples).find(e=>e[0]===a.text)?.[3]||
       (unit===10?'を отмечает объект, действие завершает фразу.':unit===5?'は ставят после темы, です завершает фразу.':'Прочитайте сочетание слева направо. Сравните размер знаков и длину гласных.');
     const answers=[...new Set([a.text,a.kana])];
     bank.push({...a,unit,kind:'dictate',prompt:'Прослушайте и напечатайте услышанное.',reason,answers});
     if(!n5Practice.sentences.some(row=>syntaxText(row.parts)+'。'===a.text))
       bank.push({...a,unit,kind:'produce',prompt:a.meaning,reason,answers:[...answers,...(translationOptions[a.text]||[])]});
   }
   for(const [n,prompt,text] of composePrompts)if(n===unit){
     let sample=examples.find(a=>a.text===text);
     if(!sample){
       const [,reading,meaning,,key]=n5Content.grammar[unit].flatMap(c=>c.examples).find(e=>e[0]===text);
       sample={text,reading,meaning,key,kana:n5KanaText(reading).replace(/\s/g,'')};
     }
     bank.push({...sample,unit,kind:'free',prompt,reason:'Сравните со своим вариантом. Проверьте частицы, форму сказуемого и вежливость. Грамматика свободного ответа автоматически не оценивается.'});
   }
 }
 bank.forEach(t=>t.id=t.kind+'-'+t.unit+'-'+(t.text||t.prompt));
 return bank;
}
   const translationOptions={
     '土曜日に行きます。':['土曜日、行きます','土曜日行きます'],
     'このホテルは高くないです。':['このホテルは高くありません'],
     '日本に行きたいです。':['日本へ行きたいです'],
     '今は三時です。':['今三時です'],
     '母と駅に行きます。':['駅に母と行きます','母と駅へ行きます','駅へ母と行きます'],
     '音楽が好きです。':['私は音楽が好きです'],
     '駅へバスで行きます。':['バスで駅へ行きます','バスで駅に行きます','駅にバスで行きます'],
     '私は学生です。':['学生です','がくせいです'],
     '水を飲みます。':['私は水を飲みます','わたしはみずをのみます'],
     'パンを食べます。':['私はパンを食べます','わたしはパンをたべます'],
     '昨日は休みでした。':['昨日休みでした'],
     '一緒に散歩しませんか。':['一緒に散歩しませんか？']
   };

// These readings apply only to the model phrases below. Never substitute kanji in student input.
const modelReadings={
 私:'わたし',学生:'がくせい',会社員:'かいしゃいん',赤:'あか',傘:'かさ',靴:'くつ',犬:'いぬ',耳:'みみ',猫:'ねこ',目:'め',学校:'がっこう',大学:'だいがく',金:'かね',
 先生:'せんせい',何:'なん',午後:'ごご',午前:'ごぜん',三時:'さんじ',半:'はん',九時:'くじ',五分:'ごふん',五時:'ごじ',七時:'しちじ',十時:'じゅうじ',二冊:'にさつ',
 部屋:'へや',椅子:'いす',下:'した',食:'た',水:'みず',飲:'の',毎朝:'まいあさ',起:'お',駅:'えき',行:'い',母:'はは',土曜日:'どようび',昨日:'きのう',本:'ほん',読:'よ',
 休:'やす',新:'あたら',車:'くるま',高:'たか',音楽:'おんがく',好:'す',日本:'にほん',名前:'なまえ',書:'か',待:'ま',手:'て',洗:'あら',飯:'はん',今:'いま',
 写真:'しゃしん',撮:'と',窓:'まど',開:'あ',一緒:'いっしょ',散歩:'さんぽ',買:'か',今日:'きょう',魚:'さかな',寒:'さむ',家:'いえ',雨:'あめ',電車:'でんしゃ',
 安:'やす',明日:'あした',前:'まえ',会:'あ',北口:'きたぐち',一度:'いちど',願:'ねが',話:'はな'
};
const spellingModels={
 'あかいかさ。':'赤い傘。','あかいくつ。':'赤い靴。','いぬのみみ。':'犬の耳。','ねこのめ。':'猫の目。',
 'がっこうのほん。':'学校の本。','わたしのだいがく。':'私の大学。','わたしはかいしゃいんです。':'私は会社員です。','わたしのおかね。':'私のお金。'
};
// Bind changes to whole written units and the reading for this sentence.
const compounds={
 電話番号:['電話','番号'],公衆電話:['公衆','電話'],
 午後三時半:['午後','三時','半'],午前九時五分:['午前','九時','五分'],毎朝七時:['毎朝','七時'],
 午後一時:['午後','一時'],朝六時半:['朝','六時','半'],午前九時:['午前','九時'],午後五時:['午後','五時'],明日十時:['明日','十時'],
 昨日本:['昨日','本'],昨日休:['昨日','休'],土曜日行:['土曜日','行']
};
const practiceReadings=new Map(n5Practice.sentences.map(({parts})=>[parts.map(p=>p[1]).join(''),parts]));
const unitReadings={...modelReadings,電話:'でんわ',番号:'ばんごう',公衆:'こうしゅう',銀行:'ぎんこう',今朝:'けさ',切手:'きって',会計:'かいけい',家族:'かぞく',大人:'おとな',一時:'いちじ',六時:'ろくじ',朝:'あさ'};
function spellings(model){
 const source=spellingModels[model]||model;
 const key=parseKey(source);
 const parts=richContexts.get(key)?.parts||practiceReadings.get(key.replace(/、/g,''))||[];
 let values=[''],offset=0;
 function add(w,r){
  const next=values.map(v=>v+w);
  if(r&&w!==r&&values.length<2048)next.push(...values.map(v=>v+r));
  values=next
 }
 function segment(w,r){
  if(compounds[w]&&compounds[w].map(v=>unitReadings[v]).join('')===r){
   for(const v of compounds[w])add(v,unitReadings[v])
  }else if(r)add(w,r);
  else for(const t of w.match(/お母さん|お父さん|[一-龯々]+|./gu)||[]){
   if(compounds[t]){for(const v of compounds[t])add(v,unitReadings[v]);continue}
   add(t,({'お母さん':'おかあさん','お父さん':'おとうさん'})[t]||unitReadings[t])
  }
 }
 for(const [,w,k] of parts){
  const i=source.indexOf(w,offset);if(i<0)break;
  segment(source.slice(offset,i));
  segment(w,n5KanaText(k).replace(/\s/g,''));
  offset=i+w.length
 }
 segment(source.slice(offset));
 return values
}
function answerMatches(item,value){
 const typed=syntaxNormalize(value);
 if(!typed)return false;
 const translating=item.mode==='text'||item.kind==='produce';
 const choices=new Set(item.equivalents||item.answers||[item.answer]);
 if(translating)for(const alt of translationOptions[item.text]||[])choices.add(alt);
 if(item.kind==='dictate'||translating||item.kind==='repair'){
  for(const a of [...choices])for(const alt of spellings(a))choices.add(alt);
 }
 if(translating){
  const firstPerson=/(?:^|\s)(?:я|мне)\s/i.test(item.translation||item.meaning||'');
  for(const a of [...choices]){
    if(/^(私|わたし)は/.test(a))choices.add(a.replace(/^(私|わたし)は/,''));
    else if(firstPerson&&!/^(今日|きょう)は/.test(a)){
     choices.add('私は'+a);choices.add('わたしは'+a)
    }
  }
 }
 return [...choices].some(a=>syntaxNormalize(a)===typed);
}

function imeAnswer(host,submit,ready=()=>true){
 const input=document.createElement('textarea');
 input.rows=2;input.lang='ja';input.autocomplete='off';input.spellcheck=false;
 input.setAttribute('aria-label','Ответ по-японски');
 let composing=false;
 const notice=document.createElement('small');notice.role='status';
 function check(){
   if(composing||input.readOnly)return;
   if(!ready()){notice.textContent='Сначала прослушайте запись этого задания.';return}
   const value=input.value.trim().normalize('NFKC');
   if(!/[ぁ-ヶ一-龯]/u.test(value)||/[a-zа-яё]/iu.test(value)){
     notice.textContent='Введите ответ японскими знаками. Переключите клавиатуру на японский язык.';return;
   }
   input.readOnly=true;input.blur();send.disabled=true;notice.textContent='';submit(value);
 }
 const send=button('Проверить',check,'primary');
 input.addEventListener('compositionstart',()=>{composing=true;send.disabled=true});
 input.addEventListener('compositionend',()=>{composing=false;send.disabled=false});
 input.onkeydown=e=>{
   if(e.key==='Enter'&&!e.isComposing&&!composing&&e.keyCode!==229&&!e.shiftKey){e.preventDefault();check()}
 };
 const help=document.createElement('details');
 help.innerHTML='<summary>Как включить японский ввод</summary><p>iPhone и iPad — Основные → Клавиатура → Клавиатуры. Android — Языки в настройках клавиатуры. Windows — Время и язык → Язык и регион. macOS — Клавиатура → Источники ввода.</p><p>Добавьте японский язык и выберите ввод ромадзи. Наберите слово латинскими клавишами. Пробел или список подсказок позволяет выбрать кандзи. Сначала подтвердите преобразование, затем проверьте ответ.</p>';
 const box=document.createElement('div');box.className='ime-box';box.dataset.n5Own='';
 box.append(input,send,notice,help);host.append(box);
 // The visual viewport may be smaller and vertically offset while an IME is open.
 const viewport=window.visualViewport;
 function bringIntoView(){
   if(document.activeElement!==input)return;
   const field=input.getBoundingClientRect(),button=send.getBoundingClientRect();
   const top=(viewport?.offsetTop||0)+12,bottom=top+(viewport?.height||innerHeight)-24;
   const low=Math.max(field.bottom,button.bottom)-bottom,high=Math.min(field.top,button.top)-top;
   if(low>0||high<0)scrollBy(0,low>0?Math.min(low,high):high)
 }
 input.onfocus=()=>{viewport?.addEventListener('resize',bringIntoView);setTimeout(bringIntoView,250)};
 input.onblur=()=>viewport?.removeEventListener('resize',bringIntoView);
 return input;
}
// Explanations never participate in grading. Limit diagnosis to an observable contrast.
function contrastNote(a,b,i){
 let endA=a.length,endB=b.length;
 while(endA>i&&endB>i&&a[endA-1]===b[endB-1]){endA--;endB--}
 const actual=a.slice(i,endA),target=b.slice(i,endB);
 if(target==='っ'&&!actual||actual==='っ'&&!target)return 'Маленькая っ занимает одну мору. Перед следующей согласной нужна пауза только там, где есть っ.';
 if(/^[ゃゅょやゆよ]$/.test(target)&&(!actual||/^[ゃゅょやゆよ]$/.test(actual)))return 'Маленькие ゃ, ゅ и ょ читаются слитно с предыдущим знаком. Большие や, ゆ и よ занимают отдельную мору.';
 if((!target||!actual)&&/^[ーういおあえ]$/.test(actual+target)&&i>0&&/[ぁ-ゖ]/.test(b[i-1]))return 'Сверь долготу гласной и число мор. Долгая гласная занимает два счёта.';
 const endings={'ました':'вежливое прошедшее','ます':'вежливое непрошедшее','ませんでした':'вежливое отрицание в прошлом','ません':'вежливое отрицание','でした':'прошедшее время','です':'вежливое завершение','ましょう':'приглашение','ませんか':'вежливое предложение или вопрос'};
 const suffix=x=>Object.keys(endings).find(k=>x.endsWith(k));
 const left=suffix(a),right=suffix(b);
 if(left&&right&&left!==right&&a.slice(0,-left.length)===b.slice(0,-right.length))return 'Сравни окончания. '+left+' — '+endings[left]+', '+right+' — '+endings[right]+'.';
 if([...actual].sort().join('')===[...target].sort().join('')&&actual.length>1)return 'Набор знаков совпадает. Сравни порядок слов и положение частиц.';
 const record=richContexts.get(b)||analyses.get(b);
 if(record&&target.length===1&&actual.length<=1){
  let start=0;
  for(const [index,[role,w]] of record.parts.entries()){
   if(start===i&&role==='p'&&w===target){
    const t=readerPart(record.parts,index,record.unit);
    if(t.rule)return 'В образце '+w+'. '+t.rule
   }
   start+=w.length
  }
 }
 if(target==='で'&&/(バス|ばす|でんしゃ|電車|車)$/.test(b.slice(0,i))&&/[行来いき]/.test(b.slice(endB)))return 'В образце で отмечает транспорт. に или へ после названия места указывает цель движения.';
 if(/[一-鿿]/.test(target)&&/^[ぁ-ゖ]+$/.test(actual))return 'Сверь чтение выделенного кандзи с образцом и записью.';
 return ''
}
function closestModel(item,value){
 const kana=!/[一-龯]/.test(value);
 return item.answers.find(a=>kana&&!/[一-龯]/.test(a))||item.answers[0]
}
function difference(value,model){
 const a=syntaxNormalize(value),b=syntaxNormalize(model);
 if(/[。.!?、,]/.test(a)&&!/[。.!?、,]/.test(b))return 'Проверьте границы слов. Точка завершает фразу, запятая не должна разрывать слово.';
 let i=0;
 while(i<Math.min(a.length,b.length)&&a[i]===b[i])i++;
 const why=contrastNote(a,b,i);
 return (why?why+' ':'')+'Первое отличие на месте '+(i+1)+' — у вас '+(a[i]?'«'+a[i]+'»':'конец фразы')+', в образце '+(b[i]?'«'+b[i]+'»':'конец фразы')+'. ';
}
function renderCompose(card,status,bank,unit,kind,onlyErrors,level){
 const store=compositionKey,results=localValue(store,{});
 const pool=bank.filter(t=>t.kind===kind&&(!unit||unit===t.unit)&&(!level||level===(t.unit<=10?1:t.unit<=18?2:3)));
 const list=onlyErrors?pool.filter(t=>results[t.id]==='review'):pool;
 if(!list.length){status.textContent=onlyErrors?'Нет заданий для повторения.':'Измените сложность для этого формата.';return}
 const select=document.createElement('select');select.ariaLabel='Задание практикума';
 list.forEach((t,i)=>select.add(new Option('Урок '+t.unit+' · '+(i+1)+' из '+list.length,i)));
 const learned=courseState.done;
 const first=list.findIndex(t=>learned.includes(t.unit)&&results[t.id]!=='done');
 const position=(resumeNow||returning)&&prefs.syntax;
 select.selectedIndex=position?.unit===unit&&position.kind===kind&&position.index<list.length
   ?position.index:Math.max(0,first);
 function score(){status.textContent='Зачтено или сверено — '+pool.filter(t=>results[t.id]==='done').length+' из '+pool.length}
 function show(){
   stopSound();score();card.replaceChildren(select);
   setPref('syntax',{unit,kind,index:select.selectedIndex,level:String(level),errors:onlyErrors});
   const item=list[select.selectedIndex],free=kind==='free';
   const prompt=document.createElement('p');formatJapanese(prompt,item.prompt);prompt.dataset.n5Own='';
   card.append(prompt);
   let heard=kind!=='dictate';
   if(!heard){
     card.insertAdjacentHTML('beforeend',listenButton(item.key,'Прослушать запись'));
     card.querySelector('[data-sound]').addEventListener('clipstarted',()=>{heard=true},{once:true});
   }
   const feedback=document.createElement('div');feedback.dataset.n5Own='';feedback.className='compose-feedback';feedback.role='status';
   function remember(value){results[item.id]=value;persist(store,results);score()}
   function advance(){
     if(onlyErrors&&results[item.id]==='done'){
       select.remove(select.selectedIndex);list.splice(list.indexOf(item),1);
       if(!list.length){card.textContent='Все ответы сверены.';return}
       if(select.selectedIndex<0)select.selectedIndex=0;
     }else select.selectedIndex=(select.selectedIndex+1)%list.length;
     show();card.scrollIntoView({block:'start'})
   }
   imeAnswer(card,value=>{
     const accepted=!free&&answerMatches(item,value);
     const heading=document.createElement('p');
     const open=free||kind==='produce'||kind==='repair';
     heading.className=accepted?'answer-ok':'answer-review';
     heading.textContent=free?'Один из возможных примеров':accepted?'Верно.':(open?'Ваш вариант требует сверки. ':'Ответ отличается от образца. ')+difference(value,closestModel(item,value));
     feedback.append(heading);
     if(!free&&!accepted){
       const row=el(feedback,'div','Ваш ответ · ','submitted-copy');
       const text=el(row,'span');text.lang='ja';
       const target=syntaxNormalize(closestModel(item,value)),typed=syntaxNormalize(value);
       let start=0,end=0;
       while(start<Math.min(typed.length,target.length)&&typed[start]===target[start])start++;
       while(end<Math.min(typed.length,target.length)-start&&typed.at(-1-end)===target.at(-1-end))end++;
       const raw=[...value],positions=raw.flatMap((c,i)=>/\s/.test(c)?[]:[i]);
       if(positions.length===typed.length+Number(/[。.!?]$/.test(value))&&start<typed.length-end){
        const left=positions[start],right=positions[typed.length-end-1]+1;
        text.append(raw.slice(0,left).join(''));
        el(text,'mark',raw.slice(left,right).join(''));
        text.append(raw.slice(right).join(''))
       }else text.textContent=value;
       el(feedback,'small',kind==='dictate'?'В записи':'Образец','model-label')
     }
     if(!free)remember(accepted?'done':'review');
     const answer=document.createElement('b');answer.lang='ja';answer.textContent=item.text||item.answers[0]+(kind==='repair'?'。':'');feedback.append(answer);
     if(item.reading){
       annotateLine(answer,item.reading,item.meaning,item.unit);
       if(item.kana!==item.text)el(feedback,'div',item.kana).lang='ja';
       feedback.insertAdjacentHTML('beforeend',hepburnLine(item.reading)+transcriptionLine(item.reading,true));
       if(kind!=='produce')el(feedback,'p',item.meaning,'meaning');
       if(kind!=='dictate')feedback.insertAdjacentHTML('beforeend',listenButton(item.key,'Послушать пример'));
     }
     el(feedback,'p',item.reason);
     if(kind==='produce'&&translationOptions[item.text])el(feedback,'p','Также подходит '+translationOptions[item.text][0]+'。');
     if(!accepted)feedback.append(button('Ещё раз',()=>{remember('review');show();card.scrollIntoView({block:'start'})}));
     if(open&&!free&&!accepted)feedback.append(button('Мой вариант подходит',()=>{remember('done');advance()}));
     feedback.append(button(free?'Сверено · дальше':'Дальше',()=>{if(free)remember('done');advance()},'primary'));
     feedback.scrollIntoView({block:'nearest'});
   },()=>heard);
   card.append(feedback);
 }
 select.onchange=show;show()
}
