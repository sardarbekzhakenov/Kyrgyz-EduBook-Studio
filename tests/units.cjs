const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const units = vm.runInNewContext(fs.readFileSync('media/units.js', 'utf8')+'\nunits');
const plan = fs.readFileSync('umk-5-class/calendar-plan.csv','utf8').trim().split(/\r?\n/).slice(1);
assert.equal(plan.length,170);
assert.equal(units.length,17);
for(const [index,u] of units.entries()){
  const lines=u.lrc.split('\n');
  assert.equal(lines.length,4);
  lines.forEach((line,i)=>assert.ok(line.startsWith('[00:'+String(i*4).padStart(2,'0')+'.00]')));
  assert.ok(fs.statSync('media/'+u.track+'.mp3').size>0);
  assert.equal(plan[index*10].split(';')[2],u.title);
}
console.log('17 lyric sets mapped to 170 lessons');
