const fs=require('fs'),vm=require('vm'),assert=require('assert'); const source=fs.readFileSync(require('path').join(__dirname,'../game.js'),'utf8');
function run(initial=[],cinematics=false,touch=false,fixedDate=null){let t=0,cb,timers=[];const storage={'clock-out-cleared-v1':JSON.stringify(initial)},els={},handlers={},buttons=['left','duck','punch','right'].map(action=>({dataset:{action},classList:{toggle(){}},addEventListener(){}}));
function el(id){return els[id]??=({id,style:{},dataset:{pose:'guard'},innerHTML:'<button id="start">CHOOSE A FIGHT</button>',hidden:false,classList:{add(k){this[k]=true},remove(k){this[k]=false},contains(k){return !!this[k]},toggle(k,v){this[k]=!!v}},addEventListener(k,v){this[k]=v},setPointerCapture(){}})}
const doc={getElementById:el,querySelectorAll:()=>buttons,addEventListener:(k,v)=>handlers[k]=v};const TestDate=class extends Date{constructor(...a){super(...(a.length?a:fixedDate?[fixedDate]:[]))}};const context=vm.createContext({Date:TestDate,document:doc,localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},window:{addEventListener(){}},matchMedia:()=>({matches:!touch}),performance:{now:()=>t},requestAnimationFrame:x=>cb=x,setTimeout:(fn,d)=>timers.push({fn,end:t+d}),navigator:{},console});vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../cinema.js'),'utf8'),context);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../records.js'),'utf8'),context);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../overtime.js'),'utf8'),context);vm.runInContext(fs.readFileSync(require('path').join(__dirname,'../rewards.js'),'utf8'),context);vm.runInContext(source,context);
function step(ms){const end=t+ms;while(t<end){t=Math.min(t+16,end);cb(t);if(!cinematics&&el('game').dataset.cinema)el('cinemaSkip').onclick();let fire=timers.filter(a=>a.end<=t);timers=timers.filter(a=>a.end>t);fire.forEach(a=>a.fn())}}
function key(k){handlers.keydown({key:k,preventDefault(){}});handlers.keyup({key:k})}
function until(fn,ms=12000){let n=0;while(!fn()&&n<ms){step(25);n+=25}assert(fn(),'timed out: '+el('callout').textContent+'; '+el('chef').dataset.pose)}
const cues={'DODGE!':'a','DUCK!':'s','DODGE LEFT!':'a','DODGE RIGHT!':'d'};
function cue(){until(()=>cues[el('callout').textContent]&&['jabwind','wind','watch'].includes(el('chef').dataset.pose))}
function react(){let count=0;do{cue();key(cues[el('callout').textContent]);step(210);count++;assert(count<=5,'too many defenses')}while(el('chef').dataset.pose!=='stun');return count}
function hits(n=3,delay=350){for(let i=0;i<n;i++){key(' ');step(delay)}}
function start(id,perk=0){el('start').onclick();if(id<=7||id>=18)el('sideTab').onclick();assert(el('fight'+id).onclick,'fight locked '+id);el('fight'+id).onclick();assert(el('perk'+perk).onclick,'perk locked '+perk);el('perk'+perk).onclick();el('loadStart').onclick();if(!cinematics)el('cinemaSkip').onclick()}
function win(){for(let i=0;i<10;i++){if(parseInt(el('enemy').style.width)===0)break;react();hits();if(parseInt(el('rage').style.width)>=100&&parseInt(el('enemy').style.width)>0){key('w');step(350);hits()}step(600)}step(cinematics?1800:500);assert(el('overlay').innerHTML.includes('PERK UNLOCKED')||el('overlay').innerHTML.includes('PROMOTION EARNED')||el('overlay').innerHTML.includes('SHIFT COMPLETE')||el('overlay').innerHTML.includes('CORPORATE LADDER COMPLETE'),'did not win');assert.equal(el('enemy').style.width,'0%')}
function pointerEvent(type,x,y,id=1,opts={}){el('game')[type]({pointerId:id,pointerType:'touch',isPrimary:id===1,button:0,clientX:x,clientY:y,target:{closest:()=>null},...opts})}
function gesture(dx=0,dy=0,move=true){pointerEvent('pointerdown',160,300);if(move)pointerEvent('pointermove',160+dx,300+dy);pointerEvent('pointerup',160+dx,300+dy)}
return{el,step,key,until,cue,react,hits,start,win,storage,pointerEvent,gesture,rewards:context.window.ClockRewards}}
const before=[11,12,9,13];
for(const id of [1,2,3,11,12,9,13]){let a=run(before.filter(x=>x!==id));a.start(id);a.win();console.log('PASS: regression win',id)}
let a=run(before);a.start(8);a.cue();assert.equal(a.el('callout').textContent,'DODGE LEFT!');a.key('d');a.step(100);assert.equal(a.el('callout').textContent,'DODGE LEFT!');a.key('a');a.step(210);assert.equal(a.el('chef').dataset.pose,'stun');a.hits();a.cue();assert.equal(a.el('callout').textContent,'DODGE RIGHT!');a.key('d');a.step(210);a.hits();a.react();a.hits();a.key('w');a.step(500);assert(a.el('overlay').innerHTML.includes('SYSTEM OVERLOAD'));assert(a.el('overlay').innerHTML.includes('NEXT · THE SCRUM MASTER'));console.log('PASS: opposite-side dodge rejected, correct dodge, alternating directions, promotion');
a.el('next').onclick();a.el('perk8').onclick();a.el('loadStart').onclick();assert.equal(a.react(),2);a.hits();assert.equal(a.react(),3);a.hits();assert.equal(a.react(),4);a.key('w');a.step(1250);assert.equal(a.el('enemy').style.width,'5%');a.react();a.hits(1);a.step(500);assert(a.el('overlay').innerHTML.includes('PERK UNLOCKED · RAPID SPRINT'));console.log('PASS: escalating two/three/four defense combo, System Overload damage and unlock');
a=run([...before,8,14]);a.start(14,14);a.react();a.hits();a.react();a.hits();a.react();const hp=parseInt(a.el('enemy').style.width);assert.equal(a.el('rage').style.width,'100%');a.key('w');assert.equal(a.el('special').textContent,'SPRINT ACTIVE');a.hits(2,170);assert.equal(parseInt(a.el('enemy').style.width),hp-28);a.hits(1,170);a.step(500);assert.equal(a.el('enemy').style.width,'0%');console.log('PASS: Rapid Sprint fast hits + 4 extra damage');

