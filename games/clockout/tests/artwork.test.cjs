const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),base=fs.existsSync(path.join(root,'dist'))?path.join(root,'dist'):root;
const css=fs.readFileSync(path.join(base,'style.css'),'utf8'),html=fs.readFileSync(path.join(base,'index.html'),'utf8');
for(let level=1;level<=20;level++){
 assert(css.includes(`.game[data-level="${level}"]{--rival-art:`),'missing rival art '+level);
 for(const pose of ['guard','jabwind','wind','strike','stun','watch']){
  const sel=`.game[data-level="${level}"] :is(#chef,#practiceRival)[data-pose="${pose}"]`;
  assert(css.includes(sel+'{--waist-x:'),'missing alignment '+level+' '+pose);
 }
}
for(const kind of ['charcoal','wine','workwear','kitchen','tan','athletic']){
 const name='legs-'+kind+'.webp',b=fs.readFileSync(path.join(base,'assets',name));
 assert.equal(b.toString('ascii',8,12),'WEBP');
 assert(css.includes('assets/'+name));
}
assert(fs.statSync(path.join(base,'assets','rookie-extra-poses.webp')).size>0);
assert(html.includes('href="assets/rookie-extra-poses.webp"'));
assert(css.includes('#chef[data-pose="guard"][data-stance="alt"]'));
assert(css.includes('#chef.parry::after'));
console.log('PASS: all 20 rivals and 120 pose alignments, six lower-body illustrations, dedicated alternate and parry art, preload');
