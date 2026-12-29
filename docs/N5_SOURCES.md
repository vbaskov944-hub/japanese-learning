# Public build · asset provenance

The original N5 study texts, translations, practice questions and mock exam scripts are supplied project materials. Publication was requested by the person supplying the project. Original authorship and ownership have not been independently established. No official JLPT paper, commercial textbook, JMdict or KANJIDIC2 database is bundled. The references in the course documentation were used for comparison.

**Stroke paths.** © Ulrich Apel and KanjiVG contributors. [KanjiVG](https://kanjivg.tagaini.net/) paths were extracted and adapted for interactive tracing. These adapted paths remain available under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). [Source and terms](https://github.com/KanjiVG/kanjivg/blob/master/COPYING).

**Speech.** The public artifact uses offline synthesis, including the 325 legacy playback slots. 272 were rendered locally for this release and 53 reuse project-generated audio. The earlier third-party recording bank is omitted throughout public history because individual provenance was incomplete. [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) is distributed under Apache 2.0. The ONNX model and voice weights are not shipped. The voices used are jf_alpha and jm_kumo. Generated pronunciation has not been independently reviewed by a native speaker.

## Новая цельная озвучка N5

Для записей с префиксом `n5-` использован японский голос `jf_alpha` модели Kokoro v1.0 под Apache 2.0. Синтез выполняется при подготовке сборки на локальном ONNX Runtime. В браузере используются готовые встроенные MP3, включая учебный режим с отдельными смысловыми блоками. Идентификаторы прежних записей сохранены. Субъективное качество интонации и высотного акцента требует прослушивания. [Карточка модели и лицензия](https://huggingface.co/hexgrad/Kokoro-82M) · [Модели ONNX и голос](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX) · [Сведения о голосах](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md)

Редакторские тексты и деление на смысловые части хранятся в `src/n5-audio-text.json`. Для пересинтеза используется `tools/synthesize_n5.py`. Сборка приложения работает с уже подготовленным банком и обходится без модели и внешних сетевых запросов.


## Дополнительный автономный банк

Для словаря и прочих материалов N5 переиспользуются подходящие прежние клипы. Недостающие записи подготовлены локально тем же японским голосом `jf_alpha` по проверенным словарным чтениям, редакторской кане и контекстному чтению остальных фрагментов. Сборка проверяет соответствие текста файлу по контрольной сумме. Если воспроизведение записи завершается ошибкой, плеер переключается на доступный японский голос Web Speech API. Встроенные записи можно слушать без системного голоса.

Для повторной подготовки исходников укажите локальное окружение Misaki и ONNX Runtime. `python tools/prepare_n5_support.py` строит индекс чтений и озвучки по учебным данным и проекции японских фрагментов старых маршрутов. `python tools/synthesize_n5.py /путь/к/модели --support` добавляет нужные файлы и переиспользует готовые записи. Модель и словари фонетического анализа в веб-архив не входят.

## Новые записи пробного экзамена

72 авторских сценария из `src/n5-listening.txt` озвучены локально с помощью Kokoro v1.0, голосами jf_alpha и [jm_kumo](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/voices/jm_kumo.pt). Второй голос хранится в каталоге модели как kumo.bin, массив float32 из файла jm_kumo.pt. Команды подготовки — `python tools/mock_audio.py`, затем `python tools/synthesize_n5.py ПУТЬ_К_МОДЕЛИ --mock`. Сборка использует готовые MP3. В манифесте синтеза заданы отдельные чтения для дат, времени и многозначных слов. В разборе показана исходная японская запись.

### N5 speech revision
Archived comparisons and earlier revisions used Open JTalk via pyopenjtalk-plus with the HTS Voice [Mei](https://www.mmdagent.jp/) by the MMDAgent Project Team, © 2009–2013 Nagoya Institute of Technology, Department of Computer Science, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The output was trimmed, levelled, retimed in some cases, and encoded as MP3. The voice model and third-party reference recordings are not distributed. The original synthesis counts above describe the initial release.

**Interactive comparisons.** The extra stroke-only data in src/n5-interactive-strokes.json is adapted from [KanjiVG r20260714](https://github.com/KanjiVG/kanjivg/releases/tag/r20260714), © Ulrich Apel and contributors, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). SVG path geometry and stroke order were retained. Layout, numbering and colour are applied by the app. Illustrations are memory aids.
