const hepMora=new Map([
 ...[
  ['あいうえお','a i u e o'],['かきくけこ','ka ki ku ke ko'],['さしすせそ','sa shi su se so'],
  ['たちつてと','ta chi tsu te to'],['なにぬねの','na ni nu ne no'],['はひふへほ','ha hi fu he ho'],
  ['まみむめも','ma mi mu me mo'],['やゆよ','ya yu yo'],['らりるれろ','ra ri ru re ro'],['わをん','wa o n'],
  ['がぎぐげご','ga gi gu ge go'],['ざじずぜぞ','za ji zu ze zo'],['だぢづでど','da ji zu de do'],
  ['ばびぶべぼ','ba bi bu be bo'],['ぱぴぷぺぽ','pa pi pu pe po'],['ぁぃぅぇぉゃゅょ','a i u e o ya yu yo'],
 ].flatMap(([kana,latin])=>[...kana].map((glyph,i)=>[glyph,latin.split(' ')[i]])),
 ...Object.entries({
  きゃ:'kya',きゅ:'kyu',きょ:'kyo',ぎゃ:'gya',ぎゅ:'gyu',ぎょ:'gyo',しゃ:'sha',しゅ:'shu',しょ:'sho',
  じゃ:'ja',じゅ:'ju',じょ:'jo',ぢゃ:'ja',ぢゅ:'ju',ぢょ:'jo',ちゃ:'cha',ちゅ:'chu',ちょ:'cho',
  にゃ:'nya',にゅ:'nyu',にょ:'nyo',ひゃ:'hya',ひゅ:'hyu',ひょ:'hyo',びゃ:'bya',びゅ:'byu',びょ:'byo',
  ぴゃ:'pya',ぴゅ:'pyu',ぴょ:'pyo',みゃ:'mya',みゅ:'myu',みょ:'myo',りゃ:'rya',りゅ:'ryu',りょ:'ryo',
  しぇ:'she',じぇ:'je',ちぇ:'che',てぃ:'ti',でぃ:'di',とぅ:'tu',どぅ:'du',つぁ:'tsa',つぃ:'tsi',つぇ:'tse',つぉ:'tso',
  ふぁ:'fa',ふぃ:'fi',ふぇ:'fe',ふぉ:'fo',うぃ:'wi',うぇ:'we',うぉ:'wo',ゔ:'vu',ゔぁ:'va',ゔぃ:'vi',
  ゔぇ:'ve',ゔぉ:'vo',いぇ:'ye',ふゅ:'fyu',てゅ:'tyu',でゅ:'dyu',しぃ:'si',すぃ:'si',ずぃ:'zi',
 })
]);
const romajiKey='kana-n5-show-romaji';
function romajiVisible(){
 try{return localStorage.getItem(romajiKey)!=='false'}catch{return true}
}
document.documentElement.classList.toggle('hide-n5-romaji',!romajiVisible());
document.querySelector('main').addEventListener('change',event=>{
 if(!event.target.matches('[data-romaji-toggle]'))return;
 const visible=event.target.checked;
 document.documentElement.classList.toggle('hide-n5-romaji',!visible);
 try{localStorage.setItem(romajiKey,String(visible))}catch{}
});
function romanizeN5(reading){
 const kana=normalizeKana(reading).replace(/\[([はへを])\]/g,(_,p)=>({は:'わ',へ:'え',を:'お'})[p])
   .replace(/([ぁ-ゖー])(?=です(?:か|から|が|ね|よ)?(?:$|[\s。？！、]))/g,'$1 ')
   .replace(/です(か|から|が|ね|よ)(?=$|[\s。？！、])/g,'です $1')
   .replace(/([ぁ-ゖー]) (まし た|まし ょう|ません でし た|ません|ます)(?=$|[\s。？！、])/g,
     (_,stem,suffix)=>stem+suffix.replaceAll(' ',''));
 const long={a:'ā',i:'ī',u:'ū',e:'ē',o:'ō'};
 return kana.replace(/[ぁ-ゖー]+/g,raw=>{
   const term={こんにちは:'こんにちわ',こんばんは:'こんばんわ'}[raw]||raw;
   let out='',double=false;
   for(let i=0;i<term.length;i++){
     if(term[i]==='っ'){double=true;continue}
     const pair=term.slice(i,i+2),joined=hepMora.has(pair),glyph=joined?pair:term[i];
     const mora=hepMora.get(glyph)||glyph;
     if(joined)i++;
     if(double){out+=mora.startsWith('ch')?'t':mora[0];double=false}
     const prev=out.at(-1);
     if((glyph==='ー'&&long[prev])||
         (glyph==='う'&&(prev==='o'||prev==='u')&&!['おう','おもう','とおう'].includes(term))||
         (glyph==='お'&&prev==='o')||(glyph==='え'&&prev==='e')){
       out=out.slice(0,-1)+long[prev];
     }else{
       if(out.endsWith('n')&&/^[aiueoy]/.test(mora))out+="'";
       out+=mora;
     }
   }
   return out+(double?'⁝':'');
 }).replaceAll('。','.').replaceAll('、',', ').replaceAll('？','?').replaceAll('！','!')
   .replaceAll('・',' · ').replace(/\s+/g,' ').trim();
}
function hepburnLine(reading){
 const text=romanizeN5(reading);
 return text&&!/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text)
   ?'<small class="n5-romaji" lang="ja-Latn">'+n5Text(text)+'</small>':'';
}
const n5Japanese= /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々]+(?:[ \u3000、。]+[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々]+)*[。？！]?/gu;
function n5ReadingKey(text){return text.replace(/[\s・]+/g,'').replace(/。+$/,'')}
function studyEntry(text){
 const indexed=n5Support.readings[n5ReadingKey(text)];
 if(indexed)return indexed;
 const glyph=normalizeKana(text);
 if(!/^[ぁ-ゖー]$/u.test(glyph))return undefined;
 const key=({っ:'きって',ゃ:'きゃ',ゅ:'きゅう',ょ:'きょう','ー':'こーひー'})[glyph]||glyph;
 return audioPayload(key)?[text,key]:undefined;
}
function studyPlay(key,text){
 const sample=({'っ':'きって','ゃ':'きゃ','ゅ':'きゅう','ょ':'きょう','ー':'コーヒー','って':'きって'})[normalizeKana(text)];
 return key&&audioPayload(key)?listenButton(key,sample,sample?'В сочетании '+sample:'Прослушать: '+text):'';
}
function studyAudioText(key){
 if(/^[ぁ-ゖ]$/.test(key))return key==='を'?'オ':String.fromCharCode(key.charCodeAt(0)+96);
 if(key==='example-1')return 'ア、オ';
 return n5Support.audioText[wholeAudio(key)]||n5Support.audioText[key]||(/^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u.test(key)?key:null);
}
function japaneseSystemVoice(){
 const candidates=(window.speechSynthesis?.getVoices()||[]).filter(voice=>/^ja(?:-|$)/i.test(voice.lang)&&!/mei|open[ _-]?jtalk/i.test(voice.name+' '+voice.voiceURI));
 return candidates.find(voice=>voice.localService)||candidates[0];
}
function addStudyHints(root){
 if(!usesN5Audio()||!root?.isConnected)return;
 const skip='[data-n5-own],.n5-hint,.n5-romaji,.n5-transcription,script,style,select,option,output,svg,input,a,button';
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{
   acceptNode(node){
     const parent=node.parentElement;
     if(!parent||parent.closest(skip))return NodeFilter.FILTER_REJECT;
     if(parent.closest('#practice,#n5-grammar [data-grammar-quiz],#n5-syntax-practice,#unit-writing,#lesson #card')&&
       !parent.closest('[data-n5-reveal]'))return NodeFilter.FILTER_REJECT;
     if(parent.closest('#n5-exam')&&!courseState.exam?.finished)return NodeFilter.FILTER_REJECT;
     return /[ぁ-ゖァ-ヺ一-龯]/u.test(node.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT;
   }
 });
 const nodes=[];
 while(walker.nextNode())nodes.push(walker.currentNode);
 for(const node of nodes){
   const fragment=document.createDocumentFragment(),value=node.nodeValue;
   const prose=node.parentElement.closest('p,li,summary,dd,td,h1,h2,h3,label')||node.parentElement;
   const mixed=(prose.matches('dd[data-n5-prose]')||/[а-яё]/i.test(prose.textContent))&&!prose.closest('[lang="ja-Latn"]');
   let offset=0;
   for(const match of value.matchAll(n5Japanese)){
     const text=match[0];
     const particle=['は','へ','を'].includes(text)&&(
       !!prose.closest('[data-kana-role=particle],#n5-syntax-practice')||
       /частиц[аыеу]\s*«?\s*$/iu.test(prose.textContent.slice(0,prose.textContent.indexOf(text)))
     )&&!/букв[ау]|знак (?:каны|хираганы)/iu.test(prose.textContent);
     const entry=particle?['['+text+']',({は:'わ',へ:'え',を:'お'})[text]]:studyEntry(text);
     if(!entry||mixed&&prose.matches('h1,h2,h3'))continue;
     const [reading,key]=entry;
     const wrapper=document.createElement('span');
     wrapper.className='n5-hint';
     const ja=document.createElement('span');
     ja.lang='ja';ja.textContent=text;wrapper.append(ja);
     if(node.parentElement.closest('#practice [data-n5-reveal]')&&analyses.has(parseKey(text)))annotateLine(ja,reading);
     wrapper.insertAdjacentHTML('beforeend',hepburnLine(reading)+(particle?transcriptionLine(reading,true):"")+studyPlay(key,text));
     let inline=wrapper;
     if(mixed){
       inline=ja.cloneNode(true);
       inline.dataset.n5Own='';
       const host=prose.tagName==='SUMMARY'?prose.parentElement:prose;
       const after=host.tagName==='P';
       let cues=after?host.nextElementSibling:host.querySelector(':scope > .n5-cues');
       if(!cues?.hasAttribute('data-prose-cues'))cues=null;
       if(!cues){
         cues=document.createElement('span');cues.className='n5-cues';cues.dataset.n5Own='';
         cues.dataset.proseCues='';
         if(after)host.after(cues);else host.append(cues);
         if(!host.closest('[data-n5-reveal]')&&host.tagName!=='DETAILS'){
           cues.hidden=true;
           const reveal=button('Разобрать',()=>{cues.hidden=!cues.hidden;reveal.setAttribute('aria-expanded',String(!cues.hidden));reveal.textContent=cues.hidden?'Разобрать':'Скрыть разбор'},'prose-toggle');
           reveal.setAttribute('aria-expanded','false');cues.after(reveal)
         }
       }
       const same=[...cues.children].find(el=>el.querySelector('[data-sound]')?.dataset.sound===key&&key);
       if(same){
         const label=same.firstChild;
         if(!label.textContent.split(' · ').includes(text))label.textContent+=' · '+text;
       }else if(![...cues.children].some(el=>el.firstChild.textContent===text))cues.append(wrapper);
     }
     fragment.append(value.slice(offset,match.index),inline);
     offset=match.index+text.length;
   }
   if(offset){fragment.append(value.slice(offset));node.replaceWith(fragment)}
 }
 for(const button of root.querySelectorAll('button[data-sound]:not([data-n5-sound-caption])')){
   if(!button.matches('.kana-key,#unit-study button')||button.closest('#n5-grammar,#n5-words'))continue;
   const glyph=button.querySelector('[lang=ja]');
   if(!glyph)continue;
   const text=glyph.textContent.trim();
   if(!/^[ぁ-ゖァ-ヺー]$/u.test(text))continue;
   button.dataset.n5SoundCaption='';
   button.insertAdjacentHTML('beforeend',hepburnLine(text));
 }
}
const n5StudyObserver=new MutationObserver(changes=>{
 if(!usesN5Audio())return;
 const roots=new Set();
 for(const change of changes){
   const target=change.target.nodeType===Node.ELEMENT_NODE?change.target:change.target.parentElement;
   if(!target||target.closest('.n5-hint,[data-n5-own],.n5-romaji,#n5-player'))continue;
   if(target.closest('#catalog,#lesson'))roots.add(target);
 }
 for(const root of roots)if(![...roots].some(other=>other!==root&&other.contains(root)))addStudyHints(root);
});
n5StudyObserver.observe(document.querySelector('main'),{childList:true,subtree:true,characterData:true});

