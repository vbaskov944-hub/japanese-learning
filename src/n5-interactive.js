// Optional practice uses the same audio transport and backup writer as the course.
const nxNames=['','Разбор фразы','Живая грамматика','За диктором','Похожие знаки','Комната','По памяти','Строение кандзи','Слова на слух','Формы слов','Японский в жизни'];
const nxGroups=[['Азбука и письмо',[4,8]],['Слова и кандзи',[5,7]],['Грамматика',[2,9]],['Предложения и произношение',[1,6,3]]];
const nxHome=[[],[8],[4,8],[4,8],[8,4],[1,6,3],[4,8],[3,6],[5,10],[5,2],[9,6],[1,2],[10,3],[9,2],[9,5],[1,6],[2,9],[2,6],[2,1],[3,10],[9,7],[1,3],[1,10],[6,10],[10,3]];
// Situations remain optional, including vocabulary beyond the lesson.
for(const {unit} of ixLife)if(!nxHome[unit].includes(10))nxHome[unit].push(10);
const paths={...writeModels,...ixStrokes};
const nxClips={student:'n5-grammar-5-1-1',bus:'n5-grammar-11-1-1',mom:'n5-grammar-11-1-2',also:'n5-grammar-5-4-1'};
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll('#nx '+s)];
let st={},page=0,tick=0,epoch=0,stopTimer,record,stream,link='',audio,sourceUnit=0,active=false;
const initial=localValue(ixKey,{}),ix=validInteractive(initial)?initial:{done:{},tips:true,colors:true};
const save=()=>persist(ixKey,ix);
function explore(){
 const key='view-'+(studio?studio.key:page);
 if(!ix.done[key]){ix.done[key]=1;save()}
}
function credit(id='kind-'+page){ix.done[id]=(ix.done[id]||0)+1;if(studio)lessonMark(true);else save()}
function stopSound(){nxHalt();if(audio){audio.pause();audio=null}all('.playing').forEach(e=>e.classList.remove('playing'));all('.listenline .lit').forEach(e=>e.classList.remove('lit'))}
function resolveAudio(k){
 return nxClips[k]||ixLines[k]?.[2]||studyEntry(k)?.[1]||k
}
function say(k,b,cb,rate,progress){
 stopSound();if(record?.state==='recording')return;
 if(link&&k===link){audio=new Audio(link);audio.play().catch(()=>msg(false,'Запись не удалось открыть.'));return}
 const key=resolveAudio(k);speak(key,b);
 const a=playing?.audio;if(!a)return;
 if(rate)a.defaultPlaybackRate=a.playbackRate=rate;
 if(b)b.classList.add('playing');
 a.addEventListener('pause',()=>b?.classList.remove('playing'));
 a.addEventListener('ended',()=>{b?.classList.remove('playing');if(cb)cb()},{once:true});
 if(progress)a.addEventListener('timeupdate',()=>{if(a.duration)progress(a.currentTime/a.duration)})
}
function cleanup(){
 epoch++;stopSound();cancelAnimationFrame(tick);clearTimeout(stopTimer);
 if(record&&record.state!=='inactive')record.stop();if(stream)stream.getTracks().forEach(t=>t.stop());stream=record=null;if(link)URL.revokeObjectURL(link);link=''
}
function leave(){lessonClose();if(active){cleanup();active=false}}
window.addEventListener('pagehide',leave);
window.addEventListener('pageshow',e=>{
 if(e.persisted&&$('nx')){active=true;if(page===3)shadow(st.i)}
});
document.addEventListener('change',e=>{
 if(!active||page!==3||!$('slow'))return;
 if(e.target.matches('[data-speed]'))$('slow').checked=n5PlaybackRate===.8;
 if(e.target===$('slow')){
  const select=$('nx-settings').querySelector('[data-speed]');
  select.value=e.target.checked?'0.8':'1';
  select.dispatchEvent(new Event('change',{bubbles:true}))
 }
});
function animate(ms,fn,last){cancelAnimationFrame(tick);const start=performance.now();function run(t){let f=Math.max(0,Math.min(1,(t-start)/ms));fn(f);if(f<1)tick=requestAnimationFrame(run);else if(last)last()}tick=requestAnimationFrame(run)}
function nxJP(ja){
 const [k,t]=ixLines[ja]||[];
 return '<span lang="ja">'+n5Text(ja)+'</span>'+(k?'<span class="reading">'+n5KanaText(k)+'</span>'+labels(t,romanizeN5(k))+'<span class="cy">'+transcribeKana(k)+'</span>':'')
}
function settings(k,v){
 if(k)ix[k]=v;if(k==='mode')Object.assign(ix,{tips:v===0,translation:false,latin:false,cyrillic:false,furigana:false,colors:v===0});
 const locked=ix.mode===2;
 $('nx').className=locked?'independent':['translation','latin','cyrillic','tips','furigana','colors'].map((k,i)=>ix[k]?['ru','ro','cyon','tips','fu','color'][i]:'').join(' ');
 if(k)save();
 if(!k||k==='mode')$('nx-settings').innerHTML=sw(['Обучение','Практика','Без помощи'],ix.mode||0,'ixMode')+
 (locked?'<small>Подсказки отключены до смены режима.</small>':'<div class="row">'+['Перевод','Ромадзи','Русская транскрипция','Подсказки','Чтение каной','Цветовой разбор'].map((t,i)=>{
 const key=['translation','latin','cyrillic','tips','furigana','colors'][i];return `<label><input type="checkbox" ${ix[key]?'checked':''} onchange="settings('${key}',this.checked)">${t}</label>`}).join('')+'</div>')+audioSpeedControl();
 $('nx-settings').querySelector('[data-speed]').value=String(n5PlaybackRate)
}
function ixMode(i){settings('mode',i)}
function mount(dest,route){
 active=true;const m=/^n5-do-(\d+)-(\d+)$/.exec(route);
 sourceUnit=m?+m[2]:0;
 dest.innerHTML='<div id="nx"><div id="nx-top"></div><details id="nx-help"><summary>Перевод, подсказки и скорость</summary><div id="nx-settings"></div></details><div id="nx-body"></div><div id="nx-end"></div></div>';
 settings();openPage(m?+m[1]:route==='n5-life'?10:0)
}
// A new clip must start on this exact control before it can count.
function listenFirst(key,selector){
 const sound=$('nx-body').querySelector('.sound'),buttons=all(selector);
 const gate=st.gate={ready:false};
 buttons.forEach(b=>b.disabled=true);
 const note=el($('nx-body'),'small','Если звук не начался, нажмите кнопку динамика.');
 sound.addEventListener('clipstarted',()=>{
  if(!sound.isConnected||st.gate!==gate)return;
  gate.ready=true;note.remove();buttons.forEach(b=>b.disabled=false)
 },{once:true});
 say(key,sound)
}
function render(html){$('nx-body').innerHTML=html}
function openPage(i){
 if(studio){if(!i){lessonClose();return}cleanup();st={};page=i;nxRun(i);lessonTop();return}
 cleanup();st={};page=i;
 if(lastPage==='n5-life')document.querySelector('#catalog h1').firstChild.textContent=i===10?'Японский в жизни':'Интерактивы';
 $('nx-help').hidden=!i;
 $('nx-top').innerHTML=i?`<div class="between"><button class="back" onclick="openPage(0)">${back} Все интерактивы</button>${sourceUnit?'<a href="#n5-topic-'+sourceUnit+'">Урок '+sourceUnit+'</a>':''}</div>${i===10&&lastPage==='n5-life'?'':'<h2>'+nxNames[i]+'</h2>'}`:'';
 $('nx-end').innerHTML=i&&i!==10?`<div class="between end"><span class="tag">${i} / 9</span>${sourceUnit?'<a href="#n5-topic-'+sourceUnit+'">Вернуться в урок</a>':'<button onclick="openPage('+(i%10+1)+')">Дальше →</button>'}</div>`:'';
 if(i)nxRun(i);else render(`<button class="choice" onclick="openPage(10)">Японский в жизни ${next}</button>`+nxGroups.map(([group,ids])=>'<h2>'+group+'</h2><div class="grid">'+ids.map(n=>`<button class="tile" onclick="openPage(${n})">${tileArt(n)}<strong>${nxNames[n]}${ix.done['kind-'+n]?' ✓':''}</strong></button>`).join('')+'</div>').join(''));
 window.scrollTo(0,0)
}
function unitLinks(n){return '<div class="ix-unit" data-n5-own><strong>Попробуйте на практике</strong>'+nxHome[n].map(i=>'<a class="ink-link" href="#n5-do-'+i+'-'+n+'">'+nxNames[i]+' →</a>').join('')+'</div>'}
function nxRun(i){
 const n=sourceUnit;
 if(i===2)return motion(({9:10,11:5,13:16,16:17,17:18,18:17})[n]||0);
 if(i===5)st.location=({8:'shop',14:'living'})[n]||'room';
 if(i===9)return verbForms(...({13:[0,3],14:[14,0],16:[5,5],20:[12,6]}[n]||[0]));
 if(i===4&&n===2)return kana(2);
 if(i===8&&n===6)return rhythm(3);
 [null,layers,motion,shadow,kana,room,memory,kanji,rhythm,verbForms,()=>life()][i]()
}

const icon=(d,fill='none')=>`<svg width="21" height="21" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const speaker=icon('M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 5q6 7 0 14'),next=icon('M9 6l6 6-6 6'),back=icon('M15 6l-6 6 6 6');
const playBtn=(k,txt='')=>`<button class="sound" aria-label="Слушать ${txt||'пример'}" onclick="say('${k}',this)">${speaker}${txt}</button>`;
function sw(items,i,fn){return '<div class="switch">'+items.map((s,j)=>`<button class="${i===j?'active':''}" aria-pressed="${i===j}" onclick="${fn}(${j})">${s}</button>`).join('')+'</div>'}
function msg(ok,s,id='msg'){let el=$(id);if(!el)return;el.className='message '+(ok?'good':'bad');el.textContent=s;if(ok)credit();else if(studio&&s!=="Идёт запись…")lessonMark(false)}
const feedback='<div role="status" id="msg"></div>';
const primary=(text,action)=>`<button class="choice" onclick="${action}">${text}${next}</button>`;
const labels=(tr,rom)=>`<span class="rom">${rom}</span><span class="tr">${tr}</span>`;
const promptLine=t=>'<p class="desc">'+t+'</p>';