const upper=[11,12,9,13,8,14];
let d=run(upper);d.start(15);assert.equal(d.react(),1);d.hits();assert.equal(d.react(),1);d.hits();d.cue();assert.equal(d.el('callout').textContent,'DODGE RIGHT!');assert(d.el('hint').textContent.includes('READ YOUR HABIT'));d.key('a');d.step(100);assert.equal(d.el('callout').textContent,'DODGE RIGHT!');d.key('d');d.step(210);d.hits();d.key('w');d.step(500);assert(d.el('overlay').innerHTML.includes('PERK UNLOCKED · EXECUTIVE PRESSURE'));assert(d.el('overlay').innerHTML.includes('NEXT · THE VP'));console.log('PASS: Director adapts to repeated left dodges and unlocks VP');
d.el('next').onclick();d.el('perk15').onclick();d.el('loadStart').onclick();assert.equal(d.react(),1);d.hits();assert.equal(d.react(),1);d.hits();d.until(()=>d.el('callout').textContent==='POWER TRIP!');assert.equal(d.react(),2);d.key('w');assert.equal(d.el('special').textContent,'PRESSURE 3/3');d.react();assert.equal(d.el('enemy').style.width,'20%');assert.equal(d.el('special').textContent,'PRESSURE 1/3');d.hits();d.step(500);assert(d.el('overlay').innerHTML.includes('PERK UNLOCKED · POWER TRIP'));console.log('PASS: VP escalates after half health, Director pressure damages on evade, VP perk unlocks');
d=run([...upper,15,16]);d.start(16,16);d.react();d.hits();d.react();d.hits();d.react();d.key('w');assert.equal(d.el('special').textContent,'POWER TRIP ACTIVE');d.cue();const beforeHP=parseInt(d.el('hp').style.width);d.step(1800);assert.equal(parseInt(d.el('hp').style.width),beforeHP-8);console.log('PASS: Power Trip halves VP jab damage');

