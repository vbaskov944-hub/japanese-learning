// Run from the repository root after building Pages. Count authored material, not permutations.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=name=>fs.readFileSync('src/n5-'+name+'.js','utf8');
const data=name=>JSON.parse(fs.readFileSync('src/n5-'+name+'.json','utf8'));
const ixLife=data('life').concat(data('additional-life')),ixLines=data('interactive-lines'),audio=data('interactive-audio');
const header=src('interactive').split('const paths=')[0];
const topics=fs.readFileSync('src/kana-start.template.html','utf8').split('const n5Topics=')[1];
const lessons=vm.runInNewContext(topics.slice(0,topics.indexOf('\n];')+2));
const phrases=fs.readFileSync('src/n5-practice-lines.txt','utf8').trim().split('\n');
const {nxNames,nxHome,nxFilmSet,nxPlaces,nxObjects,beats,pairs,ideos,nxVBank,chunks,alternative}=
 vm.runInNewContext([header,...['motion','sounds','transform','rooms','situations'].map(src),
 '({nxNames,nxHome,nxFilmSet,nxPlaces,nxObjects,beats,pairs,ideos,nxVBank,chunks,alternative:alternateShift(ixLife.find(a=>a.id==="job-4"))})'].join('\n'),{ixLines,ixLife});
assert.equal(lessons.length,24);
const steps=ixLife.flatMap(a=>a.steps),turns=steps.filter(s=>s.answers);
const lines=Object.values(ixLines),added=lines.filter(x=>audio[x[2]]).length;
const frames=nxFilmSet.flatMap(x=>x[1]).length,forms=nxVBank.flatMap(w=>w.rows).length;
const assembly=turns.filter(s=>chunks.some(c=>c.replaceAll('|','')+'。'===s.answers[s.correct].ja)).length;
const rows=[
 ['Разбор, воспроизведение по памяти и повтор за диктором',phrases.length,'общие фразы, без тройного счёта'],
 ['Живая грамматика',frames,nxFilmSet.length+' групп сцен'],
 ['Сравнение знаков',pairs.length,'группы'],
 ['Предметы',Object.keys(nxObjects).length,'различные предметы'],
 ['Кандзи',ideos.length,'наглядные разборы'],
 ['Ритм',beats.length,'примеры с разметкой мор'],
 ['Трансформер',forms,nxVBank.length+' исходных слов'],
 ['Японский в жизни',steps.length,'основные шаги']
];
const count=rows.reduce((n,x)=>n+x[1],0);
const write=(file,text)=>fs.writeFileSync(file,text.trim()+'\n');
write('N5_INTERACTIVE_COVERAGE.md',`# Покрытие N5

Сводку создаёт node tools/interactive_report.cjs. Уровень N5 содержит ${nxNames.length-2} механик, ${ixLife.length} ситуаций, ${Object.keys(nxPlaces).length} интерактивных локаций и ${lessons.length} урока с переходами. Единица подсчёта — один учебный пример или шаг в указанной группе. Форматы ответа, перестановки и повторные попытки отдельно не считаются. Одна и та же лексика может появляться в разных группах.

| Раздел | Единиц | Что посчитано |
|---|---:|---|
${rows.map(r=>'| '+r.join(' | ')+' |').join('\n')}
| Всего | ${count} | учебных единиц для практики |

В основных сценариях ${steps.length} исходных реплик и ${turns.length*3} вариантов японских ответов, включая отвлекающие. В ${turns.length} шагах доступен набор по-японски, в ${assembly} также сборка из частей. Альтернативный график (${alternative.steps.length} шагов с общим окончанием) и уточнение про коробку отдельно в итог не включены.

В дополнительном реестре ${lines.length} текстов с чтением, переводом и ключом аудио. ${added} используют ${Object.keys(audio).length} новых записей, ${lines.length-added} ссылаются на прежние. Ещё ${phrases.length} фраз, разборы и звуки знаков используют ресурсы курса напрямую. Показатель описывает привязки и техническое воспроизведение. Естественность речи требует прослушивания.

| Урок и тема | Интерактивы | Ситуации урока |
|---|---|---|
${lessons.map(({title},i)=>'| '+(i+1)+'. '+title+' | '+nxHome[i+1].map(k=>nxNames[k]||'Японский в жизни').join(', ')+' | '+(ixLife.filter(a=>a.unit===i+1).map(a=>a.title).join(', ')||'—')+' |').join('\n')}

Ситуации необязательны. Пункт «Японский в жизни» открывает общий список, ближайшие к теме урока задания стоят выше. Режимы разговора ограничены подготовленными ветвями. Порядок черт и мнемоника не заменяют историческую справку.`);
write('REAL_LIFE_SCENARIOS.md',`# Японский в жизни

[Открыть практику](https://vbaskov944-hub.github.io/japanese-learning/#n5-life). Сначала прочитайте цель и прослушайте реплику. Перевод включается отдельно. При ошибке можно исправить ответ, а после завершения — вернуться к трудному шагу. Набор сверяется с известными вариантами, поэтому неподдержанный ответ можно уточнить через выбор. Данные кандидатов вымышлены.

| Тема | Урок | Ситуация | Задача | Шагов |
|---|---:|---|---|---:|
${ixLife.map(a=>'| '+[a.group,a.unit,a.title,a.goal,a.steps.length].join(' | ')+' |').join('\n')}

В собеседовании с Анной можно изменить график. Вопрос о воскресенье появляется после отказа от субботы в альтернативном варианте. На складе можно переспросить, о какой коробке речь. Варианты ответов перемешиваются. Все числа, места и условия внутри одной задачи согласованы с её репликами и не генерируются произвольно.`);
console.log({count,frames,forms,assembly,added,lines:lines.length});
