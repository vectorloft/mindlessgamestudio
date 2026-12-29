const fs=require('fs'),vm=require('vm'),assert=require('assert'); const gamePath=require('path').join(__dirname,'../game.js'); const source=fs.readFileSync(gamePath,'utf8').replace(/requestAnimationFrame\(frame\)\}\)\(\);\s*$/, 'window.__probe=()=>({level,phase,phaseEnd,attack,round,hp,enemy,rage,left,elapsed:performanceStats.elapsed,tauntCount,tauntEnd,tauntDuration,combo,chainLeft,chainTotal,hitZone,requiredHand:requiredHand(),handLesson,learnHands,equipped,perfectCounter,signatureUsed,signatureActive:signatureActive?.[0],timing:timing(),teaching:teaching(),state,cinema:!!cinema,punchAim});window.__solvePunch=(hand,zone,x,y,power=false)=>solvePunchAim(PUNCH_ART[power?"power":hand+"-"+zone],x,y,power);requestAnimationFrame(frame)})();');
function run(initial=[],cinematics=false,touch=false,fixedDate=null){let t=0,cb,timers=[],geometryReads=0;const storage={'clock-out-cleared-v1':JSON.stringify(initial)},els={},handlers={},buttons=['left','duck','punch','right'].map(action=>({dataset:{action},classList:{toggle(){}},addEventListener(){}}));
function el(id){return els[id]??=({id,style:{setProperty(k,v){this[k]=v}},dataset:{pose:'guard'},parentElement:{getBoundingClientRect:()=>({left:20,top:100,width:350,height:500})},innerHTML:'<button id="start">CHOOSE A FIGHT</button>',hidden:false,classList:{add(k){this[k]=true},remove(k){this[k]=false},contains(k){return !!this[k]},toggle(k,v){this[k]=!!v}},addEventListener(k,v){this[k]=v},setPointerCapture(){},getBoundingClientRect(){geometryReads++;if(id==='targetMarker')return {left:170,top:els.game?.dataset.target==='body'?270:135,width:70,height:70};if(id==='targetAnchor')return {left:170,top:els.game?.dataset.target==='body'?270:135,width:70,height:70};if(id==='game')return {left:0,top:0,width:390,height:844};return {left:45,top:100,width:300,height:300}}})}
const doc={getElementById:el,querySelectorAll:()=>buttons,addEventListener:(k,v)=>handlers[k]=v};const TestDate=class extends Date{constructor(...a){super(...(a.length?a:fixedDate?[fixedDate]:[]))}};const context=vm.createContext({Date:TestDate,document:doc,localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},window:{addEventListener(){}},matchMedia:()=>({matches:!touch}),performance:{now:()=>t},requestAnimationFrame:x=>cb=x,setTimeout:(fn,d)=>{const id={fn,end:t+d};timers.push(id);return id},clearTimeout:id=>{timers=timers.filter(a=>a!==id)},navigator:{},console});vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../cinema.js'),'utf8'),context);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../records.js'),'utf8'),context);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../overtime.js'),'utf8'),context);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../rewards.js'),'utf8'),context);vm.runInContext(source,context);
function step(ms){const end=t+ms;while(t<end){t=Math.min(t+16,end);cb(t);if(!cinematics&&el('game').dataset.cinema)el('cinemaSkip').onclick();let fire=timers.filter(a=>a.end<=t);timers=timers.filter(a=>a.end>t);fire.forEach(a=>a.fn())}}
function key(k,shiftKey=false){handlers.keydown({key:k,shiftKey,preventDefault(){}});handlers.keyup({key:k})}
function until(fn,ms=12000){let n=0;while(!fn()&&n<ms){step(25);n+=25}assert(fn(),'timed out: '+el('callout').textContent+'; '+el('chef').dataset.pose)}
const probe=()=>context.window.__probe();
function cue(){until(()=>probe().phase==='wind'&&!probe().cinema)}
function react(){let count=0;do{cue();if(!probe().teaching){const p=probe();step(Math.max(0,p.phaseEnd-t-p.timing.evade+35))}const a=probe().attack;key(a==='hook'?'s':a==='right'?'d':'a');step(160);count++;assert(count<=5,'too many defenses: '+JSON.stringify(probe()))}while(probe().phase!=='open');return count}
function hits(n=3,delay=290){for(let i=0;i<n&&probe().phase==='open'&&probe().enemy>0;i++){key(probe().hitZone==='body'?'j':'f',probe().requiredHand==='left'||(probe().requiredHand==='any'&&i%2===0));step(delay)}}
function start(id,perk){el('start').onclick();if(id<=7||id>=18)el('sideTab').onclick();if(perk!==undefined){el('rosterAbilities').onclick();el('perk'+perk).onclick();el('loadStart').onclick()}assert(el('fight'+id).onclick,'fight locked '+id);el('fight'+id).onclick();if(!cinematics)el('cinemaSkip').onclick()}
function win(){for(let i=0;i<20&&probe().enemy>0&&probe().state==='play';i++){react();hits();step(300)}step(cinematics?1800:500);assert.equal(probe().enemy,0,JSON.stringify(probe()))}
function pointerEvent(type,x,y,id=1,opts={}){el('game')[type]({pointerId:id,pointerType:'touch',isPrimary:id===1,button:0,clientX:x,clientY:y,target:{closest:()=>null},...opts})}
function gesture(dx=0,dy=0,move=true){pointerEvent('pointerdown',160,300);if(move)pointerEvent('pointermove',160+dx,300+dy);pointerEvent('pointerup',160+dx,300+dy)}
return{el,step,key,until,cue,react,hits,start,win,storage,pointerEvent,gesture,probe,now:()=>t,geometryReads:()=>geometryReads,rewards:context.window.ClockRewards,solvePunch:context.window.__solvePunch}}