const allUpper=[...upper,15,16];
let f=run(allUpper);f.start(17);assert.equal(f.react(),1);f.hits();assert.equal(f.react(),2);f.hits();f.until(()=>f.el('callout').textContent==='BUDGET REVIEW!');let r0=parseInt(f.el('rage').style.width);f.key(' ');assert.equal(parseInt(f.el('rage').style.width),Math.max(0,r0-25));f.react();f.hits();f.step(600);f.win();assert(f.el('overlay').innerHTML.includes('EXPENSE ACCOUNT'));assert(f.el('overlay').innerHTML.includes('NEXT · THE BOSS'));console.log('PASS: CFO alternating double attacks, bait drains rage, promotion unlocks CEO');
let boss=run([...allUpper,17]);boss.start(10,17);assert.equal(boss.react(),1);boss.hits();assert.equal(boss.react(),1);boss.hits();boss.until(()=>boss.el('callout').textContent==='BOARDROOM BLITZ!');assert.equal(boss.react(),3);boss.hits();boss.until(()=>boss.el('callout').textContent==='MANDATORY OVERTIME!');assert.equal(boss.react(),4);boss.key('w');assert.equal(boss.el('special').textContent,'EXPENSE 3/3');boss.hits();boss.step(500);assert.equal(boss.el('enemy').style.width,'0%');assert(boss.el('overlay').innerHTML.includes('CORPORATE LADDER COMPLETE'));assert(boss.el('overlay').innerHTML.includes('GOLDEN PARACHUTE'));console.log('PASS: CEO three phases, three/four defense chains, final win unlocks Golden Parachute');
let rescue=run([...allUpper,17,10]);rescue.start(10,10);for(let i=0;i<3;i++){rescue.react();rescue.hits()}assert.equal(rescue.el('rage').style.width,'100%');rescue.key('w');assert.equal(rescue.el('special').textContent,'PARACHUTE READY');rescue.until(()=>rescue.el('callout').textContent==='GOLDEN PARACHUTE!',50000);assert.equal(rescue.el('hp').style.width,'40%');assert.equal(rescue.el('special').textContent,'PARACHUTE USED');console.log('PASS: Golden Parachute saves player once from knockout');
let expenseTest=run([...allUpper,17]);expenseTest.start(10,17);expenseTest.cue();expenseTest.step(1550);assert.equal(expenseTest.el('hp').style.width,'83%');for(let i=0;i<2;i++){expenseTest.react();expenseTest.hits()}expenseTest.react();expenseTest.hits(1);expenseTest.key('w');expenseTest.hits(2);assert.equal(expenseTest.el('hp').style.width,'99%');assert.equal(expenseTest.el('special').textContent,'EXPENSE 1/3');expenseTest.react();expenseTest.hits(1);assert.equal(expenseTest.el('hp').style.width,'100%');console.log('PASS: Expense Account heals three counters by 8 HP');

