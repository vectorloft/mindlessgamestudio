const assert=require('node:assert/strict'),{run}=require('./fight-harness.cjs');
const all=Array.from({length:20},(_,i)=>i+1);
const make=id=>{const a=run(all,false,true,null,true);a.start(id);return a};
const strike=a=>{const p=a.probe();a.key(p.hitZone==='body'?'j':'f',p.requiredHand==='left')};
// Attack-specific commitment time is the same displayed and enforced clock.
// The fast engineering rival's hooks are slower/readable compared with its
// directional strikes, not random or invisible reaction punishments.
const sprint=make(8),reads={};
for(let i=0;i<3;i++){
 sprint.cue();const p=sprint.probe();
 reads[p.attack]=p.timing.evade;
 sprint.step(p.phaseEnd-sprint.now()-p.timing.evade-1);
 assert.equal(sprint.el('game').dataset.tell,'prepare');
 sprint.step(1);assert.equal(sprint.el('game').dataset.tell,'commit');
 sprint.react();
 sprint.until(()=>sprint.probe().phase==='idle');
}
assert(reads.left<reads.hook&&reads.right<reads.hook);
assert(reads.hook-reads.left>=50);
// A short fast tell must not grant an oversized perfect-dodge bonus.
for(const [remaining,perfect] of [[140,false],[70,true]]){
 const a=make(8);a.cue();const p=a.probe();
 a.step(p.phaseEnd-a.now()-remaining);
 a.key(p.attack==='right'?'d':p.attack==='hook'?'s':'a');
 assert.equal(a.probe().perfectCounter,perfect);
}
// Counter pattern is deterministic and publicly marked on the HUD before
// each strike. Mid-level rivals challenge different aim sequences.
for(const [id,expected] of [[8,['head','head','body']],[5,['head','body','body']],[6,['body','body','head']]]){
 const a=make(id);a.react();
 for(let j=0;j<3;j++){
  const p=a.probe();assert.equal(p.phase,'open');assert.equal(p.hitZone,expected[j]);assert.equal(a.el('game').dataset.target,expected[j]);
  const before=p.enemy;strike(a);assert(a.probe().enemy<before);
  if(j<2)a.step(275);
 }
}
// The Auditor's mirrored attack requires alternate hands starting with the
// second counter, before the general late-game hand-switching rule.
const auditor=make(7);auditor.react();
const first=auditor.probe().requiredHand;assert.notEqual(first,'any');strike(auditor);auditor.step(275);
assert.equal(auditor.probe().requiredHand,first==='left'?'right':'left');
assert.equal(auditor.el('game').dataset.counterHand,auditor.probe().requiredHand);
const health=auditor.probe().enemy;
auditor.key(auditor.probe().hitZone==='body'?'j':'f',first==='left');assert.equal(auditor.probe().enemy,health);
// Early drag remains generous. Mid/late drags cannot get the same free early
// hold, but an intentional pull inside each grace window still succeeds.
function held(id,early,success){
 const a=make(id);a.cue();const p=a.probe(),hp=p.hp;
 a.step(p.phaseEnd-a.now()-p.timing.evade-early);
 const [x,y]=p.attack==='hook'?[160,390]:p.attack==='right'?[245,300]:[75,300];
 a.pointerEvent('pointerdown',160,300);a.pointerEvent('pointermove',x,y);
 assert.equal(a.probe().phase,'wind');
 a.step(p.phaseEnd-a.now()+16);
 if(success){assert.equal(a.probe().hp,hp);assert(!a.probe().perfectCounter)}else assert(a.probe().hp<hp);
}
held(12,90,true);held(8,90,false);held(8,60,true);held(10,75,false);held(10,40,true);
// No change to novice target coaching: explicitly timed lessons stay open.
const beginner=run([11,12,9],false,true);beginner.start(13);beginner.react();
assert.equal(beginner.probe().phaseEnd,Infinity);assert.equal(beginner.probe().hitZone,'head');
beginner.step(5000);assert.equal(beginner.probe().phase,'open');
strike(beginner);assert.equal(beginner.probe().hitZone,'body');
console.log('PASS: attack-specific visible commit clocks, deterministic rival target sequences, mirrored counters, tiered held-dodge grace and untimed learning');
