'use strict';
const $=id=>document.getElementById(id);
const courseFields={
  school:'Школа',author:'Составитель',subject:'Предмет',grade:'Класс',year:'Учебный год',
  goal:'Цель курса',outcomes:'Ожидаемые результаты',resources:'Учебники и ресурсы'
};
const lessonFields={
  topic:'Тема',date:'Дата',hours:'Учебные часы',objective:'Цель урока',materials:'Материалы',
  theory:'Текст для ученика',plan:'Ход урока и время',support:'Поддержка и усложнение',
  tasks:'Рабочий лист • задания',home:'Домашнее задание',criteria:'Критерии и баллы',keys:'Ответы для учителя'
};
const short=['school','author','subject','grade','year','topic','date','hours'];
const blankLesson=()=>({...Object.fromEntries(Object.keys(lessonFields).map(k=>[k,''])),hours:'1'});
const blankCourse=()=>({...Object.fromEntries(Object.keys(courseFields).map(k=>[k,''])),lessons:[blankLesson()]});
const example={...blankCourse(),subject:'Английский язык',grade:'5',year:'2026–2027',
  goal:'Научиться описывать небо и погоду простыми фразами.',
  outcomes:'Ученик называет четыре объекта, описывает их цвет и составляет две фразы о погоде.',
  resources:'English Song 3D Studio, карточки со словами, цветные карандаши.',
  lessons:[
    { ...blankLesson(),topic:'Colours in the sky',objective:'Назвать четыре предмета и правильно подобрать два цвета.',
      materials:'Демонстрация без звука в студии, рисунки неба и облаков.',
      theory:'sky — небо, cloud — облако, kite — воздушный змей, hill — холм.\nThe sky is blue. The hills are green.',
      plan:'5 мин — обсудить рисунок.\n10 мин — найти слова в демо студии.\n15 мин — подписать рисунок в парах.\n10 мин — выполнить задания.\n5 мин — назвать два цвета.',
      support:'Дайте карточки с переводом. Для усложнения попросите описать два предмета без опоры.',
      tasks:'1. Переведи sky, cloud, kite, hill.\n2. Вставь blue и green по образцу.\nThe sky is ____. The hills are ____.',
      home:'Нарисуй пейзаж и подпиши четыре предмета.',criteria:'По 1 баллу за каждый перевод и цвет. Всего 6 баллов.',
      keys:'1. Небо, облако, воздушный змей, холм.\n2. blue, green.'},
    {...blankLesson(),topic:'Weather report',objective:'Составить прогноз из двух фраз.',
      materials:'Карточки солнца, облаков и ветра.',theory:'It is sunny. — Солнечно. It is windy. — Ветрено. It is cloudy. — Облачно.',
      plan:'5 мин — повторить слова.\n10 мин — прочитать примеры.\n10 мин — подобрать карточки.\n15 мин — выступить в парах.\n5 мин — самооценка.',
      support:'Дайте начало It is… или предложите добавить название города.',
      tasks:'1. Напиши по-английски «Облачно».\n2. Составь две фразы о солнечной и ветреной погоде.',
      home:'Подготовь устный прогноз на завтра.',criteria:'По 1 баллу за каждую верную фразу. Всего 3 балла.',
      keys:'1. It is cloudy.\n2. It is sunny. It is windy.'}
  ]};