const side=[4,5,6,7,18,19,20];
for(const id of side){const a=run();a.start(id);a.win();assert(a.el('overlay').innerHTML.includes('PERK UNLOCKED'));console.log('PASS: Side Hustle win and perk unlock',id)}
let pipe=run();pipe.start(4);pipe.key(' ');assert.equal(pipe.el('callout').textContent,'DUCK!');assert(pipe.el('hint').textContent.includes('PRESSURE DROP'));pipe.key('s');pipe.step(350);pipe.hits();assert.equal(pipe.el('enemy').style.width,'70%');console.log('PASS: Pipe Wrench retaliates against blocked punch');
let torque=run();torque.start(5);torque.react();torque.hits();torque.react();torque.hits();torque.cue();assert(torque.el('hint').textContent.includes('GEAR 2'));torque.key('s');torque.step(210);torque.hits();torque.cue();assert(torque.el('hint').textContent.includes('GEAR 3'));console.log('PASS: Torque shifts through three gears');
let coach=run();coach.start(6);coach.react();coach.hits();coach.react();coach.step(1700);assert.equal(coach.el('enemy').style.width,'80%');console.log('PASS: Coach Pain recovers after missed counter');
let audit=run();audit.start(7);audit.cue();assert.equal(audit.el('callout').textContent,'DODGE LEFT!');audit.key('a');audit.step(210);audit.cue();assert.equal(audit.el('callout').textContent,'DODGE RIGHT!');audit.key('d');audit.step(210);audit.hits();assert.equal(audit.el('enemy').style.width,'70%');console.log('PASS: Auditor requires mirrored dodge sequence');
let cafe=run();cafe.start(18);assert.equal(cafe.react(),2);cafe.hits();assert.equal(cafe.react(),2);cafe.hits();assert.equal(cafe.react(),3);cafe.hits();assert.equal(cafe.el('enemy').style.width,'10%');console.log('PASS: Double Shot caffeine crash sequence');
let night=run();night.start(19);night.until(()=>night.el('callout').textContent==='LIGHTS OUT!');assert.equal(night.el('game').dataset.dark,'true');night.cue();assert.equal(night.el('game').dataset.dark,'false');console.log('PASS: Night Shift lights return before defense cue');
let lastcall=run();lastcall.start(20);lastcall.cue();let clock=parseFloat(lastcall.el('remaining').style.width);lastcall.step(1500);assert(parseFloat(lastcall.el('remaining').style.width)<clock-9);console.log('PASS: Last Call takes five seconds off clock on hit');
// Confirm all 20 roster identities survive save/clear and final victory recognizes full completion.
const twenty=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19];
let final=run(twenty);final.start(20);final.win();assert(final.el('overlay').innerHTML.includes('ALL 20 FIGHTERS CLEARED'));assert.equal(JSON.parse(final.storage['clock-out-cleared-v1']).length,20);console.log('PASS: all 20 clears persist');
for(const id of [...twenty,20]){const t=run(twenty);t.start(id);assert.equal(t.el('taunt').hidden,false);assert(t.el('taunt').textContent.length>0);t.cue();assert.equal(t.el('taunt').hidden,true)}
console.log('PASS: all 20 rivals have intro taunts; attack cues hide banter');
let banter=run();banter.start(1);banter.react();banter.hits();banter.react();banter.hits();banter.until(()=>!banter.el('taunt').hidden);assert.equal(banter.el('taunt').textContent,'YOU’RE TOAST.');banter.cue();assert(banter.el('taunt').hidden);console.log('PASS: between-exchange taunt changes line and clears before defense');
for (const perk of side){const a=run(side);a.start(18,perk);a.react();a.hits();a.react();a.hits();assert.equal(a.el('rage').style.width,'100%');const before=parseInt(a.el('enemy').style.width);a.key('w');a.step(10);assert.notEqual(a.el('rage').style.width,'100%');if(perk===5){assert.equal(a.el('special').textContent,'TURBO 2/2');a.react();a.hits(1);assert.equal(parseInt(a.el('enemy').style.width),before-18)}if(perk===6){assert.equal(a.el('special').textContent,'3 HIT REWARD READY')}if(perk===7){assert.equal(a.el('rage').style.width,'40%');assert.equal(parseInt(a.el('enemy').style.width),before-20)}if(perk===18){a.step(650);assert.equal(parseInt(a.el('enemy').style.width),before-24)}if(perk===20){assert.equal(parseInt(a.el('enemy').style.width),before-15)}console.log('PASS: new perk activates',perk)}
let life=run([19]);life.start(19,19);assert.equal(life.el('game').dataset.health,'fresh');assert(life.el('healthStatus').hidden);life.until(()=>parseInt(life.el('hp').style.width)<=60);assert.equal(life.el('game').dataset.health,'worn');assert.equal(life.el('healthStatus').textContent,'WORN');life.until(()=>parseInt(life.el('hp').style.width)<=25);assert.equal(life.el('game').dataset.health,'critical');assert.equal(life.el('healthStatus').textContent,'CRITICAL');for(let i=0;i<3;i++){life.react();life.hits()}assert.equal(life.el('rage').style.width,'100%');life.key('w');assert.equal(life.el('game').dataset.health,'worn');assert.equal(life.el('healthStatus').textContent,'WORN');life.el('pause').onclick();life.el('restart').onclick();assert.equal(life.el('game').dataset.health,'fresh');console.log('PASS: player sprites change at 60/25 health, healing reverses phase and restart restores fresh look');

