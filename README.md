# English Song 3D Studio

Two offline classroom tools for Russian-speaking teachers. Rehearse English lines against a local recording, then build a teaching pack with lesson plans and printable worksheets. The tools run independently. No sign-in, build step, analytics or API key is required.

## Start in a minute

1. Download the [source ZIP](https://github.com/sardarbekzhakenov/english-song-3d-studio/archive/refs/heads/main.zip) and extract the whole folder.
2. Open **index.html** in a recent desktop browser for the rehearsal studio or **umk/index.html** for the curriculum editor. Each page links to the other.
3. For a stable local storage origin, optionally run `python -m http.server 8000 --bind 127.0.0.1` in the extracted folder and visit http://127.0.0.1:8000/.

## Репетиция песни

Откройте index.html и нажмите «Старт». В демонстрации пять оригинальных строк без звуковой дорожки. Пейзаж строится в браузере из трёхмерной сетки с перспективной проекцией. Выберите цвет сцены, режим с переводом или упражнение с пропущенным словом.

- Откройте свою запись. Форматы зависят от браузера. Для первого опыта подойдёт WAV или MP3.
- Замените пример в редакторе. Каждая фраза занимает одну строку. Перевод после вертикальной черты необязателен. Нажмите «Применить».
- Без меток фразы занимают одинаковую долю записи. Для точной разметки поставьте курсор на первую строку и нажимайте «Метка на курсоре» в начале каждой фразы во время воспроизведения. Примените изменения после последней строки.
- Нажмите фразу для перехода. «↻ Строка» включает повтор. Для медленной практики выберите 0.75×.
- Скачайте LRC до закрытия страницы. Он содержит текст и метки. Аудио храните отдельно. Для продолжения сначала откройте запись, затем импортируйте LRC.

### Пример LRC в UTF-8

    [00:00.00]The sky is blue | Небо голубое
    [00:03.50]A kite flies high | Воздушный змей летит высоко

Поддерживается одна метка на строку в возрастающем порядке. Синхронизация идёт по фразам. Видеоэкспорт, автоматическая расшифровка и перевод не предусмотрены.

## Конструктор школьного УМК

Откройте [инструкцию](umk/README.md). В комплекте редактируемый пример на два урока английского языка в 5-м классе. Можно начать пустой курс по другому предмету.

## Development

- **studio.js** handles the audio clock, line timing, LRC and the canvas renderer.
- **umk/umk.js** handles course data, validation, print layout and backup files.
- **style.css** provides shared responsive styles.
- Run `node tests/check.cjs` for data and interaction checks with browser stubs.
- For browser checks, install Python 3.10+, run `python -m pip install playwright`, `python -m playwright install chromium`, then `python tests/smoke.py`. The suite uses a synthetic silent WAV and a temporary browser profile.

Contributions are welcome. Include a reproducible example, the browser version and expected behavior. Use original test data. Do not attach student records or third-party recordings. Priorities include keyboard accessibility, Kyrgyz localization and feedback from classroom trials.

MIT license. Imported recordings and teaching materials retain their own rights.
