const assert=require('node:assert/strict'),{run}=require('./fight-harness.cjs');
const native=run([11,12,9],false,true,null,true,true);
native.start(13);native.cue();
const before=native.probe(),remaining=before.phaseEnd-native.now();
native.visibility(true);native.suspend();native.suspend();
assert.equal(native.probe().state,'pause');
native.step(45000);native.el('resume').onclick();assert.equal(native.probe().state,'pause','hidden resume must not start combat');
native.visibility(false);assert.equal(native.probe().state,'pause','foreground requires explicit resume');
native.el('resume').onclick();
assert(Math.abs(native.probe().phaseEnd-native.now()-remaining)<.01);
assert.equal(native.probe().hp,before.hp);assert.equal(native.probe().left,before.left);assert.equal(native.probe().elapsed,before.elapsed);
// If the OS stalls the WebKit process before delivering the suspend event,
// the first frame back must pause instead of striking the player or advancing timers.
native.jump(60000);assert.equal(native.probe().state,'pause');assert.equal(native.probe().hp,before.hp);assert.equal(native.probe().elapsed,before.elapsed);
native.el('resume').onclick();assert(Math.abs(native.probe().phaseEnd-native.now()-remaining)<.01);
native.win();assert.equal(native.probe().hp,100);
const flash=run([11,12,9],false,true,null,true,true);flash.start(13);flash.cue();const strike=flash.probe();
flash.step(Math.max(0,strike.phaseEnd-flash.now()-80));flash.key(strike.attack==='hook'?'s':strike.attack==='right'?'d':'a');assert.equal(flash.el('game').dataset.perfect,'true');
flash.suspend();flash.step(30000);flash.el('resume').onclick();flash.step(50);assert.equal(flash.el('game').dataset.perfect,'true','perfect-dodge visual must retain its remaining time');flash.step(550);assert.equal(flash.el('game').dataset.perfect,'false');
const ko=run([],true,true,null,true,true);ko.start(11);ko.el('cinemaSkip').onclick();ko.win();
assert.equal(ko.el('game').dataset.cinema,'ko');
ko.visibility(true);ko.suspend();ko.step(30000);ko.visibility(false);
assert.equal(ko.el('game').dataset.cinema,'ko','system interruptions must preserve the KO tableau');
ko.el('cinemaSkip').onclick();assert(ko.el('overlay').innerHTML.includes('NEW ABILITY UNLOCKED'));
console.log('PASS: idempotent iOS suspension, hidden resume protection, stalled frames, paused timing and preserved victory tableau');

// Native scene may be inactive even though WebKit still reports visible.
const overlay=run([11,12,9],false,true,null,true,true);overlay.start(13);overlay.cue();
const initial=overlay.probe(),untilStrike=initial.phaseEnd-overlay.now();
overlay.nativeActive(false);assert.equal(overlay.probe().state,'pause');overlay.step(5000);
overlay.el('resume').onclick();assert.equal(overlay.probe().state,'pause','inactive scene cannot resume behind the system overlay');
overlay.nativeActive(true);overlay.step(5000);assert.equal(overlay.probe().state,'pause','foregrounding must not resume automatically');
overlay.el('resume').onclick();assert.equal(overlay.probe().state,'play');assert(Math.abs(overlay.probe().phaseEnd-overlay.now()-untilStrike)<.01);assert.equal(overlay.probe().hp,initial.hp);
console.log('PASS: native scene activity gates resume independently of document visibility');

// A slow sprite decode or foreground audio hiccup must not turn into Pause
// or consume the player's dodge/counter window.
const hitch=run([11,12,9],false,true,null,true,true);
hitch.start(13);hitch.cue();
for(const delay of [220,1700,4200]){
 const prev=hitch.probe(),leftInPhase=prev.phaseEnd-hitch.now();
 hitch.jump(delay);
 const next=hitch.probe();
 assert.equal(next.state,'play','foreground frame hitch must recover');
 assert.equal(next.phase,prev.phase);
 assert.equal(next.hp,prev.hp);
 assert.equal(next.left,prev.left);
 assert.equal(next.elapsed,prev.elapsed);
 assert(Math.abs(next.phaseEnd-hitch.now()-leftInPhase)<0.01);
 assert.equal(hitch.el('overlay').hidden,true);
}
hitch.react();
const counter=hitch.probe();hitch.jump(2200);
assert.equal(hitch.probe().phase,'open');
assert.equal(hitch.probe().phaseEnd-hitch.now(),counter.phaseEnd-(hitch.now()-2200));
hitch.hits();assert(hitch.probe().enemy<counter.enemy);
console.log('PASS: foreground render hitches preserve combat windows, HP, countdown and counters without a pause overlay');

// Dragging across Pause (or starting a pointer there then dragging) must not
// invoke the pause action. A genuine on-button tap and keyboard click still do.
const p=hitch.el('pause');
const point=(x,y)=>({pointerId:1,pointerType:'touch',isPrimary:true,clientX:x,clientY:y});
p.onclick({detail:1});assert.equal(hitch.probe().state,'play');
p.pointerdown(point(180,180));p.pointermove(point(240,180));p.pointerup(point(180,180));
p.onclick({detail:1});assert.equal(hitch.probe().state,'play');
p.pointerdown(point(180,180));p.pointercancel(point(180,180));p.onclick({detail:1});assert.equal(hitch.probe().state,'play');
p.pointerdown(point(180,180));p.pointerup(point(183,183));p.onclick({detail:1});assert.equal(hitch.probe().state,'pause');
hitch.el('resume').onclick();p.onclick({detail:0});assert.equal(hitch.probe().state,'pause');
console.log('PASS: deliberate Pause tap and accessibility click retained; drag/cancel clicks ignored');

// Decoding priorities stay bounded and stop starting speculative decodes
// when the native phone is in an attack/counter rather than an idle beat.
const warming=run([11,12,9],false,true,null,true,true,null,false,800);
warming.start(13);warming.cue();
const started=warming.artStats().paths.length;
warming.step(Math.max(0,Math.min(500,warming.probe().phaseEnd-warming.now()-1)));
assert.equal(warming.artStats().paths.length,started);
assert(warming.artStats().peak<=1);
console.log('PASS: native sprite prewarming is single-file and avoids active attack windows');