// Cinematics stay outside combat timing and expose explicit skip controls.
const castIds=[...twenty,20],entrances=new Set(),kos=new Set();
for(const id of castIds){
 const a=run(twenty,true);a.start(id);
 assert.equal(a.el('game').dataset.cinema,'intro');assert(!a.el('cinematic').hidden);
 entrances.add(a.el('game').dataset.motion);
 assert(a.el('cinemaName').textContent.length);assert(a.el('cinemaLine').textContent.includes('“'));
 a.key('a');a.key('f');a.step(700);
 assert.equal(a.el('hp').style.width,'100%');assert.equal(a.el('enemy').style.width,'100%');assert.equal(a.el('remaining').style.width,'100%');
 a.el('cinemaSkip').onclick();assert.equal(a.el('game').dataset.cinema,'');assert(a.el('cinematic').hidden);
 a.cue();assert.equal(a.el('hp').style.width,'100%');
}
assert.equal(entrances.size,20);
console.log('PASS: all 20 distinct intro motions; no damage or clock loss; skip enters fight');
const cinematicWin=run(twenty,true);cinematicWin.start(10);cinematicWin.step(2400);
assert.equal(cinematicWin.el('game').dataset.cinema,'');assert(parseFloat(cinematicWin.el('remaining').style.width)>99.8);
cinematicWin.win();assert(cinematicWin.el('overlay').innerHTML.includes('CORPORATE LADDER COMPLETE'));
console.log('PASS: CEO cinematic completes naturally, victory & progression remain intact');
const ko=run([],true);ko.start(11);ko.el('cinemaSkip').onclick();
for(let i=0;i<10&&!ko.el('game').dataset.cinema;i++){ko.react();for(let j=0;j<3&&!ko.el('game').dataset.cinema;j++){ko.key(' ');if(!ko.el('game').dataset.cinema)ko.step(350)}if(!ko.el('game').dataset.cinema)ko.step(550)}
assert.equal(ko.el('game').dataset.cinema,'ko');assert.equal(ko.el('cinemaName').textContent,'K.O.');
assert.equal(ko.el('enemy').style.width,'0%');assert(ko.el('overlay').hidden);
ko.el('cinemaSkip').onclick();assert(ko.el('overlay').innerHTML.includes('PROMOTION EARNED'));assert(ko.el('cinematic').hidden);
console.log('PASS: knockout exposes skip and saves promotion immediately');
const loss=run([],true);loss.start(20);loss.el('cinemaSkip').onclick();loss.until(()=>loss.el('game').dataset.cinema==='loss'||!loss.el('overlay').hidden,65000);
if(loss.el('game').dataset.cinema==='loss'){loss.el('cinemaSkip').onclick();assert(loss.el('overlay').innerHTML.includes('BACK TO WORK!'))}
else assert(loss.el('overlay').innerHTML.includes('OVERTIME!'));
console.log('PASS: player defeat or timed loss reaches retry screen');

