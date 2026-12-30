const assert=require('node:assert/strict'),{run}=require('./fight-harness.cjs');
const all=Array.from({length:20},(_,i)=>i+1);
const effects=a=>a.feedback.filter(e=>['hit','cross','body','heavy','uppercut','block','special','hurt'].includes(e.name));
const strike=(a,wrong=false)=>{
 const p=a.probe(),zone=p.hitZone==='any'?'head':p.hitZone,hand=p.requiredHand==='left';
 a.key((wrong?zone==='head':zone==='body')?'j':'f',hand);
};
const active=a=>a.el('burst').classList.contains('pop');
const shake=a=>a.el('scene').classList.contains('shake');
const hit=run(all,true,true,null,true);hit.start(13);hit.el('cinemaSkip').onclick();hit.react();
let hp=hit.probe().enemy,prior=effects(hit).length,t=hit.now();
strike(hit);assert(hit.probe().enemy<hp,'damage stays on original input clock');
assert(!active(hit)&&!shake(hit));assert.equal(effects(hit).length,prior);
hit.step(33);assert(!active(hit)&&!shake(hit));assert.equal(effects(hit).length,prior);
hit.step(1);assert(active(hit)&&shake(hit));assert.equal(effects(hit).length,prior+1);assert.equal(effects(hit).at(-1).t,t+34);
assert(hit.el('chef').classList.contains('recoil'));
hit.step(310);
assert(!active(hit)&&!shake(hit),'contact effects expire before the next hit');
if(hit.probe().phase!=='open')hit.react();
hp=hit.probe().enemy;prior=effects(hit).length;strike(hit,true);assert.equal(hit.probe().enemy,hp);
assert(!active(hit)&&!hit.el('chef').classList.contains('parry'));
hit.step(34);assert(active(hit)&&!shake(hit));assert(hit.el('chef').classList.contains('parry'));assert.equal(effects(hit).at(-1).haptic,'block');assert.equal(effects(hit).length,prior+1);

const perfect=run(all,false,true,null,true);perfect.start(12);perfect.cue();
const attack=perfect.probe();perfect.step(Math.max(0,attack.phaseEnd-perfect.now()-85));perfect.key(attack.attack==='hook'?'s':attack.attack==='right'?'d':'a');perfect.step(160);
assert(perfect.probe().perfectCounter);for(let i=0;i<2;i++){strike(perfect);perfect.step(290)}
strike(perfect);assert.equal(perfect.el('burst').dataset.impactProfile,'perfect');perfect.step(34);
assert.equal(effects(perfect).at(-1).haptic,'perfect-counter');assert(active(perfect)&&shake(perfect));

const power=run(all,true,true,null,true,false,'female-b');power.start(10,8);power.el('cinemaSkip').onclick();
for(let i=0;i<12&&power.probe().rage<100;i++){power.react();power.hits();power.step(300)}
power.until(()=>power.probe().phase!=='taunt');hp=power.probe().enemy;prior=effects(power).length;
power.key('w');assert.equal(power.probe().enemy,Math.max(0,hp-14));assert.equal(power.el('burst').dataset.impactProfile,'power');assert(!active(power)&&!shake(power));
power.step(150);assert.equal(effects(power).length,prior);assert(!active(power));
power.el('pause').onclick();power.step(2000);assert.equal(effects(power).length,prior);assert(!active(power));
power.el('resume').onclick();power.step(121);assert(!active(power));assert.equal(effects(power).length,prior);
power.step(1);assert(active(power)&&shake(power));assert.equal(effects(power).at(-1).haptic,'uppercut');assert.equal(effects(power).length,prior+1);
assert.equal(power.el('player').dataset.artFrame,'uppercut-contact');
power.step(510);assert(!active(power)&&!shake(power));

