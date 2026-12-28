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
assert(!css.includes('--block-stretch'),'block art must not use horizontal stretching');
assert(css.includes('width:var(--block-cell-width,100%)'));
assert(css.includes('height:100%;\n  aspect-ratio:1;'));
assert(css.includes('transform:translateX(calc(-1 * var(--block-waist)))'));
assert(css.includes('--block-cell-width:150%;--block-cell-factor:1.5'),'rectangular HR rig needs a square art box');
assert(css.includes('calc(var(--block-span) * var(--block-cell-factor,1))'));
assert(!js.includes('void b.offsetWidth')&&!js.includes('void chef.offsetWidth'));
assert(js.includes('prewarmBlock(level)'));
assert(!html.includes('rel="preload" as="image" href="assets/rival-blocks-'));
console.log('PASS: natural square block artwork, rectangular-rig correction, grounded waist, asynchronous current-rival preload and layout-free impact restart');
const vm=require('node:vm'),cinemaContext={window:{}};vm.runInNewContext(fs.readFileSync(path.join(base,'cinema.js'),'utf8'),cinemaContext);
const themes=cinemaContext.window.ClockKnockoutThemes;
assert.equal(Object.keys(themes).length,20);
const combinations=new Set();
for(let level=1;level<=20;level++){
 const [x,y,...icons]=themes[level];
 assert(x>=35&&x<=70&&y>=5&&y<=30,'dazed orbit anchor '+level);
 assert.equal(icons.length,3);
 assert.equal(new Set(icons).size,3);
 combinations.add(icons.join('|'));
}
assert.equal(combinations.size,20,'each rival has a distinct KO theme');
assert(html.includes('id="koOrbit" hidden'));
assert(css.includes('@keyframes knockout-orbit'));
assert(css.includes('@keyframes knockout-settle'));
assert(!css.includes('@keyframes cinema-stagger{'));
assert(js.includes('win?Infinity:1100'));
console.log('PASS: all twenty themed victory emblems and in-ring knockout tableau');
