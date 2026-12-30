const {chromium}=require('playwright'),fs=require('fs');
(async()=>{let b=await chromium.launch({executablePath:process.env.CHROMIUM});
try{
 const p=await b.newPage({serviceWorkers:'block',reducedMotion:'reduce'});await p.route('http://qa.test/**',r=>r.fulfill({path:'_site/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}));
 await p.goto('http://qa.test/#n5-do-4-1');
 await p.waitForSelector('#nx-body');
 const result=await p.evaluate(()=>{
 const a=n5Interactive,cases={},issues=[],words=[],seen=new Set(),counts={};
 let seed=365;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
 function probe(k,selector,target){
 const opts=a.all(selector).map(e=>e.textContent);
 cases[k]=(cases[k]||0)+1;
 if(!opts.length||new Set(opts).size!==opts.length||target&&!opts.includes(target))issues.push([k,opts,target])
 }
 for(let i=0;i<25;i++)for(let r=0;r<100;r++){a.kana(i,2);probe('search','.mid .jp',a.st.target)}
 for(let j=0;j<100;j++){
 for(const row of ['あいうえお','やゆよ','ワヲン']){
   a.chart(row);probe('chart','#ls-options button');
   const cells=a.all('#ls-kana button'),gap=cells.findIndex(b=>b.textContent==='？');
   if(!cells[gap]?.disabled||!cells.some(b=>!b.disabled)||!cells.some(b=>b.textContent==='·'))issues.push(['gap',row]);
   a.all('#ls-options button').find(b=>b.textContent===row[gap]).click();
   if(cells.some((b,i)=>b.disabled||b.textContent!==row[i]))issues.push(['reveal',row])
 }
 a.mouth('しちつ');probe('listen','#ls-options button');
 a.motion(j%19,0,1);probe('filmOrder','button[onclick*=nxFilmAnswer]','');
 a.room(7);seen.add(a.st.target+'-'+a.st.box);
 a.selfParse(j%30);probe('role','button[onclick*=parseAnswer]');
 a.nxVQuiz();counts[a.st.vm]=(counts[a.st.vm]||0)+1;
 if(a.st.vm===0)probe('forms','button[onclick*=nxVAnswer]');
 a.rhythm(0,3);probe('rhythm','button[onclick*=checkBeat]')
 }
 for(let n=1;n<=24;n++){
 a.listening(n)[1]();probe('transfer','#ls-options button',lab.transfer[n-1][3]);
 for(const [j,[w,k]] of n5Topics[n-1].words.entries()){
 a.lWord(n,j);const opts=a.all('#ls-options button').map(e=>e.textContent);
 const target=n===6?w:k;
 if(opts.join('')===target||new Set(opts).size<2)words.push(w);
 for(const ch of target){const idx=opts.indexOf(ch);if(idx<0)issues.push(['missing',w,ch]);else opts.splice(idx,1)}
 if(target.length===2&&!opts.length)issues.push(['missing distractor',w]);
 if(target.length>2&&new Set(target).size>1&&opts.length)issues.push(['extra',w]);
 }}
 const item=a.lessonTexts(9,true);
 for(let j=0;j<item.length;j++){a.lRead(9,j,1,true);if(a.all('#ls-options button').map(e=>e.textContent).join('')===item[j][4].map(x=>x[1]).join(''))issues.push(['ordered',j])}
 return {cases,words,counts,targets:seen.size,phrases:item.length,issues:issues.slice(0,4),total:issues.length}
 });console.log(result);if(result.total||result.words.length||result.targets!==9)throw Error('generator');
 for(const mins of [5,15,30,60]){
 await p.reload();
 console.log(mins,await p.evaluate(mins=>{
 const now=Date.now(),log=[];let d=0;Date.now=()=>now+d*86400000;
 for(const id of Object.keys(daily))delete daily[id];
 for(;d<30;d++){const n=d+1;if(n<=24)for(let i=0;i<8;i++)schedule('lesson:'+n+':'+i,n,i!==0);
 const due=dueItems().map(x=>x[0]),limit=reviewLimit(mins,due.length);
 for(const id of due.slice(0,limit))schedule(id,daily[id].n,true);
 if(limit>mins||dueItems().length!==due.length-limit||!validInteractive(n5Interactive.ix))throw Error('review '+n);
 if([1,7,30].includes(n))log.push([n,due.length,limit,dueItems().length])}
 return log},mins))
 }
}finally{await b.close()}})()
