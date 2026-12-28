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
for(let level=1;level<=20;level++){
 const blockRule=css.match(new RegExp('\\.game\\[data-level="'+level+'"\\]\\{--block-art:url\\("assets/([^"]+)"\\);--block-pos:([^;]+);--block-waist:([^;]+);--block-span:([^;]+);--block-top:([^;}]+)'));
 assert(blockRule,'missing dedicated block drawing '+level);
 assert(fs.existsSync(path.join(base,'assets',blockRule[1])),'missing block atlas '+level);
 assert(parseFloat(blockRule[4])>45,'narrow block waist '+level);
}
assert(css.includes('#chef[data-hand="left"]'));
const js=fs.readFileSync(path.join(base,'game.js'),'utf8');
assert(js.includes("chef.dataset.hand=dir?attack:(punchHand++%2?'left':'right')"));
assert(js.includes("phaseEnd-now-95"),'block pose should clear before attack');
console.log('PASS: all 20 dedicated defensive poses, both attack hands and short visual-only block windows');
for(let level=1;level<=20;level++){
 const rule=css.match(new RegExp('\\.game\\[data-level="'+level+'"\\]\\{--block-art:[^}]*--block-stretch:([0-9.]+)'));
 assert(rule&&Number(rule[1])>=1&&Number(rule[1])<=1.55,'missing block width correction '+level);
}
assert(css.includes('transform:scaleX(var(--block-stretch,1))'));
assert(css.includes('calc(var(--block-span) * var(--block-stretch,1))'));
assert(!js.includes('void b.offsetWidth')&&!js.includes('void chef.offsetWidth'));
assert(js.includes('prewarmBlock(level)'));
assert(!html.includes('rel="preload" as="image" href="assets/rival-blocks-'));
console.log('PASS: per-rival block proportions, grounded waist, asynchronous current-rival preload and layout-free impact restart');