function addRevealedOptions(feedback,options){
 const onlyJapanese=options.filter(value=>/[ぁ-ゖァ-ヺ一-龯]/u.test(value));
 if(!onlyJapanese.length)return;
 const section=document.createElement('div'), review=document.createElement('div');
 review.dataset.n5Reveal='';review.hidden=true;
 const toggle=button('Ромадзи и звук вариантов',()=>{
   review.hidden=!review.hidden;
   toggle.setAttribute('aria-expanded',String(!review.hidden));
 });
 toggle.setAttribute('aria-expanded','false');
 section.append(toggle,review);
 for(const option of onlyJapanese){
   const line=document.createElement('p');formatJapanese(line,option);review.append(line);
 }
 if(feedback.tagName==='DETAILS')feedback.append(section);else feedback.after(section);
}

function showSystemPlayer(state){
 if(playing!==state)return;
 playerVisibility(state.ended,state.control);
 playerToggle.dataset.active=String(!state.ended&&!state.paused);
 playerSeek.parentElement.hidden=true;
 n5Player.querySelector('[data-speed]').value=String(n5PlaybackRate);
 playerToggle.textContent=state.ended?'Воспроизвести':state.paused?'Продолжить':'Пауза';
 playerToggle.setAttribute('aria-label',playerToggle.textContent);
 state.control?.setAttribute('aria-pressed',String(!state.ended&&!state.paused));
}
function startSystemPlayback(state){
 const utterance=new SpeechSynthesisUtterance(state.text);
 utterance.lang='ja-JP';utterance.voice=state.voice;utterance.rate=n5PlaybackRate;
 state.utterance=utterance;state.paused=false;state.ended=false;
 utterance.onend=()=>{
   if(playing!==state||state.utterance!==utterance)return;
   state.ended=true;showSystemPlayer(state);
 };
 utterance.onerror=()=>{
   if(playing!==state||state.utterance!==utterance)return;
   stopSound();$('warn').textContent='Японский голос браузера не смог воспроизвести запись.';
 };
 window.speechSynthesis.cancel();
 window.speechSynthesis.speak(utterance);
 showSystemPlayer(state);
}
function toggleSystemPlayback(state){
 if(state.ended){startSystemPlayback(state);return}
 if(state.paused)window.speechSynthesis.resume();else window.speechSynthesis.pause();
 state.paused=!state.paused;showSystemPlayer(state);
}
function speakSystem(reading,control){
 const voice=japaneseSystemVoice(),text=studyAudioText(reading);
 if(!voice||!text||typeof SpeechSynthesisUtterance!=='function')return false;
 const state={audio:null,control,reading,system:true,text,voice};
 playing=state;startSystemPlayback(state);
 return true;
}

