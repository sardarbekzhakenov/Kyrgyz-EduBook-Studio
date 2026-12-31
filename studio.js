'use strict';
const $ = id => document.getElementById(id);
const audio = new Audio();
const canvas = $('scene'), ctx = canvas.getContext('2d');
const sample = `[00:00.00]The hills wake up in violet light | Холмы просыпаются в фиолетовом свете
[00:04.00]A paper kite climbs out of sight | Бумажный змей исчезает из виду
[00:08.00]I count the clouds in twos and threes | Я считаю облака по два и по три
[00:12.00]And send my wishes on the breeze | И отправляю желания с ветерком
[00:16.00]The sky folds softly into night | Небо тихо погружается в ночь`;
let rows=[], duration=20, pos=0, running=false, url='', repeat=false, last=performance.now(), selected=-2;
const pad=n=>String(n).padStart(2,'0');
function clock(t, precise=false){
  const n=Math.floor(t*100+0.00001);
  return pad(Math.floor(n/6000))+':'+pad(Math.floor(n/100)%60)+(precise?'.'+pad(n%100):'');
}
const tag=/^\[(\d+):(\d{2}(?:\.\d{1,3})?)\]\s*/;
function parse(raw){
  const lines=raw.split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!/^\[[a-z]+:/i.test(s));
  if(!lines.length) throw Error('Добавьте хотя бы одну строку.');
  const timed=lines.some(s=>tag.test(s));
  let prev=-1;
  return lines.map((line,i)=>{
    const m=line.match(tag);
    const t=m?60*Number(m[1])+Number(m[2]):i*duration/lines.length;
    const [en,...rest]=line.replace(tag,'').split('|').map(s=>s.trim());
    if(!en || (timed&&!m) || (m&&+m[2]>=60) || t>=duration || t-prev<.01)
      throw Error('Строка '+(i+1)+'. Проверьте текст и время. Метки нужны у всех строк или ни у одной, по возрастанию, в пределах трека.');
    prev=t;
    return {t,en,ru:rest.join(' | ')};
  });
}
function apply(){
  try{rows=parse($('editor').value)}catch(e){$('notice').textContent=e.message;return false}
  selected=-2;
  $('lines').replaceChildren(...rows.map(r=>{
    const b=document.createElement('button'), t=document.createElement('time');
    t.textContent=clock(r.t); b.append(t,r.en); b.onclick=()=>jump(r.t);return b;
  }));
  $('notice').textContent='Строк в сцене: '+rows.length;
  return true;
}
function jump(t){pos=Math.max(0,Math.min(t,duration));if(url&&audio.readyState)audio.currentTime=pos;last=performance.now()}
function pause(){running=false;audio.pause();$('play').textContent='▶ Старт'}
$('play').onclick=async()=>{
  if(running)return pause();
  if(pos>=duration)jump(0);
  last=performance.now();running=true;$('play').textContent='Ⅱ Пауза';
  if(url)try{await audio.play()}catch{pause();$('track').textContent='Не удалось запустить аудио. Выберите другой файл.'}
};
$('seek').oninput=e=>jump(+e.target.value);
$('loop').onclick=()=>{$('loop').classList.toggle('primary',repeat=!repeat);$('loop').setAttribute('aria-pressed',repeat)};
$('speed').onchange=()=>audio.playbackRate=+$('speed').value;
$('full').onclick=()=>canvas.requestFullscreen?.();
$('apply').onclick=apply;
$('stamp').onclick=()=>{
  const el=$('editor'),start=el.value.slice(0,el.selectionStart).lastIndexOf('\n')+1;
  const line=el.value.slice(start).split('\n')[0];
  el.setRangeText('['+clock(pos,true)+']'+line.replace(tag,''),start,start+line.length,'end');
  el.focus();el.selectionStart=el.selectionEnd=Math.min(el.value.length,el.selectionEnd+1);
  $('notice').textContent='После разметки нажмите «Применить».';
};
function reset(len){
  duration=len; $('seek').max=len;$('end').textContent=clock(len);jump(0);
  if(!apply()){rows=[];selected=-2;$('lines').replaceChildren()}
}
function clearTrack(){pause();if(url)URL.revokeObjectURL(url);url='';audio.removeAttribute('src');audio.load()}
$('demo').onclick=()=>{clearTrack();$('editor').value=sample;reset(20);$('track').textContent='Демо • без звука'};
$('choose').onclick=()=>$('audioFile').click();
$('audioFile').onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  clearTrack();url=URL.createObjectURL(f);audio.src=url;e.target.value='';
  $('track').textContent='Загрузка…';
  audio.onloadedmetadata=()=>{
    if(!url)return;
    if(!Number.isFinite(audio.duration)||!audio.duration)return audio.onerror();
    if($('editor').value===sample)$('editor').value=sample.replace(/^\[[^\]]+\]/gm,'');
    reset(audio.duration);audio.playbackRate=+$('speed').value;$('track').textContent=f.name;
  };
  audio.onerror=()=>{if(url){clearTrack();reset(20);$('track').textContent='Ошибка аудио. Выберите MP3 или WAV.'}};
};
$('load').onclick=()=>$('lrc').click();
$('lrc').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  $('editor').value=await f.text();e.target.value='';apply();
};
$('save').onclick=()=>{
  if(!apply())return;
  const text=rows.map(r=>'['+clock(r.t,true)+']'+r.en+(r.ru?' | '+r.ru:'')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));
  a.download='lesson.lrc';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
