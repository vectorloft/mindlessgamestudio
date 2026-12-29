const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{run}=require('./fight-harness.cjs');
const all=Array.from({length:20},(_,i)=>i+1);
for(const id of ['classic','female-a','female-b','male-b']){
 const art=fs.readFileSync(path.join(__dirname,'../assets/uppercut-'+id+'.webp'));
 assert.equal(art.toString('ascii',8,12),'WEBP');
 assert(art[20]&16,'transparent art');
 assert.equal(art.readUIntLE(24,3)+1,1536);
 assert.equal(art.readUIntLE(27,3)+1,1920);
 const preview=run([],false,true,null,true,false,id);
 preview.el('pressStart').onclick();preview.el('fighterHome').onclick();preview.el('fighterUppercut').onclick();
 assert(preview.el('overlay').innerHTML.includes('POWER UPPERCUT'));
 assert(!preview.el('overlay').innerHTML.includes('USE YOUR PERK'));
 preview.el('practiceUppercut').onclick();
 const p=preview.el('practicePlayer');
 assert.equal(p.dataset.artFrame,'uppercut-load');
 preview.step(272);assert.equal(p.dataset.artFrame,'uppercut-contact');
 preview.step(128);assert.equal(p.dataset.artFrame,'uppercut-rise');
 preview.step(360);assert.equal(p.dataset.artFrame,'punch-guard');
 preview.step(90);assert.equal(p.dataset.pose,'guard');
 preview.el('practiceUppercut').onclick();assert.equal(p.dataset.artFrame,'uppercut-load');
 preview.el('practiceSkip').onclick();preview.step(500);
 assert(preview.el('overlay').innerHTML.includes('CHOOSE <span>FIGHTER'));
 assert.equal(preview.probe().state,'menu');
 const fight=run(all,false,true,null,true,false,id);fight.start(10,8);
 for(let i=0;i<12&&fight.probe().rage<100;i++){fight.react();fight.hits();fight.step(300)}
 fight.until(()=>fight.probe().phase!=='taunt');const before=fight.probe().enemy;
 fight.key('w');assert.equal(fight.probe().enemy,Math.max(0,before-14));
 assert.equal(fight.el('player').dataset.hand,'right');
 assert.equal(fight.el('player').dataset.artFrame,'uppercut-load');
 assert.equal(parseFloat(fight.el('burst').style['--impact-delay']),272);
 fight.step(272);assert.equal(fight.el('player').dataset.artFrame,'uppercut-contact');
 assert.equal(fight.el('burst').style['--impact-x'],fight.probe().punchAim.impact[0].toFixed(2)+'%');
 const aim=fight.solvePunch('right','head',.66,-.24,true);
 assert(Math.hypot(aim.contact[0]-.66,aim.contact[1]+.24)<.09,JSON.stringify(aim));
 const frames=new Set();
 for(let ms=0;ms<780;ms+=10){const sample=fight.spinSample(ms,aim);frames.add(sample.k);assert(sample.v.every(Number.isFinite));if(ms>=280&&ms<=490){assert(sample.fist);assert(Math.abs(sample.fist[0]-aim.contact[0])<.003,JSON.stringify({id,ms,sample,aim}))}}
 assert(frames.size>=19,'full pose sequence '+id);
 const hit=fight.spinSample(272,aim);assert(Math.hypot(hit.fist[0]-aim.contact[0],hit.fist[1]-aim.contact[1])<.012,'aligned contact '+id);

 fight.step(128);assert.equal(fight.el('player').dataset.artFrame,'uppercut-rise');
 fight.step(360);assert.equal(fight.el('player').dataset.artFrame,'punch-guard');
 fight.step(35);assert.equal(fight.el('player').dataset.pose,'guard');
}
const ko=run(all,true,true,null,true);ko.start(12,0);ko.el('cinemaSkip').onclick();
for(let i=0;i<20&&ko.probe().enemy>12;i++){ko.react();ko.hits(1);ko.step(300)}
assert(ko.probe().enemy>0&&ko.probe().enemy<=12);assert.equal(ko.probe().rage,100);
ko.until(()=>ko.probe().phase!=='taunt');ko.key('w');
assert.equal(ko.probe().enemy,0);assert(!ko.probe().cinema);
ko.step(400);assert.equal(ko.el('player').dataset.artFrame,'uppercut-rise');assert(!ko.probe().cinema);
ko.step(390);assert.equal(ko.el('game').dataset.cinema,'ko');
console.log('PASS: all four 20-pose centerline uppercuts, shared subframe interpolation, repeatable preview, gear-compatible transparent atlases, synced contact and uncut KO follow-through');