const corporate=[11,12,9,13,8,14,15,16,17,10],side=[1,2,3,4,5,6,7,18,19,20],all=[...corporate,...side];
for(const track of [corporate,side]){
 let prior;for(const id of track){const a=run(all);a.start(id);const p=a.probe().timing;if(prior){assert(p.wind<prior.wind);assert(p.open<prior.open);assert(p.evade<prior.evade);assert(p.hit>=prior.hit);assert(p.damage<=prior.damage)}prior=p;a.win();assert.equal(a.probe().hp,100,'perfect timing should avoid all damage on '+id);console.log('PASS: fair, beatable progressively harder rival',id)}
}
const first=run([],false,true);first.start(11);first.cue();assert(!first.el('coach').hidden);first.gesture(-80,0);first.step(160);assert.equal(first.probe().phase,'open');first.win=function(){};
for(let i=0;i<15&&first.probe().enemy>0;i++){if(first.probe().phase!=='open')first.react();first.hits();first.step(300)}
first.step(500);assert.equal(first.storage['clock-out-equipped-v1'],'11');assert(first.el('overlay').innerHTML.includes('NEW ABILITY UNLOCKED'));assert(!first.el('overlay').innerHTML.includes('PERK UNLOCKED ·'));first.el('resultEquip').onclick();assert(first.el('overlay').innerHTML.includes('ABILITIES'));first.el('perk0').onclick();first.el('loadStart').onclick();first.el('next').onclick();first.el('cinemaSkip').onclick();assert.equal(first.probe().level,12);assert.equal(first.probe().equipped,0);assert(first.el('overlay').hidden);console.log('PASS: first clear, explicit ability screen, persistent selection and direct next fight');
const early=run(all);early.start(10);early.cue();const p=early.probe();early.key(p.attack==='hook'?'s':p.attack==='right'?'d':'a');assert.equal(early.probe().phase,'wind');early.step(p.phaseEnd+100);assert(early.probe().hp<100);assert(early.el('coach').hidden);console.log('PASS: early dodge does not cancel attack; later warnings hidden');
const precision=run(all);precision.start(12);precision.cue();let strike=precision.probe();precision.step(Math.max(0,strike.phaseEnd-precision.now()-90));precision.key(strike.attack==='hook'?'s':strike.attack==='right'?'d':'a');assert(precision.probe().perfectCounter);assert.equal(precision.el('game').dataset.perfect,'true');precision.step(160);assert.equal(precision.probe().phase,'open');let beforeCombo=precision.probe().enemy;precision.hits();assert.equal(beforeCombo-precision.probe().enemy,3*precision.probe().timing.damage+2);assert.equal(precision.el('game').dataset.finisher,'true');console.log('PASS: last-moment dodge, capped perfect finisher bonus and visual response');
for(const id of all){const a=run(all);a.start(id);let observed=false;for(let i=0;i<20&&a.probe().enemy>0;i++){a.react();observed ||= a.probe().signatureUsed;a.hits();a.step(300)}assert(observed,'missing desperation attack '+id);assert.equal(a.probe().enemy,0);assert.equal(a.probe().hp,100);}console.log('PASS: all 20 last-stand profiles trigger and are dodgeable');
const target=run(all);target.start(13);target.react();const initial=target.probe().enemy;target.key(target.probe().hitZone==='head'?'j':'f');assert.equal(target.probe().enemy,initial);assert(target.el('chef').classList.contains('parry'));assert(target.el('taunt').hidden,'blocked reaction must not interrupt a counter');target.step(290);target.key(target.probe().hitZone==='head'?'f':'j');assert(target.probe().enemy<initial);console.log('PASS: wrong hit area gets blocked without interrupting the next counter');
const dialogue=run(all,false,true);dialogue.start(12);for(let i=0;i<8&&dialogue.probe().phase!=='taunt';i++){dialogue.react();dialogue.hits();dialogue.step(350)}dialogue.until(()=>dialogue.probe().phase==='taunt',5000);let frozen=dialogue.probe();assert.equal(dialogue.el('taunt').hidden,false);assert(dialogue.el('tauntLine').textContent.includes('DENIED'));assert(frozen.tauntDuration>=2800);assert(frozen.tauntEnd-dialogue.now()>=1800);assert.equal(dialogue.el('targetMarker').hidden,true);assert.equal(dialogue.el('special').disabled,true);dialogue.gesture();dialogue.gesture(-80,0);dialogue.key('w');dialogue.step(1000);assert.equal(dialogue.probe().phase,'taunt');assert.equal(dialogue.probe().hp,frozen.hp);assert.equal(dialogue.probe().enemy,frozen.enemy);assert.equal(dialogue.probe().rage,frozen.rage);assert.equal(dialogue.probe().left,frozen.left);assert.equal(dialogue.probe().elapsed,frozen.elapsed);dialogue.el('pause').onclick();dialogue.step(5000);assert.equal(dialogue.probe().state,'pause');dialogue.el('resume').onclick();dialogue.step(500);assert.equal(dialogue.probe().phase,'taunt');dialogue.until(()=>dialogue.probe().phase==='idle');assert(dialogue.el('taunt').hidden);assert(Math.abs(dialogue.probe().left-frozen.left)<25);dialogue.win();assert(dialogue.probe().tauntCount<=2);console.log('PASS: readable milestone taunt, frozen fight clock and inputs, pause/resume, automatic return to combat');
const mobile=run(all,false,true);mobile.start(13);mobile.react();let h=mobile.probe().enemy;const expected=mobile.probe().hitZone;mobile.pointerEvent('pointerdown',200,expected==='body'?310:150);mobile.pointerEvent('pointerup',200,expected==='body'?310:150);assert(mobile.probe().enemy<h);console.log('PASS: iPhone hit area tap resolves intended target');
const lesson=run([11,12,9],false,true);lesson.start(13);lesson.react();assert.equal(lesson.probe().hitZone,'head');assert.equal(lesson.probe().phaseEnd,Infinity);assert(!lesson.el('targetMarker').hidden);assert(lesson.el('coach').textContent.includes('glowing head'));lesson.step(7000);assert.equal(lesson.probe().phase,'open');lesson.pointerEvent('pointerdown',190,170);lesson.pointerEvent('pointerup',190,170);assert.equal(lesson.probe().hitZone,'body');assert(lesson.el('coach').textContent.includes('glowing body'));lesson.step(300);lesson.pointerEvent('pointerdown',200,310);lesson.pointerEvent('pointerup',200,310);assert.equal(lesson.storage['clock-out-targeting-v2'],'done');assert(Number.isFinite(lesson.probe().phaseEnd));assert(lesson.el('coach').hidden);console.log('PASS: visible touch target, untimed head and body lesson, learned state persisted');
const power=run(all);power.start(10,8);for(let i=0;i<12&&power.probe().rage<100;i++){power.react();power.hits();power.step(300)}assert.equal(power.probe().rage,100);power.until(()=>power.probe().phase!=='taunt');let before=power.probe().enemy;power.key('w');assert.equal(power.probe().enemy,before-14);assert.equal(power.probe().rage,0);assert.equal(power.el('player').dataset.punchKind,'power');power.step(75);assert.equal(power.el('player').dataset.artFrame,'uppercut-contact');console.log('PASS: high-tier perk capped at 14 damage with a distinct uppercut animation');
const health=run(all);health.start(10);health.until(()=>health.probe().hp<=60,20000);assert.equal(health.el('game').dataset.health,'worn');health.until(()=>health.probe().hp<=25,30000);assert.equal(health.el('game').dataset.health,'critical');console.log('PASS: injury phases follow life bar');
// Native practice uses touchend; model a finger landing, drifting, and lifting.
function lessonTouch(a,x,y,dx=0,dy=0){const t={identifier:1,clientX:x,clientY:y},e={touches:[t],changedTouches:[t],target:{closest:s=>s==='.practice-art'},cancelable:true,preventDefault(){}};a.el('game').touchstart(e);a.el('game').touchmove(e);a.el('game').touchend({...e,touches:[],changedTouches:[{...t,clientX:x+dx,clientY:y+dy}]});}
for(const saved of [[],[11]]){
 const practice=run(saved,false,true);practice.el('pressStart').onclick();practice.el('howHome').onclick();practice.el('trainingStart').onclick();
 for(const [dx,dy] of [[-80,0],[80,0],[0,80]]){lessonTouch(practice,190,300,dx,dy);practice.step(450)}
 lessonTouch(practice,100,300,28,30);practice.step(450);lessonTouch(practice,290,300,-32,25);practice.step(450);
 assert(practice.el('overlay').innerHTML.includes('practiceCounterLeft'),'counter controls absent');
 lessonTouch(practice,100,300,40,30);assert.equal(practice.el('practiceCounterCount').textContent,'1 / 3');
 lessonTouch(practice,100,300);assert.equal(practice.el('practiceCounterCount').textContent,'1 / 3','same hand should not count');
 assert.equal(practice.el('practiceCounterRight').dataset.next,'true');
 practice.el('practiceCounterRight').onclick();assert.equal(practice.el('practiceCounterCount').textContent,'2 / 3');
 lessonTouch(practice,100,300,55,10);practice.step(450);
 if(saved.length){lessonTouch(practice,190,300,0,-80);practice.step(450)}
 assert(practice.el('overlay').innerHTML.includes('READY TO FIGHT?'));
}
console.log('PASS: iPhone six/seven lesson tutorial, touch drift, explicit side controls and completion');
const ot=run([11,12,9]);ot.el('overtimeHome').onclick();ot.el('otStart').onclick();ot.el('cinemaSkip').onclick();assert.equal(ot.el('game').dataset.overtime,'true');ot.win();assert(ot.el('overlay').innerHTML.includes('NEXT FIGHT'));assert(!ot.storage['clock-out-records-v1']);ot.el('otContinue').onclick();ot.el('cinemaSkip').onclick();assert.equal(ot.probe().level,12);ot.el('pause').onclick();ot.el('pauseMenu').onclick();assert(ot.el('overlay').innerHTML.includes('FINAL SCORE'));console.log('PASS: overtime mode persists, advances, and preserves career');
const dailyDate=Array.from({length:44},(_,i)=>new Date(2026,11,1+i,12)).find(d=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)%11===0);
const daily=run([],false,false,dailyDate.toISOString());daily.el('dailyHome').onclick();daily.el('dailyStart').onclick();daily.el('cinemaSkip').onclick();assert.equal(daily.el('game').dataset.daily,'true');daily.win();assert(daily.storage['clock-out-rewards-v1']);assert.equal(daily.rewards.stats(dailyDate).total,1);assert(!daily.storage['clock-out-records-v1']);console.log('PASS: daily reward and career separation');
const pauseTest=run([]);pauseTest.start(11);pauseTest.cue();pauseTest.el('pause').onclick();pauseTest.step(30000);pauseTest.el('resume').onclick();pauseTest.win();assert(JSON.parse(pauseTest.storage['clock-out-records-v1'])[11].bestMs<30000);console.log('PASS: pause does not count toward fight clock or records');
for(const id of all){
 const a=run(all);a.start(id);const hands=new Set();
 for(let i=0;i<12&&hands.size<2;i++){
  a.cue();const first=a.probe();
  hands.add(a.el('chef').dataset.hand);
  if(first.attack==='left'||first.attack==='right')assert.equal(a.el('chef').dataset.hand,first.attack);
  a.react();
  if(id===11||a.probe().phaseEnd===Infinity)a.hits();
  a.step(250);
 }
 assert(hands.has('left')&&hands.has('right'),'both attack hands not observed in rival '+id);
}
console.log('PASS: both punch hands observed in every rival’s existing attack sequence');

