// Only complete, authored analyses carry sentence roles. The key ignores typography, not kana.
const parseKey=s=>s.replace(/\s|[。？！]$/g,'');
const analyses=new Map(n5Practice.sentences.map(({parts,unit})=>[syntaxText(parts),{parts,unit}]));
const roleNotes={
 t:'О ком или о чём идёт речь. Тема задаёт рамку для последующего сообщения.',
 s:'То, о ком или о чём говорится в сказуемом. Здесь эту группу отмечает が.',
 o:'На этот предмет направлено действие. Его отмечает を.',
 a:'Уточняет обстоятельства действия или состояния. Смотри на соседнюю частицу.',
 d:'Уточняет следующее существительное. По-японски определение стоит перед ним.',
 n:'Называет, кто это или что это. Часто сочетается с вежливой связкой です.',
 c:'Завершает именное предложение и задаёт вежливую форму.',
 j:'Выражает признак или состояние. В русском переводе связка часто опускается.',
 v:'Показывает действие или состояние. Окончание передаёт время, вежливость или отрицание.',
 f:'Эту конструкцию удобно читать целиком.',q:'Вопросительное слово',r:'Вежливое обращение'
};
const readerRoles={l:'Слово',...syntaxRoles,f:'Конструкция',q:'Вопросительное слово',r:'Обращение'};
const particles={
 は:'Обозначает тему или контраст. Читается «ва».',を:'Отмечает объект действия или путь движения. Читается «о».',
 へ:'Показывает направление движения. Читается «э».',か:'Делает предложение вопросительным.',
 で:'Здесь отмечает место действия.',に:'Здесь указывает место, где кто-то или что-то находится.',
 も:'Добавляет ещё один случай к сказанному ранее.',が:'Выделяет то, о ком или о чём сообщается.',
 から:'Начальная точка в пространстве или времени.',まで:'Конечная граница в пространстве или времени.',
 と:'Обозначает, с кем выполняется действие.',より:'Отмечает то, с чем сравнивают.',の:'Связывает два имени. Первое уточняет второе.'
};
const particleMeanings={は:'что касается…',を:'кого? что?',か:'вопрос',が:'кто? что?',も:'тоже',に:'в',へ:'к',で:'в',から:'из, с',まで:'до',より:'чем',の:'чей? какой?',と:'вместе с'};
const gloss={
 日本語:'японский язык',私:'я',学生:'студент',先生:'преподаватель',田中さん:'Танака',です:'вежливая связка',
 これ:'это',本:'книга',今:'сейчас',三時:'три часа',名前:'имя',日本:'Япония',電車:'поезд',休み:'выходной',
 七時:'семь часов',昨日:'вчера',今日:'сегодня',部屋:'комната',静か:'тихий',母:'мама',駅:'станция',
 います:'находится, есть (о живом)',あります:'находится, есть (о предмете)',会います:'встречаюсь',
 作った:'приготовил',分かります:'понимаю',安いです:'дешевле',待ちます:'жду',撮ります:'делаю снимок',
 新しいです:'новый',書きます:'пишу',来ます:'прихожу',泳ぐ:'плавать',行きました:'ездил',行きます:'иду, еду',
 見ました:'смотрел',読んでいます:'читаю сейчас',起きます:'встаю',降ります:'идёт (о дожде)',食べたいです:'хочу съесть',
 飲みます:'пью',高いです:'дорогой',買い:'за покупкой',友達:'друг',ここ:'здесь',この:'этот'
};
const particleContexts={
 '七時に':['в','Указывает точное время действия.'],'土曜日に':['в','Отмечает день события.'],
 '日本に':['в','Отмечает цель движения.'],'買いに':['чтобы','Основа глагола перед に обозначает цель движения.'],
 '友達に':['с','С глаголом 会う указывает, с кем встречаются.'],'バスで':['на','Показывает способ передвижения.'],
 '駅へ':['к','Показывает направление движения к станции. Читается «э».'],
 '日本語が':['что понимаю','Отмечает предмет понимания при 分かる.']
};
// role:spelling:reading:meaning:explanation. Underscores are spaces in the Russian gloss.
const extraLines=`
7 a:午後:ごご:после_полудня a:一時:いちじ:час p:に::в:Точное_время_встречи. v:会いましょう:あいましょう:давайте_встретимся
7 t:いま::сейчас p:は n:さんじ::три_часа l:はん::половина:半_после_времени_добавляет_тридцать_минут. c:です
7 a:朝:あさ:утром a:六時半:ろくじはん:полседьмого p:に::в:Точное_время_подъёма. v:起きます:おきます
8 l:さんびゃく::триста l:えん::иен:Название_валюты_стоит_после_суммы. c:です
5 n:せんせい::преподаватель c:です p:か
6 d:わたし::я p:の n:ノート::тетрадь c:です
7 d:ことし::этот_год p:の l:なつ::лето
8 l:ひゃく::сто l:えん::иен c:です
8 l:せん::тысяча l:えん::иен c:です
8 l:いちまん::десять_тысяч l:えん::иен c:です
10 a:しちじ::семь_часов p:に::в:Время_действия. v:おきます::встаю
10 a:よる::вечером a:じゅうじ::десять_часов p:に::в:Время_действия. v:ねます::ложусь_спать
9 s:ちち::мой_отец p:が v:きます::придёт
11 a:いえ::дом p:に::домой:Цель_движения. v:かえります::возвращаюсь
14 d:しずかな::тихая n:へや::комната c:です
14 d:ゆうめいな::известный n:えいが::фильм c:です
15 l:うた::песни p:が::что_нравится:Обозначает_предмет_предпочтения. j:すきです::нравятся p:か
20 a:きのう::вчера 、 a:こうえん::парк p:で v:あそんだ::играл
20 t:きのう::вчера p:は v:はしらなかった::не_бегал
21 a:あした::завтра 、 s:あめ::дождь p:が v:ふります::пойдёт
22 a:あさ::утром a:はやく::рано:Форма_早く_от_早い_уточняет_действие. v:おきます::встаю
23 d:えき::станция p:の a:きたぐち::северный_выход p:で v:あいましょう::давайте_встретимся
5 n:カナダ::Канада c:です
8 t:りんご::яблоки p:は q:いくつ::сколько f:にします::возьмёте:При_выборе_варианта_используют_にする. p:か
8 a:三つ:みっつ:три_штуки f:ください::дайте,_пожалуйста
8 o:りんご::яблоки:Объект_покупки._Вместо_を_стоит_も. p:も v:買います:かいます:купите p:か
8 l:はい::да 、 a:二つ:ふたつ:две_штуки f:お願いします:おねがいします:пожалуйста
10 o:何:なに:что p:を v:飲みます:のみます:будете_пить p:か
10 t:お飲み物:おのみもの:напиток p:は q:何:なに:что f:にします::выберете p:か
8 d:温かい:あたたかい:тёплый o:お茶:おちゃ:чай p:を f:ください::дайте,_пожалуйста
11 d:この t:バス p:は a:駅:えき p:へ v:行きます:いきます:идёт p:か
11 l:はい::да 、 a:駅:えき p:まで v:行きます:いきます:идёт
11 a:駅:えき p:まで v:行きます:いきます:идёт p:か
11 l:いいえ::нет 、 a:空港:くうこう:аэропорт p:へ v:行きます:いきます:идёт
12 t:朝ご飯:あさごはん:завтрак p:は q:何時:なんじ:который_час p:から c:です p:か
12 a:七時:しちじ p:から c:です
12 t:朝ご飯:あさごはん:завтрак p:は a:七時:しちじ p:から c:です p:か
12 l:いいえ::нет 、 a:六時:ろくじ:шесть_часов p:から a:九時:くじ:девять_часов p:まで c:です
18 d:この o:かばん::сумка p:を f:持って:もって:взяв_с_собой f:入ってもいいです:はいってもいいです:можно_войти p:か
18 l:はい::да 、 d:その::эта t:かばん::сумка p:は j:大丈夫です:だいじょうぶです:можно
18 l:かばん::сумка p:と::и:Объединяет_два_предмета. o:カメラ p:を f:持って:もって:взяв_с_собой f:入ってもいいです:はいってもいいです:можно_войти p:か
18 l:カメラ f:だけなら::если_только:だけ_ограничивает_выбор,_なら_задаёт_условие. 、 j:いいです::можно p:よ::сообщение:Говорящий_обращает_внимание_на_ответ.
9 t:郵便局:ゆうびんきょく:почта p:は q:どこ::где c:です p:か
9 d:銀行:ぎんこう p:の a:右:みぎ:справа p:に v:あります
9 t:郵便局:ゆうびんきょく:почта p:は d:銀行:ぎんこう p:の n:右:みぎ:справа c:です p:か
9 l:いいえ::нет 、 n:左:ひだり:слева c:です
19 a:今日:きょう 、 a:一緒に:いっしょに:вместе v:掃除しません:そうじしません:не_убраться_ли:Вопрос_с_ませんか_служит_приглашением. p:か
19 l:はい::да 、 a:今日:きょう v:しましょう::давайте_сделаем
19 a:今日:きょう p:も v:掃除します:そうじします:будете_убираться p:か
19 t:今日:きょう p:は j:忙しいです:いそがしいです:занят 。 a:明日:あした v:しましょう::давайте_сделаем
16 o:紙:かみ:бумага p:を f:持ってきてください:もってきてください:принесите,_пожалуйста:きて_указывает_на_движение_к_говорящему.
16 l:はい::да 、 a:今:いま 、 o:紙:かみ:бумага p:を v:持っていきます:もっていきます:отнесу
8 o:ペン::ручки p:を a:二本:にほん:две_штуки:本_считает_длинные_тонкие_предметы. f:お願いします:おねがいします:пожалуйста
8 l:はい::да 、 o:ペン::ручки p:を a:二本:にほん:две_штуки c:です p:ね::верно:Просит_подтвердить_услышанное.
5 t:田中さん:たなかさん p:は n:先生:せんせい c:です
5 n:先生:せんせい c:です p:か
5 t:田中さん:たなかさん p:は n:会社員:かいしゃいん:служащий f:じゃありません::не_является
5 t:田中さん:たなかさん p:も n:先生:せんせい c:です p:か
5 d:日本:にほん p:の n:大学:だいがく c:です
6 l:コーヒー::кофе:Две_черты_удлиняют_предыдущие_гласные.
6 l:タクシー::такси:Черта_после_シ_продлевает_звук_и.
6 t:これ p:は n:何:なん:что c:です p:か
7 n:午前九時五分:ごぜんくじごふん:девять_часов_пять_минут_утра c:です
7 l:二十三:にじゅうさん:двадцать_три:Два_десятка_и_три_единицы.
7 n:四月:しがつ:апрель c:です
8 d:あの::тот t:店:みせ:магазин p:は d:パン p:の n:店:みせ:магазин c:です
8 d:この t:パン p:は q:いくら::сколько_стоит c:です p:か
9 t:椅子:いす p:は a:そこ::там p:に v:あります
10 a:朝:あさ:утром 、 o:パン p:を v:食べません:たべません:не_ем
10 t:コーヒー::кофе p:は a:あまり::не_очень:Здесь_используется_с_отрицанием. v:飲みません:のみません:не_пью
11 a:母:はは p:と a:駅:えき p:に::к:Цель_движения. v:行きます:いきます
11 a:駅:えき p:から a:家:いえ p:まで a:バス p:で v:帰ります:かえります:возвращаюсь
12 t:火曜日:かようび p:は n:休み:やすみ c:です
13 t:映画:えいが p:は v:見ませんでした:みませんでした:не_смотрел
13 t:昨日:きのう p:は n:休み:やすみ f:じゃありませんでした::не_был:Отрицание_после_имени_в_прошедшем_времени.
14 d:この t:ホテル p:は j:高くないです:たかくないです:недорогой
14 d:この t:部屋:へや p:は f:広くて:ひろくて:просторная_и:Форма_くて_связывает_два_признака. 、 n:静か:しずか:тихая c:です
15 d:新しい:あたらしい:новый f:カメラ::фотоаппарат:Называет_желаемый_предмет. p:が::что_хочется:Перед_欲しい_указывает_на_желаемый_предмет. j:欲しいです:ほしいです:хочется
15 o:肉:にく p:を v:食べたくないです:たべたくないです:не_хочу_есть
16 o:本:ほん p:を f:読んでください:よんでください:прочитайте,_пожалуйста:У_読む_форма_て_заканчивается_на_んで.
16 o:ドア p:を f:開けてください:あけてください:откройте,_пожалуйста
17 o:宿題:しゅくだい p:を f:してから::после_того_как_сделаю:Форма_て_с_から_показывает_очерёдность. 、 v:寝ます:ねます:ложусь_спать
17 a:日本:にほん p:に::в:Место_жительства. v:住んでいます:すんでいます:живу
18 o:窓:まど p:を f:開けてもいいです:あけてもいいです:можно_открыть
18 a:ここ p:で o:写真:しゃしん p:を f:撮ってはいけません:とって[は]いけません:нельзя_фотографировать
19 l:ええ::да 、 v:そうしましょう::давайте_так_и_сделаем
19 a:公園:こうえん p:へ a:遊び:あそび:поиграть p:に::чтобы:Показывает_цель_похода. v:行きます:いきます
20 d:この t:本:ほん p:は v:買わない:かわない:не_куплю
20 t:昨日:きのう p:は v:走らなかった:はしらなかった:не_бегал
20 a:日本語:にほんご p:で::на:Указывает_язык_общения. f:話す:はなす:говорить f:ことができます::можете p:か
20 a:明日:あした d:来る:くる:который_придёт n:人:ひと:человек c:です
20 a:ここ p:で o:写真:しゃしん p:を f:撮らないでください:とらないでください:не_фотографируйте,_пожалуйста
21 n:雨:あめ c:です 。 l:だから::поэтому:Вводит_следствие. 、 a:家:いえ p:に v:います::остаюсь
21 j:高いです:たかいです:дорого p:が::но:Вводит_противопоставление. 、 v:買います:かいます:куплю
21 d:雨:あめ p:の t:とき::когда p:は 、 d:駅:えき p:の a:中:なか:внутри p:で v:待ちます:まちます
22 d:この t:道:みち p:は d:あの::та a:道:みち p:より j:長いです:ながいです:длиннее
22 l:バス p:と::и:Перечисляет_варианты. l:電車:でんしゃ p:と::и:Завершает_перечень_вариантов. 、 s:どちら::который_из_двух p:が j:安いです:やすいです p:か
22 d:この a:中:なか:среди p:で::из:Ограничивает_круг_сравнения. s:どれ::который p:が a:一番:いちばん:самый j:安いです:やすいです:дешёвый p:か
22 l:先生:せんせい:учителем p:に::кем:Называет_результат_изменения. v:なりました::стал
23 a:北口:きたぐち p:で f:待ってください:まってください:подождите,_пожалуйста
23 d:駅:えき p:の l:前:まえ:перед f:じゃなくて::не_там,_а:Исправляет_место_встречи. 、 d:駅:えき p:の a:中:なか:внутри p:で v:会いましょう:あいましょう:давайте_встретимся
23 a:明日:あした v:会いましょう:あいましょう:давайте_встретимся 。 l:でも::однако 、 d:雨:あめ p:の t:とき::когда p:は d:駅:えき p:の a:中:なか:внутри p:で v:会いましょう:あいましょう:давайте_встретимся
24 a:ゆっくり::медленно f:話してください:はなしてください:говорите,_пожалуйста
24 o:水:みず p:を f:お願いします:おねがいします:пожалуйста
5 t:田中さん:たなかさん p:は n:学生:がくせい c:です p:か
5 t:私:わたし p:は n:学生:がくせい f:じゃありません::не_являюсь:Вежливое_отрицание_после_имени._Заменяет_です.
5 t:私:わたし p:も n:学生:がくせい c:です
5 d:私:わたし p:の t:名前:なまえ p:は n:アンナ::Анна c:です
5 q:どこ::откуда p:から v:来ました:きました:приехали p:か
5 a:ロシア::Россия p:から v:来ました:きました:приехал
5 t:お国:おくに:ваша_страна p:は q:どちら::какая c:です p:か
7 n:午後三時半:ごごさんじはん:полчетвёртого_дня c:です
8 t:それ::это_у_собеседника p:は n:本:ほん c:です
8 d:この o:本:ほん p:を a:二冊:にさつ:два_экземпляра f:ください::дайте,_пожалуйста:После_предмета_с_を_выражает_просьбу_дать_его.
9 t:猫:ねこ p:は d:椅子:いす p:の a:下:した:под p:に v:います
10 a:毎朝:まいあさ a:七時:しちじ p:に v:起きます:おきます
11 a:家:いえ p:から a:駅:えき p:まで f:歩いて:あるいて:пешком v:行きます:いきます
12 a:午前九時:ごぜんくじ:девять_утра p:から a:午後五時:ごごごじ:пять_вечера p:まで c:です
12 a:土曜日:どようび p:に v:行きます:いきます
13 a:昨日:きのう o:本:ほん p:を v:読みました:よみました:прочитал
13 t:昨日:きのう p:は n:休み:やすみ c:でした::был
14 d:新しい:あたらしい:новая n:車:くるま:машина c:です
14 d:静かな:しずかな:тихая:Перед_существительным_слову_静か_нужна_な. n:部屋:へや c:です
15 f:音楽:おんがく:музыка:Называет_то,_что_нравится. p:が::что_нравится:При_好き_указывает_на_предмет_предпочтения. j:好きです:すきです:нравится
15 a:日本:にほん p:に v:行きたいです:いきたいです:хочу_поехать:К_основе_行き_добавлено_たい_для_выражения_желания.
16 o:名前:なまえ p:を f:書いてください:かいてください:напишите,_пожалуйста:Форма_て_глагола_書く_и_ください_выражают_просьбу.
16 a:ここ p:で f:待ってください:まってください:подождите,_пожалуйста:待つ_переходит_в_待って_перед_ください.
17 o:手:て:руки p:を f:洗って:あらって:вымыв:Форма_て_соединяет_два_последовательных_действия. 、 o:ご飯:ごはん:еду p:を v:食べます:たべます:ем
17 a:今:いま 、 o:本:ほん p:を v:読んでいます:よんでいます
18 a:ここ p:で o:写真:しゃしん p:を f:撮ってもいいです:とってもいいです:можно_фотографировать:Форма_て_плюс_もいいです_выражает_разрешение. p:か
18 a:ここ p:に::сюда:Направление_движения. f:入ってはいけません:はいって[は]いけません:нельзя_входить:てはいけません_обозначает_запрет.
19 a:一緒に:いっしょに:вместе f:散歩しません:さんぽしません:не_прогуляться_ли:Вопрос_с_ませんか_служит_приглашением. p:か
20 t:今日:きょう p:は o:魚:さかな p:を v:食べない:たべない:не_ем
20 a:昨日:きのう o:本:ほん p:を v:読んだ:よんだ:прочитал
20 f:泳ぐ:およぐ:плавать f:ことができます::могу:После_словарной_формы_обозначает_умение.
20 a:昨日:きのう d:買った:かった:которую_купил:Перед_本_целая_глагольная_группа_служит_определением. n:本:ほん c:です
20 f:行かないでください:いかないでください:не_уходите,_пожалуйста:Отрицательная_форма_и_でください_выражают_просьбу_не_делать_этого.
21 t:今日:きょう p:は j:寒いです:さむいです:холодно p:から::поскольку:Здесь_から_указывает_причину. 、 a:家:いえ p:に v:います::остаюсь
21 n:雨:あめ:дождь c:です p:が::но:Соединяет_две_части_с_противопоставлением. 、 v:行きます:いきます
21 s:雨:あめ p:が f:降ったら:ふったら:если_пойдёт:Прошедшая_форма_и_ら_задают_условие. 、 a:家:いえ p:に v:います::останусь
22 f:寒くなりました:さむくなりました:стало_холодно:У_寒い_окончание_い_сменилось_на_く_перед_なる.
23 a:明日:あした a:十時:じゅうじ p:に::в:Точное_время_встречи. d:駅:えき p:の a:前:まえ:перед p:で v:会いましょう:あいましょう:давайте_встретимся
24 a:もう一度:もういちど:ещё_раз f:お願いします:おねがいします:прошу_вас
24 n:お茶:おちゃ:чай c:です p:か 、 n:水:みず:вода c:です p:か
`;
for(const row of extraLines.trim().split('\n')){
 const [unit,...tokens]=row.split(' ');
 const parts=tokens.map(s=>{
  if(s==="、"||s==="。")return ['',s,s];
  const [role,w,k,meaning,because]=s.replaceAll('_',' ').split(':');
  return [role,w,k||w,meaning,because]
 });
 analyses.set(syntaxText(parts),{parts,unit:+unit})
}
const readingIndex=new Map();
for(const row of visibleWords){
 const key=lexiconKey(row);
 if(!readingIndex.has(key))readingIndex.set(key,[]);
 readingIndex.get(key).push(row)
}
const cleanReading=k=>normalizeKana(n5KanaText(k)).replace(/[\s。、！？]/g,'');
const asParticle=(role,w)=>role==='p'&&['は','へ','を'].includes(w);
const posGroups={
 'Местоимение':'私 わたし 彼 彼女 あなた これ 何 それ あれ どれ ここ そこ あそこ どこ どちら',
 'Союз':'でも だから','Числительное':'さんびゃく ひゃく せん いちまん いくつ 二十三','Междометие':'ええ はい いいえ','Указательное слово':'この その あの どの',
 'Существительное':'学生 先生 せんせい 田中さん ノート なつ えん ちち いえ へや えいが うた こうえん あめ えき きたぐち カメラ 家 本 水 名前 部屋 魚 写真 日本語 日本 猫 椅子 台所 学校 図書館 休み 手 バス 駅 電車 友達 公園 空 港 北口 銀行 母 アンナ 韓国 ロシア お国 映画 車 ホテル 教室 学校 庭 雨 後ろ 前 コーヒー タクシー 大学 窓 宿題 道 会社員 カナダ りんご 紙 ペン かばん 郵便局 銀行 お飲み物 朝ご飯 空港 右 左 ドア 肉 中 人 店 下 音楽 電話 自転車 パン カレー ご飯 お茶 机 父 子供 兄 姉 会社 仕事',
 'Глагольная форма':'持って 歩いて 洗って 買った 来る 遊び 降ったら 話す','Слово времени':'今 午後 一時 六時半 いま さんじ はん ことし しちじ よる じゅうじ きのう あした あさ 今日 明日 午後三時半 昨日 七時 三時 去年 土曜日 日曜日 毎朝 十時 朝 何時 六時 九時 午前九時 午後五時 火曜日 四月 午前九時五分 とき',
 'Прилагательное':'しずかな ゆうめいな すきです 温かい 大丈夫です いいです 忙しいです 広くて 新しい 静かな 静か 安いです 高いです 新しいです 寒いです 好きです 高くないです 欲しいです 長いです',
 'Счётное выражение':'二冊 三つ 二つ 二本','Наречие':'はやく いくら ゆっくり あまり 一番 一緒に もう一度','Основа глагола':'買い'
};
const partNames=new Map(Object.entries(posGroups).flatMap(([name,s])=>s.split(' ').map(w=>[w,name])));
/*__ANNOTATIONS__*/
function readerPart(parts,i,unit){
 const [role,w,k,translation,note]=parts[i],particle=role==='p',name=particle&&w==='は'?'h':w==='です'?'c':role==='v'&&['安いです','高いです','新しいです'].includes(w)?'j':role;
 const reading=asParticle(role,w)?({は:'わ',へ:'え',を:'お'})[w]:n5KanaText(k);
 const candidates=particle&&parts[i].length===6?[]:readingIndex.get(lexiconKey([w,n5KanaText(k)]))||[];
 const entry=candidates.length===1?candidates[0]:null;
 const context=particle&&particleContexts[parts[i-1]?.[1]+w];
 const meaning=translation||(particle?context?.[0]||particleMeanings[w]:gloss[w])||entry?.[2];
 const rule=note||(particle?context?.[1]||particles[w]||caseReasons[w]:roleNotes[role]);
 const pos=particle?'Частица':role==='c'?'Связка':partNames.get(w)||(role==='v'||verbForms(w)?'Глагол':'');
 const sound=particle&&asParticle(role,w)?reading:entry?n5Support.words[lexiconKey(entry)]:null;
 const part={name,w,reading,meaning,rule,pos,sound,unit,entry};
 if(parts[i].length===6){
  const detail=detailFor(parts,i);
  Object.assign(part,detail,{name:detail.name||name,unit:detail.unit||unit});
  if(role==='p'&&nextRoleOrder[translation])part.order=nextRoleOrder[translation];
  if(!entry&&detail.base){
   const rows=visibleWords.filter(x=>x[0]===detail.base);
   if(rows.length===1)part.entry=rows[0]
  }
 }
 return part
}
function readerSheet(fill){
 const sheet=el(document.querySelector('main'),'dialog','','reader-sheet');
 sheet.dataset.n5Own='';sheet.setAttribute('aria-labelledby','reader-title');
 const close=act(sheet,'×',()=>sheet.close(),'reader-close');close.setAttribute('aria-label','Закрыть');
 const leave=()=>sheet.close();
 window.addEventListener('hashchange',leave);
 sheet.onclose=()=>{window.removeEventListener('hashchange',leave);sheet.remove()};
 sheet.onclick=e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}};
 fill(sheet);sheet.showModal()
}
const tokenParts=new WeakMap();
function showPart(part,context,source){
 readerSheet(sheet=>{
  const tokens=source?[...source.parentNode.querySelectorAll('.reader-token')].filter(x=>tokenParts.has(x)):[];
  let at=tokens.indexOf(source);
  const close=sheet.firstElementChild;
  function show(part,focus){
   sheet.replaceChildren(close);
   if(at>=0&&tokens.length>1){
    const steps=el(sheet,'div','','reader-steps');
    function step(delta){
     if(!tokens[at+delta])return;
     at+=delta;stopSound();show(tokenParts.get(tokens[at]),delta)
    }
    const back=act(steps,'‹',()=>step(-1)),count=el(steps,'span',(at+1)+' / '+tokens.length),next=act(steps,'›',()=>step(1));
    back.setAttribute('aria-label','Предыдущий фрагмент');next.setAttribute('aria-label','Следующий фрагмент');
    back.disabled=at===0;next.disabled=at===tokens.length-1;
    sheet.onkeydown=e=>{
     if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
    };
    if(focus)(focus===1&&!next.disabled||back.disabled?next:back).focus({preventScroll:true})
   }
  const {w,reading,meaning,name,pos,sound,rule,unit}=part;
  const title=el(sheet,'h2',w);title.lang='ja';title.id='reader-title';title.setAttribute('aria-live','polite');
  if(sound&&audioPayload(sound))title.insertAdjacentHTML('beforeend',studyPlay(sound,w));
  const line=el(sheet,'div','','reader-sound');
  if(w!==reading)el(line,'span',reading,'kana-reading').lang='ja';
  line.insertAdjacentHTML('beforeend',hepburnLine(reading)+transcriptionLine(reading));
  const selected=tokens[at];
  if(selected?.closest('#n5-grammar .jp-example,.micro-sample .jp-example')&&displayPrefs.furigana!==false&&
     !['manual','full'].includes(prefs.readingHelp)){
    const key=inlineReading(selected,part);
    if(key){
      const toggle=act(sheet,'',()=>{
        setPref('knownReadings',{...prefs.knownReadings,[key]:!!selected.dataset.yomi});
        refreshReadings();label()
      });
      function label(){toggle.textContent=selected.dataset.yomi?'Знаю чтение · скрыть':'Вернуть чтение над словом'}
      label()
    }
  }
  const labels=[...new Set([name==='h'||name==='v'||name==='j'?'':pos,readerRoles[name]].filter(Boolean))];
  if(labels.length)el(sheet,'b',labels.join(' · '),'role-name '+name);
  if(meaning)el(sheet,'h3',meaning,'gloss');
  if(part.base&&part.base!==w){
   const root=el(sheet,'div','Словарная форма · ','reader-root');
   el(root,'b',part.base).lang='ja'
  }
  if(rule)el(sheet,'p',rule);
  if(part.order)el(sheet,'p',part.order,'reader-order');
  if(context){
   const example=el(sheet,'div','','reader-context');
   if(at>=0&&tokens.length>1){
    const original=el(example,'div');original.lang='ja';
    for(const node of source.parentNode.childNodes){
     if(node===tokens[at])el(original,'mark',node.textContent);
     else original.append(node.textContent)
    }
   }
   el(example,'span',context,'meaning')
  }
  if(unit)jump(sheet,unitId(unit),'Урок '+unit+' · '+topicsById(unit)).onclick=()=>{
   sheet.close();
   if(lastPage===unitId(unit))$('n5-grammar')?.scrollIntoView({block:'start'})
  };
  if(!unit&&!part.entry)jump(sheet,'n5-guide','Поиск в справочнике').onclick=()=>{setPref('guide',w);sheet.close()};
  if(part.entry&&courseLexicon.includes(part.entry)){
   const id='word:'+courseLexicon.indexOf(part.entry);
   wordStar(el(sheet,'div','','reader-add'),id,wordUnit(part.entry),part.entry)
  }
  if(part.entry)act(sheet,'Открыть в словаре',()=>{
   sheet.close();setPref('query',part.entry[0]);setPref('theme','');
   if(lastPage==='n5-lexicon'){
    const search=$('n5-lex').querySelector('input');$('lex-theme').value='';search.value=part.entry[0];search.oninput();search.focus()
   }else location.hash='n5-lexicon'
  },'lookup')
   sheet.scrollTop=0
  }
  show(part)
 })
}
// Keep the exact sentence intact for copying, lookup and playback.
function inlineReading(span,part){
 const {w,reading}=part;
 if(!/[一-龯々]/.test(w)||!reading||!/^([ぁ-んァ-ヶー]+)$/.test(reading)||span.textContent!==w)return;
 const key=w+'|'+reading;
 const row=part.entry;
 const exact=row&&w===row[0]&&n5KanaText(row[1])===reading;
 const index=exact?courseLexicon.findIndex(r=>lexiconKey(r)===lexiconKey(row)):-1;
 const h=daily['word:'+index]?.h;
 const known=h?.length>=2&&h.slice(-2).every(([,ok,help])=>ok&&!help);
 const hide=prefs.readingHelp==='manual'||prefs.readingHelp!=='full'&&(prefs.knownReadings?.[key]??known);
 if(hide)delete span.dataset.yomi;
 else span.dataset.yomi=reading;
 return key
}
function refreshReadings(){
 for(const token of document.querySelectorAll('#n5-grammar .jp-example .reader-token,.micro-sample .reader-token')){
   const part=tokenParts.get(token);
   if(part)token.classList.toggle('has-reading',!!inlineReading(token,part))
 }
 for(const line of document.querySelectorAll('#n5-grammar .jp-example[data-reader]')){
   const complete=line.querySelector('.has-reading')&&[...line.childNodes].every(node=>
     !/[一-龯々]/.test(node.textContent)||node.classList?.contains('has-reading'));
   line.classList.toggle('inline-complete',!!complete)
 }
}
function makeInteractive(span,part,context){
 span.classList.add('reader-token');
 span.dataset.role=part.name;span.tabIndex=0;
 span.setAttribute('role','button');span.setAttribute('aria-haspopup','dialog');
 span.setAttribute('aria-label','Разобрать · '+span.textContent);
 tokenParts.set(span,part);
 span.onclick=()=>showPart(part,context,span);
 span.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();span.click()}}
}
// A word match alone cannot establish grammatical function. Require a unique
// spelling and a separate matching reading token. Never split inside kanji.
function wordSpans(text,kana,headword){
 const result=[],tokens=kana.split(/[ 、。！？]+/);
 // Some lesson examples deliberately use only kana. Align the linked
 // headword with a whole token, including when its dictionary form uses kanji.
 if(headword&&text===n5KanaText(kana)){
  const [w,k]=headword;
  const matches=[...text.matchAll(/[^ 、。！？]+/gu)].filter(m=>normalizeKana(m[0])===normalizeKana(k));
  if(matches.length===1){
   const m=matches[0];
   result.push([m.index,m.index+m[0].length,['',w,k,headword[2]]])
  }
 }
 for(const [w,k] of wordsIn(text,kana)){
  const start=text.indexOf(w),end=start+w.length;
  if(start<0||start!==text.lastIndexOf(w)||tokens.filter(t=>cleanReading(t)===cleanReading(k)).length!==1)continue;
  if(!/\p{Script=Han}/u.test(w)&&w.length<2)continue;
  if(/[一-龯]/.test(text[start-1]||'')&&/^[一-龯]/.test(w)||/[一-龯]$/.test(w)&&/[一-龯]/.test(text[end]||''))continue;
  if(result.some(([a,b])=>start<b&&a<end))continue;
  if(readingIndex.get(lexiconKey([w,k]))?.length===1)result.push([start,end,['',w,k]])
 }
 for(const w of ['は','へ','を']){
  if(!kana.includes('['+w+']')||text.indexOf(w)<0||text.indexOf(w)!==text.lastIndexOf(w))continue;
  const i=text.indexOf(w);
  if(!result.some(([a,b])=>i>=a&&i<b))result.push([i,i+1,['p',w,w,w==='を'?'частица を':null,w==='を'?particles.を:null]])
 }
 return result.sort((a,b)=>a[0]-b[0])
}
function annotateLine(line,kana,context,unit,explicit,headword){
 if(!line||line.closest('#n5-exam')||line.dataset.reader)return;
 const text=line.textContent,rich=!explicit&&richContexts.get(parseKey(text)),record=rich||analyses.get(parseKey(text));
 const source=explicit||record?.parts;
 const full=source&&(rich?text.replace(/[\s。、？！]/g,''):parseKey(text))===syntaxText(source)&&(!kana||cleanReading(kana)===cleanReading(syntaxKana(source)));
 const parts=full?source:[],ranges=[];
 if(full){
  let start=0;
  for(const [,w] of parts){
   while((rich?/[\s。、？！]/:/\s/).test(text[start]||''))start++;
   const first=start;
   for(const c of w){
    if(rich)while(/\s/.test(text[start]||''))start++;
    if(text[start++]!==c)return
   }
   ranges.push([first,start])
  }
 }else if(kana){
  for(const [a,b,part] of wordSpans(text,kana,headword)){parts.push(part);ranges.push([a,b])}
 }
 if(!parts.length)return;
 const content=document.createDocumentFragment();let offset=0;
 for(const [i,[start,end]] of ranges.entries()){
  const part=readerPart(parts,i,unit||record?.unit);
  content.append(text.slice(offset,start));
  if(part.name||part.entry||part.meaning){
   const token=el(content,'span',text.slice(start,end));
   makeInteractive(token,part,context)
  }else content.append(text.slice(start,end));
  offset=end
 }
 content.append(text.slice(offset));line.replaceChildren(content);
 line.dataset.reader=full?'analysis':'vocabulary';line.dataset.n5Own=''
}
function annotateLesson(unit){
 const cards=n5Content.grammar[unit]||[];
 document.querySelectorAll('#n5-grammar .n5-grammar-card').forEach((card,i)=>{
  if(unit<5)return;
  card.querySelectorAll('.jp-example').forEach((line,j)=>{
   const [,kana,context]=cards[i].examples[j];annotateLine(line,kana,context,unit)
  });
  const first=card.querySelector('.jp-example[data-reader]');
  if(first){
   const h=card.querySelector('h3');
   el(h,'small','Нажми на выделенную часть','reader-tip')
  }
 });
 refreshReadings();
 document.querySelectorAll('#n5-words .n5-word').forEach((cell,i)=>{
  const row=n5Topics[unit-1].words[i],[w]=row;
  const [kana,context]=n5Content.wordExamples[unit][w];
  annotateLine(cell.querySelector('.spoken-example>p'),kana,context,unit,null,row);
  const related=courseLexicon.find(x=>lexiconKey(x)===lexiconKey(row));
  if(related){
   const entry=aliasRows.get(related)[0],id='word:'+courseLexicon.indexOf(entry);
   const actions=el(cell.querySelector('.word-fold'),'div','','word-actions');
   wordStar(actions,id,unit,entry);
   act(actions,'В словарь',()=>{
    setPref('query',entry[0]);setPref('theme','');location.hash='n5-lexicon'
   })
  }
 })
}
