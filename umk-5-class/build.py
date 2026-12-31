"""Собирает комплект УМК из папки source. Нужен только Python 3.10+.

python build.py          собрать файлы
python build.py --check  только проверить содержание
"""
import csv, html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'source'
FIELDS = 'topic objective vocab text grammar kind track lyrics tasks home materials plan support keys'.split()
SUMMATIVE = {4, 8, 13, 17}


def load():
    units = []
    for path in sorted(SRC.glob('units-*.txt')):
        for raw in re.split(r'(?m)^=== *$', path.read_text(encoding='utf-8'))[1:]:
            parts = re.split(r'(?m)^@(\w+)\n', raw)
            u = {k: v.strip() for k, v in zip(parts[1::2], parts[2::2])}
            assert list(u) == FIELDS, (path.name, list(u))
            u['words'] = [tuple(x.strip() for x in w.split('|')) for w in u['vocab'].split(';')]
            u['lessons'] = u['plan'].splitlines()
            units.append(u)
    return units


def check(units):
    assert len(units) == 17
    words = [w[0].lower() for u in units for w in u['words']]
    dup = sorted({w for w in words if words.count(w) > 1})
    assert not dup, dup
    for i, u in enumerate(units, 1):
        assert len(u['words']) == 30 and all(len(w) == 3 and all(w) for w in u['words']), (i, len(u['words']))
        assert len(u['lessons']) == 10, i
        assert len(re.findall(r'(?m)^[1-8]\. ', u['tasks'])) == 8, i
        assert ('Суммативная' in u['lessons'][9] or 'суммативная' in u['lessons'][9]) == (i in SUMMATIVE), i
        n = len(re.findall(r"[A-Za-z0-9][\w'’,-]*", u['text']))
        print(f"{i:2} {n:4} слов в тексте  {u['topic']}")
    print('Словарь курса:', len(words), 'уникальных единиц')


def as_book(units):
    lessons = []
    for i, u in enumerate(units):
        vocab = '\n'.join(' — '.join(w) for w in u['words'])
        plan = '\n'.join(f'Урок {i * 10 + j}. {t}' for j, t in enumerate(u['lessons'], 1))
        last = 'Суммативная работа по отдельному файлу.' if i + 1 in SUMMATIVE else 'Проверочная работа: задания 1–3, проект — в портфолио.'
        lessons.append(dict(
            topic=u['topic'], theory=f"READING\n\n{u['text']}\n\nGRAMMAR • ГРАММАТИКА\n\n{u['grammar']}\n\nWORDS • СЛОВА • СӨЗДӨР\n\n{vocab}",
            tasks=u['tasks'], home=u['home'], caption='', kind=u['kind'], track=u['track'], lyrics=u['lyrics'], url='',
            hours='10', date='', objective=u['objective'], materials=u['materials'], plan=plan, support=u['support'],
            criteria='По 1 баллу за каждый верный ответ в закрытых заданиях. Устные и письменные ответы: тема, понятность, слова и грамматика раздела. ' + last,
            keys=u['keys'], audio='', image=''))
    return dict(title='Steps to English 5', subject='Английский язык', grade='5', language='ru', author='', school='',
                year='2026–2027', goal='Развить иноязычную коммуникативную компетенцию на уровне A2 через темы, близкие ученикам Кыргызстана.',
                outcomes='Ученик понимает простые тексты, рассказывает о себе, семье, школе и стране, пишет тексты около 30 слов, использует словарь и грамматику курса.',
                resources='Проект для апробации. Тексты, песни, диалоги и задания написаны для этого комплекта с помощью ИИ и требуют проверки педагогом. Основа: предметный стандарт «Английский язык», 5–11 классы, Бишкек, 2022.',
                version=1, lessons=lessons)


def as_course(book):
    course = {k: book[k] for k in 'school author subject grade year goal outcomes resources'.split()}
    keys = 'topic tasks home hours date objective plan support criteria keys'.split()
    course['lessons'] = [{**{k: l[k] for k in keys}, 'theory': l['theory'] + '\n\n' + l['lyrics'],
                          'materials': l['materials'] + '\n' + l['track']} for l in book['lessons']]
    return course


CSS = '''@page{size:A4;margin:15mm}body{font:15px/1.5 Georgia,serif;color:#17363a;max-width:860px;margin:auto;padding:16px}
h1{font-size:28px;line-height:1.2}h2{font-size:21px;margin-top:28px;break-after:avoid}h3{font-size:16px;break-after:avoid}
table{border-collapse:collapse;width:100%;font-size:13px}td,th{border:1px solid #96b5af;padding:5px 7px;text-align:left;vertical-align:top}
th{background:#e4f0ed}tr{break-inside:avoid}hr{border:0;break-after:page}
.cards{display:grid;grid-template-columns:repeat(3,1fr)}.card{border:1px dashed #789;padding:14px 6px;text-align:center;break-inside:avoid;min-height:92px}
.card b{display:block;font-size:20px}.card span{display:block;font-size:13px}
@media print{body{padding:0;max-width:none}}'''