const fluid=run(all,false,true);fluid.start(13);fluid.react();
assert.equal(fluid.probe().phase,'open');
const geom=fluid.geometryReads();fluid.step(1000);
const delta=fluid.geometryReads()-geom;
assert(delta<=64,'aim marker geometry refresh exceeded ~30Hz: '+delta);
const wrong=fluid.probe().hitZone==='body'?'f':'j';const beforeBlocks=fluid.probe().enemy;
fluid.key(wrong);const firstCycle=fluid.el('burst').dataset.cycle;
fluid.step(290);fluid.key(wrong);
assert.equal(fluid.probe().enemy,beforeBlocks);
assert.notEqual(fluid.el('burst').dataset.cycle,firstCycle);
assert(fluid.el('chef').classList.contains('parry'));
console.log('PASS: throttled geometry and repeated block impact animation without changing damage');
// Native/HTML KO presentation: do not clear the rival or automatically advance.
const victoryHold=run(all,true,true);
victoryHold.start(11);victoryHold.el('cinemaSkip').onclick();victoryHold.win();
assert.equal(victoryHold.el('game').dataset.cinema,'ko');
assert.equal(victoryHold.el('chef').dataset.pose,'stun');
assert.equal(victoryHold.el('player').dataset.pose,'guard');
assert.equal(victoryHold.el('koOrbit').hidden,false);
assert.equal(victoryHold.el('koStar0').textContent,'☕');
assert.equal(victoryHold.el('cinemaSkip').textContent,'CONTINUE');
assert.equal(victoryHold.el('overlay').hidden,true);
victoryHold.step(7000);
assert.equal(victoryHold.el('game').dataset.cinema,'ko','victory must stay visible until continue');
victoryHold.el('cinemaSkip').onclick();
assert.equal(victoryHold.el('koOrbit').hidden,true);
assert.equal(victoryHold.el('overlay').hidden,false);
assert(victoryHold.el('overlay').innerHTML.includes('CLOCKED OUT'));
victoryHold.el('retry').onclick();
assert.equal(victoryHold.el('koOrbit').hidden,true);
console.log('PASS: knockout hold, themed orbit, explicit continue, result and replay cleanup');

