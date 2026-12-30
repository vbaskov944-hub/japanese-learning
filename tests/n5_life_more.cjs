const assert=require('node:assert/strict');
const old=require('../src/n5-life.json'), extra=require('../src/n5-additional-life.json'), lines=require('../src/n5-interactive-lines.json');
const all=old.concat(extra);
assert.equal(extra.length,30);
for(const key of [a=>a.id,a=>a.title,a=>a.steps.map(s=>s.ja).join('/')])
 assert.equal(new Set(all.map(key)).size,all.length);
for(const a of extra){
 assert(a.steps.length>=3&&a.unit<=24&&a.unit>0&&a.goal&&/^[a-z]+-\d+$/.test(a.id));
 assert(old.some(x=>x.scene===a.scene&&x.group===a.group));
 for(const s of a.steps){
  const options=s.choices||s.answers.map(a=>a.ja);
  assert(options[s.correct]&&options.length===3&&new Set(options).size===3);
  assert(s.why&&s.task);
  for(const v of [s,...s.answers||[]]){
   assert.deepEqual(lines[v.ja].slice(0,2),[v.kana,v.ru],v.ja);
   assert(lines[v.ja][2]);
  }
 }
}
console.log(all.length,'situations;',extra.flatMap(x=>x.steps).length,'new steps');