const preview=run([],false,true,null,true,false,'male-b');preview.el('pressStart').onclick();preview.el('fighterHome').onclick();preview.el('fighterUppercut').onclick();
preview.el('practiceUppercut').onclick();assert(!preview.el('practiceImpact').classList.contains('pop'));prior=effects(preview).length;
preview.step(271);assert.equal(effects(preview).length,prior);assert(!preview.el('practiceImpact').classList.contains('pop'));
preview.step(1);assert.equal(effects(preview).at(-1).name,'uppercut');assert(preview.el('practiceImpact').classList.contains('pop'));assert.equal(preview.el('practiceRival').dataset.pose,'stun');
preview.step(600);assert(!preview.el('practiceImpact').classList.contains('pop'));preview.el('practiceUppercut').onclick();assert(!preview.el('practiceImpact').classList.contains('pop'));

const reduced=run(all,false,true,null,true,false,'classic',true);reduced.start(13);reduced.react();prior=effects(reduced).length;strike(reduced);
assert(active(reduced));assert.equal(effects(reduced).length,prior+1);assert.equal(parseFloat(reduced.el('burst').style['--impact-delay']),0);

const cancel=run(all,false,true,null,true);cancel.start(13);cancel.react();strike(cancel);prior=effects(cancel).length;cancel.el('pause').onclick();cancel.el('restart').onclick();cancel.step(400);
assert.equal(effects(cancel).length,prior,'restart must discard a queued contact');assert(!active(cancel));
// Regular KO must let the final blow make contact before the cinematic.
const ko=run(all,true,true,null,true);ko.start(11);ko.el('cinemaSkip').onclick();
for(let guard=0;guard<40&&ko.probe().enemy>ko.probe().timing.damage;guard++){
 if(ko.probe().phase!=='open'||ko.probe().combo>=3)ko.react();
 strike(ko);ko.step(290);
}
assert(ko.probe().enemy>0&&ko.probe().enemy<=ko.probe().timing.damage);
if(ko.probe().phase!=='open'||ko.probe().combo>=3)ko.react();
strike(ko);assert.equal(ko.probe().enemy,0);assert(!ko.probe().cinema&&!active(ko));
ko.step(34);assert(active(ko)&&!ko.probe().cinema);
ko.step(105);assert(ko.probe().cinema&&!active(ko));
console.log('PASS: contact-locked visual/audio/haptic cues, distinct block/perfect/power, interruption/resume, repeatable preview, reduced motion, clean restart and full KO contact');

// Repeated taps and drag inputs must not erase the signature strike or its
// pending contact effect while the player is committed to an uppercut.
for(const id of [0,8,12]){
 const a=run(all,false,true,null,true);a.start(10,id);a.chargePerk();a.key('w');
 const enemyAfter=a.probe().enemy,initial=effects(a).length;
 a.step(70);a.gesture(-80,0);a.key('s');a.key('f');a.step(202);
 assert.equal(a.el('player').dataset.artFrame,'uppercut-contact');
 assert.equal(effects(a).length,initial+1);assert.equal(effects(a).at(-1).name,'uppercut');
 a.gesture(80,0);a.key('d');a.step(200);
 assert.equal(a.el('player').dataset.punchKind,'power');assert.equal(a.el('player').dataset.drag||'','');assert.equal(a.probe().enemy,enemyAfter);
}
for(const id of [7,20]){
 const a=run(all,false,true,null,true);a.start(10,id);a.chargePerk();a.cue();
 a.step(a.probe().phaseEnd-a.now()-140);assert(a.el('special').disabled,'non-interrupting perk cannot start a contact that would be cut off by incoming strike');
 a.key('w');assert.equal(a.probe().rage,100);
 a.key(a.probe().attack==='hook'?'s':a.probe().attack==='right'?'d':'a');a.step(160);
 assert.equal(a.probe().phase,'open');a.key('w');assert(a.probe().rage<100);a.step(272);assert.equal(effects(a).at(-1).name,'uppercut');
}
console.log('PASS: uppercut input commitment, contact safety, and non-interrupting power activation timing');

const ready=run(all,false,true,null,true);ready.start(12,0);ready.react();ready.chargePerk();
const readyCount=()=>ready.feedback.filter(e=>e.name==='ready').length,firstReady=readyCount();
strike(ready);ready.step(290);strike(ready);ready.step(290);
assert.equal(readyCount(),firstReady,'brief contact lock cannot repeatedly buzz for the same full meter');
console.log('PASS: one ready haptic per charged meter');