const storageKey='school-umk-v1';
let data=example,index=0;
function validate(d){
  function check(obj,fields){
    if(!obj||!Object.keys(fields).every(k=>typeof obj[k]==='string'))throw Error('Проверьте поля файла УМК.');
  }
  check(d,courseFields);
  if(!Array.isArray(d.lessons)||!d.lessons.length)throw Error('В файле нет уроков.');
  d.lessons.forEach(l=>{
    check(l,lessonFields);
    if(!/^[1-9]\d{0,3}$/.test(l.hours))throw Error('Укажите целые часы от 1 до 9999.');
  });
  return d;
}
try{
  const saved=localStorage.getItem(storageKey);
  if(saved){data=validate(JSON.parse(saved));$('status').textContent='Восстановлен последний курс на этом устройстве.'}
}catch{$('status').textContent='Не удалось восстановить данные. Используйте резервную копию JSON.'}
function persist(){
  try{validate(data);localStorage.setItem(storageKey,JSON.stringify(data));$('status').textContent='Сохранено в этом браузере. Для резервной копии скачайте JSON.'}
  catch(e){$('status').textContent='Не сохранено. '+e.message}
}
function entries(id,obj,fields){
  $(id).replaceChildren();
  for(const [k,title] of Object.entries(fields)){
    const label=document.createElement('label'),el=document.createElement(short.includes(k)?'input':'textarea');
    label.textContent=title;el.id=k;el.value=obj[k];el.rows=3;
    if(k==='hours'){el.type='number';el.min=1;el.max=9999}
    el.oninput=()=>{
      obj[k]=el.value;
      if(k==='topic')options();
      persist();render();
    };
    label.append(el);$(id).append(label);
  }
}
function options(){
  $('lesson').replaceChildren(...data.lessons.map((l,i)=>new Option((i+1)+'. '+(l.topic||'Новая тема'),i)));
  $('lesson').selectedIndex=index;
  $('up').disabled=!index;$('down').disabled=index===data.lessons.length-1;
  $('remove').disabled=data.lessons.length===1;
}
function refresh(save=true){
  entries('course',data,courseFields);options();entries('fields',data.lessons[index],lessonFields);
  if(save)persist();render();
}
function render(){
  const paper=$('paper'),mode=$('view').selectedIndex;
  paper.replaceChildren();
  function add(tag,text,parent=paper){
    const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
  }
  function blocks(obj,fields,keys){
    for(const k of keys)if(obj[k]){add('h3',fields[k]);add('p',obj[k])}
  }
  if(mode!==1){
    add('small',data.school||'Учебно-методический комплекс');
    add('h1',data.subject||'Новый курс');
    const total=data.lessons.reduce((s,l)=>s+Number(l.hours),0);
    add('p',[data.grade&&data.grade+' класс',data.year,data.author,'Часов: '+total].filter(Boolean).join(' • '));
    blocks(data,courseFields,['goal','outcomes','resources']);
    add('h2','Календарно-тематический план');
    const table=add('table',''),head=add('tr','',table);
    for(const col of ['№','Дата','Тема','Часы','Цель'])add('th',col,head);
    data.lessons.forEach((l,i)=>{
      const tr=add('tr','',table);
      for(const v of [i+1,l.date,l.topic,l.hours,l.objective])add('td',v,tr);
    });
  }
  if(mode===2)return;
  data.lessons.forEach((l,i)=>{
    if(mode===0){
      add('h2','Урок '+(i+1)+'. '+l.topic).className='page';
      blocks(l,lessonFields,['objective','materials','plan','support','criteria','keys']);
    }
    const title=add('h2','Рабочий лист '+(i+1)+' • '+l.topic);
    if(mode===0||i)title.className='page';
    add('p','Имя _______________________    Дата ___________');
    blocks(l,lessonFields,['theory','tasks']);
    add('p','__________________________________\n\n__________________________________\n\n__________________________________');
    blocks(l,lessonFields,['home','criteria']);
  });
}
$('lesson').onchange=e=>{index=+e.target.value;refresh(false)};
$('add').onclick=()=>{index=data.lessons.push(blankLesson())-1;refresh();$('topic').focus()};
function move(step){
  const arr=data.lessons,j=index+step;
  if(!arr[j])return;
  [arr[index],arr[j]]=[arr[j],arr[index]];index=j;refresh();
}
$('up').onclick=()=>move(-1);$('down').onclick=()=>move(1);
$('remove').onclick=()=>{
  if(data.lessons.length>1&&confirm('Удалить выбранный урок?')){
    data.lessons.splice(index,1);index=Math.max(0,index-1);refresh();
  }
};
function replace(next){
  if(confirm('Заменить текущий курс? Для сохранения старого сначала скачайте JSON.')){
    data=next;index=0;refresh();
  }
}
$('fresh').onclick=()=>replace(blankCourse());
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;e.target.value='';
  try{replace(validate(JSON.parse(await f.text())))}catch{$('status').textContent='Ошибка файла УМК. Текущий курс оставлен без изменений.'}
};
$('view').onchange=render;
function checked(action){
  try{validate(data);action()}catch(e){$('status').textContent=e.message;alert(e.message)}
}
function download(ext,body){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([body],{type:ext==='html'?'text/html':'application/json'}));
  a.download='umk.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
$('print').onclick=()=>checked(()=>window.print());
$('save').onclick=()=>checked(()=>download('json',JSON.stringify(data,null,2)));
$('export').onclick=()=>checked(()=>download('html','<!doctype html><html lang="ru"><meta charset="utf-8"><title>УМК</title><style>body{font:16px/1.5 system-ui;max-width:900px;margin:5% auto;padding:12px}'+document.querySelector('style').textContent+'</style>'+ $('paper').outerHTML+'</html>'));
refresh(false);