// Perspective projection of a scrolling height field, painted back to front.
const themes=[
  ['#100e35','#6343b9','#ff989b','#ffe7a1','#b49aff'],
  ['#051d34','#116173','#5ae1cc','#ddffdd','#74ffe2'],
  ['#2f142e','#ac3852','#ffa660','#fff6ab','#ffb888']
];
const stars=Array.from({length:155},(_,i)=>[i*397%1280,i*i*17%337,1+i%3/2]);
function landscape(t){
  const [night,mid,haze,sun,edge]=themes[$('palette').selectedIndex];
  const sky=ctx.createLinearGradient(0,0,0,435);
  sky.addColorStop(0,night);sky.addColorStop(.63,mid);sky.addColorStop(1,haze);
  ctx.fillStyle=sky;ctx.fillRect(0,0,1280,720);
  ctx.fillStyle='#ffffff99';
  for(const [x,y,r] of stars)ctx.fillRect(x,y,r,r);
  ctx.save();ctx.shadowBlur=75;ctx.shadowColor=sun;ctx.fillStyle=sun;
  ctx.beginPath();ctx.arc(640,300,124,0,Math.PI*2);ctx.fill();ctx.restore();
  ctx.fillStyle=night;ctx.fillRect(0,415,1280,305);
  let far;
  for(let k=55;k>=2;k--){
    const z=k-(t*1.6%1),scale=490/z,near=[];
    for(let j=-41;j<=41;j++){
      const h=Math.min(1,Math.abs(j)/9)**2*(3.6+1.6*Math.sin(k*.56+j*.35)+1.4*Math.cos(j*.65-k*.26+t*.16));
      near.push([640+j*scale,380+(3.1-h)*scale]);
    }
    if(far){
      ctx.beginPath();for(const p of near)ctx.lineTo(...p);
      for(let i=far.length-1;i>=0;i--)ctx.lineTo(...far[i]);
      ctx.closePath();ctx.fillStyle=night;ctx.fill();
      ctx.globalAlpha=k/75;ctx.fillStyle=mid;ctx.fill();ctx.globalAlpha=.38;
      ctx.strokeStyle=edge;ctx.stroke();
      ctx.beginPath();
      for(let i=0;i<near.length;i+=2){ctx.moveTo(...far[i]);ctx.lineTo(...near[i])}
      ctx.stroke();ctx.globalAlpha=1;
    }
    far=near;
  }
  const shade=ctx.createLinearGradient(0,380,0,720);
  shade.addColorStop(0,'#08072000');shade.addColorStop(.56,'#080720dc');shade.addColorStop(1,'#080720fa');
  ctx.fillStyle=shade;ctx.fillRect(0,380,1280,340);
}
function caption(s,y,size,color){
  ctx.font='600 '+size+'px system-ui';ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(s,640,y,1190);
}
let previousPaint='';
function frame(now){
  const old=rows.findLastIndex(r=>r.t<=pos);
  if(running){
    pos=url?audio.currentTime:pos+(now-last)/1000*Number($('speed').value);
    if(repeat&&old>=0&&pos>=(rows[old+1]?.t??duration)){
      jump(rows[old].t);if(url&&audio.paused)audio.play().catch(pause);
    }else if(pos>=duration||audio.ended&&url){pos=duration;pause()}
  }
  last=now;
  const i=rows.findLastIndex(r=>r.t<=pos), r=rows[i];
  if(selected!==i){
    const list=$('lines');list.querySelector('.active')?.classList.remove('active');
    const el=list.children[i];
    if(el){el.classList.add('active');list.scrollTop=el.offsetTop-list.firstChild.offsetTop-list.clientHeight/3}
    selected=i;
  }
  $('now').textContent=clock(pos);$('seek').value=pos;
  const paint=[pos,i,r?.en,r?.ru,rows[i+1]?.t,r?.t,duration,rows.length,$('palette').selectedIndex,$('mode').selectedIndex].join('\n');
  if(previousPaint===paint){requestAnimationFrame(frame);return}
  previousPaint=paint;
  landscape(pos);
  caption('E N G L I S H     /     '+pad(i+1)+'   ·   '+pad(rows.length),68,21,'#ffffffbb');
  const mode=$('mode').selectedIndex;
  if(r){
    caption(mode===2?r.en.replace(/[a-z]+(?=[^a-z]*$)/i,'_____'):r.en,550,55,'white');
    if(mode!==1)caption(r.ru,614,34,'#ded9ff');
    ctx.fillStyle='#ffffff30';ctx.fillRect(390,665,500,5);ctx.fillStyle='#ffd989';
    ctx.fillRect(390,665,500*(pos-r.t)/((rows[i+1]?.t??duration)-r.t),5);
  }else caption('English Song 3D Studio',550,48,'white');
  requestAnimationFrame(frame);
}
$('demo').click();requestAnimationFrame(frame);

if(typeof units!=='undefined'){
  units.forEach((unit,i)=>$('unit').append(new Option((i+1)+'. '+unit.title,i)));
  $('useUnit').onclick=()=>{
    const item=units[$('unit').value];
    if(!item){$('unit').focus();return}
    if($('editor').value!==sample&&!units.some(u=>u.lrc===$('editor').value)&&
       !confirm('Заменить текущую разметку? Сохраните её в LRC перед заменой.'))return;
    clearTrack();
    $('editor').value=item.lrc;
    url='media/'+item.track+'.mp3';
    $('track').textContent='Загрузка…';
    audio.onloadedmetadata=()=>{
      reset(audio.duration);audio.playbackRate=+$('speed').value;
      $('track').textContent=item.title+' • '+item.track+'.mp3';
    };
    audio.onerror=()=>{if(url){clearTrack();reset(16);$('track').textContent='Не удалось открыть фонограмму. Проверьте папку media.'}};
    audio.src=url;
  };
}