function moraGuide(){
 const rows=[
  ['き や','два отдельных звука'],['きゃ','один слитный звук'],
  ['き て','приди'],['き っ て','почтовая марка'],
  ['お ば さ ん','тётя'],['お ば あ さ ん','бабушка'],
  ['きょ','короткое «о»'],['きょ う','сегодня'],
  ['ね こ','кошка'],['が っ こ う','школа']
 ];
 return '<div class="beats" data-n5-own><h3>Одна клетка — один хлопок</h3>'+
 '<p lang="ja"><span>や → ゃ</span><span>ゆ → ゅ</span><span>よ → ょ</span><span>つ → っ</span></p>'+
 rows.map(([pattern,meaning])=>{
   const units=pattern.split(' '),word=units.join('');
   const key=audioPayload(word)?word:studyEntry(word)?.[1];
   const sound=key&&audioPayload(key)&&!isMoraAudio(key)?listenButton(key,undefined,'Послушать '+word):'';
   return '<div class="beat"><div><b lang="ja" aria-label="'+word+'">'+units.map(x=>'<span>'+x+'</span>').join('・')+'</b>'+
     '<span class="readings">'+hepburnLine(word)+transcriptionLine(word)+'</span><small>'+units.length+' '+(['','мора','моры','моры','моры','мор'][units.length])+' · '+meaning+'</small></div>'+sound+'</div>'
 }).join('')+'</div>';
}