const hands=run(all,false,true);hands.start(8);hands.react();
assert.equal(hands.probe().requiredHand,'any','head and body lesson comes first');hands.hits(2);hands.step(300);
while(hands.probe().phase==='open'&&hands.probe().combo<3){hands.hits(1);hands.step(50)}
hands.step(350);
if(hands.probe().phase!=='open')hands.react();
if(hands.probe().learnHands){const before=hands.probe().enemy;const side=hands.probe().requiredHand;
assert.notEqual(side,'any');
hands.key(hands.probe().hitZone==='body'?'j':'f',side!=='left');assert.equal(hands.probe().enemy,before);
assert(hands.el('chef').classList.contains('parry'));hands.step(280);
const x=side==='left'?175:235,y=hands.probe().hitZone==='body'?310:150;
hands.pointerEvent('pointerdown',x,y);hands.pointerEvent('pointerup',x,y);
assert(hands.probe().enemy<before);assert.equal(hands.el('player').dataset.hand,side);
}
const novice=run([],false,true);novice.start(11);novice.react();
const hp0=novice.probe().enemy;novice.pointerEvent('pointerdown',80,250);novice.pointerEvent('pointerup',80,250);assert.equal(novice.el('player').dataset.hand,'left');assert(novice.probe().enemy<hp0);
novice.step(280);novice.pointerEvent('pointerdown',300,250);novice.pointerEvent('pointerup',300,250);assert.equal(novice.el('player').dataset.hand,'right');assert(novice.probe().enemy<hp0);
console.log('PASS: independent left/right gesture punches, wrong-side block, side-specific counter and novice freedom');

