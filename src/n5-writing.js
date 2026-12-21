// Lesson indices refer to existing entries. Never assemble audio from fragments.
function notebookItems(unit){
 const topic=n5Topics[unit-1],items=[];
 const words=['012','036','267','012','012','035','023','350','034','034','016','023','046','035','024','023','014','012','012','012','012','123','024','012'][unit-1];
 function add(kind,text,reading,meaning,key){
   const kana=n5KanaText(reading).replace(/\s/g,'');
   items.push({kind,text:text||kana,kana,reading,meaning,key});
 }
 for(const i of words){
   const [word,r,m]=topic.words[i];
   add('Слово',word,r,m,r);
 }
 function example(i,kind,text){
   const [e,m,,audio]=n5Content.wordExamples[unit][topic.words[i][0]];
   add(kind,text,e,m,audio||studyEntry(n5KanaText(e))?.[1]);
 }
 for(const i of ({2:'36',3:'57',4:'2',5:'6',8:'5'}[unit]||''))example(i,'Сочетание');
 if(unit===5)example(5,'Фраза');
 if(unit===10)example(3,'Фраза','パンを食べます。');
 if(unit>=5){
   const examples=n5Content.grammar[unit].flatMap(c=>c.examples);
   for(const i of ['03','23','01','23','02','02','01','02','02','01','02','02','02','01','02','02','02','02','01','01'][unit-5]){
     const [text,r,m,,audio]=examples[i];
     add('Фраза',text,r,m,audio);
   }
 }
 return items;
}

// Ink stays in the same 109-unit space as the course models across resizes.
function writingSheet(root,target,trace,free){
 const cells=[],history=[];
 let selected=0,active=null;
 const grid=root.querySelector('.ink-grid'),info=root.querySelector('.ink-info');
 const undo=root.querySelector('.ink-undo'),erase=root.querySelector('.ink-erase'),clear=root.querySelector('.ink-clear');
 const numbered=root.querySelector('.ink-numbers');
 function update(){
   undo.disabled=clear.disabled=!!active||!history.length;
   erase.disabled=!!active||!cells[selected].lines.length;
   info.textContent='Ячейка '+(selected+1)+' из '+cells.length;
   cells.forEach(({pad},i)=>pad.classList.toggle('chosen',selected===i));
 }
 function guide(){
   cells.forEach(({model,ch})=>{
     model.replaceChildren();
     if(!trace)return;
     const refs=writeModels[ch];
     if(!refs){
       const glyph=svg('text',{x:5,y:88,'font-size':98,fill:'currentColor',lang:'ja'});
       glyph.textContent=ch;model.append(glyph);return;
     }
     refs.forEach((d,i)=>{
       const path=svg('path',{d,stroke:'currentColor','stroke-width':3});
       model.append(path);
       if(numbered.checked){
         const {x,y}=path.getPointAtLength(0);
         const num=svg('text',{x:Math.min(96,Math.max(1,x-5)),y:Math.max(12,y),'font-size':12,fill:'currentColor'});
         num.textContent=i+1;model.append(num);
       }
     })
   })
 }
 function add(ch){
   const i=cells.length,pad=svg('svg',{viewBox:'0 0 109 109',role:'group','aria-label':'Ячейка '+(i+1),tabindex:0});
   const model=svg('g',{class:'ink-model'}),ink=svg('g',{class:'ink-lines',stroke:'currentColor','stroke-width':3});
   pad.append(model,ink);grid.append(pad);
   const lines=[];
   cells.push({pad,lines,model,ch,ink});
   function point(e){
     const r=pad.getBoundingClientRect();
     const fit=v=>Math.max(0,Math.min(109,v));
     return [fit(109*(e.clientX-r.left)/r.width),fit(109*(e.clientY-r.top)/r.height)];
   }
   pad.onfocus=()=>{if(!active){selected=i;update()}};
   pad.onpointerdown=e=>{
     if(active||e.button!==0||!e.isPrimary)return;
     e.preventDefault();pad.setPointerCapture(e.pointerId);selected=i;
     const path=svg('path',{});ink.append(path);
     active={id:e.pointerId,points:[point(e)],path};update();
   };
   pad.onpointermove=e=>{
     if(active?.id!==e.pointerId)return;
     active.points.push(point(e));active.path.setAttribute('d',line(active.points));
   };
   pad.onpointerup=e=>{
     if(active?.id!==e.pointerId)return;
     active.points.push(point(e));active.path.setAttribute('d',line(active.points));
     lines.push(active.points);history.push(i);active=null;update();
   };
   pad.onpointercancel=pad.onlostpointercapture=e=>{
     if(active?.id===e.pointerId){active.path.remove();active=null;update()}
   };
 }
 for(const ch of target)add(ch);
 root.querySelector('.ink-add').onclick=()=>{for(let i=0;i<4;i++)add('');update()};
 root.querySelector('.ink-guides').onchange=e=>grid.classList.toggle('plain',!e.target.checked);
 numbered.onchange=guide;
 undo.onclick=()=>{
   selected=history.pop();const cell=cells[selected];cell.lines.pop();cell.ink.lastChild.remove();update();
 };
 function reset(i){
   cells[i].lines.length=0;cells[i].ink.replaceChildren();
   for(let j=history.length-1;j>=0;j--)if(history[j]===i)history.splice(j,1);
 }
 erase.onclick=()=>{reset(selected);update()};
 clear.onclick=()=>{cells.forEach((_,i)=>reset(i));selected=0;update()};
 guide();update();
 return {
   hasInk:()=>history.length>0,
   reveal(value){trace=value;guide()},
   compare(){
     const notes=[];
     cells.forEach(({lines,pad,ch},i)=>{
       if(free)return;
       const refs=writeModels[ch];
       const result=!lines.length?{text:'Нет записи.'}:refs?evaluateStrokes(refs,lines,'っゃゅょッャュョ'.includes(ch)):null;
       if(result){pad.classList.add('inspect');notes.push((i+1)+' · '+ch+' — '+result.text)}
       else if(!refs)notes.push((i+1)+' · '+ch+' — сверьте по образцу.');
     });
     return notes;
   }
 }
}