const touch=run([],false,true);touch.start(11);
assert.equal(touch.el('game').dataset.input,'touch');
touch.cue();assert(touch.el('hint').textContent.includes('SWIPE TO DODGE'));
touch.gesture(-45,1);touch.step(210);assert.equal(touch.el('chef').dataset.pose,'stun');
assert(touch.el('hint').textContent.includes('TAP TO COUNTER'));
const health=parseInt(touch.el('enemy').style.width);
touch.gesture(2,2);assert.equal(parseInt(touch.el('enemy').style.width),health-12);touch.step(350);
touch.gesture();touch.step(350);touch.gesture();touch.step(350);
touch.cue();assert(touch.el('hint').textContent.includes('SWIPE DOWN'));
touch.gesture(1,42,false);touch.step(210);assert.equal(touch.el('chef').dataset.pose,'stun');
for(let i=0;i<3;i++){touch.gesture();touch.step(350)}
assert.equal(touch.el('rage').style.width,'100%');assert(touch.el('gesturePerk').textContent.includes('SWIPE UP'));
const beforePerk=parseInt(touch.el('enemy').style.width);touch.gesture(0,-50);assert.equal(parseInt(touch.el('enemy').style.width),Math.max(0,beforePerk-25));
assert.equal(touch.el('rage').style.width,'0%');
console.log('PASS: touch left dodge, duck, tap combos and upward perk activation');
const right=run([11,12,9,13],false,true);right.start(8);right.cue();right.gesture(-45,0);right.step(210);right.gesture();right.step(350);right.gesture();right.step(350);right.gesture();right.step(350);right.cue();
assert(right.el('hint').textContent.includes('SWIPE RIGHT'));right.gesture(48,0);right.step(210);assert.equal(right.el('chef').dataset.pose,'stun');
console.log('PASS: right swipe and direction-specific touch cue');
const once=run([],false,true);once.start(11);once.cue();
once.pointerEvent('pointerdown',150,300);once.pointerEvent('pointermove',100,300);once.pointerEvent('pointermove',90,300);once.step(210);
const beforeRelease=once.el('enemy').style.width;
once.pointerEvent('pointerup',85,300);assert.equal(once.el('enemy').style.width,beforeRelease,'swipe release must not punch');
once.pointerEvent('pointerdown',150,300);once.pointerEvent('pointerdown',160,320,2);once.pointerEvent('pointerup',160,320,2);assert.equal(once.el('enemy').style.width,beforeRelease,'second finger must not steal gesture');
once.pointerEvent('pointercancel',150,300);once.pointerEvent('pointerup',150,300);assert.equal(once.el('enemy').style.width,beforeRelease,'cancel must not punch');
once.gesture();assert.equal(parseInt(once.el('enemy').style.width),parseInt(beforeRelease)-12,'next gesture works after cancel');
console.log('PASS: swipe fires once, secondary fingers ignored, canceled touch never punches');

const career=run([11]);career.start(11);career.win();
const saved=JSON.parse(career.storage['clock-out-records-v1']);assert.equal(saved[11].wins,1);assert.equal(saved[11].perfects,1);assert.equal(saved[11].bestGrade,'S');assert.equal(saved[11].bestCombo,3);assert(saved[11].bestMs>0);assert(career.el('overlay').innerHTML.includes('PERFECT FIGHT'));
career.el('resultRecords').onclick();assert(career.el('overlay').classList.contains('records'));assert(career.el('overlay').innerHTML.includes('CAREER RECORDS'));assert(career.el('overlay').innerHTML.includes('PERFECT SHIFT'));assert(career.el('overlay').innerHTML.includes('REPLAY'));career.el('recordFight11').onclick();assert(career.el('overlay').classList.contains('loadout'));assert(!career.el('overlay').classList.contains('records'));
console.log('PASS: fight results record grade, perfect, time and combo; career page opens and replays');
const paused=run([],false);paused.start(11);paused.cue();paused.el('pause').onclick();paused.step(30000);paused.el('resume').onclick();paused.win();const pr=JSON.parse(paused.storage['clock-out-records-v1'])[11];assert(pr.bestMs<30000,'paused time must not count toward timed record');
console.log('PASS: career elapsed time excludes pause');
const lossRecord=run([],false);lossRecord.start(20);lossRecord.until(()=>!lossRecord.el('overlay').hidden,65000);const lr=JSON.parse(lossRecord.storage['clock-out-records-v1'])[20];assert.equal(lr.losses,1);assert.equal(lr.wins,0);assert.equal(lr.bestMs,null);assert.equal(lr.bestGrade,null);
console.log('PASS: defeat records loss without fabricating a personal best');

