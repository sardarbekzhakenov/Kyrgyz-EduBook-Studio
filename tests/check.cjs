// Offline logic checks. Browser layout and audio decoding require smoke.py.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const noop=()=>{};
class Element {
  constructor(){
    this.children=[];this.value='';this.selectedIndex=0;this.textContent='';
    this.classList={add:noop,remove:noop,toggle:noop};
  }
  append(...items){this.children.push(...items)}
  replaceChildren(...items){this.children=items}
  click(){this.onclick()}
  focus(){}
  querySelector(){return null}
  get firstChild(){return this.children[0]}
  getContext(){return new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(obj,k)=>obj[k]||noop})}
}
function run(path){
  const elements={},storage={};
  const document={createElement:()=>new Element(),getElementById:id=>elements[id]??=new Element()};
  const context=vm.createContext({
    document,performance,requestAnimationFrame:noop,confirm:()=>true,Option:Element,
    localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},
    Audio:class{pause(){}removeAttribute(){}load(){}}
  });
  const evaluate=code=>vm.runInContext(code,context);
  evaluate(fs.readFileSync(path,'utf8'));
  return evaluate;
}
const studio=run('studio.js');
assert.equal(studio('rows.length'),5);
assert.equal(studio('parse("A\\nB")[1].t'),10);
assert.equal(studio('parse("[00:03.50]Sky | Небо")[0].ru'),'Небо');
for(const s of ['','[00:20]Late','[00:01]A\nB','[00:02]A\n[00:01]B']){
  assert.throws(()=>studio('parse('+JSON.stringify(s)+')'));
}
assert.equal(studio('clock(61.34,true)'),'01:01.34');
assert.equal(studio('jump(9);frame(1);selected'),2);
assert.equal(studio('repeat=true;running=true;last=1;$("speed").value="1";frame(4001);pos'),8);
const school=run('umk/umk.js');
assert.equal(school('data.lessons.length'),2);
assert.equal(school('$("add").click();data.lessons.length'),3);
assert.equal(school('$("up").click();index'),1);
assert.equal(school('JSON.parse(localStorage.getItem(storageKey)).lessons.length'),3);
assert.throws(()=>school('validate({})'));
assert.throws(()=>school('const bad=blankCourse();bad.lessons[0].hours="-1";validate(bad)'));
school('data.lessons[0].keys="SECRET";render()');
const hasKey='$("paper").children.some(e=>e.textContent==="SECRET")';
assert.ok(school(hasKey));
school('$("view").selectedIndex=1;render()');
assert.ok(!school(hasKey));
assert.equal(school('$("remove").click();data.lessons.length'),2);
console.log('Studio and UMK logic checks passed');
