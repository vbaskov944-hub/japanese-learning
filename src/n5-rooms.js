const nxPlaces={
 "room": [
  "Японская комната",
  "book",
  "tea",
  "flower"
 ],
 "kitchen": [
  "Кухня",
  "fish",
  "rice",
  "egg"
 ],
 "bath": [
  "Ванная",
  "towel",
  "soap",
  "brush"
 ],
 "living": [
  "Гостиная",
  "paper",
  "phone",
  "photo"
 ],
 "class": [
  "Класс",
  "notebook",
  "pencil",
  "bag"
 ],
 "office": [
  "Офис",
  "letter",
  "watch",
  "phone"
 ],
 "shop": [
  "Супермаркет",
  "apple",
  "milk",
  "bread"
 ],
 "street": [
  "Улица",
  "hat",
  "camera",
  "map"
 ],
 "station": [
  "Вокзал",
  "ticket",
  "money",
  "bag"
 ],
 "cafe": [
  "Кафе",
  "coffee",
  "cake",
  "water"
 ],
 "hotel": [
  "Отель",
  "key",
  "passport",
  "towel"
 ],
 "clinic": [
  "Поликлиника",
  "medicine",
  "mask",
  "water"
 ]
}, nxObjects={
  book:["本", "ほん", "hon", "Книга", "冊", ["本を", "読みます。"], "ほん[を]よみます。", "Читаю книгу."],
  tea:["お茶", "おちゃ", "ocha", "Чай", "杯 · порции", ["お茶を", "飲みます。"], "おちゃ[を]のみます。", "Пью чай."],
  flower:["花", "はな", "hana", "Цветок", "本 · на стебле", ["花を", "飾ります。"], "はな[を]かざります。", "Украшаю комнату цветами."],
  fish:["魚", "さかな", "sakana", "Рыба", "匹", ["魚を", "焼きます。"], "さかな[を]やきます。", "Жарю рыбу на гриле."],
  rice:["ご飯", "ごはん", "gohan", "Рис", "杯 · порции", ["ご飯を", "炊きます。"], "ごはん[を]たきます。", "Варю рис."],
  egg:["卵", "たまご", "tamago", "Яйцо", "個", ["卵を", "買います。"], "たまご[を]かいます。", "Покупаю яйца."],
  towel:["タオル", "たおる", "taoru", "Полотенце", "枚", ["タオルを", "使います。"], "たおる[を]つかいます。", "Пользуюсь полотенцем."],
  soap:["石けん", "せっけん", "sekken", "Мыло", "個 · куски", ["石けんで", "手を", "洗います。"], "せっけんでて[を]あらいます。", "Мою руки с мылом."],
  brush:["歯ブラシ", "はぶらし", "haburashi", "Зубная щётка", "本", ["歯ブラシを", "洗います。"], "はぶらし[を]あらいます。", "Промываю зубную щётку."],
  paper:["新聞", "しんぶん", "shinbun", "Газета", "部", ["朝、", "新聞を", "読みます。"], "あさ、しんぶん[を]よみます。", "Утром читаю газету."],
  phone:["電話", "でんわ", "denwa", "Телефон", "台", ["友達に", "電話を", "します。"], "ともだちにでんわ[を]します。", "Звоню другу."],
  photo:["写真", "しゃしん", "shashin", "Фотография", "枚", ["写真を", "見ます。"], "しゃしん[を]みます。", "Смотрю на фотографию."],
  notebook:["ノート", "のーと", "nōto", "Тетрадь", "冊", ["ノートに", "名前を", "書きます。"], "のーとになまえ[を]かきます。", "Пишу имя в тетради."],
  pencil:["鉛筆", "えんぴつ", "enpitsu", "Карандаш", "本", ["鉛筆で", "書きます。"], "えんぴつでかきます。", "Пишу карандашом."],
  bag:["かばん", "かばん", "kaban", "Сумка", "個", ["かばんを", "持ちます。"], "かばん[を]もちます。", "Беру сумку."],
  letter:["手紙", "てがみ", "tegami", "Письмо", "通", ["手紙を", "書きます。"], "てがみ[を]かきます。", "Пишу письмо."],
  watch:["時計", "とけい", "tokei", "Часы", "個", ["時計を", "見ます。"], "とけい[を]みます。", "Смотрю на часы."],
  apple:["りんご", "りんご", "ringo", "Яблоко", "個", ["りんごを", "食べます。"], "りんご[を]たべます。", "Ем яблоко."],
  milk:["牛乳", "ぎゅうにゅう", "gyūnyū", "Молоко", "本 · бутылки", ["牛乳を", "飲みます。"], "ぎゅうにゅう[を]のみます。", "Пью молоко."],
  bread:["パン", "ぱん", "pan", "Хлеб", "個 · булочки", ["パンを", "買います。"], "ぱん[を]かいます。", "Покупаю хлеб."],
  hat:["帽子", "ぼうし", "bōshi", "Шляпа", "個", ["帽子を", "かぶります。"], "ぼうし[を]かぶります。", "Надеваю шляпу."],
  camera:["カメラ", "かめら", "kamera", "Фотоаппарат", "台", ["カメラで", "写真を", "撮ります。"], "かめらでしゃしん[を]とります。", "Фотографирую фотоаппаратом."],
  map:["地図", "ちず", "chizu", "Карта", "枚", ["地図を", "見ます。"], "ちず[を]みます。", "Смотрю на карту."],
  ticket:["切符", "きっぷ", "kippu", "Билет", "枚", ["切符を", "買います。"], "きっぷ[を]かいます。", "Покупаю билет."],
  money:["お金", "おかね", "okane", "Деньги", "—", ["お金を", "払います。"], "おかね[を]はらいます。", "Плачу."],
  coffee:["コーヒー", "こーひー", "kōhī", "Кофе", "杯 · порции", ["コーヒーを", "飲みます。"], "こーひー[を]のみます。", "Пью кофе."],
  cake:["ケーキ", "けーき", "kēki", "Пирожное", "個", ["ケーキを", "食べます。"], "けーき[を]たべます。", "Ем пирожное."],
  water:["水", "みず", "mizu", "Вода", "杯 · порции", ["水を", "飲みます。"], "みず[を]のみます。", "Пью воду."],
  key:["鍵", "かぎ", "kagi", "Ключ", "本", ["鍵を", "探しています。"], "かぎ[を]さがしています。", "Ищу ключ."],
  passport:["パスポート", "ぱすぽーと", "pasupōto", "Паспорт", "冊", ["パスポートを", "見せます。"], "ぱすぽーと[を]みせます。", "Показываю паспорт."],
  medicine:["薬", "くすり", "kusuri", "Лекарство", "—", ["薬を", "飲みます。"], "くすり[を]のみます。", "Принимаю лекарство."],
  mask:["マスク", "ますく", "masuku", "Маска", "枚", ["マスクを", "します。"], "ますく[を]します。", "Надеваю маску."]
},nxWhere=[["左に何がありますか。", "ひだりになにがありますか。", "Что находится слева?"], ["真ん中に何がありますか。", "まんなかになにがありますか。", "Что посередине?"], ["右に何がありますか。", "みぎになにがありますか。", "Что находится справа?"]];
// The same scene art is used by the object exercises and the corresponding dialogues.
function nxProp(id){
 const red='#cd4937',white='#fff7e2',st='#1b3c49',blue='#246872',green='#368261',gold='#ecaa43',wood='#975536',pink='#eb8e89',
 R=rect,C=disk,P=path,eye=(x,y)=>C(x,y,5,white)+C(x+1,y,2,st),
 E=(x,y,w,h,col)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+col+'"/>',
 line=(x,y,l,n)=>seq(n,i=>R(x,y+i*5,l,2,'#907966',1)),
 pages=(c)=>R(-36,-21,72,48,c,4)+R(-33,-17,69,39,white,2)+P('M-28 15H36','#d8ccae',2)+R(-36,-29,72,41,c,4)+R(-30,-27,3,36,'#182c3633'),
 lens=C(0,4,22,white)+C(0,4,19,st)+C(0,4,13,'#386586')+C(-5,-1,5,'#c7e9ef'),
 bottle=(c)=>R(-19,-24,38,51,c,6)+R(-12,-34,24,10,c,3)+R(-15,-37,30,9,st,3),
 cup=R(5,-16,28,30,'none')+'<rect x="12" y="-16" width="25" height="27" rx="12" stroke="'+white+'" stroke-width="6" fill="none"/>'+
 E(-2,20,43,9,'#a65b3a')+E(-2,18,42,8,white)+R(-28,-20,53,40,white,13)+E(-1,-18,27,8,'#ce9167')+E(-1,-16,24,6,wood),
 bowl=P('M-36 -9H36Q33 22 0 23Q-31 22-36-9',blue)+R(-15,20,30,5,st,2)+P('M-31 0Q0 7 31 0',white,3),
 petals=(x,y,c)=>seq(6,i=>C(x+9*Math.sin(i*Math.PI/3),y+9*Math.cos(i*Math.PI/3),6,c))+C(x,y,6,gold);
 switch(id){
 case 'book':return pages(red)+R(-7,-22,27,17,white,2)+line(-4,-18,21,2)+P('M15 12V28L20 24 24 28V12',gold);
 case 'notebook':return pages(blue)+R(-21,-18,43,20,white,2)+line(-18,-14,34,3)+seq(6,i=>R(-41,-27+i*7,12,4,st,2));
 case 'tea':return R(-20,-26,40,52,white,10)+R(-20,-15,40,28,blue)+seq(4,i=>P('M'+(-17+i*10)+' -11v21','#b4d7b3',3))+E(0,-24,20,7,'#e1d6ac')+E(0,-23,18,5,'#7e993e');
 case 'flower':return P('M0 9V-27M-2 0L-16-19M2-2L17-20',green,3)+petals(0,-32,red)+petals(-19,-18,pink)+petals(19,-18,white)+P('M-14-6H14Q7 1 17 10Q23 27 0 28Q-23 27-17 10Q-8 0-14-6',blue)+P('M-15 10Q0 14 15 10',white,3);
 case 'rice':return E(0,-9,36,9,'#c9915d')+E(0,-14,31,17,white)+seq(12,i=>C(Math.cos(i*.55)*25,-13+Math.sin(i*.55)*10,6,white))+bowl+g(3,-21,1,P('M11 5L42-14M10 7L42-8',wood,3));
 case 'fish':return E(0,15,51,14,blue)+E(0,11,50,14,white)+P('M-40 1Q-19-23 22-3L41-14 37 1 41 13 22 7Q-9 24-40 1','#438395')+P('M-40 1Q-16 8 21 3Q-7 23-40 1','#adc8ba')+eye(-24,-3)+P('M-12-9L-8-4-10 5M-4-9L3-6M5-7L10-3',st,2);
 case 'egg':return E(-12,4,17,22,'#f8eab9')+E(11,2,17,25,white)+E(14,3,13,16,'#f2dfaf')+E(14,2,10,12,gold);
 case 'soap':return E(0,20,39,8,blue)+R(-33,-10,66,29,pink,10)+R(-33,-17,66,25,'#ffc4ac',11)+E(0,-6,19,8,pink)+seq(3,i=>C(-24+i*15,-20-i%2*13,7,white)+C(-23+i*15,-19-i%2*13,5,'#97cfd5'));
 case 'brush':return '<g transform="rotate(-27)">'+R(-43,-3,86,7,blue,3)+R(-43,-6,54,13,blue,6)+R(-41,-5,41,6,'#5eacaa',3)+seq(6,i=>R(17+i*4,-18,4,15,i%2?white:'#bad2cd',2))+'</g>';
 case 'towel':return seq(3,i=>R(-39,12-16*i,78,17,[blue,pink,white][i],7)+P('M-22 '+(14-16*i)+'v13m5-13v13',i===2?blue:white,2));
 case 'phone':return R(-20,-41,40,69,st,7)+R(-17,-34,34,51,'#8dc6c7',2)+C(0,22,3,white)+C(8,-21,7,'#ffb960')+P('M-17 2L-5-14 16 1V16H-17',blue)+P('M-11 0q1 7 7 7m5-13h11',white,4);
 case 'paper':return R(-32,-26,70,53,'#bfaa83',3)+R(-37,-31,68,54,white,3)+textAt(-4,-17,'新聞',14)+R(-32,-12,56,2,st)+R(-32,-6,27,21,blue)+line(0,-5,24,5);
 case 'photo':return R(-34,-29,68,56,wood,3)+R(-30,-25,60,48,white)+R(-26,-21,52,38,'#74bebc')+C(12,-10,6,gold)+P('M-26 8L-11-8 3 6 11-2 26 9V17H-26',green);
 case 'pencil':return '<g transform="rotate(-24)">'+R(-41,-5,75,12,gold)+R(-40,2,74,5,'#c87532')+R(-44,-5,10,12,pink,2)+R(-36,-5,6,12,st)+P('M34-5L51 1 34 7',white)+P('M44-2L51 1 44 4',st)+'</g>';
 case 'bag':return P('M-14-15V-30Q0-40 14-30V-15',wood,6)+R(-37,-20,74,49,'#873f2a',7)+R(-37,-20,74,28,'#b76737',7)+R(-9,1,18,12,st,3)+R(-5,5,10,5,gold);
 case 'letter':return R(-38,-26,76,51,white,3)+P('M-37 23L0-6 37 23','#dbc099',2)+P('M-38-25L0 6 38-25','#e9cfa7')+P('M-38-25L0 6 38-25',wood,2)+C(0,6,7,red);
 case 'watch':return P('M-18 25L-12 12M18 25L12 12',st,5)+C(0,-5,28,red)+C(0,-5,23,white)+seq(12,i=>C(19*Math.sin(i*Math.PI/6),-5+19*Math.cos(i*Math.PI/6),1.4,st))+P('M-9-13L0-5 12-15',st,3)+C(0,-5,3,red);
 case 'apple':return P('M0-13Q-42-34-26 8Q-15 32 0 24Q22 34 28 3Q32-26 0-13',red)+P('M0-12L4-30',wood,4)+P('M4-19Q18-38 28-28Q23-17 4-19',green)+P('M-18-7q-6 5-4 12','#ffa18d',4);
 case 'milk':return bottle(white)+R(-19,-14,38,30,blue)+textAt(0,6,'牛乳',15,white);
 case 'bread':return E(0,20,45,10,white)+E(0,5,38,22,'#b9582b')+E(0,1,37,20,gold)+seq(3,i=>P('M'+(-25+i*18)+' -10q8 2 11 13','#fff1ad',4));
 case 'hat':return E(0,14,45,12,'#ba7431')+E(0,10,45,10,gold)+R(-28,-21,56,35,gold,13)+P('M-26 4Q0 11 26 4',red,9);
 case 'camera':return R(-37,-16,74,40,st,6)+R(-22,-25,32,12,st,3)+R(18,-22,12,7,wood)+R(-37,-16,74,12,'#82a2a3',4)+lens+C(27,-9,4,red);
 case 'map':return P('M-41-22L-13-31 13-21 41-30V17L13 26-13 16-41 25',white)+P('M-34-14L17 4 35-19M-19 10L32-10','#84b777',10)+P('M-34 10L-15-17 20 9 31-20',gold,5)+P('M-13-30V15M13-20V25','#ae905f',2)+C(5,-2,7,red);
 case 'ticket':return R(-38,-18,76,42,'#fff1c1',5)+R(-38,-18,76,9,indigo)+seq(6,i=>C(22,-6+i*5,1.3,st))+textAt(-9,11,'切符',18);
 case 'money':return R(-40,-20,80,40,'#8bbfb0',3)+R(-36,-16,72,31,'#eef2dc')+textAt(-8,6,'1000',18)+C(29,13,15,'#af5a31')+C(29,12,12,gold)+textAt(29,16,'10',14);
 case 'coffee':return cup+P('M-12-29q-6-4 0-10m11 10q-6-4 0-10',white,2);
 case 'cake':return E(0,20,45,9,white)+P('M-31-7H29V20H-31','#ffd272')+R(-31,1,60,10,pink)+P('M-31-5L14-24 29-8V0H-31',white)+C(4,-22,9,red)+P('M3-29l4-6',green,4);
 case 'water':return P('M-21-26H21L15 25H-15','#d9f8fd')+P('M-16-8H17L13 21H-12','#72beca')+E(0,-26,21,5,white)+E(0,-26,18,3,'#9aaeac')+P('M-12-17l4 24',white,3);
 case 'key':return P('M-12 10L36-16M23-10L29 0M33-14L39-4',gold,8)+C(-22,12,15,gold)+C(-22,12,7,'#97512d');
 case 'passport':return R(-23,-35,46,61,'#902e2c',5)+C(0,-9,12,gold)+C(0,-9,10,'#902e2c')+P('M-10-9H10M0-19Q-10-9 0 1Q10-9 0-19',gold,1.4)+textAt(0,15,'PASSPORT',7,white);
 case 'medicine':return bottle(white)+R(-19,-14,38,30,green)+textAt(0,9,'薬',21,white)+g(22,24,1,R(-12,-6,26,12,white,6)+R(-12,-6,16,12,red,6));
 case 'mask':return P('M-23-14Q-55-27-43 6L-25 16M23-14Q55-27 43 6L25 16',white,3)+R(-32,-21,64,43,'#c7f1f0',6)+seq(3,i=>R(-26,-12+10*i,52,5,'#9bced1',2))
 }
}
function nxBackdrop(scene){
 const R=rect,C=disk,P=path,wood='#854930',ivory='#fff4d8',mint='#84b3a5',wall='#f3d9ac',red='#bf492e',sea='#2b6772',dark='#204654';
 const view=R(0,0,400,165,'#a4d6da')+C(90,35,22,'#ffecb6')+P('M0 94L145 28 243 92 324 61 400 99V160H0','#548783')+P('M111 44L145 28 174 47 141 40',ivory)+R(0,106,400,55,'#8eb083');
 const window=g(30,18,.67,R(-9,-9,418,182,wood)+view+R(195,0,9,163,wood)+R(0,78,400,8,wood));
 const tiles=(col)=>seq(7,j=>seq(13,i=>R(i*31,j*25,30,24,col,2)));
 const plant=(x,y)=>g(x,y,1,P('M0-15Q-45-18-29-49Q-9-45 0-19Q-20-53 4-70Q18-51 8-24Q17-54 32-49Q39-20 0-15','#417557')+P('M-22-21H22L17 2H-17',red));
 const lamp=(x,y)=>g(x,y,1,R(-2,0,4,36,dark)+C(0,37,11,'#ffd56f')+P('M-28 37Q0-8 28 37',dark));
 const shelves=seq(2,j=>seq(10,i=>g(21+i*40,81+j*56,1,R(-12,-38,24,38,[ivory,red,mint,sea][(j+i)%4],4)+R(-12,-29,24,15,'#f9d692')+C(0,-21,5,wood)))+R(0,81+j*56,400,7,wood));
 const couch=R(110,66,253,84,'#307579',19)+R(138,79,80,54,'#6dac94',11)+R(221,79,114,54,'#6dac94',11)+R(109,115,253,26,'#1c6067',12);
 const bed=R(109,63,275,96,wood,12)+R(129,77,115,52,ivory,12)+R(246,77,115,52,ivory,12)+R(98,109,292,40,sea,12)+seq(13,i=>R(106+22*i,111,3,33,mint));
 const board=R(30,13,340,104,wood,4)+R(37,20,326,90,'#235851');
 let a=R(0,0,400,184,wall);
 switch(scene){
 case 'room':a+=window+R(0,0,17,144,wood)+R(310,0,13,150,wood)+R(328,8,58,77,ivory)+textAt(356,55,'和',30)+plant(355,144);break;
 case 'kitchen':a+=tiles('#f6e5c4')+seq(3,i=>R(5+100*i,0,98,57,'#ad6845',3)+R(71+100*i,42,19,4,ivory))+R(311,4,85,140,mint,10)+R(310,48,88,3,sea)+R(321,60,6,36,ivory,3)+R(0,118,311,29,wood)+R(31,83,90,35,red,9)+R(20,88,112,6,dark,2)+R(60,79,28,5,dark)+P('M210 114V88Q212 63 240 86v8',dark,8)+R(180,111,98,7,sea);break;
 case 'bath':a+=tiles('#b4dcd1')+R(23,8,144,99,ivory,16)+R(30,15,130,85,'#88bdcc',12)+P('M49 73L89 33M64 82L78 68',ivory,4)+R(10,110,170,39,ivory,18)+P('M87 117V96h18',dark,6)+R(205,94,189,69,ivory,22)+P('M372 99V25Q370 4 332 19',sea,6)+P('M311 35Q318 8 346 22',sea)+seq(4,i=>P('M'+(313+9*i)+' 42l-12 32','#72a8bc',3));break;
 case 'living':a+=R(130,9,222,48,wood)+R(135,14,212,38,ivory)+P('M135 51L174 24 226 41 293 19 347 51',mint)+couch+plant(58,148);break;
 case 'class':a+=board+textAt(200,68,'あ　い　う　え　お',26,ivory)+R(290,103,23,5,ivory)+seq(4,i=>R(12+100*i,123,73,28,wood,6));break;
 case 'office':a+=window+R(110,32,158,91,dark,6)+R(117,39,144,76,ivory)+R(174,122,32,17,dark)+seq(6,i=>R(135+i*20,94-i*9,13,10+i*9,[mint,red,sea][i%3]))+R(310,0,90,146,wood)+seq(4,i=>R(318+i*18,53,16,75,i%2?mint:ivory,3)+C(326+i*18,113,4,dark));break;
 case 'shop':a+=shelves+R(0,0,400,31,red)+textAt(200,22,'スーパー',19,ivory);break;
 case 'street':a=view+seq(3,i=>g(5+i*130,42-i%2*20,1,R(0,8,126,116,ivory)+R(10,43,73,66,sea)+R(88,43,30,78,dark)+seq(8,j=>R(16*j,17,16,34,j%2?ivory:[red,mint,wood][i],4))))+tree(365,146,.92,true);break;
 case 'station':a=view+R(0,54,383,82,ivory,19)+R(0,113,382,9,red)+seq(6,i=>R(9+62*i,65,46,34,sea,4))+R(64,0,8,37,dark)+R(318,0,8,37,dark)+R(40,13,312,43,dark,3)+textAt(196,42,'←　東京駅　１番線',20,ivory);break;
 case 'cafe':a+=board+textAt(204,49,'喫茶店',23,ivory)+lamp(70,0)+lamp(328,0)+plant(58,143)+plant(342,143);break;
 case 'hotel':a+=bed+R(46,66,5,71,wood)+P('M30 33H68L80 78H18',ivory)+R(8,124,80,35,wood)+R(198,4,113,51,ivory)+C(255,29,20,'#eb8b62');break;
 case 'clinic':a=R(0,0,400,160,'#c4e0e3')+C(89,64,43,ivory)+R(79,35,20,58,red)+R(60,54,58,20,red)+R(190,13,185,132,ivory,6)+seq(3,i=>seq(2,j=>R(198+i*59,22+56*j,52,51,mint,3)+R(212+i*59,30+56*j,22,6,sea,2)));break;
 }
 return a+R(0,144,400,131,'#d4945e')+R(0,144,400,8,wood)+seq(3,i=>R(0,180+i*43,400,2,'#ba7449'));
}
function nxLocation(scene,active=-1){
 if(!Object.hasOwn(nxPlaces,scene))scene='room';
 let sceneObjects=nxPlaces[scene].slice(1);
 return svg(nxBackdrop(scene)+sceneObjects.map((name,i)=>g(69+i*131,199,1,
 '<ellipse rx="51" ry="9" cy="27" fill="#6a301e44"/>'+nxProp(name)+
 (active===-1?'':CMarker(i,active)))).join(''),275);
 function CMarker(i,k){return path('M0 31V39',ink,2)+disk(0,51,20,'white')+disk(0,51,18,i===k?coral:indigo)+textAt(0,58,i+1,19,'white')}
}
const nxRoomModes=['Осмотреться','Найти по названию','Узнать на слух','Вспомнить слово','Где находится?','Собрать фразу','Ввести название','Разложить по коробкам'];
function nxRoomCard(n,listen=true){
 const o=nxObjects[st.props[n]],[w,k,r,t,c,segments,l,tr]=o,example=segments.join('');
 const related=st.props.filter((_,i)=>i!==n).map(key=>nxObjects[key][0]).join(' · ');
 $('nx-item').innerHTML='<div class="card"><div class="between"><div>'+nxJP(w)+'</div>'+playBtn(w)+'</div>'+
 (c==='—'?'':'<p class="small">Счётный суффикс · '+c+'</p>')+
 '<div class="between"><div>'+nxJP(example)+'</div>'+playBtn(example)+'</div><small>Рядом · '+related+'</small></div>';
 if(listen)say(w)
}
function nxRoomChoice(n){
 const {mode,target}=st;
 if(mode===2&&!st.gate?.ready)return;
 if(mode===0){$('nx-illustration').innerHTML=nxLocation(st.location,n);nxRoomCard(n);explore();return}
 if(mode===7){
   st.grab=n;
   $('nx-illustration').innerHTML=nxLocation(st.location,n);
   $('nx-move').textContent='Выбран предмет '+(n+1)+'. Теперь коснитесь коробки.';
   return
 }
 if(st.solved)return;
 nxRoomCheck(n===target,'Посмотрите на предметы ещё раз.')
}
function nxRoomCheck(ok,reason){
 if(st.solved)return;
 msg(ok,ok?'Верно!':reason);
 if(!ok)return;
 st.solved=true;
 if(st.mode!==7)$('nx-illustration').innerHTML=nxLocation(st.location,st.target);
 nxRoomCard(st.target,false)
}
function nxRoomDrop(n){
 if(st.solved)return;
 if(st.grab==null){msg(false,'Сначала выберите предмет.');return}
 if(st.grab!==st.target){msg(false,'Проверьте название предмета.');return}
 if(st.box!==n){msg(false,'Предмет верный. Проверьте, какую коробку нужно выбрать.');return}
 const src=$('nx-prop-'+st.grab),dest=$('nx-box-'+n);
 dest.innerHTML=svg(g(200,114,3,nxProp(st.props[st.grab])),220);
 src.disabled=true;
 $('nx-move').textContent='Предмет в коробке '+(n+1)+'.';
 $('nx-illustration').querySelectorAll('svg>g')[ $('nx-illustration').querySelectorAll('svg>g').length-3+st.grab ].style.opacity='0';
 nxRoomCheck(true)
}
function nxBindDrag(b,index){
 let origin=null,ghost=null;
 const clear=()=>{origin=null;ghost?.remove();ghost=null};
 b.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||st.solved)return;
  origin=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId)
 };
 b.onpointermove=e=>{
  if(!origin||!e.isPrimary)return;
  if(!ghost){
   if(Math.hypot(e.clientX-origin[0],e.clientY-origin[1])<7)return;
   ghost=document.createElement('span');
   ghost.style.cssText='position:fixed;z-index:999;pointer-events:none;width:84px;transform:translate(-50%,-55%);filter:drop-shadow(0 5px 5px #0005)';
   ghost.innerHTML=svg(g(200,126,3.8,nxProp(st.props[index])),250);
   b.parentNode.append(ghost)
  }
  ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'
 };
 b.onpointerup=e=>{
  if(!e.isPrimary)return;
  const drop=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-nx-box]');
  if(ghost&&drop){st.grab=index;nxRoomDrop(Number(drop.dataset.nxBox))}
  clear()
 };
 b.onlostpointercapture=b.onpointercancel=clear;
 b.onclick=()=>{if(!st.solved)nxRoomChoice(index)}
}
function nxSentence(index,b){
 const s=nxObjects[st.props[st.target]][5];
 if(st.solved)return;
 if(!st.gate?.ready)return;
 if(index===s.length)return msg(false,'Это часть другой фразы. Сравните с записью ещё раз.');
 if(st.parts!==index){msg(false,'Проверьте порядок частей в образце. Сказуемое завершает фразу.');return}
 b.disabled=true;st.parts++;
 $('nx-line').textContent=s.slice(0,st.parts).join('');
 $('msg').textContent='';
 if(st.parts===s.length)nxRoomCheck(true)
}
function nxRoomAnswer(){
 const o=nxObjects[st.props[st.target]],v=$('nx-kb').value;
 const plain=x=>x.normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[ 　。]/g,'');
 const allowed=[o[0],o[1]];
 if(o[0]==='石けん')allowed.push('石鹸');
 if(o[0]==='りんご')allowed.push('林檎');
 if(o[0]==='かばん')allowed.push('鞄');
 if(o[0]==='歯ブラシ')allowed.push('歯ぶらし');
 nxRoomCheck(allowed.some(s=>plain(s)===plain(v)),'Сверьте с записью. Введите название каной или кандзи.')
}
function room(i=0){
 stopSound();
 const loc=Object.hasOwn(nxPlaces,st.location)?st.location:'room';
 st.location=loc;
 const props=nxPlaces[loc].slice(1);
 const target=st.uIndex==null?Math.floor(Math.random()*3):(st.uIndex+1+Math.floor(Math.random()*2))%3;
 const box=Math.floor(Math.random()*3);
 Object.assign(st,{mode:i,props,target,box,parts:0,grab:null,solved:false,uIndex:target});
 const [w,k,r,t,c,s]=nxObjects[props[target]],n=target+1;
 const where=nxWhere[target][0],inst=['左','真ん中','右'][box]+'の箱に入れてください。';
 const sel=(options,key)=>'<select style="width:100%;min-width:0;max-width:100%;font-size:16px;min-height:44px">'+Object.entries(options).map(([v,name])=>'<option value="'+v+'" '+(v===String(key)?'selected':'')+'>'+name+'</option>').join('')+'</select>';
 const speech=(str)=>'<div class="between"><span>'+nxJP(str)+'</span>'+playBtn(str)+'</div>';
 const headers=[
  'Коснитесь одного из трёх предметов на переднем плане.',
  'Найдите на рисунке <strong lang="ja">'+w+'</strong>.',
  '<div class="between">Что прозвучало?'+playBtn(w,'Повторить')+'</div>',
  'Назовите предмет '+n+' по памяти и проверьте себя.',
  speech(where)+'<small>Выберите один из трёх предметов на переднем плане.</small>',
  'Соберите фразу о предмете '+n+' по записи.',
  'Как называется предмет '+n+'? Введите слово по-японски.',
  'Перетащите <b lang="ja">'+w+'</b> или нажмите на предмет и коробку.'+speech(inst)
 ];
 let work='';
 if(i===3)work='<button id="nx-recall" class="choice">Сверить с образцом</button>';
 if(i===5){
  const other=shuffleIX(props.filter(id=>id!==props[target]).flatMap(id=>nxObjects[id][5])).find(x=>!s.includes(x));
  const options=other?[...s,other]:s;
  const indices=shuffleIX(options.map((_,j)=>j));
  work='<div class="between"><span lang="ja" id="nx-line">＿＿＿</span>'+playBtn(s.join(''))+'</div><div class="row">'+indices.map(j=>'<button data-nx-part="'+j+'" lang="ja">'+options[j]+'</button>').join('')+'</div>'
 }
 if(i===6)work='<div class="row"><input type="text" class="field" id="nx-kb" placeholder="日本語" lang="ja" aria-label="Название предмета" autocomplete="off"><button id="nx-answer">Проверить</button>'+playBtn(w)+'</div>';
 if(i===7)work='<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:6px 0">'+seq(3,j=>'<button id="nx-box-'+j+'" aria-label="Коробка '+(j+1)+'" data-nx-box="'+j+'" style="border:2px solid #965c37;border-top:6px solid #915334;background:#edb879;color:#603820;padding:0;min-height:60px">箱 '+(j+1)+'</button>')+'</div><small aria-live="polite" id="nx-move"></small>';
 const touch=[0,1,2,4,7].includes(i),active=[3,5,6].includes(i)?target:-3;
 render('<div class="tiles" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><label style="display:block">Место'+sel(Object.fromEntries(Object.entries(nxPlaces).map(([id,a])=>[id,a[0]])),loc)+'</label><label style="display:block">Режим'+sel(nxRoomModes,i)+'</label></div>'+
 '<div class="pad">'+headers[i]+'</div><div id="nx-touch" style="position:relative;max-width:510px;margin:auto"><div id="nx-illustration">'+nxLocation(loc,active)+'</div>'+
 (touch?seq(3,j=>'<button id="nx-prop-'+j+'" aria-label="Предмет '+(j+1)+'" style="position:absolute;top:53%;height:47%;width:32%;left:'+(1+33*j)+'%;padding:0;background:transparent;box-shadow:none;border:0;touch-action:'+(i===7?'none':'manipulation')+'"></button>'):'')+'</div>'+work+feedback+
 (i?'<button class="choice" id="nx-more">Следующий пример</button>':'')+'<div id="nx-item"></div>');
 const [place,mode]=$('nx-touch').parentElement.querySelectorAll('select');
 place.onchange=()=>{st.location=place.value;room(i)};
 mode.onchange=()=>room(+mode.value);
 if(touch)props.forEach((v,j)=>{const b=$('nx-prop-'+j);if(i===7)nxBindDrag(b,j);else b.onclick=()=>nxRoomChoice(j)});
 if(i)$('nx-more').onclick=()=>room(i);
 if(i===0){$('nx-illustration').innerHTML=nxLocation(st.location,0);nxRoomCard(0,false)}
 if(i===2)listenFirst(w,'[id^=nx-prop-]');
 if(i===3)$('nx-recall').onclick=()=>{nxRoomCard(target);explore()};
 if(i===5){
  $('nx-line').parentElement.nextElementSibling.querySelectorAll('button').forEach(b=>b.onclick=()=>nxSentence(+b.dataset.nxPart,b));listenFirst(s.join(''),'[data-nx-part]')
 }
 if(i===6){$('nx-answer').onclick=nxRoomAnswer;$('nx-kb').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)nxRoomAnswer()}}
 if(i===7)for(let j=0;j<3;j++)$('nx-box-'+j).onclick=()=>nxRoomDrop(j)
}
