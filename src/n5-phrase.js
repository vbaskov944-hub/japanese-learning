// The course's 30 authored parses feed all three trainers.
const lines=n5Practice.sentences.map(({parts,translation,unit})=>{
 const w=parts.map(p=>p[1]),s=w.join('')+'。',k=syntaxKana(parts);
 w[w.length-1]+='。';
 return [s,w,romanizeN5(k),translation,n5KanaText(k),unit]
});
function ixStart(){return lines.reduce((best,l,i)=>Math.abs(l[5]-sourceUnit)<Math.abs(lines[best][5]-sourceUnit)?i:best,0)}
function ixSentence(i,fn){
 return `<label class="ix-select">Фраза<select onchange="${fn}(+this.value)">${lines.map((l,n)=>'<option value="'+n+'" '+(n===i?'selected':'')+'>Урок '+l[5]+' · '+(n+1)+' / 30</option>').join('')}</select></label>`
}
const ixPaint={t:'#bee0ee',p:'#ffdd97',o:'#d6eaba',v:'#fac8b2',n:'#ddcff3',s:'#c4e6d9',a:'#ebe0c7'};
function layers(i=ixStart(),j=0,q=false){
 stopSound();Object.assign(st,{i,j,q});
 const [s,w,r,t,k,unit]=lines[i],parts=n5Practice.sentences[i].parts,part=readerPart(parts,j,unit),role=syntaxDisplayRole(parts,j),label=syntaxRoles[role];
 render(ixSentence(i,'layers')+promptLine(q?'Выберите часть фразы с указанной ролью.':'Коснитесь части фразы, чтобы разобрать её роль.')+
 `<div class="card"><div class="between"><b>${q?label:'Состав предложения'}</b>${playBtn(s)}</div>
 <div class="tokens">${w.map((x,n)=>`<button lang="ja" style="--token:${ixPaint[parts[n][0]]||'#eee6d0'}" class="${q?'test':n===j?'sel':''}" onclick="token(${n})">${x}</button>`).join('')}</div>
 ${q?'':labels(t,r)+'<span class="cy">'+transcribeKana(syntaxKana(parts))+'</span>'}</div>`+
 (q?feedback:`<div class="pad pop"><div class="between"><b>${label}</b>${part.sound?playBtn(part.sound):''}</div><div class="large jp">${part.w} · ${part.reading}</div>
 <span class="tr">${n5Text(part.meaning||'')}</span>${part.pos?'<small>'+n5Text(part.pos)+'</small>':''}
 <p>${n5Text(part.rule||roleNotes[parts[j][0]]||label)}</p>${part.entry?'<p class="tip">В словаре · '+n5Text(part.entry[0])+'</p>':''}</div>`)+
 primary(q?'Показать разбор':'Найти по роли',q?'layers(st.i,st.j)':'layers(st.i,Math.floor(Math.random()*lines[st.i][1].length),true)')+
 `<div class="mid"><a href="#n5-syntax-${unit}">Порядок слов и частицы</a><button onclick="layers((st.i+1)%30)">Другая фраза</button></div>`)
}
function token(j){
 const {q,i}=st,parts=n5Practice.sentences[i].parts;
 if(!q){layers(i,j);credit();return}
 if(syntaxDisplayRole(parts,j)!==syntaxDisplayRole(parts,st.j)){msg(false,'Здесь другая роль — '+syntaxRoles[syntaxDisplayRole(parts,j)].toLowerCase()+'.');return}
 layers(i,j);credit();$('nx-body').querySelector('.pad').insertAdjacentHTML('afterbegin','<b class="good">Верно!</b>')
}
function memory(i=ixStart(),s=0){
 stopSound();st.i=i;st.step=s;
 const [k,w,r,t]=lines[i],parts=n5Practice.sentences[i].parts;
 const main=parts.findIndex(p=>['n','o','s','v','j'].includes(p[0]));
 render(ixSentence(i,'memory')+promptLine('Восстановите точную фразу по памяти. Можно свериться с записью.')+
 `<div class="card center"><div class="between"><b class="cap">Шаг ${s+1} из 4</b>${playBtn(k)}</div><div class="large jp" style="margin:22px 0">${s===3?'•••':w.map((x,j)=>s===1&&j===Math.max(main,0)||s===2&&parts[j][0]!=='p'?'＿＿':x).join('')}</div>${s===0?labels(t,r)+'<span class="cy">'+transcribeKana(syntaxKana(parts))+'</span>':'<span class="tr">'+t+'</span>'}</div>`+
 (s===3?`<label for="entry"><b>Напечатайте по-японски</b></label><input class="field" id="entry" autocomplete="off" lang="ja" placeholder="日本語" onkeydown="if(event.key==='Enter'&&!event.isComposing)checkMemory()"><small>Подойдут кана или кандзи из образца.</small>${feedback}${primary('Проверить','checkMemory()')}<button class="back" onclick="memory(st.i,0)">Показать образец</button>`:
 primary(['Скрыть часть фразы','Убрать ещё слова','Написать по памяти'][s],'memory(st.i,st.step+1)')+(s?'<button class="back" onclick="memory(st.i,st.step-1)">Вернуть подсказку</button>':'')))
}
function checkMemory(){
 const got=syntaxNormalize($('entry').value),parts=n5Practice.sentences[st.i].parts;
 let answers=[''];for(let [,w,k] of parts)answers=answers.flatMap(a=>[...new Set([w,n5KanaText(k)])].map(s=>a+syntaxNormalize(s)));
 if(answers.includes(got)){
 msg(true,'Верно! '+lines[st.i][0]);$('msg').insertAdjacentHTML('beforeend',primary('Произнести за диктором','pageVoice()')+primary('Следующая фраза','memory((st.i+1)%30)'))
 }else msg(false,!got?'Введите ответ.':st.i===0&&/^(わたし|私)わ/.test(got)?'Тема читается «ва», но пишется は.':st.i===8&&/^(えき|駅)え/.test(got)?'Направление читается «э», но пишется へ.':'Сверьте с записью слова, частицы и окончание. Здесь нужен точный образец.')
}
function pageVoice(){const i=st.i;openPage(3);shadow(i)}
