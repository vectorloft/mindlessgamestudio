const assert=require('node:assert/strict'),{run}=require('./fight-harness.cjs');
const all=Array.from({length:20},(_,i)=>i+1);
function setup(perk,rival=10,hp=50,clock=50000){const a=run(all,false,true,null,true);a.start(rival,perk);a.chargePerk(hp,clock);return a;}
function activate(a){assert(!a.el('special').disabled,'activation unavailable');a.key('w');}
function hit(a){const p=a.probe();a.key(p.hitZone==='body'?'j':'f',p.requiredHand==='left');a.step(290);}
function miss(a){a.cue();const t=a.probe().phaseEnd;a.step(t-a.now()+20)}
const groups=new Set();
for(let i=0;i<=20;i++){
 const a=setup(i);groups.add(a.perkState().group);const before=a.probe();activate(a);
 assert(a.probe().hp>=before.hp&&a.probe().hp<=100);
 assert(a.probe().enemy<=before.enemy&&a.probe().enemy>=0);
 assert(a.probe().rage<=25,'perk consumes charge '+i);
 assert(a.el('special').disabled,'cannot fire twice '+i);
 a.el('pause').onclick();a.step(10000);a.el('resume').onclick();a.step(16);
 assert(a.probe().state==='play');
 a.el('pause').onclick();a.el('restart').onclick();a.el('cinemaSkip').onclick();
 assert.equal(a.probe().rage,0);assert(!a.perkState().busy,'reset '+i);
}
assert.equal(groups.size,4);
console.log('PASS: all 21 abilities spend charge, have a role, cannot immediately re-fire and reset on retry');
let a=setup(1,12);activate(a);a.react();const hp=a.probe().enemy,damage=a.probe().timing.damage;hit(a);assert.equal(a.probe().enemy,hp-damage);hit(a);assert.equal(a.probe().enemy,hp-2*damage);hit(a);assert.equal(a.probe().enemy,hp-3*damage-10);assert(!a.perkState().doubleNext);assert(a.probe().rage<30,'active ability recharges more slowly');
a=setup(16);activate(a);miss(a);assert.equal(a.perkState().armorHits,1);const after=a.probe().hp;assert(after>35);miss(a);assert.equal(a.perkState().armorHits,0);assert(a.probe().hp<after);
a=setup(18);activate(a);assert.equal(a.probe().rage,25);a.step(1400);assert.equal(a.probe().enemy,90);assert.equal(a.el('player').dataset.pose,'guard');
a=setup(2);activate(a);a.step(1500);assert.equal(a.probe().enemy,85);
a=setup(13,12);a.react();const end=a.probe().phaseEnd;activate(a);assert.equal(a.probe().phaseEnd,end+800);for(let i=0;i<5;i++)hit(a);assert.equal(a.probe().counters,5);assert(!a.perkState().extraHits);
console.log('PASS: earned combo bonus, half-charge while active, two-strike armor, differentiated flurries and five-hit opening');
for(const perk of [0,2,8,9,12,18]){
 a=setup(perk,7);a.cue();assert.equal(a.probe().chainLeft,2);activate(a);
 if(perk===9){a.step(a.probe().phaseEnd-a.now()+20);assert.equal(a.probe().phase,'chain-evaded')}
 a.until(()=>a.probe().phase==='wind'&&a.probe().chainLeft===1,6000);
 assert(a.probe().hp===50,'first strike absorbed/interrupted '+perk);
 assert.equal(a.probe().chainLeft,1);
}
console.log('PASS: strike-interrupting abilities preserve remaining opponent combo attacks');
const fresh=run([11],false,true);fresh.el('start').onclick();assert(fresh.el('overlay').innerHTML.includes('rosterCurrentPerk'));fresh.el('rosterCurrentPerk').onclick();assert(fresh.el('overlay').innerHTML.includes('2 / 21 unlocked'));assert(fresh.el('overlay').innerHTML.includes('Defense'));fresh.el('perk0').onclick();assert.equal(fresh.storage['clock-out-equipped-v1'],'0');
const old=run(all);assert(old.rewards.wardrobe(new Set(all),{totals:()=>({perfects:0}),get:()=>({perfects:0})}).find(x=>x.id==='midnight').unlocked);
console.log('PASS: persistent equip choice, earned ability collection count, new endgame outfit supports existing saves');
