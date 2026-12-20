"""Run with python tests/test_offline.py (Playwright for Python and system Chromium)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from tempfile import TemporaryDirectory
import os
import shutil

from playwright.sync_api import sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass


def test_offline():
    root = Path(__file__).resolve().parents[1]
    with TemporaryDirectory() as site, sync_playwright() as pw:
        for name in ('kana-start.html', 'kana-icon.png', 'kana.webmanifest', 'kana-sw.js'):
            shutil.copyfile(root / name, Path(site) / name)
        handler = partial(QuietHandler, directory=site)
        with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
            Thread(target=server.serve_forever, daemon=True).start()
            url = f'http://127.0.0.1:{server.server_port}/kana-start.html'
            browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or shutil.which('chromium'))
            context = browser.new_context(**pw.devices['iPhone 13'])
            page = context.new_page()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            try:
                page.goto(url)
                page.wait_for_function('!!navigator.serviceWorker.controller')
                assert page.get_by_text('Курс сохранён для занятий без сети.').is_visible()
                page.goto(url + '#n5-topic-5')
                assert page.evaluate("transcribeKana(n5ExampleReadings[4])").startswith('ватаси ва гакусэй дэс')
                assert page.evaluate("transcribeKana('がっこう きょう こーひー きって')") == 'гакко: кё: ко:хи: киттэ'
                transcription = page.get_by_role('checkbox', name='Русская транскрипция')
                reading_controls = page.locator('#catalog .reading-toggle')
                reading_controls.click()
                transcription.uncheck()
                page.reload()
                reading_controls.click()
                assert not transcription.is_checked()
                assert page.locator('#n5-grammar details[open] .n5-grammar-example .n5-transcription').first.is_hidden()
                transcription.check()
                assert page.locator('#n5-grammar details[open] .n5-grammar-example .n5-transcription').first.is_visible()
                assert page.locator('#practice .n5-transcription').count() == 0
                grammar = page.locator('#n5-grammar')
                assert grammar.locator('details').count() == 5
                topic = grammar.locator('details').first
                assert topic.get_by_text('Разбор по частям', exact=True).is_visible()
                assert topic.get_by_role('button', name='Прослушать пример').count() == 2
                quiz = topic.locator('[data-grammar-quiz]')
                for piece in ('わたし', 'は', 'がくせい', 'です'):
                    quiz.get_by_role('button', name=piece, exact=True).click()
                quiz.get_by_role('button', name='Проверить порядок').click()
                assert quiz.get_by_role('status').inner_text().startswith('Верно.')
                page.goto(url + '#n5-topic-6')
                page.locator('#practice button').first.wait_for()
                words = page.locator('#n5-words .n5-word')
                assert words.count() == 8
                camera = words.filter(has_text='カメラ')
                camera.locator('summary').click()
                assert camera.get_by_text('Это фотоаппарат.', exact=True).is_visible()
                assert camera.get_by_role('button', name='Прослушать пример').is_visible()
                camera.locator('summary').click()
                writing = page.locator('#unit-writing')
                writing.locator('select').select_option(label='カメラ · фотоаппарат · катакана')
                assert writing.get_by_role('button', name='Прослушать слово').get_attribute('data-sound') == 'かめら'
                assert writing.get_by_role('button', name='Прослушать знак', exact=True).get_attribute('data-sound') == 'か'
                assert 'Черт в знаке カ' in writing.locator('.n5-writing-info').inner_text()
                writing.get_by_role('button', name='Писать по памяти').click()
                assert writing.locator('.n5-writing-info').inner_text() == ''
                writing.get_by_role('button', name='Показать образец').click()
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                page.locator('#practice .menu button').first.click()
                page.locator('#unit-writing select').select_option(index=2)
                page.locator('a[href="#katakana"]').click()
                page.get_by_role('link', name='‹ К уроку').click()
                page.wait_for_url(url + '#n5-topic-6')
                assert page.locator('#practice .menu button').first.is_disabled()
                assert page.locator('#unit-writing select').evaluate('(el) => el.selectedIndex') == 2
                page.get_by_role('link', name='‹ Все темы N5').first.click()
                page.wait_for_url(url + '#N5')
                page.wait_for_function("document.activeElement.hash === '#n5-topic-6'")
                page.goto(url + '#n5-lexicon')
                page.locator('#lex-theme').select_option('Покупки и еда')
                page.locator('#n5-lex input').fill('сдача')
                assert page.locator('#n5-lex tbody tr').count() == 1
                assert 'お釣り' in page.locator('#n5-lex tbody').inner_text()
                context.set_offline(True)
                server.shutdown()
                page.close()
                page = context.new_page()
                page.on('pageerror', lambda error: errors.append(str(error)))
                page.goto(url + '#n5-topic-6')
                page.locator('#unit-writing select').wait_for()
                assert page.evaluate("n5Topics.every((t,i)=>lessonQuestions(i+1).every(q=>clips[q[4]]||clips[q[5]]))")
                assert page.evaluate("n5Topics.every(t=>[...t.words,...(t.readings||[])].every(w=>clips[w[1]]))")
                assert page.evaluate('n5Topics.every((t,i)=>writingTasks(i+1).every(w=>writingExample(i+1,w.text)))')
                assert page.evaluate("n5Topics.every((t,i)=>lessonQuestions(i+1).every(([q,options,a])=>options[a] && new Set(options).size===options.length))")
                for key in ('かめら', 'example-6'):
                    page.locator(f'button[data-sound="{key}"]:visible').first.click()
                    page.wait_for_function('playing && playing.audio.currentTime > 0')
                    assert page.evaluate('playing.audio.playbackRate') == 0.8
                    page.evaluate('stopSound()')
                page.locator('#catalog [data-speed]').select_option('1')
                page.locator('button[data-sound="example-6"]:visible').click()
                page.wait_for_function('playing && playing.audio.currentTime > 0')
                assert page.evaluate('playing.audio.playbackRate') == 1
                page.evaluate('stopSound()')
                page.goto(url + '#n5-topic-24')
                listening = page.locator('#n5-grammar details').nth(1)
                listening.locator('summary').click()
                task = listening.locator('[data-grammar-quiz]')
                assert task.locator('.n5-transcription').count() == 0
                task.get_by_role('button', name='Прослушать задание').click()
                page.wait_for_function("playing?.reading==='n5-listen-24' && playing.audio.currentTime>0")
                task.get_by_role('button', name='Чай', exact=True).click()
                assert task.get_by_role('status').inner_text().startswith('Попробуй ещё раз.')
                assert task.locator('.n5-transcription').count() == 0
                task.get_by_role('button', name='Молоко', exact=True).click()
                assert task.get_by_role('status').inner_text().startswith('Верно.')
                assert task.locator('.n5-transcription').is_visible()
                page.goto(url + '#n5-topic-23')
                player = page.locator('#n5-player')
                page.locator('button[data-sound="example-23"]').click()
                page.wait_for_function('playing?.audio.currentTime > 0')
                player.get_by_role('button', name='Пауза').click()
                page.wait_for_function('playing?.audio.paused')
                slider = player.get_by_role('slider')
                assert slider.is_visible()
                slider.evaluate("(el) => { el.value = '2'; el.dispatchEvent(new Event('input')) }")
                page.wait_for_function('Math.abs(playing.audio.currentTime - 2) < 0.1')
                assert player.locator('output').inner_text().startswith('0:02 /')
                player.get_by_role('button', name='Продолжить').click()
                page.wait_for_function('!playing.audio.paused && playing.audio.currentTime > 2')
                player.get_by_role('button', name='С начала').click()
                page.wait_for_function('!playing.audio.paused && playing.audio.currentTime < 1')
                page.evaluate('window.previousAudio = playing.audio')
                page.locator('button[data-sound="ちず"]').first.click()
                page.wait_for_function("previousAudio.paused && playing?.reading === 'ちず'")
                player.get_by_role('button', name='Стоп').click()
                assert player.is_hidden()
                assert page.evaluate('playing === null')
                page.locator('button[data-sound="example-23"]').click()
                page.wait_for_function('playing?.audio.currentTime > 0')
                page.goto(url + '#n5-final')
                assert player.is_hidden()
                assert page.evaluate('playing === null')
                page.get_by_text('Начать без таймера').click()
                page.locator('#n5-exam .menu button').first.click()
                page.wait_for_function('courseState.exam?.answers.length === 1')
                page.reload()
                assert page.evaluate('courseState.exam.answers.length') == 1
                assert not errors, errors
            finally:
                context.close()
                browser.close()


if __name__ == '__main__':
    test_offline()
    print('PASS lesson return and state, contextual writing examples, dictionary filters, offline audio and exam resume')