const noInsignia=run([],false,true);noInsignia.start(11);
assert.equal(noInsignia.el('game').dataset.equippedPerk,'none');
assert.equal(noInsignia.el('game').dataset.perkVisual,'none');
const equippedArt=run(all,false,true);equippedArt.start(11,11);
assert.equal(equippedArt.el('game').dataset.equippedPerk,'11');
assert.equal(equippedArt.el('game').dataset.perkVisual,'equipped');
for(let i=0;i<12&&equippedArt.probe().rage<100;i++){equippedArt.react();equippedArt.hits();equippedArt.step(300)}
assert.equal(equippedArt.probe().rage,100);
equippedArt.until(()=>equippedArt.probe().phase!=='taunt');
assert.equal(equippedArt.el('game').dataset.perkVisual,'ready');
equippedArt.key('w');
assert.equal(equippedArt.el('game').dataset.perkVisual,'active');
assert.equal(equippedArt.probe().rage,0);
equippedArt.step(1000);
assert.equal(equippedArt.el('game').dataset.perkVisual,'equipped');
assert.equal(equippedArt.el('game').dataset.equippedPerk,'11');
assert.equal(equippedArt.storage['clock-out-equipped-v1'],'11');
console.log('PASS: no emblem before unlock, selected perk imagery persists, ready glow and activation flash follow rage state');
const motion=run([],false,true);motion.start(11);motion.cue();
assert.equal(motion.el('chef').dataset.artFrame,'jab-mid');
motion.step(120);assert.equal(motion.el('chef').dataset.artFrame,'base');
motion.key('f');assert.equal(motion.el('player').dataset.artFrame,'right-mid');assert.equal(motion.el('chef').dataset.artFrame,'brace-mid');
motion.step(60);assert.equal(motion.el('player').dataset.artFrame,'target-contact');assert.equal(motion.el('chef').dataset.artFrame,'base');assert(motion.el('chef').classList.contains('parry'));
motion.step(85);assert.equal(motion.el('player').dataset.artFrame,'right-mid');
motion.step(205);assert.equal(motion.el('player').dataset.artFrame,'base');
motion.gesture(-80,0);assert.equal(motion.el('player').dataset.artFrame,'side-mid');assert.equal(motion.el('chef').dataset.artFrame,'strike-mid');
motion.step(165);assert.equal(motion.probe().phase,'open');motion.key('f',true);
assert.equal(motion.el('player').dataset.artFrame,'left-mid');assert.equal(motion.el('chef').dataset.artFrame,'recoil-mid');
motion.step(60);assert.equal(motion.el('player').dataset.artFrame,'target-contact');
console.log('PASS: illustrated anticipation, contact, recovery, block and both hand sequences without altered combat state');

