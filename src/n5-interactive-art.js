const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const svg=(body,h=220,cl='art')=>`<svg class="${cl}" viewBox="0 0 400 ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const g=(x,y,k,inside)=>`<g transform="translate(${x} ${y}) scale(${k})">${inside}</g>`;
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const disk=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const path=(d,c,w=0)=>`<path d="${d}" ${w?'stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" fill="none"':'fill="'+c+'"'}/>`;
const textAt=(x,y,t,size,c='#153943')=>`<text x="${x}" y="${y}" style="font-size:${size}px;fill:${c}" text-anchor="middle" font-weight="600">${t}</text>`;
const indigo='#21475a',ink='#213e42',cream='#fff3d4',coral='#ce563b',pine='#336455',sun='#ffc470',brown='#805239';
function tree(x,y,s,bloom=false){
 return g(x,y,s,path('M-8 0L-3-69 4-69 9 0',brown)+path('M0-22L-26-52M0-30L22-57',brown,6)+[[-25,-53,25],[20,-55,28],[0,-78,31],[-12,-74,19],[15,-80,18],[-28,-55,15],[5,-56,16]].map(([x,y,r],i)=>disk(x,y,r,(bloom?['#cb6164','#e47a78','#f59b8c','#ffc3a5']:['#245653','#317668','#59936c','#96af68'])[i<4?i:3])).join('')+(bloom?seq(15,i=>disk(Math.cos(i*25.8)*37,-67+Math.sin(i*7)*27,3,cream)):''))
}
function landscape(n=0){
 return rect(0,0,400,220,'#ffdea7')+disk(301,53,33,'#f47e55')+path('M0 94L91 61 134 76 212 17 229 17 303 69 400 42V160H0Z','#809c9a')+path('M174 46L212 17H229L267 44 242 37 236 42 220 34 210 43 198 38Z',cream)+path('M0 63Q81 45 183 101Q331 52 400 90V168H0','#4c7c75')+path('M0 106Q51 78 213 114Q339 78 400 101V180H0',pine)+rect(0,121,400,99,'#83b9b1')+seq(13,i=>rect(23+(i*61)%324,137+i*6,10+i%4*10,2,'#d7e3bc',2))+path('M0 100Q81 108 148 155L0 184M400 102Q269 109 268 159L400 173','#7b9955')+path('M0 189Q100 154 188 208Q261 174 400 174V220H0',pine)+
 tree(45,146,.92)+tree(92,141,.61)+tree(376,135,.95)
}
function figure(x,y,c,face=1){
 return g(x,y,1,disk(0,-82,13,c)+path('M-10 -5L-9 -44M10 -5L9 -44M-19 -34V-50Q0 -68 19 -50V-34',c,10)+rect(-12,-63,24,36,c,6)+path('M0 -50l'+(face*10)+' 8',cream,3))
}
function theater(i,f){
 const eat=i>=4,inside=i>=2;
 if(eat)return rect(0,0,400,220,'#f6d69d')+rect(36,15,328,127,brown)+rect(43,22,314,114,'#a5cfcd')+disk(275,65,27,cream)+tree(310,142,.76,true)+rect(0,140,400,80,'#ebbc82')+g(186,221,1.62,figure(0,0,coral))+rect(0,165,400,55,brown)+rect(91,169,221,38,'#bd824d',9)+disk(212,165,31*(1-f),cream)+path('M165 151H259Q252 194 212 191Q173 192 165 151Z',indigo)+rect(190,187,45,7,indigo)+g(222-21*f,134-31*f,1,path('M0 0l44-23M0 3l44-19',brown,3)+disk(0,0,8*(i===5&&f>.94?0:1),cream)+disk(34,-14,9,'#ffd3a0'));
 const x=i%2?302-f*192:110+f*192;
 return (inside?rect(0,0,400,220,'#ffdaa8')+rect(227,0,173,186,'#efd29a')+rect(255,17,100,167,brown)+rect(262,26,86,158,'#77aba7')+rect(271,36,66,79,cream)+rect(302,36,5,79,brown)+rect(271,73,66,5,brown)+rect(247,181,125,7,brown):landscape(0))+
 rect(0,182,400,38,inside?'#c79360':'#edc68d')+(inside?tree(34,182,.73):tree(367,173,.91)+figure(51,186,pine)+textAt(49,64,'私',19,ink))+
 path(i%2?'M307 206H110l8-6m-8 6 8 6':'M110 206H303l-8-6m8 6-8 6',coral,3)+figure(x,186-4*Math.abs(Math.sin(f*Math.PI*6)),coral,i%2?-1:1)
}
function tileArt(i){
 let art=rect(0,0,400,220,['','#a7d4ca','','#204657','#ffd89e','','#e99070','#bad6ac','#f5cc87','#b5d3d9'][i]);
 switch(i){
 case 1:art+=['私','は','猫','です'].map((t,j)=>rect(37+j*78,76,j===3?98:67,76,[cream,'#f29771','#fedd96','white'][j],13)+textAt(70+j*78+(j===3?16:0),129,t,37)).join('');break;
 case 2:art=theater(0,.35);break;
 case 3:art+=seq(25,j=>{let h=14+Math.abs(Math.sin(j*.77)*Math.sin(j*.15))*111;return rect(41+13*j,114-h/2,7,h,j<13?sun:'#91c8ba',4)});break;
 case 4:art+=textAt(134,148,'シ',108)+textAt(260,148,'ツ',108,coral);break;
 case 5:return nxLocation('room');
 case 6:art+=textAt(107,136,'私は',53,cream)+rect(165,88,102,57,'#fff1c8',8)+textAt(317,136,'です',45,cream);break;
 case 7:art+=tree(115,183,1.22)+textAt(261,149,'木',105);break;
 case 8:art+=['が','っ','こ','う'].map((k,j)=>disk(88+j*75,118,32,j===1?coral:cream)+textAt(88+j*75,131,k,35,j===1?'white':ink)).join('');break;
 case 9:art+=rect(68,73,264,85,cream,14)+textAt(126,132,'食べ',45)+rect(182,82,141,67,indigo,10)+textAt(252,129,'ました',37,cream);break;
 
 }
 return svg(art,i===5?255:220,'')
}

// Miniature objects the learner has to interpret. Written information is also in each prompt.
function fieldArt(n,i,place,item){
 const R=rect,D=disk,P=path,T=textAt;
 const sheet=(body,bg='#f6ead0')=>svg(R(0,0,400,220,bg)+body);
 const prop=(what,x=200,y=111,size=2)=>g(x,y,size,nxProp(what));
 const card=(top,bottom,color=indigo)=>sheet(R(28,20,344,180,cream,12)+R(28,20,344,64,color,10)+T(200,66,top,37,cream)+T(200,164,bottom,56));
 const memo=c=>memoryPicture(c)[0];
 const bus=R(0,0,134,67,sun,12)+seq(3,j=>R(9+j*41,8,34,32,indigo,3))+D(25,65,13,ink)+D(108,65,13,ink);
 const home=P('M10 60L59 16 108 60Z',coral)+R(23,60,74,62,pine)+R(50,81,20,41,cream);
 const station=R(294,51,96,72,indigo,5)+R(284,43,116,14,ink)+T(342,103,'駅',43,cream);
 const arrow=P('M123 110H267m-20-20 20 20-20 20',coral,8);
 switch(n){
  case 1:return i?sheet(D(200,110,72,'#285ba6')):memo('家');
  case 2:return sheet(i?P('M90 105Q200-69 310 105Z',coral)+P('M200 25V166q0 52 35 15',ink,9):P('M98 57H168Q178 123 295 130L312 157H98Z',indigo)+R(93,155,226,16,coral,8)+P('M187 85l-14 15m36 2-14 15',cream,8));
  case 3:return sheet(prop(i?'book':'water'));
  case 4:return i?card('今日','○',pine):sheet(R(96,16,208,188,coral)+R(107,27,186,166,cream)+g(200,152,.72,tree(0,0,1))+T(200,183,'〒',30));
  case 6:return i?sheet(R(61,95,278,70,sun,13)+R(115,50,157,72,sun,13)+R(130,61,57,38,indigo)+R(200,61,57,38,indigo)+D(114,164,23,ink)+D(287,164,23,ink)+T(193,146,'TAXI',33)):sheet(prop('coffee'));
  case 7:return card(i?'明日':'今日',i?'09:05':'15:30',i?pine:indigo);
  case 8:return sheet(i?prop('book',151)+prop('book',249):prop('bread',118)+R(213,52,153,110,cream,9)+T(289,125,'¥ ?',54));
  case 9:return sheet(R(122,110,150,18,brown,4)+R(124,32,16,145,brown)+R(254,117,16,60,brown)+(i?'':D(199,162,28,indigo)+P('M171 158V123L193 145M227 158V123L206 145',indigo)+D(188,161,3,cream)+D(210,161,3,cream)));
  case 10:return i?sheet(prop('water')):card('毎朝','07:00');
  case 11:return sheet(home+station+arrow+(i?figure(191,97,indigo):g(147,19,.78,bus))+T(59,178,'家',35));
  case 12:return i?card('ВОСКРЕСЕНЬЕ','休み',coral):card('図書館','9:00 – 17:00',pine);
  case 13:return i?card('昨日','映画 ×',coral):sheet(prop('book')+T(70,50,'昨日',32));
  case 15:return i?card('肉','×',coral):sheet(seq(2,j=>D(135+110*j,146,26,indigo))+P('M156 146V60L266 39V146',indigo,14));
  case 16:return i?card('受付','ここ'):sheet(R(51,33,298,152,cream,9)+T(115,89,'名前',34)+P('M79 140H313',indigo,4)+prop('pencil',294,98,1.8));
  case 17:return i?sheet(prop('notebook',75,110,1.4)+arrow+T(332,125,'夜',49)):sheet(prop('soap',77,110,1.35)+arrow+prop('rice',330,110,1.45));
  case 18:return sheet(prop('camera')+(i?'<circle cx="200" cy="110" r="95" fill="none" stroke="#be3825" stroke-width="14"/>'+P('M129 43L271 177','#be3825',14):T(328,116,'?',69)));
  case 21:return memo('雨');
  case 22:return sheet(g(33,38,1,bus)+R(243,28,100,81,indigo,14)+R(252,43,82,36,cream,6)+P('M265 99L250 122M321 99L336 122',indigo,9)+T(99,180,'¥180',42)+T(296,180,'¥240',42));
  case 23:return sheet(R(112,29,176,101,indigo,6)+R(101,16,198,20,ink)+T(199,60,'駅',25,cream)+P('M90 133H310',pine,5)+D(198,i?94:163,14,coral)+T(198,209,i?'Изменение':'10:00',26));
  default:return lScene(place,item,i?1:0)
 }
}
