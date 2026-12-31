# Kyrgyz EduBook Studio

**Кыргызстан мектептери үчүн окуу китептери жана окуу-методикалык комплекстер.**

[Открыть редактор](https://sardarbekzhakenov.github.io/Kyrgyz-EduBook-Studio/) · [Студия песен](https://sardarbekzhakenov.github.io/Kyrgyz-EduBook-Studio/songs.html) · [Конструктор УМК](https://sardarbekzhakenov.github.io/Kyrgyz-EduBook-Studio/umk/) · [Скачать ZIP](https://github.com/sardarbekzhakenov/Kyrgyz-EduBook-Studio/archive/refs/heads/main.zip)

Create illustrated textbooks, workbooks and teacher guides for schools in Kyrgyzstan. The editor runs in the browser and works offline after download. The interface is in Russian, with publication headings in Kyrgyz, Russian and English.

![Редактор и обложка учебника «По тропам Кыргызстана»](docs/screenshots/book.jpg)

## Steps to English 5 · Английский язык для 5-го класса

[Открыть комплект для апробации](umk-5-class/README.md) · **17 разделов · 170 уроков · 34 недели · целевой уровень A2**

В курсе 510 словарных единиц с переводами на русский и кыргызский языки. В каждом разделе десять уроков. Перед использованием учителю стоит проверить переводы, распределение часов и соответствие программе школы.

| Задача | Материалы |
| --- | --- |
| Подготовить занятие | [Учебник](umk-5-class/pdf/textbook.pdf) · [Рабочая тетрадь](umk-5-class/pdf/workbook.pdf) · [Карточки](umk-5-class/pdf/flashcards.pdf) |
| Составить расписание | [Программа](umk-5-class/pdf/programme.pdf) · [План на 170 уроков](umk-5-class/pdf/calendar-plan.pdf) · [Таблица CSV](umk-5-class/calendar-plan.csv) |
| Подготовить проверочную работу | [Задания](umk-5-class/pdf/tests-pupil.pdf) · [Книга учителя](umk-5-class/pdf/teacher-book.pdf) · [Ключи и тексты для аудирования](umk-5-class/pdf/tests-teacher.pdf) |
| Изменить курс | [Проект учебника](umk-5-class/edubook.json) · [Проект УМК](umk-5-class/course.json) · [Исходные материалы](umk-5-class/source/) |

**Для учителя.** Скачайте ZIP и распакуйте его. В редакторе нажмите «Открыть JSON» и выберите `umk-5-class/edubook.json`. Для календарного плана откройте `umk-5-class/course.json` в конструкторе УМК. Сохраните текущий черновик перед заменой.

Ключи к заданиям и файлы авторских проектов общедоступны. Для оценивания измените вопросы. Ученикам передавайте отдельные PDF или экспорт ученического издания.

## Музыкальная практика

[Выберите раздел](https://sardarbekzhakenov.github.io/Kyrgyz-EduBook-Studio/songs.html), нажмите «Открыть песню», затем «Старт». Например, в разделе 11 **My Kyrgyzstan** класс описывает горы и озеро. Включите повтор фразы, спойте её вместе, затем попросите детей заменить одно слово.

[17 текстов и 4 инструментальные дорожки](media/README.md) · [Инструкция по синхронизации](SONGS.md)

![Студия песен с текстом раздела My Kyrgyzstan](docs/screenshots/songs.jpg)

## Планирование уроков

Откройте [конструктор УМК](https://sardarbekzhakenov.github.io/Kyrgyz-EduBook-Studio/umk/) и выберите полный комплект, рабочие листы или планирование. [Инструкция для учителя](umk/README.md).

![Конструктор УМК с предварительным просмотром календарного плана](docs/screenshots/umk.jpg)

## Короткий пример для знакомства с редактором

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

Static HTML, CSS and JavaScript. The gh-pages branch publishes the classroom tools and audio separately from the full assessment files. No build step. The root app is Kyrgyz EduBook Studio.

| Files | Purpose |
| --- | --- |
| index.html, book.js, book.css | Editor, recording, IndexedDB draft, print and HTML export |
| model.js | Project schema, sample book, QR, labels and course conversion |
| songs.html, studio.js | Timed lyrics and perspective scene |
| umk/ | Lesson planning and printable teaching materials |
| vendor/ | Offline QR encoder and third-party notices |

Run the following from the repository root with Node.js 18+.

~~~sh
node tests/units.cjs
node tests/book.cjs
node tests/check.cjs
node examples/build.cjs --check
~~~

Optional QR round-trip test on Linux with Node.js, Python 3 and libzbar.so.0 — run `python tests/qr.py`.

Browser checks use Python 3.10+, Playwright and Chromium. Install with `python -m pip install playwright` and `python -m playwright install chromium`, then run `python tests/smoke.py`. Use a test profile. Verify microphone access, PDF layout and printed codes on the actual classroom devices before distribution.

Contributions are welcome, especially Kyrgyz terminology reviews, accessibility fixes and classroom feedback. Include steps to reproduce issues. Use fictional data in examples.

[MIT license](LICENSE) · [Third-party notices](vendor/LICENSE.txt)