// Visual-only punch clock: the same damage/cooldown is enforced while the
// rendered fighter has already come back to guard, leaving no recoil jump.
const punchClock=run([],false,true);punchClock.start(11);punchClock.cue();punchClock.react();
const beforePunch=punchClock.probe().enemy;
punchClock.key('f');
assert.equal(punchClock.probe().enemy,beforePunch-punchClock.probe().timing.damage);
assert.equal(punchClock.el('player').dataset.punchVisual,'active');
punchClock.step(42);
assert.equal(punchClock.el('player').dataset.artFrame,'target-contact');
assert(punchClock.el('player').style['--punch-transform'].includes('scale('));assert(Math.abs(punchClock.probe().punchAim.waist[0]-.39)<=.066);
punchClock.step(103);assert.equal(punchClock.el('player').dataset.artFrame,'right-mid');
punchClock.step(18);assert.equal(punchClock.el('player').dataset.artFrame,'punch-guard');
assert.equal(punchClock.el('player').style['--punch-transform'],'translate(0.00%,0.00%) rotate(0.00deg) scale(1.000)');
punchClock.key('f',true);assert.equal(punchClock.probe().enemy,beforePunch-punchClock.probe().timing.damage,'no earlier second punch');
punchClock.step(113);
punchClock.key('f',true);
assert.equal(punchClock.el('player').dataset.artFrame,'left-mid');
punchClock.step(42);assert.equal(punchClock.el('player').dataset.artFrame,'target-contact');assert(Math.abs(punchClock.probe().punchAim.waist[0]-.39)<=.066);
punchClock.step(121);assert.equal(punchClock.el('player').dataset.artFrame,'punch-guard');
punchClock.step(25);assert.equal(punchClock.el('player').dataset.punchVisual,'idle');
console.log('PASS: separate contact artwork recovers before the existing cooldown, with the waist planted');
// Representative phone-sized rig: target coordinates expressed relative
// to the untransformed foreground sprite. Test each hand and zone.
for(const [hand,zone,x,y] of [['left','head',.56,-.22],['right','head',.78,-.22],['left','body',.57,.10],['right','body',.85,.10]]){
 const aim=punchClock.solvePunch(hand,zone,x,y);
 assert(Math.hypot(aim.contact[0]-x,aim.contact[1]-y)<.075,JSON.stringify({hand,zone,aim}));
 assert(Math.abs(aim.waist[0]-.39)<=.066);
 assert(aim.motion.every(Number.isFinite));
}
const specialAim=punchClock.solvePunch('left','head',.66,-.24,true);
assert(Math.hypot(specialAim.contact[0]-.66,specialAim.contact[1]+.24)<.075);
console.log('PASS: both gloves register to head/body targets on a tall phone rig; power uppercut has an independent anchor');
for(const id of all){
 const rival=run(all,true,true);rival.start(id);rival.el('cinemaSkip').onclick();rival.win();
 assert.equal(rival.el('game').dataset.cinema,'ko','held KO '+id);
 assert.equal(rival.el('koOrbit').hidden,false);
 const theme=rival.el('koStar0').textContent;assert(theme);
 rival.step(2500);assert.equal(rival.el('game').dataset.cinema,'ko');
 rival.el('cinemaSkip').onclick();assert(rival.el('koOrbit').hidden);
 rival.el('retry').onclick();assert.notEqual(rival.el('game').dataset.cinema,'ko');assert(rival.el('koOrbit').hidden);
}
console.log('PASS: every opponent holds their own knockout scene and themed effects until continue; replay clears them');

