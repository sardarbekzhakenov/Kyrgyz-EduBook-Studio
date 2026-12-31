'use strict';
const by=id=>document.getElementById(id);
let book=exampleBook(),index=0,tab=0,db,dirty=false,timer,recording=false;
const current=()=>book.lessons[index];
function note(s){by('status').textContent=s}
function element(parent,tag,text=''){
  const el=document.createElement(tag);
  el.textContent=text;parent.append(el);return el;
}
function download(name,data,type){
  const a=document.createElement('a');
  a.download=name;a.href=URL.createObjectURL(new Blob([data],{type}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function guard(fn){try{fn()}catch(e){alert(e.message)}}
const ridge='<svg class="ridge" viewBox="0 0 800 278" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="#d9eeea" d="M0 0H800V278H0Z"/><circle fill="#eba44d" cx="557" cy="89" r="60"/><path fill="#649c9b" d="M0 161L133 53 221 136 349 16 521 164 684 62 800 156V278H0Z"/><path fill="white" d="M244 114L349 16 446 100 369 70 341 92 318 71ZM87 91L133 53 184 101 136 80 127 89 114 81Z"/><path fill="#096258" d="M0 123Q119 119 316 212L489 137 597 177 800 107V278H0Z"/><path fill="#41aba9" d="M0 213H800V278H0Z"/><path stroke="#f5e4b7" stroke-width="4" d="M482 226h116m-85 12h124m-94 13h53m-96 11h51"/></svg>';
function publish(target,b,mode){
  const t=labels[b.language];
  target.replaceChildren();target.lang=b.language;
  function sheet(){
    const page=element(target,'section');page.className='sheet';return page;
  }
  function block(page,label,value){
    if(!value)return;
    element(page,'h3',label);element(page,'p',value);
  }
  const cover=sheet();
  element(cover,'small',[t[mode],b.subject,b.grade&&t[7]+' '+b.grade].filter(Boolean).join('   /   '));
  element(cover,'h1',b.title||t[mode]);
  element(cover,'p',b.author);
  cover.insertAdjacentHTML('beforeend',ridge);
  element(cover,'p',[b.school,b.year].filter(Boolean).join(' • '));
  if(mode===2){block(cover,t[12],b.goal);block(cover,t[13],b.outcomes)}
  element(cover,'h2',t[3]).className='contents';
  b.lessons.forEach((l,i)=>{
    const name=l.topic||t[4]+' '+(i+1);
    element(element(cover,'p'),'a',(i+1)+'. '+name).href='#chapter-'+i;
    const page=sheet();page.id='chapter-'+i;
    element(page,'small',t[4]+' '+(i+1)+'  /  '+b.title);
    element(page,'h2',name);
    if(mode===1)element(page,'p',t[11]+' __________________________');
    else element(page,'p',l.theory);
    if(l.image){
      const img=element(page,'img');img.src=l.image;img.alt=l.caption;
      element(page,'small',l.caption);
    }
    if(l.track||l.audio||l.lyrics||l.url){
      const box=element(page,'div');box.className='resource';
      let href='';
      try{href=link(l.url);if(href)box.insertAdjacentHTML('beforeend',qrSVG(href))}
      catch{element(box,'small','Проверьте HTTPS-ссылку в разделе «Медиа».')}
      const kind=t[8+['Песня','Диалог','Аудио'].indexOf(l.kind)]||t[10];
      element(box,'h3',[kind,l.track].filter(Boolean).join(' • '));
      if(l.lyrics)element(box,'p',l.lyrics);
      if(href)element(box,'a',href).href=href;
      if(l.audio){
        const player=element(box,'audio');player.controls=true;player.preload='none';player.src=l.audio;
      }
    }
    block(page,t[5],l.tasks);
    if(mode===1)element(page,'p','________________________________\n\n________________________________\n\n________________________________');
    block(page,t[6],l.home);
    if(mode===2)Object.keys(panels[2]).forEach((k,j)=>block(page,teacherLabels[b.language][j],l[k]));
  });
  if(b.resources)block(target.lastElementChild,t[14],b.resources);
}
function render(){publish(by('paper'),book,by('edition').selectedIndex)}
function persist(){
  if(!db){note('Для сохранения скачайте JSON.');return}
  try{
    const tx=db.transaction('books','readwrite');
    tx.objectStore('books').put(book,'last');
    tx.oncomplete=()=>note('Черновик сохранён в этом браузере');
    tx.onabort=()=>note('Ошибка автосохранения. Скачайте JSON.');
  }catch{note('Скачайте JSON для сохранения.')}
}
function change(){
  dirty=true;clearTimeout(timer);note('Изменения в черновике…');
  timer=setTimeout(()=>{render();persist()},350);
}
function contents(){
  by('chapters').replaceChildren();
  book.lessons.forEach((l,i)=>{
    const btn=element(by('chapters'),'button',(i+1)+'. '+(l.topic||'Без названия'));
    if(i===index)btn.className='chosen';
    btn.onclick=()=>{index=i;refresh();by('chapter-'+i).scrollIntoView({block:'nearest'})};
  });
  by('up').disabled=!index;by('down').disabled=index===book.lessons.length-1;
  by('remove').disabled=book.lessons.length===1;
}
function fields(root,values,defs){
  root.replaceChildren();
  for(const [key,title] of Object.entries(defs)){
    const label=element(root,'label',title);
    const opts={language:[['ru','Русский'],['ky','Кыргызча'],['en','English']],kind:['Песня','Диалог','Аудио'].map(k=>[k,k])}[key];
    const short='title subject grade author school year topic caption track url hours date'.split(' ').includes(key);
    const input=element(label,opts?'select':short?'input':'textarea');
    if(opts)for(const [value,name] of opts)element(input,'option',name).value=value;
    input.id='field-'+key;input.value=values[key];input.rows=['theory','lyrics'].includes(key)?8:3;
    input.oninput=()=>{
      values[key]=input.value;
      if(key==='topic')contents();
      if(key==='url'){
        try{link(input.value);input.setCustomValidity('')}catch{input.setCustomValidity('Проверьте HTTPS-ссылку')}
      }
      change();
    };
  }
}
function refresh(save=false){
  fields(by('meta'),book,metaFields);contents();
  fields(by('fields'),current(),panels[tab]);
  [...by('tabs').children].forEach((btn,i)=>btn.classList.toggle('chosen',i===tab));
  by('media').hidden=tab!==1;by('art').hidden=tab!==0;
  by('player').replaceChildren();
  if(current().audio){
    const p=element(by('player'),'audio');p.controls=true;p.src=current().audio;p.preload='none';
  }
  by('audioSave').disabled=by('detach').disabled=!current().audio;
  by('imageClear').disabled=!current().image;
  render();if(save)change();
}
[...by('tabs').children].forEach((btn,i)=>btn.onclick=()=>{tab=i;refresh()});
by('edition').onchange=render;
by('add').onclick=()=>{index=book.lessons.push(chapter())-1;tab=0;refresh(true);by('field-topic').focus()};
by('copy').onclick=()=>{const l={...current()};book.lessons.splice(++index,0,l);refresh(true)};
by('remove').onclick=()=>{
  if(book.lessons.length>1&&confirm('Удалить главу вместе с вложениями?')){
    book.lessons.splice(index,1);index=Math.max(0,index-1);refresh(true);
  }
};
function move(delta){
  const j=index+delta,a=book.lessons;
  if(!a[j])return;
  [a[index],a[j]]=[a[j],a[index]];index=j;refresh(true);
}
by('up').onclick=()=>move(-1);by('down').onclick=()=>move(1);
function replace(b){
  if(!confirm('Заменить текущую книгу? Сначала сохраните нужный проект в JSON.'))return;
  book=b;index=tab=0;by('metadata').open=true;refresh(true);
}
by('fresh').onclick=()=>replace(blank());
by('open').onclick=()=>by('project').click();
by('project').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{replace(validateBook(JSON.parse(await f.text())))}catch(err){alert('Не удалось открыть книгу. '+err.message)}
};
by('save').onclick=()=>download('edubook.json',JSON.stringify(book),'application/json');
by('course').onclick=()=>guard(()=>{
  download('course.json',JSON.stringify(asCourse(book),null,2),'application/json');
  note('В конструкторе УМК нажмите «Открыть JSON» и выберите course.json.');
});
function ready(){
  book.lessons.forEach((l,i)=>{try{if(l.url.trim())qrMatrix(l.url)}catch{throw Error('Проверьте ссылку в главе '+(i+1))}});
  render();
}
by('html').onclick=()=>guard(()=>{
  ready();
  const html='<!doctype html><html lang="'+book.language+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kyrgyz EduBook</title><style>body{background:#edf1ef;margin:0}*{box-sizing:border-box}'+by('publication').textContent+'</style><body>'+by('paper').outerHTML+'</body></html>';
  download('edition.html',html,'text/html;charset=utf-8');
});
by('print').onclick=()=>guard(()=>{ready();window.print()});
by('qrSave').onclick=()=>guard(()=>{
  if(!link(current().url))throw Error('Добавьте ссылку на материал.');
  download('chapter-'+(index+1)+'.svg',qrSVG(current().url),'image/svg+xml');
});
by('lyricsSave').onclick=()=>{
  if(current().lyrics)download('lyrics.txt',current().lyrics,'text/plain');
  else alert('Заполните текст песни или расшифровку.');
};
function attach(blob,key,l){
  const type=blob.type.split(';')[0].toLowerCase();
  if(!(key==='audio'?/^audio\/[a-z0-9.+-]+$/:/^image\/(png|jpeg|webp)$/).test(type)||!blob.size||blob.size>20*1024*1024){
    alert('Проверьте формат и размер файла (до 20 МБ).');return;
  }
  const reader=new FileReader();
  reader.onload=()=>{
    if(!book.lessons.includes(l))return;
    if(key==='audio'&&l.url&&confirm('Очистить старую ссылку QR для новой записи?'))l.url='';
    l[key]=reader.result;refresh(true);
  };
  reader.onerror=()=>alert('Ошибка чтения файла.');
  reader.readAsDataURL(blob.slice(0,blob.size,type));
}
for(const [button,id,key] of [['attach','file','audio'],['imageAdd','picture','image']]){
  by(button).onclick=()=>by(id).click();
  by(id).onchange=e=>{
    const f=e.target.files[0];e.target.value='';if(f)attach(f,key,current());
  };
}
by('detach').onclick=()=>{current().audio='';refresh(true)};
by('imageClear').onclick=()=>{current().image='';refresh(true)};
by('audioSave').onclick=()=>{
  const a=document.createElement('a');a.href=current().audio;
  const ext=current().audio.split(';')[0].split('/')[1];
  a.download='chapter-'+(index+1)+'.'+({mpeg:'mp3',mp4:'m4a','x-wav':'wav'}[ext]||ext);a.click();
};
const mic=by('record');
mic.onclick=async()=>{
  if(recording){if(recording.state==='recording')recording.stop();return}
  let stream;
  const lesson=current();
  mic.disabled=true;
  function close(){
    stream?.getTracks().forEach(t=>t.stop());
    recording=false;mic.disabled=false;mic.textContent='● Записать';
    document.querySelectorAll('button,select,summary').forEach(el=>el.inert=false);
  }
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    const recorder=new MediaRecorder(stream),chunks=[];
    recorder.ondataavailable=e=>chunks.push(e.data);
    recorder.onstop=()=>{close();attach(new Blob(chunks,{type:recorder.mimeType}),'audio',lesson)};
    recorder.onerror=close;
    recorder.start();recording=recorder;
    document.querySelectorAll('button,select,summary').forEach(el=>{if(el!==mic)el.inert=true});
    mic.disabled=false;mic.textContent='■ Остановить';
  }catch{close();alert('Для записи откройте студию на localhost или HTTPS и разрешите микрофон. Можно загрузить готовый файл.')}
};
refresh();
try{
  const request=indexedDB.open('kyrgyz-edubook',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('books');
  request.onsuccess=()=>{
    db=request.result;
    const saved=db.transaction('books').objectStore('books').get('last');
    saved.onsuccess=()=>{
      if(!dirty&&saved.result){
        try{book=validateBook(saved.result);index=0;refresh();note('Открыт последний черновик')}
        catch{note('Ошибка черновика. Откройте резервную копию.')}
      }
    };
  };
  request.onerror=()=>note('Автосохранение недоступно. Скачайте JSON.');
}catch{note('Сохраняйте книгу в JSON.')}
window.addEventListener('pagehide',()=>{if(dirty)persist()});
