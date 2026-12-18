# Japanese Learning · JLPT N5

[Open the app](https://vbaskov944-hub.github.io/japanese-learning/)

A Russian-language, offline-first web app for beginners learning Japanese. A learner can start with the five vowels, practise handwriting, hear words in context and work towards a timed JLPT N5 mock exam. There is no account, analytics service or paid speech API.

| Daily plan | Grammar lesson | Dictionary |
|:---:|:---:|:---:|
| ![Daily plan with session length controls](docs/screenshots/home.png) | ![Particles and sentence patterns in lesson five](docs/screenshots/n5-topic-5.png) | ![An alarm clock in a spoken example](docs/screenshots/n5-lexicon.png) |

## Learning experience

- Choose a 5, 15, 30 or 60 minute session. The review queue prioritises overdue cards and recent mistakes.
- Study 24 lessons and 52 grammar and pronunciation blocks. Practise writing with stroke guides and test recall with 390 grammar exercises.
- Search 791 dictionary cards by Japanese spelling, kana, romanisation or Russian meaning. Each card includes a translated, spoken example.
- Listen at normal or reduced speed, transcribe a reply and practise both roles in everyday conversations. Three situations also offer a six-line conversation. Each of the 24 lessons has an extra listening question for spaced review.
- Take one of three 67-question practice papers or a 32-question short test. Scores are estimates. The listening tracks are shorter than the official test.

## Engineering

| Layer | Implementation |
|---|---|
| Client | Vanilla JavaScript, semantic HTML, responsive CSS, SVG stroke models and Pointer Events |
| Learning state | Local storage, versioned JSON backups, dated review intervals and separate first-attempt and correction records |
| Audio | Native Japanese recordings and local Kokoro synthesis. HTML media playback with a Japanese Web Speech fallback. |
| Offline delivery | Web app manifest, scope-specific Cache Storage and a service worker with a content-derived cache version |
| Build and release | Python standard library, GitHub Actions and GitHub Pages |
| Verification | Playwright browser tests, content assertions and FFmpeg audio checks |

The initial HTML is about 1.7 MB. Five vowels are available immediately. The site fetches speech packs on demand while the service worker saves the full course in the background (about 52 MB before compression). The worker caches the application shell on installation and cleans up older versions only after the new cache is ready.

## Run locally

Use Python 3.11 or later. No package install is needed to build the app.

```sh
python3 tools/check_content.py
python3 tools/pages.py
python3 -m http.server 8000 --directory _site
```

Open [localhost:8000](http://localhost:8000/) and wait for offline readiness before disconnecting. For a portable file, run `python3 tools/build.py` and open `kana-start.html`. Run `python3 tools/build.py --check` to verify the generated files.

## Quick start

Open the [course](https://vbaskov944-hub.github.io/japanese-learning/start.html) in Chrome, Edge or Safari. Choose **Сегодня → Начать с нуля — N5**, listen to the five vowels and complete the first set of questions. Use **Повторить ошибки** to correct missed answers. The next day, return to **Сегодня** for scheduled reviews. Wait for **Курс сохранён для занятий без сети** before disconnecting. If a link opens inside a messenger, choose **Open in browser** from its menu.

## Install and move progress

Open the deployed site over HTTPS. On Windows, choose **Install app** in Edge or Chrome. On Android, choose **Install app** or **Add to Home screen** in Chrome. On iPhone or iPad, use Safari → Share → Add to Home Screen, then open the installed app while online once.

The browser isolates local HTML files from HTTPS sites. In the previous app, select **Сегодня → Прогресс и копия → Скачать копию JSON**. On the new device or in the installed app, select **Перенести прогресс из HTML**, choose the JSON, review its date and confirm. Back up the destination first. Import replaces its course records. No progress is uploaded.

## Tests and deployment

Run `python3 tools/audio_registry.py` to validate the MP3 hashes and playback keys. See the [audio audit](AUDIO_AUDIT.md) for signal tests and the limits of automated pronunciation checks.

With Playwright for Node.js and Chromium available, run `node tests/pages.cjs` after building the Pages artifact. This tests the repository subpath, manifest icons, offline reload, audio, lesson persistence and import. Set `CHROMIUM` to a system browser path if needed. The course suites are `n5_daily.cjs`, `n5_study.cjs`, `n5_mock.cjs` and `n5_regression.cjs` under `tests/`. They use the portable build.

In **Settings → Pages**, choose **GitHub Actions**. The [deployment workflow](.github/workflows/pages.yml) publishes the application, content-addressed speech packs and the standalone audio comparison page in `_site/` on pushes to `main` or manual dispatch. Relative assets and scope support a project site under `/japanese-learning/`.

## Credits and scope

This independent study tool has no affiliation with the JLPT organisers. See [asset provenance and licensing](docs/N5_SOURCES.md) for KanjiVG attribution, speech generation and reference materials. The public history retains the development sequence and source edits with anonymised authors. Generated HTML, the legacy recording bank and private development instructions were excluded. Historical reports describe their original builds.