// A continuous gesture follows the finger even after the original dodge
// animation expires, and the release must not turn into a punch.
const dragFight=run([],false,true);dragFight.start(11);dragFight.cue();
const dragEnemy=dragFight.probe().enemy;
dragFight.pointerEvent('pointerdown',160,300);
dragFight.pointerEvent('pointermove',125,300);
assert.equal(dragFight.el('player').dataset.drag,'left');
const shortPull=dragFight.el('player').style['--drag-transform'];
dragFight.pointerEvent('pointermove',70,300);
assert.notEqual(dragFight.el('player').style['--drag-transform'],shortPull);
dragFight.step(600);
assert.equal(dragFight.probe().phase,'open');
assert.equal(dragFight.el('player').dataset.drag,'left');
dragFight.pointerEvent('pointerup',70,300);
assert.equal(dragFight.el('player').dataset.drag,'');
assert.equal(dragFight.el('player').dataset.pose,'guard');
assert.equal(dragFight.probe().enemy,dragEnemy);
// All directions track, and re-centering can never create a tap.
for(const [dir,x,y] of [['right',245,300],['duck',160,390]]){
 dragFight.pointerEvent('pointerdown',160,300);
 dragFight.pointerEvent('pointermove',x,y);
 assert.equal(dragFight.el('player').dataset.drag,dir);
 dragFight.pointerEvent('pointermove',160,300);
 assert.equal(dragFight.el('player').dataset.drag,'');
 dragFight.pointerEvent('pointerup',160,300);
 assert.equal(dragFight.probe().enemy,dragEnemy);
}
dragFight.pointerEvent('pointerdown',160,300);
dragFight.pointerEvent('pointermove',75,300);
dragFight.pointerEvent('pointercancel',75,300);
assert.equal(dragFight.el('player').dataset.drag,'');
assert.equal(dragFight.probe().enemy,dragEnemy);
console.log('PASS: drag tracks left/right/down, stays held, releases or cancels without an accidental punch');

const hold=run(all,false,true);hold.start(12);hold.cue();
const heldStrike=hold.probe(),holdHP=heldStrike.hp;
assert(heldStrike.phaseEnd-hold.now()>heldStrike.timing.evade+100);
const [hx,hy]=heldStrike.attack==='hook'?[160,390]:heldStrike.attack==='right'?[245,300]:[75,300];
hold.pointerEvent('pointerdown',160,300);hold.pointerEvent('pointermove',hx,hy);
assert.equal(hold.probe().phase,'wind');
hold.step(heldStrike.phaseEnd-hold.now()+16);
assert(hold.probe().hp<holdHP,'holding too early must not avoid the attack');
assert.equal(hold.el('player').dataset.drag,'','hit clears held input');
console.log('PASS: holding from the start of an attack no longer guarantees an evade');

const grace=run(all,false,true);grace.start(12);grace.cue();
const graceStrike=grace.probe(),graceHP=graceStrike.hp;
const [gx,gy]=graceStrike.attack==='hook'?[160,390]:graceStrike.attack==='right'?[245,300]:[75,300];
grace.step(graceStrike.phaseEnd-grace.now()-graceStrike.timing.evade-50);
grace.pointerEvent('pointerdown',160,300);grace.pointerEvent('pointermove',gx,gy);
assert.equal(grace.probe().phase,'wind');
grace.step(graceStrike.phaseEnd-grace.now()+16);
assert.equal(grace.probe().hp,graceHP);
assert(!grace.probe().perfectCounter,'grace must not earn a perfect timing bonus');
grace.until(()=>grace.probe().hp<graceHP,10000);
console.log('PASS: deliberate held dodge gets 100ms grace, no perfect bonus or automatic next evade');

const rearm=run(all,false,true);rearm.start(12);rearm.cue();
const rearmStrike=rearm.probe(),rearmHP=rearmStrike.hp;
const [rx,ry]=rearmStrike.attack==='hook'?[160,390]:rearmStrike.attack==='right'?[245,300]:[75,300];
rearm.pointerEvent('pointerdown',160,300);rearm.pointerEvent('pointermove',rx,ry);
rearm.step(rearmStrike.phaseEnd-rearm.now()-rearmStrike.timing.evade-50);
rearm.pointerEvent('pointermove',160,300);rearm.pointerEvent('pointermove',rx,ry);
rearm.step(rearmStrike.phaseEnd-rearm.now()+16);
assert.equal(rearm.probe().hp,rearmHP,'re-centering and pulling again can time a dodge');
console.log('PASS: re-centering and re-pulling within the grace window re-arms a held dodge');