const otLocked=run([11,12]);otLocked.el('overtimeHome').onclick();assert(otLocked.el('overlay').innerHTML.includes('2 / 3 PROMOTIONS'));assert(!otLocked.el('overlay').innerHTML.includes('START OVERTIME'));otLocked.el('otUnlock').onclick();assert(otLocked.el('overlay').innerHTML.includes('CORPORATE'));
console.log('PASS: Overtime unlock requires the first three corporate promotions');
const ot=run([11,12,9]);ot.el('overtimeHome').onclick();assert(ot.el('overlay').innerHTML.includes('3 RIVALS IN ROTATION'));ot.el('otStart').onclick();ot.el('cinemaSkip').onclick();assert.equal(ot.el('game').dataset.overtime,'true');assert.equal(ot.el('game').dataset.level,'11');
ot.step(1000);assert(parseFloat(ot.el('remaining').style.width)<100,'Overtime disables frozen tutorial timer');
// Take enough hits that 15 HP recovery cannot restore full health.
ot.until(()=>parseInt(ot.el('hp').style.width)<=77,45000);const injured=parseInt(ot.el('hp').style.width);
for(let i=0;i<8&&parseInt(ot.el('enemy').style.width)>0;i++){ot.react();ot.hits();if(parseInt(ot.el('rage').style.width)===100&&parseInt(ot.el('enemy').style.width)>0){ot.key('w');ot.step(350);ot.hits()}ot.step(600)}
assert.equal(ot.el('enemy').style.width,'0%');assert(ot.el('overlay').innerHTML.includes('NEXT FIGHT'));assert(ot.el('overlay').innerHTML.includes('+15 HP RECOVERED'));const otSaved=JSON.parse(ot.storage['clock-out-overtime-v1']);assert.equal(otSaved.streak,1);assert(otSaved.score>=1000);assert.equal(ot.storage['clock-out-records-v1'],undefined,'survival must not change career records');assert.deepEqual(JSON.parse(ot.storage['clock-out-cleared-v1']),[11,12,9]);
ot.el('otContinue').onclick();ot.el('cinemaSkip').onclick();assert.equal(ot.el('game').dataset.level,'12');assert.equal(parseInt(ot.el('hp').style.width),injured+15);assert.equal(ot.el('enemy').style.width,'100%');assert.equal(ot.el('rage').style.width,'0%');assert.equal(ot.el('remaining').style.width,'100%');
ot.el('pause').onclick();assert(!ot.el('overlay').innerHTML.includes('RESTART FIGHT'));ot.el('pauseMenu').onclick();assert(ot.el('overlay').innerHTML.includes('FINAL SCORE'));assert(ot.el('overlay').innerHTML.includes('RUN ENDED'));
ot.el('otAgain').onclick();ot.el('cinemaSkip').onclick();assert.equal(ot.el('game').dataset.level,'11');assert.equal(ot.el('hp').style.width,'100%');assert.equal(JSON.parse(ot.storage['clock-out-overtime-v1']).streak,1);
console.log('PASS: Overtime score persists; limited recovery, next rival, no career contamination, pause exit and clean restart');
const otLose=run([11,12,9]);otLose.el('overtimeHome').onclick();otLose.el('otStart').onclick();otLose.el('cinemaSkip').onclick();otLose.until(()=>!otLose.el('overlay').hidden,65000);assert(otLose.el('overlay').innerHTML.includes('FINAL SCORE'));assert(otLose.el('overlay').innerHTML.includes('TIME’S UP')||otLose.el('overlay').innerHTML.includes('KNOCKED OUT'));assert.equal(otLose.storage['clock-out-records-v1'],undefined);
console.log('PASS: survival timer or knockout ends the run without recording career defeat');

