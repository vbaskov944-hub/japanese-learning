const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const run=(modules,expr)=>vm.runInNewContext(modules.map(m=>fs.readFileSync('src/n5-'+m+'.js','utf8')).join('\n')+'\n'+expr);
const [words,films,frames]=run(['interactive-art','motion','transform'],'[nxVBank,nxFilmSet,nxFilmSet.flatMap(([,a],i)=>a.flatMap((_,j)=>[0,.25,.5,.75,1].map(f=>nxFilmFrame(i,j,f))))]');
const lines=require('../src/n5-motion-lines.json');
const refs=new Map(lines.map(({ja,kana})=>[ja,kana]));
assert.equal(words.length,20);
assert.equal(films.length,19);
for(const frame of frames)assert(frame&&!/NaN|undefined|Infinity/.test(frame));
for(const [title,group] of films) for(const [ja,k] of group)assert.equal(refs.get(ja),k,ja);
for(const w of words)for(const r of w.rows){
 assert.equal(r.pre+r.part,r.ja);
 assert.equal(refs.get(r.ja),r.kana,r.ja);
 assert(r.ru)
}
for(const [i,f,v] of [[5,5,'行って'],[4,5,'帰って'],[12,6,'しない'],[13,6,'来ない'],[15,3,'よくなかったです']])assert.equal(words[i].rows[f].ja,v)
console.log(words.flatMap(w=>w.rows).length,'forms,',frames.length,'frames');
const models=JSON.parse(fs.readFileSync('src/kana-start.template.html','utf8').split('const writeModels=')[1].split(';')[0]);
Object.assign(models,require('../src/n5-interactive-strokes.json'));
const [pairs,ideos,beats]=run(['sounds'],'[pairs,ideos,beats]');
const keys=require('../src/n5-interactive-lines.json');
for(const [s] of pairs)for(const ch of s)assert(models[ch]?.length,ch);
for(const [s,k,e] of ideos){assert(models[s]?.length,s);assert(keys[e],e)}
for(const [word,ms] of beats){assert(keys[word],word);assert.equal(ms.replaceAll('|',''),keys[word][0])}
console.log(pairs.length,'pairs/groups,',ideos.length,'kanji,',beats.length,'beats');
const [rooms,items,illustrations]=run(['interactive-art','rooms'],'[nxPlaces,nxObjects,Object.keys(nxPlaces).map(k=>nxLocation(k))]');
assert.equal(Object.keys(rooms).length,12);
for(const [k,obj] of Object.entries(rooms)){assert.equal(obj.length,4);for(const id of obj.slice(1)){const v=items[id];assert(keys[v[0]],v[0]);assert(keys[v[5].join('')],v[5])}}
for(const pic of illustrations)assert(pic.includes('<svg')&&!/NaN|undefined/.test(pic));
console.log(illustrations.length,'locations',Object.keys(items).length,'objects')