const dragPractice=run([],false,true);
dragPractice.el('pressStart').onclick();dragPractice.el('howHome').onclick();dragPractice.el('trainingStart').onclick();
const artTarget={closest:s=>s==='.practice-art'?{}:null};
function practiceTouch(type,x,y){const finger={identifier:1,clientX:x,clientY:y};dragPractice.el('game')[type]({target:artTarget,changedTouches:[finger],touches:type==='touchend'?[]:[finger],cancelable:true,preventDefault(){}})}
for(const [dir,x,y] of [['left',75,300],['right',245,300],['duck',160,390]]){
 practiceTouch('touchstart',160,300);practiceTouch('touchmove',x,y);
 assert.equal(dragPractice.el('practicePlayer').dataset.drag,dir);
 practiceTouch('touchmove',160,300);practiceTouch('touchend',160,300);
 assert.equal(dragPractice.el('practicePlayer').dataset.drag,'');
 dragPractice.step(350);
}
dragPractice.el('game').touchstart({target:artTarget,changedTouches:[{identifier:1,clientX:80,clientY:250}],touches:[{}],cancelable:true,preventDefault(){}});
practiceTouch('touchend',80,250);dragPractice.step(350);
practiceTouch('touchstart',280,250);practiceTouch('touchend',280,250);dragPractice.step(350);
assert(dragPractice.el('overlay').innerHTML.includes('COUNTER'));
for(const x of [80,280,80]){practiceTouch('touchstart',x,250);practiceTouch('touchend',x,250);dragPractice.step(350)}
assert(dragPractice.el('overlay').innerHTML.includes('TRAINING COMPLETE'));
console.log('PASS: iPhone practice drags and release-to-center complete all three dodges and all counter lessons');

// Same-tier opponents have different authored attack rhythms and openings,
// independent of the existing tier/damage curve. Every rival exposes a
// specific guard tempo and visual silhouette style.
const rivalStyles=new Set(),rivalTempos=new Set();
for(const id of all){
 const a=run(all,false,true);a.start(id);
 const style=a.el('game').dataset.rivalStyle,tempo=a.el('game').style['--rival-guard-tempo'];
 assert(style&&parseFloat(tempo)>0,'missing personality '+id);
 rivalStyles.add(style);rivalTempos.add(tempo);
}
assert.equal(rivalStyles.size,7);assert(rivalTempos.size>=17);
function firstCadence(id){
 const a=run(all,false,true);a.start(id);a.cue();
 const telegraph=a.probe().phaseEnd-a.now();
 a.react();const opening=a.probe().phaseEnd-a.now();
 return {telegraph,opening};
}
const managerCadence=firstCadence(12),deliveryCadence=firstCadence(2);
assert(managerCadence.telegraph>deliveryCadence.telegraph);
assert(managerCadence.opening>deliveryCadence.opening);
assert.deepEqual(firstCadence(12),managerCadence,'replay cadence is deterministic');
const chefCadence=run(all,false,true);chefCadence.start(1);
const chefSequence=[];
for(let i=0;i<4;i++){chefCadence.cue();chefSequence.push(chefCadence.probe().attack);chefCadence.react();chefCadence.until(()=>chefCadence.probe().phase==='idle')}
assert.deepEqual(chefSequence,['jab','hook','hook','jab']);
console.log('PASS: all 20 personality profiles, distinct same-tier rhythms and recovery windows, deterministic replay and heavy-hook sequence');

// Burst coordinates register to the solved fist in untransformed scene
// coordinates, not the requested target when the punch reach is clamped.
function assertBurstContact(a,delay){
 const aim=a.probe().punchAim,fx=a.el('burst');
 assert(aim&&aim.impact.every(Number.isFinite));
 assert.equal(fx.dataset.contactDelay,'true');
 // Mock arena is 300×300; the fighter's fallback layout is 103% wide,
// -13% left and 9% bottom. The actual contact is expressed in fighter space.
 const w=309,px=-39,py=273-w;
 assert(Math.abs(aim.impact[0]-(px+aim.contact[0]*w)/3)<.001);
 assert(Math.abs(aim.impact[1]-(py+aim.contact[1]*w)/3)<.001);
 assert(Math.abs(parseFloat(fx.style['--impact-x'])-aim.impact[0])<.006);
 assert(Math.abs(parseFloat(fx.style['--impact-y'])-aim.impact[1])<.006);
 assert.equal(parseFloat(fx.style['--impact-delay']),delay);
}
const fxFight=run(all,false,true);fxFight.start(13);fxFight.react();
for(let i=0;i<2;i++){
 const target=fxFight.probe().hitZone;
 fxFight.key(target==='body'?'j':'f',i===0);
 assertBurstContact(fxFight,34);fxFight.step(295);
}
const fxPower=run(all,false,true);fxPower.start(10,8);
for(let i=0;i<12&&fxPower.probe().rage<100;i++){fxPower.react();fxPower.hits();fxPower.step(300)}
fxPower.until(()=>fxPower.probe().phase!=='taunt');fxPower.key('w');
assertBurstContact(fxPower,55);
assert.equal(fxPower.el('burst').dataset.powerContact,'true');
console.log('PASS: comic hit bursts follow actual fist contact, including power uppercut and individually timed onset');
