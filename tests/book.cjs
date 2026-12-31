const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const source=f=>fs.readFileSync(f,'utf8');
class El{
  constructor(){
    this.children=[];this.classList={toggle(){}};
    this.selectedIndex=0;this.textContent='';
  }
  append(el){this.children.push(el)}
  replaceChildren(){this.children=[]}
  insertAdjacentHTML(_,html){this.markup=html}
  get lastElementChild(){return this.children.at(-1)}
  focus(){}
  get text(){return [this.textContent,...this.children.map(c=>c.text)].join(' ')}
}
const ids={tabs:new El()};
ids.tabs.children=[new El(),new El(),new El()];
const scope=vm.createContext({URL,document:{getElementById:k=>ids[k]??=new El(),createElement:()=>new El()},
  window:{addEventListener(){}},setTimeout(){},clearTimeout(){},confirm:()=>true});
const run=s=>vm.runInContext(s,scope);
for(const path of ['vendor/qr.js','media/sample.js','model.js','book.js'])run(source(path));
assert.equal(run('book.lessons.length'),2);
assert.equal(run('current().audio.split(",")[1]'),fs.readFileSync('media/lake.mp3').toString('base64'));
assert.throws(()=>run('link("javascript:alert(1)")'));
assert.throws(()=>run('link("https://user:pass@example.com")'));
assert.throws(()=>run('validateBook({...book,lessons:[]})'));
assert.throws(()=>run('validateBook({...book,lessons:[{...chapter(),image:"data:text/html;base64,WA=="}]})'));
run('current().keys="teacher-only";current().audio="data:audio/wav;base64,AA==";current().url="https://example.org/көл";book=validateBook(JSON.parse(JSON.stringify(book)))');
for(let m=0;m<3;m++){
  run('publish(by("paper"),book,'+m+')');
  assert.equal(ids.paper.text.includes('teacher-only'),m===2);
  assert.ok(ids.paper.text.includes('Lake and sky'));
}
run('by("add").onclick();by("up").onclick();by("copy").onclick();by("remove").onclick()');
assert.equal(run('book.lessons.length'),3);
assert.equal(run('book.lessons[0].audio'),'data:audio/wav;base64,AA==');
const converted=run('asCourse(book)');
const umk=source('umk/umk.js').split('try{\n  const saved=')[0];
assert.equal(vm.runInNewContext(umk+'\nvalidate(input).lessons.length',{input:converted}),3);
assert.equal(converted.lessons[0].keys,'teacher-only');
assert.ok(converted.lessons[0].theory.includes('Blue lake'));
assert.ok(run('qrSVG("https://example.org").includes("<path")'));
console.log("Book, editions, validation, attachments and UMK transfer passed");
