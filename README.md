# Kyrgyz EduBook Studio

**Кыргызстан мектептери үчүн окуу китептери жана окуу-методикалык комплекстер.**

An offline-first authoring toolkit for school textbooks in Kyrgyzstan. Prepare a student book, workbook and teacher’s guide from the same chapters. Add illustrations, original song lyrics, recordings and printable QR codes. The editor interface is in Russian. Publication headings are available in Kyrgyz, Russian and English.

[Скачать проект ZIP](https://github.com/sardarbekzhakenov/english-song-3d-studio/archive/refs/heads/main.zip) · [Студия песен](SONGS.md) · [Руководство по УМК](umk/README.md)

## Готовые проекты для занятий

[Открыть комплект «По тропам Кыргызстана»](examples/README.md) · [Учебник](examples/edubook.json) · [УМК](examples/course.json) · [Текст с таймингом](examples/lake.lrc) · [QR для печати](examples/lake.svg)

## Начало работы

Распакуйте **всю папку**. Откройте **index.html** в современном браузере. Установки приложений, учётной записи и API-ключа не требуется. Ссылки на внешние материалы требуют интернета.

Для записи с микрофона и стабильного локального адреса удобно запустить из этой папки:

~~~sh
python -m http.server 8000 --bind 127.0.0.1
~~~

Откройте [localhost:8000](http://localhost:8000/). При запросе разрешите доступ к микрофону. Формат записи зависит от браузера. Если запись недоступна, загрузите готовую дорожку.

## От главы до учебника

1. Изучите пример «По тропам Кыргызстана» для 5-го класса. В нём есть оригинальный текст песни про озеро, диалог, задания и ключи. В первой главе звучит [Lake and sky](media/lake.mp3) — 16 секунд инструментального сопровождения, созданного с помощью ИИ, без вокала. Запись встроена в пример, а его QR-код ведёт на MP3 в этом репозитории. При замене записи обновите и ссылку. Сохраните нужную работу перед созданием новой книги.
2. В «Обложка и авторы» задайте название, предмет, класс, школу и язык издания. Смена языка меняет служебные заголовки. Текст глав и переводы вводит автор.
3. Добавляйте главы, копируйте повторяющуюся структуру и меняйте порядок стрелками. Во вкладке «Текст» заполните теорию, упражнения, домашнюю работу и добавьте PNG, JPEG или WebP.
4. В «Медиа» выберите песню, диалог или аудио. Запишите голос или загрузите файл, вставьте слова песни или расшифровку. На главу предусмотрено одно изображение и одна дорожка, каждое вложение до 20 МиБ.
5. Во вкладке «УМК» укажите часы, ход урока, критерии и ответы. **Ключи храните в поле «Ответы учителя».** Содержание остальных общих полей доступно ученикам.
6. Выберите вид издания над страницами и экспортируйте в HTML или выберите печать с сохранением в PDF. Проверьте разрывы страниц в предварительном просмотре.

| Вид | Для кого | Состав |
| --- | --- | --- |
| Учебник | Ученики | Текст, иллюстрации, медиа, упражнения, домашняя работа |
| Рабочая тетрадь | Ученики | Задания, медиа, место для имени и ответов |
| Книга учителя | Педагоги | Главы и методические поля, включая ключи |

## Песни, звук и QR

Электронное издание HTML содержит встроенные записи и изображения. Для печати разместите разрешённую к распространению запись или страницу урока по постоянному публичному HTTPS-адресу. Вставьте его в «Медиа» и скачайте QR в SVG или напечатайте вместе с главой. Проверьте код на другом телефоне без входа в аккаунт. Генератор работает локально и кодирует только ссылку. Публикацией и доступом к материалу управляет автор. Лимит адреса после кодирования — 700 символов. Для печати предпочтительны короткие адреса.

Для репетиции скачайте аудио и текст из главы. Откройте **songs.html**, загрузите запись и TXT через «Импорт LRC», расставьте метки и сохраните LRC. Студия поддерживает повтор фраз, перевод после вертикальной черты и анимированный пейзаж.

## Передача в конструктор УМК

«↓ Для УМК» выгружает **course.json**. Откройте **umk/index.html**, нажмите «Открыть JSON» и выберите файл. Глава становится уроком, текст песни входит в теорию, ссылка попадает в материалы. Изображения и аудиофайлы остаются в книге. Конструктор формирует календарно-тематический план, планы уроков и отдельные рабочие листы. Изменения в нём не меняют исходный учебник.

## Хранение и ограничения

- «Сохранить книгу» создаёт **edubook.json** с полным содержимым, включая ответы и вложения. Храните резервные копии отдельно от материалов для учеников.
- В IndexedDB сохраняется один последний черновик для текущего адреса, если браузер разрешает хранение. При смене адреса, очистке данных или работе в приватном окне черновик может быть недоступен. Для больших книг лучше создавать отдельные тома.
- Сервис не загружает материалы в облако. Не публикуйте записи учеников без необходимых разрешений. Укажите авторство и условия использования в поле источников.
- Пример иллюстрирует работу редактора. Автор и педагог проверяют содержание, язык и соответствие актуальной программе школы. Автоматической проверки госстандартов, генерации вокала, экспорта в DOCX и EPUB нет.

## Development and checks

Static HTML, CSS and JavaScript. No build step. The repository keeps its original URL so older links remain valid. The root app is Kyrgyz EduBook Studio.

| Files | Purpose |
| --- | --- |
| index.html, book.js, book.css | Editor, recording, IndexedDB draft, print and HTML export |
| model.js | Project schema, sample book, QR, labels and course conversion |
| songs.html, studio.js | Timed lyrics and perspective scene |
| umk/ | Lesson planning and printable teaching materials |
| vendor/ | Offline QR encoder and third-party notices |

Run the following from the repository root with Node.js 18+.

~~~sh
node tests/book.cjs
node tests/check.cjs
node examples/build.cjs --check
~~~

Optional QR round-trip test on Linux with Node.js, Python 3 and libzbar.so.0 — run `python tests/qr.py`.

Browser checks use Python 3.10+, Playwright and Chromium. Install with `python -m pip install playwright` and `python -m playwright install chromium`, then run `python tests/smoke.py`. Use a test profile. Verify microphone access, PDF layout and printed codes on the actual classroom devices before distribution.

Contributions are welcome, especially Kyrgyz terminology reviews, accessibility fixes and classroom feedback. Include steps to reproduce issues. Use fictional data in examples.

[MIT license](LICENSE) · [Third-party notices](vendor/LICENSE.txt)
