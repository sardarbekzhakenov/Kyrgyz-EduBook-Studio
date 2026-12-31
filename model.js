'use strict';
const metaFields={title:'Название книги',subject:'Предмет',grade:'Класс',language:'Язык издания',author:'Авторы',school:'Школа / издательство',year:'Учебный год',goal:'Цель курса',outcomes:'Ожидаемые результаты',resources:'Источники и права'};
const panels=[
  {topic:'Название главы',theory:'Текст учебника',tasks:'Упражнения',home:'Домашнее задание',caption:'Подпись к рисунку'},
  {kind:'Тип материала',track:'Заголовок материала',lyrics:'Текст песни / расшифровка',url:'Ссылка для QR-кода • https://'},
  {hours:'Учебные часы',date:'Дата',objective:'Цель урока',materials:'Материалы',plan:'Ход урока',support:'Дифференциация',criteria:'Критерии оценивания',keys:'Ответы учителя'}
];
const empty=fields=>Object.fromEntries(Object.keys(fields).map(k=>[k,'']));
function chapter(){return {...empty(Object.assign({},...panels)),hours:'1',kind:'Песня',audio:'',image:''}}
function blank(){return {...empty(metaFields),version:1,language:'ru',lessons:[chapter()]}}
function exampleBook(){
  return {...blank(),title:'По тропам Кыргызстана',subject:'Английский язык',grade:'5',year:'2026–2027',
    goal:'Описывать природу Кыргызстана на английском языке.',outcomes:'Назвать три объекта и составить короткий диалог.',
    lessons:[
      {...chapter(),topic:'At the lake • У озера',theory:'We stand by Lake Issyk-Kul. The water is blue. A small bird flies over the lake.\n\nкөл — озеро — lake\nтоо — гора — mountain\nкуш — птица — bird',
        tasks:'1. Найди в тексте слово «птица».\n2. What colour is the water?\n3. Прочитай припев в парах и подчеркни названия природных объектов.',
        home:'Нарисуй вид на озеро и подпиши три предмета.',track:'Lake and sky',audio:lakeSample,url:'https://raw.githubusercontent.com/sardarbekzhakenov/english-song-3d-studio/main/media/lake.mp3',lyrics:'Blue lake, bright sky,\nLittle wings go sailing by.\nSnowy peaks and silver light,\nWave to me before the night.',
        objective:'Понять описание озера и назвать три объекта.',materials:'Карта Кыргызстана, карточки, текст песни.',
        plan:'5 мин — найти озеро на карте.\n10 мин — прочитать текст.\n10 мин — повторить припев.\n15 мин — работа в парах.\n5 мин — проверить ответы.',
        support:'Предложите карточки с переводом или попросите расширить описание.',criteria:'По баллу за верный ответ в заданиях 1 и 2, один балл за два названия в припеве.',keys:'1. Bird. 2. Blue. 3. Например, lake и sky.'},
      {...chapter(),topic:'On the trail • На тропе',theory:'A path goes up the hill. We can see a river below.\n\nжол — дорога — road\nдарыя — река — river',
        tasks:'Послушай диалог или прочитай его с одноклассником. Где находится река? Разыграйте похожую сцену.',home:'Запиши две реплики о родном городе или селе.',
        kind:'Диалог',track:'Where is the river?',lyrics:'Aida: Can you see the river?\nTim: Yes, it is below us.\nAida: Let’s draw it on our map.',
        objective:'Ответить на вопрос о расположении объекта.',plan:'Словарь, чтение по ролям, свой диалог, обратная связь.',criteria:'1 балл за понимание места, 2 балла за связный обмен репликами.',keys:'The river is below them.'}
    ]};
}
function link(value){
  if(!value.trim())return '';
  const url=new URL(value.trim());
  if(url.protocol!=='https:'||url.username||url.password||url.href.length>700)throw Error('Нужна HTTPS-ссылка без пароля длиной до 700 символов после кодирования.');
  return url.href;
}
function qrMatrix(href){
  const code=new EduQR(0,0);
  code.addData(link(href));code.make();return code.modules;
}
function qrSVG(href){
  const rows=qrMatrix(href),side=rows.length+8;
  let path='';
  rows.forEach((row,y)=>row.forEach((dark,x)=>{if(dark)path+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'}));
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+side+' '+side+'" width="600" height="600" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="100%" height="100%" fill="white"/><path d="'+path+'"/></svg>';
}
function validateBook(b){
  function strings(obj,shape){
    if(!obj||!Object.keys(shape).every(k=>typeof obj[k]==='string'))throw Error('Неверный формат полей.');
  }
  if(!b||b.version!==1||!['ky','ru','en'].includes(b.language)||!Array.isArray(b.lessons)||!b.lessons.length)throw Error('Нужен проект Kyrgyz EduBook Studio версии 1.');
  strings(b,metaFields);
  for(const l of b.lessons){
    strings(l,chapter());
    if(l.image&&!/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(l.image))throw Error('Неверное изображение.');
    if(l.audio&&!/^data:audio\/[a-z0-9.+-]+;base64,[a-z0-9+/]+=*$/i.test(l.audio))throw Error('Неверное аудио.');
  }
  return b;
}
function asCourse(b){
  const course={};
  for(const k of ['school','author','subject','grade','year','goal','outcomes','resources'])course[k]=b[k];
  course.lessons=b.lessons.map((l,i)=>{
    if(!/^[1-9]\d{0,3}$/.test(l.hours))throw Error('Проверьте часы в главе '+(i+1));
    const out={};
    for(const k of ['topic','theory','tasks','home',...Object.keys(panels[2])])out[k]=l[k];
    out.materials=[l.materials,l.track,link(l.url)].filter(Boolean).join('\n');
    out.theory=[l.theory,l.lyrics].filter(Boolean).join('\n\n');
    return out;
  });
  return course;
}
const labels={
  ru:['Учебник','Рабочая тетрадь','Книга учителя','Содержание','Глава','Задания','Домашнее задание','Класс','Песня','Диалог','Аудио','Имя','Цель курса','Результаты','Источники'],
  ky:['Окуу китеби','Жумушчу дептер','Мугалимдин китеби','Мазмуну','Бөлүм','Тапшырмалар','Үй тапшырмасы','Класс','Ыр','Диалог','Аудио','Аты-жөнү','Курстун максаты','Натыйжалар','Булактар'],
  en:['Textbook','Workbook','Teacher’s guide','Contents','Chapter','Exercises','Homework','Grade','Song','Dialogue','Audio','Name','Course goal','Outcomes','Sources']
};
const teacherLabels={
  ru:Object.values(panels[2]),
  ky:['Сааттар','Дата','Сабактын максаты','Материалдар','Сабактын жүрүшү','Дифференциация','Баалоо критерийлери','Жооптор'],
  en:['Hours','Date','Lesson objective','Materials','Lesson plan','Differentiation','Assessment criteria','Answer key']
};