// Daily fight is a distinct challenge, not a career shortcut.
const date=Array.from({length:44},(_,i)=>new Date(2026,11,1+i,12)).find(d=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)%11===0);
const daily=run([],false,false,date.toISOString());daily.el('dailyHome').onclick();assert(daily.el('overlay').innerHTML.includes('DAILY FIGHT!')||daily.el('overlay').innerHTML.includes('DAILY <span>FIGHT!'));daily.el('dailyStart').onclick();daily.el('cinemaSkip').onclick();assert.equal(daily.el('game').dataset.daily,'true');assert.equal(daily.el('clock').textContent,'1:00');
for(let i=0;i<10&&parseInt(daily.el('enemy').style.width)>0;i++){daily.react();daily.hits();if(parseInt(daily.el('rage').style.width)>=100&&parseInt(daily.el('enemy').style.width)>0){daily.key('w');daily.step(350);daily.hits()}daily.step(600)}
daily.step(1300);assert.equal(daily.el('enemy').style.width,'0%');assert(daily.storage['clock-out-rewards-v1']);assert.equal(daily.rewards.stats(date).total,1);assert(!daily.storage['clock-out-records-v1']);assert.equal(daily.storage['clock-out-cleared-v1'],'[]');assert(daily.el('overlay').innerHTML.includes('SHIFT <span>COMPLETE!'));
daily.el('dailyMenu').onclick();assert(daily.el('overlay').innerHTML.includes('REPLAY FOR PRACTICE'));daily.el('dailyLocker').onclick();assert(daily.el('overlay').innerHTML.includes('NIGHT OWL'));assert(daily.el('overlay').innerHTML.includes('1/3'));console.log('PASS: daily win, separate career data, repeat practice and locker room');
const wardrobe=run();wardrobe.start(11);wardrobe.win();assert(wardrobe.el('overlay').innerHTML.includes('GEAR UNLOCKED · GOLD STANDARD'));wardrobe.el('resultMenu').onclick();wardrobe.el('rosterBack').onclick();wardrobe.el('wardrobeHome').onclick();wardrobe.el('gear-gold').onclick();assert(wardrobe.el('overlay').innerHTML.includes('GOLD STANDARD'));assert.equal(JSON.parse(wardrobe.storage['clock-out-rewards-v1']).outfit,'gold');console.log('PASS: perfect career win unlocks Gold Standard and equips persistently');
let training=run([],false,true);training.el('pressStart').onclick();assert(training.el('arcadeTitle').hidden);training.el('howHome').onclick();assert(training.el('overlay').innerHTML.includes('START PRACTICE'));training.el('trainingStart').onclick();assert(training.el('overlay').innerHTML.includes('DODGE LEFT'));training.gesture(80,0);assert(training.el('practiceFeedback').textContent.includes('Try again'));training.gesture(-80,0);training.step(450);assert(training.el('overlay').innerHTML.includes('DODGE RIGHT'));training.gesture(80,0);training.step(450);training.gesture(0,80);training.step(450);assert(training.el('overlay').innerHTML.includes('COUNTER'));for(let i=0;i<3;i++)training.gesture();training.step(450);assert(training.el('overlay').innerHTML.includes('USE YOUR PERK'));training.gesture(0,-80);training.step(450);assert(training.el('overlay').innerHTML.includes('READY TO FIGHT?'));assert.deepEqual(JSON.parse(training.storage['clock-out-cleared-v1']),[]);training.el('practiceFight').onclick();assert(training.el('overlay').innerHTML.includes('CORPORATE'));console.log('PASS: arcade entry, complete gesture practice, no career progress mutation');
let guided=run([],false,true);guided.start(11);guided.cue();assert(!guided.el('coach').hidden);assert(guided.el('coach').textContent.includes('TRAINING'));guided.gesture(-80,0);guided.step(210);assert(guided.el('coach').textContent.includes('Tap 3 times'));console.log('PASS: first corporate fight teaches counter after successful dodge');