def page(title, body):
    return f'<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{html.escape(title)}</title><style>{CSS}</style><body>{body}</body></html>'


def inline(s):
    return re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', html.escape(s, quote=False))


def markdown(text):
    out, lines, i = [], text.splitlines(), 0
    while i < len(lines):
        s = lines[i]
        if s.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                rows.append([c.strip() for c in lines[i].strip('|').split('|')]); i += 1
            out.append('<table><tr>' + ''.join(f'<th>{inline(c)}</th>' for c in rows[0]) + '</tr>' +
                       ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in rows[2:]) + '</table>')
            continue
        if s.startswith('- '):
            items = []
            while i < len(lines) and lines[i].startswith('- '):
                items.append(f'<li>{inline(lines[i][2:])}</li>'); i += 1
            out.append('<ul>' + ''.join(items) + '</ul>'); continue
        m = re.match(r'(#{1,3}) (.+)', s)
        if m: out.append(f'<h{len(m[1])}>{inline(m[2])}</h{len(m[1])}>')
        elif s == '---': out.append('<hr>')
        elif s.strip():
            para = [inline(s)]
            while i + 1 < len(lines) and lines[i + 1].strip() and not re.match(r'[|#]|- |---', lines[i + 1]):
                i += 1; para.append(inline(lines[i]))
            out.append('<p>' + '<br>'.join(para) + '</p>')
        i += 1
    return '\n'.join(out)


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    units = load(); check(units)
    if '--check' in sys.argv: return
    def write(name, text): (ROOT / name).write_text(text, encoding='utf-8', newline='\n')
    book = as_book(units)
    write('edubook.json', json.dumps(book, ensure_ascii=False, indent=2) + '\n')
    write('course.json', json.dumps(as_course(book), ensure_ascii=False, indent=2) + '\n')

    table = '| № | Раздел | Часы | Результат |\n| --- | --- | --- | --- |\n' + '\n'.join(
        f"| {i} | {u['topic']} | 10 | {u['objective']} |" for i, u in enumerate(units, 1)) + '\n| | **Всего** | **170** | |'
    prog = (SRC / 'programme.md').read_text(encoding='utf-8').replace('{{UNITS}}', table)
    write('programme.html', page('Рабочая программа', markdown(prog)))
    for name, title in (('tests-pupil', 'Контрольные работы'), ('tests-teacher', 'Контрольные работы: учителю')):
        write(name + '.html', page(title, markdown((SRC / (name + '.md')).read_text(encoding='utf-8'))))

    rows, body = [], ['<h1>Календарно-тематический план • 5 класс • 170 часов</h1><p>Недели рассчитаны из 5 часов. Впишите даты по школьному календарю.</p>']
    for i, u in enumerate(units):
        body.append(f"<h2>{i + 1}. {html.escape(u['topic'])}</h2><p>{html.escape(u['objective'])}</p><table><tr><th>Урок</th><th>Неделя</th><th>Тема и деятельность</th><th>Дата</th><th>Примечание</th></tr>")
        for j, t in enumerate(u['lessons']):
            n = i * 10 + j + 1
            rows.append([n, (n - 1) // 5 + 1, u['topic'], t, '', ''])
            body.append(f'<tr><td>{n}</td><td>{(n - 1) // 5 + 1}</td><td>{html.escape(t)}</td><td></td><td></td></tr>')
        body.append('</table>')
    write('calendar-plan.html', page('Календарно-тематический план', ''.join(body)))
    with open(ROOT / 'calendar-plan.csv', 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f, delimiter=';'); w.writerow(['Урок', 'Неделя', 'Раздел', 'Тема и деятельность', 'Дата', 'Примечание']); w.writerows(rows)

    cards = ['<h1>Карточки со словами • 5 класс</h1><p>Напечатайте нужный раздел и разрежьте по пунктиру.</p>']
    for i, u in enumerate(units, 1):
        cards.append(f"<h2>{i}. {html.escape(u['topic'])}</h2><div class=\"cards\">" + ''.join(
            f'<div class="card"><b>{html.escape(a)}</b><span>{html.escape(b)}</span><span>{html.escape(c)}</span></div>' for a, b, c in u['words']) + '</div><hr>')
    write('flashcards.html', page('Карточки со словами', ''.join(cards)))
    print('Комплект собран')


if __name__ == '__main__':
    main()
