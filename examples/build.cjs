// Run from the repository root with Node.js 18+.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const context = vm.createContext({ URL });
const run = code => vm.runInContext(code, context);
for (const file of ['vendor/qr.js', 'media/sample.js', 'model.js']) {
  run(fs.readFileSync(file, 'utf8'));
}
const book = run('validateBook(exampleBook())');
const lesson = book.lessons[0];
const recording = fs.readFileSync('media/lake.mp3');
assert.equal(lesson.audio, 'data:audio/mpeg;base64,' + recording.toString('base64'));
const lines = lesson.lyrics.split('\n');
assert.equal(lines.length, 4);
const lrc = lines.map((line, i) => '[00:' + String(i * 4).padStart(2, '0') + '.00]' + line).join('\n');
const files = {
  'edubook.json': JSON.stringify(book, null, 2),
  'course.json': JSON.stringify(run('asCourse(exampleBook())'), null, 2),
  'lake.lrc': lrc,
  'lake.svg': run('qrSVG(exampleBook().lessons[0].url)')
};
for (const [name, text] of Object.entries(files)) {
  const path = 'examples/' + name;
  if (process.argv.includes('--check')) {
    assert.equal(fs.readFileSync(path, 'utf8'), text + '\n', name);
  } else {
    fs.writeFileSync(path, text + '\n');
  }
}
console.log('Four classroom examples ready');
